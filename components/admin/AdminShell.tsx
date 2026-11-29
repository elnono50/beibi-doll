"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/admin/actions";
import { CloseIcon, MenuIcon } from "@/components/Icons";
import { Logo } from "@/components/Logo";
import { AdminNav } from "./AdminNav";

type Item = { href: string; label: string; count?: number };

/**
 * Estructura del panel. En compu, barra lateral fija.
 * En celular, barra arriba con botón "Menú" que abre el mismo menú desde el costado.
 */
export function AdminShell({
  items,
  email,
  demo,
  children,
}: {
  items: Item[];
  email: string;
  demo: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const pending = items.reduce((n, it) => n + (it.count ?? 0), 0);
  const current = items.find((it) => (it.href === "/admin" ? path === "/admin" : path.startsWith(it.href)));

  // Al navegar se cierra solo
  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closer.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    // Si la pantalla pasa a tamaño compu, el menú deja de ser un panel flotante
    const mq = window.matchMedia("(min-width: 861px)");
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      opener.current?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <div className="admin">
      <header className="admin-top">
        <button
          ref={opener}
          type="button"
          className="admin-top__menu"
          aria-controls="admin-side"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <MenuIcon />
          <span>Menú</span>
          {pending > 0 && (
            <span className="admin-top__badge" aria-label={`${pending} pendientes`}>
              {pending}
            </span>
          )}
        </button>
        <Link href="/admin" className="logo" aria-label="Resumen del panel">
          <Logo alt="" eager />
        </Link>
        <span className="admin-top__here">{current?.label}</span>
      </header>

      {open && <div className="admin-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside
        id="admin-side"
        className={`admin-side${open ? " is-open" : ""}`}
        aria-label="Menú del panel"
        {...(open ? { role: "dialog", "aria-modal": true } : {})}
      >
        <div className="admin-side__head">
          <Link href="/admin" className="logo">
            <Logo alt="Beibi Doll" eager />
            <small>Panel de la tienda</small>
          </Link>
          <button ref={closer} type="button" className="admin-side__close" aria-label="Cerrar menú" onClick={() => setOpen(false)}>
            <CloseIcon />
          </button>
        </div>
        <nav aria-label="Panel">
          <AdminNav items={items} />
        </nav>
        <div className="admin-side__foot">
          <span>{demo ? "Vista previa: no se guardan cambios" : email}</span>
          <a href="/" target="_blank" rel="noopener">
            Ver la tienda
          </a>
          {!demo && (
            <form action={signOut}>
              <button type="submit">Salir</button>
            </form>
          )}
        </div>
      </aside>

      <main className="admin-main">{children}</main>
    </div>
  );
}
