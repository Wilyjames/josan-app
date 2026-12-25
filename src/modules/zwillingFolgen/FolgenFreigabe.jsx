// ============================================================
//  25.12.2026 · ZWILLING-SMART-2 — « EINSATZ FREIGEBEN » : la suite AVANT la décision, dans sa ligne (Abwesenheiten). La décision vide des Schichten ; elle ne disait ni qui peut les
//  prendre, ni qu'il restait à les remplir. Ici : qui vient, et un bouton. Il prend la décision par le geste de l'écran lui-même (« Abbrechen » dans sa question : rien ne se passe ; zwilling:dossier_1225 : un appui, sans question), puis met
//  l'Ersatz (ersatzLoesen.js : plan, lit, trajet, message à la seule personne neuve). Déjà freigegeben, et des places encore vides : le même bouton sans la question. « Rückgängig » reprend
//  l'Ersatz et, si le même appui l'a prise, la décision : un seul retour à l'écran. Le bouton de la décision n'attend jamais cette ligne. Clés : folgen_vor_geste_1224 ET loest_alles_1224.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { FolgenZeile, rechteJetzt } from "./FolgenVorGeste.jsx"; import HierWennNah from "../../components/loesen/HierWennNah.jsx";
import { dossierAn } from "../../components/loesen/schalter.js"; import ImZwilling from "../../components/loesen/ImZwilling.jsx"; import { wegSachen } from "./bleibtImPlan1225.js";
import { merken, getanVon, beiGetan, _getanVergessen } from "./getan.js";

const L = (x) => (Array.isArray(x) ? x : []), MONATE = (iso) => iso.split("-").reverse().slice(0, 2).join(".") + ".";
export const _freigabeVergessen = _getanVergessen;
/** « Di 29.12. und Mi 30.12. », de l'identité des Schichten. PUR. */
export function tageWort(ids, weeks) {
  const t = [...new Set(ids.map((id) => { const [w, , d] = String(id).split("|"), x = L(weeks).find((y) => y && String(y.tag) === w); return x ? isoDay(dayDate(x.monday, Number(d))) : ""; }).filter(Boolean))].sort().map(MONATE);
  return t.length > 3 ? `${t[0]} bis ${t.at(-1)}` : t.length > 1 ? `${t.slice(0, -1).join(", ")} und ${t.at(-1)}` : t[0] || "";
}
const namen = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l.at(-1)}` : l[0] || "");
/** Une ligne par personne : ce qui la concerne, lu dans les phrases du chemin (begleitung.js) ; ce qui n'est à personne reste en commun. PUR. */
export function jePerson(w) {
  const rest = new Set(L(w.folgen)), personen = L(w.namen).map((name) => {
    const teile = [], bett = `Bett für ${name} in `, fahrt = `${name} fährt bei `;
    for (const s of rest) { if (s.startsWith(bett)) { const k = s.lastIndexOf(", "); teile.push(`${s.slice(k + 2)} ${s.slice(bett.length, k)}`); rest.delete(s); } else if (s.startsWith(fahrt)) { teile.push(s.slice(name.length + 1)); rest.delete(s); } }
    return { name, text: teile.join(", ") || tt("springt ein") };
  });
  return { personen, dazu: [...rest] };
}
/** Le chemin → ce que la ligne dit. PUR. */
export function freigabeSicht(x, { frei, weeks = [] }) {
  const w = x && x.wege && x.wege[0]; if (!w) return x && x.grund && x.offen ? { art: "ruhig", ton: "nein", satz: x.grund } : null;
  const n = w.schichten.length, tage = tageWort(w.schichten, weeks), { personen, dazu } = jePerson(w);
  return { art: "folgen", zahl: `${n} ${tt(n === 1 ? "Schicht" : "Schichten")}`, was: `${tt(frei ? "ohne diese Person noch offen" : "werden dann frei").replace("werden", n === 1 ? "wird" : "werden")}${tage ? `: ${tage.replace(/\.$/, "")}` : ""}`,   // la ligne met elle-même le point
    loesung: { da: true, personen, satz: [...dazu, w.rest ? `${w.rest} ${tt(w.rest === 1 ? "Schicht bleibt offen" : "Schichten bleiben offen")}` : ""].filter(Boolean).map((s) => s.replace(/\.$/, "") + ".").join(" ") }, teile: [], wer: [], nichtGelesen: [] };
}
/** L'appui : la décision de l'écran d'abord (elle rend true seulement si elle est vraiment prise), puis l'Ersatz ; ce qui a été fait reste sous la demande. */
export async function freigabeTun({ id, weg, frei, freigeben, motor, merken: notiz, toast }) {
  try {
    if (!frei && (await freigeben(dossierAn())) !== true) return;   // zwilling:dossier_1225 : le bouton dit tout ce qu'il fait, un appui suffit, sans seconde question
    notiz(id, { text: `${namen(weg.namen)} ${tt(weg.namen.length === 1 ? "wird" : "werden")} ${tt("eingesetzt …")}` });
    const e = await motor.wegeTun([{ ding: id, weg }]), n = [...new Set(e.eingesetzt.map((p) => p.name))], nein = e.nicht.map((y) => y[1]);
    if (!n.length) { notiz(id, null); toast(nein[0] || tt("Es wurde nichts eingetragen."), "err"); return; }
    notiz(id, { erg: e, mitEntscheidung: !frei, text: [`${namen(n)} ${tt("eingesetzt")}${e.eingesetzt.every((p) => p.gesendet) ? ` ${tt("und informiert")}` : ""}${L(e.dazu).length ? `, ${e.dazu.join(" und ")} ${tt("eingetragen")}` : ""}`, ...e.hinweise, ...nein].map((s) => String(s).replace(/\.$/, "")).join(". ") + "." });
  } catch (e) { notiz(id, null); toast((e && e.message) || String(e), "err"); }
}

export default function FolgenFreigabe({ f, toast = () => {}, rechte = null, motor = null, freigeben = null, onLoesung = null, entscheidungZurueck = null }) {
  const id = f.antragId, frei = f.status === "freigegeben", R = rechte || rechteJetzt(), [x, setX] = useState(undefined), [laeuft, setLaeuft] = useState(false), [, neu] = useState(0), getan = getanVon(id);
  const M = () => motor || import("./ersatzLoesen.js");
  const lesen = async () => (await M()).freigabeWege(f);
  useEffect(() => beiGetan(() => neu((n) => n + 1)), []);
  const sieht = R.nehmen || !!R.vorschlag;
  useEffect(() => {
    if (!sieht || getan) return undefined; let lebt = true;
    const halt = imLeerlauf(() => lesen().then((r) => { if (lebt) setX(r || null); }, (e) => { console.warn("[freigabe] Ersatz nicht gerechnet", e); if (lebt) setX(null); }), 1500);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, f.status, sieht, !!getan]);
  const loest = !!(R.nehmen && !getan && freigeben && x && x.wege && x.wege[0]), seit = useRef(0);
  useEffect(() => { seit.current = loest ? Date.now() : 0; if (onLoesung) onLoesung(loest); }, [loest]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (getan) return <>{getan.erg && getan.mitEntscheidung && entscheidungZurueck ? <style>{`[data-fg=${JSON.stringify(String(id))}] [data-anker="einsatzleiter-freigabe-zuruecknehmen"]{display:none}`}</style> : null}<FolgenZeile sicht={{ art: "ruhig", satz: getan.text }} geste="freigabe" onNehmen={getan.erg ? async () => {
    if (laeuft) return; setLaeuft(true);
    try { const mo = await M(), bescheid = { ja: [], nein: [] }, nein = await mo.wegeZurueck(getan.erg, { bescheid }); if (!nein.length && getan.mitEntscheidung && entscheidungZurueck && (await entscheidungZurueck()) !== true) { merken(id, null); return; } if (nein.length) { toast(nein[0], "err"); merken(id, { text: `${getan.text} ${nein[0]}` }); } else { toast(`${tt("Zurückgenommen")}${mo.bescheidSatz ? mo.bescheidSatz(bescheid) : ""}.`); setX(undefined); merken(id, null); } } catch (e) { toast((e && e.message) || String(e), "err"); } finally { setLaeuft(false); } } : null} nehmenText={laeuft ? "Einen Moment …" : "Rückgängig"} leise /></>;
  const w = x && x.wege && x.wege[0], sicht = freigabeSicht(x, { frei, weeks: (x && x.weeks) || [] }); if (!sieht || !sicht) return null;
  const nehmen = async () => { if (laeuft || (!frei && Date.now() - seit.current < 600)) return;   /* le bouton vient d'apparaître sous un doigt qui visait l'autre */ setLaeuft(true); try { await freigabeTun({ id, weg: w, frei, freigeben, motor: await M(), merken, toast }); } finally { setLaeuft(false); } };
  const kurz = w ? (w.namen.length === 1 ? w.namen[0] : `${w.namen.length} ${tt("Personen")}`) : "";
  const sachen = w ? wegSachen(w.schichten, x.weeks) : [];
  return <><FolgenZeile sicht={sicht} geste="freigabe" fall={frei ? "" : "Wenn freigegeben"} nehmenText={laeuft ? "Einen Moment …" : `${frei ? "" : `${tt("Freigeben und")} `}${kurz} ${tt("einsetzen")}`} onNehmen={R.nehmen && w && (frei || freigeben) ? nehmen : null} />{!R.nehmen && w ? <HierWennNah ursache="person" dinge={sachen.map((d) => ({ ...d, fehlt: f.maName || "" }))} titel="Einsatz freigeben" ort={f.maName || ""} /> : sachen.length ? <p className="no-print" style={{ margin: 0 }} data-anker="freigabe.im-zwilling"><ImZwilling loesen={{ ursache: "person", dinge: sachen }} titel="Einsatz freigeben" ort={f.maName || ""} klasse="linkbtn" /></p> : null}</>;
}
