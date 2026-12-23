// ============================================================
//  M3 c3ox (29.11.2026) · PROJEKTIERUNG — LE JOUR DE BERLIN, PAS LE JOUR UTC
//
//  ① dossier.js l.411 : la date par défaut de `blattOptionen` (cases Planer /
//     Planprüfer des pages « weitere » et indication des champs de signature).
//     Format « AAAA-MM-JJ » gardé : dossier.test.js l.173-177 le fige.
//  ② rechenweg.js l.180 : « eingegeben von … am JJ.MM.AAAA », format gardé.
//  ③ AustauschAbschnitt.jsx l.105 : la ligne « Herkunft » de l'aperçu d'import
//     (rendu réel, moteur miniHooks du dépôt), format « AAAA-MM-JJ » gardé.
//  Cas : hiver 00:30, été 01:30, bascule du 25.10, sans fuseau, jour seul, illisible.
//  Rouge sur 3cfd9a20df, vert sur la pointe, sous tout fuseau de machine.
//  Personnes et plan inventés.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { siplaModell } from "../siplaModell.js";
import { blattOptionen, dossierAnlegen } from "../dossier.js";
import { eingegebenText } from "../rechenweg.js";
import { dossierExport, exportText } from "../austausch.js";
import { schulfall } from "./siplaFixture.js";

const PLANER = { id: "u-1", name: "A. Planer" };
// [cas, instant, jour de Berlin attendu]
const FAELLE = [
  ["hiver, 00:30 à Berlin", "2026-11-28T23:30:00Z", "2026-11-29"],
  ["été, 01:30 à Berlin", "2026-07-14T23:30:00.000Z", "2026-07-15"],
  ["bascule du 25.10, 00:30 CEST", "2026-10-24T22:30:00Z", "2026-10-25"],
  ["bascule du 25.10, 00:30 CET le 26.10", "2026-10-25T23:30:00Z", "2026-10-26"],
  ["sans fuseau (lu en UTC)", "2026-11-28T23:30:00", "2026-11-29"],
];
const de = (iso) => iso.split("-").reverse().join(".");
const OHNE_LA = { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } };
const neu = () => dossierAnlegen({ id: "d-1", modell: siplaModell(schulfall({ tabellen: OHNE_LA })), datei: { name: "plan.pdf", sha256: "abc" }, akteur: PLANER, zeit: "2026-03-01T10:00:00.000Z" }).dossier;
const mitZeit = (zeit) => ({ ...neu(), angelegt: zeit, geaendert: zeit });

describe("① blattOptionen : la date par défaut de la case Planer", () => {
  for (const [fall, zeit, tag] of FAELLE) {
    it(`${fall} → ${tag}`, () => {
      expect(blattOptionen(mitZeit(zeit)).planer).toEqual({ firma: "", name: "A. Planer", datum: de(tag) });   // #14 : format allemand (défaut M3)
    });
  }
  it("jour seul : inchangé", () => {
    expect(blattOptionen(mitZeit("2026-11-20")).planer.datum).toBe("20.11.2026");   // #14 : le même jour, au format allemand
  });
  it("illisible : une case vide, pas un bout de texte", () => {
    expect(blattOptionen(mitZeit("kaputt")).planer.datum).toBe("");
  });
  it("une date passée par l'appelant (dossierPdf, DossierAblauf) passe devant, comme avant", () => {
    expect(blattOptionen(mitZeit("2026-11-28T23:30:00Z"), { datum: () => "29.11.2026" }).planer.datum).toBe("29.11.2026");
  });
});

describe("② eingegebenText : « eingegeben von … am JJ.MM.AAAA »", () => {
  const satz = (zeit) => eingegebenText({ von: { name: "A. Planer" }, zeit });
  for (const [fall, zeit, tag] of FAELLE) {
    it(`${fall} → am ${de(tag)}`, () => {
      expect(satz(zeit)).toBe(`eingegeben von A. Planer am ${de(tag)}`);
    });
  }
  it("jour seul : inchangé", () => {
    expect(satz("2026-11-20")).toBe("eingegeben von A. Planer am 20.11.2026");
  });
  it("illisible ou absent : « unbekannt »", () => {
    expect(satz("kaputt")).toBe("eingegeben von A. Planer am unbekannt");
    expect(satz(null)).toBe("eingegeben von A. Planer am unbekannt");
  });
});

describe("③ AustauschAbschnitt : la ligne « Herkunft » de l'aperçu d'import (rendu réel)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { AustauschAbschnitt } = await import("../components/AustauschAbschnitt.jsx");
  const { dossierAnlegen: anlegen } = await import("../dossier.js");
  const { siplaModell: modell } = await import("../siplaModell.js");
  beforeEach(() => zuruecksetzen());

  async function herkunft(erzeugt) {
    const d = anlegen({ id: "d-1", modell: modell(schulfall({ tabellen: OHNE_LA })), datei: { name: "plan.pdf", sha256: "abc" }, akteur: PLANER, zeit: "2026-03-01T10:00:00.000Z" }).dossier;
    const huelle = { ...dossierExport(d, { zeit: "2026-03-02T10:00:00.000Z" }), erzeugt };   // la somme couvre `inhalt`, pas l'enveloppe
    const e = <AustauschAbschnitt dossier={null} onImport={() => {}} akteur={{ id: "u-9", name: "B. Andere" }} vorhandeneIds={[]} />;
    let b = await rendern(e, R);
    const [feld] = finden(b, "type", "file");
    await feld.props.onChange({ target: { files: [{ name: "dossier.json", text: async () => exportText(huelle) }], value: "" } });
    b = await rendern(e, R, 2);
    const alle = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (n.type === "tr") alle.push(n); (n.kinder || []).forEach(geh); }; geh(b);
    const z = alle.find((n) => text(n).startsWith("Herkunft"));
    expect(z, "ligne Herkunft").toBeTruthy();
    return text(z).slice("Herkunft".length);
  }

  for (const [fall, zeit, tag] of FAELLE) {
    it(`${fall} → « entwurf · v1 · ${tag} »`, async () => {
      expect(await herkunft(zeit)).toBe(`Entwurf · Version 1 · ${tag.split("-").reverse().join(".")}`);
    });
  }
  it("jour seul : inchangé", async () => {
    expect(await herkunft("2026-11-20")).toBe("Entwurf · Version 1 · 20.11.2026");
  });
  it("illisible : la date se tait", async () => {
    expect(await herkunft("kaputt")).toBe("Entwurf · Version 1");
  });
});
