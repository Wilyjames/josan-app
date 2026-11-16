// REV-FUHRPARK 11 (P069-09) — complément du banc du parcours : le formulaire
// du véhicule et l'écran ADAC ouverts sur la même fiche. Le contrat `vorher`
// tel que les deux écrans le transmettent (FuhrparkBereich.jsx). DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
const lies = async (id) => (await sGet(FUHRPARK_KEY, null)).fahrzeuge.find((x) => x.id === id);
// la forme exacte de `bearbeiten` (FahrzeugListe) puis de `tuSpeichern` (FahrzeugFormular)
const LEER = { kennzeichen: "", name: "", typ: "auto", verbrauch: "", tuevBis: "", status: "verfuegbar", notiz: "", adac: false, adacNummer: "", adacBis: "" };
const formular = (x) => ({ ...LEER, ...x, verbrauch: x.verbrauch == null ? "" : x.verbrauch, notiz: x.notiz || "", tuevBis: x.tuevBis || "" });

describe("REV-FUHRPARK 11 · ADAC dans un onglet, fiche dans l'autre", () => {
  it("l'ADAC posé dans l'onglet 1 survit au « Fahrzeug speichern » de l'onglet 2 ouvert avant", async () => {
    const v = await fuhrparkRepository.speichern({ kennzeichen: "XX-T 11", name: "Kombi", typ: "auto", verbrauch: 6, status: "verfuegbar", tuevBis: "2027-05-31" });
    const start = formular(v);                         // onglet 2 ouvre le formulaire
    const offen = { adac: false, adacNummer: "", adacBis: "" };   // onglet 1 ouvre l'ADAC
    await fuhrparkRepository.speichern({ ...v, id: v.id, adac: true, adacNummer: "A-11", adacBis: "2027-12-31", vorher: { ...v, ...offen } });
    await fuhrparkRepository.speichern({ ...start, verbrauch: 7.5, vorher: start });
    const f = await lies(v.id);
    expect(f).toMatchObject({ adac: true, adacNummer: "A-11", adacBis: "2027-12-31", verbrauch: 7.5, name: "Kombi", tuevBis: "2027-05-31" });
  });
  it("formulaire rouvert et validé tel quel → rien n'est écrit (pas de ligne de plus)", async () => {
    const v = await fuhrparkRepository.speichern({ kennzeichen: "XX-T 12", name: "Kombi", typ: "auto", verbrauch: 5.5, status: "verfuegbar" });
    const start = formular(v);
    const r = await fuhrparkRepository.speichern({ ...start, verbrauch: 5.5, name: "Kombi", tuevBis: null, notiz: null, vorher: start });
    expect(r).toEqual(await lies(v.id));
  });
  it("sans `vorher` (appel ancien) : tout le formulaire s'écrit, comme avant", async () => {
    const v = await fuhrparkRepository.speichern({ kennzeichen: "XX-T 13", name: "Alt", typ: "auto", status: "verfuegbar" });
    await fuhrparkRepository.speichern({ ...v, name: "Neu", status: "werkstatt" });
    expect(await lies(v.id)).toMatchObject({ name: "Neu", status: "werkstatt" });
  });
});
