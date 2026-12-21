import "../c2-ohne-paie-1219/_ohnePaie.js";   // I150q : EN PREMIER — la paie du graphe d'import devient des attrappes (jamais ouverte) ; banc prouvé sous paie-garde.wache.mjs
// ============================================================
//  C2-ECHT-R-SERIE (I161, compte 2, 19.12.2026) — RÈGLE C1 : une exigence n'est « getestet » que si un banc vert joue les
//  VRAIES données. Pour chaque exigence classée VERT-SUR-KOPIE par le bilan (BILAN-GETESTET.md) et rejouable sur la chaîne
//  réelle, trois scènes sur les VRAIS écrans V2 (react-dom/server), clé concept:v2_echte_daten_1217 « an » (chaîne) :
//   · ECHT  — données réelles simulées dans le LECTEUR (appStand, comme le relais de l'app) → l'écran montre la vraie valeur ;
//   · FEHLT — la source manque → « nicht gelesen », 0 [data-v2-kopie], la valeur n'est pas inventée ;
//   · KOPIE — contre-épreuve : clé echte_daten absente, l'écran rend sa copie → le même contrôle est ROUGE.
//  Porte A61 remplie explicitement (_buehne.jsx). Deux fuseaux : lancer en TZ=UTC et TZ=Europe/Berlin.
//  Ce banc n'ouvre ni n'importe aucun fichier de paie ; à l'écran : aucun montant, aucun motif d'absence.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { zeigen, aufraeumen, kopieMarken, A61, faulImTor } from "./_buehne.jsx";
import { FAELLE } from "./faelle.js";
import { readFileSync } from "node:fs";
// Le prix D3 est lu dans la FICHE de la décision (texte), pas importé : la clé du logement d'équipe est AUS = octet identique,
// seul son écran nommé l'importe (garde « aucun importeur hors du dossier » de son banc). Le banc du module prouve que la
// constante du code vaut ce nombre (NACHT_PREIS_ENTSCHIEDEN = 55) ; ici on exige la même phrase dans la fiche.
const NACHT_PREIS_ENTSCHIEDEN = Number((/`NACHT_PREIS_ENTSCHIEDEN = (\d+)`/.exec(readFileSync("docs/schalter/concept-v2-team-unterkunft-1219.md", "utf8")) || [])[1]);
if (!Number.isInteger(NACHT_PREIS_ENTSCHIEDEN)) throw new Error("fiche D3 : NACHT_PREIS_ENTSCHIEDEN introuvable");
// C2-ROUGES-SUITE (21.12.2026) : le prix de logement simulé de la décision D3 (docs/schalter/concept-v2-team-unterkunft-1219.md l.15 :
// « Un prix de logement n'est pas un montant de paie ») est affiché par la carte Neue Baustelle depuis a7ac50fdee4 (19.12 21:49),
// après ce banc (f371384751b, 19.12 07:07). Ce texte exact, et lui seul, n'est pas un montant interdit ; tout autre € reste rouge.
const D3_PREIS = new RegExp(`Preis je Nacht: ${NACHT_PREIS_ENTSCHIEDEN}\\s?€ \\(simuliert\\)`, "g");

const UHR = (heute) => new Date(`${heute}T09:00:00Z`);
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); aufraeumen(); });

/** Rend les écrans d'une scène et rend { text, html, fehlt: [regex manquantes] }. */
function szene({ stand, schirme, muss, heute = "2026-12-16" }, opt = {}) {
  vi.setSystemTime(UHR(heute));
  const r = schirme.map((s) => zeigen(s, stand, { heute, ...opt }));
  const text = r.map((x) => x.text).join(" ‖ "), html = r.map((x) => x.html).join("");
  return { text, html, leer: r.filter((x) => !x.text).length, fehlt: muss.filter((m) => !m.test(text)).map(String) };
}

describe("C2-ECHT-R-SERIE · porte A61 et scène", () => {
  it("faul est une fonction (porte remplie), rechte et fixProfileSicht chargés", () => {
    expect(A61.faul).toBe("function");
    expect(faulImTor()).toBe("function");
    expect(A61.hatRecht).toBeGreaterThan(0);
    expect(A61.meineProfile).toBeGreaterThan(0);
  });
  it(`${FAELLE.length} exigences, chacune avec son banc vert cité, au moins une scène réelle et une scène « source manquante »`, () => {
    expect(FAELLE.length).toBeGreaterThanOrEqual(16);
    for (const f of FAELLE) { expect(f.bank, f.id).toMatch(/\.test\.jsx?$/); expect(f.echt.length, f.id).toBeGreaterThan(0); expect(f.fehlt.muss.length, f.id).toBeGreaterThan(0); }
  });
});

for (const f of FAELLE) {
  describe(`${f.id} · vraies données (banc vert d'origine : ${f.bank})`, () => {
    it("ECHT : écran monté non vide, la vraie valeur à l'écran, 0 marque de Kopie", () => {
      for (const s of f.echt) {
        const r = szene(s);
        expect(r.leer, f.id).toBe(0);
        expect(r.fehlt, `${f.id} FEHLEN ${JSON.stringify(r.fehlt)} · ${r.text.replace(/Echte Daten · nur lesen.*?Katalog: in den Verdikten nicht geprüft\./g, "[Q]").slice(0, 3000)}`).toEqual([]);
        expect(kopieMarken(r.html), f.id).toEqual([]);
      }
    });
    it("FEHLT : source manquante → « nicht gelesen », 0 [data-v2-kopie], la valeur réelle n'est pas inventée", () => {
      const r = szene(f.fehlt);
      expect(r.leer, f.id).toBe(0);
      expect(r.fehlt, `${f.id} FEHLEN ${JSON.stringify(r.fehlt)} · ${r.text.replace(/Echte Daten · nur lesen.*?Katalog: in den Verdikten nicht geprüft\./g, "[Q]").slice(0, 2000)}`).toEqual([]);
      expect(r.html.includes("data-v2-kopie"), f.id).toBe(false);
      expect(kopieMarken(r.html), f.id).toEqual([]);
      for (const s of f.echt) expect(szene({ ...s, stand: f.fehlt.stand, heute: f.fehlt.heute || s.heute }).fehlt.length, `${f.id} : la valeur réelle apparaît sans sa source`).toBeGreaterThan(0);
    });
    it("KOPIE forcée (clé echte_daten absente) → la copie est rendue et le contrôle de l'exigence est ROUGE", () => {
      for (const s of f.echt) {
        const r = szene(s, { an: false });
        expect(r.leer, f.id).toBe(0);
        expect(kopieMarken(r.html).length, `${f.id} : la copie n'est pas rendue`).toBeGreaterThan(0);
        expect(r.fehlt.length, `${f.id} : le contrôle passe sur la Kopie (il ne mord pas)`).toBeGreaterThan(0);
      }
    });
  });
}

describe("Mitarbeiter : un MA ne voit que lui-même — aucun montant, aucun motif d'absence, aucun autre nom", () => {
  it("chaque scène réelle rendue pour le profil mitarbeiter", () => {
    const b = [];
    for (const f of FAELLE) for (const s of f.echt) {
      const { text } = szene(s, { profil: "mitarbeiter" });
      if (/\d\s?€|€\s?\d/.test(text)) b.push(`${f.id} : €`);
      if (/\b(Krank|Urlaub|Sonderurlaub|Elternzeit)\b/.test(text)) b.push(`${f.id} : motif`);
      if (/\bMA-0\d\b/.test(text)) b.push(`${f.id} : autre nom`);
    }
    expect(b).toEqual([]);
  });
  it("Büro : aucun montant en € et aucun motif d'absence dans les scènes réelles", () => {
    const b = [];
    for (const f of FAELLE) for (const s of f.echt) {
      const text = szene(s).text.replace(D3_PREIS, "");
      if (/\d\s?€|€\s?\d/.test(text)) b.push(`${f.id} : €`);
      if (/\b(Krank|Urlaub|Sonderurlaub|Elternzeit)\b/.test(text)) b.push(`${f.id} : motif`);
    }
    expect(b).toEqual([]);
  });
});
