// ============================================================
//  PLANSPIEL 1222 · ville-terrain (K8) — LE CHEMIN DESSINÉ : un morceau de la ville (même perspective, mêmes couleurs, de nuit). La route
//  part de la personne et passe par ses lieux, dans l'ordre ; faite = verte, à venir = pointillée ; la personne se tient là où elle doit agir,
//  devant une barrière quand quelque chose est ouvert. Pas de liste : le texte tient au lieu. Une phrase dit le chemin au lecteur d'écran.
//  Sert au Planspiel seulement : aucune lecture, aucun geste à lui (`knopf` vient de l'hôte). Chez le Mitarbeiter, le texte (ordre du Chef, 23.12.).
// ============================================================
import { STAND_WORT, wegText, zeilen } from "./wege.js";
import { WEG_CSS, FARBE } from "./stil.js";

const B = 340, SCHRITT = 112, OBEN = 80, RAND = 62;
// un liseré de nuit autour des mots : la route passe derrière sans les couper
const HALO = { stroke: "#0A1826", strokeWidth: 6, paintOrder: "stroke", strokeLinejoin: "round" };
const p = (x, y) => `${Math.round(x * 10) / 10},${Math.round(y * 10) / 10}`;
/** Un bloc isométrique posé en (x, y) : demi-largeur a, hauteur h. */
function Block({ x, y, a, h, dach, links = "#1B3A50", rechts = "#142C3E" }) {
  const b = a / 2;
  return <g><polygon points={[p(x - a, y), p(x, y + b), p(x, y + b - h), p(x - a, y - h)].join(" ")} fill={links} /><polygon points={[p(x + a, y), p(x, y + b), p(x, y + b - h), p(x + a, y - h)].join(" ")} fill={rechts} />
    <polygon points={[p(x - a, y - h), p(x, y - b - h), p(x + a, y - h), p(x, y + b - h)].join(" ")} fill={dach} /></g>;
}
const Platte = ({ x, y, f }) => <polygon points={[p(x - 46, y), p(x, y - 23), p(x + 46, y), p(x, y + 23)].join(" ")} fill="#10283A" stroke={f} strokeWidth="1.5" />;
export function Figur({ x, y, f, helm }) {
  return <g aria-hidden="true"><ellipse cx={x} cy={y + 1} rx="9" ry="4.5" fill="#050D15" /><path d={`M${x - 6.5} ${y}v-13a6.5 6.5 0 0 1 13 0v13z`} fill={f} /><circle cx={x} cy={y - 25} r="6" fill="#F1D3B2" />
    {helm ? <path d={`M${x - 8} ${y - 26}a8 7.5 0 0 1 16 0z`} fill="#FFF3D6" stroke="#8A5A2B" strokeWidth="1" /> : null}</g>;
}
/** Le bâtiment de chaque lieu : reconnaissable, sans chiffre. */
function Haus({ id, x, y, f }) {
  switch (id) {
    case "fahrt": return <g><Block x={x} y={y + 3} a={24} h={9} dach={f} /><Block x={x - 2} y={y - 5} a={13} h={8} dach="#9FEAFF" links="#2F6079" rechts="#244C61" /><circle cx={x - 12} cy={y + 11} r="3.4" fill="#050D15" /><circle cx={x + 12} cy={y + 11} r="3.4" fill="#050D15" /></g>;
    case "unterkunft": return <g><Block x={x} y={y} a={20} h={18} dach={f} /><polygon points={[p(x - 22, y - 18), p(x, y - 42), p(x, y - 7)].join(" ")} fill={f} opacity=".9" /><polygon points={[p(x + 22, y - 18), p(x, y - 42), p(x, y - 7)].join(" ")} fill={f} opacity=".6" /><rect x={x - 13} y={y - 9} width="6" height="7" fill="#FFD27A" transform={`skewY(0)`} /></g>;
    case "material": return <g><Block x={x - 11} y={y + 1} a={13} h={12} dach={f} /><Block x={x + 12} y={y + 3} a={11} h={10} dach={f} /><Block x={x} y={y - 10} a={10} h={9} dach={f} /></g>;
    case "dokumente": case "nachweis": return <g><Block x={x} y={y} a={20} h={12} dach="#244C61" /><polygon points={[p(x - 13, y - 14), p(x + 5, y - 5), p(x + 5, y - 35), p(x - 13, y - 44)].join(" ")} fill="#F2F7FA" /><path d={`M${x - 9} ${y - 35}l10 5M${x - 9} ${y - 29}l10 5M${x - 9} ${y - 23}l7 3.5`} stroke={f} strokeWidth="2" /></g>;
    case "arbeit": case "vorort": return <g><Block x={x + 10} y={y + 3} a={15} h={12} dach={f} /><path d={`M${x - 12} ${y + 4}V${y - 46}M${x - 24} ${y - 38}h46M${x + 14} ${y - 38}v14M${x - 12} ${y - 46}l26 8`} stroke="#F2A33A" strokeWidth="2.6" fill="none" /></g>;
    case "team": return <g><Figur x={x - 15} y={y + 5} f="#7FA0B8" /><Figur x={x + 15} y={y + 5} f="#7FA0B8" /><Figur x={x} y={y + 10} f="#7FA0B8" /></g>;
    case "pruefung": return <g><Block x={x} y={y} a={17} h={34} dach={f} /><path d={`M${x - 6} ${y - 33}l4 3.6 8-6.8`} stroke="#0A1826" strokeWidth="2.6" fill="none" /></g>;
    default: return <g><Block x={x} y={y} a={27} h={6} dach="#244C61" /><Block x={x} y={y - 7} a={17} h={13} dach={f} /></g>;   // la gare de la Schicht
  }
}
const FERTIG = new Set(["ok", "info"]);

export function WegBild({ weg, kopf = "", t = (s) => s }) {
  if (!weg || !weg.halte.length) return null;
  const n = weg.halte.length, H = OBEN + n * SCHRITT + 14, f0 = FARBE[weg.rolle];
  const P = weg.halte.map((h, i) => ({ ...h, x: i % 2 ? B - RAND : RAND, y: OBEN + 52 + i * SCHRITT }));
  const start = { x: B - RAND, y: 48 };
  // où se tient la personne : au lieu de sa prochaine action, sinon au dernier lieu prêt d'affilée, sinon au départ
  let hier = weg.naechste ? P.findIndex((h) => h.id === weg.naechste.halt) : -1;
  if (hier < 0 && !weg.naechste) for (let i = 0; i < n && FERTIG.has(P[i].stand); i += 1) hier = i;
  const strecke = (a, b) => `M${p(a.x, a.y)} C${p(a.x, a.y + 46)} ${p(b.x, b.y - 46)} ${p(b.x, b.y)}`;
  return (
    <svg className="vt-bild" viewBox={`0 0 ${B} ${H}`} role="img" aria-label={wegText(weg)} data-vt-bild={weg.rolle}>
      {[start, ...P.slice(0, -1)].map((a, i) => { const d = strecke(a, P[i]), fertig = FERTIG.has(P[i].stand); return <g key={P[i].id}><path d={d} stroke="#132B3D" strokeWidth="15" fill="none" /><path d={d} stroke={fertig ? FARBE.ok : "#5B7488"} strokeWidth="2.6" strokeDasharray={fertig ? undefined : "7 7"} fill="none" /></g>; })}
      <Platte x={start.x} y={start.y} f={f0} />
      <text x={start.x - 58} y={start.y - 6} textAnchor="end" {...HALO} fontSize="17" fontWeight="800" fill="#F2F7FA">{kopf}</text>
      <text x={start.x - 58} y={start.y + 13} textAnchor="end" {...HALO} fontSize="14.5" fill={f0}>{t(weg.rolle === "sakra" ? "Sakra vor Ort" : "Mitarbeiter")}</text>
      {P.map((h, i) => {
        const links = i % 2 === 0, f = FARBE[h.stand] || FARBE.ungemessen, tx = links ? h.x + 56 : h.x - 56, anker = links ? "start" : "end", zu = weg.naechste && i === hier, Z = zeilen(t(h.wert), 24);
        const wort = STAND_WORT[h.stand];
        return (
          <g key={h.id} data-vt-halt={h.id} data-stand={h.stand}>
            <title>{`${t(h.wort)}: ${t(h.wert)}`}</title>
            <Platte x={h.x} y={h.y} f={f} />
            <g opacity={h.stand === "kommt" ? 0.55 : 1}><Haus id={h.id} x={h.x} y={h.y - 2} f={f} /></g>
            {zu ? <g><path d={`M${h.x - 26} ${h.y - 30}l52 -14`} stroke="#FF8A80" strokeWidth="5" strokeLinecap="round" /><path d={`M${h.x - 26} ${h.y - 30}l52 -14`} stroke="#F2F7FA" strokeWidth="5" strokeDasharray="6 8" /><path d={`M${h.x - 26} ${h.y - 32}v22`} stroke="#F2F7FA" strokeWidth="3" /></g> : null}
            <text x={tx} y={h.y - 16} textAnchor={anker} {...HALO} fontSize="16.5" fontWeight="800" fill="#F2F7FA">{t(h.wort)}</text>
            {Z.map((z, j) => <text key={j} x={tx} y={h.y + 2 + j * 17} textAnchor={anker} {...HALO} fontSize="14.5" fill="#D5E3EE">{z}</text>)}
            {wort && !["ungemessen", "kommt"].includes(h.stand) ? <text x={tx} y={h.y + 2 + Z.length * 17} textAnchor={anker} {...HALO} fontSize="14.5" fontWeight="700" fill={f}>{t(wort)}</text> : null}
          </g>);
      })}
      {hier < 0 ? <Figur x={start.x} y={start.y + 6} f={f0} helm={weg.rolle === "sakra"} /> : <Figur x={P[hier].x + (hier % 2 ? 34 : -34)} y={P[hier].y + 14} f={f0} helm={weg.rolle === "sakra"} />}
    </svg>);
}

/** La carte complète : le titre, le dessin, UNE prochaine action, puis ce que la personne voit de sa Schicht (§10.5). */
export function WegKarte({ weg, kopf = "", knopf = null, titel = true, t = (s) => s, ueber = "Als Nächstes", mitNaechster = true, ruhe = "Nichts zu tun", children = null }) {
  if (!weg) return null;
  return (
    <section className="vt-weg" data-vt-weg={weg.rolle} data-bereit={weg.bereit ? "ja" : "nein"} aria-label={t(weg.rolle === "sakra" ? "Weg als Sakra" : "Weg zur Schicht")}>
      <style>{WEG_CSS}</style>
      <div className="vt-karte">
        {titel ? <h3>{t(weg.titel)}</h3> : null}
        <div className="vt-teile">
          <WegBild weg={weg} kopf={kopf} t={t} />
          <div className="vt-rechts">
            {!mitNaechster ? null : weg.naechste ? <div className="vt-naechst" data-vt-naechste=""><small>{t(ueber)}</small><b>{t(weg.naechste.verb)}</b>{weg.naechste.sub ? <p>{t(weg.naechste.sub)}</p> : null}{knopf}</div>
              : weg.bereit ? <div className="vt-naechst" data-ruhe="" data-vt-naechste="keine"><small>{t(ueber)}</small><b>{t(ruhe)}</b></div>
              : <div className="vt-naechst" data-vt-naechste="offen"><small>{t(ueber)}</small><b>{t(weg.halte.some((h) => h.stand !== "ungemessen") ? "Nichts, soweit gelesen" : "Noch nicht zu sagen")}</b><p>{`${t("Nicht gelesen")}: ${weg.halte.filter((h) => h.stand === "ungemessen").map((h) => t(h.wort)).concat(weg.listeOffen ? [t("Noch offen")] : []).join(", ") || t("Schichten")}`}</p></div>}
            {weg.felder.length ? <dl className="vt-felder">{weg.felder.map(([w, v]) => [<dt key={`${w}-w`}>{t(w)}</dt>, <dd key={w}>{t(v)}</dd>])}</dl> : null}
            {weg.hinweis ? <p className="vt-unter" data-vt-hinweis="">{t(weg.hinweis)}</p> : null}
            {children}
          </div>
        </div>
      </div>
    </section>);
}
export default WegKarte;
