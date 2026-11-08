// ============================================================
//  K1-BAU-FOLGE · 01.11.2026 (FEHLER-2a-Übergabe #43 6550385670) —
//  « GEÖFFNET » TRÄGT DIE MA-ID, NICHT `person.id`.
//
//  BEFUND. Der einzige Gastgeber (`src/legacy/App.jsx`, `<MaDokument …
//  person={maUnterschreiber}>`) reicht `unterschriftPerson(maPerson, …)` =
//  `{ name, maId, drole }` herein — ein Objekt OHNE `id`. MaDokument nahm für
//  das Öffnen aber `person.id` als `maId` und als Schlüssel für einmalJeTab:
//  die Öffnung wurde darum immer mit `maId: null` vermerkt, die Server-Kennung
//  (Profil-mitarbeiter_id → E-Mail → roh → Name, `unterschriftKennung.js`)
//  kam nie an.
//
//  DIESE BANK. Die Person wird gebaut wie im Gastgeber (unterschriftPerson),
//  der Effekt des Öffnens wird beim Rendern gefahren, `geoeffnet` belauscht:
//  ① maId = die Server-Kennung (Profil-Id ≠ Namenstreffer) ;
//  ② ohne Profil: maId = Namenstreffer (heutiges Verhalten der Kennung) ;
//  ③ einmalJeTab-Schlüssel = maId (zweiter Render ruft nicht erneut) ;
//  ④ geliehene Ansicht (nurLesen) vermerkt nichts.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
// Nur der Effekt des Öffnens wird beim Rendern gefahren; alle anderen Effekte bleiben aus.
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useEffect: (fn) => { if (String(fn).includes("geoeffnet")) fn(); } };
});
const aufrufe = [];
vi.mock("../../lib/dokument/ablage.js", async (orig) => {
  const A = await orig();
  const ablage = Object.create(A.dokumentAblage);
  ablage.geoeffnet = async (id, o) => { aufrufe.push({ id, ...o }); return { wiederholung: false }; };
  return { ...A, dokumentAblage: ablage };
});

import { demoData } from "../../lib/demoData.js";
import { planAbleiten } from "../../lib/dokument/planFolger.js";
import { checklisteGrappen } from "../../lib/checkliste.js";
import { neuesDokument } from "../../lib/dokument/objekt.js";
import { unterschriftPerson } from "../../lib/dokument/unterschriftKennung.js";
import { _einmalJeTabVergessen } from "../../lib/dokument/einmalJeTab.js";
import MaDokument from "../../components/MaDokument.jsx";

const JETZT = "2026-11-01T00:00:00.000Z";
function welt() {
  const data = demoData();
  const dokumente = [];
  for (const g of checklisteGrappen({ weeks: data.weeks })) {
    for (const v of planAbleiten(data, g).ln) {
      dokumente.push(neuesDokument({ id: "dok-r3638-" + dokumente.length, ...v.entwurf, jetzt: JETZT, erstelltVon: "Disposition" }));
    }
  }
  const ma = data.stammdaten.mitarbeiter.filter((m) => m && m.id && m.name);
  return { data, dok: dokumente[0], namensTreffer: ma[0], profilAkte: ma[1] };
}
const W = welt();
const rendre = (props) => renderToStaticMarkup(createElement(
  QueryClientProvider, { client: new QueryClient() }, createElement(MaDokument, props)));
// Wie App.jsx: maPerson = { name, maId: Namenstreffer, drole } → unterschriftPerson(maPerson, { konto, mitarbeiter }).
const gastPerson = (konto) => unterschriftPerson(
  { name: W.namensTreffer.name, maId: W.namensTreffer.id, drole: "mitarbeiter" },
  { konto, mitarbeiter: W.data.stammdaten.mitarbeiter });

beforeEach(() => { aufrufe.length = 0; _einmalJeTabVergessen(); });

describe("r3638 · MaDokument « geöffnet » mit der MA-Id", () => {
  it("Vorbedingung: die Gastgeber-Person hat keine `id`, nur `maId`; Profil-Akte ≠ Namenstreffer", () => {
    const p = gastPerson({ mitarbeiter_id: W.profilAkte.id, email: "" });
    expect(W.dok).toBeTruthy();
    expect(p.id).toBeUndefined();
    expect(p.maId).toBe(W.profilAkte.id);
    expect(W.profilAkte.id).not.toBe(W.namensTreffer.id);
  });
  it("① maId = Server-Kennung aus dem Profil", () => {
    const p = gastPerson({ mitarbeiter_id: W.profilAkte.id, email: "" });
    rendre({ id: W.dok.id, dokumente: [W.dok], data: W.data, person: p });
    expect(aufrufe.length).toBe(1);
    expect(aufrufe[0].id).toBe(W.dok.id);
    expect(aufrufe[0].maId).toBe(W.profilAkte.id);
    expect(aufrufe[0].von).toBe(W.namensTreffer.name);
  });
  it("② ohne Profil: maId = Namenstreffer", () => {
    rendre({ id: W.dok.id, dokumente: [W.dok], data: W.data, person: gastPerson(null) });
    expect(aufrufe.map((a) => a.maId)).toEqual([W.namensTreffer.id]);
  });
  it("③ einmal je Tab und je MA-Id: zweiter Render ruft nicht erneut, andere MA-Id schon", () => {
    const p = gastPerson({ mitarbeiter_id: W.profilAkte.id, email: "" });
    rendre({ id: W.dok.id, dokumente: [W.dok], data: W.data, person: p });
    rendre({ id: W.dok.id, dokumente: [W.dok], data: W.data, person: { ...p } });
    rendre({ id: W.dok.id, dokumente: [W.dok], data: W.data, person: gastPerson(null) });
    expect(aufrufe.map((a) => a.maId)).toEqual([W.profilAkte.id, W.namensTreffer.id]);
  });
  it("④ geliehene Ansicht (nurLesen) vermerkt nichts", () => {
    rendre({ id: W.dok.id, dokumente: [W.dok], data: W.data, person: gastPerson(null), nurLesen: true });
    expect(aufrufe.length).toBe(0);
  });
});
