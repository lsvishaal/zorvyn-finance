"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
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
import { FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "salary", "rent", "utilities", "food", "transport",
  "healthcare", "entertainment", "freelance", "investment",
  "taxes", "insurance", "bonus", "rental", "other",
];
const LIMIT = 20;

function formatCurrency(v: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);
}

const inputCls =
  "w-full rounded-lg border border-zinc-700/80 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-colors focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500/40 disabled:opacity-50";
const labelCls = "mb-1.5 block text-xs font-medium text-zinc-400";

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
  const [date, setDate] = useState(
    initial?.date ?? new Date().toISOString().split("T")[0]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      amount: parseFloat(amount),
      type,
      category,
      description: description || null,
      date,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Amount (₹)</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            placeholder="0.00"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "income" | "expense")}
            className={inputCls}
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputCls}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className={labelCls}>Description (optional)</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief note…"
          className={inputCls}
        />
      </div>
      <div className="flex justify-end gap-2.5 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-400 transition-colors hover:border-zinc-500 hover:text-zinc-200"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
        >
          {loading ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}

function SkeletonRow({ colCount }: { colCount: number }) {
  return (
    <TableRow className="border-zinc-800">
      {Array.from({ length: colCount }).map((_, i) => (
        <TableCell key={i} className="py-3">
          <div className={cn(
            "skeleton h-4 rounded",
            i === 3 ? "w-20 ml-auto" : i === colCount - 1 && colCount === 6 ? "w-14 ml-auto" : "w-24"
          )} />
        </TableCell>
      ))}
    </TableRow>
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
  const [hasLoaded, setHasLoaded] = useState(false);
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
      setHasLoaded(true);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, offset, filterType, filterCategory]);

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
    if (!token || !confirm("Delete this transaction?")) return;
    try {
      await recordsApi.delete(token, id);
      toast.success("Transaction deleted");
      load();
    } catch (e: unknown) {
      toast.error((e as Error).message);
    }
  };

  const colSpan = canMutate || canDelete ? 6 : 5;

  return (
    <>
      <Header title="Transactions" description={`${total} total transactions`} />
      <div className="flex-1 p-6">
        {/* Filters + Add */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setOffset(0);
            }}
            className="rounded-full border border-zinc-700/80 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 outline-none transition-colors focus:border-zinc-500 hover:border-zinc-600"
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setOffset(0);
            }}
            className="rounded-full border border-zinc-700/80 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 outline-none transition-colors focus:border-zinc-500 hover:border-zinc-600"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {canMutate && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setDialogOpen(true)}
              className="ml-auto flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> Add Transaction
            </motion.button>
          )}
        </div>

        {/* Table — dims on filter reload, no unmount */}
        <div
          className={cn(
            "overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition-opacity duration-200",
            loading && hasLoaded && "opacity-75 pointer-events-none"
          )}
        >
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-500">Date</TableHead>
                <TableHead className="text-zinc-500">Category</TableHead>
                <TableHead className="text-zinc-500">Type</TableHead>
                <TableHead className="text-zinc-500 text-right">Amount</TableHead>
                <TableHead className="text-zinc-500">Description</TableHead>
                {(canMutate || canDelete) && (
                  <TableHead className="text-zinc-500 text-right">Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Initial skeleton */}
              {!hasLoaded && loading
                ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} colCount={colSpan} />)
                : records.length === 0 && !loading
                ? (
                  <TableRow>
                    <TableCell colSpan={colSpan} className="py-16 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <FileText className="h-8 w-8 text-zinc-700" />
                        <p className="text-sm text-zinc-500">No records found</p>
                        {(filterType || filterCategory) && (
                          <p className="text-xs text-zinc-600">Try clearing the filters above</p>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
                : records.map((r, i) => (
                  <motion.tr
                    key={r.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: Math.min(i * 0.025, 0.3) }}
                    className="border-b border-zinc-800/60 last:border-0 odd:bg-zinc-900/40"
                  >
                    <TableCell className="text-xs text-zinc-500">{r.date}</TableCell>
                    <TableCell className="text-sm capitalize text-zinc-200">{r.category}</TableCell>
                    <TableCell>
                      <Badge
                        className={cn(
                          "text-xs",
                          r.type === "income"
                            ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/15"
                            : "bg-rose-500/15 text-rose-400 hover:bg-rose-500/15"
                        )}
                      >
                        {r.type}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right text-sm font-semibold tabular-nums",
                        r.type === "income" ? "text-emerald-400" : "text-rose-400"
                      )}
                    >
                      {r.type === "income" ? "+" : "-"}
                      {formatCurrency(r.amount)}
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-xs text-zinc-500">
                      {r.description || "—"}
                    </TableCell>
                    {(canMutate || canDelete) && (
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {canMutate && (
                            <button
                              onClick={() => setEditing(r)}
                              className="rounded-md p-1.5 text-zinc-600 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(r.id)}
                              className="rounded-md p-1.5 text-zinc-600 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </motion.tr>
                ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {total > LIMIT && (
          <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
            <span>
              Showing {offset + 1}–{Math.min(offset + LIMIT, total)} of {total}
            </span>
            <div className="flex gap-2">
              <button
                disabled={offset === 0}
                onClick={() => setOffset((o) => Math.max(0, o - LIMIT))}
                className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-400 transition-colors hover:border-zinc-600 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={offset + LIMIT >= total}
                onClick={() => setOffset((o) => o + LIMIT)}
                className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-400 transition-colors hover:border-zinc-600 disabled:opacity-40"
              >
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
            <DialogTitle className="text-base">New Transaction</DialogTitle>
          </DialogHeader>
          <TransactionForm
            onSave={handleCreate}
            onCancel={() => setDialogOpen(false)}
            loading={saving}
          />
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent className="border-zinc-800 bg-zinc-950 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Edit Transaction</DialogTitle>
          </DialogHeader>
          {editing && (
            <TransactionForm
              initial={editing}
              onSave={handleUpdate}
              onCancel={() => setEditing(null)}
              loading={saving}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
