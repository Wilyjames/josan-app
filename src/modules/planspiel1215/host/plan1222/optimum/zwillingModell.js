// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM — CE QUE « Der Zwilling » MONTRE, calculé sur la copie de l'état lu (PUR ; l'écran : Zwilling.jsx).
//  M.4 vorschlagen : la meilleure combinaison cherchée SEULE pour la semaine, par le moteur unique SIMKERN (rechnen), avec les
//      `aktionen` de la main ; une personne inscrite mais déjà absente est posée comme Ausfall, pour que la main puisse la remplacer.
//  P3  heuteLesen · M.1 zieleVon, umkehrenFuer · M.5 schwachLauf : les moteurs du même dossier sur le même monde.
//  Rien n'est écrit. Une source non lue : `gelesen: false` avec sa raison, jamais un chiffre.
// ============================================================
import { rechnen } from "../simkern/index.js";
import { optionLesen, optionTitel } from "../simkern/optionen.js";
import { weltLesen, montagDes, scheinVon, mitWochen } from "../simkern/lesen.js";
import { berlinMinuten, plusTage, tagVon, ueberlappt, stundenText } from "../../../../v2/kern/zeit.js";
import { funktionName } from "../simkern/ereignisse.js";
import { heuteRot } from "./heute.js";
import { ortSichtbar } from "../simkern/wochenbild.js";
import { besteKombination } from "./kombination.js";
import { wasMuessteSein } from "./umkehren.js";
import { schwachstellenLauf } from "./schwach.js";
import { wochenStatusOhnePaie } from "../../../../../lib/schichtKern.js";
import { wocheEntpacken } from "../../../../v2/ziel/lesen/wocheEntpacken.js";
import { liste, txt } from "./weltStoerung.js";
import { RICHTER_OHNE_LOHN as richter } from "../../../../v2/anschluss/juges/richter.js";

/** La semaine de `heute` : { gelesen, grund } | { gelesen, welt, opt (heure, trajets, permis), bis, namen }. */
export function wocheHolen(eingang) {
  const E = eingang || {};
  if (!E.stand || !Array.isArray(E.stand.weeks) || !E.stand.weeks.length) return { gelesen: false, grund: "Der Wochenplan ist nicht gelesen." };
  const montag = montagDes(E.heute), stand = mitWochen(E.stand, [montag]), w = weltLesen(stand, [montag]);
  if (!w.gelesen) return { gelesen: false, grund: w.grund };
  const bis = berlinMinuten(plusTage(montag, 7), "00:00"), jetzt = Number.isInteger(E.jetzt) ? E.jetzt : berlinMinuten(E.heute, "00:00");
  return { gelesen: true, grund: null, welt: w.welt, bis, jetzt, namen: w.namen, opt: { jetzt, wege: E.wege || null, gruppen: E.gruppen || [], fuehrerscheine: scheinVon(stand, bis) } };
}

/** Les personnes inscrites sur une Schicht à venir pendant leur propre absence lue : des Ausfälle déjà là. */
export function schonAusgefallen(welt, jetzt) {
  const r = new Map(liste(welt.personal && welt.personal.ressourcen).map((x) => [x.id, x])), aus = new Map();
  for (const z of liste(welt.personal && welt.personal.zuteilungen)) {
    if (!z.segment || z.segment.bis <= jetzt) continue;
    const p = r.get(z.ressourceId);
    if (p && liste(p.eigenschaften && p.eigenschaften.sperren).some((s) => ueberlappt(s, z.segment))) aus.set(`${z.ressourceId}|${tagVon(z.segment.von)}`, { art: "ausfall", personId: z.ressourceId, von: tagVon(z.segment.von), bis: tagVon(z.segment.von), schichtId: z.engagementId });
  }
  return [...aus.values()].map((e, i) => ({ ...e, id: `da${i + 1}` }));
}

/**
 * Quelles équipes peuvent encore bouger : les Schichten à venir où PERSONNE n'a confirmé (statut de l'app, lib/schichtKern.js).
 * `zusagen` : { conf, conf2 } tels que l'app les lit ; null = pas lus → aucune Schicht ne bouge, et c'est dit.
 * → { gelesen, beweglich: [engagementId], bestaetigt: [engagementId] }
 */
export function zusagenLesen(eingang, w, zusagen) {
  if (!w.gelesen || !zusagen || !zusagen.conf2 || typeof zusagen.conf2 !== "object") return { gelesen: false, beweglich: [], bestaetigt: [] };
  const je = new Map();
  for (const roh of liste(eingang.stand.weeks)) {
    if (!roh || !w.welt.engagements.some((e) => String(e.engagementId).startsWith(`${roh.tag}|`))) continue;
    for (const [id, s] of wochenStatusOhnePaie(wocheEntpacken(roh), zusagen.conf || {}, zusagen.conf2)) { const t = String(id).slice(String(roh.tag).length + 1).split("_"), k = `${roh.tag}|${t[0]}|${t[1]}`; je.set(k, [...(je.get(k) || []), s && s.st]); }
  }
  const besetzt = new Set(liste(w.welt.personal.zuteilungen).map((z) => z.engagementId)), beweglich = [], bestaetigt = [];
  for (const e of w.welt.engagements) {
    if (e.segment.von <= w.jetzt || !besetzt.has(e.engagementId)) continue;
    const l = je.get(e.engagementId) || [];
    (l.length && l.every((x) => x === "offen") ? beweglich : bestaetigt).push(e.engagementId);   // un refus, un statut illisible : on n'y touche pas
  }
  return { gelesen: true, beweglich, bestaetigt };
}
/** La limite de la recherche, en mots (audit §6, point 6) ; "" si toutes les combinaisons sont examinées. */
export const grenzeText = (s) => (!s || s.vollstaendig ? "" : `Das ist die beste geprüfte Möglichkeit. Nach ${zahlText(s.knoten)} geprüften Schritten war die Grenze erreicht; es kann noch eine bessere geben.`);
const zahlText = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+$)/g, ".");

/** M.4 : → l'ERGEBNIS de SIMKERN (umfang « alle »), plus `ueberblick` en mots. */
export function vorschlagen(eingang, { zusagen = null, grenzeKnoten = undefined } = {}) {
  const w = wocheHolen(eingang);
  if (!w.gelesen) return { gelesen: false, grund: w.grund, optionen: [] };
  const Z = zusagenLesen(eingang, w, zusagen), r = rechnen(eingang, schonAusgefallen(w.welt, w.jetzt), { umfang: "alle", beweglich: Z.beweglich, grenzeKnoten });
  if (!r.gelesen) return r;
  // une Schicht déjà finie n'est plus à pourvoir : le même compte que « Geht die ganze Woche auf? » (simkern/firma.js)
  const nochOffen = (woche) => liste(woche).filter((s) => s.segment.bis > w.jetzt).reduce((n, s) => n + s.minutenOffen, 0);
  const o = r.optionen[0], offen = nochOffen(r.woche), rest = o ? nochOffen(o.woche) : offen;
  // les heures sont dites une fois, par SIMKERN (le même compte que la semaine) : des raisons d’OPTIMUM on garde la comparaison
  const optionen = r.optionen.map((x) => ({ ...x, warum: x.warum.filter((t) => !/^(davon )?[\d.,]+ Std\./.test(t)) }));
  return { ...r, nichtGelesen: Z.gelesen ? r.nichtGelesen : [...new Set([...r.nichtGelesen, "Bestätigungen"])].sort(), optionen, grenze: grenzeText(r.suche), ueberblick: !offen ? "Diese Woche ist jede Stunde besetzt. Nichts zu tun." : o ? `${stundenText(offen)} sind offen. Der beste Weg rettet ${o.stunden.gerettet}, ${rest ? `${stundenText(rest)} bleiben offen` : "nichts bleibt offen"}.`
    : `${stundenText(offen)} sind offen. ${r.ohneOption ? r.ohneOption.text : "Bisher keine Lösung."}` };
}

/** Ce lecteur voit-il toutes les Baustellen de la semaine ? Ces calculs valent pour toute la firme : sinon, rien n'est montré. */
export function allesSichtbar(eingang, leser, da = ortSichtbar(leser)) {
  const w = wocheHolen(eingang); if (!w.gelesen) return true;   // pas lu : c'est dit par chaque partie
  return liste(w.welt.engagements).every((e) => da(e.baustelle));
}
export function heuteLesen(eingang, mehr = {}) {
  const w = wocheHolen(eingang);
  return w.gelesen ? { gelesen: true, grund: null, ...heuteRot(w.welt, { ...w.opt, funktionText: funktionName, ...mehr }) } : { gelesen: false, grund: w.grund, punkte: [] };
}

/** Les trois prochaines nuits de la semaine : une Schicht est de nuit si elle passe minuit (heure de Berlin) ; null si aucune. */
function drei(kommend) {
  const nacht = kommend.filter((e) => tagVon(e.segment.von) !== tagVon(e.segment.bis - 1)), tage = [...new Set(nacht.map((e) => tagVon(e.segment.von)))].sort().slice(0, 3);
  return tage.length ? { id: "naechte", titel: tage.length === 1 ? "die nächste Nacht hält" : `die nächsten ${tage.length === 2 ? "zwei" : "drei"} Nächte halten`, engagementIds: nacht.filter((e) => tage.includes(tagVon(e.segment.von))).map((e) => e.engagementId) } : null;
}
/** Qui conduit pour ce but (un véhicule lui est attribué pendant l'une de ses Schichten) : [personId], pour « et sans ce Fahrer ? ». */
export function fahrerVon(eingang, ziel) {
  const w = wocheHolen(eingang); if (!w.gelesen) return [];
  const ids = new Set(ziel.engagementIds), z = liste(w.welt.personal.zuteilungen).filter((x) => ids.has(x.engagementId) && x.segment && x.segment.bis > w.jetzt);
  return [...new Set(liste(w.welt.fahrzeug && w.welt.fahrzeug.belegt).filter((b) => b && b.personId && z.some((x) => x.ressourceId === b.personId && ueberlappt(x.segment, b.segment))).map((b) => b.personId))].sort();
}
/** M.1 : les buts proposés : toute la semaine, puis chaque Baustelle qui ne tient pas. */
export function zieleVon(eingang, nurSchicht = null) {
  const w = wocheHolen(eingang);
  if (!w.gelesen) return { gelesen: false, grund: w.grund, ziele: [] };
  const kommend = liste(w.welt.engagements).filter((e) => e.segment.bis > w.jetzt && e.segment.von < w.bis);
  if (!kommend.length) return { gelesen: true, grund: null, ziele: [] };
  const K = besteKombination(w.welt, {}, { ...w.opt, umfang: kommend.map((e) => e.engagementId), anzahl: 1, nebenwirkungen: false }), je = new Map();
  for (const b of K.betroffen) je.set(txt(b.baustelle), [...(je.get(txt(b.baustelle)) || []), b]);
  const alleVon = (n) => kommend.filter((e) => txt(e.baustelle) === n).map((e) => e.engagementId);
  if (nurSchicht) {   // depuis la fiche d'une Schicht : ce seul but
    const e = kommend.find((x) => x.engagementId === nurSchicht), offen = K.betroffen.find((b) => b.engagementId === nurSchicht);
    return { gelesen: true, grund: null, ziele: e ? [{ id: `schicht:${nurSchicht}`, titel: "diese Schicht hält", engagementIds: [nurSchicht], minutenOffen: offen ? offen.minuten : 0 }] : [] };
  }
  const naechte = drei(kommend);
  return { gelesen: true, grund: null, ziele: [{ id: "woche", titel: "die ganze Woche hält", engagementIds: kommend.map((e) => e.engagementId), minutenOffen: K.betroffen.reduce((n, b) => n + b.minuten, 0) },
    ...(naechte ? [{ ...naechte, minutenOffen: K.betroffen.filter((b) => naechte.engagementIds.includes(b.engagementId)).reduce((n, b) => n + b.minuten, 0) }] : []),
    ...[...je].map(([n, l]) => ({ id: `bau:${n}`, titel: `„${n || "Baustelle ohne Namen"}“ hält`, engagementIds: alleVon(n), minutenOffen: l.reduce((s, b) => s + b.minuten, 0) })).sort((a, b) => b.minutenOffen - a.minutenOffen)] };
}
/** … et ce que la main peut exécuter tout de suite pour ce but : `uebernehmen` { titel, aktionen, handarbeit, minuten } | null. */
export function umkehrenFuer(eingang, ziel, { zusagen = null, personenMax = null, bettenMax = null, ohne = null } = {}) {
  const w = wocheHolen(eingang);
  if (!w.gelesen) return { gelesen: false, grund: w.grund };
  const Z = zusagenLesen(eingang, w, zusagen), r = wasMuessteSein(w.welt, ohne ? { ohnePersonen: [{ id: ohne, von: w.jetzt, bis: w.bis }] } : {}, { ...w.opt, beweglich: Z.beweglich, bestaetigt: Z.bestaetigt, personenMax, bettenMax, funktionText: funktionName, ziel: ziel.engagementIds });
  return { gelesen: true, grund: null, ...r, grenze: grenzeText(r.suche), zusagenGelesen: Z.gelesen, probe: !!ohne,
    uebernehmen: ohne ? null : handFuer(r.option, w, eingang, new Set(ziel.engagementIds)) };   // une absence supposée ne s'exécute pas
}
function handFuer(option, w, eingang, will) {
  const wahl = option ? option.wahl.filter((x) => (will.has(x.engagementId) || x.umgeplant) && x.zustand !== "nicht_moeglich") : [];
  if (!wahl.length) return null;
  const aus = schonAusgefallen(w.welt, w.jetzt), weg = new Set(aus.map((x) => `${x.schichtId}|${x.personId}`)), o = { ...option, wahl };
  const verloren = liste(w.welt.personal.zuteilungen).filter((z) => weg.has(`${z.engagementId}|${z.ressourceId}`));
  const { aktionen, handarbeit } = optionLesen(o, { stand: eingang.stand, namen: w.namen, verloren, abwesend: new Set(aus.map((x) => String(x.personId))) });
  return { titel: optionTitel(o), aktionen, handarbeit, minuten: wahl.reduce((n, x) => n + x.minutenEntsperrt, 0) };
}

/** M.5 : le générateur des points fragiles jusqu'à dimanche ; null si rien n'est lu. */
export function schwachLauf(eingang) {
  const w = wocheHolen(eingang);
  return w.gelesen && w.jetzt < w.bis ? { lauf: schwachstellenLauf(w.welt, { ...w.opt, bis: w.bis }), welt: w.welt, grund: null } : { lauf: null, welt: null, grund: w.grund || "Die Woche ist zu Ende." };
}
/** Le dernier jour où le titre de cette fonction vaut, d'après le registre lu et le juge de l'app : « AAAA-MM-JJ » | "ohne" (pas de fin) | null (rien de sûr). */
export function nachweisBis(stand, personId, funktion) {
  const Q = stand && stand.qualis, ma = liste(stand && stand.sd && stand.sd.mitarbeiter).find((m) => m && String(m.id) === String(personId));
  if (!Array.isArray(Q) || !ma) return null;
  const am = (iso) => { const [y, m, d] = iso.split("-").map(Number); return richter.qualifikationFuer(Q, ma.name, funktion, new Date(y, m - 1, d, 12), String(ma.id)); };
  if (am("2099-12-31") === "ja") return "ohne";
  return [...new Set(Q.map((q) => txt(q && q.ablauf).slice(0, 10)).filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t)))].sort().reverse().find((t) => am(t) === "ja") || null;
}
/** Un remplaçant en mots : son nom, sa fonction, la fin de son Nachweis ; une date absente se dit. */
export function ersatzText(x, welt, personName, stand = null) {
  const n = punktName(x, welt, personName); if (x.art !== "person") return n;
  const t = x.gueltig ? nachweisBis(stand, x.id, x.funktion) : null;
  return `${n} (${funktionName(x.funktion)}, ${!x.gueltig ? "Nachweis noch zu prüfen" : !t ? "Nachweis für diese Schicht gültig" : t === "ohne" ? "Nachweis ohne Ablaufdatum" : `Nachweis gültig bis ${t.split("-").reverse().join(".")}`})`;
}
/** Le nom d'un point : véhicule et maison par l'app ; la personne par la règle des noms de l'écran (`personName`). */
export function punktName(p, welt, personName = () => "") {
  if (p.art === "person") return personName(p.id) || "Eine Person";
  if (p.art === "fahrzeug") { const f = liste(welt.fahrzeug && welt.fahrzeug.fahrzeuge).find((x) => x && x.id === p.id); return `Fahrzeug ${txt(f && f.eigenschaften && f.eigenschaften.kennzeichen) || "ohne Kennzeichen"}`; }
  const u = liste(welt.betten && welt.betten.unterkuenfte).find((x) => x && x.id === p.id); return `Unterkunft ${txt(u && u.name) || "ohne Namen"}`;
}
