"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Eye, EyeOff, Search, Star, Trash2, X } from "lucide-react";

type Tag = { id: string; name: string; titleCount: number; featured: boolean; hidden: boolean };
const storageKey = "admin-lust-demo-tags-v1";
const starterTags: Tag[] = [
  { id: "tag-comedy", name: "Comedy", titleCount: 3, featured: true, hidden: false },
  { id: "tag-drama", name: "Drama", titleCount: 2, featured: false, hidden: false },
  { id: "tag-fantasy", name: "Fantasy", titleCount: 2, featured: false, hidden: false },
  { id: "tag-mystery", name: "Mystery", titleCount: 0, featured: false, hidden: false },
  { id: "tag-romance", name: "Romance", titleCount: 3, featured: true, hidden: false },
  { id: "tag-scifi", name: "Sci-fi", titleCount: 1, featured: false, hidden: false },
  { id: "tag-slice-of-life", name: "Slice of life", titleCount: 1, featured: false, hidden: false },
  { id: "tag-strategy", name: "Strategy", titleCount: 0, featured: false, hidden: false },
];
const fieldClass = "min-h-11 rounded-xl border border-white/[.09] bg-black/20 px-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-pink-300/35";

export function CategoryTagDemo() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("asc");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmUnused, setConfirmUnused] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setTags(saved ? JSON.parse(saved) as Tag[] : starterTags);
    } catch { setTags(starterTags); }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(storageKey, JSON.stringify(tags)); }, [ready, tags]);

  const visibleTags = useMemo(() => tags
    .filter((tag) => `${tag.name}`.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((tag) => filter === "all" || (filter === "featured" ? tag.featured : filter === "hidden" ? tag.hidden : !tag.hidden))
    .sort((a, b) => sort === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)), [tags, query, filter, sort]);
  const featuredCount = tags.filter((tag) => tag.featured).length;
  const hiddenCount = tags.filter((tag) => tag.hidden).length;

  function createTag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    if (tags.some((tag) => tag.name.toLowerCase() === clean.toLowerCase())) { setError("Nama tag itu sudah ada."); return; }
    setTags((items) => [...items, { id: crypto.randomUUID(), name: clean, titleCount: 0, featured: false, hidden: false }]);
    setName(""); setError("");
  }
  function toggle(id: string, key: "featured" | "hidden") {
    setTags((items) => items.map((tag) => tag.id === id ? { ...tag, [key]: !tag[key] } : tag));
  }
  function removeTag(id: string) {
    setTags((items) => items.filter((tag) => tag.id !== id));
    setSelected((items) => items.filter((item) => item !== id));
  }
  function saveRename(id: string) {
    const clean = renameValue.trim();
    if (!clean) return;
    if (tags.some((tag) => tag.id !== id && tag.name.toLowerCase() === clean.toLowerCase())) { setError("Nama tag itu sudah dipakai."); return; }
    setTags((items) => items.map((tag) => tag.id === id ? { ...tag, name: clean } : tag));
    setRenameId(null); setRenameValue(""); setError("");
  }
  function toggleSelected(id: string) {
    setSelected((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  }
  function bulkUpdate(key: "featured" | "hidden", value: boolean) {
    setTags((items) => items.map((tag) => selected.includes(tag.id) ? { ...tag, [key]: value } : tag));
    setSelected([]);
  }
  function bulkDelete() {
    setTags((items) => items.filter((tag) => !selected.includes(tag.id)));
    setSelected([]);
  }
  function clearUnused() {
    setTags((items) => items.filter((tag) => tag.titleCount > 0));
    setConfirmUnused(false);
  }

  return <main className="min-w-0 px-2 py-5 sm:px-4 sm:py-7">
    <header className="mb-5"><p className="text-[10px] font-semibold uppercase tracking-[.22em] text-pink-300">Content · Categories</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Tag</h1><p className="mt-1 max-w-2xl text-xs leading-5 text-white/50 sm:text-sm">Kelola tag yang tampil di daftar dan filter konten.</p></header>
    <div className="mb-4 rounded-xl border border-amber-300/15 bg-amber-300/[.05] px-4 py-3 text-xs leading-5 text-white/70"><strong className="text-amber-200">Mode demo.</strong> Perubahan tersimpan di browser ini saja dan tidak mengubah website atau database.</div>

    <section className="game-demo-glass grid gap-4 rounded-2xl border border-white/[.08] p-4 sm:p-5">
      <form onSubmit={createTag} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"><label className="sr-only" htmlFor="new-tag">Tag baru</label><input id="new-tag" value={name} onChange={(event) => setName(event.target.value)} maxLength={40} className={fieldClass} placeholder="Tag baru"/><button className="min-h-11 rounded-xl bg-pink-400 px-4 text-sm font-semibold text-[#1b1116]">Tambah</button></form>
      {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
      <label className="flex min-h-11 items-center gap-2 rounded-xl border border-white/[.09] bg-black/20 px-3 text-white/45"><Search size={16}/><span className="sr-only">Cari tag</span><input value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/35" placeholder="Cari tag"/>{query && <button type="button" onClick={() => setQuery("")} aria-label="Hapus pencarian" className="grid h-8 w-8 place-items-center"><X size={14}/></button>}</label>
      <div className="grid gap-2 sm:grid-cols-2"><label className="relative"><span className="sr-only">Urutkan tag</span><select value={sort} onChange={(event) => setSort(event.target.value)} className={`${fieldClass} w-full appearance-none pr-9`}><option value="asc">Urut A-Z</option><option value="desc">Urut Z-A</option></select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-3.5 text-white/40"/></label><label className="relative"><span className="sr-only">Filter tag</span><select value={filter} onChange={(event) => setFilter(event.target.value)} className={`${fieldClass} w-full appearance-none pr-9`}><option value="all">Semua tag</option><option value="featured">Unggulan</option><option value="visible">Tampil</option><option value="hidden">Disembunyikan</option></select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-3.5 text-white/40"/></label></div>
      <div className="text-xs leading-5 text-white/50"><p>{tags.length} tag, {featuredCount} unggulan, {hiddenCount} disembunyikan.</p><p>Unggulan = tampil di bagian atas halaman Tag/filter. Disembunyikan = tetap ada di judul, tetapi tidak tampil di daftar tag publik.</p></div>
      <button type="button" onClick={() => setConfirmUnused(true)} disabled={!tags.some((tag) => tag.titleCount === 0)} className="min-h-11 w-fit rounded-xl border border-white/[.09] bg-white/[.04] px-3 text-xs text-white/75 disabled:cursor-not-allowed disabled:opacity-40">Bersihkan {tags.filter((tag) => tag.titleCount === 0).length} tag yang tidak terpakai</button>
      {selected.length > 0 && <div className="flex flex-wrap items-center gap-2 rounded-xl border border-pink-300/15 bg-pink-300/[.06] p-3"><span className="mr-auto text-xs text-white/70">{selected.length} dipilih</span><button type="button" onClick={() => bulkUpdate("featured", true)} className="min-h-10 rounded-lg border border-white/10 px-3 text-xs">Unggulkan</button><button type="button" onClick={() => bulkUpdate("hidden", true)} className="min-h-10 rounded-lg border border-white/10 px-3 text-xs">Sembunyikan</button><button type="button" onClick={bulkDelete} className="min-h-10 rounded-lg border border-red-400/30 px-3 text-xs text-red-300">Hapus pilihan</button></div>}
    </section>

    <section className="game-demo-glass mt-3 overflow-hidden rounded-2xl border border-white/[.08]" aria-label="Daftar tag">
      {visibleTags.length === 0 ? <p className="px-4 py-12 text-center text-sm text-white/45">Tidak ada tag yang cocok.</p> : visibleTags.map((tag) => <article key={tag.id} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2 border-b border-white/[.08] p-3 last:border-b-0 sm:grid-cols-[28px_minmax(0,1fr)_auto] sm:gap-x-3 sm:p-4">
        <input type="checkbox" checked={selected.includes(tag.id)} onChange={() => toggleSelected(tag.id)} aria-label={`Pilih ${tag.name}`} className="mt-1 h-5 w-5 accent-pink-500"/>
        <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate text-sm font-medium text-white/90">{tag.name}</h2>{tag.featured && <span className="inline-flex min-h-6 items-center gap-1 rounded-md border border-emerald-300/25 px-2 text-[10px] text-emerald-300"><Star size={11}/>Unggulan</span>}{tag.hidden && <span className="inline-flex min-h-6 items-center gap-1 rounded-md border border-amber-300/25 px-2 text-[10px] text-amber-200"><EyeOff size={11}/>Disembunyikan</span>}</div><p className="mt-0.5 text-xs text-white/45">{tag.titleCount ? `${tag.titleCount} judul` : "Tidak terpakai"}</p>{renameId === tag.id && <div className="mt-2 flex gap-2"><input autoFocus value={renameValue} onChange={(event) => setRenameValue(event.target.value)} maxLength={40} aria-label="Nama tag baru" className={`${fieldClass} min-w-0 flex-1`}/><button type="button" onClick={() => saveRename(tag.id)} aria-label="Simpan nama" className="grid h-11 w-11 place-items-center rounded-lg bg-pink-400 text-[#1b1116]"><Check size={16}/></button><button type="button" onClick={() => setRenameId(null)} aria-label="Batal ubah nama" className="grid h-11 w-11 place-items-center rounded-lg border border-white/10"><X size={16}/></button></div>}</div>
        <div className="col-start-2 mt-3 flex flex-wrap gap-2 sm:col-start-3 sm:row-span-2 sm:mt-0 sm:justify-end sm:self-center"><button type="button" onClick={() => toggle(tag.id,"featured")} className="min-h-10 rounded-lg border border-white/[.09] px-3 text-xs text-white/75">{tag.featured ? "Lepas unggulan" : "Unggulkan"}</button><button type="button" onClick={() => toggle(tag.id,"hidden")} className="min-h-10 inline-flex items-center gap-1.5 rounded-lg border border-white/[.09] px-3 text-xs text-white/75">{tag.hidden ? <><Eye size={13}/>Tampilkan</> : <><EyeOff size={13}/>Sembunyikan</>}</button><button type="button" onClick={() => { setRenameId(tag.id); setRenameValue(tag.name); setError(""); }} className="min-h-10 rounded-lg border border-white/[.09] px-3 text-xs text-white/75">Ubah nama</button><button type="button" onClick={() => removeTag(tag.id)} className="min-h-10 rounded-lg border border-red-400/30 px-3 text-xs text-red-300"><Trash2 size={14} className="sm:mr-1.5 sm:inline"/><span className="hidden sm:inline">Hapus</span><span className="sr-only sm:hidden">Hapus {tag.name}</span></button></div>
      </article>)}
    </section>
    {confirmUnused && <div className="fixed inset-0 z-[90] grid place-items-center bg-black/60 p-4 backdrop-blur-sm"><section role="dialog" aria-modal="true" aria-labelledby="clear-unused-title" className="admin-glass w-full max-w-sm rounded-2xl p-5"><h2 id="clear-unused-title" className="text-base font-semibold">Bersihkan tag yang tidak terpakai?</h2><p className="mt-2 text-sm leading-5 text-white/55">{tags.filter((tag) => tag.titleCount === 0).length} tag tanpa judul akan dihapus dari data demo browser ini.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setConfirmUnused(false)} className="min-h-11 rounded-xl border border-white/10 px-4 text-sm">Batal</button><button type="button" onClick={clearUnused} className="min-h-11 rounded-xl bg-pink-400 px-4 text-sm font-semibold text-[#1b1116]">Bersihkan</button></div></section></div>}
  </main>;
}
