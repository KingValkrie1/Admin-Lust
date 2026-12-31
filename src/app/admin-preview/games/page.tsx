import { AdminNav } from "@/components/admin/admin-nav";
import { GameContentDemo } from "@/components/admin/game-content-demo";

export default function AdminPreviewGamesPage() {
  return <div className="admin-shell admin-liquid-shell min-h-screen px-3 pb-8 sm:px-5"><div className="mx-auto grid max-w-[1800px] gap-3 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-5"><AdminNav profile={{role:"super_admin"}} preview/><GameContentDemo/></div></div>;
}
