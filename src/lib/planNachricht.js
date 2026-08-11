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
import { fmtH } from "./format.js";
import { maByName } from "./lohn.js";
import { sakraOf } from "./woche.js";
// n°64 : un Treffpunkt peut être une adresse OU un lien de carte. Le message
// ne doit porter le lien qu'UNE fois, sur sa propre ligne, et jamais encodé
// dans une autre URL.
import { treffpunktTeile, treffpunktRoute } from "./treffpunkt.js";
import { tt } from "../i18n.js";

const telAnhang = (sd, n) => {
  const tm = maByName(sd, n);
  return tm && tm.tel ? `${n} (+${tm.tel})` : n;
};

/** Message complet du plan hebdomadaire d'UN Mitarbeiter.
 *  `eins` = weekEinsaetze(week) ; `wi` = index de la semaine (clé des Hinweise). */
export function planNachricht(name, week, eins, wi, hinweise, sd) {
  const m = revDate(week.monday);
  const kw = m ? isoWeek(m) : "?";
  const mine = eins.filter((e) => e.name === name);
  const totalH = fmtH(mine.reduce((s, e) => s + e.net, 0));
  let msg = `*JOSAN-BAHNBETRIEB · Einsatzplan KW ${String(kw).padStart(2, "0")}*\n_${week.tag}_\n*Mitarbeiter:* ${name}\n\n`;
  msg += `*Deine Woche im Überblick:* ${mine.length} Einsätze · ${totalH} h netto\n\n`;
  for (let d = 0; d < 7; d++) {
    const dayE = mine.filter((e) => e.tag === d);
    if (!dayE.length) continue;
    const dd = dayDate(week.monday, d);
    const dl = dd ? `${String(dd.getDate()).padStart(2, "0")}.${String(dd.getMonth() + 1).padStart(2, "0")}.` : "";
    dayE.forEach((e, i) => {
      const blk = week.blocks[e.block] || {};
      const L = [`*${tt(DAYS[d])}, ${dl}*${dayE.length > 1 ? ` (Einsatz ${i + 1})` : ""}`,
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
        L.push(sak.name === name
          ? `⭐ Du bist Sakra dieser Schicht (${sak.funktion})`
          : `⭐ Sakra: ${sak.name}${sak.tel ? ` (+${sak.tel})` : ""}`);
      }
      const team = [...new Set(eins.filter((x) => x.block === e.block && x.tag === d && x.name !== name).map((x) => x.name))];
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
