// ZWILLING NACH PLANSPIEL 1223 · Z3 — LE MOIS DE PAIE, DE LA LECTURE AUX DÉCISIONS. La lecture et la chaîne sont celles de Z4 (modules/lohn/kette1223), chargées à la demande.
// La chaîne dit chaque étape ; où l'écran Lohn sait dire mieux, le détail la remplace : une ligne par cause du Prüfassistent, une par Vorschuss avec ce que le mois peut porter.
import { berlin } from "../../../planspielFassung/direkt/kontext.js";
import { gleicherName } from "../../../../lib/format.js";
import { vorschussRest } from "../../../antraege/timeline.js";
import { pruefPunkte, vorschussImLohnMonat } from "../../../lohn/pruefassistent.js";
import { ausKette } from "./ausKette.js";
import { lohnFaelle, lohnSicht, wechselImMonat } from "./faelle.js";

const L = (x) => (Array.isArray(x) ? x : null), s = (x) => String(x ?? "").trim();
/** Les Vorschüsse accordés et pas encore repris, avec ce que le Lohn du mois peut encore porter : son Brutto moins ce qui est déjà retenu (la règle de abzugVerfuegbar.js). null = pas lu. */
function vorschuesseVon(D) {
  const z = L(D.zeilen), rows = D.res && L(D.res.rows), offen = L(D.vorschuesseOffen); if (!z || !offen) return null;
  const zeile = (x) => (rows || []).find((r) => r && x.maId && r.maId === x.maId) || (rows || []).find((r) => r && !(x.maId && r.maId) && gleicherName(r.name, x.name));   // le numéro d'abord : deux personnes peuvent porter le même nom
  const frei = (x) => { const r = zeile(x), b = r && (r.bruttoGerundet ?? r.brutto); return r && b != null && r.abzuege != null ? Math.max(0, b - r.abzuege) : null; };
  const mit = z.filter((x) => +x.vorschussOffen > 0).map((x) => ({ id: s(x.maId) || s(x.name), name: s(x.name), rest: x.vorschussOffen, verfuegbar: frei(x) }));
  // qui n'a pas de Lohn ce mois : sa ligne n'existe pas dans la paie, son Vorschuss reste pourtant dû
  const ohne = rows ? offen.filter((v) => vorschussImLohnMonat(v, D.monat) && !zeile({ maId: v.mitarbeiterId, name: v.name })).map((v) => ({ id: s(v.id), name: s(v.name), rest: vorschussRest(v, (L(v.abzuege) || []).map((a) => ({ antragId: v.id, betrag: a.betrag }))).rest, ohneLohn: true })) : [];
  return [...mit, ...ohne];
}
/** Ce que Z4 a lu (`D`) et sa chaîne (`K`) → le mois de l'écran. PUR. */
export function lohnMonatAus(D, K, heute) {
  if (!D || D.darf === false || !K) return null;
  const satz = D.abschluss ? D.abschluss[D.monat] || {} : null, zu = !!satz && satz.status === "geschlossen", ex = L(D.exporte), dieses = ex && ex.filter((x) => x && x.monat === D.monat && x.status !== "archiviert"), vor = vorschuesseVon(D), punkte = D.anomalien && D.res ? pruefPunkte(D.anomalien, D.res) : null;
  const F = lohnFaelle({ monat: D.monat, heute, satz, pruefung: D.pruefung, punkte, vorschuesse: vor, jePerson: D.jePerson === true, abweichung: D.abweichung,
    wechsel: D.sd && D.konditionen ? wechselImMonat({ mitarbeiter: D.sd.mitarbeiter, konditionen: D.konditionen, monat: D.monat }) : null,
    exporte: dieses ? { anzahl: dieses.length, letzterAm: dieses.map((x) => s(x.ts)).sort().pop() || "" } : null });
  // l'étape « Vorschuss » reste quand il y a aussi des demandes à décider ; « Export steht aus » est déjà l'étape DATEV
  const mehr = F.faelle.filter((f) => ["pruefung", "klaerung", "vorschuss", "wechsel"].includes(f.art) || (f.art === "export" && zu && D.abweichung && D.abweichung.auffaellig)), hat = (a) => mehr.some((f) => f.art === a), ersetzt = new Set();
  if (punkte && D.klaerungen && (hat("pruefung") || hat("klaerung"))) ersetzt.add("pruefung");
  if (hat("vorschuss") && !(L(D.vorschussBeantragt) || []).length) ersetzt.add("vorschuss");
  const M = ausKette(K, { heute, mehr, ersetzt, bereit: D.pruefung ? D.pruefung.bereit : null });
  return M && !D.konditionen ? { ...M, nichtGelesen: [...new Set([...M.nichtGelesen, "Verträge und Stundenlöhne"])] } : M;
}

// la page qui montre déjà la chaîne tient sa lecture (lohnSicht.js, Z4) : le mois ne se calcule qu'une fois ; `kette` : bancs
const PORTEN = { jetzt: () => Date.now(), gelesen: (profil) => import("../../ablaeufe/lohnSicht.js").then((m) => m.lohnMonatGeteilt(profil)), kette: () => Promise.all([import("../../../lohn/kette1223/lesen.js"), import("../../../lohn/kette1223/kette.js")]) };
/** @returns [mois] ; null = nicht gelesen ; undefined = kein Recht (nichts wird gelesen) */
export async function lohnLesen({ profil, porten = {} }) {
  if (!lohnSicht(profil)) return undefined;
  const p = { ...PORTEN, ...porten }, heute = berlin(p.jetzt()).tag;
  try { if (!porten.kette && p.gelesen) { const { D, kette: K } = await p.gelesen(profil); if (!D || D.darf === false) return undefined; const M = lohnMonatAus(D, K, heute); return M ? [M] : null; }
    const [{ lohnKetteLesen }, { lohnKette }] = await p.kette(), D = await lohnKetteLesen({ profil, heute }); if (!D || D.darf === false) return undefined; const M = lohnMonatAus(D, lohnKette(D, { monat: D.monat, heute, profil }), heute); return M ? [M] : null; }
  catch (e) { console.warn("[entscheidungen-lohn]", String((e && e.message) || e).slice(0, 160)); return null; }
}
