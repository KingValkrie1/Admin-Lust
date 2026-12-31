type GameItem = Record<string, any>;
const inputClass = "min-h-11 rounded-xl border border-white/[.09] bg-black/20 px-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-pink-300/35";
function Field({ label, name, item, type = "text", required = false, placeholder = "", wide = false }: { label: string; name: string; item?: GameItem; type?: string; required?: boolean; placeholder?: string; wide?: boolean }) {
  const value = name === "fileSize" ? item?.file_size ?? "" : name === "releaseDate" ? item?.release_date ?? item?.releaseDate ?? "" : name === "screenshots" ? item?.screenshots?.[Number(label.slice(-1)) - 1] ?? "" : item?.[name] ?? "";
  return <label className={`grid gap-1.5 text-xs font-medium text-white/65 ${wide ? "sm:col-span-2" : ""}`}>{label}<input className={inputClass} name={name} type={type} defaultValue={value} required={required} placeholder={placeholder}/></label>;
}
export function GameFormFields({ item, categories = [] }: { item?: GameItem; categories?: {id:string;name:string}[] }) {
  return <>
    <section className="grid gap-3 rounded-2xl border border-white/[.08] bg-black/[.08] p-4 sm:grid-cols-2 sm:p-5"><div className="sm:col-span-2"><h2 className="text-sm font-semibold text-white/90">Info dasar</h2><p className="mt-1 text-xs text-white/40">Identitas dan tampilan game di katalog.</p></div>
      <Field label="Judul" name="title" item={item} required/><Field label="Slug" name="slug" item={item} required placeholder="nama-game"/>
      <Field label="Game URL" name="mediaUrl" item={{...item, mediaUrl:item?.game_url}} type="url" required/><Field label="Thumbnail URL" name="thumbnailUrl" item={{...item, thumbnailUrl:item?.thumbnail_url}} type="url"/>
      <label className="grid gap-1.5 text-xs font-medium text-white/65">Kategori<select name="categoryId" defaultValue={item?.category_id ?? ""} className={inputClass}><option value="">Tanpa kategori</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label className="grid gap-1.5 text-xs font-medium text-white/65">Status<select name="status" defaultValue={item?.status ?? "draft"} className={inputClass}><option value="draft">Draft</option><option value="published">Published</option><option value="hidden">Hidden</option></select></label>
      <Field label="Genre" name="genre" item={item}/><Field label="Platform" name="platform" item={item}/>
      <label className="grid gap-1.5 text-xs font-medium text-white/65 sm:col-span-2">Deskripsi<textarea name="description" rows={4} defaultValue={item?.description ?? ""} maxLength={3000} className="rounded-xl border border-white/[.09] bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-pink-300/35"/></label>
    </section>
    <section className="grid gap-3 rounded-2xl border border-white/[.08] bg-black/[.08] p-4 sm:grid-cols-2 sm:p-5"><div className="sm:col-span-2"><h2 className="text-sm font-semibold text-white/90">Info tambahan</h2><p className="mt-1 text-xs text-white/40">Detail rilis dan identifikasi game.</p></div>
      <Field label="Developer" name="developer" item={item}/><Field label="Publisher" name="publisher" item={item}/><Field label="Tanggal rilis" name="releaseDate" item={item} type="date"/><Field label="Versi" name="version" item={item}/><Field label="Ukuran file" name="fileSize" item={item} placeholder="Contoh: 1.2 GB"/><Field label="Game identifier" name="gameIdentifier" item={{...item, gameIdentifier:item?.game_identifier}} placeholder="Stable external game ID"/>
    </section>
    <section className="grid gap-3 rounded-2xl border border-white/[.08] bg-black/[.08] p-4 sm:grid-cols-2 sm:p-5"><div className="sm:col-span-2"><h2 className="text-sm font-semibold text-white/90">Download & lisensi</h2><p className="mt-1 text-xs text-white/40">Tautan unduh dan dukungan lisensi.</p></div>
      <Field label="Download URL" name="downloadUrl" item={{...item, downloadUrl:item?.download_url}} type="url" wide/>
      <label className="flex min-h-11 items-center gap-2 text-xs text-white/65"><input type="hidden" name="supportsPersonalLicense" value="false"/><input type="checkbox" name="supportsPersonalLicense" value="true" defaultChecked={item?.supports_personal_license ?? true}/>Kompatibel dengan personal license</label><label className="flex min-h-11 items-center gap-2 text-xs text-white/65"><input type="hidden" name="supportsUniversalLicense" value="false"/><input type="checkbox" name="supportsUniversalLicense" value="true" defaultChecked={item?.supports_universal_license ?? true}/>Kompatibel dengan universal license</label>
      <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">{[0,1,2,3].map((i) => <Field key={i} label={`Screenshot URL ${i + 1}`} name="screenshots" item={item} />)}</div>
    </section>
  </>;
}
