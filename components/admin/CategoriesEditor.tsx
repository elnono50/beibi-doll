"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteCategory, saveCategories } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import type { Category } from "@/lib/types";
import { ImageUpload } from "./ImageUpload";
import { SaveMessage, useSave } from "./useSave";

type Row = Omit<Category, "id"> & { id?: string; key: string; slugTouched: boolean };

let seq = 0;
const k = () => `c${++seq}`;
const MAX = 20;

export function CategoriesEditor({
  categories,
  counts,
  demo,
}: {
  categories: Category[];
  counts: Record<string, number>;
  demo: boolean;
}) {
  const router = useRouter();
  const { pending, msg, run } = useSave();
  const [rows, setRows] = useState<Row[]>(() =>
    [...categories].sort((a, b) => a.sort - b.sort).map((c) => ({ ...c, key: c.id, slugTouched: true })),
  );
  const [confirm, setConfirm] = useState<string | null>(null);

  const upd = (key: string, patch: Partial<Row>) => setRows((l) => l.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((l) => {
      const j = i + d;
      if (j < 0 || j >= l.length) return l;
      const n = [...l];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  function add() {
    if (rows.length >= MAX) return;
    const key = k();
    setRows((l) => [
      ...l,
      { key, slugTouched: false, slug: "", name: "", description: "", image_url: null, sort: l.length, active: true },
    ]);
    // Llevar la vista a la categoría nueva
    requestAnimationFrame(() => document.getElementById(`cat-${key}`)?.querySelector<HTMLInputElement>(".cat-row__fields input")?.focus());
  }

  function remove(r: Row) {
    if (!r.id) {
      setRows((l) => l.filter((x) => x.key !== r.key));
      return;
    }
    run(
      () => deleteCategory(r.id!),
      "Categoría eliminada",
      () => {
        setRows((l) => l.filter((x) => x.key !== r.key));
        setConfirm(null);
        router.refresh();
      },
    );
  }

  function save() {
    const empty = rows.find((r) => !r.name.trim());
    if (empty) {
      run(async () => ({ ok: false, error: "Hay una categoría sin nombre." }));
      return;
    }
    run(
      () =>
        saveCategories(
          rows.map((r, i) => ({
            id: r.id,
            name: r.name.trim(),
            slug: r.slug || slugify(r.name),
            description: r.description,
            image_url: r.image_url ?? "",
            sort: i,
            active: r.active,
          })),
        ),
      "Categorías guardadas",
      () => router.refresh(),
    );
  }

  const visible = rows.filter((r) => r.active);

  return (
    <div className="form-stack" style={{ gap: 24 }}>
      <section className="panel">
        <div className="panel__head">
          <h2>
            Tus categorías <small className="muted">({rows.length} de {MAX})</small>
          </h2>
          <button type="button" className="btn btn--sm" onClick={add} disabled={rows.length >= MAX}>
            Agregar categoría
          </button>
        </div>
        <p className="panel__hint">
          El orden de esta lista es el orden del menú. Las primeras cuatro visibles aparecen con su foto en el inicio
          {visible.length ? ` (hoy: ${visible.slice(0, 4).map((r) => r.name || "sin nombre").join(", ")})` : ""}. Ocultar una
          categoría saca su enlace del menú; sus productos siguen a la venta en “Toda la tienda”.
        </p>

        {rows.length === 0 && (
          <div className="empty-state">
            <p>Todavía no hay categorías. Creá la primera para ordenar la tienda.</p>
          </div>
        )}

        <ol className="cat-list">
          {rows.map((r, i) => {
            const n = r.id ? (counts[r.id] ?? 0) : 0;
            return (
              <li className={`cat-row${r.active ? "" : " cat-row--off"}`} key={r.key} id={`cat-${r.key}`}>
                <div className="cat-row__pic">
                  <div className="img-tile__pic">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.image_url && <img src={r.image_url} alt="" />}
                    {!r.image_url && <span className="cat-row__nopic">Sin foto</span>}
                  </div>
                  <ImageUpload
                    folder="lineas"
                    demo={demo}
                    label={r.image_url ? "Cambiar foto" : "Subir foto"}
                    onUploaded={([f]) => upd(r.key, { image_url: f.url })}
                  />
                </div>

                <div className="cat-row__fields">
                  <label className="field">
                    <span>Nombre</span>
                    <input
                      className="input"
                      value={r.name}
                      maxLength={60}
                      placeholder="Ej.: Bodys & catsuits"
                      onChange={(e) =>
                        upd(r.key, { name: e.target.value, ...(r.slugTouched ? {} : { slug: slugify(e.target.value) }) })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Descripción corta</span>
                    <textarea
                      className="textarea"
                      rows={2}
                      style={{ minHeight: 64 }}
                      value={r.description}
                      maxLength={400}
                      placeholder="Se ve debajo del nombre en el inicio"
                      onChange={(e) => upd(r.key, { description: e.target.value })}
                    />
                  </label>
                  <p className="cat-row__meta">
                    <span>
                      {r.id ? (n === 0 ? "Sin productos" : n === 1 ? "1 producto" : `${n} productos`) : "Nueva, sin guardar"}
                    </span>
                    <span className="cat-row__url">…/tienda?categoria={r.slug || slugify(r.name) || "nombre"}</span>
                  </p>
                </div>

                <div className="cat-row__side">
                  <label className="toggle toggle--inline">
                    <input type="checkbox" checked={r.active} onChange={(e) => upd(r.key, { active: e.target.checked })} />
                    <span>Visible</span>
                  </label>
                  <div className="cat-row__order" role="group" aria-label={`Orden de ${r.name || "la categoría"}`}>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir">
                      ↑
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Bajar">
                      ↓
                    </button>
                  </div>
                  {confirm === r.key ? (
                    <span className="cat-row__confirm">
                      <button type="button" className="link danger" onClick={() => remove(r)} disabled={pending}>
                        Sí, borrar
                      </button>
                      <button type="button" className="link" onClick={() => setConfirm(null)}>
                        No
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="link danger"
                      disabled={n > 0 || demo}
                      title={n > 0 ? "Tiene productos: pasalos a otra categoría u ocultala" : undefined}
                      onClick={() => (r.id ? setConfirm(r.key) : remove(r))}
                    >
                      {r.id ? "Borrar" : "Descartar"}
                    </button>
                  )}
                  {n > 0 && <small className="muted cat-row__why">Para borrarla, primero mové sus productos.</small>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="savebar">
        <SaveMessage msg={msg} />
        <a href="/tienda" target="_blank" rel="noopener" className="btn btn--ghost">
          Ver la tienda
        </a>
        <button className="btn" disabled={pending} onClick={save}>
          {pending ? "Guardando…" : "Guardar cambios"}
        </button>
      </div>
    </div>
  );
}
