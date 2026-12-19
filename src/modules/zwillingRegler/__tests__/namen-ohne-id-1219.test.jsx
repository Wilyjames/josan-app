// ============================================================
//  fix:namen_ohne_id_1219 (AUDIT-NOMS V1, E1–E3) — un nom manquant devient « eine Person », jamais un id.
//  E1 NotationFakten (Leitstand q2), E2 Fahrgemeinschaft-Befund (Leitstand), E3 StammEditor (Tagesbericht).
//  Clé AN : 0 uuid, « eine Person ». Clé AUS (absente, « aus », « AN ») : la sortie d'hier, à l'octet.
//  Données inventées. UTC et Berlin.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";

// E3 : le StammEditor se rend hors DOM avec un tiroir à cases (comme stamm-editor.test.jsx)
const H = vi.hoisted(() => ({ slots: [], i: 0 }));
vi.mock("react", async (orig) => {
  const m = await orig();
  const useState = (init) => {
    const i = H.i++;
    if (!(i in H.slots)) H.slots[i] = typeof init === "function" ? init() : init;
    return [H.slots[i], (v) => { H.slots[i] = typeof v === "function" ? v(H.slots[i]) : v; }];
  };
  const useMemo = (fn) => fn();
  return { ...m, default: { ...m.default, useState, useMemo }, useState, useMemo };
});
const D = vi.hoisted(() => ({ hook: null }));
vi.mock("../../tagesbericht/hooks.js", () => ({ useStamm: () => D.hook }));
vi.mock("../../tagesbericht/repository.js", async (orig) => {
  const echt = await orig();
  return { tagesberichtRepository: { stammSchreiben: async () => ({}) }, rangOp: echt.rangOp, geteiltOp: echt.geteiltOp };
});

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { queryClient } from "../../../data/queryClient.js";
import { fahrgemeinschaftBefund } from "../verhalten/fahrgemeinschaftZwilling.js";
import NotationFakten from "../q2/NotationFakten.jsx";
import { StammEditor } from "../../tagesbericht/components/StammEditor.jsx";

const K = "fix:namen_ohne_id_1219";
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const KURZ = /0b0c1d2e|0b0c1d3f|0b0c1d4a/;   // aussi les 8 premiers caractères (E3 : « Konto 0b0c1d2e »)
const P1 = "0b0c1d2e-0000-4000-8000-000000000001";
const P2 = "0b0c1d3f-0000-4000-8000-000000000002";
const P3 = "0b0c1d4a-0000-4000-8000-000000000003";
const karte = (k) => { schalterLeserSetzen(k ? () => k : null); _readFromFuerBank(k || {}); };
afterEach(() => karte(null));

const AUS_KARTEN = [null, { [K]: "aus" }, { [K]: "AN" }];
/** Ce qu'un humain lit : le texte hors balises (HTML), ou tous les champs sauf la clé React `key` (Befund). */
const sichtbar = (s) => (s.startsWith("<") ? s.replace(/<[^>]*>/g, " ") : JSON.stringify(JSON.parse(s), (k, v) => (k === "key" ? undefined : v)));
function pruefe(rendre, { an: anErwartet }) {
  karte(null); const gestern = rendre();
  expect(sichtbar(gestern)).toMatch(UUID.test(sichtbar(gestern)) ? UUID : KURZ);   // le défaut d'hier est bien là, lisible
  for (const k of AUS_KARTEN) { karte(k); expect(rendre()).toBe(gestern); }
  karte({ [K]: "an" }); const an = rendre();
  expect(sichtbar(an)).not.toMatch(UUID); expect(sichtbar(an)).not.toMatch(KURZ);
  for (const w of anErwartet) expect(an).toContain(w);
  return { gestern, an };
}

describe("E2 Fahrgemeinschaft (Leitstand) : Fahrer, Mitfahrer et Absage sans nom", () => {
  const heute = "2026-12-19";
  const lauf = () => JSON.stringify(fahrgemeinschaftBefund({
    heute, weeks: [],
    fahrgemeinschaften: [{ id: "fg1", datum: "2026-12-21", baustelle: "Baustelle Nord", status: "Bestätigt",
      fahrer: { maId: P1 }, mitfahrer: [{ maId: P2 }, { maId: "m-4", name: "Erika Beispiel" }], absagen: { [P3]: {} } }],
    vorschlaege: [{ datum: "2026-12-22", baustelle: "Baustelle Süd", fahrer: { maId: P2 }, mitfahrer: [{}], kmErsparnis: 40, kmReferenz: 100, kmFahrgemeinschaft: 60 }],
  }));
  it("AN : 0 uuid, « eine Person », les vrais noms restent ; AUS : à l'octet", () => {
    const { an } = pruefe(lauf, { an: ["eine Person", "Erika Beispiel", "Fahrer eine Person"] });
    expect(an).toContain("eine Person kann nicht mitfahren");
  });
});

describe("E1 NotationFakten (Leitstand q2) : Stammdaten pas encore lus (liste vide) — l'id sortait tel quel", () => {
  const TYPEN = [{ id: "t-stapler", name: "Staplerschein", kategorie: "qualifikation" }];
  const DOKS = [{ id: "d1", mitarbeiterId: P1, typId: "t-stapler", ablaufAm: "2026-11-30" }];
  const NO = { laedt: false, bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: [], regeln: null, regelnEigen: false, refresh: () => {} };
  const rendre = () => { H.slots = []; H.i = 0; return renderToStaticMarkup(<QueryClientProvider client={queryClient}>
    <NotationFakten notation={NO} mitarbeiter={[]} darf={false} fakten={{ verwaltung: { maDokumente: DOKS, dokumentTypen: TYPEN }, anfragen: [] }} />
  </QueryClientProvider>); };
  it("AN : « eine Person » à la place de l'uuid ; AUS : à l'octet", () => {
    const { gestern } = pruefe(rendre, { an: ["eine Person", "Staplerschein"] });
    expect(gestern).toContain(P1);
  });
});

describe("E3 StammEditor (Tagesbericht) : un compte sans nom ni e-mail", () => {
  const STAMM = {
    einstellungen: { standardzeit: { von: "09:00", bis: "17:30" } },
    funktionen: [{ id: "tank", name: "Tank", position: 0, archiviert: false }],
    themen: [], personen: [], signale: [],
    zuordnungen: [{ id: "z1", profil_id: P1, funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false }],
  };
  const rendre = () => { D.hook = { stamm: STAMM, laedt: false, fehler: null, refresh: () => {} }; H.slots = []; H.i = 0;
    return renderToStaticMarkup(StammEditor({ konten: [{ profil_id: "p-9", name: "Erika Beispiel", email: "e@demo.invalid" }], fokus: { profil_id: P1 } })); };
  it("AN : « eine Person » au lieu de « Konto 0b0c1d2e » ; AUS : à l'octet", () => {
    const { gestern } = pruefe(rendre, { an: ["eine Person"] });
    expect(gestern).toContain("Konto 0b0c1d2e");
  });
});
