import type { Metadata } from "next";
import { CategoriesEditor } from "@/components/admin/CategoriesEditor";
import { adminCategories, adminCategoryCounts } from "@/lib/admin-data";
import { getAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Categorías" };

export default async function CategoriesAdmin() {
  const admin = await getAdmin();
  const [categories, counts] = await Promise.all([adminCategories(admin.supabase), adminCategoryCounts(admin.supabase)]);
  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Categorías</h1>
          <p>Las secciones de la tienda: aparecen en el menú, en el filtro de la tienda y las primeras cuatro en el inicio.</p>
        </div>
      </div>
      <CategoriesEditor
        key={categories.map((c) => `${c.id}:${c.sort}:${c.active}`).join("|")}
        categories={categories}
        counts={counts}
        demo={admin.demo}
      />
    </>
  );
}
