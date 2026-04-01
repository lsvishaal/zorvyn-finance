"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { usersApi } from "@/lib/api";
import type { User } from "@/lib/api";
import { Header } from "@/components/layout/Header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const roleBadgeClass: Record<string, string> = {
  admin: "bg-violet-500/20 text-violet-400 hover:bg-violet-500/20",
  analyst: "bg-blue-500/20 text-blue-400 hover:bg-blue-500/20",
  viewer: "bg-zinc-700/50 text-zinc-400 hover:bg-zinc-700/50",
};

export default function UsersPage() {
  const router = useRouter();
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  // Guard: admin only
  useEffect(() => {
    if (currentUser && currentUser.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [currentUser, router]);

  useEffect(() => {
    if (!token) return;
    usersApi
      .list(token)
      .then((res) => setUsers(res.data))
      .catch(() => toast.error("Failed to load users"))
      .finally(() => setLoading(false));
  }, [token]);

  const handleToggleStatus = async (userId: string, current: boolean) => {
    if (!token) return;
    setToggling(userId);
    try {
      const res = await usersApi.updateStatus(token, userId, !current);
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.data : u)));
      toast.success(`User ${!current ? "activated" : "deactivated"}`);
    } catch (e: unknown) {
      toast.error((e as Error).message);
    } finally {
      setToggling(null);
    }
  };

  if (currentUser?.role !== "admin") return null;

  return (
    <>
      <Header title="Users" description="Manage team members and their access" />
      <div className="flex-1 p-6">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-500">Name</TableHead>
                <TableHead className="text-zinc-500">Email</TableHead>
                <TableHead className="text-zinc-500">Role</TableHead>
                <TableHead className="text-zinc-500">Joined</TableHead>
                <TableHead className="text-zinc-500 text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-zinc-600">
                    Loading…
                  </TableCell>
                </TableRow>
              ) : (
                users.map((u, i) => (
                  <motion.tr
                    key={u.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="border-b border-zinc-800 last:border-0"
                  >
                    <TableCell className="text-sm font-medium text-zinc-200">{u.full_name}</TableCell>
                    <TableCell className="text-sm text-zinc-400">{u.email}</TableCell>
                    <TableCell>
                      <Badge className={roleBadgeClass[u.role] ?? ""}>
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-zinc-500">
                      {new Date(u.created_at).toLocaleDateString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        disabled={toggling === u.id || u.id === currentUser?.id}
                        onClick={() => handleToggleStatus(u.id, u.is_active)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors disabled:opacity-40 ${
                          u.is_active
                            ? "bg-emerald-500/20 text-emerald-400 hover:bg-rose-500/20 hover:text-rose-400"
                            : "bg-zinc-700/50 text-zinc-500 hover:bg-emerald-500/20 hover:text-emerald-400"
                        }`}
                      >
                        {toggling === u.id ? "…" : u.is_active ? "Active" : "Inactive"}
                      </button>
                    </TableCell>
                  </motion.tr>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
}
