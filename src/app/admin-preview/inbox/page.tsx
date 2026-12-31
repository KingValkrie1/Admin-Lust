import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SupportInboxDemo } from "@/components/admin/support-inbox-demo";
import { AdminNav } from "@/components/admin/admin-nav";

export default function AdminInboxPreviewPage() {
  return (
    <div className="admin-shell admin-liquid-shell min-h-screen px-3 pb-8 sm:px-5">
      <div className="mx-auto grid max-w-[1800px] gap-3 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-5">
        <AdminNav profile={{ role: "super_admin" }} preview />
        <div className="min-w-0">
          <div className="mx-auto max-w-[1500px] px-2 pt-4 sm:px-4">
            <Link href="/admin-preview" className="inline-flex min-h-9 items-center gap-2 rounded-lg px-2 text-[11px] text-white/50 hover:bg-white/[.04] hover:text-white/75"><ArrowLeft size={14}/>Kembali ke dashboard preview</Link>
          </div>
          <SupportInboxDemo />
        </div>
      </div>
    </div>
  );
}
