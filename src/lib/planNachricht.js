// ============================================================
//  Message du plan de la semaine envoyé au Mitarbeiter (WhatsApp / Mitteilung).
//
//  Wortlaut 24.07 : « meme l export whassap pour donner le schicht au
//  mitarbeiter tu n as pas tester .. toutes les fonctions de l application
//  doivent etre tester dans un workflow reel ».
//
//  Ce texte était construit à l'intérieur d'App.jsx, donc **impossible à
//  vérifier** : c'est pourtant le document que le salarié lit sur son
//  téléphone pour savoir où et quand il travaille. Une ligne fausse ici, et
//  quelqu'un se présente au mauvais endroit — sans qu'aucune alerte ne le dise.
//  La fonction est déplacée ici À L'IDENTIQUE (même sortie, caractère pour
//  caractère) pour pouvoir être testée.
// ============================================================
import { DAYS, dayDate, revDate, isoWeek } from "./dates.js";
import { fmtH, gleicherName } from "./format.js";
import { maByName } from "./lohn.js";
// DÉFAUT n°270 : la question « cette Schicht a-t-elle encore lieu ? » a UN
// seul juge dans cette application — `niemandVorOrt` — et neuf modules le
// consultent déjà (schichtTor, Anträge, Dateien, Fahrgemeinschaft, Kraftstoff,
// Material via `keinMaterialAusgang`, Projekte, Unterkunft). Le message envoyé
// au Mitarbeiter, lui, ne le consultait pas.
import { sakraOf, niemandVorOrt } from "./woche.js";
// n°64 : un Treffpunkt peut être une adresse OU un lien de carte. Le message
// ne doit porter le lien qu'UNE fois, sur sa propre ligne, et jamais encodé
// dans une autre URL.
import { treffpunktTeile, treffpunktRoute } from "./treffpunkt.js";
import { tt } from "../i18n.js";

const telAnhang = (sd, n) => {
  const tm = maByName(sd, n);
  return tm && tm.tel ? `${n} (+${tm.tel})` : n;
};

// ============================================================
//  DÉFAUT n°270 — LE MESSAGE ENVOYAIT QUELQU'UN SUR UN CHANTIER ANNULÉ.
//
//  Mesuré en production le 19.08 (KW 34, Do 20.08, P-TEST17-STORNO), la MÊME
//  journée dans deux états, à deux clics l'un de l'autre :
//      Wochenplan .......... « AUSFALL · BEZAHLT » sur la case
//      message WhatsApp .... « 🏗 P-TEST17-STORNO — 100 SI · 🕒 07:00-15:00
//                              · 🧰 Material: P-N270-Warnkegel ×3 (LKW 7) »
//  Caractère pour caractère le texte d'une journée normale. C'est le document
//  que le salarié lit sur son téléphone pour savoir où il travaille.
//
//  L'écran filtrait pourtant bien sur le statut — mais avec la MAUVAISE règle,
//  celle contre laquelle `niemandVorOrt` prévient noir sur blanc :
//  `statusWirkung(...).zaehlt` rend TRUE pour « Ausfallschicht bezahlt ». Un
//  Storniert disparaissait donc (mesuré : 2 destinataires → 1, 15:00 h →
//  7:30 h), un Ausfall payé passait entier.
//
//  LE JOUR N'EST PAS SUPPRIMÉ, IL EST NOMMÉ : un Ausfall bezahlt est PAYÉ.
//  L'effacer ferait mentir le message par rapport au bulletin de paie. C'est
//  déjà le choix du plan PDF (`printEinsatzplan` imprime `D.status`) et de la
//  carte in-app du Mitarbeiter (puce `wchip` portant `wirk.label`) : on le
//  reprend ici plutôt que d'en inventer un troisième.
// ============================================================
/** Cette Schicht a-t-elle lieu ? Un seul juge : `niemandVorOrt` (n°270). */
export const findetStatt = (e) => !!e && !niemandVorOrt(e.status);

/** Message complet du plan hebdomadaire d'UN Mitarbeiter.
 *  `eins` = weekEinsaetze(week) ; `wi` = index de la semaine (clé des Hinweise). */
export function planNachricht(name, week, eins, wi, hinweise, sd) {
  const m = revDate(week.monday);
  const kw = m ? isoWeek(m) : "?";
  // n°320 : le document que le salarié reçoit sur son téléphone. Une espace
  // surnuméraire dans les Stammdaten et le message partait VIDE.
  const mine = eins.filter((e) => gleicherName(e.name, name));
  // n°270 : l'aperçu comptait les journées annulées comme des Einsätze et
  // additionnait leurs heures. Les deux nombres annoncent un travail à faire.
  const echte = mine.filter(findetStatt);
  const ausfaelle = mine.filter((e) => !findetStatt(e));
  const totalH = fmtH(echte.reduce((s, e) => s + e.net, 0));
  let msg = `*JOSAN-BAHNBETRIEB · Einsatzplan KW ${String(kw).padStart(2, "0")}*\n_${week.tag}_\n*Mitarbeiter:* ${name}\n\n`;
  msg += `*Deine Woche im Überblick:* ${echte.length} Einsätze · ${totalH} h netto`;
  msg += ausfaelle.length ? ` · ${ausfaelle.length}× ${tt("Ausfall")}\n\n` : "\n\n";
  for (let d = 0; d < 7; d++) {
    const dayE = mine.filter((e) => e.tag === d);
    if (!dayE.length) continue;
    const dd = dayDate(week.monday, d);
    const dl = dd ? `${String(dd.getDate()).padStart(2, "0")}.${String(dd.getMonth() + 1).padStart(2, "0")}.` : "";
    dayE.forEach((e, i) => {
      const blk = week.blocks[e.block] || {};
      const kopf = `*${tt(DAYS[d])}, ${dl}*${dayE.length > 1 ? ` (Einsatz ${i + 1})` : ""}`;
      // n°270 : personne ne va sur le chantier — donc AUCUNE consigne. Pas
      // d'horaire, pas de Treffpunkt, pas de route, pas d'équipe à coordonner,
      // pas de matériel à emporter. Le jour est nommé, avec son statut, et il
      // s'arrête là.
      if (!findetStatt(e)) {
        msg += [kopf,
          `🚫 ${tt("Fällt aus")} — ${tt((e.wirk && e.wirk.label) || e.status || "Ausfall")}`,
          `🏗 ${e.baustelle}`,
          `ℹ️ ${tt("Bitte nicht anreisen.")}`].join("\n") + "\n\n";
        return;
      }
      const L = [kopf,
        `🏗 ${e.baustelle} — ${e.funktion}`,
        `🕒 Arbeitszeit: ${e.uhrzeit || "bitte prüfen"}`];
      if (e.kunde || e.anr) L.push(`🧾 ${e.kunde || ""}${e.kunde && e.anr ? " · " : ""}${e.anr ? `A-Nr. ${e.anr}` : ""}`);
      if (blk.addr) L.push(`🗺 Adresse: ${blk.addr}`);
      // n°64 : le texte du Treffpunkt d'un côté, le lien de l'autre — et une
      // seule fois. Avant : l'URL complète en clair PUIS la même URL encodée
      // dans un `maps/dir/…`, soit deux lignes illisibles dont une morte.
      const tpTeile = treffpunktTeile(e.tp);
      if (tpTeile.text) L.push(`📍 Treffpunkt: ${tpTeile.text}`);
      const route = treffpunktRoute(e.tp, blk.addr);
      if (route) L.push(`➡️ Route: ${route}`);
      if (e.ap) L.push(`👤 Ansprechpartner: ${e.ap}`);
      const sak = sakraOf(week, e.block, e.tag, sd, eins);
      if (sak) {
        L.push(gleicherName(sak.name, name)
          ? `⭐ Du bist Sakra dieser Schicht (${sak.funktion})`
          : `⭐ Sakra: ${sak.name}${sak.tel ? ` (+${sak.tel})` : ""}`);
      }
      const team = [...new Set(eins.filter((x) => x.block === e.block && x.tag === d && !gleicherName(x.name, name)).map((x) => x.name))];
      if (team.length) L.push(`👥 Team: ${team.map((n) => telAnhang(sd, n)).join(", ")}`);
      const drivers = [...new Set(eins.filter((x) => x.block === e.block && x.tag === d && x.auto).map((x) => x.name))];
      if (e.auto) L.push("🚗 Fahrzeug: Du fährst (Auto) — bitte Fahrgemeinschaft koordinieren");
      else if (drivers.length) L.push(`🚗 Fahrgemeinschaft: mit ${drivers.map((n) => telAnhang(sd, n)).join(", ")}`);
      const mat = (blk.mat || []).filter((mm) => +mm.tag === d);
      if (mat.length) L.push(`🧰 Material: ${mat.map((mm) => `${mm.name}${mm.menge ? ` ×${mm.menge}` : ""}${mm.standort ? ` (${mm.standort})` : ""}`).join(" · ")}`);
      if (e.kritisch) L.push("⚠️ KRITISCHER EINSATZ — besondere Vorsicht!");
      const hw = hinweise && hinweise[`${wi}_${e.block}`];
      if (hw) L.push(`⚑ Hinweis: ${hw}`);
      msg += L.join("\n") + "\n\n";
    });
  }
  msg += "Bitte kurz in der App bestätigen. Danke!\n\nJosan-Bahnbetrieb · Disposition";
  return msg;
}

/** Les Mitarbeiter à qui un message doit partir : ceux qui ont un Einsatz.
 *  Quelqu'un sans Schicht ne doit recevoir aucun plan. */
export function planEmpfaenger(eins) {
  return [...new Set((eins || []).map((e) => e.name).filter(Boolean))].sort((a, b) => a.localeCompare(b, "de"));
}

/** Le bloc TXT « tous les textes » : un message par destinataire, séparés.
 *  Même séparateur que l'écran, pour que le fichier reste lisible tel quel. */
export const PLAN_TRENNER = "\n\n=========================\n\n";
export function planNachrichtenAlle(week, eins, wi, hinweise, sd) {
  return planEmpfaenger(eins)
    .map((n) => planNachricht(n, week, eins, wi, hinweise, sd))
    .join(PLAN_TRENNER);
}
