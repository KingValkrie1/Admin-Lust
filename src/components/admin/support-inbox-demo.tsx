"use client";

import { FormEvent, useMemo, useState } from "react";
import { ArrowLeft, Check, CheckCheck, ChevronDown, CircleHelp, KeyRound, MessageCircle, MoreHorizontal, Search, Send, ShieldAlert, Sparkles, X } from "lucide-react";

type Category = "bug_report" | "anime_request" | "license_key" | "account" | "other";
type Status = "waiting_admin" | "waiting_user" | "resolved" | "closed";
type Message = { id: string; from: "user" | "support"; body: string; at: string };
type Thread = { id: string; name: string; username: string; initials: string; category: Category; subject: string; status: Status; priority: "normal" | "high" | "urgent"; unread: number; updatedAt: string; messages: Message[] };

const categoryLabels: Record<Category, string> = {
  bug_report: "Lapor bug",
  anime_request: "Request anime",
  license_key: "License key",
  account: "Akun",
  other: "Lainnya",
};
const statusLabels: Record<Status, string> = {
  waiting_admin: "Butuh balasan admin",
  waiting_user: "Menunggu pengguna",
  resolved: "Selesai",
  closed: "Ditutup",
};
const categoryIcons = { bug_report: ShieldAlert, anime_request: Sparkles, license_key: KeyRound, account: CircleHelp, other: MessageCircle };

const seedThreads: Thread[] = [
  { id: "demo-1", name: "Raka Pratama", username: "raka_07", initials: "RP", category: "bug_report", subject: "Video gelap di Chrome Android", status: "waiting_admin", priority: "high", unread: 2, updatedAt: "10:42", messages: [
    { id: "m1", from: "user", body: "Halo, halaman Videos di HP saya tampil hitam. Saya pakai Chrome Android 13.", at: "10:35" },
    { id: "m2", from: "support", body: "Makasih sudah lapor. Boleh kirim tipe HP dan apakah halaman lain bisa dibuka?", at: "10:39" },
    { id: "m3", from: "user", body: "Samsung A52. Halaman Games normal, yang hitam cuma Videos.", at: "10:42" },
  ] },
  { id: "demo-2", name: "Nadia K.", username: "nadia_k", initials: "NK", category: "anime_request", subject: "Request anime: Frieren S2", status: "waiting_admin", priority: "normal", unread: 1, updatedAt: "09:18", messages: [
    { id: "m4", from: "user", body: "Bisa tambahkan Frieren season 2 kalau sudah tersedia?", at: "09:18" },
  ] },
  { id: "demo-3", name: "Dimas", username: "dimasplay", initials: "DI", category: "license_key", subject: "Personal key belum aktif", status: "waiting_user", priority: "high", unread: 0, updatedAt: "Kemarin", messages: [
    { id: "m5", from: "user", body: "License key saya diterima tapi game masih menampilkan status tidak aktif.", at: "Kemarin 16:20" },
    { id: "m6", from: "support", body: "Kami cek akun dan game yang terikat dulu. Jangan kirim full key di chat ya.", at: "Kemarin 16:34" },
  ] },
  { id: "demo-4", name: "Salsa M.", username: "salsa_m", initials: "SM", category: "bug_report", subject: "Tombol download tidak merespons", status: "resolved", priority: "normal", unread: 0, updatedAt: "28 Des", messages: [
    { id: "m7", from: "user", body: "Tombol download game tidak bereaksi waktu disentuh.", at: "28 Des 13:02" },
    { id: "m8", from: "support", body: "Sudah kami perbaiki. Coba muat ulang halaman game-nya.", at: "28 Des 13:15" },
  ] },
  { id: "demo-5", name: "Bayu", username: "bayu_88", initials: "BY", category: "other", subject: "Tanya soal akun", status: "waiting_admin", priority: "normal", unread: 0, updatedAt: "27 Des", messages: [
    { id: "m9", from: "user", body: "Bagaimana cara mengganti username akun?", at: "27 Des 21:10" },
  ] },
];

function statusTone(status: Status) {
  if (status === "waiting_admin") return "border-amber-300/15 bg-amber-300/[.07] text-amber-200";
  if (status === "waiting_user") return "border-sky-300/15 bg-sky-300/[.07] text-sky-200";
  if (status === "resolved") return "border-emerald-300/15 bg-emerald-300/[.07] text-emerald-200";
  return "border-white/10 bg-white/[.04] text-white/45";
}

export function SupportInboxDemo() {
  const [threads, setThreads] = useState(seedThreads);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [message, setMessage] = useState("");
  const active = threads.find((thread) => thread.id === activeId) ?? null;
  const visibleThreads = useMemo(() => threads.filter((thread) =>
    (category === "all" || thread.category === category) &&
    (status === "all" || thread.status === status) &&
    `${thread.name} ${thread.username} ${thread.subject} ${thread.messages.at(-1)?.body ?? ""}`.toLowerCase().includes(search.toLowerCase()),
  ), [threads, category, status, search]);

  function chooseThread(id: string) {
    setActiveId(id);
    setThreads((current) => current.map((thread) => thread.id === id ? { ...thread, unread: 0 } : thread));
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!active || !message.trim()) return;
    const text = message.trim().slice(0, 2000);
    const time = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(new Date());
    setThreads((current) => current.map((thread) => thread.id === active.id ? {
      ...thread,
      status: "waiting_user",
      updatedAt: "Baru saja",
      messages: [...thread.messages, { id: crypto.randomUUID(), from: "support", body: text, at: time }],
    } : thread));
    setMessage("");
  }

  function updateStatus(next: Status) {
    if (!active) return;
    setThreads((current) => current.map((thread) => thread.id === active.id ? { ...thread, status: next, updatedAt: "Baru saja" } : thread));
  }

  return (
    <section className="mx-auto max-w-[1500px] px-2 py-5 sm:px-4 sm:py-7">
      <header className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2"><p className="text-[10px] font-semibold uppercase tracking-[.22em] text-pink-300">Communication center</p><span className="rounded-full border border-amber-300/20 bg-amber-300/[.07] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-200">Interactive demo</span></div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Pesan & bantuan</h1>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-white/50 sm:text-sm">Kotak masuk admin untuk laporan bug, request anime, license key, dan bantuan akun.</p>
        </div>
      </header>

      <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-300/10 bg-amber-300/[.035] px-3 py-2.5 text-[11px] leading-4 text-white/50 sm:items-center sm:px-4">
        <span className="mt-0.5 shrink-0 rounded-full bg-amber-300/10 px-2 py-0.5 text-[9px] font-semibold uppercase text-amber-200 sm:mt-0">Demo</span>
        <p>Contoh percakapan fiktif. Pesan yang dikirim di sini tersimpan sementara di browser dan tidak terkirim ke pengguna sungguhan.</p>
      </div>

      <div className="admin-glass grid min-h-[620px] overflow-hidden rounded-2xl border border-white/[.08] md:h-[min(760px,calc(100vh-220px))] md:min-h-[560px] md:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)]">
        <aside className={`${active ? "hidden md:flex" : "flex"} min-h-0 flex-col border-b border-white/[.07] md:border-b-0 md:border-r`}>
          <div className="border-b border-white/[.06] p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-semibold">Semua percakapan</h2><p className="mt-0.5 text-[10px] text-white/40">{visibleThreads.length} percakapan</p></div></div>
            <label className="flex min-h-10 items-center gap-2 rounded-xl border border-white/[.07] bg-black/20 px-3 text-white/35"><Search size={15}/><input aria-label="Cari percakapan" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari chat atau pesan" className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-white/30"/>{search && <button type="button" onClick={() => setSearch("")} aria-label="Hapus pencarian"><X size={14}/></button>}</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <label className="relative"><span className="sr-only">Filter kategori</span><select value={category} onChange={(event) => setCategory(event.target.value)} className="min-h-9 w-full appearance-none rounded-lg border border-white/[.06] bg-[#141417] pl-2.5 pr-7 text-[10px] text-white/65"><option value="all">Semua kategori</option>{Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><ChevronDown size={12} className="pointer-events-none absolute right-2 top-3 text-white/35"/></label>
              <label className="relative"><span className="sr-only">Filter status</span><select value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-9 w-full appearance-none rounded-lg border border-white/[.06] bg-[#141417] pl-2.5 pr-7 text-[10px] text-white/65"><option value="all">Semua status</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><ChevronDown size={12} className="pointer-events-none absolute right-2 top-3 text-white/35"/></label>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {visibleThreads.length ? visibleThreads.map((thread) => {
              const Icon = categoryIcons[thread.category];
              const isActive = active?.id === thread.id;
              return <button key={thread.id} type="button" onClick={() => chooseThread(thread.id)} className={`flex w-full items-start gap-3 border-b border-white/[.045] px-3 py-3 text-left transition-colors sm:px-4 ${isActive ? "bg-pink-300/[.07]" : "hover:bg-white/[.025]"}`}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border text-xs font-semibold ${isActive ? "border-pink-300/20 bg-pink-300/10 text-pink-100" : "border-white/[.08] bg-white/[.04] text-white/55"}`}>{thread.initials}</span>
                <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-xs font-semibold text-white/85">{thread.name}</span><time className="shrink-0 text-[9px] text-white/35">{thread.updatedAt}</time></span><span className="mt-1 block truncate text-[11px] text-white/60">{thread.subject}</span><span className="mt-1.5 flex items-center justify-between gap-2"><span className="flex min-w-0 items-center gap-1.5 text-[9px] text-white/35"><Icon size={11}/><span className="truncate">{categoryLabels[thread.category]}</span><span>·</span><span className="truncate">{thread.messages.at(-1)?.body}</span></span>{thread.unread > 0 && <span className="grid h-[18px] min-w-[18px] shrink-0 place-items-center rounded-full bg-pink-400 px-1 text-[9px] font-bold text-[#1a1015]">{thread.unread}</span>}</span></span>
              </button>;
            }) : <div className="px-5 py-12 text-center"><MessageCircle size={24} className="mx-auto text-white/20"/><p className="mt-3 text-xs text-white/55">Chat tidak ditemukan</p><p className="mt-1 text-[10px] text-white/35">Coba ubah filter atau kata pencarian.</p></div>}
          </div>
          <div className="border-t border-white/[.06] px-3 py-2 text-[9px] text-white/30 sm:px-4">Data demo hanya tersimpan selama halaman ini terbuka.</div>
        </aside>

        <main className={`${active ? "flex" : "hidden md:flex"} min-h-0 min-w-0 flex-col`}>
          {active ? <>
            <header className="flex min-h-[64px] items-center gap-2 border-b border-white/[.07] px-3 sm:gap-3 sm:px-5">
              <button type="button" onClick={() => setActiveId(null)} aria-label="Kembali ke daftar chat" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white/50 hover:bg-white/[.05] md:hidden"><ArrowLeft size={18}/></button>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-pink-300/15 bg-pink-300/[.08] text-[10px] font-semibold text-pink-100">{active.initials}</span>
              <div className="min-w-0 flex-1"><h2 className="truncate text-xs font-semibold">{active.name}</h2><p className="mt-0.5 truncate text-[10px] text-white/40">@{active.username} · {categoryLabels[active.category]}</p></div>
              <span className={`hidden max-w-[160px] truncate rounded-full border px-2.5 py-1 text-[9px] sm:inline-flex ${statusTone(active.status)}`}>{statusLabels[active.status]}</span>
              <label className="relative"><span className="sr-only">Ubah status percakapan</span><select aria-label="Ubah status percakapan" value={active.status} onChange={(event) => updateStatus(event.target.value as Status)} className="min-h-9 max-w-[120px] appearance-none rounded-lg border border-white/[.07] bg-[#141417] pl-2 pr-6 text-[9px] text-white/65 sm:max-w-none sm:px-3 sm:text-[10px]">{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><ChevronDown size={11} className="pointer-events-none absolute right-2 top-3 text-white/35"/></label>
              <button type="button" aria-label="Opsi percakapan" className="hidden h-9 w-9 shrink-0 place-items-center rounded-lg text-white/40 hover:bg-white/[.05] sm:grid"><MoreHorizontal size={18}/></button>
            </header>
            <div className="border-b border-white/[.045] bg-white/[.015] px-3 py-2 sm:px-5"><p className="truncate text-[10px] font-medium text-white/75">{active.subject}</p><p className="mt-0.5 text-[9px] text-white/35">{active.priority === "normal" ? "Prioritas normal" : `Prioritas ${active.priority}`}</p></div>
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-[radial-gradient(ellipse_at_50%_0%,rgba(236,72,153,.035),transparent_60%)] px-3 py-4 sm:gap-4 sm:px-6 sm:py-6">
              <div className="mx-auto mb-2 max-w-[260px] rounded-xl border border-white/[.05] bg-black/20 px-3 py-2 text-center text-[9px] leading-4 text-white/35">Jangan kirim password atau license key lengkap lewat pesan.</div>
              {active.messages.map((item) => {
                const mine = item.from === "support";
                return <div key={item.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}><article className={`max-w-[88%] rounded-2xl px-3 py-2.5 sm:max-w-[72%] sm:px-4 ${mine ? "rounded-br-md border border-pink-300/10 bg-[#47263a] text-pink-50" : "rounded-bl-md border border-white/[.07] bg-[#191a1d] text-white/85"}`}><p className="whitespace-pre-wrap break-words text-[11px] leading-[1.65] sm:text-xs">{item.body}</p><div className={`mt-1.5 flex items-center justify-end gap-1.5 text-[9px] ${mine ? "text-pink-100/50" : "text-white/35"}`}><time>{item.at}</time>{mine && (item.from === "support" ? <CheckCheck size={12} className="text-pink-200/70"/> : <Check size={11}/>)}</div></article></div>;
              })}
              {active.status === "resolved" && <div className="mx-auto mt-2 rounded-lg border border-emerald-300/10 bg-emerald-300/[.04] px-3 py-2 text-center text-[10px] text-emerald-100/65">Percakapan ditandai selesai. Pesan baru dapat membukanya kembali.</div>}
            </div>
            <form onSubmit={sendMessage} className="flex items-end gap-2 border-t border-white/[.07] bg-black/10 p-2.5 sm:gap-3 sm:p-4">
              <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={1} maxLength={2000} aria-label="Tulis balasan" placeholder="Balas pesan pengguna…" className="max-h-28 min-h-10 min-w-0 flex-1 resize-y rounded-xl border border-white/[.07] bg-[#111214] px-3 py-2.5 text-[11px] leading-5 text-white outline-none placeholder:text-white/30 focus:border-pink-300/25 sm:text-xs"/>
              <button type="submit" disabled={!message.trim()} aria-label="Kirim pesan demo" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pink-400 text-[#1b1116] transition-opacity hover:bg-pink-300 disabled:cursor-not-allowed disabled:opacity-40"><Send size={16}/></button>
            </form>
          </> : <div className="grid flex-1 place-items-center p-8 text-center"><div><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-pink-300/10 bg-pink-300/[.06] text-pink-200/60"><MessageCircle size={23}/></span><h2 className="mt-4 text-sm font-medium text-white/75">Pilih percakapan</h2><p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-white/40">Pilih chat di daftar untuk membaca pesan dan membalas.</p></div></div>}
        </main>
      </div>

    </section>
  );
}
