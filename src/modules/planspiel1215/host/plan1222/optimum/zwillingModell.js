// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM — CE QUE « Der Zwilling » MONTRE, calculé sur la copie de l'état lu (PUR ; l'écran : Zwilling.jsx).
//  M.4 vorschlagen : la meilleure combinaison cherchée SEULE pour la semaine, par le moteur unique SIMKERN (rechnen), avec les
//      `aktionen` de la main ; une personne inscrite mais déjà absente est posée comme Ausfall, pour que la main puisse la remplacer.
//  P3  heuteLesen · M.1 zieleVon, umkehrenFuer · M.5 schwachLauf : les moteurs du même dossier sur le même monde.
//  Rien n'est écrit. Une source non lue : `gelesen: false` avec sa raison, jamais un chiffre.
// ============================================================
import { rechnen } from "../simkern/index.js";
import { optionLesen, optionTitel } from "../simkern/optionen.js";
import { weltGemerkt, montagDes, scheinVon, mitWochen } from "../simkern/lesen.js";
import { berlinMinuten, plusTage, tagVon, stundenText } from "../../../../v2/kern/zeit.js";
import { funktionName } from "../simkern/ereignisse.js";
import { heuteRot } from "./heute.js";
import { besteKombination } from "./kombination.js";
import { wasMuessteSein } from "./umkehren.js";
import { schwachstellenLauf } from "./schwach.js";
import { liste, txt } from "./weltStoerung.js";

/** `merk` partout ici : la mémoire de plusieurs calculs sur le même état (simkern/lesen.js, merkNeu) ; absente = tout est relu.
 *  La semaine de `heute` : { gelesen, grund } | { gelesen, welt, opt (heure, trajets, permis), bis, namen }. */
export function wocheHolen(eingang, merk = null) {
  const E = eingang || {};
  if (!E.stand || !Array.isArray(E.stand.weeks) || !E.stand.weeks.length) return { gelesen: false, grund: "Der Wochenplan ist nicht gelesen." };
  const montag = montagDes(E.heute), stand = mitWochen(E.stand, [montag]), w = weltGemerkt(stand, [montag], merk);
  if (!w.gelesen) return { gelesen: false, grund: w.grund };
  const bis = berlinMinuten(plusTage(montag, 7), "00:00"), jetzt = Number.isInteger(E.jetzt) ? E.jetzt : berlinMinuten(E.heute, "00:00");
  return { gelesen: true, grund: null, welt: w.welt, bis, jetzt, namen: w.namen, opt: { jetzt, preise: E.preise || null, wege: E.wege || null, gruppen: E.gruppen || [], fuehrerscheine: scheinVon(stand, bis) } };
}

/** Les personnes inscrites sur une Schicht à venir pendant leur propre absence lue : des Ausfälle déjà là.
 *  La règle de la maison : le jour où la Schicht COMMENCE décide ; une nuit finie le premier matin du congé reste à la personne (25.12.2026, beweis-zufall.mjs).
 *  `bis` : la fin de la semaine. Le monde porte aussi le lundi d'après ; une absence ce jour-là ferait compter la semaine suivante en entier. */
export function schonAusgefallen(welt, jetzt, bis = Infinity) {
  const r = new Map(liste(welt.personal && welt.personal.ressourcen).map((x) => [x.id, x])), aus = new Map();
  for (const z of liste(welt.personal && welt.personal.zuteilungen)) {
    if (!z.segment || z.segment.bis <= jetzt || z.segment.von >= bis) continue;
    const p = r.get(z.ressourceId);
    if (p && liste(p.eigenschaften && p.eigenschaften.sperren).some((s) => s.von <= z.segment.von && z.segment.von < s.bis)) aus.set(`${z.ressourceId}|${tagVon(z.segment.von)}`, { art: "ausfall", personId: z.ressourceId, von: tagVon(z.segment.von), bis: tagVon(z.segment.von), schichtId: z.engagementId, gelesen: true });
  }
  return [...aus.values()].map((e, i) => ({ ...e, id: `da${i + 1}` }));
}

/** M.4 : → l'ERGEBNIS de SIMKERN (umfang « alle »), plus `ueberblick` en mots. */
export function vorschlagen(eingang, { merk = null } = {}) {
  const w = wocheHolen(eingang, merk);
  if (!w.gelesen) return { gelesen: false, grund: w.grund, optionen: [] };
  return mitUeberblick(rechnen(eingang, schonAusgefallen(w.welt, w.jetzt, w.bis), { umfang: "alle", merk }));
}
/**
 * M.4 bis (25.12.2026) : dasselbe für eine KOMMENDE Woche. Gerechnet wird, als wäre es ihr Montag, 0 Uhr ; der Sonntag davor und der Montag danach zählen für die Ruhezeit,
 * ihre offenen Schichten sucht dieser Lauf nicht (`nurBild`) : « Plan senden » sendet nur diese Woche. `montag` : JJJJ-MM-TT ; nicht nach heute → die laufende Woche, wie immer.
 */
export function vorschlagenFuer(eingang, montag, { merk = null } = {}) {
  const E = eingang || {};
  if (!montag || !E.heute || montag <= E.heute) return vorschlagen(eingang, { merk });
  const F = { ...E, heute: montag, jetzt: berlinMinuten(montag, "00:00") }, w = wocheHolen(F, merk);
  if (!w.gelesen) return { gelesen: false, grund: w.grund, optionen: [] };
  return mitUeberblick(rechnen(F, schonAusgefallen(w.welt, w.jetzt, w.bis).filter((e) => e.von >= montag), { umfang: "alle", nurBild: true, merk }));
}
function mitUeberblick(r) {
  if (!r.gelesen) return r;
  const o = r.optionen[0], offen = r.lage.danach.minutenOffen;
  // les heures sont dites une fois, par SIMKERN (le même compte que la semaine) : des raisons d’OPTIMUM on garde la comparaison
  const optionen = r.optionen.map((x) => ({ ...x, warum: x.warum.filter((t) => !/^(davon )?[\d.,]+ Std\./.test(t)) }));
  return { ...r, optionen, ueberblick: !offen ? "Diese Woche ist jede Stunde besetzt. Nichts zu tun." : o ? `${stundenText(offen)} sind offen. Der beste Weg rettet ${o.stunden.gerettet}, ${o.minutenOffen ? `${o.stunden.offen} bleiben offen` : "nichts bleibt offen"}.`
    : `${stundenText(offen)} sind offen. ${r.ohneOption ? r.ohneOption.text : "Bisher keine Lösung."}` };
}

export function heuteLesen(eingang, { merk = null, ...mehr } = {}) {
  const w = wocheHolen(eingang, merk);
  return w.gelesen ? { gelesen: true, grund: null, ...heuteRot(w.welt, { ...w.opt, funktionText: funktionName, ...mehr }) } : { gelesen: false, grund: w.grund, punkte: [] };
}

/** M.1 : les buts proposés : toute la semaine, puis chaque Baustelle qui ne tient pas. */
export function zieleVon(eingang, { merk = null } = {}) {
  const w = wocheHolen(eingang, merk);
  if (!w.gelesen) return { gelesen: false, grund: w.grund, ziele: [] };
  const kommend = liste(w.welt.engagements).filter((e) => e.segment.bis > w.jetzt && e.segment.von < w.bis);
  if (!kommend.length) return { gelesen: true, grund: null, ziele: [] };
  const K = besteKombination(w.welt, {}, { ...w.opt, umfang: kommend.map((e) => e.engagementId), anzahl: 1, nebenwirkungen: false }), je = new Map();
  for (const b of K.betroffen) je.set(txt(b.baustelle), [...(je.get(txt(b.baustelle)) || []), b]);
  const alleVon = (n) => kommend.filter((e) => txt(e.baustelle) === n).map((e) => e.engagementId);
  return { gelesen: true, grund: null, ziele: [{ id: "woche", titel: "die ganze Woche hält", engagementIds: kommend.map((e) => e.engagementId), minutenOffen: K.betroffen.reduce((n, b) => n + b.minuten, 0) },
    ...[...je].map(([n, l]) => ({ id: `bau:${n}`, titel: `„${n || "Baustelle ohne Namen"}“ hält`, engagementIds: alleVon(n), minutenOffen: l.reduce((s, b) => s + b.minuten, 0) })).sort((a, b) => b.minutenOffen - a.minutenOffen)] };
}
/** … et ce que la main peut exécuter tout de suite pour ce but : `uebernehmen` { titel, aktionen, handarbeit, minuten } | null. */
export function umkehrenFuer(eingang, ziel, { merk = null } = {}) {
  const w = wocheHolen(eingang, merk);
  if (!w.gelesen) return { gelesen: false, grund: w.grund };
  const r = wasMuessteSein(w.welt, {}, { ...w.opt, funktionText: funktionName, ziel: ziel.engagementIds });
  return { gelesen: true, grund: null, ...r, uebernehmen: handFuer(r.option, w, eingang, new Set(ziel.engagementIds)) };
}
function handFuer(option, w, eingang, will) {
  const wahl = option ? option.wahl.filter((x) => will.has(x.engagementId) && x.zustand !== "nicht_moeglich") : [];
  if (!wahl.length) return null;
  const aus = schonAusgefallen(w.welt, w.jetzt, w.bis), weg = new Set(aus.map((x) => `${x.schichtId}|${x.personId}`)), o = { ...option, wahl };
  const verloren = liste(w.welt.personal.zuteilungen).filter((z) => weg.has(`${z.engagementId}|${z.ressourceId}`));
  const { aktionen, handarbeit } = optionLesen(o, { stand: eingang.stand, namen: w.namen, verloren, abwesend: new Set(aus.map((x) => String(x.personId))) });
  return { titel: optionTitel(o), aktionen, handarbeit, minuten: wahl.reduce((n, x) => n + x.minutenEntsperrt, 0) };
}

/** M.5 : le générateur des points fragiles jusqu'à dimanche ; null si rien n'est lu. */
export function schwachLauf(eingang, { merk = null } = {}) {
  const w = wocheHolen(eingang, merk);
  return w.gelesen && w.jetzt < w.bis ? { lauf: schwachstellenLauf(w.welt, { ...w.opt, bis: w.bis }), welt: w.welt, grund: null } : { lauf: null, welt: null, grund: w.grund || "Die Woche ist zu Ende." };
}
/** Le nom d'un point : véhicule et maison par l'app ; la personne par la règle des noms de l'écran (`personName`). */
export function punktName(p, welt, personName = () => "") {
  if (p.art === "person") return personName(p.id) || "Eine Person";
  if (p.art === "fahrzeug") { const f = liste(welt.fahrzeug && welt.fahrzeug.fahrzeuge).find((x) => x && x.id === p.id); return `Fahrzeug ${txt(f && f.eigenschaften && f.eigenschaften.kennzeichen) || "ohne Kennzeichen"}`; }
  const u = liste(welt.betten && welt.betten.unterkuenfte).find((x) => x && x.id === p.id); return `Unterkunft ${txt(u && u.name) || "ohne Namen"}`;
}
