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
import { BEDINGUNGEN } from "../../zwillingRegler/stundenKette.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { darfRegeln, lokalNein, NUR_LESEN } from "./rechte.js";
import { nurAnsehen } from "../../../lib/planspielRecht1223.js";

export const ID = "soll";
export const RECHT = "sollRegeln";
export const GESTEN_ARTEN = Object.freeze(["ersetzen", "bestaetigen", "zuruecksetzen"]);
const ZIEL_RE = /^(gesamt|glied:[2-7])$/;
// C2-PLAN-REGLER 22.12. (clé fix:soll_bedingung_1222, AUS : rien de ce bloc n'est atteint) — le Ziel d'une Bedingung, par le même
//  setter ; le serveur juge (mesure fraîche, 23514). Unité : celle de l'écran « Soll je Regelkreis » (heures ; sans heures : ses cas).
export const BEDINGUNG_SOLL_SCHALTER = "fix:soll_bedingung_1222";
export const bedingungSollAn = () => { try { return schalterAn(BEDINGUNG_SOLL_SCHALTER) === true; } catch { return false; } };
const bedingungVon = (ziel) => { const m = /^bedingung:([a-z_]+)$/.exec(String(ziel || "")); return (m && BEDINGUNGEN.find((b) => b.key === m[1])) || null; };
const bedingungEinheit = (b) => (b.stunden === false ? "faelle" : "stunden");
/** « soll.bedingung.<key> » de la ville → « bedingung:<key> » ; null : clé AUS ou pas une des huit Bedingungen. */
export const bedingungZiel = (k) => { const m = /^soll\.bedingung\.([a-z_]+)$/.exec(String(k || "")); return m && bedingungSollAn() && bedingungVon(`bedingung:${m[1]}`) ? `bedingung:${m[1]}` : null; };
const bedingungNein = ({ geste, wert }) => (geste === "zuruecksetzen" ? "" : geste !== "ersetzen" ? "Diese Geste kennt die App nicht."
  : wert == null || wert === "" || !(Number(wert) >= 0 && Number(wert) <= 999) ? "Bitte einen Wert von 0 bis 999 eingeben." : "");
function bedingungProbe({ ziel, geste, wert }, quellen) {
  const b = bedingungVon(ziel), z = (Array.isArray(quellen.soll) ? quellen.soll : []).find((x) => x && x.ziel === ziel);
  const t = (n) => (b.stunden === false ? `${n} ${n === 1 ? "offener Fall" : "offene Fälle"}` : `${String(n).replace(".", ",")} Std.`), vor = z ? Number(z.wert) : 0, nach = geste === "zuruecksetzen" ? 0 : Number(wert);
  return { ok: true, geschrieben: false, glieder: [], satz: vor === nach ? "Probe · nichts wird gespeichert: das Ziel bleibt gleich." : `Probe · nichts wird gespeichert: erlaubt sind ${t(nach)} statt ${t(vor)}` };
}

const GESPERRT = Object.freeze({ "glied:1": "Das Ziel von Bahnhof 1 kommt aus dem Vertrag: hier wird es nicht eingestellt.",
  "glied:6": "Bahnhof 6 liest nur den Status der Freigabe. Lohn bleibt außen: hier wird nichts eingestellt." });

export const darf = (profil, rechte) => darfRegeln(profil, rechte, RECHT);

const pz = (x) => `${String(Math.round(Number(x) * 1000) / 10).replace(".", ",")} %`;

// ---------- PLANSPIEL A2 17.12. (clé planspiel:soll_gesten_1217, AUS : rien de ce bloc n'est atteint) ----------
//  « Abgeleiteten Wert bestätigen » d'un Bahnhof, « Abgeleiteten Wert nehmen » (zurück) et « Alle abgeleiteten Sollwerte
//  bestätigen » : le MÊME setter que le Leitstand (leitstandPorten().sollSetzen → zwilling_leitstand_soll_setzen →
//  zwilling_soll_setzen), avec les arguments du bouton « Übernehmen » du Leitstand ({ wert, quelle } dans `abgeleitet`).
//  « alle » : un appel par Bahnhof, dans l'ordre 2, 3, 4, 5, 7, arrêt au premier refus (le serveur juge chaque Bahnhof).
export const ALLE = "alle";
export const ALLE_NR = Object.freeze([2, 3, 4, 5, 7]);   // jamais 1 (contrat), jamais 6 (Freigabe, proche de la paie)
export const QUELLE_TEXT = Object.freeze({ leitung: "von der Leitung", vertrag: "aus dem Vertrag", fristen: "aus den Fristen",
  gesamt: "aus dem Gesamtziel", historie: "bester gehaltener Wert", start: "Startwert" });

/** Les Bahnhöfe mesurés dans les 5 dernières semaines (la garde du serveur) ; null si la lecture manque. */
export function gemessenAus(historie, montagHeute = null) {
  if (!Array.isArray(historie)) return null;
  const grenze = typeof montagHeute === "string" && /^\d{4}-\d{2}-\d{2}$/.test(montagHeute)
    ? new Date(Date.parse(`${montagHeute}T12:00:00Z`) - 35 * 86400000).toISOString().slice(0, 10) : null;
  const s = new Set();
  for (const z of historie) if (z && z.stunden != null && (!grenze || String(z.montag || "") >= grenze)) s.add(Number(z.glied));
  return s;
}

/**
 * Le Soll en vigueur de chaque Bahnhof 2, 3, 4, 5, 7, calculé par la règle du Leitstand (sollJeGliederVoll) sur les lignes lues.
 * → [{ nr, ziel, wert, quelle, messbar }] ; quelle « leitung » = posé par la Leitung (alors : « zurück », pas « bestätigen »).
 */
export function abgeleitetJeBahnhof(quellen = {}) {
  const zeilen = Array.isArray(quellen.soll) ? quellen.soll : [];
  const hist = Array.isArray(quellen.historie) ? quellen.historie : [];
  const gem = quellen.gemessen instanceof Set ? quellen.gemessen : Array.isArray(quellen.gemessen) ? new Set(quellen.gemessen) : gemessenAus(hist, quellen.montagHeute || null);
  const voll = sollJeGliederVoll(zeilen, anteileAusHistorie(hist), { ...(quellen.optionen || {}), ...(gem ? { gemessen: gem } : {}) });
  return ALLE_NR.filter((nr) => voll[nr] && Number.isFinite(Number(voll[nr].wert)))
    .map((nr) => ({ nr, ziel: `glied:${nr}`, wert: Number(voll[nr].wert), quelle: voll[nr].quelle || null, messbar: gem ? gem.has(nr) : null }));
}

/** Ce que « Alle abgeleiteten Sollwerte bestätigen » enverrait : les Bahnhöfe mesurés dont le Soll n'est pas de la Leitung. */
export function alleListe(quellen = {}) {
  return abgeleitetJeBahnhof(quellen).filter((b) => b.quelle !== "leitung" && b.messbar === true && b.wert > 0 && b.wert <= 1)
    .map((b) => ({ ziel: b.ziel, wert: b.wert, abgeleitet: { wert: b.wert, quelle: b.quelle } }));
}

function alleNein({ geste, liste } = {}) {
  if (geste !== "bestaetigen" && geste !== "zuruecksetzen") return "Diese Geste kennt die App nicht.";
  if (!Array.isArray(liste) || !liste.length) return "Kein Bahnhof mit gemessenem, abgeleitetem Wert: nichts zu bestätigen.";
  for (const b of liste) {
    const m = /^glied:([0-9])$/.exec(String((b && b.ziel) || ""));
    if (!m || !ALLE_NR.includes(Number(m[1]))) return "Dieses Ziel kennt die App nicht.";
    if (geste === "bestaetigen" && !(Number(b.wert) > 0 && Number(b.wert) <= 1)) return "Bitte einen Wert zwischen 0 und 100 % eingeben.";
  }
  return "";
}

/** Ce que le geste refuserait avant tout appel (les mêmes contrôles que les écrans) ; "" si rien. */
export function pruefen({ ziel, geste, wert = null, liste = null } = {}) {
  if (ziel === ALLE) return alleNein({ geste, liste });
  if (GESPERRT[ziel]) return GESPERRT[ziel];
  if (bedingungSollAn() && bedingungVon(ziel)) return bedingungNein({ geste, wert });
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
  if (eingabe.ziel === ALLE) return alleProbe(eingabe, quellen);
  if (bedingungVon(eingabe.ziel)) return bedingungProbe(eingabe, quellen);
  const zeilen = Array.isArray(quellen.soll) ? quellen.soll : [];
  const anteile = anteileAusHistorie(Array.isArray(quellen.historie) ? quellen.historie : []);
  const opt = { ...(quellen.optionen || {}), ...(Array.isArray(quellen.gemessen) ? { gemessen: new Set(quellen.gemessen) } : {}) };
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
    : eingabe.geste === "bestaetigen" ? "Probe · nichts wird gespeichert: der Wert bleibt gleich und gilt danach als Wert der Leitung."
    : "Probe · nichts wird gespeichert: das Ziel bleibt gleich.";
  return { ok: true, geschrieben: false, glieder, satz };
}

/** Probe de « alle » : chaque Bahnhof de la liste, avant → après ; rien n'est écrit. */
function alleProbe({ geste, liste }, quellen = {}) {
  const jetzt = new Map(abgeleitetJeBahnhof(quellen).map((b) => [b.ziel, b]));
  const glieder = liste.map((b) => {
    const nr = Number(String(b.ziel).split(":")[1]);
    const a = jetzt.get(b.ziel);
    return { nr, vorher: a ? a.wert : null, nachher: geste === "zuruecksetzen" ? null : Number(b.wert), gedeckelt: null };
  });
  const teil = glieder.map((g) => `Bahnhof ${g.nr} ${g.vorher == null ? "nicht gemessen" : pz(g.vorher)}${geste === "zuruecksetzen" ? " → wieder abgeleitet" : ` → ${pz(g.nachher)} bestätigt`}`);
  return { ok: true, geschrieben: false, glieder, satz: `Probe · nichts wird gespeichert: ${teil.join(" · ")}` };
}

/** « alle » : un appel par Bahnhof (le même setter), arrêt au premier refus ; → { anzahl, glieder } ou le refus + `gespeichert`. */
async function alleJa({ geste, liste }, porten) {
  const P = porten || leitstandPorten();
  const fertig = [];
  for (const b of liste) {
    const w = geste === "zuruecksetzen" ? null : Number(b.wert);
    const r = await P.sollSetzen({ ziel: b.ziel, geste, wert: w, einheit: w == null ? null : "anteil", abgeleitet: geste === "bestaetigen" && b.abgeleitet ? { wert: b.abgeleitet.wert, quelle: b.abgeleitet.quelle } : null });
    if (!r || r.fehler) return { ...(r || { fehler: true, code: "" }), fehler: true, gespeichert: fertig.length, bei: b.ziel };
    fertig.push(b.ziel);
  }
  return { anzahl: fertig.length, glieder: fertig };
}

/**
 * Ja : le geste EXISTANT, avec les arguments des écrans d'aujourd'hui.
 * @param eingabe  { ziel, geste, wert, abgeleitet: { wert, quelle } | null } (abgeleitet = le Soll affiché, comme l'écran)
 * @param o        { profil, rechte, porten } — porten : comme les écrans (porten || leitstandPorten())
 */
export async function ja(eingabe = {}, { profil, rechte, porten = null } = {}) {
  if (!darf(profil, rechte)) return lokalNein("42501", nurAnsehen(NUR_LESEN));
  const nein = pruefen(eingabe);
  if (nein) return lokalNein("22023", nein);
  if (eingabe.ziel === ALLE) return alleJa(eingabe, porten);
  const { ziel, geste, wert = null, abgeleitet = null } = eingabe;
  const w = geste === "zuruecksetzen" ? null : wert;
  return (porten || leitstandPorten()).sollSetzen({ ziel, geste, wert: w, einheit: w == null ? null : bedingungVon(ziel) ? bedingungEinheit(bedingungVon(ziel)) : "anteil", abgeleitet: abgeleitet ? { wert: abgeleitet.wert, quelle: abgeleitet.quelle } : null });
}

/** Le texte d'un refus du serveur (celui de l'écran d'aujourd'hui). */
export const neinText = (r) => {
  if (r && r.lokal) return r.text;
  const t = refusText(r);
  // « alle » : ce qui a été fait avant le refus est dit (rien n'est caché, rien n'est défait)
  return r && Number.isInteger(r.gespeichert) && r.gespeichert > 0 ? `${t} (${r.gespeichert} davor gespeichert)` : t;
};
