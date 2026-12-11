// ============================================================
//  PROJEKTE · D1 — LES ABRUFE PROPOSÉS DEPUIS LES LN FREIGEGEBEN (branchement, M10 06.12 ; module pur
//  src/lib/lv/lnAbrufTabelle.js, posé avec D1 a436ae41f5 ; rapport travail/M10/GRAND-CHANTIER/C/d1-abruf.md, diffs (a)–(c)).
//  Clé CLIENT `projekte:ln_abruf_vorschlag_1204` : ce composant n'est monté QUE sous la clé (lnAbrufVorschlagAn) ; AUS, rien
//  n'est importé au rendu, rien n'est lu — l'écran d'hier à l'octet (banc ln-abruf-vorschlag-1204-aus).
//  Rien n'est écrit sans la Leitung : « Übernehmen » passe l'updater IDEMPOTENT abrufHinzufuegen à la porte existante (onLos,
//  la même que « LN speichern ») ; une ligne « zuzuordnen » ne part qu'avec une position choisie. Aucune heure recalculée, aucune
//  donnée de paie, aucun nom affiché (le module compte les personnes, l'écran montre des positions et des quantités).
//  M40-W2 (06.12, porte visuelle NON → rendu, décision M3 09:57Z) : une carte par proposition, alignée sur la carte du Los ;
//  chaque ligne = position (libellé du LV) puis sa quantité, jamais séparées ; le libellé choisi dans le select est redit en
//  entier ; cibles ≥ 44 px ; V7 : une ligne sans position est ANNONCÉE (« … ohne Zuordnung — wird nicht übernommen ») et le
//  bouton dit le nombre réellement repris (« 2 von 3 übernehmen »). CSS locale au composant : elle n'existe que sous la clé AN.
//  Cibles : `.shell .rf-qm-projekte .btn-ghost` (36 px) et `… .inp` (38 px) compactent l'écran Projekte sur bureau ; les deux
//  règles `.shell .abv …` ci-dessous gardent 44 px aux seules cibles de ce bloc.
//  07.12.2026 · M3 (W-C) — « échec ≠ absence » (S32 ; même famille que n°57 / n°165 / n°339). Une lecture TOMBÉE de
//  state:dokumente (réseau, session morte : sGet rend alors le miroir ou le repli `[]`, et ne le dit qu'à `sGetStand`) rendait
//  `null`, l'écran exact de « rien à proposer ». Elle devient une erreur de la requête, et l'écran le DIT (« … nicht gelesen »,
//  hint, role="status") — sans bouton, rien n'est écrit. `null` ne reste que pour une lecture RÉUSSIE sans rien à proposer,
//  et pendant le chargement. Banc : modules/projekte/__tests__/abruf-vorschlaege-nicht-gelesen-1207.
//  07.12.2026 · M3 (W-C), relecture M3 : le MIROIR n'est pas perdu — tombée avec un miroir non vide, la lecture rend
//  `{ doks, gefallen }` : les propositions du miroir restent visibles, l'avis dit « nicht neu gelesen — … veraltet » (même
//  texte quand une relecture tombe après un succès) ; sans rien d'affichable : « … nicht gelesen — … unbekannt ». L'avis est
//  la forme G6 de la maison (LeseFehlerHinweis, role="alert", « Erneut laden » → q.refetch(), cible 44 px).
// ============================================================
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { tt } from "../../../i18n.js";
import { sGetStand } from "../../../lib/storage.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";   // G6 (30.10), comme ProjekteBereich
import { abrufVorschlaegeFuerProjekt, abrufAusVorschlag, abrufHinzufuegen, abrufAbweichungen, posNr, GRUND_TEXT, QUELLE_TEXT } from "../../../lib/lv/lnAbrufTabelle.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de <select> natif (10.12)

const OHNE = [];
const zahlText = (n) => String(n).replace(".", ",");

/** V7 : ce que « Übernehmen » reprend vraiment — lignes avec position (choisie ou proposée) et quantité > 0 ; `offen` = lignes sans position. */
function uebernahmeZaehlen(zeilen, wahl = {}) {
  const z = Array.isArray(zeilen) ? zeilen : OHNE;
  let genommen = 0, offen = 0;
  z.forEach((x, i) => {
    const pos = posNr(Object.prototype.hasOwnProperty.call(wahl, i) ? wahl[i] : x && x.position);
    if (!pos) { offen++; return; }
    if (Number(x && x.menge) > 0) genommen++;
  });
  return { gesamt: z.length, genommen, offen };
}
/** Le libellé du bouton : « Übernehmen » si tout part (ou rien : bouton éteint), sinon « n von m übernehmen ». */
function uebernehmenText({ gesamt, genommen }) {
  return genommen > 0 && genommen < gesamt ? `${genommen} ${tt("von")} ${gesamt} ${tt("übernehmen")}` : tt("Übernehmen");
}
function offenText(offen) {
  return offen === 1 ? tt("1 Position ohne Zuordnung — wird nicht übernommen") : `${offen} ${tt("Positionen ohne Zuordnung — werden nicht übernommen")}`;
}

const CSS = `
.abv{display:flex;flex-direction:column;gap:var(--sp-3,12px);margin-top:var(--sp-3,12px);min-width:0}
.abv-abw{display:flex;align-items:flex-start;gap:8px;margin-top:0}
.abv-abw>svg{flex:0 0 auto;margin-top:2px}
.abv-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-3,12px);min-width:0}
.abv-karte{border:1px solid var(--linie);border-radius:var(--r-m,14px);background:var(--flaeche);padding:12px 14px;min-width:0;color:var(--tinte)}
.abv-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:var(--fs-md,14px)}
.abv-kopf>svg{flex:0 0 auto}
.abv-kopf .abv-unter{font-size:var(--fs-sm,13px);color:var(--tx-muted)}
.abv-zeilen{list-style:none;margin:10px 0 0;padding:0;min-width:0}
.abv-zeile{display:grid;grid-template-columns:minmax(0,1fr);gap:2px 16px;padding:8px 0;border-top:1px solid var(--linie);font-size:var(--fs-sm,13px);min-width:0}
.abv-pos{min-width:0;overflow-wrap:anywhere}
.abv-pos.abv-offen{color:var(--tx-muted)}
.abv-menge{color:var(--tx-muted);white-space:nowrap}
.abv-menge b{color:var(--tinte)}
.abv-wahl{grid-column:1/-1;display:flex;flex-direction:column;gap:4px;margin-top:6px;min-width:0}
.abv-wahl select{width:100%;max-width:100%;min-height:44px}
.shell .abv .abv-wahl select.inp:not(.jw):not(.datum-feld){min-height:44px}
.abv-gewaehlt{font-size:var(--fs-sm,13px);overflow-wrap:anywhere}
.abv-fuss{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:10px;padding-top:10px;border-top:1px solid var(--linie)}
.abv-fuss .abv-hinweis{flex:1 1 220px;margin:0;font-size:var(--fs-sm,13px);color:var(--tx-muted)}
.abv-fuss button{min-height:44px;margin-left:auto}
.shell .abv .abv-fuss .btn-ghost{min-height:44px}
.abv-nicht-gelesen .lese-fehler{margin:0}
.abv-nicht-gelesen button{min-height:44px}
.shell .abv .abv-nicht-gelesen .btn-ghost.sm{min-height:44px}
@media (min-width:720px){
  .abv-zeile{grid-template-columns:minmax(0,1fr) auto;align-items:baseline}
  .abv-menge{text-align:right}
  .abv-wahl{max-width:520px}
}
`;

/** 07.12.2026 · M3 (W-C) : la lecture qui dit si elle est tombée (F27, `sGetStand`) — tombée sans rien, c'est une erreur,
 *  jamais `[]` ; tombée avec un miroir non vide : `{ doks, gefallen }` (le miroir reste visible, marqué). */
async function dokumenteLesen() {
  const { wert, gefallen } = await sGetStand("state:dokumente", []);
  if (!gefallen) return wert;
  if (Array.isArray(wert) && wert.length) return { doks: wert, gefallen };
  throw new Error("state:dokumente nicht gelesen (" + gefallen + ")");
}

/** Les LN freigegeben du projet, proposés au Los `losId` ; « Übernehmen » = la porte existante (onLos). */
export default function AbrufVorschlaege({ projekt, losId, positionen = OHNE, onLos }) {
  // lu SOUS la clé seulement (le composant n'est monté qu'AN) ; la Leitung lit state:dokumente sous RLS (banc D1 ⑦)
  const q = useQuery({ queryKey: ["ln-abruf-dokumente"], queryFn: dokumenteLesen });
  const [wahl, setWahl] = useState({}); const [laeuft, setLaeuft] = useState("");
  const roh = q.data;   // un tableau (lecture réussie) ou `{ doks, gefallen }` (miroir d'une lecture tombée)
  const doks = Array.isArray(roh) ? roh : (roh && Array.isArray(roh.doks) ? roh.doks : OHNE);
  const liste = abrufVorschlaegeFuerProjekt(projekt, doks).filter((v) => !v.losId || v.losId === losId);   // mémoïsé (mêmes objets → aucun calcul)
  const abw = abrufAbweichungen(projekt, doks).filter((a) => a.losId === losId);   // LN modifié / retiré après la confirmation : signalé, rien n'est écrit
  const nichtGelesen = !!q.isError || !!(roh && !Array.isArray(roh) && roh.gefallen);   // 07.12.2026 · M3 (W-C) : lecture tombée ≠ rien à proposer
  const veraltet = nichtGelesen && doks.length > 0;   // ce qui est montré vient d'une lecture d'avant (miroir, ou succès précédent)
  if (!nichtGelesen && !liste.length && !abw.length) return null;
  const pos = (Array.isArray(positionen) ? positionen : OHNE).filter(Boolean);
  const kurz = (nr) => { const p = pos.find((x) => x.nr === nr); return p ? `${nr} · ${p.kurztext}` : nr; };   // libellé du LV (D9)
  return (
    <section className="abv" data-testid="lv-abruf-vorschlaege-bereich" aria-label={tt("Abruf-Vorschläge aus freigegebenen LN")}>
      <style>{CSS}</style>
      {nichtGelesen && (
        <div className="abv-nicht-gelesen" data-testid="lv-abruf-nicht-gelesen">
          <LeseFehlerHinweis fehler className="hint" onErneut={() => q.refetch()}
            text={veraltet ? tt("Die freigegebenen LN wurden hier nicht neu gelesen — die Vorschläge können veraltet sein.") : tt("Die freigegebenen LN wurden hier nicht gelesen — ob es Abruf-Vorschläge gibt, ist unbekannt.")} />
        </div>
      )}
      {abw.map((a) => <div key={a.ln} className="hint abv-abw" role="status" data-testid="lv-abruf-abweichung"><LinienIcon name="alert" size={16} /><span><b>{a.ln}</b>: {tt(a.text)}</span></div>)}
      {liste.length > 0 && (
        <ul className="abv-liste" data-testid="lv-abruf-vorschlaege">
          {liste.map((v) => {
            const w = wahl[v.ln] || {};
            const abruf = abrufAusVorschlag(v, { wahl: w });
            const n = uebernahmeZaehlen(v.zeilen, w);
            return (
              <li key={v.ln} className="abv-karte" data-testid={`lv-abruf-vorschlag-${v.ln}`}>
                <div className="abv-kopf">
                  <LinienIcon name="doc" size={18} /><b>{v.ln}</b><span className="abv-unter">{tt("Vorschlag aus dem freigegebenen LN")}</span>
                </div>
                <ul className="abv-zeilen">
                  {v.zeilen.map((z, i) => {
                    const gewaehlt = w[i] || "";
                    return (
                      <li key={i} className="abv-zeile" data-testid={`lv-abruf-zeile-${v.ln}-${i}`}>
                        <span className={"abv-pos" + (z.position ? "" : " abv-offen")}>{z.position ? kurz(z.position) : tt(GRUND_TEXT[z.grund] || "zuzuordnen")}</span>
                        <span className="abv-menge">{tt(QUELLE_TEXT[z.quelle] || z.quelle)}: <b className="tnum">{zahlText(z.menge)}</b></span>
                        {!z.position && (
                          <div className="abv-wahl">
                            <JosanWahl className="inp" aria-label={`${tt("Position wählen")} ${v.ln}`} value={gewaehlt}
                              onChange={(e) => setWahl((alt) => ({ ...alt, [v.ln]: { ...(alt[v.ln] || {}), [i]: e.target.value } }))}>
                              <option value="">{tt("zuzuordnen")}</option>
                              {pos.map((p) => <option key={p.nr} value={p.nr}>{kurz(p.nr)}</option>)}
                            </JosanWahl>
                            {gewaehlt && <span className="abv-gewaehlt" data-testid={`lv-abruf-gewaehlt-${v.ln}-${i}`}>→ {kurz(gewaehlt)}</span>}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <div className="abv-fuss">
                  {n.offen > 0 && <p className="abv-hinweis" role="status" data-testid={`lv-abruf-offen-${v.ln}`}>{offenText(n.offen)}</p>}
                  <button type="button" className="btn-ghost" data-testid={`lv-abruf-uebernehmen-${v.ln}`}
                    disabled={!!laeuft || !abruf} title={!abruf ? tt("Keine Zeile mit Position") : ""}
                    onClick={async () => {
                      if (!abruf || laeuft) return;
                      setLaeuft(v.ln);
                      try { await onLos(abrufHinzufuegen(abruf)); } finally {
                        setLaeuft("");
                        // 11.12.2026 · rot-i (n°39, banc interaktion.invalidation-clefs) : la racine propre de D1 n'avait AUCUNE
                        // invalidation ciblée. Après « Übernehmen », les LN sont relus tout de suite (pas dans 30 s) : un LN retiré
                        // ou refait entre-temps est signalé (abrufAbweichungen) sur la donnée fraîche. Lecture seule, rien d'écrit.
                        queryClient.invalidateQueries({ queryKey: ["ln-abruf-dokumente"] });
                      }
                    }}>{uebernehmenText(n)}</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
