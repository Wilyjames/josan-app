// ============================================================
//  Planspiel 1215 · H2 GESTEN — « Ziel der Stunden » (le Soll d'un maillon ou le Soll général).
//  Geste existant : leitstandPorten().sollSetzen (src/modules/zwillingRegler/leitstand/laden.js)
//    → RPC zwilling_leitstand_soll_setzen, puis le Verlauf de l'app (logEreignis « zwilling_soll ») ; le serveur juge
//      (zwilling_darf_regeln : 42501 ; maillon non mesuré : 23514).
//  Écrans d'aujourd'hui qui l'appellent avec les MÊMES arguments : Leitstand.jsx (geste), q6/Einstellen.jsx (ZielElement),
//  reglerPremium/GliederPremium.jsx (GesamtKarte).
//  Droit lu par l'hôte : zwilling_soll_lesen → darf_regeln (useLeitstandDaten → daten.soll.darf_regeln) = rechte.sollRegeln.
//  Probe : sollJeGliederVoll (leitstand/kette.js), la même règle que le Leitstand, sur les lignes lues + l'essai. Rien n'est écrit.
//  Maillon 1 (vient du contrat) et maillon 6 (statut de la Freigabe, proche de la paie) : jamais réglés ici.
// ============================================================
import { leitstandPorten, refusText } from "../../zwillingRegler/leitstand/laden.js";
import { sollJeGliederVoll, anteileAusHistorie } from "../../zwillingRegler/leitstand/kette.js";
import { darfRegeln, lokalNein, NUR_LESEN } from "./rechte.js";

export const ID = "soll";
export const RECHT = "sollRegeln";
export const GESTEN_ARTEN = Object.freeze(["ersetzen", "bestaetigen", "zuruecksetzen"]);
const ZIEL_RE = /^(gesamt|glied:[2-7])$/;
const GESPERRT = Object.freeze({ "glied:1": "Das Ziel von Bahnhof 1 kommt aus dem Vertrag: hier wird es nicht eingestellt.",
  "glied:6": "Bahnhof 6 liest nur den Status der Freigabe. Lohn bleibt außen: hier wird nichts eingestellt." });

export const darf = (profil, rechte) => darfRegeln(profil, rechte, RECHT);

const pz = (x) => `${String(Math.round(Number(x) * 1000) / 10).replace(".", ",")} %`;

/** Ce que le geste refuserait avant tout appel (les mêmes contrôles que les écrans) ; "" si rien. */
export function pruefen({ ziel, geste, wert = null } = {}) {
  if (GESPERRT[ziel]) return GESPERRT[ziel];
  if (!ZIEL_RE.test(String(ziel || ""))) return "Dieses Ziel kennt die App nicht.";
  if (!GESTEN_ARTEN.includes(geste)) return "Diese Geste kennt die App nicht.";
  if (geste === "zuruecksetzen") return ziel === "gesamt" ? "Das Gesamt-Ziel wird nur ersetzt." : "";
  const n = Number(wert);
  if (wert == null || !Number.isFinite(n) || n <= 0 || n > 1) return "Bitte einen Wert zwischen 0 und 100 % eingeben.";
  return "";
}

/** Les lignes du serveur après le geste (essai) : même forme que zwilling_soll_lesen → soll. */
export function zeilenNach(zeilen, { ziel, geste, wert = null }) {
  const rest = (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && z.ziel !== ziel);
  if (geste === "zuruecksetzen") return rest;
  return [...rest, { ziel, wert: Number(wert), einheit: "anteil", art: geste === "bestaetigen" ? "bestaetigt" : "ersetzt", stand: "Probe" }];
}

/**
 * Probe : l'effet attendu, sans rien écrire.
 * @param eingabe  { ziel: "gesamt" | "glied:2".."glied:7", geste, wert (part 0..1) }
 * @param quellen  { soll: zwilling_soll_lesen().soll, historie: zwilling_kette_woche_lesen().zeilen, gemessen: [nr…] }
 * → { ok, geschrieben: false, nein?, glieder: [{ nr, vorher, nachher, gedeckelt }], satz }
 */
export function probe(eingabe = {}, quellen = {}) {
  const nein = pruefen(eingabe);
  if (nein) return { ok: false, geschrieben: false, nein, glieder: [], satz: nein };
  const zeilen = Array.isArray(quellen.soll) ? quellen.soll : [];
  const anteile = anteileAusHistorie(Array.isArray(quellen.historie) ? quellen.historie : []);
  const opt = Array.isArray(quellen.gemessen) ? { gemessen: new Set(quellen.gemessen) } : {};
  const vor = sollJeGliederVoll(zeilen, anteile, opt);
  const nach = sollJeGliederVoll(zeilenNach(zeilen, eingabe), anteile, opt);
  const glieder = [];
  for (let nr = 2; nr <= 7; nr += 1) {
    if (nr === 6) continue;   // Bahnhof 6 (Freigegeben) touche la paie : jamais dans une Probe (comme werte.js et gestenBruecke.js)
    const a = vor[nr] ? vor[nr].wert : null, b = nach[nr] ? nach[nr].wert : null;
    if (a !== b) glieder.push({ nr, vorher: a, nachher: b, gedeckelt: nach[nr] && nach[nr].gedeckelt ? nach[nr].gedeckelt : null });
  }
  const satz = glieder.length
    ? `Probe · nichts wird gespeichert: ${glieder.map((g) => `Bahnhof ${g.nr} ${g.vorher == null ? "nicht gemessen" : pz(g.vorher)} → ${g.nachher == null ? "nicht gemessen" : pz(g.nachher)}`).join(" · ")}`
    : "Probe · nichts wird gespeichert: das Ziel bleibt gleich.";
  return { ok: true, geschrieben: false, glieder, satz };
}

/**
 * Ja : le geste EXISTANT, avec les arguments des écrans d'aujourd'hui.
 * @param eingabe  { ziel, geste, wert, abgeleitet: { wert, quelle } | null } (abgeleitet = le Soll affiché, comme l'écran)
 * @param o        { profil, rechte, porten } — porten : comme les écrans (porten || leitstandPorten())
 */
export async function ja(eingabe = {}, { profil, rechte, porten = null } = {}) {
  if (!darf(profil, rechte)) return lokalNein("42501", NUR_LESEN);
  const nein = pruefen(eingabe);
  if (nein) return lokalNein("22023", nein);
  const { ziel, geste, wert = null, abgeleitet = null } = eingabe;
  const w = geste === "zuruecksetzen" ? null : wert;
  return (porten || leitstandPorten()).sollSetzen({ ziel, geste, wert: w, einheit: w == null ? null : "anteil", abgeleitet: abgeleitet ? { wert: abgeleitet.wert, quelle: abgeleitet.quelle } : null });
}

/** Le texte d'un refus du serveur (celui de l'écran d'aujourd'hui). */
export const neinText = (r) => (r && r.lokal ? r.text : refusText(r));
