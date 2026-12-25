// ============================================================
//  25.12.2026 · ZWILLING-SMART-2 — « EINSATZ FREIGEBEN » : la suite AVANT la décision, dans sa ligne (Abwesenheiten). La décision vide des Schichten ; elle ne disait ni qui peut les
//  prendre, ni qu'il restait à les remplir. Ici : qui vient, et un bouton. Il prend la décision par le geste de l'écran lui-même (sa question reste ; « Abbrechen » : rien ne se passe), puis met
//  l'Ersatz (ersatzLoesen.js : plan, lit, trajet, message à la seule personne neuve). Déjà freigegeben, et des places encore vides : le même bouton sans la question. « Rückgängig » reprend l'Ersatz ;
//  la décision a son propre bouton de retour, juste à côté. Le bouton de la décision n'attend jamais cette ligne. Clés : folgen_vor_geste_1224 ET loest_alles_1224.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { FolgenZeile, rechteJetzt } from "./FolgenVorGeste.jsx";

const L = (x) => (Array.isArray(x) ? x : []), MONATE = (iso) => iso.split("-").reverse().slice(0, 2).join(".") + ".";
/** Ce que l'appui a fait, par demande : la demande change de liste quand elle est tranchée, sa réponse la suit. */
const GETAN = new Map(), HOERER = new Set(), merken = (id, x) => { if (x) GETAN.set(id, x); else GETAN.delete(id); for (const f of HOERER) f(); };
export const _freigabeVergessen = () => { GETAN.clear(); };
/** « Di 29.12. und Mi 30.12. », de l'identité des Schichten. PUR. */
export function tageWort(ids, weeks) {
  const t = [...new Set(ids.map((id) => { const [w, , d] = String(id).split("|"), x = L(weeks).find((y) => y && String(y.tag) === w); return x ? isoDay(dayDate(x.monday, Number(d))) : ""; }).filter(Boolean))].sort().map(MONATE);
  return t.length > 3 ? `${t[0]} bis ${t.at(-1)}` : t.length > 1 ? `${t.slice(0, -1).join(", ")} und ${t.at(-1)}` : t[0] || "";
}
const namen = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l.at(-1)}` : l[0] || "");
/** Le chemin → ce que la ligne dit. PUR. */
export function freigabeSicht(x, { frei, weeks = [] }) {
  const w = x && x.wege && x.wege[0]; if (!w) return x && x.grund && x.offen ? { art: "ruhig", ton: "nein", satz: x.grund } : null;
  const n = w.schichten.length, tage = tageWort(w.schichten, weeks);
  return { art: "folgen", zahl: `${n} ${tt(n === 1 ? "Schicht" : "Schichten")}`, was: `${tt(frei ? "ohne diese Person noch offen" : "werden dann frei").replace("werden", n === 1 ? "wird" : "werden")}${tage ? `: ${tage.replace(/\.$/, "")}` : ""}`,   // la ligne met elle-même le point
    loesung: { da: true, satz: [`${tt("Beste Lösung")}: ${namen(w.namen)} ${tt(w.namen.length === 1 ? "springt ein" : "springen ein")}`, ...w.folgen, w.rest ? `${w.rest} ${tt(w.rest === 1 ? "Schicht bleibt offen" : "Schichten bleiben offen")}` : ""].filter(Boolean).map((s) => s.replace(/\.$/, "")).join(". ") + "." }, teile: [], wer: [], nichtGelesen: [] };
}
/** L'appui : la décision de l'écran d'abord (elle rend true seulement si elle est vraiment prise), puis l'Ersatz ; ce qui a été fait reste sous la demande. */
export async function freigabeTun({ id, weg, frei, freigeben, motor, merken: notiz, toast }) {
  try {
    if (!frei && (await freigeben()) !== true) return;
    notiz(id, { text: `${namen(weg.namen)} ${tt(weg.namen.length === 1 ? "wird" : "werden")} ${tt("eingesetzt …")}` });
    const e = await motor.wegeTun([{ ding: id, weg }]), n = [...new Set(e.eingesetzt.map((p) => p.name))], nein = e.nicht.map((y) => y[1]);
    if (!n.length) { notiz(id, null); toast(nein[0] || tt("Es wurde nichts eingetragen."), "err"); return; }
    notiz(id, { erg: e, text: [`${namen(n)} ${tt("eingesetzt")}${e.eingesetzt.every((p) => p.gesendet) ? ` ${tt("und informiert")}` : ""}${L(e.dazu).length ? `, ${e.dazu.join(" und ")} ${tt("eingetragen")}` : ""}`, ...e.hinweise, ...nein].map((s) => String(s).replace(/\.$/, "")).join(". ") + "." });
  } catch (e) { notiz(id, null); toast((e && e.message) || String(e), "err"); }
}

export default function FolgenFreigabe({ f, toast = () => {}, rechte = null, motor = null, freigeben = null }) {
  const id = f.antragId, frei = f.status === "freigegeben", R = rechte || rechteJetzt(), [x, setX] = useState(undefined), [laeuft, setLaeuft] = useState(false), [, neu] = useState(0), getan = GETAN.get(id);
  const M = () => motor || import("./ersatzLoesen.js");
  const lesen = async () => (await M()).freigabeWege(f);
  useEffect(() => { const h = () => neu((n) => n + 1); HOERER.add(h); return () => { HOERER.delete(h); }; }, []);
  useEffect(() => {
    if (!R.nehmen || getan) return undefined; let lebt = true;
    const halt = imLeerlauf(() => lesen().then((r) => { if (lebt) setX(r || null); }, (e) => { console.warn("[freigabe] Ersatz nicht gerechnet", e); if (lebt) setX(null); }), 1500);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, f.status, R.nehmen, !!getan]);
  if (getan) return <FolgenZeile sicht={{ art: "ruhig", satz: getan.text }} geste="freigabe" onNehmen={getan.erg ? async () => {
    if (laeuft) return; setLaeuft(true);
    try { const nein = await (await M()).wegeZurueck(getan.erg); if (nein.length) { toast(nein[0], "err"); merken(id, { text: `${getan.text} ${nein[0]}` }); } else { toast(tt("Zurückgenommen.")); setX(undefined); merken(id, null); } } catch (e) { toast((e && e.message) || String(e), "err"); } finally { setLaeuft(false); } } : null} nehmenText={laeuft ? "Einen Moment …" : "Rückgängig"} leise />;
  const w = x && x.wege && x.wege[0], sicht = freigabeSicht(x, { frei, weeks: (x && x.weeks) || [] }); if (!R.nehmen || !sicht) return null;
  const nehmen = async () => { if (laeuft) return; setLaeuft(true); try { await freigabeTun({ id, weg: w, frei, freigeben, motor: await M(), merken, toast }); } finally { setLaeuft(false); } };
  const kurz = w ? (w.namen.length === 1 ? w.namen[0] : `${w.namen.length} ${tt("Personen")}`) : "";
  return <FolgenZeile sicht={sicht} geste="freigabe" fall={frei ? "" : "Wenn freigegeben"} nehmenText={laeuft ? "Einen Moment …" : `${frei ? "" : `${tt("Freigeben und")} `}${kurz} ${tt("einsetzen")}`} onNehmen={w && (frei || freigeben) ? nehmen : null} />;
}
