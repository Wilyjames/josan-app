// ============================================================
//  NUIT 30.11 · LOT L3 · C18-PROJ étape 5 — LA DÉCISION D'UN NACHTRAG
//  REVIENT À CELUI QUI L'A SOUMIS (projekte:nachtrag_autor_glocke_1130).
//
//  LE DÉFAUT (base eab71a3d38, src/modules/projekte/repository.js:715-719) :
//  `nachtrag_entschieden` part au seul profil `dispo:projektmanager`. La
//  surcharge des Stammdaten de la production donne le domaine « nachtrag »
//  aussi au Teamleiter et à l'Einsatzleitung (lecture seule, 30.11 : la LISTE
//  des profils, aucun nom). Un Teamleiter qui soumet n'apprend pas le refus.
//  LE CORRECTIF : src/modules/projekte/nachtragAutor.js, lu par
//  `nachtragStatus` — AUS : rien ne change ; AN : le compte qui soumet est
//  retenu (identifiant de session), et la décision lui sonne (`konto:<id>`),
//  sauf s'il porte le profil projektmanager.
//  Monde démo (mémoire), session doublée. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const h = vi.hoisted(() => ({ uid: "00000000-0000-4000-8000-00000000a0a1" }));
vi.mock("../../supabase.js", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: h.uid ? { user: { id: h.uid } } : null } }) } } }));

const { MEM, setDemo } = await import("../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");
const { projekteRepository } = await import("../../modules/projekte/repository.js");
const { NACHTRAG_KEY } = await import("../../modules/projekte/logic.js");
const SCHALTER = "projekte:nachtrag_autor_glocke_1130";

// la surcharge de la production (profils seulement)
const PROD_RECHTE = { nachtrag: ["master", "chefin", "teamleiter", "projektmanager", "einsatzleiter"] };
const NT = { id: "nt-bank-1", nr: "NT-B-001", projektId: "pj-bank", betreff: "Mehrmenge Absperrung", betrag: 1200, status: "pruefung", verlauf: [], ts: "2026-11-29T10:00:00.000Z" };
let glocken = [];
const warte = () => new Promise((r) => setTimeout(r, 0));

async function lauf({ autor = "teamleiter" } = {}) {
  MEM[NACHTRAG_KEY] = [JSON.parse(JSON.stringify(NT))];
  setVerlaufAkteur({ name: "Bank Autor", rolle: autor, drole: autor, droles: [autor] });
  await projekteRepository.nachtragStatus(NT.id, "eingereicht", "Bank Autor");
  await warte();
  glocken = [];
  setVerlaufAkteur({ name: "Bank GF", rolle: "chefin", drole: "chefin", droles: ["chefin"] });
  await projekteRepository.nachtragStatus(NT.id, "abgelehnt", "Bank GF", "Kunde lehnt ab", { istGf: true });
  await warte();
  return (MEM[NACHTRAG_KEY] || [])[0];
}
const entschieden = () => glocken.filter((g) => g.typ === "nachtrag_entschieden").map((g) => g.an).sort();

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  glocken = []; h.uid = "00000000-0000-4000-8000-00000000a0a1";
  setSchreibRechteAktuell(PROD_RECHTE);
  vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(async (liste) => { glocken.push(...liste); return liste; });
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); setSchreibRechteAktuell(null); _readFromFuerBank(null); });

describe("C18 · AUS (défaut) : la décision d'hier", () => {
  it("refus soumis par un Teamleiter : seule la cloche du profil projektmanager ; aucun compte retenu", async () => {
    _readFromFuerBank({});
    const n = await lauf();
    expect(n.status).toBe("abgelehnt");
    expect(entschieden()).toEqual(["dispo:projektmanager"]);
    expect(n.eingereichtKonto).toBeUndefined();
  });
});

describe("C18 · AN : la décision revient à l'auteur", () => {
  it("refus soumis par un Teamleiter : profil projektmanager ET konto:<auteur>", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const n = await lauf();
    expect(n.eingereichtKonto).toBe(h.uid);
    expect(entschieden()).toEqual(["dispo:projektmanager", "konto:" + h.uid].sort());
  });
  it("soumis par l'Einsatzleitung : idem", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    await lauf({ autor: "einsatzleiter" });
    expect(entschieden()).toEqual(["dispo:projektmanager", "konto:" + h.uid].sort());
  });
  it("auteur projektmanager : pas de doublon (le profil l'atteint déjà)", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    await lauf({ autor: "projektmanager" });
    expect(entschieden()).toEqual(["dispo:projektmanager"]);
  });
  it("hors session (aucun compte) : rien de plus", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    h.uid = "";
    const n = await lauf();
    expect(n.eingereichtKonto).toBeUndefined();
    expect(entschieden()).toEqual(["dispo:projektmanager"]);
  });
  it("une valeur autre que « an » vaut AUS", async () => {
    _readFromFuerBank({ [SCHALTER]: "ein" });
    await lauf();
    expect(entschieden()).toEqual(["dispo:projektmanager"]);
  });
});
