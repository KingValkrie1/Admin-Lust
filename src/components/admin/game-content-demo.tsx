"use client";

import { FormEvent, KeyboardEvent, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Check, ImagePlus, Plus, Trash2, X } from "lucide-react";

type DownloadLink = { id: string; label: string; url: string; checked: boolean };
type DemoGame = { id: string; title: string; genre: string; description: string; tags: string[]; developer: string; releaseYear: string; platform: string; version: string; fileSize: string; language: string; downloads: DownloadLink[]; cover: Blob | null; screenshots: Blob[]; savedAt: number };
const databaseName = "admin-lust-content-demo";
const storeName = "games";
const inputClass = "min-h-11 w-full rounded-lg border border-white/[.09] bg-[#101113] px-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-pink-300/35";
const sampleLink = (): DownloadLink => ({ id: crypto.randomUUID(), label: "Download", url: "", checked: false });

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function readGames(): Promise<DemoGame[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction(storeName, "readonly").objectStore(storeName).getAll();
    request.onsuccess = () => resolve((request.result as DemoGame[]).sort((a, b) => b.savedAt - a.savedAt));
    request.onerror = () => reject(request.error);
  });
}
async function writeGame(game: DemoGame) {
  const db = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const request = db.transaction(storeName, "readwrite").objectStore(storeName).put(game);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
async function deleteGame(id: string) {
  const db = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const request = db.transaction(storeName, "readwrite").objectStore(storeName).delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

function ImagePicker({ label, multiple = false, files, onChange }: { label: string; multiple?: boolean; files: File[]; onChange: (files: File[]) => void }) {
  const [previews, setPreviews] = useState<string[]>([]);
  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach(URL.revokeObjectURL);
  }, [files]);
  return <div className="grid gap-2"><span className="text-xs font-medium text-white/65">{label}</span><label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/[.16] bg-black/[.12] p-4 text-center transition hover:border-pink-200/40 hover:bg-white/[.025]"><ImagePlus size={22} className="text-pink-200/75"/><span className="text-xs text-white/65">Pilih dari galeri atau file</span><span className="text-[10px] text-white/35">JPG, PNG, atau WebP · maks. 8 MB per gambar</span><input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} onChange={(event) => { const selected = Array.from(event.target.files ?? []); if (selected.some((file) => file.size > 8 * 1024 * 1024)) { window.alert("Ukuran gambar maksimal 8 MB per file."); event.target.value = ""; return; } onChange(multiple ? [...files, ...selected] : selected.slice(0, 1)); event.target.value = ""; }}/></label>{previews.length > 0 && <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{previews.map((src, index) => <div key={src} className="relative aspect-video overflow-hidden rounded-lg border border-white/10 bg-black/20"><img src={src} alt={`${label} ${index + 1}`} className="h-full w-full object-cover"/><button type="button" onClick={() => onChange(files.filter((_, i) => i !== index))} aria-label={`Hapus ${label} ${index + 1}`} className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-lg bg-black/70 text-white"><X size={14}/></button></div>)}</div>}</div>;
}

export function GameContentDemo() {
  const [games, setGames] = useState<DemoGame[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState("");
  const [downloads, setDownloads] = useState<DownloadLink[]>([sampleLink()]);
  const [coverFiles, setCoverFiles] = useState<File[]>([]);
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => { readGames().then(setGames).catch(() => setError("Penyimpanan lokal browser tidak tersedia.")).finally(() => setLoading(false)); }, []);

  function addTag(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" && event.key !== ",") return;
    event.preventDefault();
    const tag = tagDraft.trim().replace(/,$/, "");
    if (tag && !tags.some((item) => item.toLowerCase() === tag.toLowerCase())) setTags([...tags, tag]);
    setTagDraft("");
  }
  function updateLink(id: string, patch: Partial<DownloadLink>) { setDownloads((items) => items.map((item) => item.id === id ? { ...item, ...patch } : item)); }
  function moveLink(index: number, direction: -1 | 1) {
    const next = [...downloads]; const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]]; setDownloads(next);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSaved(false);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const title = String(form.get("title") ?? "").trim();
    const genre = String(form.get("genre") ?? "");
    const validDownloads = downloads.filter((link) => link.url.trim());
    if (!title || !genre || validDownloads.length === 0) { setError("Isi judul, genre, dan minimal satu link download."); return; }
    const game: DemoGame = { id: crypto.randomUUID(), title, genre, description: String(form.get("description") ?? "").trim(), tags, developer: String(form.get("developer") ?? "").trim(), releaseYear: String(form.get("releaseYear") ?? "").trim(), platform: String(form.get("platform") ?? "").trim(), version: String(form.get("version") ?? "").trim(), fileSize: String(form.get("fileSize") ?? "").trim(), language: String(form.get("language") ?? "").trim(), downloads: validDownloads, cover: coverFiles[0] ?? null, screenshots: screenshots, savedAt: Date.now() };
    try {
      await writeGame(game); setGames((items) => [game, ...items]); setTags([]); setTagDraft(""); setDownloads([sampleLink()]); setCoverFiles([]); setScreenshots([]); formElement.reset(); setSaved(true);
    } catch { setError("Belum bisa menyimpan. Coba kurangi ukuran foto atau ruang penyimpanan browser."); }
  }
  async function remove(id: string) {
    try { await deleteGame(id); setGames((items) => items.filter((game) => game.id !== id)); }
    catch { setError("Game demo tidak bisa dihapus dari penyimpanan browser."); }
  }

  return <main className="min-w-0 px-2 py-5 sm:px-4 sm:py-7">
    <header className="mb-5"><p className="text-[10px] font-semibold uppercase tracking-[.22em] text-pink-300">Content · Games</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Tambah konten</h1><p className="mt-1 max-w-2xl text-xs leading-5 text-white/50 sm:text-sm">Isi detail game, tambahkan link unduhan, lalu pilih artwork langsung dari perangkat.</p></header>
    <div className="mb-4 rounded-xl border border-amber-300/15 bg-amber-300/[.05] px-4 py-3 text-xs leading-5 text-white/70"><strong className="text-amber-200">Mode demo.</strong> Data dan gambar tersimpan di browser ini saja. Tidak dikirim ke website atau database.</div>
    {error && <p role="alert" className="mb-4 rounded-xl border border-red-400/30 bg-red-950/30 px-4 py-3 text-sm text-red-200">{error}</p>}{saved && <p role="status" className="mb-4 rounded-xl border border-emerald-300/20 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-200">Game demo tersimpan di browser ini.</p>}
    <form onSubmit={submit} className="grid gap-3">
      <section className="grid gap-4 game-demo-glass rounded-xl border border-white/[.09] p-4 sm:p-5"><div><h2 className="text-sm font-semibold text-white/90">Info dasar</h2></div>
        <label className="grid gap-1.5 text-xs text-white/55">Jenis<select disabled defaultValue="game" className={inputClass}><option value="game">Game</option></select></label>
        <label className="grid gap-1.5 text-xs text-white/55">Judul<input required name="title" maxLength={180} className={inputClass} placeholder="Nama game"/></label>
        <label className="grid gap-1.5 text-xs text-white/55">Genre<select required name="genre" defaultValue="" className={inputClass}><option value="" disabled>Pilih genre</option>{["Visual novel","RPG","Action","Adventure","Simulation","Puzzle","Strategy","Other"].map((genre) => <option key={genre}>{genre}</option>)}</select></label>
        <label className="grid gap-1.5 text-xs text-white/55">Deskripsi<textarea name="description" maxLength={3000} rows={4} className="w-full resize-y rounded-lg border border-white/[.09] bg-[#101113] px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/30 focus:border-pink-300/35"/></label>
        <div className="grid gap-1.5"><label htmlFor="game-tags" className="text-xs text-white/55">Tag</label><div className="flex min-h-11 flex-wrap items-center gap-2 rounded-lg border border-white/[.09] bg-[#101113] p-2">{tags.map((tag) => <span key={tag} className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-white/[.07] px-2.5 text-xs text-white/75">{tag}<button type="button" onClick={() => setTags(tags.filter((item) => item !== tag))} aria-label={`Hapus tag ${tag}`} className="text-white/45 hover:text-white"><X size={13}/></button></span>)}<input id="game-tags" value={tagDraft} onChange={(event) => setTagDraft(event.target.value)} onKeyDown={addTag} className="min-w-32 flex-1 bg-transparent px-1 text-sm text-white outline-none placeholder:text-white/30" placeholder="Ketik tag lalu tekan Enter"/></div></div>
      </section>
      <section className="grid gap-4 game-demo-glass rounded-xl border border-white/[.09] p-4 sm:p-5"><h2 className="text-sm font-semibold text-white/90">Info tambahan</h2><label className="grid gap-1.5 text-xs text-white/55">Developer<input name="developer" className={inputClass}/></label><label className="grid gap-1.5 text-xs text-white/55">Tahun rilis<input name="releaseYear" type="number" min="1970" max="2100" defaultValue={new Date().getFullYear()} className={inputClass}/></label><label className="grid gap-1.5 text-xs text-white/55">Platform<input name="platform" defaultValue="PC" className={inputClass}/></label><label className="grid gap-1.5 text-xs text-white/55">Versi<input name="version" className={inputClass} placeholder="Contoh: 0.9"/></label><label className="grid gap-1.5 text-xs text-white/55">Ukuran file<input name="fileSize" className={inputClass} placeholder="Contoh: 1.2 GB"/></label><label className="grid gap-1.5 text-xs text-white/55">Bahasa<input name="language" defaultValue="English" className={inputClass}/></label></section>
      <section className="grid gap-4 game-demo-glass rounded-xl border border-white/[.09] p-4 sm:p-5"><div><h2 className="text-sm font-semibold text-white/90">Link download</h2><p className="mt-1 text-xs leading-5 text-white/45">Urutan link menentukan urutannya di daftar game. Tambahkan mirror bila perlu.</p></div>{downloads.map((link, index) => <div key={link.id} className="grid gap-2 rounded-xl border border-white/[.07] bg-white/[.025] p-3"><input aria-label={`Nama link ${index + 1}`} value={link.label} onChange={(event) => updateLink(link.id, {label:event.target.value})} className={inputClass} placeholder="Nama tombol download"/><input aria-label={`URL link ${index + 1}`} type="url" value={link.url} onChange={(event) => updateLink(link.id, {url:event.target.value})} className={inputClass} placeholder="https://…"/><div className="flex flex-wrap gap-2"><button type="button" onClick={() => moveLink(index,-1)} disabled={index===0} className="min-h-11 rounded-lg border border-white/[.09] px-3 text-xs text-white/65 disabled:opacity-30"><ArrowUp size={14}/></button><button type="button" onClick={() => moveLink(index,1)} disabled={index===downloads.length-1} className="min-h-11 rounded-lg border border-white/[.09] px-3 text-xs text-white/65 disabled:opacity-30"><ArrowDown size={14}/></button><button type="button" onClick={() => updateLink(link.id,{checked:!link.checked})} className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-xs ${link.checked ? "border-emerald-300/25 bg-emerald-300/[.08] text-emerald-200" : "border-white/[.09] text-white/65"}`}><Check size={14}/>{link.checked ? "Sudah dicek" : "Tandai sudah dicek"}</button>{downloads.length>1 && <button type="button" onClick={() => setDownloads(downloads.filter((item) => item.id!==link.id))} aria-label={`Hapus link ${index+1}`} className="ml-auto grid min-h-11 w-11 place-items-center rounded-lg border border-white/[.09] text-white/50"><Trash2 size={14}/></button>}</div></div>)}<button type="button" onClick={() => setDownloads([...downloads,sampleLink()])} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-dashed border-white/[.15] text-xs text-white/65"><Plus size={15}/>Tambah link</button></section>
      <section className="grid gap-4 game-demo-glass rounded-xl border border-white/[.09] p-4 sm:p-5"><h2 className="text-sm font-semibold text-white/90">Gambar</h2><ImagePicker label="Cover game" files={coverFiles} onChange={setCoverFiles}/><ImagePicker label="Screenshot game" multiple files={screenshots} onChange={setScreenshots}/></section>
      <button disabled={loading} className="min-h-12 rounded-xl bg-pink-400 px-4 text-sm font-semibold text-[#1b1116] disabled:opacity-50">Simpan demo</button>
    </form>
    <section className="mt-8"><div className="mb-3"><h2 className="text-lg font-semibold">Konten demo tersimpan</h2><p className="mt-1 text-xs text-white/45">{games.length} game tersimpan di browser ini</p></div>{loading ? <p className="py-8 text-center text-sm text-white/45">Memuat data lokal…</p> : !games.length ? <div className="rounded-2xl border border-dashed border-white/[.12] px-5 py-10 text-center text-sm text-white/45">Belum ada konten demo. Isi form di atas untuk mulai.</div> : <ul className="grid gap-2">{games.map((game) => <SavedGame key={game.id} game={game} onDelete={remove}/>)}</ul>}</section>
  </main>;
}

function SavedGame({ game, onDelete }: { game: DemoGame; onDelete: (id: string) => void }) {
  const [coverUrl, setCoverUrl] = useState("");
  useEffect(() => { if (!game.cover) return; const url = URL.createObjectURL(game.cover); setCoverUrl(url); return () => URL.revokeObjectURL(url); }, [game.cover]);
  return <li className="flex items-center gap-3 rounded-xl border border-white/[.08] bg-white/[.025] p-3">{coverUrl ? <img src={coverUrl} alt="" className="h-16 w-24 rounded-lg object-cover"/> : <div className="grid h-16 w-24 place-items-center rounded-lg bg-black/20"><ImagePlus size={18} className="text-white/25"/></div>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white/90">{game.title}</p><p className="mt-1 truncate text-xs text-white/45">{game.genre} · {game.releaseYear} · {game.downloads.length} link</p></div><button type="button" onClick={() => onDelete(game.id)} aria-label={`Hapus ${game.title}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 text-white/55 hover:bg-white/[.06]"><Trash2 size={16}/></button></li>;
}
