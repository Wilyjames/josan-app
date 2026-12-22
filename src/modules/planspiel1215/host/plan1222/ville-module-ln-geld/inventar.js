// ============================================================
//  PLANSPIEL 1222 · VILLE-MODULE LN & GELD (K2) — LA PART DE K2 DANS L'INVENTAIRE COMMUN (audit AU-5.9, AU-5.10).
//  Tiré des définitions (module.js) : id, lieu, écran, droit, sources. Écrit ici seulement ce que la définition ne porte pas :
//  l'objet, l'étape de la chaîne (null = traverse toutes les étapes), le ou les dossiers src/modules/, les clés lues par source.
//  Le banc compare chaque ligne au code du jour. Jamais chargé par l'app. Généré : node scripts/c4-inventar/ln-geld.mjs
// ============================================================
import { MODULE_LN_GELD } from "./module.js";

const f = Object.freeze;
const z = (objekt, etappe, ordner) => f({ objekt, etappe, ordner: f(ordner) });
export const ZUSATZ = f({
  ln: z("Leistungsnachweis", "g5", ["ln"]), postfach: z("erwarteter Leistungsnachweis", "g5", ["postfachDomaenen", "ln"]),
  projekte: z("Projekt (LV-Hülle)", "g1", ["projekte"]), projektierung: z("Sicherungsplan", "g2", ["projektierung"]), anschlaege: z("Anschlag je Schicht", "g3", ["anschlaege"]),
  ablaeufe: z("laufender Ablauf", null, ["tagesbericht"]), ketten: z("Kette", null, ["ketten"]), koordination: z("Abweichung und Aufgabe", null, ["koordination"]), aufgaben: z("Aufgabe", null, ["todo"]), tagesbericht: z("Arbeitstag", "g4", ["tagesbericht"]),
  kraftstoff: z("Tankanfrage", "g4", ["kraftstoff"]), zuordnung: z("Kostenposition", "g7", ["statistik"]), kosten: z("Baustelle", "g7", ["statistik"]), wirtschaft: z("Baustelle", "g7", ["statistik"]), defizit: z("Baustelle", "g7", ["statistik"]),
  monat: z("Monat", "g7", ["statistik"]), quartal: z("Quartal", "g7", ["statistik"]), bilanz: z("Woche", "g7", ["smart"]),
  lohn: z("Abrechnungsmonat", "g6", ["lohn"]), abschluss: z("Abrechnungsmonat", "g6", ["abschluss", "lohn"]),
});

/** Source (WORT / LESER) → d'où elle vient dans l'app. */
export const HERKUNFT = f({
  wochen: "data/repositories/planung.js", stamm: "app:stammdaten", lnState: "state:ln", dokumente: "lib/dokument/listenLeser.js", projekte: "modules/projekte/repository.js", koordination: "modules/koordination/repository.js",
  abweichungen: "lib/audit/nichtkonformitaeten.js", ketten: "lib/ketten/repository.js", projektierung: "modules/projektierung/repository.js", bestaetigung: "modules/bestaetigung/repository.js", istMagazine: "modules/zwillingRegler/verhalten/tagesberichtQuellen.js",
  bilanz: "modules/smart/bilanzRepository.js", ist: "state:ist", abschluss: "state:monatsabschluss", kraftstoff: "modules/kraftstoff/repository.js", statistik: "modules/statistik/hooks.js", geld: "lib/geld.js", anschlaege: "modules/anschlaege/repository.js",
  ablaeufe: "app._q.dossiers (von der Stadt schon gelesen)",
});

/** Lu en plus de ce que la rue nomme sous « Gelesen » (mesuré par le banc). */
const PUNKTE = f(["stamm", "lnState", "dokumente", "bestaetigung", "ist", "abschluss", "kraftstoff", "statistik"]);
export const AUCH = f({ koordination: f(["abweichungen"]), aufgaben: f(["abweichungen"]), tagesbericht: f(["istMagazine"]), kosten: f(["ist"]), wirtschaft: f(["ist"]), defizit: f(["ist"]), lohn: PUNKTE, abschluss: PUNKTE });

/** Les lignes de l'inventaire. `orte` : les lieux avec un intérieur, la rue y est ; `nurFiche` : la ville n'y montre qu'une fiche, la rue est dans `haus`.
 *  `innen(id)` : lesen/innen/zuordnung.gen.json (keinInneres). `kann` : ce que la rue sait faire ; aucune n'écrit. */
export const inventar = (innen, module = MODULE_LN_GELD) => module.map((m) => ({
  id: `vm.${m.id}`, name: m.name, paket: "K2", schalter: "planspiel:ville_module_ln_geld_1222",
  haus: m.haus, orte: m.orte.filter(innen), nurFiche: m.orte.filter((o) => !innen(o)), etappe: ZUSATZ[m.id].etappe, objekt: ZUSATZ[m.id].objekt, ordner: [...ZUSATZ[m.id].ordner],
  quellen: m.quellen.map(([k, wort]) => ({ id: k, wort, herkunft: HERKUNFT[k] || null })),
  liestAuch: [...(AUCH[m.id] || [])],
  rueckweg: m.ansicht, sichtbar: m.rechte.length ? [...m.rechte] : "wer die Stadt sieht",
  kann: { lesen: true, faelle: true, grund: true, oeffnen: !!m.ansicht, schreiben: false }, nurFortschritt: !!m.lohn,
}));

/** La part de K2 en Markdown (le tableau nominal). `profile(sichten)` : les profils qui ont un de ces écrans. */
export function inventarText(zeilen, { profile, schirme, ordner }) {
  const w = (x) => (x.length ? x.join(", ") : "—");
  return [
    "| Kennung | Was | Ort in der Stadt | Station | Objekt | Quellen | Weg zurück | Profile (Standard des Codes) | Ordner |", "|---|---|---|---|---|---|---|---|---|",
    ...zeilen.map((x) => `| ${x.id} | ${x.name} | ${w([x.haus, ...x.orte])} | ${x.etappe || "alle"} | ${x.objekt} | ${w([...x.quellen.map((q) => q.id), ...x.liestAuch])} | ${x.rueckweg || (x.nurFortschritt ? "keiner (Lohn: nur Fortschritt)" : "keiner")} | ${Array.isArray(x.sichtbar) ? w(profile(x.sichtbar)) : x.sichtbar} | ${w(x.ordner)} |`),
    "", "| Schirm der App (72er Liste) | Straße | Wo |", "|---|---|---|", ...schirme.map((v) => { const da = zeilen.filter((x) => [...x.orte, ...x.nurFiche].includes(`mod.${v}`)), hier = da.some((x) => x.orte.includes(`mod.${v}`)); return `| ${v} | ${w(da.map((x) => x.id))} | ${hier ? "im Schirm selbst" : `nur Fiche; Straße in ${w([...new Set(da.map((x) => x.haus))])}`} |`; }),
    "", "| Ordner src/modules (73er Liste) | Straße |", "|---|---|", ...ordner.map((o) => `| ${o} | ${w(zeilen.filter((x) => x.ordner.includes(o)).map((x) => x.id))} |`),
  ].join("\n");
}
