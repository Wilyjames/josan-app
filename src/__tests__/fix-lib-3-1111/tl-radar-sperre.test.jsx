// Repris de a/rev-lib-1111 (f57c0fb21, P016-F1) par a/fix-lib-3-1111, vert depuis le 11.11. Avant : ROUGE : le radar du Teamleiter (Koordination › ESKALATIONEN & RADAR, Lage) ne montre jamais « ⛔ Mitarbeiter nicht planbar » ni « 🛡 Pflicht nicht gedeckt vor dem Einsatz » — à verdir par la correction dans src/lib/entscheidungen.js (QM_ZIEL, l.232)
// ============================================================
//  PARCOURS 016 (11.11.2026) · Teamleiter · Dokumente, Pflichten, Sperre — F1.
//
//  JOUÉ DANS L'APP (build local, monde de banc PGlite, 1366×768 et 390×844,
//  monde inventé : un Pflicht-Dokument « Tauglichkeit (Bank) » échu le
//  01.11.2026 pour un Mitarbeiter planifié). La GF ouvre Koordination :
//  « ⛔ Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht
//  kontrolliert » ; sa Lage dit « Pflicht nicht gedeckt vor dem Einsatz ».
//  Le Teamleiter ouvre les MÊMES écrans : RIEN — ni le fait, ni même la ligne
//  « nicht gemessen ». Le Wochenplan, lui, montre « 3 × Tauglichkeit (Bank) ».
//
//  CAUSE. `ma_nicht_planbar` et `pflicht_vor_einsatz` visent la vue
//  `dokumente` ; leur `zielJeProfil` est `QM_ZIEL` = { qm: "plan" } seulement
//  (entscheidungen.js l.232, l.301, l.599). Le Teamleiter et l'Einsatzleiter
//  n'ont pas `dokumente` (roles.js l.269/279), donc `entscheidungenFuer`
//  (l.1313) retire ces deux faits rouges de leur file. Or TeamleiterBereich
//  CALCULE `maNichtPlanbar` (TeamleiterBereich.jsx l.117, l.1834) — calcul
//  jeté. La règle sœur `nachweis_laeuft_ab` a déjà la bonne table
//  (`VORSCHAU_ZIEL_JE_PROFIL`, l.198 : teamleiter/einsatzleiter → plan), et le
//  commentaire QM3 (l.226-229) dit que c'est « exactement le choix déjà fait
//  pour le Teamleiter et l'Einsatzleiter » — pour les deux rouges, il manque.
//
//  ⚠ BANC EXISTANT À RÉÉCRIRE AUSSI STRICT : src/lib/__tests__/d1-die-eine-
//  warteschlange-der-entscheidungen.test.js l.588 affirme « le Teamleiter n'a
//  pas `dokumente` dans la matrice » → ma_nicht_planbar absent. Le garde-fou
//  qui compte (l.587 : tout fait vise un écran ATTEINT) reste vrai avec `plan`.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { entscheidungenFuer } from "../../lib/entscheidungen.js";
import { ansichtenVon } from "../../lib/roles.js";
import { demoData } from "../../lib/demoData.js";
import { pflichtVorEinsatzFuerSchale } from "../../modules/datencenter/deckungLage.js";

// La file de la Koordination, sans le magasin des tâches (rien d'ouvert).
vi.mock("../../modules/koordination/hooks.js", async (orig) => {
  const o = await orig();
  const leer = new Proxy({ laedt: false, entscheidungen: [], todos: [], ziele: [], berichte: [] },
    { get: (t, k) => (k in t ? t[k] : (typeof k === "string" && /^[a-z]/.test(k) ? [] : undefined)) });
  return { ...o, useKoordination: () => leer };
});
const { default: TeamleiterBereich } = await import("../../modules/koordination/components/TeamleiterBereich.jsx");

const JETZT = "2026-11-02T06:00:00.000Z";   // lundi de la semaine démo 02.11-08.11.26
const TYP = { id: "typ-bank", name: "Tauglichkeit (Bank)", kategorie: "qualifikation", warnungTage: [30, 7], pflicht: true, voraussetzungFuerFunktionen: [] };
const DOK = (maId, ablaufAm, id) => ({ id, mitarbeiterId: maId, typId: TYP.id, ausgestelltAm: "2024-01-01", ablaufAm, deletedAt: null,
  pruefung: { status: "geprueft", am: "2026-01-02T08:00:00Z", wer: "bank" } });
//  HORLOGE TENUE DÈS LE CHARGEMENT (bancs datés, A.q-waechter) : le monde démo se calcule ici, à la collecte,
//  avant le beforeAll ; sans cela il suit l'horloge réelle et le banc rougit dès le 01.01.2027.
vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(JETZT));
const D = demoData();   // monde inventé (noms de démo)
const MA = D.stammdaten.mitarbeiter;
const VERWALTUNG = { dokumentTypen: [TYP], maFunktionen: {},
  maDokumente: MA.map((m, i) => DOK(m.id, i === 0 ? "2026-11-01" : "2028-01-01", "d" + i)) };   // le premier : échu

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(JETZT)); });
afterAll(() => { vi.useRealTimers(); });

describe("Parcours 016 · F1 — les deux faits rouges de la Sperre atteignent le Teamleiter", () => {
  for (const profil of ["teamleiter", "einsatzleiter"]) {
    it(`① ${profil} : « Mitarbeiter nicht planbar » mesuré arrive dans sa file, sur un écran qu'il atteint`, () => {
      const f = entscheidungenFuer(profil, { jetzt: JETZT, maNichtPlanbar: 1 }).find((e) => e.regel === "ma_nicht_planbar");
      expect(f, "le fait rouge disparaît sans un mot").toBeTruthy();
      expect(ansichtenVon(profil)).toContain(f.ziel);
    });
    it(`② ${profil} : « Pflicht nicht gedeckt vor dem Einsatz » arrive aussi`, () => {
      const quelle = pflichtVorEinsatzFuerSchale({ verwaltung: VERWALTUNG, stammdaten: D.stammdaten, weeks: D.weeks, jetzt: new Date(JETZT) });
      expect(Array.isArray(quelle) && quelle.length, "garde : la source mesure bien une lacune").toBeTruthy();
      const f = entscheidungenFuer(profil, { jetzt: JETZT, pflichtVorEinsatz: quelle }).filter((e) => e.regel === "pflicht_vor_einsatz");
      expect(f.length, "la lacune avant l'Einsatz n'atteint pas qui planifie").toBeGreaterThan(0);
      expect(f.every((e) => ansichtenVon(profil).includes(e.ziel))).toBe(true);
    });
  }

  it("③ l'écran Koordination du Teamleiter, rendu : le radar nomme « Mitarbeiter nicht planbar »", () => {
    const qc = new QueryClient();
    qc.setQueryData(["verwaltung", "uebersicht"], VERWALTUNG);
    const html = renderToStaticMarkup(React.createElement(QueryClientProvider, { client: qc },
      React.createElement(TeamleiterBereich, { view: "koord", mitarbeiter: MA, week: null, lnState: {}, einstellungen: D.stammdaten })));
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect(text, "le Teamleiter ne voit pas que quelqu'un est gesperrt").toContain("Mitarbeiter nicht planbar");
  });

  it("④ garde-fou (vert) : la GF garde ces faits sur `dokumente`", () => {
    const f = entscheidungenFuer("chefin", { jetzt: JETZT, maNichtPlanbar: 1 }).find((e) => e.regel === "ma_nicht_planbar");
    expect(f && f.ziel).toBe("dokumente");
  });
});
