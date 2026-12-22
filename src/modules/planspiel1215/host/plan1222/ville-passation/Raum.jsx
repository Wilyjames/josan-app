// PLANSPIEL 1222 · ville-passation (K5) — une pièce du bâtiment « Übergabe », dessinée dans la perspective de la ville : sol, deux murs,
// la porte vers la pièce suivante (fermée = là où ça bloque), le meuble du métier et, dedans, les vrais objets. PUR.
const poly = (p) => p.map((q) => q.join(",")).join(" ");
/** Un point du sol (0..1, 0..1) → l'écran ; `h` = la hauteur. */
const P = (u, v, h = 0) => [90 + (u - v) * 78, 58 + (u + v) * 39 - h];
function Kiste({ u, v, w = 0.2, t = 0.2, h = 12, f = "#2F5670", o = "#4C86A8", s = "#1D3A4E" }) {
  const a = P(u, v, h), b = P(u + w, v, h), c = P(u + w, v + t, h), d = P(u, v + t, h), b0 = P(u + w, v), c0 = P(u + w, v + t), d0 = P(u, v + t);
  return <g><polygon points={poly([d, c, c0, d0])} fill={f} /><polygon points={poly([b, c, c0, b0])} fill={s} /><polygon points={poly([a, b, c, d])} fill={o} /></g>;
}
function Mensch({ u, v, f = "#FFD08A" }) { const [x, y] = P(u, v); return <g><ellipse cx={x} cy={y} rx="9" ry="4" fill="#000" opacity=".35" /><path d={`M${x - 7} ${y}v-13a7 7 0 0 1 14 0v13z`} fill={f} /><circle cx={x} cy={y - 26} r="5.5" fill={f} /></g>; }
const blatt = (u, v, h, f = "#F2F7FA") => <polygon points={poly([P(u, v, h), P(u + 0.13, v, h), P(u + 0.13, v + 0.16, h), P(u, v + 0.16, h)])} fill={f} />;
const MAPPE = { ueberfaellig: ["#B4502F", "#FF8A66", "#7E3519"], heute: ["#A9772C", "#FFD08A", "#76521B"] };

export default function Raum({ nr, stand, zahl = null, dossiers = [], letzte = false }) {
  const zuTuer = stand === "fehlt", rand = { fertig: "#7FF0CC", hier: "#C9B8FF", fehlt: "#FFD08A" }[stand] || "#3B5A70", hell = stand === "fertig" || stand === "hier";
  const mehr = dossiers.length - 6;
  return (
    <svg className="vp-raum" viewBox="0 0 180 142" aria-hidden="true" data-raum={nr} data-tuer={letzte ? undefined : zuTuer ? "zu" : "auf"}>
      <polygon points={poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)])} fill={hell ? "#1C3648" : "#132633"} stroke={rand} strokeWidth="1.5" />
      <polygon points={poly([P(0, 0), P(0, 1), P(0, 1, 40), P(0, 0, 40)])} fill="#17303F" stroke={rand} strokeWidth="1" />
      <polygon points={poly([P(0, 0), P(1, 0), P(1, 0, 40), P(0, 0, 40)])} fill="#1F3E51" stroke={rand} strokeWidth="1" />
      {letzte ? null : <polygon points={poly([P(0.62, 0), P(0.86, 0), P(0.86, 0, 30), P(0.62, 0, 30)])} fill={zuTuer ? "#8A5A1E" : "#07131C"} stroke={zuTuer ? "#FFD08A" : rand} strokeWidth="1.4" />}
      {zuTuer && !letzte ? <circle cx={P(0.82, 0, 14)[0]} cy={P(0.82, 0, 14)[1]} r="1.8" fill="#FFD08A" /> : null}
      {nr === 1 ? <><Kiste u={0.2} v={0.3} w={0.5} t={0.25} h={15} />{stand === "fertig" ? blatt(0.35, 0.34, 15.5) : null}</> : null}
      {nr === 2 ? <><Kiste u={0.18} v={0.3} w={0.3} t={0.3} h={15} />{stand === "fertig" ? <>{blatt(0.24, 0.36, 15.5)}<Mensch u={0.68} v={0.5} f="#C9B8FF" /></> : null}</> : null}
      {nr === 3 ? <><Kiste u={0.08} v={0.1} w={0.8} t={0.16} h={24} />
        {dossiers.slice(0, 6).map((d, i) => { const [f, o, s] = MAPPE[d.fristLage] || ["#2F6F7E", "#7FD8E8", "#1C4852"]; return <Kiste key={d.id} u={0.2 + (i % 3) * 0.24} v={0.42 + Math.floor(i / 3) * 0.26} w={0.17} t={0.15} h={10} f={f} o={o} s={s} />; })}
        {stand === "hier" ? <Mensch u={0.12} v={0.72} f="#C9B8FF" /> : null}
        {mehr > 0 ? <text x="90" y="132" textAnchor="middle" fontSize="11" fill="#F2F7FA">und {mehr} weitere</text> : null}</> : null}
      {nr === 4 ? <><Kiste u={0.15} v={0.45} w={0.65} t={0.16} h={18} />{stand === "fertig" ? blatt(0.4, 0.45, 18.5) : null}</> : null}
      {nr === 5 ? <><Kiste u={0.35} v={0.25} w={0.45} t={0.25} h={15} />{stand === "hier" ? <Mensch u={0.35} v={0.68} /> : null}</> : null}
      {zahl != null && zahl > 0 ? <g><circle cx="152" cy="22" r="13" fill="#0A1823" stroke={rand} strokeWidth="1.6" /><text x="152" y="26.5" textAnchor="middle" fontSize="13" fontWeight="700" fill="#F2F7FA">{zahl}</text></g> : null}
    </svg>
  );
}
