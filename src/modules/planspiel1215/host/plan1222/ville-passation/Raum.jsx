// PLANSPIEL 1222 · ville-passation (K5) — une pièce du bâtiment « Übergabe », dessinée dans la perspective de la ville : sol, deux murs,
// la porte vers la pièce suivante (fermée = là où ça bloque), le meuble du métier et, dedans, les vrais objets. PUR.
import { Huelle, Kiste, Mensch, blatt } from "./bau.jsx";

const MAPPE = { ueberfaellig: ["#B4502F", "#FF8A66", "#7E3519"], heute: ["#A9772C", "#FFD08A", "#76521B"] };

export default function Raum({ nr, stand, zahl = null, dossiers = [], letzte = false }) {
  const zuTuer = stand === "fehlt", rand = { fertig: "#7FF0CC", hier: "#C9B8FF", fehlt: "#FFD08A" }[stand] || "#3B5A70", hell = stand === "fertig" || stand === "hier";
  const mehr = dossiers.length - 6;
  return (
    <svg className="vpa-raum" viewBox="0 0 180 142" aria-hidden="true" data-raum={nr} data-tuer={letzte ? undefined : zuTuer ? "zu" : "auf"}>
      <Huelle rand={rand} hell={hell} tuer={letzte ? "keine" : zuTuer ? "zu" : "auf"} warn />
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
