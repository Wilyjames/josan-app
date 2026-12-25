// ============================================================
//  LOT projekte-deckel (18.12.2026, fenêtre B, ordre COORD) — règle du Chef : tout automatique SAUF paie et projets.
//   ① aucun pas pj.* n'a un plafond > 2 : seul, sous la porte V9c (ich), sous la porte V9b (objekt), les deux ; avec ou sans fait (ctx)
//   ② la Freigabe vers l'Auftraggeber ne part jamais sans Ja : niveau stocké 5 → ordre « vorschlag » (2), aucune écriture métier
//   ③ les 7 pas qui exécutaient (4 × plafond 4, 3 × plafond 3) gardent leur exécuteur (bancs V6.reprise) mais plafonnés à 2
//  Portes mockées, données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const { R } = vi.hoisted(() => ({ R: { rufe: [] } }));
vi.mock("../../../modules/bautagebuch/repository.js", async (orig) => ({ ...(await orig()),
  bautagebuchRepository: { freigeben: async (...a) => { R.rufe.push(["btb.freigeben", ...a]); return {}; } } }));
import { gesteVon, gesteDeckel, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { wirkungKarteSetzen } from "../lauf.js";
import { ICH_SCHALTER } from "../ich.js";
import { OBJEKT_SCHALTER } from "../wirkung/objektTuer.js";
import { registrieren, PROJEKTE_GESTEN, PROJEKTE_DECKEL, PROJEKTE_DECKEL_GRUND, PROJEKTE_PAIE_DECKEL, PROJEKTE_PAIE_GRUND } from "../wirkung/projekte.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { PROJEKTE_REPRISE } from "../wirkung/projekteReprise.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { stufeHandeln } from "../ausfuehren.js";

const FAELLE = [[], [ICH_SCHALTER], [OBJEKT_SCHALTER], [ICH_SCHALTER, OBJEKT_SCHALTER]];
const CTX = [undefined, {}, { objekt: { dossier: { id: "d" } } }, { objekt: { dossier: { id: "d" }, stand: 3 } }, { objekt: { id: "n1" } }];
function laden(keys) { wirkungKarteSetzen((k) => keys.includes(k)); _bancGestenLeeren(); registrieren(); }
const pj = () => gestenAlle().filter((g) => g.id.startsWith("pj."));
const AUSFUEHRER = Object.entries(PROJEKTE_REPRISE).filter(([, r]) => typeof r.ausfuehren === "function").map(([id]) => id);

afterEach(() => { wirkungKarteSetzen(null); vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); });

describe("① aucun pas pj.* au-dessus de 2", () => {
  it("le plafond vaut 2 et sa raison est allemande", () => {
    expect(PROJEKTE_DECKEL).toBe(2);
    expect(PROJEKTE_DECKEL_GRUND).toMatch(/Menschenhand/);
  });
  it("30 gestes, chacun ≤ 2, sous chaque combinaison de portes et pour chaque fait", () => {
    for (const keys of FAELLE) {
      laden(keys);
      expect(pj().length, keys.join("+") || "ohne").toBe(35); // P3 lots 2 à 4 (23.12) : + trois lignes (Aushang, Nachweis, Behinderung) : + le brouillon de Nachtrag du LV-Alarm, + le Nachtrag qui dort · C2-ROUGES p14 (22.12.2026) : D1 réassemblé (488 gestes) — 29 → 30 (D1.projekte.planLvGlockeSenden, plafond 1)
      const zuHoch = pj().flatMap((g) => CTX.map((c) => [g.id, c === undefined ? "-" : JSON.stringify(c), gesteDeckel(g, c)])).filter(([, , d]) => d > PROJEKTE_DECKEL);
      expect(zuHoch, keys.join("+") || "ohne").toEqual([]);
    }
  });
  it("la liste exportée est déjà plafonnée (pupitre.gen.json la lit)", () => {
    expect(PROJEKTE_GESTEN.filter((g) => gesteDeckel(g) > PROJEKTE_DECKEL).map((g) => g.id)).toEqual([]);
  });
});

describe("② la Freigabe vers l'Auftraggeber ne part jamais sans Ja", () => {
  let porten;
  beforeEach(() => {
    R.rufe = [];
    porten = { anlegen: vi.fn(async (a) => ({ id: "a1", schluessel: a.p_schluessel, stufe: a.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe], neu: true })) };
    vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
  });
  for (const keys of FAELLE) {
    it(`niveau stocké 5 → brouillon (2), aucune écriture (${keys.join("+") || "ohne Türen"})`, async () => {
      laden(keys);
      for (const [geste, schritt] of [["pj.bautagebuch.freigabe.freigeben", "bautagebuch.freigeben"], ["pj.bautagebuch.freigabe.fuerAuftraggeber", "dokumentation.fuerAuftraggeber"]]) {
        const h = await stufeHandeln({ geste, ablauf: "D2.bautagebuch.freigabe", schritt, schluessel: `t:${geste}`, ctx: { id: "b1", schluessel: "foto:1" } },
          { ablauf: { "D2.bautagebuch.freigabe": 5 } }, porten);
        expect([geste, h.stufe, h.effekt]).toEqual([geste, 2, "vorschlag"]);
      }
      expect(porten.anlegen.mock.calls.map(([a]) => a.p_stufe)).toEqual([2, 2]);
      expect(R.rufe).toEqual([]);
    });
  }
  it("les 7 exécuteurs, brouillon vide : aucun ordre (P3, 23.12)", async () => {
    laden([ICH_SCHALTER, OBJEKT_SCHALTER]);
    expect(AUSFUEHRER).toHaveLength(7);
    for (const id of AUSFUEHRER) {
      const g = gesteVon(id);
      const h = await stufeHandeln({ geste: id, ablauf: g.ablauf, schritt: g.schritt, schluessel: `x:${id}`, ctx: {} }, { ablauf: { [g.ablauf]: 5 } }, porten);
      expect([id, h.stufe]).toEqual([id, 1]);   // signal seul
      expect(gesteDeckel(g)).toBe(ABLAUF_DOMAENE[g.ablauf] === "lohn" ? 1 : 2);
    }
    expect(porten.anlegen).not.toHaveBeenCalled();
    expect(R.rufe).toEqual([]);
  });
});

describe("③ les exécuteurs restent, plafonnés", () => {
  it("4 paires (plafond 4) et 3 sans retour (plafond 3) : exécuteur gardé, plafond 2 (1 pour la paie), raison du Chef", () => {
    laden([]);
    for (const id of AUSFUEHRER) {
      const g = gesteVon(id); const paie = ABLAUF_DOMAENE[g.ablauf] === "lohn";
      expect([id, typeof g.ausfuehren, g.deckel, g.deckelGrund]).toEqual([id, "function", paie ? 1 : 2, paie ? PROJEKTE_PAIE_GRUND : PROJEKTE_DECKEL_GRUND]);
    }
  });
  it("paie : tout pas pj.* d'un Ablauf de paie est un signal seul (Monat archivieren), sous chaque porte", () => {
    for (const keys of FAELLE) {
      laden(keys);
      const paie = pj().filter((g) => ABLAUF_DOMAENE[g.ablauf] === "lohn");
      expect(paie.map((g) => g.id)).toContain("pj.dokumentation.monatArchiv.monatArchivieren");
      expect(paie.flatMap((g) => CTX.map((c) => gesteDeckel(g, c))).every((d) => d <= PROJEKTE_PAIE_DECKEL)).toBe(true);
    }
  });
});

describe("④ ln : seul le Nachtrag est plafonné (décision COORD 23:16) — Nachtrag = Projekt", () => {
  it("« Nachtrag abrechnen » ≤ 3 (25.12., ordre du Chef : après un Ja) sous chaque porte, exécuteur gardé ; la facturation LN reste comme avant", async () => {
    const ln = await import("../wirkung/ln.js");
    for (const keys of FAELLE) {
      wirkungKarteSetzen((k) => keys.includes(k)); _bancGestenLeeren(); ln.registrieren();
      const g = gesteVon(ln.LN_NACHTRAG_ID);
      expect([keys.join("+"), typeof g.ausfuehren, g.deckelGrund]).toEqual([keys.join("+"), "function", ln.LN_NACHTRAG_GRUND]);
      expect(CTX.map((c) => gesteDeckel(g, c)).every((d) => d <= 3)).toBe(true);
      expect(gestenAlle().filter((x) => x.deckelGrund === ln.LN_NACHTRAG_GRUND).map((x) => x.id)).toEqual([ln.LN_NACHTRAG_ID]);
    }
    expect(gesteDeckel(gesteVon("ln.ln.rechnungBestaetigen.rechnungBestaetigenMitPlan"), {})).toBe(4);   // inchangé : facturation, ni paie ni projet
  });
});
