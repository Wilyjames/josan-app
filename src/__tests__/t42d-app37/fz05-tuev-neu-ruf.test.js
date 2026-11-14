// ============================================================
//  T42 · P4 FZ-05 (C6, jamais écrit ; ORDRES-LOT-15, tuevNeu.js) —
//  LE NOUVEAU TÜV PORTE LA CLEF DE SON ENVOI.
//  `tuevNeuEintragen` appelait `ereignisSpeichern` SANS `clientRequestId` :
//  un double clic ou un rejeu de la file hors ligne écrivait DEUX Ereignisse
//  « TÜV » (deux lignes au Verlauf, deux fois le même fait). La porte
//  `ereignisSpeichern` sait déjà rendre l'Ereignis écrit sous une clef vue
//  (`gleicherRuf`) ; il manquait la clef.
//  Interrupteur client read_from["fuhrpark:tuev_neu_ruf"] = "an" ;
//  AUS (défaut, carte illisible) = l'appel d'aujourd'hui, champ pour champ.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
import * as TUEV from "../../modules/fuhrpark/tuevNeu.js";

const SCHALTER = "fuhrpark:tuev_neu_ruf";
const JETZT = new Date("2026-11-14T10:00:00Z");
const fpDouble = () => { const ereignisse = []; return { ereignisse,
  speichern: async (x) => x,
  // la porte réelle : une clef déjà vue rend l'Ereignis déjà écrit (repository.js, `gleicherRuf`)
  ereignisSpeichern: async (e) => {
    const vu = e.clientRequestId && ereignisse.find((x) => x.clientRequestId === e.clientRequestId);
    if (vu) return vu; ereignisse.push(e); return e;
  } }; };

beforeEach(() => { for (const k of Object.keys(karte)) delete karte[k]; });

describe("FZ-05 · le nouveau TÜV porte sa clef d'envoi", () => {
  it("la clé de l'interrupteur s'appelle fuhrpark:tuev_neu_ruf", () => {
    expect(TUEV.FZ05_TUEV_NEU_RUF_SCHALTER).toBe(SCHALTER);
  });
  it("AN : ereignisSpeichern reçoit une clientRequestId", async () => {
    karte[SCHALTER] = "an"; const fp = fpDouble();
    await TUEV.tuevNeuEintragen(fp, { id: "f1" }, "15.03.2027", () => {}, JETZT);
    expect(fp.ereignisse).toHaveLength(1);
    expect(typeof fp.ereignisse[0].clientRequestId).toBe("string");
    expect(fp.ereignisse[0].clientRequestId.length).toBeGreaterThan(0);
  });
  it("AN : le même TÜV envoyé deux fois (double clic, rejeu) = UN seul Ereignis", async () => {
    karte[SCHALTER] = "an"; const fp = fpDouble();
    await TUEV.tuevNeuEintragen(fp, { id: "f1" }, "15.03.2027", () => {}, JETZT);
    await TUEV.tuevNeuEintragen(fp, { id: "f1" }, "15.03.2027", () => {}, new Date("2026-11-14T10:00:07Z"));
    expect(fp.ereignisse).toHaveLength(1);
  });
  it("AN : deux véhicules ou deux dates différentes = deux Ereignisse (deux gestes délibérés)", async () => {
    karte[SCHALTER] = "an"; const fp = fpDouble();
    await TUEV.tuevNeuEintragen(fp, { id: "f1" }, "15.03.2027", () => {}, JETZT);
    await TUEV.tuevNeuEintragen(fp, { id: "f2" }, "15.03.2027", () => {}, JETZT);
    await TUEV.tuevNeuEintragen(fp, { id: "f1" }, "16.03.2027", () => {}, JETZT);
    expect(fp.ereignisse).toHaveLength(3);
  });
  it("AUS (défaut) : l'appel d'aujourd'hui, sans clientRequestId", async () => {
    const fp = fpDouble();
    await TUEV.tuevNeuEintragen(fp, { id: "f1" }, "15.03.2027", () => {}, JETZT);
    await TUEV.tuevNeuEintragen(fp, { id: "f1" }, "15.03.2027", () => {}, JETZT);
    expect(fp.ereignisse).toHaveLength(2);
    expect(Object.keys(fp.ereignisse[0]).sort()).toEqual(["beschreibung", "datum", "fahrzeugId", "typ"]);
  });
  it("« ein » n'allume pas (seul « an »)", async () => {
    karte[SCHALTER] = "ein"; const fp = fpDouble();
    await TUEV.tuevNeuEintragen(fp, { id: "f1" }, "15.03.2027", () => {}, JETZT);
    expect("clientRequestId" in fp.ereignisse[0]).toBe(false);
  });
});
