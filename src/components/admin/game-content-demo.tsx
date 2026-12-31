"use client";

import { FormEvent, useEffect, useState } from "react";
import { GameFormFields } from "@/components/admin/game-form-fields";
import { Trash2 } from "lucide-react";

type DemoGame = Record<string, string> & { id: string; title: string; status: string };
const storageKey = "admin-lust-demo-games-v1";

export function GameContentDemo() {
  const [games, setGames] = useState<DemoGame[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setGames(JSON.parse(localStorage.getItem(storageKey) || "[]")); } catch { setGames([]); }
    setReady(true);
  }, []);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    const screenshots = new FormData(event.currentTarget).getAll("screenshots").map(String).filter(Boolean);
    const entry = { ...data, screenshots: JSON.stringify(screenshots), id: crypto.randomUUID(), title: data.title, status: data.status } as DemoGame;
    const updated = [entry, ...games];
    setGames(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    event.currentTarget.reset();
  }
  function remove(id: string) {
    const updated = games.filter((game) => game.id !== id);
    setGames(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  }
  return <main className="min-w-0 px-2 py-5 sm:px-4 sm:py-7">
    <header className="mb-5"><p className="text-[10px] font-semibold uppercase tracking-[.22em] text-pink-300">Content · Games</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Tambah game</h1><p className="mt-1 max-w-2xl text-xs leading-5 text-white/50 sm:text-sm">Lengkapi detail game untuk melihat alur pengisian konten.</p></header>
    <div className="mb-4 rounded-xl border border-amber-300/15 bg-amber-300/[.05] px-4 py-3 text-xs leading-5 text-white/70"><strong className="text-amber-200">Mode demo.</strong> Data disimpan di browser ini saja dan tidak dikirim ke website atau database.</div>
    <form onSubmit={submit} className="grid gap-4"><GameFormFields/><button disabled={!ready} className="min-h-11 rounded-xl bg-pink-400 px-4 text-sm font-semibold text-[#1b1116] disabled:opacity-50">Simpan demo</button></form>
    <section className="mt-8"><div className="mb-3 flex items-end justify-between"><div><h2 className="text-lg font-semibold">Game tersimpan di demo</h2><p className="mt-1 text-xs text-white/45">{games.length} entri di browser ini</p></div></div>
      {!games.length ? <div className="rounded-2xl border border-dashed border-white/[.12] px-5 py-10 text-center text-sm text-white/45">Belum ada game. Isi form di atas untuk membuat entri demo.</div> : <ul className="grid gap-2">{games.map((game) => <li key={game.id} className="flex items-center justify-between gap-4 rounded-xl border border-white/[.08] bg-white/[.025] px-4 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-white/90">{game.title}</p><p className="mt-1 text-xs text-white/45">{game.status} · {game.genre || "Genre belum diisi"}</p></div><button type="button" onClick={() => remove(game.id)} aria-label={`Hapus ${game.title}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 text-white/55 hover:bg-white/[.06]"><Trash2 size={16}/></button></li>)}</ul>}
    </section>
  </main>;
}
