// ============================================================
//  PROJEKTE · D1 — LES ABRUFE PROPOSÉS DEPUIS LES LN FREIGEGEBEN (branchement, M10 06.12 ; module pur
//  src/lib/lv/lnAbrufTabelle.js, posé avec D1 a436ae41f5 ; rapport travail/M10/GRAND-CHANTIER/C/d1-abruf.md, diffs (a)–(c)).
//  Clé CLIENT `projekte:ln_abruf_vorschlag_1204` : ce composant n'est monté QUE sous la clé (lnAbrufVorschlagAn) ; AUS, rien
//  n'est importé au rendu, rien n'est lu — l'écran d'hier à l'octet (banc ln-abruf-vorschlag-1204-aus).
//  Rien n'est écrit sans la Leitung : « Übernehmen » passe l'updater IDEMPOTENT abrufHinzufuegen à la porte existante (onLos,
//  la même que « LN speichern ») ; une ligne « zuzuordnen » ne part qu'avec une position choisie. Aucune heure recalculée, aucune
//  donnée de paie, aucun nom affiché (le module compte les personnes, l'écran montre des positions et des quantités).
// ============================================================
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { sGet } from "../../../lib/storage.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { abrufVorschlaegeFuerProjekt, abrufAusVorschlag, abrufHinzufuegen, abrufAbweichungen, GRUND_TEXT, QUELLE_TEXT } from "../../../lib/lv/lnAbrufTabelle.js";

const OHNE = [];
const zahlText = (n) => String(n).replace(".", ",");

/** Les LN freigegeben du projet, proposés au Los `losId` ; « Übernehmen » = la porte existante (onLos). */
export default function AbrufVorschlaege({ projekt, losId, positionen = OHNE, onLos }) {
  // lu SOUS la clé seulement (le composant n'est monté qu'AN) ; la Leitung lit state:dokumente sous RLS (banc D1 ⑦)
  const q = useQuery({ queryKey: ["projekte", "ln-abruf-dokumente"], queryFn: () => sGet("state:dokumente", []) });
  const [wahl, setWahl] = useState({}); const [laeuft, setLaeuft] = useState("");
  const doks = Array.isArray(q.data) ? q.data : OHNE;
  const liste = abrufVorschlaegeFuerProjekt(projekt, doks).filter((v) => !v.losId || v.losId === losId);   // mémoïsé (mêmes objets → aucun calcul)
  const abw = abrufAbweichungen(projekt, doks).filter((a) => a.losId === losId);   // LN modifié / retiré après la confirmation : signalé, rien n'est écrit
  if (!liste.length && !abw.length) return null;
  const pos = (Array.isArray(positionen) ? positionen : OHNE).filter(Boolean);
  const kurz = (nr) => { const p = pos.find((x) => x.nr === nr); return p ? `${nr} · ${p.kurztext}` : nr; };   // libellé du LV (D9)
  return (
    <section className="pj-abstand" data-testid="lv-abruf-vorschlaege-bereich" aria-label={tt("Abruf-Vorschläge aus freigegebenen LN")}>
      {abw.map((a) => <div key={a.ln} className="hint" role="status" data-testid="lv-abruf-abweichung"><LinienIcon name="alert" size={16} /> <b>{a.ln}</b>: {tt(a.text)}</div>)}
      {liste.length > 0 && (
        <ul className="kf-liste" data-testid="lv-abruf-vorschlaege">
          {liste.map((v) => {
            const w = wahl[v.ln] || {};
            const abruf = abrufAusVorschlag(v, { wahl: w });
            return (
              <li key={v.ln} className="kf-item-z" data-testid={`lv-abruf-vorschlag-${v.ln}`} style={{ display: "block", padding: "10px 0" }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                  <LinienIcon name="doc" size={18} /><b>{v.ln}</b><span className="fns">{tt("Vorschlag aus dem freigegebenen LN")}</span>
                </div>
                <ul style={{ listStyle: "none", margin: "6px 0 8px", padding: 0 }}>
                  {v.zeilen.map((z, i) => (
                    <li key={i} className="fns" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, minHeight: 32 }}>
                      <span>{z.position ? kurz(z.position) : tt(GRUND_TEXT[z.grund] || "zuzuordnen")}</span>
                      <span>· {tt(QUELLE_TEXT[z.quelle] || z.quelle)}: <b className="tnum">{zahlText(z.menge)}</b></span>
                      {!z.position && (
                        <select className="inp w-kurz" aria-label={`${tt("Position wählen")} ${v.ln}`} value={w[i] || ""}
                          onChange={(e) => setWahl((alt) => ({ ...alt, [v.ln]: { ...(alt[v.ln] || {}), [i]: e.target.value } }))}>
                          <option value="">{tt("zuzuordnen")}</option>
                          {pos.map((p) => <option key={p.nr} value={p.nr}>{kurz(p.nr)}</option>)}
                        </select>
                      )}
                    </li>
                  ))}
                </ul>
                <button type="button" className="btn-dark" style={{ minHeight: 44 }} data-testid={`lv-abruf-uebernehmen-${v.ln}`}
                  disabled={!!laeuft || !abruf} title={!abruf ? tt("Keine Zeile mit Position") : ""}
                  onClick={async () => {
                    if (!abruf || laeuft) return;
                    setLaeuft(v.ln);
                    try { await onLos(abrufHinzufuegen(abruf)); } finally { setLaeuft(""); }
                  }}>{tt("Übernehmen")}</button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
