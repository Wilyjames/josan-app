// ============================================================
//  PLANSPIEL 1222 · K7 — DARF ER WEITERMACHEN ? (AU-6.9). PUR. Trois raisons de s'arrêter, chacune expliquée, avec la reprise à la main :
//   · steht   : le moteur n'est plus passé depuis plus d'une heure (UEBERFAELLIG_MIN) : il ne fait rien de nouveau ;
//   · alt     : les nombres de cet écran ont plus d'une heure : aucun changement de niveau avant « Neu lesen » ;
//   · fehler  : la même étape a échoué au moins deux fois de suite, sans réussite depuis.
//   · ausgesetzt : le SERVEUR a ramené l'action au niveau 2 après deux erreurs de suite (clé zwilling:aussetzen_1222).
//  La ville n'arrête rien toute seule : « Anhalten » est le geste EXISTANT (Stopp du Bereich, niveau 1), Geschäftsführung seule,
//  « Wieder starten » le rend. Lohn et Geld : aucun geste ici, leurs niveaux restent.
// ============================================================
import { obj, arr, MIN, zeitDe, uhrDe, dauerDe } from "../motor/_form.js";
import { stufeZurueck } from "./aufstieg.js";
import { UEBERFAELLIG_MIN } from "../motor/lauf.js";
import { SELBST_BEREICHE } from "../../../../zwillingRegler/selbst/selbst.js";

export const FOLGE_MIN = 2;
export const ALT_MS = UEBERFAELLIG_MIN * MIN;
export const istAlt = (gelesenAm, jetzt) => gelesenAm != null && jetzt - gelesenAm >= ALT_MS;

/** Le Bereich dans la page « Selbstständigkeit » → { darf, wirksam, eigene, gestoppt } ; null = non lu. */
export function bereichStand(seite, bereich) {
  if (!obj(seite) || seite.fehler || !bereich) return null;
  const b = (arr(seite.bereiche) || []).find((x) => obj(x) && x.bereich === bereich); if (!b) return null;
  const n = (x) => (Number.isInteger(x) ? x : null), wirksam = n(b.wirksam) ?? n(b.stufe) ?? n(seite.global);
  return { darf: seite.darf === true, wirksam, eigene: n(b.stufe), gestoppt: wirksam === 1 };
}
/** Les échecs de suite, étape par étape ; une réussite remet à zéro. */
export function fehlerFolgen(spuren) {
  const je = new Map();
  for (const s of spuren || []) { const k = `${s.von}|${s.ablauf}|${s.was}|${s.schritt || ""}`; if (!["getan", "fehler", "steckt"].includes(s.art)) continue; if (!je.has(k)) je.set(k, []); je.get(k).push(s); }   // la plus récente d'abord
  return [...je.entries()].map(([k, l]) => { const bis = l.findIndex((s) => s.art === "getan"), f = bis < 0 ? l : l.slice(0, bis); return { k, folge: f, danach: bis < 0 ? null : l[bis] }; }).filter((x) => x.folge.length >= FOLGE_MIN).sort((a, b) => b.folge.length - a.folge.length || a.k.localeCompare(b.k));
}

export function wacheModell({ S, lauf, seite, bereich = null, jetzt, gelesenAm = null, ausgesetzt = [], darfStufe = false, seitUnklar = false }) {
  const karten = [];
  if (lauf.letzter && lauf.letzter.ueberfaellig) karten.push({ id: "steht", art: "steht", titel: "Der Motor steht", was: `Letzter Durchgang: ${lauf.letzter.zeitText}. Seit ${lauf.letzter.vor} kam keiner mehr.`, folge: "Bis zum nächsten Durchgang startet er nichts, erinnert niemanden und schließt nichts ab.", tun: "Mach fällige Schritte in „Mein Überblick“ selbst weiter.", bereich: null });
  const alt = istAlt(gelesenAm, jetzt);
  if (alt) karten.push({ id: "alt", art: "alt", titel: "Diese Zahlen sind alt", was: `Gelesen um ${uhrDe(gelesenAm)} Uhr, vor ${dauerDe(jetzt - gelesenAm)}.`, folge: "Stufen kannst du erst wieder ändern, wenn neu gelesen ist.", tun: "Lies neu, dann entscheide.", bereich: null, neu: true });
  for (const { k, folge } of fehlerFolgen(S.spuren)) {
    const s = folge[0], b = SELBST_BEREICHE[s.bereich] && s.bereich !== "geld" ? s.bereich : null;
    karten.push({ id: `fehler:${k}`, art: "fehler", titel: `${s.name}: ${folge.length}-mal hintereinander nicht gelungen`, was: `${s.was}${s.schritt ? `, ${s.schritt}` : ""}. Zuletzt ${s.zeit == null ? "zu unbekannter Zeit" : `am ${zeitDe(s.zeit)}`}: ${s.grund.replace(/\.$/, "")}.`, folge: "Nichts davon zählt als erledigt. Ohne Änderung kann es wieder passieren.", tun: "Mach diesen Schritt in „Mein Überblick“ selbst weiter.", bereich: b });
  }
  for (const x of ausgesetzt) karten.push({ id: `aus:${x.id}`, art: "ausgesetzt", titel: `${x.titel}: ausgesetzt`, was: `Zweimal hintereinander nicht gelungen. Seit ${x.geaendertAm == null ? "unbekannter Zeit" : zeitDe(x.geaendertAm)} schlägt er nur noch vor und macht es nicht mehr selbst.`,
    folge: x.vorher == null ? "Vorher: Stufe nicht gelesen." : `Vorher: Stufe ${x.vorher}${x.eigen == null && !x.eigenUnklar ? ", wie der Bereich" : ""}.`, tun: "Klärt den Fehler und macht den Schritt bis dahin selbst.", bereich: null,
    weiter: stufeZurueck(x) === undefined ? null : { id: x.id, titel: x.titel, von: x.stufe, nach: stufeZurueck(x), darf: darfStufe } });
  // un Bereich arrêté : dit, avec la reprise
  const bereiche = bereich ? [bereich] : Object.keys(SELBST_BEREICHE);
  const gestoppt = bereiche.filter((b) => { const x = bereichStand(seite, b); return x && x.gestoppt; }).map((b) => ({ bereich: b, name: SELBST_BEREICHE[b] }));
  const seiteDa = obj(seite) && !seite.fehler, unklar = [...S.nichtGelesen.map((x) => x.name), ...(lauf.letzter || lauf.nie ? [] : ["Letzter Durchgang"]), ...(seiteDa ? [] : ["Ob ein Bereich angehalten ist"]), ...(seitUnklar ? ["Ob eine Aktion ausgesetzt ist"] : [])];
  return { karten, gestoppt, alt, unklar, darf: seiteDa && seite.darf === true, gut: !karten.length && !gestoppt.length && !unklar.length };
}
