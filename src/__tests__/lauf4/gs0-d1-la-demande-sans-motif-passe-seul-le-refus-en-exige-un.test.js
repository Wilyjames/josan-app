// ============================================================
//  LAUF 4 · GS-0 · D1 — LA 12e CELLULE : `kraftstoffRepository.einreichen#MISSING REASON`.
//
//  LE REGISTRE (src/diagnose/gate-sweep.json) la porte FAIL au rejeu du 26.11 :
//  « sans « grund » (vide), l'écriture passe ». C'est VOULU.
//  DÉCISION D'A (12.11.2026 06:55Z, bus …5ek8 ⑤) : on ne change PAS l'app. Une
//  DEMANDE neuve sans motif reste ACCEPTÉE, comme aujourd'hui ; seul un REFUS
//  exige un motif. (repository.js : « Une demande sans `motiv` (ancienne,
//  rejeu) passe comme avant » ; `ablehnen` : « Ablehnungsgrund ist Pflicht ».)
//
//  CE BANC TIENT LE VERDICT, dans les deux sens :
//   ① une demande neuve, sans `motiv` ni `grund`, est ENREGISTRÉE (statut eingereicht) ;
//   ② son REFUS sans motif est REFUSÉ, avec le mot de la porte ; avec un motif, il passe
//      et le motif est rangé ;
//   ③ un `motiv` hors de la liste fermée reste refusé (la porte n'est pas devenue muette).
//  Aucune ligne de produit ne change. DONNÉES INVENTÉES (personas de démo).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { kraftstoffRepository, FUELREQ_KEY } = await import("../../modules/kraftstoff/repository.js");

const MA = "VT2609 Mitarbeiter (Demo)";
const neu = (o = {}) => ({ maId: "m-demo-12", name: MA, maName: MA, besonderheit: true,
  schichtId: null, schichtInfo: null, startAdresse: "A", zielAdresse: "B", ...o });
const fehler = async (f) => { try { await f(); return null; } catch (e) { return e.message; } };
const anfragen = async () => ((await S.sGet(FUELREQ_KEY, {})) || {}).anfragen || [];

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: MA, drole: "mitarbeiter" });
});

describe("GS-0 · D1 · 12e cellule : la demande sans motif passe, seul le refus en exige un (décision A 06:55Z)", () => {
  it("① demande neuve sans motiv ni grund : enregistrée", async () => {
    expect(await fehler(() => kraftstoffRepository.einreichen(neu()))).toBe(null);
    const l = await anfragen();
    expect(l.length).toBe(1);
    expect(l[0].status).toBe("eingereicht");
    expect(l[0].motiv == null || l[0].motiv === "").toBe(true);
  });
  it("② le REFUS sans motif est refusé ; avec un motif, il passe et le motif est rangé", async () => {
    await kraftstoffRepository.einreichen(neu());
    const [a] = await anfragen();
    const ohne = await fehler(() => kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "  ", bearbeiter: "VT2609 Dispo (Demo)" }));
    expect(ohne).toBe("Ablehnungsgrund ist Pflicht");
    expect((await anfragen())[0].status).toBe("eingereicht");
    expect(await fehler(() => kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Strecke unklar", bearbeiter: "VT2609 Dispo (Demo)" }))).toBe(null);
    const [b] = await anfragen();
    expect(b.status).not.toBe("eingereicht");
    expect(JSON.stringify(b)).toContain("Strecke unklar");
  });
  it("③ un motiv hors de la liste fermée reste refusé", async () => {
    expect(await fehler(() => kraftstoffRepository.einreichen(neu({ motiv: "inconnu-de-la-liste" })))).toBeTruthy();
    expect((await anfragen()).length).toBe(0);
  });
});
