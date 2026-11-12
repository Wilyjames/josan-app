// ============================================================
//  EXT-10 · 28.10.2026 — « DOKUMENTE & BEFÄHIGUNGEN » DISAIT PLANBAR, LE
//  WOCHENPLAN REFUSAIT.
//
//  Constat (staging, types d'exercice laissés tels quels — ordre de le propriétaire) :
//  la matrice ne jugeait que les fonctions INSCRITES d'un homme
//  (`nichtPlanbar` → `maPlanbar(docs, typen, <registre>)`), la porte du plan
//  juge la fonction DEMANDÉE (`darfEingeplantWerden` → `maPlanbar(…,
//  [funktion])`). Sous `auch_fehlend`, un type exigé pour 100 SI que personne
//  n'a déposé ferme donc la cellule « SIM5 … (fehlt) — nicht planbar als SI »
//  pendant que la matrice ne montre rien.
//
//  LE BANC : dans le monde VT2609, avec un type d'exercice exigé pour 100 SI,
//  pour chaque Mitarbeiter et chaque fonction du catalogue — la porte du plan
//  ferme ⇔ la matrice l'annonce. Rouge sans `angefragteSperren`.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { weltBauen, DATENSATZ, AKTEURE, stammdatenLesenNorm } from "../../../__tests__/vt2609/welt/welt.js";
import { verwaltungRepository } from "../repository.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { darfEingeplantWerden, SPERRE } from "../../einsatzsteuerung/logic.js";
import * as logic from "../logic.js";
import * as ext10 from "../angefragteSperren.js";

const UEBUNG = "SIM5 Übungsnachweis";
const AM = new Date(2026, 9, 1);
let vw, sd;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 23), toFake: ["Date"] });
  await weltBauen();
  await verwaltungRepository.dokumentTypSpeichern({
    name: UEBUNG, kategorie: "sonstiges", pflicht: false,
    voraussetzungFuerFunktionen: ["100 SI"], akteur: AKTEURE.verwaltung.name,
  });
  vw = await verwaltungRepository.uebersicht();
  sd = await stammdatenLesenNorm();
}, 120000);
afterAll(() => vi.useRealTimers());

const docsVon = (id) => (vw.maDokumente || []).filter((d) => d && d.mitarbeiterId === id && !d.deletedAt);

describe("EXT-10 · la matrice annonce ce que le plan refuse", () => {
  it("① le monde porte le régime strict et le type d'exercice", () => {
    expect(logic.dokumentRegel(sd)).toBe("auch_fehlend");
    expect(vw.dokumentTypen.some((t) => t.name === UEBUNG)).toBe(true);
  });

  it("② le défaut, mesuré : un homme sans 100 SI au registre est « planbar » pour le radar, refusé comme SI au plan", () => {
    const ohneSi = DATENSATZ.mitarbeiter.find((m) => !m.funktionen.some((f) => f.startsWith("100")));
    expect(ohneSi, "le monde porte au moins un homme sans 100 SI").toBeTruthy();
    const radar = logic.nichtPlanbar([ohneSi], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, AM, sd);
    expect(radar, "le radar juge le registre : il ne voit rien").toEqual([]);
    const tor = darfEingeplantWerden(ohneSi, { datum: AM, funktion: "100" },
      { maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, stammdaten: sd });
    expect(tor.erlaubt).toBe(false);
    expect(tor.gruende.some((g) => g.code === SPERRE.DOKUMENT && g.fehlt && g.text === UEBUNG)).toBe(true);
  });

  it("③ pour CHAQUE Mitarbeiter et CHAQUE fonction : porte du plan fermée ⇔ matrice « gesperrt für »", () => {
    expect(typeof ext10.angefragteSperren, "la matrice pose la question du plan").toBe("function");
    let geprueft = 0, gesperrt = 0;
    for (const m of DATENSATZ.mitarbeiter) {
      const docs = docsVon(m.id);
      const matrix = ext10.angefragteSperren(docs, vw.dokumentTypen, AM, sd);
      for (const { code } of FUNKTIONS_KATALOG) {
        const tor = darfEingeplantWerden(m, { datum: AM, funktion: code },
          { maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, stammdaten: sd });
        const planSperrt = tor.gruende.some((g) => g.code === SPERRE.DOKUMENT);
        expect(matrix.funktionen.includes(code), `${m.id} · ${code}`).toBe(planSperrt);
        geprueft++; if (planSperrt) gesperrt++;
      }
    }
    expect(geprueft).toBe(DATENSATZ.mitarbeiter.length * FUNKTIONS_KATALOG.length);
    expect(gesperrt, "le type d'exercice ferme 100 SI à tout le monde").toBeGreaterThanOrEqual(DATENSATZ.mitarbeiter.length);
  });

  it("④ la phrase nomme la fonction ET le type manquant", () => {
    const m = DATENSATZ.mitarbeiter[0];
    const text = ext10.angefragteSperrText(ext10.angefragteSperren(docsVon(m.id), vw.dokumentTypen, AM, sd));
    expect(text).toBe(`gesperrt für: SI (fehlend: ${UEBUNG})`);
    expect(ext10.angefragteSperrText({ funktionen: [], fehlend: [], andere: [] })).toBe("");
  });

  it("⑤ un papier périmé se dit avec sa date, pas comme « fehlend »", () => {
    const m = DATENSATZ.mitarbeiter[0];
    const typ = vw.dokumentTypen.find((t) => t.name === UEBUNG);
    const docs = [...docsVon(m.id), { id: "x", mitarbeiterId: m.id, typId: typ.id, ablaufAm: "2026-09-01",
      pruefung: { status: "geprueft" } }];
    const s = ext10.angefragteSperren(docs, vw.dokumentTypen, AM, sd);
    expect(s.funktionen).toEqual(["100"]);
    expect(s.fehlend).toEqual([]);
    expect(ext10.angefragteSperrText(s)).toBe(`gesperrt für: SI (${UEBUNG} (abgelaufen 01.09.2026))`);
  });

  it("⑥ l'écran lit cette règle-là, avec le réglage du plan — pas une seconde logique", () => {
    const src = fs.readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    const i = src.indexOf("function MaDokUebersicht(");
    const bloc = src.slice(i, src.indexOf("\nfunction ", i + 10));
    expect(bloc).toContain("angefragteSperrZeile(vw, m.id, now, einstellungen)");
    expect(src).toContain('import { angefragteSperrZeile } from "../angefragteSperren.js";');
    expect(bloc).toContain('data-testid="uebersicht-angefragt-gesperrt"');
    expect(src).toMatch(/<MaDokUebersicht [^>]*einstellungen=\{einstellungen\}/s);
  });

  it("⑦ la ligne de la matrice = la règle, pour chaque Mitarbeiter du monde", () => {
    for (const m of DATENSATZ.mitarbeiter)
      expect(ext10.angefragteSperrZeile(vw, m.id, AM, sd))
        .toBe(ext10.angefragteSperrText(ext10.angefragteSperren(docsVon(m.id), vw.dokumentTypen, AM, sd)));
  });
});
