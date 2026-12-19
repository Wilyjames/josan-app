// ============================================================
//  C2-PATCHS-POSE-N (compte 2, I38, 19.12.2026) · F50 — garde client « compte du bureau » du dossier (zweiter.js + speicher.js).
//  Le scan C2-403 (docs/plan-1217/audit/F50-403-pose-n.md) : zwilling_entscheidung_zweiter_setzen, zwilling_entscheidungen_meine,
//  zwilling_entscheidung_zweite_lesen (et les 7 RPC de speicher.js, dont zwilling_entscheidung_vorpruefen, G7) répondent 42501 au Mitarbeiter et au compte sans profil.
//  Exigé : pour ces comptes AUCUN appel, état vide (lecture) ou refus sans appel (écriture) ; bureau : appels inchangés ;
//  pas d'acteur (hors app) : comme avant ; clé AUS : « aus », l'acteur n'est même pas lu.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { ZWEITER_SCHALTER, zweiterSetzen, meineDossiers, zweiteLesen } from "../zweiter.js";
import { dossierSpeichern, entscheiden, verwerfen, dossierLesen, letzterDossierFuer, messungErfassen, messungenLesen, MESSUNG_SCHALTER, vorpruefen, VORPRUEFUNG_SCHALTER } from "../speicher.js";

afterEach(() => akteurLeserSetzen(null));
const D = { id: "ent-00000000000000a1", erstellt_von: "00000000-0000-0000-0000-000000000003", optionen: [{ id: "o1", geste: "x" }] };
const Z = "00000000-0000-0000-0000-000000000004";
const AN = (k) => ["concept:v2_dossier_1218", ZWEITER_SCHALTER, MESSUNG_SCHALTER, VORPRUEFUNG_SCHALTER].includes(k);
const AUS = () => false;
const spion = (antwort) => { const f = async (name, args) => { f.rufe.push([name, args]); return antwort; }; f.rufe = []; return f; };
const MA = { name: "M", rolle: "mitarbeiter", drole: "mitarbeiter", droles: [] };
const OHNE_PROFIL = { name: "X", rolle: "dispo", drole: "", droles: [] };
const BUERO = { name: "B", rolle: "dispo", drole: "dispo", droles: ["dispo"] };

async function alleZehn(rpc, extra = {}) {
  const handeln = async () => { handeln.n = (handeln.n || 0) + 1; return { lief: true, effekt: "nichts" }; };
  const relesen = async () => { relesen.n = (relesen.n || 0) + 1; return { a: "1" }; };
  const o = { rpc, karte: AN, ...extra };
  return {
    handeln, relesen,
    r: [
      await zweiterSetzen(D, Z, o), await meineDossiers(o), await zweiteLesen([D.id], o),
      await dossierSpeichern({}, o), await entscheiden(D, "o1", { ...o, handeln, relesen }), await verwerfen(D, "", o),
      await dossierLesen(null, o), await letzterDossierFuer("v1", o), await messungErfassen(D, { population: "a", referenzzeit: "b", ergebnis: "c", quelle: "d" }, o),
      await messungenLesen([D.id], o), await vorpruefen(D, { ...o, relesen }),
    ],
  };
}

describe("C2 F50 · dossier : garde « compte du bureau » avant toute RPC", () => {
  for (const [name, akteur] of [["Mitarbeiter", MA], ["connecté sans profil", OHNE_PROFIL], ["Mitarbeiter (chaîne)", "mitarbeiter"]]) {
    it(`${name} (injecté) : aucun appel, état vide en lecture, refus sans appel en écriture`, async () => {
      const rpc = spion([]);
      const { r, handeln, relesen } = await alleZehn(rpc, { akteur });
      expect(rpc.rufe).toEqual([]); expect(handeln.n || 0).toBe(0); expect(relesen.n || 0).toBe(0);
      const [setzen, meine, zweite, speichern, entsch, verw, lesen, letzter, messen, messungen, vorp] = r;
      expect(vorp).toEqual({ lief: false, grund: "nicht_buero" });
      expect(setzen).toEqual({ lief: false, grund: "nicht_buero" });
      expect(meine).toEqual({ lief: true, dossiers: [], grund: "nicht_buero" });
      expect(zweite).toEqual({ lief: true, je: {}, grund: "nicht_buero" });
      for (const x of [speichern, entsch, verw, messen]) expect(x).toEqual({ lief: false, grund: "nicht_buero" });
      expect(lesen).toEqual({ lief: true, dossiers: [], grund: "nicht_buero" });
      expect(letzter).toEqual({ lief: true, dossier: null });
      expect(messungen).toEqual({ lief: true, je: {}, grund: "nicht_buero" });
    });
  }
  it("acteur courant de l'app (akteurKarte) Mitarbeiter : aucun appel aux 3 RPC de zweiter.js", async () => {
    akteurLeserSetzen(() => MA);
    const rpc = spion([]);
    await zweiterSetzen(D, Z, { rpc, karte: AN }); await meineDossiers({ rpc, karte: AN }); await zweiteLesen([D.id], { rpc, karte: AN });
    expect(rpc.rufe).toEqual([]);
  });
  it("compte du bureau : les appels partent comme avant", async () => {
    akteurLeserSetzen(() => BUERO);
    const rpc = spion([]);
    await zweiterSetzen(D, Z, { rpc, karte: AN }); await meineDossiers({ rpc, karte: AN }); await zweiteLesen([D.id], { rpc, karte: AN });
    expect(rpc.rufe.map((x) => x[0])).toEqual(["zwilling_entscheidung_zweiter_setzen", "zwilling_entscheidungen_meine", "zwilling_entscheidung_zweite_lesen"]);
    const rpc2 = spion([]);
    await alleZehn(rpc2, { akteur: { drole: "mitarbeiter", droles: ["mitarbeiter", "einsatzleiter"] } });
    expect(rpc2.rufe.length).toBeGreaterThan(0);   // un profil du bureau parmi les profils du compte suffit
  });
  it("pas d'acteur (hors app, banc) : comportement d'avant, le serveur juge", async () => {
    const rpc = spion([]);
    await zweiterSetzen(D, Z, { rpc, karte: AN }); await meineDossiers({ rpc, karte: AN }); await zweiteLesen([D.id], { rpc, karte: AN });
    expect(rpc.rufe.length).toBe(3);
  });
  it("clé AUS : « aus », aucun appel, l'acteur n'est pas lu", async () => {
    let gelesen = 0; akteurLeserSetzen(() => { gelesen += 1; return MA; });
    const rpc = spion([]);
    for (const x of [await zweiterSetzen(D, Z, { rpc, karte: AUS }), await meineDossiers({ rpc, karte: AUS }), await zweiteLesen([D.id], { rpc, karte: AUS }),
      await dossierLesen(null, { rpc, karte: AUS }), await messungenLesen([D.id], { rpc, karte: AUS })]) expect(x).toEqual({ lief: false, grund: "aus" });
    expect(rpc.rufe).toEqual([]); expect(gelesen).toBe(0);
  });
});
