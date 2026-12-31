import { AdminNav } from "@/components/admin/admin-nav";
import { CategoryTagDemo } from "@/components/admin/category-tag-demo";

export default function AdminPreviewCategoriesPage() {
  return <div className="admin-shell admin-liquid-shell min-h-screen px-3 pb-8 sm:px-5"><div className="mx-auto grid max-w-[1800px] gap-3 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-5"><AdminNav profile={{role:"super_admin"}} preview/><CategoryTagDemo/></div></div>;
}
