"use client";

import { FormEvent, useMemo, useState } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Clipboard, Eye, EyeOff, KeyRound, Plus, Search, Settings2, ShieldCheck, UserRound, Users, X } from "lucide-react";

type LicenseStatus = "Active" | "Pending" | "Revoked";
type LicenseType = "Personal" | "Universal";
type Game = { id: string; title: string; identity: string };
type License = { id: string; gameId: string; type: LicenseType; key: string; status: LicenseStatus; issuedAt: string; deviceInfo: string };
type Account = { id: string; username: string; email: string; userId: string; status: "Active" | "Inactive"; licenses: License[] };
type ConfirmAction = { action: "revoke" | "restore" | "reset"; licenseId: string };

const games: Game[] = [
  { id: "moonlit-letters", title: "Moonlit Letters", identity: "moonlit-letters" },
  { id: "velvet-afterglow", title: "Velvet Afterglow", identity: "velvet-afterglow" },
  { id: "summer-at-dusk", title: "Summer at Dusk", identity: "summer-at-dusk" },
  { id: "echoes-of-yesterday", title: "Echoes of Yesterday", identity: "echoes-of-yesterday" },
  { id: "paper-satellites", title: "Paper Satellites", identity: "paper-satellites" },
  { id: "nocturne-house", title: "Nocturne House", identity: "nocturne-house" },
  { id: "blue-hour", title: "Blue Hour", identity: "blue-hour" },
  { id: "little-astronaut", title: "Little Astronaut", identity: "little-astronaut" },
];
const firstNames = ["Alya", "Raka", "Nadia", "Dimas", "Salsa", "Bayu", "Mira", "Rizky", "Tara", "Faris", "Naufal", "Keisha"];
const lastNames = ["Pratama", "Putri", "Saputra", "Lestari", "Wijaya", "Ananda", "Mahendra", "Permata", "Ramadhan", "Kusuma"];
const devices = ["Windows 11 · Chrome", "Android 14 · Chrome", "Windows 10 · Firefox", "macOS · Safari", "Android 13 · Firefox"];
const pageSize = 20;
const inputClass = "min-h-11 w-full rounded-xl border border-white/[.09] bg-black/20 px-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-pink-300/35";
const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/[.10] px-3 text-sm text-white/75 transition hover:bg-white/[.06]";

function uuidFromNumber(value: number) {
  const hex = value.toString(16).padStart(12, "0");
  return `8f2a${hex.slice(0,4)}-5c19-4a72-9b10-${hex}`;
}
function seedAccounts(): Account[] {
  return Array.from({ length: 1000 }, (_, index) => {
    const first = firstNames[index % firstNames.length];
    const last = lastNames[Math.floor(index / firstNames.length) % lastNames.length];
    const username = `${first.toLowerCase()}_${last.toLowerCase()}${String(index + 1).padStart(3, "0")}`;
    const count = 1 + (index % 4);
    const licenses: License[] = Array.from({ length: count }, (_, offset) => {
      const game = games[(index + offset * 2) % games.length];
      const statusNumber = (index * 3 + offset * 5) % 17;
      const status: LicenseStatus = statusNumber === 0 ? "Pending" : statusNumber === 1 ? "Revoked" : "Active";
      const type: LicenseType = (index + offset) % 4 === 0 ? "Universal" : "Personal";
      const keyType = type === "Personal" ? "P" : "U";
      const keySuffix = ((index + 1) * (offset + 17) * 7919).toString(16).toUpperCase().padStart(8, "0").slice(-8);
      const issued = new Date(Date.UTC(2024 + ((index + offset) % 3), (index + offset * 2) % 12, 1 + ((index * 7 + offset * 3) % 27)));
      const registered = (index + offset) % 3 !== 0;
      return {
        id: `lic-${index + 1}-${offset + 1}`,
        gameId: game.id,
        type,
        key: `LGM-${keyType}-${keySuffix.slice(0,4)}-${keySuffix.slice(4)}`,
        status,
        issuedAt: issued.toISOString(),
        deviceInfo: registered ? devices[(index + offset) % devices.length] : "No device registered",
      };
    });
    return {
      id: `account-${index + 1}`,
      username,
      email: `${username}@example.test`,
      userId: uuidFromNumber(index + 1),
      status: index % 31 === 0 ? "Inactive" : "Active",
      licenses,
    };
  });
}
function statusStyle(status: LicenseStatus | Account["status"]) {
  if (status === "Active") return "border-emerald-300/20 bg-emerald-300/[.08] text-emerald-200";
  if (status === "Pending") return "border-amber-300/20 bg-amber-300/[.08] text-amber-200";
  if (status === "Revoked") return "border-rose-300/20 bg-rose-300/[.08] text-rose-200";
  return "border-white/15 bg-white/[.05] text-white/60";
}
function StatusBadge({ status }: { status: LicenseStatus | Account["status"] }) {
  return <span className={`inline-flex min-h-7 items-center rounded-full border px-2.5 text-[11px] font-medium ${statusStyle(status)}`}>{status}</span>;
}
function gameFor(license: License) { return games.find((game) => game.id === license.gameId)!; }
function formatDate(value: string) { return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value)); }
function initials(username: string) { return username.split(/[_.\d]+/).filter(Boolean).slice(0,2).map((part) => part[0]?.toUpperCase()).join("") || "U"; }

export function LicenseManagementDemo() {
  const [accounts, setAccounts] = useState<Account[]>(seedAccounts);
  const [tab, setTab] = useState<"accounts" | "key-system">("accounts");
  const [search, setSearch] = useState("");
  const [gameFilter, setGameFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [ownerLicenseId, setOwnerLicenseId] = useState<string | null>(null);
  const [ownerTarget, setOwnerTarget] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createAccountId, setCreateAccountId] = useState(accounts[0]?.id ?? "");
  const [createGameId, setCreateGameId] = useState(games[0].id);
  const [createType, setCreateType] = useState<LicenseType>("Personal");
  const [keySystemEnabled, setKeySystemEnabled] = useState(true);
  const [workInkUrl, setWorkInkUrl] = useState("");
  const [checkpointEnabled, setCheckpointEnabled] = useState(true);
  const [notice, setNotice] = useState("");

  const metrics = useMemo(() => accounts.flatMap((account) => account.licenses).reduce((total, license) => {
    total[license.status] += 1;
    return total;
  }, { Active: 0, Pending: 0, Revoked: 0 }), [accounts]);
  const filteredAccounts = useMemo(() => accounts.filter((account) => {
    const searchMatch = `${account.username} ${account.email} ${account.userId}`.toLowerCase().includes(search.trim().toLowerCase());
    if (!searchMatch) return false;
    if (gameFilter === "all" && statusFilter === "all") return true;
    return account.licenses.some((license) => (gameFilter === "all" || license.gameId === gameFilter) && (statusFilter === "all" || license.status === statusFilter));
  }), [accounts, search, gameFilter, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredAccounts.length / pageSize));
  const pageAccounts = filteredAccounts.slice((page - 1) * pageSize, page * pageSize);
  const selectedAccount = accounts.find((account) => account.id === detailId) ?? null;
  const ownerLicense = accounts.flatMap((account) => account.licenses).find((license) => license.id === ownerLicenseId) ?? null;
  const ownerCurrentAccount = accounts.find((account) => account.licenses.some((license) => license.id === ownerLicenseId)) ?? null;

  function updateLicense(licenseId: string, update: (license: License) => License) {
    setAccounts((items) => items.map((account) => ({ ...account, licenses: account.licenses.map((license) => license.id === licenseId ? update(license) : license) })));
  }
  function doConfirm() {
    const action = confirmAction;
    if (!action) return;
    updateLicense(action.licenseId, (license) => action.action === "reset"
      ? { ...license, deviceInfo: "No device registered" }
      : { ...license, status: action.action === "revoke" ? "Revoked" : "Active" });
    setNotice(action.action === "reset" ? "Device registration reset in this preview." : `License ${action.action === "revoke" ? "revoked" : "restored"} in this preview.`);
    setConfirmAction(null);
  }
  function changeOwner() {
    const licenseId = ownerLicenseId;
    const targetId = ownerTarget;
    if (!licenseId || !targetId) return;
    if (ownerCurrentAccount?.id === targetId) { setNotice("Choose a different account to change the owner."); return; }
    setAccounts((items) => {
      const source = items.find((account) => account.licenses.some((item) => item.id === licenseId));
      if (!source) return items;
      const license = source.licenses.find((item) => item.id === licenseId)!;
      return items.map((account) => {
        if (account.id === targetId) return { ...account, licenses: [...account.licenses, license] };
        return { ...account, licenses: account.licenses.filter((item) => item.id !== licenseId) };
      });
    });
    setOwnerLicenseId(null); setOwnerTarget(""); setNotice("License owner changed in this preview.");
  }
  async function copyKey(license: License) {
    try { await navigator.clipboard.writeText(license.key); setNotice("License key copied."); }
    catch { setNotice("Clipboard is unavailable in this browser."); }
  }
  function createLicense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const accountId = String(new FormData(event.currentTarget).get("accountId") ?? "");
    const gameId = String(new FormData(event.currentTarget).get("gameId") ?? "");
    const type = String(new FormData(event.currentTarget).get("type") ?? "Personal") as LicenseType;
    const key = `LGM-${type === "Personal" ? "P" : "U"}-${crypto.randomUUID().replaceAll("-", "").slice(0,8).toUpperCase()}`;
    const license: License = { id: crypto.randomUUID(), gameId, type, key, status: "Active", issuedAt: new Date().toISOString(), deviceInfo: "No device registered" };
    setAccounts((items) => items.map((account) => account.id === accountId ? { ...account, licenses: [...account.licenses, license] } : account));
    setCreateOpen(false); setDetailId(accountId); setNotice("Demo license created. The key is hidden until revealed.");
  }
  function setFilters(nextGame: string, nextStatus: string) {
    setGameFilter(nextGame); setStatusFilter(nextStatus); setPage(1);
  }
  const visiblePages = Array.from({ length: pageCount }, (_, index) => index + 1).filter((number) => number === 1 || number === pageCount || Math.abs(number - page) <= 1);

  return <main className="mx-auto max-w-[1500px] min-w-0 px-2 py-5 sm:px-4 sm:py-7">
    <header className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[.22em] text-pink-300">Accounts & access</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">License Management</h1><p className="mt-1 max-w-2xl text-xs leading-5 text-white/50 sm:text-sm">Review account access and manage issued game licenses.</p></div>{tab === "accounts" && <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-pink-400 px-4 text-sm font-semibold text-[#1b1116]"><Plus size={16}/>Create License</button>}</header>
    <div className="mb-4 flex flex-wrap gap-2"><button type="button" onClick={() => setTab("accounts")} className={`min-h-11 rounded-xl border px-4 text-sm ${tab === "accounts" ? "border-pink-300/25 bg-pink-300/[.1] text-pink-100" : "border-white/10 text-white/55"}`}><Users size={15} className="mr-2 inline"/>Accounts & licenses</button><button type="button" onClick={() => setTab("key-system")} className={`min-h-11 rounded-xl border px-4 text-sm ${tab === "key-system" ? "border-pink-300/25 bg-pink-300/[.1] text-pink-100" : "border-white/10 text-white/55"}`}><Settings2 size={15} className="mr-2 inline"/>Key System</button></div>
    <div className="mb-4 rounded-xl border border-amber-300/15 bg-amber-300/[.05] px-4 py-3 text-xs leading-5 text-white/70"><strong className="text-amber-200">Preview data.</strong> Sample records and actions on this page are local to this preview; they do not update user accounts or the license database.</div>
    {notice && <div role="status" className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-300/20 bg-emerald-300/[.06] px-4 py-3 text-sm text-emerald-100"><span>{notice}</span><button type="button" aria-label="Dismiss message" onClick={() => setNotice("")} className="grid h-8 w-8 place-items-center"><X size={15}/></button></div>}

    {tab === "accounts" ? <>
      <section aria-label="License overview" className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">{[
        { label: "Total Accounts", value: accounts.length.toLocaleString(), icon: Users },
        { label: "Active Licenses", value: metrics.Active.toLocaleString(), icon: ShieldCheck },
        { label: "Pending Licenses", value: metrics.Pending.toLocaleString(), icon: KeyRound },
        { label: "Revoked Licenses", value: metrics.Revoked.toLocaleString(), icon: EyeOff },
      ].map(({ label, value, icon: Icon }) => <article key={label} className="admin-glass min-w-0 rounded-2xl p-3 sm:p-4"><div className="flex items-center gap-2 text-white/50"><Icon size={15}/><span className="truncate text-xs">{label}</span></div><p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl">{value}</p></article>)}</section>
      <section className="admin-glass mb-4 rounded-2xl p-3 sm:p-4"><div className="grid gap-2 md:grid-cols-[minmax(220px,1fr)_minmax(180px,.45fr)_minmax(160px,.35fr)]"><label className="flex min-h-11 items-center gap-2 rounded-xl border border-white/[.09] bg-black/20 px-3 text-white/45"><Search size={16}/><span className="sr-only">Search username, email, or user ID</span><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/35" placeholder="Search username, email, or User ID"/></label><label className="relative"><span className="sr-only">Filter by game</span><select value={gameFilter} onChange={(event) => setFilters(event.target.value,statusFilter)} className={`${inputClass} appearance-none pr-9`}><option value="all">All games</option>{games.map((game) => <option key={game.id} value={game.id}>{game.title}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-3.5 text-white/40"/></label><label className="relative"><span className="sr-only">Filter by license status</span><select value={statusFilter} onChange={(event) => setFilters(gameFilter,event.target.value)} className={`${inputClass} appearance-none pr-9`}><option value="all">All license statuses</option><option value="Active">Active</option><option value="Pending">Pending</option><option value="Revoked">Revoked</option></select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-3.5 text-white/40"/></label></div><p className="mt-3 text-xs text-white/40">Search covers all {accounts.length.toLocaleString()} accounts. {filteredAccounts.length.toLocaleString()} match the current filters.</p></section>
      <section className="admin-glass overflow-hidden rounded-2xl">
        <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[820px] border-collapse text-left"><thead><tr className="border-b border-white/[.08] text-[11px] uppercase tracking-wide text-white/40"><th className="px-4 py-3 font-medium">Account</th><th className="px-4 py-3 font-medium">User ID</th><th className="px-4 py-3 font-medium">Licensed games</th><th className="px-4 py-3 font-medium">Account status</th><th className="px-4 py-3 text-right font-medium">Details</th></tr></thead><tbody>{pageAccounts.map((account,index) => <tr key={account.id} className="border-b border-white/[.06] last:border-0"><td className="px-4 py-3"><div className="flex min-w-0 items-center gap-3"><Avatar username={account.username} index={(page-1)*pageSize+index}/><div className="min-w-0"><p className="truncate text-sm font-medium text-white/90">{account.username}</p><p className="truncate text-xs text-white/45">{account.email}</p></div></div></td><td className="px-4 py-3"><code className="text-xs text-white/55">{account.userId}</code></td><td className="px-4 py-3 text-sm text-white/75">{new Set(account.licenses.map((license) => license.gameId)).size}</td><td className="px-4 py-3"><StatusBadge status={account.status}/></td><td className="px-4 py-3 text-right"><button type="button" onClick={() => {setDetailId(account.id);setRevealedId(null);}} className={buttonClass}>View licenses <ChevronRight size={14}/></button></td></tr>)}</tbody></table></div>
        <div className="grid divide-y divide-white/[.07] md:hidden">{pageAccounts.map((account,index) => <article key={account.id} className="p-3"><div className="flex items-start gap-3"><Avatar username={account.username} index={(page-1)*pageSize+index}/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="break-all text-sm font-medium text-white/90">{account.username}</h2><StatusBadge status={account.status}/></div><p className="mt-0.5 break-all text-xs text-white/45">{account.email}</p><p className="mt-2 text-[11px] text-white/40">ID <span className="break-all font-mono">{account.userId}</span></p><p className="mt-1 text-xs text-white/70">{new Set(account.licenses.map((license) => license.gameId)).size} licensed games</p><button type="button" onClick={() => {setDetailId(account.id);setRevealedId(null);}} className={`${buttonClass} mt-3 w-full`}>View licenses <ChevronRight size={14}/></button></div></div></article>)}</div>
        {pageAccounts.length === 0 && <div className="px-5 py-14 text-center"><UserRound size={24} className="mx-auto text-white/25"/><p className="mt-3 text-sm text-white/65">No accounts match this search.</p><p className="mt-1 text-xs text-white/40">Try another username, email, User ID, game, or status.</p></div>}
      </section>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-white/45">Showing {filteredAccounts.length ? (page-1)*pageSize+1 : 0}–{Math.min(page*pageSize,filteredAccounts.length)} of {filteredAccounts.length.toLocaleString()} accounts · 20 per page</p><nav aria-label="Account pages" className="flex flex-wrap items-center gap-1.5"><button type="button" onClick={() => setPage((value) => Math.max(1,value-1))} disabled={page<=1} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-white/10 px-3 text-xs disabled:opacity-35"><ChevronLeft size={14}/>Previous</button>{visiblePages.map((number,index) => <span key={number} className="contents">{index>0 && number-visiblePages[index-1]>1 && <span className="px-1 text-xs text-white/35">…</span>}<button type="button" aria-current={number===page?"page":undefined} onClick={() => setPage(number)} className={`grid h-10 min-w-10 place-items-center rounded-lg border px-2 text-xs ${number===page?"border-pink-300/25 bg-pink-300/[.1] text-pink-100":"border-white/10 text-white/60 hover:bg-white/[.05]"}`}>{number}</button></span>)}<button type="button" onClick={() => setPage((value) => Math.min(pageCount,value+1))} disabled={page>=pageCount} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-white/10 px-3 text-xs disabled:opacity-35">Next<ChevronRight size={14}/></button></nav></div>
    </> : <KeySystemPanel enabled={keySystemEnabled} setEnabled={setKeySystemEnabled} url={workInkUrl} setUrl={setWorkInkUrl} checkpoint={checkpointEnabled} setCheckpoint={setCheckpointEnabled} onSaved={() => setNotice("Key System settings saved in this preview.")}/>}

    {selectedAccount && <div className="fixed inset-0 z-[80] flex justify-end bg-black/55 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetailId(null); }}><aside role="dialog" aria-modal="true" aria-labelledby="account-detail-title" className="admin-glass h-full w-full overflow-y-auto rounded-none border-y-0 border-r-0 p-4 shadow-2xl sm:max-w-[680px] sm:p-6"><header className="mb-5 flex items-start justify-between gap-4"><div className="flex min-w-0 items-center gap-3"><Avatar username={selectedAccount.username} index={accounts.indexOf(selectedAccount)}/><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-pink-300">Account details</p><h2 id="account-detail-title" className="mt-1 break-all text-lg font-semibold">{selectedAccount.username}</h2><StatusBadge status={selectedAccount.status}/></div></div><button type="button" onClick={() => setDetailId(null)} aria-label="Close account details" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 text-white/70"><X size={17}/></button></header>
      <section className="mb-5 grid gap-3 rounded-2xl border border-white/[.08] bg-white/[.025] p-4"><h3 className="text-sm font-semibold">User information</h3><Info label="Email" value={selectedAccount.email}/><Info label="User ID" value={selectedAccount.userId} mono/><Info label="Account status" value={selectedAccount.status}/><Info label="Games with licenses" value={String(new Set(selectedAccount.licenses.map((license) => license.gameId)).size)}/></section>
      <div className="mb-3 flex items-center justify-between gap-3"><div><h3 className="text-base font-semibold">Game licenses</h3><p className="mt-1 text-xs text-white/45">{selectedAccount.licenses.length} license records</p></div><button type="button" onClick={() => {setCreateAccountId(selectedAccount.id);setCreateOpen(true);}} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/10 px-3 text-xs"><Plus size={14}/>Add license</button></div>
      <div className="grid gap-3">{selectedAccount.licenses.map((license) => {const game=gameFor(license);return <article key={license.id} className="rounded-2xl border border-white/[.08] bg-white/[.025] p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h4 className="text-sm font-semibold text-white/90">{game.title}</h4><p className="mt-1 break-all font-mono text-[11px] text-white/40">{game.identity} · {license.id}</p></div><StatusBadge status={license.status}/></div><dl className="mt-4 grid gap-3 sm:grid-cols-2"><Info label="License type" value={license.type}/><div><dt className="text-[11px] text-white/40">License key</dt><dd className="mt-1 flex items-center gap-2"><code className="min-w-0 break-all text-xs text-white/75">{revealedId===license.id?license.key:`LGM-${license.type==="Personal"?"P":"U"}-••••-••••-${license.key.slice(-4)}`}</code><button type="button" onClick={() => setRevealedId(revealedId===license.id?null:license.id)} aria-label={revealedId===license.id?"Hide license key":"Reveal license key"} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10">{revealedId===license.id?<EyeOff size={14}/>:<Eye size={14}/>}</button><button type="button" onClick={() => copyKey(license)} aria-label="Copy license key" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10"><Clipboard size={14}/></button></dd></div><Info label="Issued" value={formatDate(license.issuedAt)}/><Info label="Device" value={license.deviceInfo}/></dl><div className="mt-4 flex flex-wrap gap-2">{license.status==="Revoked"?<button type="button" onClick={() => setConfirmAction({action:"restore",licenseId:license.id})} className={buttonClass}>Restore License</button>:<button type="button" onClick={() => setConfirmAction({action:"revoke",licenseId:license.id})} className="min-h-11 rounded-xl border border-rose-300/20 px-3 text-sm text-rose-200">Revoke License</button>}<button type="button" onClick={() => setConfirmAction({action:"reset",licenseId:license.id})} className={buttonClass}>Reset Device</button><button type="button" onClick={() => {setOwnerLicenseId(license.id);setOwnerTarget(selectedAccount.id);}} className={buttonClass}>Change Owner</button></div></article>})}</div>
      </aside></div>}

    {confirmAction && <ConfirmDialog title={confirmAction.action==="revoke"?"Revoke this license?":confirmAction.action==="restore"?"Restore this license?":"Reset device registration?"} body={confirmAction.action==="revoke"?"The license will no longer be active for this account.":confirmAction.action==="restore"?"This license will be marked active again.":"The registered device will be cleared for this license."} confirmLabel={confirmAction.action==="revoke"?"Revoke License":confirmAction.action==="restore"?"Restore License":"Reset Device"} onCancel={() => setConfirmAction(null)} onConfirm={doConfirm}/>}
    {ownerLicense && <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-3 backdrop-blur-sm"><section role="dialog" aria-modal="true" aria-labelledby="change-owner-title" className="admin-glass w-full max-w-md rounded-2xl p-5"><div className="flex items-start justify-between gap-4"><div><h2 id="change-owner-title" className="text-lg font-semibold">Change License Owner</h2><p className="mt-1 text-sm text-white/50">Select the account that will own this license.</p></div><button type="button" onClick={() => setOwnerLicenseId(null)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-lg border border-white/10"><X size={15}/></button></div><label className="mt-5 grid gap-2 text-xs text-white/55">New owner<select value={ownerTarget} onChange={(event) => setOwnerTarget(event.target.value)} className={inputClass}>{accounts.map((account) => <option key={account.id} value={account.id}>{account.username} · {account.email}</option>)}</select></label><p className="mt-3 text-xs leading-5 text-white/40">This confirmation changes the owner in demo data only.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setOwnerLicenseId(null)} className={buttonClass}>Cancel</button><button type="button" onClick={changeOwner} disabled={ownerTarget===ownerCurrentAccount?.id} className="min-h-11 rounded-xl bg-pink-400 px-4 text-sm font-semibold text-[#1b1116] disabled:opacity-45">Change Owner</button></div></section></div>}
    {createOpen && <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-3 backdrop-blur-sm"><section role="dialog" aria-modal="true" aria-labelledby="create-license-title" className="admin-glass max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl p-5 sm:p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-pink-300">Manual issue</p><h2 id="create-license-title" className="mt-1 text-xl font-semibold">Create License</h2><p className="mt-1 text-sm text-white/45">Add a demo license to an account and game.</p></div><button type="button" onClick={() => setCreateOpen(false)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-lg border border-white/10"><X size={15}/></button></div><form onSubmit={createLicense} className="mt-5 grid gap-4"><label className="grid gap-1.5 text-xs text-white/55">User account<select name="accountId" value={createAccountId} onChange={(event) => setCreateAccountId(event.target.value)} className={inputClass}>{accounts.map((account) => <option key={account.id} value={account.id}>{account.username} · {account.email}</option>)}</select></label><label className="grid gap-1.5 text-xs text-white/55">Game<select name="gameId" value={createGameId} onChange={(event) => setCreateGameId(event.target.value)} className={inputClass}>{games.map((game) => <option key={game.id} value={game.id}>{game.title}</option>)}</select></label><label className="grid gap-1.5 text-xs text-white/55">License type<select name="type" value={createType} onChange={(event) => setCreateType(event.target.value as LicenseType)} className={inputClass}><option>Personal</option><option>Universal</option></select></label><div className="rounded-xl border border-white/[.08] bg-white/[.025] p-3 text-xs leading-5 text-white/45">A new demo key will be generated and start with Active status. It remains hidden until revealed in account details.</div><div className="flex flex-wrap justify-end gap-2"><button type="button" onClick={() => setCreateOpen(false)} className={buttonClass}>Cancel</button><button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-pink-400 px-4 text-sm font-semibold text-[#1b1116]"><Plus size={15}/>Create License</button></div></form></section></div>}
  </main>;
}

function Avatar({ username, index }: { username: string; index: number }) {
  const tones = ["bg-pink-300/15 text-pink-100", "bg-sky-300/15 text-sky-100", "bg-violet-300/15 text-violet-100", "bg-emerald-300/15 text-emerald-100"];
  return <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/[.08] text-xs font-semibold ${tones[index % tones.length]}`}>{initials(username)}</span>;
}
function Info({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return <div className="min-w-0"><dt className="text-[11px] text-white/40">{label}</dt><dd className={`mt-1 break-all text-xs text-white/75 ${mono ? "font-mono" : ""}`}>{value}</dd></div>;
}
function ConfirmDialog({ title, body, confirmLabel, onCancel, onConfirm }: { title: string; body: string; confirmLabel: string; onCancel: () => void; onConfirm: () => void }) {
  return <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-3 backdrop-blur-sm"><section role="dialog" aria-modal="true" aria-labelledby="license-confirm-title" className="admin-glass w-full max-w-md rounded-2xl p-5"><h2 id="license-confirm-title" className="text-lg font-semibold">{title}</h2><p className="mt-2 text-sm leading-5 text-white/50">{body} This action affects preview data only.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={onCancel} className={buttonClass}>Cancel</button><button type="button" onClick={onConfirm} className="min-h-11 rounded-xl bg-pink-400 px-4 text-sm font-semibold text-[#1b1116]">{confirmLabel}</button></div></section></div>;
}
function KeySystemPanel({ enabled, setEnabled, url, setUrl, checkpoint, setCheckpoint, onSaved }: { enabled: boolean; setEnabled: (value: boolean) => void; url: string; setUrl: (value: string) => void; checkpoint: boolean; setCheckpoint: (value: boolean) => void; onSaved: () => void }) {
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSaved(); }
  return <section className="admin-glass rounded-2xl p-4 sm:p-6"><header className="mb-5"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-pink-300">Configuration</p><h2 className="mt-1 text-xl font-semibold">Key System</h2><p className="mt-1 text-sm text-white/45">Manage the link and key display settings for this preview.</p></header><form onSubmit={submit} className="grid max-w-3xl gap-5"><label className="grid gap-2 text-xs font-medium text-white/60">Work.ink URL<input type="url" value={url} onChange={(event) => setUrl(event.target.value)} className={inputClass} placeholder="https://work.ink/your-link"/><span className="text-[11px] font-normal text-white/35">Link target used by the key system.</span></label><div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[.08] bg-white/[.025] p-4"><div><p className="text-sm font-medium">Key System status</p><p className="mt-1 text-xs text-white/40">{enabled ? "Enabled" : "Disabled"}</p></div><button type="button" role="switch" aria-checked={enabled} onClick={() => setEnabled(!enabled)} className={`relative h-8 w-14 rounded-full border transition ${enabled ? "border-emerald-300/25 bg-emerald-300/20" : "border-white/15 bg-white/[.05]"}`}><span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition ${enabled ? "left-7" : "left-1"}`}/><span className="sr-only">Toggle Key System</span></button></div><div className="flex items-center justify-between gap-4 rounded-xl border border-white/[.08] bg-white/[.025] p-4"><div><p className="text-sm font-medium">Key display duration</p><p className="mt-1 text-xs text-white/40">How long the generated key remains visible.</p></div><span className="rounded-lg border border-white/10 px-3 py-2 text-sm font-medium">7 days</span></div><div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[.08] bg-white/[.025] p-4"><div><p className="text-sm font-medium">Checkpoint</p><p className="mt-1 text-xs text-white/40">Checkpoint requirement for this key flow.</p></div><button type="button" role="switch" aria-checked={checkpoint} onClick={() => setCheckpoint(!checkpoint)} className={`relative h-8 w-14 rounded-full border transition ${checkpoint ? "border-emerald-300/25 bg-emerald-300/20" : "border-white/15 bg-white/[.05]"}`}><span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition ${checkpoint ? "left-7" : "left-1"}`}/><span className="sr-only">Toggle checkpoint</span></button></div><button type="submit" className="min-h-11 w-fit rounded-xl bg-pink-400 px-4 text-sm font-semibold text-[#1b1116]">Save settings</button><p className="text-xs text-white/35">Settings are held in this browser preview only.</p></form></section>;
}
