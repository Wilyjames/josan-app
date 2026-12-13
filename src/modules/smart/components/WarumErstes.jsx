// ============================================================
//  N4 · 13.12.2026 — ligne 208, parts JosanBand et Herkunft (clé zwilling:warum_erstes_1213 ; voir ../warumErstes.js).
//  Deux rendus, et aucun calcul : la chaîne d'une phrase de la bande, et la ligne du temps d'une provenance.
//  La chaîne n'est bâtie qu'à l'ouverture, avec l'heure de cette ouverture.
// ============================================================
import { useMemo, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { zustandAbonnieren, zustandStand } from "../../zwillingZustand/zustand.js";
import { useConceptPlan } from "../../zwillingRegler/conceptReste/laden.js";
import { berlinTag } from "../../../lib/dates.js";
import { satzWarum, herkunftZeitleiste } from "../warumErstes.js";

const zeitDe = (iso) => {
  const s = String(iso || "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}`;
  try { return new Date(s).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
};
const fmtH = (h) => `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(h)} Std.`;

const STIL = {
  ol: { listStyle: "none", margin: "6px 0", padding: 0, display: "flex", flexDirection: "column", gap: 6 },
  li: { display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "2px 16px", minWidth: 0 },
  meta: { fontSize: "var(--fs-sm)", color: "var(--tx-muted)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  erst: { marginLeft: 6, fontSize: "var(--fs-xs)", fontWeight: 650, color: "var(--akzent-tx)" },
  leise: { color: "var(--tx-muted)" },
  h: { margin: "8px 0 2px", fontSize: "var(--fs-sm)", fontWeight: 650 },
};

const LEISE = new Set(["ursache", "ausloeser", "katalog", "unbekannt", "ungemessen"]);

function Zeile({ k }) {
  const meta = k.zeit ? `${zeitDe(k.zeit)}${k.alter ? ` · ${tt(k.alter)}` : ""}` : k.tag && k.art !== "betroffen" ? k.tag : "";
  return (
    <li style={STIL.li} data-art={k.art} {...(k.erstes ? { "data-erstes": "" } : {})}>
      <span style={k.art === "fakt" ? { fontWeight: 650 } : LEISE.has(k.art) ? STIL.leise : null}>
        {k.art === "betroffen" ? <>{k.zahl} {tt(k.text)} · {fmtH(k.stunden)}{k.tag ? ` · ${tt("ab")} ${k.tag}` : ""}</> : tt(k.text)}
        {k.wer ? ` · ${k.wer}` : ""}
        {k.erstes ? <b style={STIL.erst}>{tt("erstes Ereignis")}</b> : null}
      </span>
      <span style={STIL.meta}>{meta}</span>
    </li>
  );
}

/** La chaîne d'une phrase de la bande Josan, jusqu'au premier événement (rendue seulement « Warum? » ouvert).
 *  Le constat n'est pas répété : la phrase est écrite juste au-dessus. */
export function BandWarumKette({ s }) {
  const stand = useSyncExternalStore(zustandAbonnieren, zustandStand, zustandStand);
  const plan = useConceptPlan(true);
  const fakten = stand && Array.isArray(stand.fakten) ? stand.fakten : [];
  const schichten = plan && Array.isArray(plan.schichten) ? plan.schichten : [];
  const kette = useMemo(() => satzWarum(s, { fakten, schichten, jetzt: new Date(), heute: berlinTag(new Date()) }), [s, fakten, schichten]);
  return (
    <ol style={STIL.ol} data-anker="josan-warum-kette" aria-label={tt("Ursachenkette")}>
      {kette.filter((k) => k.art !== "fakt").map((k, i) => <Zeile key={`${k.art}|${i}`} k={k} />)}
    </ol>
  );
}

/** La ligne du temps d'une provenance ; rien de daté : la phrase qui le dit. */
export function HerkunftZeitleiste({ herkunft, erstes = null }) {
  const e = typeof erstes === "function" ? erstes() : erstes;
  const liste = herkunftZeitleiste(herkunft, { erstes: e, jetzt: new Date() });
  return (
    <section className="hk-abschnitt" data-anker="herkunft.zeitleiste">
      <h4 className="hk-h" style={STIL.h}>{tt("Seit wann")}</h4>
      {liste.length ? (
        <ol style={{ ...STIL.ol, fontSize: "var(--fs-sm)", gap: 4 }}>
          {liste.map((k, i) => <Zeile key={`${k.text}|${i}`} k={{ ...k, art: "zeit" }} />)}
        </ol>
      ) : <p className="hk-grund" data-anker="herkunft.zeitleiste-leer" style={STIL.leise}>{tt("Kein datiertes Ereignis — die Zahl zeigt den Stand von jetzt.")}</p>}
    </section>
  );
}

/** Le composant par défaut (audit de rendu hors ligne) : la chaîne de la bande ; sans phrase, une liste vide. */
export default BandWarumKette;
