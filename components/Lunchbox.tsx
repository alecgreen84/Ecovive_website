"use client";
import { foods, oneTap, type FoodId, type SectionId } from "@/lib/foods";
import { BOX, PICTURE_WIDTH, layout, sectionIds, sections } from "@/lib/lunchbox";
import type { Box } from "@/lib/nutrition";
import { FoodArt } from "./FoodArt";

/** The open lunchbox. With `onRemove`, tapping food takes it out and tapping a section opens its foods. */
export function Lunchbox({ box, label, onRemove, onSection }: {
  box: Box; label: string; onRemove?: (id: FoodId) => void; onSection?: (id: SectionId) => void;
}) {
  const placed = layout(box);
  const filled = new Set(placed.map((p) => foods[p.id].section));
  return (
    <svg className="lunchbox" viewBox={`0 -8 ${PICTURE_WIDTH} ${BOX.h + 18}`} role="img" aria-label={label}>
      <rect x="0" y="8" width={BOX.w} height={BOX.h} rx="52" fill="#1f351c" />
      <rect x="0" y="-4" width={BOX.w} height={BOX.h} rx="52" fill="#4d7239" />
      <rect x="9" y="5" width={BOX.w - 18} height={BOX.h - 18} rx="44" fill="#638a4b" />
      {sectionIds.map((id) => {
        const s = sections[id];
        return (
          <g key={id} onClick={onSection && (() => onSection(id))} className={onSection && "section"}>
            {id === "drink" ? <rect x={s.x + 2} y={s.y} width={s.w - 4} height={s.h} rx="30" fill="#eef1e4" stroke="#b9c7a4" strokeWidth="3" strokeDasharray="10 8" /> : (
              <>
                <rect x={s.x} y={s.y - 4} width={s.w} height={s.h} rx="30" fill="#3d5f2d" />
                <rect x={s.x + 3} y={s.y + 2} width={s.w - 6} height={s.h - 8} rx="27" fill="#f7f2e9" />
              </>
            )}
            {!filled.has(id) && <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 8} textAnchor="middle">{s.name}</text>}
          </g>
        );
      })}
      {placed.map(({ key, id, x, y, scale, tilt }) => (
        <g key={key} className="placed" style={{ transform: `translate(${x}px, ${y}px) scale(${scale})` }} onClick={onRemove && (() => onRemove(id))}>
          {onRemove && <title>{`Take out ${oneTap(id)}`}</title>}
          <g className={onRemove && "drop"}>
            <g transform={`rotate(${tilt})`}>
              <ellipse cx="3" cy="6" rx={foods[id].size[0] * 0.46} ry={foods[id].size[1] * 0.44} fill="#6d5a3c" opacity=".22" />
              <FoodArt id={id} />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
