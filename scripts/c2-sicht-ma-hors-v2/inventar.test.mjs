// ============================================================
//  C2-SICHT-MA-HORS-V2 (lot I156) — QUELS ÉCRANS HORS V2 UN COMPTE MITARBEITER OUVRE-T-IL ? (banc pur, arbre de travail)
//  Le composant `MA` d'App.jsx (`screen==="ma"`, l. ~19530, LU seulement : fichier épinglé) monte des composants ; chacun
//  est résolu par les imports d'App.jsx (statiques et `faul(() => import(…))`). Le banc fige cette liste et, pour chacun,
//  dit comment I156 l'a traité. Un écran de plus (ou de moins) fait passer au rouge : il faut alors le classer ici.
//  La paie n'est jamais lue ni suivie (scripts/c2-sicht-ma/pruefen.mjs#estPaie) ; ses chemins atteints sont CITÉS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { erreichbar, estPaie, MA_WURZELN, kette } from "../c2-sicht-ma/pruefen.mjs";

const WURZEL = process.cwd();
const leser = {
  existe: (rel) => fs.existsSync(path.join(WURZEL, rel)) && fs.statSync(path.join(WURZEL, rel)).isFile(),
  lire: (rel) => { if (estPaie(rel)) throw new Error(`paie : ${rel} n'est jamais lu`); try { return fs.readFileSync(path.join(WURZEL, rel), "utf8"); } catch { return null; } },
};

/** Les composants que `MA` d'App.jsx monte, résolus par les imports d'App.jsx : nom → fichier (« App.jsx » = défini dans App.jsx). */
export function maKomponenten() {
  const app = fs.readFileSync(path.join(WURZEL, "src/legacy/App.jsx"), "utf8");
  const L = app.split("\n");
  const von = L.findIndex((l) => /^function MA\(\{/.test(l));
  const bis = L.findIndex((l, i) => i > von && /^function (?!Ma)[A-Z]/.test(l));
  const teil = L.slice(von, bis < 0 ? L.length : bis).join("\n");
  const map = {};
  for (const m of app.matchAll(/import\s+([^;]*?)\s+from\s+"([^"]+)"/g))
    for (const n of m[1].replace(/[{}*]/g, " ").replace(/\bas\b/g, " ").split(/[\s,]+/).filter(Boolean)) map[n] = map[n] || m[2];
  for (const m of app.matchAll(/const\s+(\w+)\s*=\s*faul\(\s*\(\)\s*=>\s*import\("([^"]+)"\)/g)) map[m[1]] = map[m[1]] || m[2];
  const out = {};
  for (const n of new Set([...teil.matchAll(/<([A-Z][A-Za-z0-9_]*)/g)].map((m) => m[1])))
    out[n] = map[n] ? path.posix.normalize(path.posix.join("src/legacy", map[n])) : "App.jsx";
  return { von: von + 1, bis: bis + 1, komponenten: out };
}

// Comment I156 a traité chaque écran (hors src/modules/v2). « Chromium » = sicht-ma-hors-v2.chromium.test.mjs, monde piégé.
const CHROMIUM = "Chromium I156 (monde piégé)";
const NICHT = "non couvert par I156 : à confier (rendu Chromium avec le monde piégé)";
export const BEHANDELT = Object.freeze({
  MaZwilling: `${CHROMIUM} — bande + tiroir ; FUITE homonyme (Schicht « Baustelle Ost »), figée AUS, corrigée sous ma:sicht_nur_ich_1219`,
  MaHeuteTor: `porte de Heute (zone ma-design) : ses enfants MeinZwillingPlatz (${CHROMIUM}) et DeinStandKette (${CHROMIUM} ; FUITE homonyme) ; l'en-tête de MaHeute lui-même : ${NICHT}`,
  LageMitarbeiter: `repli « ma.heute=alt » : MeinZwillingPlatz (${CHROMIUM}) ; le reste : ${NICHT}`,
  KraftstoffEinstieg: `Tank : KraftstoffPlanHinweis — ${CHROMIUM} (la ligne, sur les vraies fonctions planFahrtVon/eigeneAnfrageHinweis ; le composant complet rend null sans matrice de distances) ; le reste de KraftstoffAnfrage : ${NICHT}`,
  JaWarten: `${NICHT} (src/modules/assistent/components/JaWarten1224.jsx rend null : il pose les portes d'un ordre gardé au nom du compte, et dit un refus par toast)`,
  AssistentFrage: "fichier ÉPINGLÉ : réponses texte à un compte MA — à confier à un lot dédié (constat I152)",
  MaPlan: NICHT, Stunden: NICHT, TeamMaB1: NICHT, MaChatSchichten: NICHT, MaTeamKanaele: NICHT, AlleMitarbeiterKanal: NICHT, MaGruppenNachweise: NICHT,
  MaAnschlaege: NICHT, BrettAlsKanal: NICHT, MaDokument: NICHT, MeineUnterschriften: NICHT, MaStellungnahme: NICHT, MaNkErklaerungen: NICHT,
  MaAbweichungMelden: NICHT, MaterialMaEinstieg: NICHT, ProfilMaquette: NICHT, MaC2SucheTor: `${NICHT} (zone ma-suche)`, MaC2Antrag: NICHT,
  MaUnterkunftKommend: NICHT, FahrzeugProtokollSheet: NICHT, SakraMappe: NICHT, SakraLnBereich: NICHT, MaSonstigeAntraege: NICHT, MaSonstigeKurz: `lignes de ses propres demandes (state:sonstige_antraege, filtre maId ; bancs ma-profil/ma-sachen-1223)`, WartetAufNetz: "message sans réseau, aucune donnée de personne",
  MaAntragAktionen: `${NICHT} (zone abwesenheit)`, AbwesenheitWaechter: `${NICHT} (zone abwesenheit)`, MaAuNachreichen: `${NICHT} (zone abwesenheit)`,
  NotificationBell: NICHT, PushOptIn: "réglage du téléphone, aucune donnée de personne", GeraeteBerechtigungen: "réglage du téléphone, aucune donnée de personne",
  JosanBand: NICHT, JosanKnopf: NICHT, JosanWahl: "bouton de choix, aucune donnée", TutorialAnstoss: "tutoriel, aucune donnée de personne",
  SitzungsWache: "garde de session, aucune donnée", LinienLogo: "logo", MaNav: "barre d'onglets", MaCab: "pastilles (compteurs)",
  NachErstemBild: "attend que le premier écran soit peint, puis rend son enfant (la bande MaZwilling, traitée plus haut) ; aucune donnée",
  LeseFehlerHinweis: "message d'erreur de lecture", DatumFeld: "champ de date", DateiVorschau: NICHT,
});

describe("C2-SICHT-MA-HORS-V2 · inventaire des écrans hors V2 de l'app Mitarbeiter", () => {
  const { komponenten } = maKomponenten();
  const extern = Object.fromEntries(Object.entries(komponenten).filter(([, f]) => f !== "App.jsx" && !f.startsWith("src/modules/v2/")));

  it("le composant MA d'App.jsx est trouvé, et chaque écran hors V2 qu'il monte est classé (ni plus, ni moins)", () => {
    expect(Object.keys(komponenten).length).toBeGreaterThan(30);
    expect(Object.keys(extern).sort()).toEqual(Object.keys(BEHANDELT).sort());
    for (const f of Object.values(extern)) expect(leser.existe(f), f).toBe(true);
  });

  it("les écrans définis DANS App.jsx (épinglé, lu seulement) sont listés au rapport", () => {
    const lokal = Object.entries(komponenten).filter(([, f]) => f === "App.jsx").map(([n]) => n).sort();
    expect(lokal).toEqual(["AntragModal", "Avatar", "Empty", "FirstLogin", "Ic", "MaAntraege", "MaChat", "MaFahrgemeinschaftPanel", "MaFahrzeugPanel",
      "MaGrosseWarnung", "MaProfil", "MaStunden", "MaUnterkunftPanel", "Sec", "Spark"]);
  });

  it("les écrans prouvés par I156 sont bien atteints depuis l'app MA (chemin d'imports, paie jamais lue)", () => {
    const p = erreichbar([...MA_WURZELN, ...Object.values(extern)], leser);
    for (const f of ["src/modules/maHeute/components/MeinZwillingPlatz.jsx", "src/modules/zwillingRegler/premium/MeinZwillingMaPremium.jsx",
      "src/modules/maHeute/components/DeinStand.jsx", "src/modules/zwillingRegler/verhalten/KraftstoffZwilling.jsx",
      "src/modules/zwillingRegler/raccord7/MaZwilling.jsx", "src/modules/zwillingRegler/premium/MaZwillingPremium.jsx", "src/modules/zwillingMa/quellen.js"])
      expect(p.has(f), `${f} atteint`).toBe(true);
    expect(kette(p, "src/modules/maHeute/components/DeinStand.jsx").length).toBeGreaterThan(1);
  });
});
