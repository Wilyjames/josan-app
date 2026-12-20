// BANC (vert sur la prod 145305cc56, la faute est corrigée) : la Koordination du Teamleiter range « Nachweis läuft vor einer geplanten Schicht ab » sous « Nicht gemessen » alors que son Cockpit affiche « Nachweis läuft in 2 Tagen ab » — à verdir par la correction dans src/modules/koordination/components/TeamleiterBereich.jsx (useKennzahlen l.101-158, welt l.1822-1839) et src/legacy/App.jsx l.6078
// ============================================================
//  PARCOURS 016 (11.11.2026) · Teamleiter · Dokumente, Pflichten, Sperre — F2.
//
//  JOUÉ DANS L'APP (build local, monde de banc, monde inventé : le Sehtest
//  d'un Mitarbeiter planifié expire dans 2 jours). Cockpit du Teamleiter :
//  « Nachweis läuft in 2 Tagen ab: Sehtest G25 — <Name> ». Koordination du
//  MÊME Teamleiter : « 📅 Nachweis läuft vor einer geplanten Schicht ab »
//  sous « NICHT GEMESSEN » ; sa Lage aussi. Deux écrans, deux réponses.
//
//  CAUSE. La règle `nachweis_laeuft_ab` est routée vers le Teamleiter
//  (VORSCHAU_ZIEL_JE_PROFIL, entscheidungen.js l.198-200), mais seul
//  GfCockpit produit sa source (GfCockpit.jsx l.278-282, l.345). Le monde de
//  TeamleiterBereich (l.1822-1839) ne la porte pas, ni `pflichtVorEinsatz` :
//  il tient pourtant `useVerwaltung()` (l.103) ; il lui manque les titres
//  (`qualis`) et les semaines — App.jsx (l.6076-6079) ne lui passe que `week`.
//
//  CE QUE LE BANC MESURE : l'écran rendu avec les données que l'hôte lui
//  passera (qualis + weeks, comme à GfCockpit l.6108) — la règle doit être
//  MESURÉE (hors du bloc « Nicht gemessen ») et nommer la pièce.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { demoData } from "../../lib/demoData.js";
import { ablaufVorschau, vorschauQuelle } from "../../lib/vorschauAblauf.js";

vi.mock("../../modules/koordination/hooks.js", async (orig) => {
  const o = await orig();
  const leer = new Proxy({ laedt: false, entscheidungen: [], todos: [], ziele: [], berichte: [] },
    { get: (t, k) => (k in t ? t[k] : (typeof k === "string" && /^[a-z]/.test(k) ? [] : undefined)) });
  return { ...o, useKoordination: () => leer };
});
const JETZT = "2026-11-02T06:00:00.000Z";   // lundi de la semaine démo 02.11-08.11.26 (monde inventé)
// Horloge figée AVANT tout calcul : demoData() bâtit ses semaines sur « aujourd'hui » (demoData.js l.43) ; appelée au niveau du
// module, elle tournait avant le beforeAll et lisait la vraie date (rouge le lundi à Berlin). Le gel du beforeAll reste.
vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(JETZT));
const { default: TeamleiterBereich } = await import("../../modules/koordination/components/TeamleiterBereich.jsx");

const D = demoData();
const MA = D.stammdaten.mitarbeiter;

const QUALIS = [];   // la liste des titres, lue (vide)
const TYP = { id: "typ-bank", name: "Sehtest (Bank)", kategorie: "qualifikation", warnungTage: [30, 7], pflicht: true, voraussetzungFuerFunktionen: [] };
// Le papier du premier Mitarbeiter (planifié sur la semaine démo) vaut jusqu'au 02.11 inclus : il ne couvre plus sa Schicht du 03.11.
const VERWALTUNG = { dokumentTypen: [TYP], maFunktionen: {}, maDokumente: MA.map((m, i) => ({ id: "d" + i, mitarbeiterId: m.id, typId: TYP.id,
  ausgestelltAm: "2024-01-01", ablaufAm: i === 0 ? "2026-11-02" : "2028-01-01", deletedAt: null, pruefung: { status: "geprueft", am: "2026-01-02T08:00:00Z", wer: "bank" } })) };

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(JETZT)); });
afterAll(() => { vi.useRealTimers(); });

const rendern = () => {
  const qc = new QueryClient();
  qc.setQueryData(["verwaltung", "uebersicht"], VERWALTUNG);
  const html = renderToStaticMarkup(React.createElement(QueryClientProvider, { client: qc },
    React.createElement(TeamleiterBereich, { view: "koord", mitarbeiter: MA, week: D.weeks[0], weeks: D.weeks, qualis: QUALIS, lnState: {}, einstellungen: D.stammdaten })));
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
};

describe("Parcours 016 · F2 — l'échéance que le Cockpit connaît est mesurée au radar du Teamleiter", () => {
  it("① garde (vert) : la même lecture que GfCockpit trouve bien un dossier", () => {
    const v = ablaufVorschau({ weeks: D.weeks, sd: D.stammdaten, maDokumente: VERWALTUNG.maDokumente, dokumentTypen: VERWALTUNG.dokumentTypen, qualis: QUALIS, jetzt: new Date(JETZT) });
    const q = vorschauQuelle(v);
    expect(Array.isArray(q) && q.length, "le monde de banc ne produit aucune échéance").toBeTruthy();
  });

  it("② le radar rendu ne range plus la règle sous « Nicht gemessen »", () => {
    const t = rendern();
    const stumm = (t.split("Nicht gemessen")[1] || "").split("BERICHTE")[0];
    expect(stumm, "le Teamleiter lit « nicht gemessen » là où son Cockpit dit « läuft in N Tagen ab »")
      .not.toContain("Nachweis läuft vor einer geplanten Schicht ab");
  });

  it("③ … et le fait mesuré est au radar, avec sa pièce", () => {
    const t = rendern();
    const radar = (t.split("ESKALATIONEN")[1] || "").split("Nicht gemessen")[0];
    expect(radar).toContain("Nachweis läuft vor einer geplanten Schicht ab");
    expect(radar).toContain(TYP.name);
  });
});
