import type { Recipe } from "@/lib/recipes";

/** A wooden table with a pot and one stoneware plate per person, seen from above. */
export function Table({ people, food, label }: { people: number; food: Recipe["food"]; label: string }) {
  const plate = people > 8 ? 46 : people > 6 ? 52 : 60;
  const pot = 74 + people * 3.2;
  const bits = Array.from({ length: 26 }, (_, i) => {
    const a = i * 2.4, d = Math.sqrt((i + 0.5) / 26) * (pot - 22);
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 5 + (i % 3) * 1.6, c: food.bits[i % food.bits.length] };
  });
  return (
    <svg className="table" viewBox="-260 -260 520 520" role="img" aria-label={label}>
      <circle cx="0" cy="5" r="254" fill="#5b3d26" />
      <circle r="252" fill="#a97a50" />
      <g fill="none" stroke="#94673f" strokeWidth="2.5">
        {[-195, -130, -65, 0, 65, 130, 195].map((y) => {
          const x = Math.sqrt(252 ** 2 - y ** 2);
          return <path key={y} d={`M${-x} ${y}H${x}`} />;
        })}
        <path strokeWidth="1.5" d="M-190 -160q70 12 150 0M40 -98q80 -12 170 2M-230 -30q60 10 130 0M90 34q70 -10 140 0M-205 98q80 12 170 0M20 162q70 -10 140 0" />
      </g>
      {Array.from({ length: people }, (_, i) => {
        const a = (i / people) * 360 + 90;
        return (
          <g key={i} transform={`rotate(${a}) translate(192 0) rotate(${-a})`}>
            <ellipse cx="7" cy="10" rx={plate} ry={plate} fill="#3d2716" opacity=".4" />
            <circle r={plate} fill="#d9cdbb" />
            <circle r={plate - 3} fill="#faf6ef" />
            <circle r={plate * 0.66} fill="#e6dccb" />
            <circle r={plate * 0.64} cx="1.5" cy="2" fill="#f6f0e6" />
            <circle r={plate * 0.42} fill={food.base} />
            {food.bits.map((c, j) => (
              <circle key={j} cx={Math.cos(j * 2.1 + i) * plate * 0.22} cy={Math.sin(j * 2.1 + i) * plate * 0.22} r={plate * 0.085} fill={c} />
            ))}
          </g>
        );
      })}
      <g>
        <circle cx="9" cy="13" r={pot + 8} fill="#3d2716" opacity=".4" />
        <rect x={-pot - 24} y="-17" width={2 * pot + 48} height="34" rx="15" fill="#24401f" />
        <circle r={pot + 8} fill="#35572c" />
        <circle r={pot + 2} fill="#4d7239" />
        <circle r={pot - 5} fill="#1f351c" />
        <circle r={pot - 10} cx="1" cy="3" fill={food.base} />
        {bits.map((b, i) => <circle key={i} cx={b.x} cy={b.y + 2} r={b.r} fill={b.c} />)}
      </g>
    </svg>
  );
}
