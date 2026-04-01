"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { recordsApi } from "@/lib/api";
import type { Transaction } from "@/lib/api";
import { Header } from "@/components/layout/Header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2 } from "lucide-react";

const CATEGORIES = ["salary", "rent", "utilities", "food", "transport", "healthcare", "entertainment", "freelance", "investment", "taxes", "insurance", "bonus", "rental", "other"];
const LIMIT = 20;

function formatCurrency(v: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v);
}

function TransactionForm({
  initial,
  onSave,
  onCancel,
  loading,
}: {
  initial?: Partial<Transaction>;
  onSave: (data: Omit<Transaction, "id" | "user_id" | "created_at">) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [amount, setAmount] = useState(String(initial?.amount ?? ""));
  const [type, setType] = useState<"income" | "expense">(initial?.type ?? "expense");
  const [category, setCategory] = useState(initial?.category ?? "food");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().split("T")[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ amount: parseFloat(amount), type, category, description: description || null, date });
  };

  const inputCls = "w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-600 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500";
  const labelCls = "mb-1 block text-xs font-medium text-zinc-400";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Amount (₹)</label>
          <input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Type</label>
          <select value={type} onChange={(e) => setType(e.target.value as "income" | "expense")} className={inputCls}>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className={inputCls} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Description (optional)</label>
        <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief note" className={inputCls} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-400 transition-colors hover:border-zinc-500">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 disabled:opacity-60">
          {loading ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}

export default function TransactionsPage() {
  const { token, user } = useAuth();
  const [records, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const canMutate = user?.role === "analyst" || user?.role === "admin";
  const canDelete = user?.role === "admin";

  const load = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params: { [key: string]: string | number } = { limit: LIMIT, offset };
      if (filterType) params.type = filterType;
      if (filterCategory) params.category = filterCategory;
      const res = await recordsApi.list(token, params);
      setTransactions(res.data as unknown as Transaction[]);
      setTotal(res.meta?.total ?? 0);
    } catch {
      toast.error("Failed to load records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [token, offset, filterType, filterCategory]);

  const handleCreate = async (data: Omit<Transaction, "id" | "user_id" | "created_at">) => {
    if (!token) return;
    setSaving(true);
    try {
      await recordsApi.create(token, data);
      toast.success("Transaction created");
      setDialogOpen(false);
      load();
    } catch (e: unknown) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (data: Omit<Transaction, "id" | "user_id" | "created_at">) => {
    if (!token || !editing) return;
    setSaving(true);
    try {
      await recordsApi.update(token, editing.id, data);
      toast.success("Transaction updated");
      setEditing(null);
      load();
    } catch (e: unknown) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!token || !confirm("Delete this record?")) return;
    try {
      await recordsApi.delete(token, id);
      toast.success("Transaction deleted");
      load();
    } catch (e: unknown) {
      toast.error((e as Error).message);
    }
  };

  return (
    <>
      <Header title="Transactions" description={`${total} total transactions`} />
      <div className="flex-1 p-6">
        {/* Filters + Add */}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <select
            value={filterType}
            onChange={(e) => { setFilterType(e.target.value); setOffset(0); }}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-300 outline-none focus:border-zinc-500"
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            value={filterCategory}
            onChange={(e) => { setFilterCategory(e.target.value); setOffset(0); }}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-300 outline-none focus:border-zinc-500"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {canMutate && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setDialogOpen(true)}
              className="ml-auto flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-1.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" /> Add Transaction
            </motion.button>
          )}
        </div>

        {/* Table */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-500">Date</TableHead>
                <TableHead className="text-zinc-500">Category</TableHead>
                <TableHead className="text-zinc-500">Type</TableHead>
                <TableHead className="text-zinc-500 text-right">Amount</TableHead>
                <TableHead className="text-zinc-500">Description</TableHead>
                {(canMutate || canDelete) && <TableHead className="text-zinc-500 text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence mode="popLayout">
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-zinc-600">
                      Loading…
                    </TableCell>
                  </TableRow>
                ) : records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-zinc-600">
                      No records found
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((r) => (
                    <motion.tr
                      key={r.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="border-b border-zinc-800 last:border-0"
                    >
                      <TableCell className="text-zinc-400 text-sm">{r.date}</TableCell>
                      <TableCell className="text-zinc-200 text-sm capitalize">{r.category}</TableCell>
                      <TableCell>
                        <Badge variant={r.type === "income" ? "default" : "secondary"} className={r.type === "income" ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20" : "bg-rose-500/20 text-rose-400 hover:bg-rose-500/20"}>
                          {r.type}
                        </Badge>
                      </TableCell>
                      <TableCell className={`text-right text-sm font-medium ${r.type === "income" ? "text-emerald-400" : "text-rose-400"}`}>
                        {r.type === "income" ? "+" : "-"}{formatCurrency(r.amount)}
                      </TableCell>
                      <TableCell className="text-zinc-500 text-sm max-w-[180px] truncate">{r.description || "—"}</TableCell>
                      {(canMutate || canDelete) && (
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {canMutate && (
                              <button onClick={() => setEditing(r)} className="rounded p-1 text-zinc-500 hover:text-zinc-200 transition-colors">
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {canDelete && (
                              <button onClick={() => handleDelete(r.id)} className="rounded p-1 text-zinc-500 hover:text-rose-400 transition-colors">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </TableCell>
                      )}
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {total > LIMIT && (
          <div className="mt-4 flex items-center justify-between text-sm text-zinc-500">
            <span>Showing {offset + 1}–{Math.min(offset + LIMIT, total)} of {total}</span>
            <div className="flex gap-2">
              <button disabled={offset === 0} onClick={() => setOffset((o) => Math.max(0, o - LIMIT))} className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-400 disabled:opacity-40 hover:border-zinc-500 transition-colors">
                Previous
              </button>
              <button disabled={offset + LIMIT >= total} onClick={() => setOffset((o) => o + LIMIT)} className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-400 disabled:opacity-40 hover:border-zinc-500 transition-colors">
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="border-zinc-800 bg-zinc-950 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New Transaction</DialogTitle>
          </DialogHeader>
          <TransactionForm onSave={handleCreate} onCancel={() => setDialogOpen(false)} loading={saving} />
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent className="border-zinc-800 bg-zinc-950 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Transaction</DialogTitle>
          </DialogHeader>
          {editing && (
            <TransactionForm initial={editing} onSave={handleUpdate} onCancel={() => setEditing(null)} loading={saving} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
