// ============================================================
//  C2-EINSTELLEN K2 (23.12.2026) — LE CLIC D'UNE CLOCHE DU BUREAU MÈNE À LA CHOSE DONT ELLE PARLE, OU DIT QUI PEUT.
//  Clé `glocke:weg_ehrlich_1223` (fiche docs/schalter/glocke-weg-ehrlich-1223.md), AUS par défaut : `sicheresZiel` seul (lot 3 d'A5).
//  Avant : une cible hors du menu tombait sur « Finanzen » ou « Monat », sans un mot. Ici, cinq réponses possibles :
//   · oeffnen  : l'écran est au menu de la session (ou son vrai nom l'est : ZIEL_ERSATZ, logic.js) → il s'ouvre, et la ligne visée se montre ;
//   · liste    : la Sammelmeldung parle des cloches elles-mêmes → la liste reste ouverte ;
//   · wechseln : l'écran est à un AUTRE profil du même compte → une question, un clic, le profil change et l'écran s'ouvre ;
//   · niemand  : le compte n'a pas l'écran → rien ne s'ouvre, une phrase nomme l'écran et les profils qui l'ont ;
//   · nichts   : la cloche n'a pas de cible.
//  Pur, sauf `glockeOeffnen` (reçoit ses gestes). Aucun droit ne change : `go` (App.jsx) reste le juge.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DROLE_LABEL, ansichtenVon, istProfil, profileMitAnsicht } from "../../lib/roles.js";
import { istKontoZiel, zielErsatz } from "./logic.js";
import { istStauGlocke, stauAbsichtSetzen } from "../zwillingNeu/steuerung/stauAbsicht1224.js";   // JUMEAU-3 24.12 : la cloche « Punkte gehen nicht weiter » mène droit aux raisons

export const GLOCKE_WEG_SCHALTER = "glocke:weg_ehrlich_1223";
export function glockeWegAn() { try { return schalterAn(GLOCKE_WEG_SCHALTER) === true; } catch { return false; } }

/** Le nom d'un écran vient du menu de l'app (`who.name`, NAVG) ; ici, seulement ceux que le menu ajoute à part. */
const NAMEN = Object.freeze({ tagesbericht: "Mein Tagesbericht", tagesberichte_team: "Leitwerk", mein_zwilling: "Mein digitaler Zwilling" });
const ansichtName = (v, who) => { return (who && typeof who.name === "function" && who.name(v)) || NAMEN[v] || null; };
/** Un ancien nom de vue écrit par le serveur (20261214160000, Lexoffice) : le même écran sous son vrai nom. */
const UMBENANNT = Object.freeze({ kraftstoff: "fuel" });

/** « Check-in fehlt » (20261214140100) : l'id porte la Schicht, « auto-terrain:checkin-<wer>:<Woche>:<Kasten>:<Tag>:<Person> ».
 *  Les lignes déjà en base n'ont que { view: "dispo" }. → { weekTag, bi, stelle } ou null. */
export function checkinSchicht(id) {
  const m = /^auto-terrain:checkin-(?:sakra|einsatzleitung):(.+):(\d+):(\d+):[^:]+$/.exec(String(id || ""));
  return m ? { weekTag: m[1], bi: Number(m[2]), stelle: `pk:${m[2]}|${m[3]}` } : null;
}

const eigene = (who) => [who.drole, ...(Array.isArray(who.droles) ? who.droles : [])].filter((d, i, a) => istProfil(d) && a.indexOf(d) === i);
/** Les vues qui n'existent que dans le menu (tagesberichtMenue) : le Tagesbericht est au profil PRINCIPAL du compte. */
const profilMitVue = (v, d, who) => (v === "tagesbericht" ? !!who.hauptprofil && d === who.hauptprofil : ansichtenVon(d).includes(v));

/** who : { drole, menu, droles, hauptprofil, name(view) }. */
export function glockeWeg(n, who = {}) {
  const roh = (n && n.ziel) || null;
  if (!roh) return { art: "nichts" };
  if (!roh.view) return { art: "oeffnen", ziel: roh };
  if (roh.view === "notifications" || (n && n.typ === "signal_sammlung")) return { art: "liste" };
  const schicht = checkinSchicht(n && n.id);
  const echt = UMBENANNT[roh.view] ? { ...roh, view: UMBENANNT[roh.view] } : roh;
  const z = schicht && (roh.view === "dispo" || roh.view === "durchfuehrung") ? { ...roh, view: "durchfuehrung", weekTag: schicht.weekTag, bi: schicht.bi, stelle: schicht.stelle } : echt;
  if (istKontoZiel(n && n.an) && z.view === "konto") return { art: "oeffnen", ziel: z };
  const menu = Array.isArray(who.menu) && who.menu.length ? who.menu : ansichtenVon(who.drole);
  if (menu.includes(z.view)) return { art: "oeffnen", ziel: z };
  const profil = eigene(who).filter((d) => d !== who.drole).find((d) => profilMitVue(z.view, d, who));
  if (profil) return { art: "wechseln", profil, ziel: z };
  const ersatz = zielErsatz(z.view, menu);
  if (ersatz) return { art: "oeffnen", ziel: { ...z, view: ersatz } };
  return { art: "niemand", view: z.view, profile: profileMitAnsicht(z.view) };
}

/** La phrase du refus : l'écran, le profil, qui l'a. `tt` traduit les morceaux. */
export function niemandText({ profile = [], drole, name = null, tt = (x) => x }) {
  const kopf = `${name ? `„${tt(name)}“` : tt("Dieser Bildschirm")} ${tt("ist für dein Profil nicht freigegeben")} (${tt(DROLE_LABEL[drole] || drole || "—")}).`;
  if (!profile.length) return `${kopf} ${tt("Frag bitte die Geschäftsführung.")}`;
  // la Leitung a presque tout : elle se nomme en dernier, et trois noms suffisent
  const leitung = ["chefin", "master"];
  const l = [...profile.filter((p) => !leitung.includes(p)), ...profile.filter((p) => leitung.includes(p))].slice(0, 3);
  return `${kopf} ${tt("Das kann")}: ${l.map((p) => tt(DROLE_LABEL[p] || p)).join(", ")}.`;
}

// Le profil vient de changer : la cloche cliquée attend que la coque ait le nouveau menu, puis prend le chemin d'un clic ordinaire.
let wartend = null;
const WARTE_MS = 15000;
export function glockeNachWechselMerken(drole, n, jetzt = Date.now()) { wartend = { drole, n, t: jetzt }; }
/** Une seule fois, et seulement pour CE profil. */
export function glockeNachWechsel(drole, jetzt = Date.now()) {
  if (!wartend || wartend.drole !== drole) return null;
  const w = wartend; wartend = null;
  return jetzt - w.t > WARTE_MS ? null : w.n;
}

/** La ligne visée se montre dès que l'écran l'a peinte (6 s au plus) ; absente, l'écran ouvert suffit. */
export function stelleZeigen(stelle, { warte = (f) => setTimeout(f, 250), versuche = 24 } = {}) {
  if (!stelle || typeof document === "undefined") return;
  import("../suche/ziel.js").then(({ zielAnwenden }) => {
    let n = 0;
    const los = () => { if (!zielAnwenden(null, stelle) && ++n < versuche) warte(los); };
    los();
  }).catch(() => { /* l'écran est ouvert, c'est déjà ça */ });
}

/** Ouvre le chemin. gesten : { oeffne(ziel), wechsle(profil), toast, frage(optionen), tt }. Rend le chemin pris. */
export async function glockeOeffnen(n, who, gesten) {
  const { oeffne, wechsle, toast, frage, tt = (x) => x } = gesten;
  const w = glockeWeg(n, who);
  if (w.art === "oeffnen") { if (istStauGlocke(n)) stauAbsichtSetzen(); if (oeffne(w.ziel) !== false) stelleZeigen(w.ziel.stelle); return w; }
  if (w.art === "liste") { if (toast) toast(tt("Die gesammelten Meldungen stehen in deiner Glocke.")); return w; }
  if (w.art === "wechseln" && typeof wechsle === "function") {
    const name = ansichtName(w.ziel.view, who), profil = tt(DROLE_LABEL[w.profil] || w.profil);
    const a = typeof frage === "function" ? await frage({ titel: tt("Profil wechseln?"), text: `${name ? `„${tt(name)}“` : tt("Dieser Bildschirm")} ${tt("gehört zu deinem Profil")} ${profil}.`, okLabel: tt("Profil wechseln") }) : true;
    if (a === true) { glockeNachWechselMerken(w.profil, n); wechsle(w.profil); }
    return w;
  }
  if (w.art === "niemand" && toast) toast(niemandText({ ...w, drole: who.drole, name: ansichtName(w.view, who), tt }), "warn");
  return w;
}
