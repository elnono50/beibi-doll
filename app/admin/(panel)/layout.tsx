import { AdminShell } from "@/components/admin/AdminShell";
import { adminCounts } from "@/lib/admin-data";
import { getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();

  const counts = await adminCounts(admin.supabase);
  const items = [
    { href: "/admin", label: "Resumen" },
    { href: "/admin/pedidos", label: "Pedidos", count: counts.toPrepare },
    { href: "/admin/productos", label: "Productos" },
    { href: "/admin/categorias", label: "Categorías" },
    { href: "/admin/stock", label: "Stock" },
    { href: "/admin/inicio", label: "Página de inicio" },
    { href: "/admin/ajustes", label: "Envíos y pagos" },
    { href: "/admin/novedades", label: "Novedades" },
    { href: "/admin/arrepentimientos", label: "Arrepentimientos", count: counts.withdrawals },
    { href: "/admin/cuenta", label: "Mi cuenta" },
  ];

  return (
    <AdminShell items={items} email={admin.email} demo={admin.demo}>
      {children}
    </AdminShell>
  );
}
