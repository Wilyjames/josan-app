// ============================================================
//  B4 (M3 t39p/t40p, 29.11.2026) — « ersetzen » (sans Teilannahme) et « entfernen » du Tankbeleg stellvertretend
//  écrivent state:fuelreq par la PORTE kraftstoffStellvertretend.belegStellvertretendAnwenden du magasin (fin de repository.js,
//  même file que kraftstoffRepository, torWache « kraftstoff » comme le « hochladen »).
//   ① la porte n'est PAS plus stricte que le serveur : pour chacun des quinze profils Dispo (droits de rôle de PROD,
//      rollenrechte-produktion.json), qui peut appeler la porte serveur du protocole (kraftstoff.bearbeiten ou
//      sonder.vollzugriff) passe aussi la porte du client ; la liste mesurée est écrite ici ;
//   ② même geste qu'hier : l'état écrit est, champ pour champ, celui du calcul d'hier (recopié ici) — ersetzen, entfernen,
//      et les autres champs de state:fuelreq (y compris ceux que le geste ne regarde pas) restent tels quels ;
//   ③ par la façade : la même file sérialisée sur state:fuelreq ; un profil sans le domaine est refusé AVANT d'écrire ;
//      hors session (Mitarbeiter, banc) la garde se tait, comme pour belegEinreichen ;
//   ④ le geste n'écrit plus state:fuelreq lui-même, et ni le calcul ni la porte ne nomment la paie.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltAufbauen, als, DROLES } from "../../../__tests__/m2-s-droits/_welt.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { kraftstoffStellvertretend, FUELREQ_KEY } from "../repository.js";
import { stellvertretendAnwenden } from "../stellvertretendAnwenden.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
let db;
beforeAll(async () => { db = await weltAufbauen(); }, 900_000);
afterAll(async () => { await db?.close(); setVerlaufAkteur(null); });

const S0 = () => ({
  anfragen: [{ id: "an-a", maId: "ma-a", status: "beleg_erhalten", betragFreigegeben: 40 }, { id: "an-b", maId: "ma-b", status: "beleg_erhalten" }],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", maId: "ma-a", betrag: 40 }],
  belege: [{ id: "b-a", transaktionId: "tx-a", dateiId: "d-1", dateien: ["d-1", "d-0"], status: "eingereicht", belegBetrag: 40, ersetzteDateien: [{ dateiId: "d-x" }] },
    { id: "b-b", transaktionId: "tx-b", dateiId: "d-9", dateien: ["d-9"], status: "eingereicht" }],
  bewegungen: [{ id: "bw-1", maId: "ma-a", betrag: -2 }], konten: { "ma-a": { aufrechnungFreigeschaltet: true } }, chats: [{ id: "c-1" }],
  rueckzahlungen: [], belegverluste: [], unbekanntesFeld: { bleibt: true },
});
const MARKE = { protokollId: "p-1", am: "2026-11-29T10:00:00.000Z", rolle: "kraftstoff", eingang: "papier", begruendung: "Papierbeleg im Büro", akteur: "Banc" };
const PROT = { id: "p-1", am: "2026-11-29T10:00:00.000Z", grund: "Papierbeleg im Büro" };

/** Le calcul d'HIER, recopié tel quel de belegStellvertretend.js (faf8e36673, l.188-199), pour la comparaison ②. */
function gestern(S0x, { aktion, transaktionId, transaktion, dateiId, sha256, marke, prot, begruendung }) {
  const S = S0x || {};
  const belege = Array.isArray(S.belege) ? S.belege : [];
  const alt = belege.find((b) => b && b.transaktionId === transaktionId);
  if (!alt) throw new Error("Kein Tankbeleg zu dieser Transaktion");
  const altDateien = (alt.dateien && alt.dateien.length ? alt.dateien : [alt.dateiId]).filter(Boolean);
  const archiv = altDateien.map((d) => ({ dateiId: d, am: prot.am, grund: String(begruendung).trim(), protokollId: prot.id, aktion }));
  const neu = aktion === "ersetzen"
    ? { ...alt, dateiId, dateien: [dateiId], dateienSha256: [sha256], stellvertretend: marke, ersetzteDateien: [...(alt.ersetzteDateien || []), ...archiv] }
    : { ...alt, dateiId: null, dateien: [], status: "fehlt", stellvertretend: { ...marke, entfernt: true }, ersetzteDateien: [...(alt.ersetzteDateien || []), ...archiv] };
  return { ...S, belege: belege.map((b) => (b === alt ? neu : b)),
    anfragen: aktion === "entfernen" && Array.isArray(S.anfragen) ? S.anfragen.map((a) => (a && a.id === transaktion.anfrageId && a.status === "beleg_erhalten" ? { ...a, status: "ausgezahlt" } : a)) : S.anfragen };
}
const args = (aktion) => ({ aktion, transaktionId: "tx-a", anfrageId: "an-a", dateiId: aktion === "ersetzen" ? "ksv-neu" : null, sha256: aktion === "ersetzen" ? "a".repeat(64) : null, marke: MARKE, protokoll: PROT });
const altArgs = (aktion) => ({ aktion, transaktionId: "tx-a", transaktion: { id: "tx-a", anfrageId: "an-a" }, dateiId: aktion === "ersetzen" ? "ksv-neu" : null,
  sha256: aktion === "ersetzen" ? "a".repeat(64) : null, marke: MARKE, prot: { id: "p-1", am: PROT.am }, begruendung: "  Papierbeleg im Büro " });

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur(null); });

describe("① la porte du client n'est pas plus stricte que la porte serveur du protocole", () => {
  // MESURÉ le 29.11 sur les droits de rôle de PROD : les profils que la porte serveur laisse protokollieren.
  const SERVEUR = ["chefin", "kraftstoff", "master"];
  it("chaque profil admis par le serveur passe la porte du client ; la liste du serveur est celle mesurée", async () => {
    const serveur = [], client = [];
    for (const d of DROLES) {
      const s = await als(db, d, async () => (await db.query("select public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff') as ok")).rows[0].ok);
      if (s) serveur.push(d);
      for (const k of Object.keys(MEM)) delete MEM[k];
      MEM[FUELREQ_KEY] = S0();
      setVerlaufAkteur({ name: "Banc", drole: d });
      let ok = true;
      try { await kraftstoffStellvertretend.belegStellvertretendAnwenden(args("ersetzen")); }
      catch (e) { if (/Keine Berechtigung/.test(String(e.message))) ok = false; else throw e; }
      if (ok) client.push(d);
    }
    expect(serveur.sort()).toEqual(SERVEUR);
    for (const d of serveur) expect(client, `${d} : admis par le serveur, refusé par le client`).toContain(d);
    expect(client.sort(), "mesuré : la porte du client admet EXACTEMENT les mêmes profils — ni plus stricte, ni plus large").toEqual(SERVEUR);
    // la porte : même clé, même nombre d'essais, même garde « kraftstoff » que kraftstoffRepository (belegEinreichen n'a pas de « je »)
    expect(lies("src/modules/kraftstoff/repository.js")).toMatch(/export const kraftstoffStellvertretend = seriellesRepository\(FUELREQ_KEY, \{\n.*\n\}, \{ versuche: 2, wache: torWache\("kraftstoff"\) \}\);\n$/);
  }, 600_000);
});

describe("② même geste qu'hier, champ pour champ", () => {
  for (const aktion of ["ersetzen", "entfernen"]) {
    it(`${aktion} : l'état écrit = le calcul d'hier ; les autres champs restent`, async () => {
      expect(stellvertretendAnwenden(S0(), args(aktion))).toEqual(gestern(S0(), altArgs(aktion)));
      MEM[FUELREQ_KEY] = S0();
      await kraftstoffStellvertretend.belegStellvertretendAnwenden(args(aktion));
      const S = MEM[FUELREQ_KEY];
      expect(S).toMatchObject({ ...gestern(S0(), altArgs(aktion)) });
      for (const k of ["bewegungen", "konten", "chats", "transaktionen", "unbekanntesFeld"]) expect(S[k], k).toEqual(S0()[k]);
      expect(S.belege[1]).toEqual(S0().belege[1]);   // l'autre Beleg ne bouge pas
    });
  }
  it("sans Beleg pour la transaction : même refus qu'hier, rien d'écrit", async () => {
    MEM[FUELREQ_KEY] = S0();
    await expect(kraftstoffStellvertretend.belegStellvertretendAnwenden({ ...args("ersetzen"), transaktionId: "tx-zz" })).rejects.toThrow("Kein Tankbeleg zu dieser Transaktion");
    expect(MEM[FUELREQ_KEY]).toEqual(S0());
  });
});

describe("③ par la façade : file sérialisée, refus avant l'écriture, silence hors session", () => {
  it("un profil sans le domaine kraftstoff : refusé, state:fuelreq intact", async () => {
    const ohne = "fahrgemeinschaft";   // hors des trois profils de ① (ni le serveur ni le client ne l'admettent)
    MEM[FUELREQ_KEY] = S0();
    setVerlaufAkteur({ name: "Banc", drole: ohne });
    let fehler = null;
    try { await kraftstoffStellvertretend.belegStellvertretendAnwenden(args("entfernen")); } catch (e) { fehler = String(e.message); }
    expect(fehler).toMatch(/Keine Berechtigung/);
    expect(MEM[FUELREQ_KEY]).toEqual(S0());
  });
  it("hors session (aucun profil Dispo) : la garde se tait, comme pour belegEinreichen", async () => {
    MEM[FUELREQ_KEY] = S0();
    await kraftstoffStellvertretend.belegStellvertretendAnwenden(args("entfernen"));
    expect(MEM[FUELREQ_KEY].belege[0].status).toBe("fehlt");
  });
  it("deux gestes lancés ensemble ne se perdent pas (même file que les autres portes du magasin)", async () => {
    MEM[FUELREQ_KEY] = S0();
    await Promise.all([kraftstoffStellvertretend.belegStellvertretendAnwenden(args("ersetzen")),
      kraftstoffStellvertretend.belegStellvertretendAnwenden({ ...args("ersetzen"), transaktionId: "tx-b", dateiId: "ksv-b" })]);
    expect(MEM[FUELREQ_KEY].belege.map((b) => b.dateiId)).toEqual(["ksv-neu", "ksv-b"]);
  });
});

describe("④ le geste n'écrit plus le magasin ; la paie n'est pas nommée", () => {
  it("belegStellvertretend.js n'importe plus d'écriture KV ; le calcul et la porte ne nomment ni lohnabzuege ni lohn_abzuege", () => {
    const geste = lies("src/modules/kraftstoff/belegStellvertretend.js");
    expect(geste).not.toMatch(/\bsSet\b|\bsSeriell\b|lib\/storage\.js/);
    expect(geste).toMatch(/\.kraftstoffStellvertretend\.belegStellvertretendAnwenden\(/);
    const calcul = lies("src/modules/kraftstoff/stellvertretendAnwenden.js").replace(/\/\/.*$/gm, "");
    expect(calcul).not.toMatch(/lohn/i);
    expect(calcul).not.toMatch(/^\s*import\b/m);
    const porte = lies("src/modules/kraftstoff/repository.js").split("\n").find((l) => l.includes("async belegStellvertretendAnwenden("));
    expect(lies("src/modules/kraftstoff/repository.js").split("\n").filter((l) => l.includes("belegStellvertretendAnwenden")).length).toBe(1);
    expect(porte).toBeTruthy();
    expect(porte).not.toMatch(/lohn/i);
  });
});
