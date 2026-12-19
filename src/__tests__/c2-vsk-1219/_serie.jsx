// ============================================================
//  C2-VSK (I150k, compte 2, 19.12.2026) — le déroulé commun des bancs VRAIES DONNÉES des lignes VERT-SUR-KOPIE du BILAN-2.
//  Scène : _buehne.jsx de la R-série (I161) — les VRAIS écrans V2 (react-dom/server), état déposé par appStandMelden
//  (comme le relais de l'app), table des droits standard (setRechteZeilen(standardZeilen()) via alsProfil), clés
//  concept:v2_echte_daten_1217 ET fix:v2_sans_kopie_1219 « an » (+ toutes les clés V2 lues par src/). Porte A61 remplie.
//  Pour chaque exigence : ECHT (vraie valeur, 0 marque de Kopie) · FEHLT (rien lu → « nicht gelesen », valeur non inventée)
//  · MA (le Mitarbeiter ne voit que lui : aucun autre code, aucun montant, aucun motif, aucune ville) · KOPIE forcée
//  (echte_daten absente → la copie est rendue et le même contrôle est ROUGE). Lancer en TZ=UTC ET TZ=Europe/Berlin.
//  Aucun fichier de paie ouvert ni importé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { zeigen, aufraeumen, kopieMarken, A61, faulImTor, karte, SCHIRME } from "../c2-echt-r-serie-1219/_buehne.jsx";
import { V2Tafel } from "../../modules/v2/ansicht/tafel/V2Tafel.jsx";
import { schalterAn } from "../../lib/schalterKarte.js";

// Le tableau de bord 6.4 (tafelHost.jsx le charge à la demande sous la Lage) : l'écran lui-même, rendu directement.
SCHIRME.tafel = () => h(V2Tafel);
// Les correctifs c2 du lot (clés AUS, Empfehlung: an) sont allumés dans la scène comme ils le seront avec leur clé d'écran :
// fix:v2_inverse_sicht_1219 (pas de « Ziel suchen » sans droit plan). Posé dans la carte partagée de _buehne (karte(true)).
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

/** Rend les écrans d'une scène : { text, html, leer, fehlt }. */
//  `alter` = âge du relevé en minutes (le relais a reçu les sources `alter` minutes avant l'heure de la scène).
export function szene({ stand, schirme, muss, fest = [], heute = "2026-12-15", alter = null }, opt = {}) {
  vi.setSystemTime(UHR(heute));
  const gemeldet = alter == null ? null : UHR(heute).getTime() / 60000 - alter;
  const r = schirme.map((s) => zeigen(s, typeof stand === "function" ? stand() : stand, { heute, gemeldet, ...opt }));
  const text = r.map((x) => x.text).join(" ‖ "), html = r.map((x) => x.html).join("");
  return { text, html, leer: r.filter((x) => !x.text).length, fehlt: muss.filter((m) => !m.test(text)).map(String),
    festFehlt: fest.filter((m) => !m.test(text)).map(String), treffer: muss.filter((m) => m.test(text)).map(String) };
}

export function serie(titel, FAELLE) {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
  afterEach(() => { vi.useRealTimers(); aufraeumen(); });

  describe(`${titel} · porte A61 et clés`, () => {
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
          expect(r.html.includes("data-v2-kopie"), f.id).toBe(false);
          expect(kopieMarken(r.html), f.id).toEqual([]);
          expect(GELD_BUERO.test(r.text), `${f.id} : montant`).toBe(false);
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
