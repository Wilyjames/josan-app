// Repris par rev-zeitbefund 1111 (sans .rouge, VERT après correction) — constat d'origine : une Ist-Zeit dont le début égale la fin (« 07:00 – 07:00 ») est enregistrée sans un mot
// (« Gespeichert. »), l'écran affiche ensuite un écart de −8:00 pour une Schicht de 8 h — à verdir par la
// correction dans src/modules/zeitbefund/repository.js (`istSetzen`, après `const v = istUhrzeit(von), b = …`).
//
// PARCOURS 012 (Teamleiter · heures) — 11.11.2026. Mesuré au navigateur, monde de banc local, compte Teamleiter :
// Durchführung › 🕐 Zeiterfassung › ligne d'une Schicht 07:00–15:00 › Ist von 07:00, Ist bis 07:00 › Speichern
// → toast « Gespeichert. », la case porte 07:00–07:00, Abweichung « -8:00 ». Après rechargement : idem.
// `netMinutes` compte 0 minute pour von = bis (lib/lohn.js:1072) : ni un service de 24 h (interdit par l'ArbZG)
// ni une absence (qui se pose par la Präsenz « abwesend ») — une saisie fausse, que la porte doit refuser
// avec un motif, comme elle refuse déjà une heure illisible (`istUhrzeit`).
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { emptyBlock } from "../../lib/woche.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-09";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 1 };
const K = eKey(TAG, 0, 0, 1);
const SID = emptyBlock().days[0].sid;
const AKTEUR = "P-Teamleiter (erfunden)";

const schreiben = (von, bis) => zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG,
  person: { name: "Arvid Brachfeld (erfunden)" }, ort: ORT, von, bis, abgleich: "offen",
  planNetto: 450, akteur: AKTEUR, rolle: "teamleiter", kanal: "einsatzleiter" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ person: AKTEUR, drole: "teamleiter" }); setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("parcours 012 · ② une Ist-Zeit de durée nulle ne s'enregistre pas", () => {
  it("témoin : une Ist-Zeit normale du Teamleiter s'écrit (le droit existe, le banc mesure bien la porte)", async () => {
    await schreiben("07:00", "15:30");
    expect((await sGet("state:ist", {}))[K]).toMatchObject({ von: "07:00", bis: "15:30" });
  });
  it("« 07:00 – 07:00 » est refusée avec un motif, et rien n'est écrit", async () => {
    await expect(schreiben("07:00", "07:00")).rejects.toThrow(/Beginn|Ende|gleich/i);
    expect((await sGet("state:ist", {}))[K]).toBeUndefined();
  });
  it("une correction vers une durée nulle ne remplace pas l'Ist existante", async () => {
    await schreiben("07:00", "15:30");
    await expect(schreiben("15:30", "15:30")).rejects.toThrow(/Beginn|Ende|gleich/i);
    expect((await sGet("state:ist", {}))[K]).toMatchObject({ von: "07:00", bis: "15:30" });
  });
});
