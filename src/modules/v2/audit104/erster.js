// ============================================================
//  V2 · AUDIT 10.4 · erster.js — le PREMIER ÉCRAN de « Mein digitaler Zwilling » pour le bureau (concept 10.4, 1er §, et
//  10.2 ligne « Mein digitaler Zwilling »). PUR : aucun React, aucune lecture, aucune horloge (`heute` est passé).
//
//  Écarts de l'audit (docs/plan-1217/audit/AUDIT-10-4.md) comblés ici, à côté du bloc V2-MZ (mz/** reste intouché) :
//   · E-1 OUBLI  « l'objectif du jour » : le Tagesziel du profil (koordination, `zieleDerPeriode(…, "tag", heute)`),
//                lu tel quel ; aucun → « Kein Tagesziel für dich gesetzt » ; lecture tombée → « Tagesziel: nicht gelesen ».
//   · E-2 MANQUE « jusqu'à trois actions prioritaires » sur TOUT ce qui revient au profil : les actions V2 (mzModell)
//                ET les étapes et ordres attribués (Meine Schritte, Meine Aufträge du même écran) ; l'urgente
//                (échéance passée ou aujourd'hui) garde sa place au-delà des trois ; la liste complète reste ouverte.
//   · E-3 ERREUR la ligne §10.2 « Heute keine eigenen Schritte oder Aufträge offen » comptait les seules actions V2 :
//                ici, le compte réunit actions V2 + Schritte + Aufträge ouverts ; une source non lue → « noch nicht
//                vollständig geprüft », jamais « keine ».
//   · E-4 ERREUR « Wo werde ich gebraucht? » menait à « Im Blick behalten » (sans action personnelle) : ici, jamais
//                « Im Blick » ; tâches → la première liste où le profil agit ; zéro → la liste commune.
//  La paie n'est pas lue (Lohn : rien). Aucun motif d'absence. Rien n'est écrit ni envoyé.
// ============================================================
import { zieleDerPeriode, zielStatusInfo, berlinTag } from "./zielPur.js";   // copie pure : koordination/logic.js tire la paie (keine-paie)

export const PRIO_MAX = 3;
const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const iso = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);
const datumDe = (d) => (d ? `${d.slice(8, 10)}.${d.slice(5, 7)}.` : "");

/** E-1 · le Tagesziel du profil pour `heute` (koordination). → { text, ziele:[{titel, stand}], gelesen } */
export function tagesziel({ ziele = null, drole = "", heute = "", leseFehler = false } = {}) {
  if (leseFehler || !Array.isArray(ziele)) return { text: "Tagesziel: nicht gelesen", ziele: [], gelesen: false };
  if (!drole || !iso(heute)) return { text: "Tagesziel: nicht gemessen", ziele: [], gelesen: true };
  const meine = zieleDerPeriode(ziele, "tag", `${iso(heute)}T12:00:00Z`).filter((z) => z && (z.rolle === drole || z.an === "dispo"));
  if (!meine.length) return { text: "Kein Tagesziel für dich gesetzt", ziele: [], gelesen: true };
  const zs = meine.map((z) => ({ id: txt(z.id), titel: txt(z.titel) || "Ziel ohne Titel", stand: zielStatusInfo(z.status).label }));
  return { text: `Ziel heute: ${zs[0].titel}`, ziele: zs, gelesen: true };
}

/** Une étape ou un ordre attribué → la forme commune (échéance, résultat attendu, urgence par date). */
function zugewiesen(x, art, heute) {
  const frist = iso(x.frist);
  const h = iso(heute);
  const ueberfaellig = !!(frist && h && frist < h);
  const heuteFaellig = !!(frist && h && frist === h);
  return {
    key: `${art}:${txt(art === "schritt" ? x.aufgabe_id : x.id) || txt(x.titel)}`, art,
    titel: txt(x.titel) || (art === "schritt" ? "Schritt" : "Auftrag"),
    funktion: txt(x.funktion),
    fristText: frist ? `Frist ${datumDe(frist)}` : "Frist: nicht gemessen",
    ergebnis: art === "schritt" ? "Schritt erledigt gemeldet" : "Auftrag übernommen",
    dringend: ueberfaellig || heuteFaellig, ueberfaellig, frist, anker: art === "schritt" ? "mein-zwilling.schritte" : "mein-zwilling.auftraege",
    verb: art === "schritt" ? "Schritt erledigen" : "Auftrag übernehmen",
  };
}
/** I24 (relecture, B-A1) : l'échéance d'une action V2 = `frist` de mzModell (minute epoch), en jour de Berlin ; il n'y a
 *  pas de champ `datum` (lu avant : toujours null → action triée « sans échéance »). */
const v2Tag = (a) => (Number.isInteger(a.frist) ? berlinTag(new Date(a.frist * 60000)) || null : iso(a.datum));
/** Une action V2 de mzModell → la même forme (son urgence est celle de mzModell). */
function ausV2(a) {
  return { key: `v2:${a.key}`, art: "v2", titel: `${a.verb} · Baustelle ${a.baustelle}`, funktion: a.fuer || "", fristText: a.fristText,
    ergebnis: a.ergebnis, dringend: !!a.dringend, ueberfaellig: !!a.ueberschritten, frist: v2Tag(a), anker: "v2.mz.aufgaben", verb: a.verb, verdiktId: a.verdiktId };
}
const ordnen = (a, b) => (b.dringend - a.dringend) || (b.ueberfaellig - a.ueberfaellig)
  || String(a.frist || "9999").localeCompare(String(b.frist || "9999")) || (a.key < b.key ? -1 : 1);

/**
 * E-2 / E-3 / E-4 · le premier écran.
 * @param {object} o.mz        sortie de mzModell (prioritaer, weitere, imBlick, unvollstaendig) — ou null (non calculé)
 * @param {object} o.daten     réponse de l'écran (schritte, auftraege, schritte_gelesen) — ou { fehler } / null
 * @param {string} o.heute     jour ISO (Berlin, donné par l'écran)
 * @param {number|null} o.gemeinsam  points de la liste commune (comptés À PART, jamais additionnés), null = non lue
 */
export function ersterSchirm({ mz = null, daten = null, heute = "", gemeinsam = null } = {}) {
  const d = daten && typeof daten === "object" && !daten.fehler ? daten : null;
  const schritteGelesen = !!d && d.schritte_gelesen !== false;
  const auftraegeGelesen = !!d;
  const v2 = mz ? [...liste(mz.prioritaer), ...liste(mz.weitere)].map(ausV2) : [];
  const schritte = schritteGelesen ? liste(d.schritte).map((x) => zugewiesen(x, "schritt", heute)) : [];
  const auftraege = auftraegeGelesen ? liste(d.auftraege).filter((a) => !(a && a.empfang && a.empfang.art)).map((x) => zugewiesen(x, "auftrag", heute)) : [];
  const alle = [...v2, ...schritte, ...auftraege].sort(ordnen);
  const prioritaer = alle.filter((a, i) => i < PRIO_MAX || a.dringend);
  const weitere = alle.length - prioritaer.length;
  const fehlt = [!mz || mz.unvollstaendig ? "Dossiers" : null, !schritteGelesen ? "Schritte" : null, !auftraegeGelesen ? "Aufträge" : null].filter(Boolean);
  const vollstaendig = fehlt.length === 0;
  const listeTxt = Number.isInteger(gemeinsam) && gemeinsam >= 0 ? `${gemeinsam} Punkte in der gemeinsamen Liste` : "gemeinsame Liste nicht gelesen";
  const zahl = { v2: v2.length, schritte: schritte.length, auftraege: auftraege.length };
  let satz;
  if (alle.length) satz = `${alle.length} ${alle.length === 1 ? "eigener Schritt" : "eigene Schritte"} heute offen`;
  else if (!vollstaendig) satz = "Eigene Aufgaben noch nicht vollständig geprüft";
  else satz = "Heute keine eigenen Schritte oder Aufträge offen";
  // E-4 : jamais « Im Blick behalten » (sans action personnelle). Des tâches → la première liste où j'agis ;
  //       zéro réel → « Wo werde ich gebraucht? » ouvre la liste commune (là où le profil peut être demandé).
  const gebraucht = alle.length ? alle[0].anker : vollstaendig ? "zwilling.gemeinsame-liste" : null;
  return {
    satz, zahl, listeTxt, vollstaendig, fehlt, eigene: alle.length, prioritaer, weitere,
    aktion: alle.length ? "Meine Aufgaben öffnen" : !vollstaendig ? "Erneut prüfen" : "Wo werde ich gebraucht?",
    gebraucht,
    unvollstaendigText: vollstaendig ? null : `Nicht gelesen: ${fehlt.join(", ")}.`,
  };
}
