// ============================================================
//  NUIT 21.11.2026 (M8.material, n°154) — QM : LE MITARBEITER QUI SIGNALE UN ÉCART APPREND QUE LE
//  DOSSIER EST CLOS. Constat 10a4 (suite-D) : `schliessen` (nichtkonformitaeten.js) ne sonnait que le
//  bureau ; le signaleur ne recevait rien, et la fiche ne portait pas son maId (seulement son nom).
//
//  Sous la clé NEUVE `audit:nk_abschluss_ma` ("an" seul allume ; absente de la carte de prod 0951Z) :
//   · la saisie d'une « Meldung » garde le maId de la session (`erfasstMaId`) ;
//   · la clôture envoie au signaleur une cloche NEUTRE `nk-abschluss-ma:<NK>` (aucun détail du dossier :
//     ni titre, ni cause, ni mesure, ni nom), en TÂCHE DE FOND (règle du train n°1).
//  Clé éteinte : la fiche et les cloches d'hier, octet pour octet. Fiches anciennes (sans maId) : rien.
//  MONDE INVENTÉ, backend de démonstration ; aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { nichtkonformitaetenRepository as NK } from "../../lib/audit/nichtkonformitaeten.js";

const KLE = "audit:nk_abschluss_ma";
const T = (d) => `2026-10-${String(d).padStart(2, "0")}T08:00:00.000Z`;
const MA = { name: "Melder Erfunden", drole: "mitarbeiter", maId: "M-154" };
const QM = { name: "QM Test", drole: "qm" };
const EL = { name: "EL Test", drole: "einsatzleiter" };
const TL = { name: "TL Test", drole: "teamleiter" };
const ruhig = () => new Promise((r) => { setTimeout(r, 40); });
let sende;
const anMa = () => sende.mock.calls.map(([n]) => n).filter((n) => n && n.an === "ma:M-154");
const fiche = async (id) => ((await sGet("state:nichtkonformitaeten", null)) || []).find((x) => x.id === id) || null;

async function gemeldet(wer = MA, herkunft = "meldung") {
  setVerlaufAkteur(wer);
  const r = await NK.erfassen({ herkunft, titel: "Absperrung fehlte (erfunden)", beschreibung: "Loch offen",
    ziel: { art: "baustelle", id: "Baustelle A", bezeichnung: "Baustelle A" }, jetzt: T(1) });
  expect(r.refus).toBeUndefined();
  return r.nichtkonformitaet.id;
}
async function wirksam(id) {
  setVerlaufAkteur(QM);
  await NK.bewerten({ id, schwere: "mittel", wesentlich: false, jetzt: T(1) });
  await NK.sofortmassnahme({ id, text: "Abgesperrt", jetzt: T(1) });
  await NK.ursacheFesthalten({ id, warum: ["a", "b", "c", "d", "e"], jetzt: T(1) });
  setVerlaufAkteur(EL);
  const m1 = await NK.massnahmeHinzufuegen({ id, art: "korrektur", text: "Absperren", verantwortlich: "EL Test", frist: "2026-12-10", jetzt: T(2) });
  await NK.korrekturMelden({ id, massnahmeId: m1.massnahme.id, jetzt: T(3) });
  setVerlaufAkteur(QM);
  const w = await NK.wirksamkeitPruefen({ id, wirksam: true, nachweis: "Foto", jetzt: T(4) });
  expect(w.refus).toBeUndefined();
}
const schliessen = async (id) => { setVerlaufAkteur(TL); const r = await NK.schliessen({ id, text: "ok", jetzt: T(6) }); await ruhig(); return r; };

beforeEach(() => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
  sende = vi.spyOn(notificationsRepository, "sende");
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

describe("NUIT 21.11 · n°154 — la clôture prévient le Mitarbeiter qui a signalé", () => {
  it("clé AN : la Meldung garde le maId du signaleur ; la clôture lui envoie UNE cloche neutre nk-abschluss-ma:<NK>", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const id = await gemeldet();
    expect((await fiche(id)).erfasstMaId).toBe("M-154");
    await wirksam(id);
    expect(anMa(), "rien avant la clôture").toEqual([]);
    const r = await schliessen(id);
    expect(r.refus).toBeUndefined();
    const g = anMa();
    expect(g).toHaveLength(1);
    expect(g[0].id).toBe(`nk-abschluss-ma:${id}`);
    expect(g[0].prioritaet).toBe("normal");
    const wort = JSON.stringify(g[0]);
    for (const geheim of ["Absperrung", "Loch", "Abgesperrt", "Absperren", "Foto", "QM Test", "TL Test", "Baustelle A"])
      expect(wort, `neutre : « ${geheim} » ne sort pas`).not.toContain(geheim);
  });

  it("clé AN : la cloche part en TÂCHE DE FOND — porte muette, la clôture rend quand même", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const id = await gemeldet(); await wirksam(id);
    sende.mockImplementation((n) => (n && n.an === "ma:M-154" ? new Promise(() => {}) : Promise.resolve(n)));
    setVerlaufAkteur(TL);
    const r = await Promise.race([NK.schliessen({ id, text: "ok", jetzt: T(6) }), new Promise((ok) => setTimeout(() => ok("FIGÉ"), 1500))]);
    expect(r).not.toBe("FIGÉ");
    expect(r.refus).toBeUndefined();
    expect(anMa(), "la cloche est bien partie").toHaveLength(1);
  });

  it("clé AN : porte qui lève — la clôture est écrite, le refus est avalé", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const id = await gemeldet(); await wirksam(id);
    sende.mockImplementation((n) => (n && n.an === "ma:M-154" ? Promise.reject(new Error("42501")) : Promise.resolve(n)));
    const r = await schliessen(id);
    expect(r.refus).toBeUndefined();
    expect((await fiche(id)).abschluss).toBeTruthy();
    expect(anMa(), "la cloche a été tentée").toHaveLength(1);
  });

  it("clé AN : une saisie qui n'est pas une Meldung (Kontrolle du QM) ne garde aucun maId, rien ne sonne chez un Mitarbeiter", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const id = await gemeldet({ ...QM, maId: "M-154" }, "kontrolle");
    expect((await fiche(id)).erfasstMaId).toBeUndefined();
    await wirksam(id); await schliessen(id);
    expect(anMa()).toEqual([]);
  });

  it("clé AN : fiche ancienne (saisie clé éteinte, sans maId) → la clôture ne sonne personne de plus", async () => {
    const id = await gemeldet();
    _readFromFuerBank({ [KLE]: "an" });
    await wirksam(id); await schliessen(id);
    expect(anMa()).toEqual([]);
  });

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : pas de maId sur la fiche, aucune cloche au signaleur — l'app d'hier`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      const id = await gemeldet();
      expect("erfasstMaId" in (await fiche(id))).toBe(false);
      await wirksam(id); await schliessen(id);
      expect(anMa()).toEqual([]);
    });
});
