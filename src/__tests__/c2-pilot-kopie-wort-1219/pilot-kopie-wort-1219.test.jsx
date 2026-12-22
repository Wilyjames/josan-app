// ============================================================
//  I148i (COMPTE 2, 19.12.2026) — fix:pilot_kopie_wort_1219 : le Pilot (V2Pilot, plan du concept 17.3/17.4) ne dit plus
//  « Kopie » quand concept:v2_echte_daten_1217 est AN.
//   ① AUS = octet : pour chaque profil (les 15 de pilot/plan.js + mitarbeiter) et chaque variante AUS (clé absente, "aus",
//      "AN", true ; clé "an" mais echte_daten AUS), le rendu === la référence écrite sur la tête SANS le correctif
//      (pilot-kopie-wort-1219.json, écrit par I148I_REFERENZ=1 sur V2Pilot.jsx d'origine — voir le rapport).
//   ② AN + echte_daten AN : 0 « Kopie » dans le Pilot (GF, Administrator) ; les deux tournures du concept sont là.
//   ③ Mitarbeiter et profils sans droit : rien (AUS comme AN).
//   ④ le lecteur : « an » strict, jamais par négation ; kopieWort rend la même valeur hors AN.
//  La porte V2 (kern/appTor.js) reçoit un équivalent de hatRecht/meineProfile sur la table STANDARD (rechteKatalog), sans
//  importer lib/rechte.js (qui tire la paie). Ce banc n'ouvre ni n'importe aucun fichier de paie.
//  Référence régénérée sur h79 (44d024c73d) par I148I_REFERENZ=1, V2Pilot sans kopieWort en modif. temporaire non commitée
//  (méthode d082c9ad329) : 10 empreintes (chefin, master × 5 variantes AUS) = dérive VOULUE de pilot/plan.js par 09d22a750c3
//  (C2-PS-KONZEPT-KRISE P1 : nouvelle ligne SCHLUESSEL planspiel:konzept_krise_1221, listée dans le plan du Pilot) ; vérifié :
//  plan.js d'avant 09d22a750c3 → 100/100 sur l'ancienne référence.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, afterEach, vi } from "vitest";
// PAIE (règle C1 07:44Z, COORD 07:58Z §4, COMPTE2 I148k) : le graphe d'import du banc atteint trois modules de paie (data/backendFlag.js →
// lib/lohnEntscheide1111.js et modules/lohn/lohnGruppeQuelle.js ; lib/roles.js et lib/rechte.js → lib/lohnKontoProfile.js).
// Ils sont remplacés par des bouchons AVANT tout chargement : le fichier réel n'est jamais ouvert (surveillant paie-garde.wache.mjs : « 0 paie »).
// Les noms viennent des lignes d'import des importeurs, jamais de la paie. Bouchons neutres : clé de paie AUS, aucun droit de paie.
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheideQuelle: () => {} }));
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => (d == null || d === "" ? [] : [String(d)]), istLohnRecht: () => false }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import * as d2 from "../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12) : la liste complète, appliquée AVANT toute lecture
// Copie locale de d2.PAIE_NAME avec /i (règle reprise/c2-seul-paie-name-i-1219 @ 32300e1ecc) ; même source vérifiée plus bas.
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { appTorSetzen, _appTorLeeren } from "../../modules/v2/kern/appTor.js";
import { _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { PROFILE } from "../../modules/v2/pilot/plan.js";
import { V2Pilot } from "../../modules/v2/ansicht/pilot/V2Pilot.jsx";

const WURZEL = process.cwd();
const REF = new URL("./pilot-kopie-wort-1219.json", import.meta.url);
const SCHLUESSEL = "fix:pilot_kopie_wort_1219";
const ECHT = "concept:v2_echte_daten_1217";
const paieName = (p) => { const r = path.relative(WURZEL, p).split(path.sep).join("/"); return /(^|\/)lohn/i.test(r) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`); };
const v2Lesen = () => { const s = new Set(); const geh = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (paieName(p)) continue;   // PAIE : exclu par son NOM, AVANT stat et lecture
  if (fs.statSync(p).isDirectory()) { if (n !== "__tests__") geh(p); } else if (/\.(js|jsx)$/.test(n) && !/lohn/i.test(n)) for (const m of fs.readFileSync(p, "utf8").matchAll(/"(concept:v2_[a-z0-9_]+)"/g)) s.add(m[1]); } };
  geh(path.join(WURZEL, "src")); return [...s].filter((k) => !/lohn/i.test(k)).sort(); };
const ALLE_V2 = v2Lesen();
const karte = (extra) => { const k = {}; for (const s of ALLE_V2) k[s] = "an"; k["fix:v2_sans_kopie_1219"] = "an"; Object.assign(k, extra);
  for (const [s, v] of Object.entries(k)) if (v === undefined) delete k[s]; schalterLeserSetzen(() => k); _readFromFuerBank(k); return k; };
const VARIANTEN_AUS = {
  absent: { [ECHT]: "an" },
  aus: { [ECHT]: "an", [SCHLUESSEL]: "aus" },
  gross: { [ECHT]: "an", [SCHLUESSEL]: "AN" },
  wahr: { [ECHT]: "an", [SCHLUESSEL]: true },
  echtAus: { [ECHT]: "aus", [SCHLUESSEL]: "an" },
};
const AN = { [ECHT]: "an", [SCHLUESSEL]: "an" };
const WER = [...PROFILE, "mitarbeiter"];
const zeigen = (drole) => {
  const ich = { name: "", rolle: drole, drole };
  akteurLeserSetzen(() => ich); setRechteZeilen(null); _appStandLeeren();
  appTorSetzen({ hatRecht: (name, profile) => (profile || []).some((r) => (standardRollen(name) || []).includes(r)), meineProfile: (x) => (x && x.drole ? [x.drole] : []) });
  try { return renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, h(V2Pilot, { ich, heute: "2026-12-19" }))); } catch (e) { return `FEHLER ${(e && e.message) || e}`; }
};
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
afterEach(() => { _appTorLeeren(); _readFromFuerBank(null); schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); });

if (process.env.I148I_REFERENZ === "1") {
  it("référence (tête SANS le correctif)", () => {
    const ref = {};
    for (const [v, extra] of Object.entries(VARIANTEN_AUS)) for (const d of WER) { karte(extra); ref[`${v}|${d}`] = sha(zeigen(d)); }
    fs.writeFileSync(REF, JSON.stringify({ basis: process.env.I148I_BASIS || "?", ref }, null, 1) + "\n");
  });
} else {
  const REFERENZ = JSON.parse(fs.readFileSync(REF, "utf8"));
  describe("① clé AUS = octet, tous les profils", () => {
    const FAELLE = Object.keys(VARIANTEN_AUS).flatMap((v) => WER.map((d) => [v, d]));
    it.each(FAELLE)("%s · %s", (v, d) => {
      karte(VARIANTEN_AUS[v]);
      expect(sha(zeigen(d))).toBe(REFERENZ.ref[`${v}|${d}`]);
    });
  });
  describe("② clé AN + echte_daten AN : 0 « Kopie » dans le Pilot", () => {
    const LEITUNG = WER.filter((d) => { karte(AN); return zeigen(d) !== ""; });
    it("le Pilot est visible pour la Leitung (chefin, master)", () => { expect(LEITUNG).toEqual(expect.arrayContaining(["chefin", "master"])); });
    it.each(["chefin", "master"])("%s : aucun « Kopie », les mots du concept 17.3 / 17.4", (d) => {
      karte(VARIANTEN_AUS.absent); const aus = zeigen(d);
      karte(AN); const an = zeigen(d);
      expect(aus).toMatch(/nur Kopie/); expect(aus).toMatch(/auf der Kopie/);   // la référence dit bien « Kopie »…
      expect(an).not.toMatch(/Kopie/);                                           // …la clé l'enlève
      expect(an).toMatch(/nur fiktive Daten/); expect(an).toMatch(/Die Frage der ersten Tranche auf fiktiven Daten:/);
      expect(an.split("nur fiktive Daten").join("nur Kopie").split("auf fiktiven Daten").join("auf der Kopie")).toBe(aus);   // rien d'autre ne change
    });
    it("tous les profils : 0 « Kopie »", () => { for (const d of WER) { karte(AN); expect(zeigen(d)).not.toMatch(/Kopie/); } });
  });
  describe("③ profils sans le Pilot : rien, AUS comme AN", () => {
    it.each(["mitarbeiter", ...PROFILE.filter((p) => !["chefin", "master"].includes(p))])("%s", (d) => {
      karte(VARIANTEN_AUS.absent); const aus = zeigen(d); karte(AN); const an = zeigen(d);
      expect(an).toBe(aus); expect(an).not.toMatch(/data-anker="v2\.pilot"/);
    });
  });
  describe("④ le lecteur", () => {
    it("« an » strict, et seulement avec echte_daten AN ; kopieWort rend la même valeur hors AN", async () => {
      const { pilotKopieWortAn, kopieWort } = await import("../../modules/v2/ansicht/pilot/kopieWort.js");
      for (const extra of Object.values(VARIANTEN_AUS)) { karte(extra); expect(pilotKopieWortAn()).toBe(false); const s = "nur Kopie"; expect(kopieWort(s)).toBe(s); }
      karte(AN); expect(pilotKopieWortAn()).toBe(true); expect(kopieWort("nur Kopie")).toBe("nur fiktive Daten"); expect(kopieWort(null)).toBe(null);
      const q = fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/pilot/kopieWort.js"), "utf8");
      expect(q).toMatch(/schalterAn\(PILOT_KOPIE_WORT\) === true/); expect(q).not.toMatch(/!==?\s*["']aus["']/);
    });
  });
}

describe("PAIE (COORD 19.12) : aucun fichier de paie n'est jamais ouvert", () => {
  it("lecture sous fs espionné : 0 fichier de paie lu ; la liste exclut bien de vrais fichiers", () => {
    const spion = vi.spyOn(fs, "readFileSync");
    let gelesen;
    try { v2Lesen(); gelesen = spion.mock.calls.map(([f]) => path.relative(WURZEL, String(f)).split(path.sep).join("/")); } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    expect(gelesen.filter((f) => PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f))).toEqual([]);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/lib/lohnPruefung.js", "src/modules/lohn/a.js", "src/x/lohnsaetze.js"]) expect(PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f), f).toBe(true);
    for (const f of ["src/lib/WOCHE.JS", "src/modules/zeitbefund/MaLohnSicht.js", "src/modules/abwesenheit/components/abwesenheitenview.jsx", "src/modules/tagesbericht/VertretungQuelle.js"]) expect(PAIE_NAME.test(f), f).toBe(true);
    expect(PAIE_NAME.source).toBe(d2.PAIE_NAME.source); for (const fl of d2.PAIE_NAME.flags) expect(PAIE_NAME.flags).toContain(fl); expect(PAIE_NAME.flags).toContain("i");
  });
});
