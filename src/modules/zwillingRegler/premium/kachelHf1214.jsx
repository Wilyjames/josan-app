// ============================================================
//  HF-TEXTE (15.12.2026) — clé hotfix:texte_1214 : les TUILES CHIFFRÉES du Zwilling, consigne de la propriétaire :
//  « des mots compréhensibles dans les tuiles » et « les tuiles doivent être CLIQUABLES ».
//  Une tuile = un chiffre + une phrase courte qu'un chef de chantier comprend sans formation ; la tuile entière est un
//  <button> qui ouvre ce qu'elle compte, par un chemin qui existe déjà (onGehZu + GLIED_VIEW, ou la carte de la même
//  page) ; sans cible, elle est désactivée et dit pourquoi (title). Jamais un lien vers la paie (maillon 6 → lohnmonat).
//  AUS : Kennzahl rend la tuile d'hier (ce fichier n'est pas appelé). Jetons --tbd-* seulement ; ni px (sauf 1px).
//  Liste avant → après et « Klick → Ziel » : travail/HF-TEXTE/tuiles-1214.md.
// ============================================================
import { tt } from "../../../i18n.js"; import { faltenOeffnenFuer } from "../../../lib/hotfixEntlasten1215.js";
import { GLIED_VIEW } from "../q1Konzept/regelschleife.js";
import { stundenKlar } from "../leitstandPremium/lageHf1214.js";
import { KACHEL_CSS, KachelKnopf, ZeilenKnopf, zuSelektor, cockpitZiel, CockpitZahl } from "./kachelKnopf1214.jsx";
export { KACHEL_CSS, KachelKnopf, ZeilenKnopf, zuSelektor, cockpitZiel, CockpitZahl };

/** Le nom d'une étape de la chaîne dit comme une chose (« Bestätigt » → « Bestätigung »). */
export const SCHRITT_WORT = Object.freeze({ Beauftragt: "Auftrag", Geplant: "Planung", Bestätigt: "Bestätigung", Durchgeführt: "Durchführung",
  Nachgewiesen: "Leistungsnachweis", Freigegeben: "Freigabe", Bilanz: "Bilanz", Keiner: "Nirgends" });

const zahl = (x) => Math.round(Number(x) * 10) / 10;
/** Les mots d'une tuile du Leitstand (zustandKacheln). Rend { label, wert, fuss }. */
export function kachelWorte(k) {
  const leer = k.wert == null;
  const std = (s) => String(s || "").replace(/(\d[\d.,]*) Std\. unter Soll/, (m, n) => `${stundenKlar(zahl(n.replace(/\./g, "").replace(",", ".")))} unter dem Ziel`)
    .replace(/(\d[\d.,]*) Std\. verloren/, (m, n) => `${stundenKlar(zahl(n.replace(/\./g, "").replace(",", ".")))} verloren`);
  if (k.key === "luecke") return k.pruefen ? { label: k.titel, wert: stundenKlar(k.wert), fuss: k.unter } : { label: chiffresLageAn() && k.fenster ? `Fehlende Stunden · ${k.fenster}` : "Fehlende Stunden diese Woche", wert: leer ? "—" : stundenKlar(k.wert), fuss: leer ? "Noch keine Zahlen" : "beauftragt, aber noch nicht nachgewiesen" };   /* L4 hotfix:chiffres_lage_1215 : la semaine choisie, pas « diese Woche » (AUS : hier) */
  if (k.key === "engpass") return { label: "Hier hängt es gerade", wert: leer ? "—" : SCHRITT_WORT[k.wert] || k.wert, fuss: leer ? "Noch keine Zahlen" : k.wert === "Keiner" ? "kein Schritt unter dem Ziel" : std(k.unter) };
  if (k.key === "bedingungen") return { label: "Was die Arbeit blockiert", wert: leer ? "—" : k.einheit ? stundenKlar(k.wert) : k.wert,
    fuss: fensterFuss(k, leer ? "Fälle nicht geladen" : k.unter === "alle in Ordnung" ? "nichts blockiert" : String(k.unter).replace("offen · ohne Stundenbezug", "offen · ohne Stundenangabe")) };
  if (k.key === "ausnahmen") return { label: "Sonderfälle mit Handlungsbedarf", wert: leer ? "—" : k.einheit ? stundenKlar(k.wert) : k.wert,
    fuss: fensterFuss(k, leer ? "Fälle nicht geladen" : k.unter === "keine offene Ausnahme" ? "kein offener Sonderfall" : String(k.unter).replace("mit Handlung", "mit Handlungsbedarf").replace("ohne Stundenbezug", "ohne Stundenangabe")) };
  return { label: k.titel, wert: leer ? "—" : k.einheit ? stundenKlar(k.wert) : k.wert, fuss: k.unter };
}

/** Va à une carte de la même page (son data-anker) et la met en vue. */
const zurKarte = (anker, vorher = null) => () => {
  if (vorher) vorher(); faltenOeffnenFuer(anker);   // hotfix:entlasten_1215 : un bloc replié qui porte l'ancre s'ouvre d'abord (AUS : registre vide, rien)
  if (typeof document === "undefined") return;
  const el = document.querySelector(`[data-anker="${anker}"]`);
  if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
  if (el && el.focus) { if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
};

/**
 * La cible d'une tuile du Leitstand : { titel, onClick | null, pfeil }.
 * @param ctx.kette la chaîne ; ctx.aus / ctx.bedOffen ; ctx.onGehZu (chemin existant vers un module) ; ctx.oeffnen(nr) (le détail du maillon)
 */
export function kachelZiel(k, { kette = null, aus = [], bedOffen = [], onGehZu = null, oeffnen = null } = {}) {
  if (k.wert == null) return { titel: "Nichts zu öffnen — noch keine Zahlen", onClick: null };
  const eng = kette && kette.engpass ? kette.engpass : null;
  if (k.key === "luecke") {
    if (!(k.wert > 0)) return { titel: "Nichts zu öffnen — es fehlen keine Stunden", onClick: null };
    return { titel: `Zeigt, an welchem Schritt die ${stundenKlar(k.wert)} hängen bleiben`, pfeil: "Kette zeigen", onClick: zurKarte("zwilling.leitstand.kette", eng && oeffnen ? () => oeffnen(eng) : null) };
  }
  if (k.key === "engpass") {
    if (!eng) return { titel: "Nichts zu öffnen — kein Schritt unter dem Ziel", onClick: null };
    const view = GLIED_VIEW[eng];
    if (onGehZu && view && eng !== 6) return { titel: `Öffnet das Modul für den Schritt „${SCHRITT_WORT[k.wert] || k.wert}“`, pfeil: "Zum Modul", onClick: () => onGehZu({ view, anker: null }) };
    return { titel: `Zeigt den Schritt „${SCHRITT_WORT[k.wert] || k.wert}“ in der Kette`, pfeil: "Schritt zeigen", onClick: zurKarte("zwilling.leitstand.kette", oeffnen ? () => oeffnen(eng) : null) };
  }
  if (k.key === "bedingungen") {
    if (!bedOffen.length) return { titel: "Nichts zu öffnen — alles erledigt", onClick: null };
    return { titel: `Zeigt die ${bedOffen.length} offenen Blockaden`, pfeil: "Blockaden zeigen", onClick: zurKarte("zwilling.leitstand.bedingungen") };
  }
  if (k.key === "ausnahmen") {
    if (!aus.length) return { titel: "Nichts zu öffnen — kein offener Sonderfall", onClick: null };
    return { titel: `Zeigt die ${aus.length} Sonderfälle mit Handlungsbedarf`, pfeil: "Sonderfälle zeigen", onClick: zurKarte("zwilling.leitstand.ausnahmen") };
  }
  return { titel: "Nichts zu öffnen", onClick: null };
}

const OHNE_MENU = "Nichts zu öffnen — dieses Modul ist nicht in deinem Menü";
/** Le module d'une ligne d'attente (clé de totzeit.js) : la Durchführung, ou les Leistungsnachweise. */
export const WARTEZEIT_VIEW = Object.freeze({ durchfuehrung: "durchfuehrung", ln: "ln", ruecklauf: "ln" });
export function wartezeitZiel(t, onGehZu) {
  if (!t || !(t.gemessen || t.wartend)) return { titel: "Nichts zu öffnen — noch keine Zahlen", onClick: null };
  const view = WARTEZEIT_VIEW[t.key];
  if (!view) return { titel: "Nichts zu öffnen", onClick: null };
  if (!onGehZu) return { titel: OHNE_MENU, onClick: null };
  const ort = view === "durchfuehrung" ? "die Durchführung" : "die Leistungsnachweise";
  return { titel: t.wartend ? `Öffnet ${ort}: ${t.wartend} ${t.wartend === 1 ? "wartet" : "warten"} noch` : `Öffnet ${ort}`, pfeil: view === "durchfuehrung" ? "Zur Durchführung" : "Zu den Leistungsnachweisen", onClick: () => onGehZu({ view, anker: null }) };
}
/** Le module d'une ligne du « Geschätzter Stand » (maillon 4 ou 5 de l'observateur). */
export function beobachterZiel(z, onGehZu) {
  const view = z && GLIED_VIEW[z.glied];
  if (!view || z.glied === 6) return { titel: "Nichts zu öffnen", onClick: null };
  if (!onGehZu) return { titel: OHNE_MENU, onClick: null };
  return { titel: view === "durchfuehrung" ? "Öffnet die Durchführung, wo die geleisteten Stunden bestätigt werden" : "Öffnet die Leistungsnachweise",
    pfeil: view === "durchfuehrung" ? "Zur Durchführung" : "Zu den Leistungsnachweisen", onClick: () => onGehZu({ view, anker: null }) };
}

const pzKlar = (a) => (a == null ? "—" : `${Math.round(a * 100)} %`);
/** Une pastille « Jeder Schritt im Vergleich zum Ziel » : le module de l'étape (GLIED_VIEW) ; jamais la paie (étape 6). */
export function schrittZiel(g, a, onGehZu) {
  const view = g && GLIED_VIEW[g.nr];
  const name = SCHRITT_WORT[g && g.label] || (g && g.label);
  if (g && g.nr === 6) return { titel: "Die Freigabe für den Lohn öffnest du im Lohnmodul.", onClick: null };   // DOK 15.12 : jamais un lien vers la paie
  if (!view) return { titel: `Nichts zu öffnen — „${name}“ hat hier kein Modul`, onClick: null };
  if (!onGehZu) return { titel: OHNE_MENU, onClick: null };
  return { titel: `Öffnet „${name}“: ${pzKlar(a && a.anteil)} erreicht, Ziel ${pzKlar(a && a.soll)}`, pfeil: "Öffnen", onClick: () => onGehZu({ view, anker: null }) };
}
/** Une ligne « Leistungsnachweise: wo sie stehen » : les Leistungsnachweise. */
export function lnZiel(x, onGehZu) {
  if (!onGehZu) return { titel: OHNE_MENU, onClick: null };
  return { titel: `Öffnet die Leistungsnachweise (${stundenKlar(x && x.stunden)})`, pfeil: "Zu den Leistungsnachweisen", onClick: () => onGehZu({ view: "ln", anker: null }) };
}
/** Une ligne de projet « Beauftragte Stunden je Projekt und Funktion » : les Projekte. */
export function projektZiel(p, onGehZu) {
  if (!onGehZu) return { titel: OHNE_MENU, onClick: null };
  return { titel: `Öffnet die Projekte („${p && p.projekt}“)`, pfeil: "Zu den Projekten", onClick: () => onGehZu({ view: "projekte", anker: null }) };
}
import { chiffresLageAn, mitFenster } from "../../../lib/hotfixChiffresLage1215.js"; const fensterFuss = (k, fuss) => (chiffresLageAn() && k && k.fenster && k.wert != null ? mitFenster(fuss, k.fenster) : fuss);   // REPRISE 15.12 hotfix:chiffres_lage_1215 L4 — AUS : le pied d'hier
