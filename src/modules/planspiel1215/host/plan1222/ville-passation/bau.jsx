// PLANSPIEL 1222 · ville-passation (K5) — les formes communes des pièces, dans la perspective de la ville. PUR.
/* eslint-disable react-refresh/only-export-components */
export const poly = (p) => p.map((q) => q.join(",")).join(" ");
/** Un point du sol (0..1, 0..1) → l'écran ; `h` = la hauteur. */
export const P = (u, v, h = 0) => [90 + (u - v) * 78, 58 + (u + v) * 39 - h];
export function Kiste({ u, v, w = 0.2, t = 0.2, h = 12, f = "#2F5670", o = "#4C86A8", s = "#1D3A4E" }) {
  const a = P(u, v, h), b = P(u + w, v, h), c = P(u + w, v + t, h), d = P(u, v + t, h), b0 = P(u + w, v), c0 = P(u + w, v + t), d0 = P(u, v + t);
  return <g><polygon points={poly([d, c, c0, d0])} fill={f} /><polygon points={poly([b, c, c0, b0])} fill={s} /><polygon points={poly([a, b, c, d])} fill={o} /></g>;
}
export function Mensch({ u, v, f = "#FFD08A" }) { const [x, y] = P(u, v); return <g><ellipse cx={x} cy={y} rx="9" ry="4" fill="#000" opacity=".35" /><path d={`M${x - 7} ${y}v-13a7 7 0 0 1 14 0v13z`} fill={f} /><circle cx={x} cy={y - 26} r="5.5" fill={f} /></g>; }
export const blatt = (u, v, h, f = "#F2F7FA") => <polygon points={poly([P(u, v, h), P(u + 0.13, v, h), P(u + 0.13, v + 0.16, h), P(u, v + 0.16, h)])} fill={f} />;
/** La coque d'une pièce : le sol, deux murs, la porte vers la suite. tuer : auf | zu | keine. */
export function Huelle({ rand = "#3B5A70", hell = false, tuer = "auf", warn = false }) {
  return <g>
    <polygon points={poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)])} fill={hell ? "#1C3648" : "#132633"} stroke={rand} strokeWidth="1.5" />
    <polygon points={poly([P(0, 0), P(0, 1), P(0, 1, 40), P(0, 0, 40)])} fill="#17303F" stroke={rand} strokeWidth="1" />
    <polygon points={poly([P(0, 0), P(1, 0), P(1, 0, 40), P(0, 0, 40)])} fill="#1F3E51" stroke={rand} strokeWidth="1" />
    {tuer === "keine" ? null : <polygon points={poly([P(0.62, 0), P(0.86, 0), P(0.86, 0, 30), P(0.62, 0, 30)])} fill={tuer === "auf" ? "#07131C" : warn ? "#8A5A1E" : "#2A4355"} stroke={tuer === "auf" ? rand : warn ? "#FFD08A" : "#5B7588"} strokeWidth="1.4" />}
    {tuer === "zu" ? <circle cx={P(0.82, 0, 14)[0]} cy={P(0.82, 0, 14)[1]} r="1.8" fill={warn ? "#FFD08A" : "#9FB6C6"} /> : null}
  </g>;
}
