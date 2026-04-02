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
import { cn } from "@/lib/utils";

const roleBadgeClass: Record<string, string> = {
  admin: "bg-violet-500/15 text-violet-400 hover:bg-violet-500/15",
  analyst: "bg-blue-500/15 text-blue-400 hover:bg-blue-500/15",
  viewer: "bg-zinc-700/40 text-zinc-400 hover:bg-zinc-700/40",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const avatarColor: Record<string, string> = {
  admin: "bg-violet-500/20 text-violet-300",
  analyst: "bg-blue-500/20 text-blue-300",
  viewer: "bg-zinc-700/50 text-zinc-400",
};

function SkeletonRow() {
  return (
    <TableRow className="border-zinc-800">
      <TableCell className="py-3">
        <div className="flex items-center gap-2.5">
          <div className="skeleton h-8 w-8 rounded-full" />
          <div className="skeleton h-3.5 w-24 rounded" />
        </div>
      </TableCell>
      <TableCell><div className="skeleton h-3.5 w-36 rounded" /></TableCell>
      <TableCell><div className="skeleton h-5 w-16 rounded-full" /></TableCell>
      <TableCell><div className="skeleton h-3.5 w-20 rounded" /></TableCell>
      <TableCell className="text-right"><div className="skeleton ml-auto h-6 w-16 rounded-full" /></TableCell>
    </TableRow>
  );
}

export default function UsersPage() {
  const router = useRouter();
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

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
        <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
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
              {loading
                ? Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
                : users.map((u, i) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05, duration: 0.2 }}
                      className="border-b border-zinc-800/60 last:border-0"
                    >
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                              avatarColor[u.role] ?? "bg-zinc-700/50 text-zinc-400"
                            )}
                          >
                            {getInitials(u.full_name)}
                          </div>
                          <span className="text-sm font-medium text-zinc-200">{u.full_name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-zinc-400">{u.email}</TableCell>
                      <TableCell>
                        <Badge className={roleBadgeClass[u.role] ?? ""}>{u.role}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-zinc-500">
                        {new Date(u.created_at).toLocaleDateString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right">
                        <button
                          disabled={toggling === u.id || u.id === currentUser?.id}
                          onClick={() => handleToggleStatus(u.id, u.is_active)}
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-40",
                            u.is_active
                              ? "bg-emerald-500/15 text-emerald-400 hover:bg-rose-500/15 hover:text-rose-400"
                              : "bg-zinc-700/40 text-zinc-500 hover:bg-emerald-500/15 hover:text-emerald-400"
                          )}
                        >
                          {toggling === u.id ? "…" : u.is_active ? "Active" : "Inactive"}
                        </button>
                      </TableCell>
                    </motion.tr>
                  ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
}
