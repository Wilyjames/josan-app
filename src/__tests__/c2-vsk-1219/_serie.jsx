// ============================================================
//  C2-VSK (I150k, compte 2, 19.12.2026) — le déroulé commun des bancs VRAIES DONNÉES des lignes VERT-SUR-KOPIE du BILAN-2.
//  Scène : ./_scene.jsx, copie vérifiée de _buehne.jsx de la R-série (I161) — les VRAIS écrans V2 (react-dom/server), état déposé par appStandMelden
//  (comme le relais de l'app), table des droits standard (setRechteZeilen(standardZeilen()) via alsProfil), clés
//  concept:v2_echte_daten_1217 ET fix:v2_sans_kopie_1219 « an » (+ toutes les clés V2 lues par src/). Porte A61 remplie.
//  Pour chaque exigence : ECHT (vraie valeur, 0 marque de Kopie) · FEHLT (rien lu → « nicht gelesen », valeur non inventée)
//  · MA (le Mitarbeiter ne voit que lui : aucun autre code, aucun montant, aucun motif, aucune ville) · KOPIE forcée
//  (echte_daten absente → la copie est rendue et le même contrôle est ROUGE). Lancer en TZ=UTC ET TZ=Europe/Berlin.
//  Aucun fichier de paie ouvert ni importé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { zeigen, aufraeumen, kopieMarken, A61, faulImTor, karte } from "./_scene.jsx";   // scène locale (copie vérifiée) : ni _buehne ni _rechte importés
import { schalterAn } from "../../lib/schalterKarte.js";

// Les correctifs c2 du lot (clés AUS, Empfehlung: an) sont allumés dans la scène comme ils le seront avec leur clé d'écran :
// fix:v2_inverse_sicht_1219 (pas de « Ziel suchen » sans droit plan). Posé dans la carte de la scène (_scene.jsx karte(true)).
export const FIXES = Object.freeze({ "fix:v2_inverse_sicht_1219": "an" });
Object.assign(karte(true), FIXES);
// Ce qu'un Mitarbeiter ne doit jamais voir : une simulation ou un relevé de l'entreprise (Einsätze, heures, Ziel suchen).
const MA_NIE = /\bMA-0\d\b|Person MA|Ziel suchen|Vorschlag ins Mandat|KW\d\d-\d{4}\||\d+(,\d)? Std\. möglich|Teams vollständig \d|Posten besetzt \d|\d+(,\d)? ?%/;

const UHR = (heute) => new Date(`${heute}T09:00:00Z`);
const KURZ = (t) => t.replace(/Echte Daten · nur lesen.*?Katalog: in den Verdikten nicht geprüft\./g, "[Q]").replace(/Begriffe Zwilling.*$/, "").slice(0, 3000);
const MOTIV = /\b(Krank|krank|Urlaub|Sonderurlaub|Elternzeit|Kur)\b/;
const GELD = /\d\s?€|€\s?\d/;
// Büro : un coût modélisé « 0 € bekannt » (Ziel suchen) n'est pas un montant de paie ; tout autre montant est refusé.
const GELD_BUERO = /[1-9][\d.,]*\s?€|€\s?[1-9]/;
// K-ROUGES-T6 : a7ac50fdee4 (K-R40 D3, concept:v2_team_unterkunft_1219) — le prix de logement SIMULÉ de la carte « Neue Baustelle »
// du Wochenplan, phrase EXACTE (pas de la paie) ; tout autre montant reste refusé.
const D3_PREIS = "Preis je Nacht: 55 € (simuliert)";
const ohneD3 = (t) => t.split(D3_PREIS).join("");

/** Rend les écrans d'une scène : { text, html, leer, fehlt }. */
//  `alter` = âge du relevé en minutes (le relais a reçu les sources `alter` minutes avant l'heure de la scène).
//  K-ROUGES-T6 (20.12, décision C3 08:16Z) : `nie` = motifs qui ne doivent JAMAIS paraître dans le texte (ex. un id technique) ;
//  `ident` = identité NON affichée d'un écran à l'autre : [{ von: [schirm, attr], zu: [[schirm, attr], …] }] → la valeur de
//  `attr` dans `von` (au moins une ; CHAQUE valeur distincte) doit figurer telle quelle (attr="valeur") dans chaque écran de `zu`.
export const identPruefen = (ident, je) => ident.flatMap(({ von: [sv, av], zu }) => {
  const werte = [...new Set([...String(je[sv] || "").matchAll(new RegExp(`${av}="([^"]+)"`, "g"))].map((m) => m[1]))];
  if (!werte.length) return [`${sv}[${av}] : aucune valeur`];
  return werte.flatMap((w) => zu.filter(([sz, az]) => !String(je[sz] || "").includes(`${az}="${w}"`)).map(([sz, az]) => `${sv}[${av}]=${w} absent de ${sz}[${az}]`));
});
export function szene({ stand, schirme, muss, fest = [], nie = [], ident = [], heute = "2026-12-15", alter = null }, opt = {}) {
  vi.setSystemTime(UHR(heute));
  const gemeldet = alter == null ? null : UHR(heute).getTime() / 60000 - alter;
  const r = schirme.map((s) => zeigen(s, typeof stand === "function" ? stand() : stand, { heute, gemeldet, ...opt }));
  const text = r.map((x) => x.text).join(" ‖ "), html = r.map((x) => x.html).join("");
  const je = Object.fromEntries(schirme.map((s, i) => [s, r[i].html]));
  return { text, html, leer: r.filter((x) => !x.text).length, fehlt: muss.filter((m) => !m.test(text)).map(String),
    nieTreffer: nie.filter((m) => m.test(text)).map(String), identFehlt: identPruefen(ident, je),
    festFehlt: fest.filter((m) => !m.test(text)).map(String), treffer: muss.filter((m) => m.test(text)).map(String) };
}

export function serie(titel, FAELLE) {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
  afterEach(() => { vi.useRealTimers(); aufraeumen(); });

  describe(`${titel} · porte A61 et clés`, () => {
    it("contre-épreuve `ident` : valeur absente de l'écran cible, ou aucune valeur → ROUGE ; présente → vert", () => {
      const I = [{ von: ["a", "data-x"], zu: [["b", "data-y"]] }];
      expect(identPruefen(I, { a: '<i data-x="v2-1"></i>', b: '<i data-y="v2-1"></i>' })).toEqual([]);
      expect(identPruefen(I, { a: '<i data-x="v2-1"></i>', b: '<i data-y="v2-2"></i>' })).toEqual(['a[data-x]=v2-1 absent de b[data-y]']);
      expect(identPruefen(I, { a: "<i></i>", b: '<i data-y="v2-1"></i>' })).toEqual(["a[data-x] : aucune valeur"]);
    });
    it("faul est une fonction (porte remplie) ; rechte et fixProfileSicht chargés", () => {
      expect(A61.faul).toBe("function");
      expect(faulImTor()).toBe("function");
      expect(A61.hatRecht).toBeGreaterThan(0);
      expect(A61.meineProfile).toBeGreaterThan(0);
    });
    it("echte_daten ET sans_kopie « an » dans la scène (+ les correctifs du lot) ; KOPIE forcée = echte_daten seule retirée", () => {
      karte(true);
      expect(schalterAn("concept:v2_echte_daten_1217")).toBe(true);
      expect(schalterAn("fix:v2_sans_kopie_1219")).toBe(true);
      for (const k of Object.keys(FIXES)) expect(schalterAn(k), k).toBe(true);
      karte(false);
      expect(schalterAn("concept:v2_echte_daten_1217")).toBe(false);
      expect(schalterAn("fix:v2_sans_kopie_1219")).toBe(true);
    });
  });

  for (const f of FAELLE) {
    describe(`${f.id} · ${f.titel} — vraies données`, () => {
      it("ECHT : écrans montés non vides, la vraie valeur à l'écran, 0 [data-v2-kopie], 0 marque de Kopie", () => {
        for (const s of f.echt) {
          const r = szene(s);
          expect(r.leer, f.id).toBe(0);
          expect(r.fehlt, `${f.id} FEHLEN ${JSON.stringify(r.fehlt)} · ${KURZ(r.text)}`).toEqual([]);
          expect(r.festFehlt, `${f.id} règle fixe absente`).toEqual([]);
          expect(r.nieTreffer, `${f.id} : interdit à l'écran`).toEqual([]);
          expect(r.identFehlt, `${f.id} : identité non affichée`).toEqual([]);
          expect(r.html.includes("data-v2-kopie"), f.id).toBe(false);
          expect(kopieMarken(r.html), f.id).toEqual([]);
          expect(GELD_BUERO.test(ohneD3(r.text)), `${f.id} : montant`).toBe(false);
          expect(MOTIV.test(r.text), `${f.id} : motif`).toBe(false);
        }
      });
      it("FEHLT : rien lu → « nicht gelesen », 0 [data-v2-kopie], la valeur réelle n'est pas inventée", () => {
        for (const s of f.fehlt) {
          const r = szene(s);
          expect(r.leer, f.id).toBe(0);
          expect(r.fehlt, `${f.id} FEHLEN ${JSON.stringify(r.fehlt)} · ${KURZ(r.text)}`).toEqual([]);
          expect(r.text, f.id).toContain("nicht gelesen");
          expect(r.html.includes("data-v2-kopie"), f.id).toBe(false);
          expect(kopieMarken(r.html), f.id).toEqual([]);
          if (!s.teil) for (const e of f.echt) {
            const x = szene({ ...e, stand: s.stand, heute: s.heute || e.heute, alter: null });
            expect(x.treffer, `${f.id} : la valeur réelle apparaît sans sa source`).toEqual([]);
          }
        }
      });
      it("MA : le Mitarbeiter ne voit que lui — aucun autre code ni nom, aucune Baustelle d'autrui, aucun montant ni motif", () => {
        for (const s of f.echt) {
          const r = szene(s, { profil: "mitarbeiter" });
          expect(r.text.match(MA_NIE), f.id).toBe(null);
          expect(r.text, f.id).not.toMatch(/Baustelle (Nord|Süd|Ost|West)\b|\b(Nord|Süd|Ost|West) · (Mo|Di|Mi|Do|Fr|Sa|So)\b/);
          expect(GELD.test(r.text), f.id).toBe(false);
          expect(MOTIV.test(r.text), f.id).toBe(false);
          expect(r.html.includes("data-v2-kopie"), f.id).toBe(false);
          // aucune valeur réelle de l'exigence n'atteint le MA
          expect(r.treffer, `${f.id} : une valeur d'autrui atteint le MA · ${KURZ(r.text)}`).toEqual([]);
        }
      });
      it("KOPIE forcée (echte_daten absente) → la copie est rendue et le contrôle de l'exigence est ROUGE (le juge mord)", () => {
        for (const s of f.echt) {
          const r = szene(s, { an: false });
          expect(r.leer, f.id).toBe(0);
          expect(kopieMarken(r.html).length, `${f.id} : la copie n'est pas rendue`).toBeGreaterThan(0);
          expect(r.fehlt.length, `${f.id} : le contrôle passe sur la Kopie (il ne mord pas)`).toBeGreaterThan(0);
        }
      });
    });
  }
}
