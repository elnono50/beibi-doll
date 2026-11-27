"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { money } from "@/lib/format";
import { colorHasStock, colorsOf, imagesFor, LOW_STOCK, stockSummary, swatchBg } from "@/lib/stock";
import type { Product } from "@/lib/types";

const MAX_DOTS = 5;

/**
 * Tarjeta de producto. Si la prenda tiene varios colores, los circulitos se pueden tocar:
 * cambian la foto de la tarjeta y el enlace abre la ficha ya en ese color.
 */
export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const colors = colorsOf(product);
  const [picked, setPicked] = useState<string>();
  const shown = picked ? imagesFor(product, picked) : product.images;
  const [a, b] = shown;
  const { total, soldOut } = stockSummary(product);
  const off =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round((1 - product.price / product.compare_at_price) * 100)
      : 0;
  const tag = soldOut ? "Sin stock" : off ? `−${off}%` : total > 0 && total <= LOW_STOCK ? "Últimas" : null;
  const href = `/producto/${product.slug}${picked ? `?color=${encodeURIComponent(picked)}` : ""}`;

  return (
    <article className="card">
      <Link href={href} className="card__link">
        <div className="card__img">
          {a && (
            <Image
              key={a.id}
              src={a.url}
              alt={a.alt || product.name}
              fill
              sizes="(max-width: 760px) 50vw, 25vw"
              priority={priority}
            />
          )}
          {b && <Image key={`alt-${b.id}`} src={b.url} alt="" fill sizes="(max-width: 760px) 50vw, 25vw" className="card__alt" />}
          {tag && (
            <span className={`mini-tag${soldOut ? " mini-tag--sold" : ""}`}>
              <span>{tag}</span>
            </span>
          )}
        </div>
        <div className="card__body">
          <span className="card__name">{product.name}</span>
          <span className="price">
            {money(product.price)}
            {off > 0 && <s>{money(product.compare_at_price!)}</s>}
          </span>
        </div>
      </Link>
      {colors.length > 1 && (
        <div className="card__swatches" role="group" aria-label={`Colores de ${product.name}`}>
          {colors.slice(0, MAX_DOTS).map((c) => {
            const out = !colorHasStock(product, c.name);
            return (
              <button
                key={c.name}
                type="button"
                className={`card__dot${out ? " card__dot--out" : ""}`}
                aria-pressed={picked === c.name}
                aria-label={`Ver en ${c.name}${out ? " (sin stock)" : ""}`}
                title={c.name}
                onClick={() => setPicked((p) => (p === c.name ? undefined : c.name))}
              >
                <span style={{ background: swatchBg(c) }} />
              </button>
            );
          })}
          {colors.length > MAX_DOTS && (
            <Link href={`/producto/${product.slug}`} className="card__more" aria-label={`Ver los ${colors.length} colores`}>
              +{colors.length - MAX_DOTS}
            </Link>
          )}
        </div>
      )}
    </article>
  );
}
