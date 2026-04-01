"use client";

import { useAuth } from "@/lib/auth-context";

interface HeaderProps {
  title: string;
  description?: string;
}

export function Header({ title, description }: HeaderProps) {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950 px-6 py-4">
      <h1 className="text-lg font-semibold text-white">{title}</h1>
      {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
    </header>
  );
}
