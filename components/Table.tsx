import type { Recipe } from "@/lib/recipes";

/** A pot and one enamel plate per person, seen from above. */
export function Table({ people, food, label }: { people: number; food: Recipe["food"]; label: string }) {
  const plate = people > 8 ? 46 : people > 6 ? 52 : 60;
  const pot = 74 + people * 3.2;
  const bits = Array.from({ length: 26 }, (_, i) => {
    const a = i * 2.4, d = Math.sqrt((i + 0.5) / 26) * (pot - 22);
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 5 + (i % 3) * 1.6, c: food.bits[i % food.bits.length] };
  });
  return (
    <svg className="table" viewBox="-260 -260 520 520" role="img" aria-label={label}>
      {Array.from({ length: people }, (_, i) => {
        const a = (i / people) * 360 + 90;
        return (
          <g key={i} transform={`rotate(${a}) translate(192 0) rotate(${-a})`}>
            <ellipse cx="7" cy="10" rx={plate} ry={plate} fill="#c98700" opacity=".55" />
            <circle r={plate} fill="#1d3fbf" />
            <circle r={plate - 4.5} fill="#fff" />
            <circle r={plate * 0.66} fill="#e9eefb" />
            <circle r={plate * 0.64} cx="1.5" cy="2" fill="#fff" />
            <circle r={plate * 0.42} fill={food.base} />
            {food.bits.map((c, j) => (
              <circle key={j} cx={Math.cos(j * 2.1 + i) * plate * 0.22} cy={Math.sin(j * 2.1 + i) * plate * 0.22} r={plate * 0.085} fill={c} />
            ))}
          </g>
        );
      })}
      <g>
        <circle cx="9" cy="13" r={pot + 8} fill="#c98700" opacity=".55" />
        <rect x={-pot - 24} y="-17" width={2 * pot + 48} height="34" rx="15" fill="#16309a" />
        <circle r={pot + 8} fill="#1d3fbf" />
        <circle r={pot} fill="#fff" />
        <circle r={pot - 6} fill="#16309a" />
        <circle r={pot - 10} cx="1" cy="3" fill={food.base} />
        {bits.map((b, i) => <circle key={i} cx={b.x} cy={b.y + 2} r={b.r} fill={b.c} />)}
      </g>
    </svg>
  );
}
