// l-revue-b (11.11.2026) · revue de src/lib/dokument/quittung.js + ablage.js (speichern).
//  « Quittieren » appliquait le geste à la COPIE DE L'ÉCRAN, puis `speichern`
//  remplaçait la fiche rangée par cette copie :
//   ① deux managers quittancent chacun un point depuis un écran d'avant : la
//     seconde quittance effaçait la première, sans collision ;
//   ② l'écran montre encore « Entwurf », la fiche est partie (« gesendet ») :
//     « Quittung zurücknehmen » la remettait « zu ergänzen » — une pièce partie
//     redevenait brouillon.
//  Le geste se fait maintenant sur la fiche RELUE ; son état décide.
//  + sœur de P020-F2 : une VERSION née sans geste (planFolger) n'est pas signée
//    de la personne connectée au Verlauf.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSeriell } from "../../lib/storage.js";
import { setVerlaufAkteur, EVENTLOG_KEY } from "../../lib/verlauf.js";
import { dokumentAblage } from "../../lib/dokument/ablage.js";
import { quittungSpeichern } from "../../lib/dokument/quittung.js";

const journal = async () => { await sSeriell(EVENTLOG_KEY, async () => null); await sSeriell(EVENTLOG_KEY, async () => null); return sGet(EVENTLOG_KEY, []); };
const PUNKTE = [{ feld: "a", label: "A", pflicht: true }, { feld: "b", label: "B", pflicht: true }];
const fiche = async (id) => (await dokumentAblage.liste()).find((d) => d.id === id);
const quittiert = (d) => (d.zuErgaenzen || []).filter((z) => z && z.quittung).map((z) => z.feld).sort();

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Tara Probe", drole: "administrator" });   // personne inventée
});

describe("quittance · le geste porte sur la fiche rangée, pas sur la copie de l'écran", () => {
  it("① deux quittances depuis le même écran d'avant : les deux restent", async () => {
    const r = await dokumentAblage.entwurfAnlegen({ vorlage: "lnw", baustelle: "q-k1", akte: "A-Q-1", felder: {}, zuErgaenzen: PUNKTE, von: "Tara Probe" });
    const alt = r.dokument;
    expect(alt.zustand).toBe("zu ergänzen");
    const q1 = await quittungSpeichern(dokumentAblage, alt, { feld: "a", label: "A", motiv: "liegt auf Papier vor", von: "Anna Probe" });
    expect(q1.refus).toBeFalsy();
    const q2 = await quittungSpeichern(dokumentAblage, alt, { feld: "b", label: "B", motiv: "liegt auf Papier vor", von: "Bert Probe" });
    expect(q2.refus).toBeFalsy();
    expect(quittiert(await fiche(alt.id))).toEqual(["a", "b"]);
  });
  it("② la fiche est partie entre-temps : « zurücknehmen » depuis le vieil écran est refusé, l'état reste", async () => {
    const r = await dokumentAblage.entwurfAnlegen({ vorlage: "lnw", baustelle: "q-k2", akte: "A-Q-2", felder: {}, zuErgaenzen: [PUNKTE[0]], von: "Tara Probe" });
    const q = await quittungSpeichern(dokumentAblage, r.dokument, { feld: "a", label: "A", motiv: "liegt auf Papier vor", von: "Anna Probe" });
    const vorVersand = q.dokument;
    const z = await dokumentAblage.zustand(vorVersand.id, "gesendet", { von: "Anna Probe" });
    expect(z.refus).toBeFalsy();
    const zurueck = await quittungSpeichern(dokumentAblage, vorVersand, { feld: "a", label: "A", grund: "Irrtum", von: "Bert Probe" }, { zurueck: true });
    expect(zurueck.refus).toBeTruthy();
    expect((await fiche(vorVersand.id)).zustand).toBe("gesendet");
  });
});

describe("sœur de P020-F2 · une version née sans geste n'est pas signée de la personne connectée", () => {
  const auftrag = { vorlage: "checkliste", baustelle: "p020-k9", akte: "A-P020-9", felder: { a: "1" }, von: "Wochenplan" };
  it("planFolger (ohneGeste) : « ausgangsdokument_version » porte la machine", async () => {
    await dokumentAblage.nachfuehren({ ...auftrag, ohneGeste: true, nurGeburt: true }, { gebuendelt: true });
    const r = await dokumentAblage.nachfuehren({ ...auftrag, felder: { a: "2" }, ohneGeste: true }, { gebuendelt: true });
    const z = (await journal()).filter((e) => e.aktion === "ausgangsdokument_version");
    expect(r.art, JSON.stringify(r).slice(0, 200)).toBe("neue_version");
    expect(z).toHaveLength(1);
    expect(String(z[0].akteur)).not.toMatch(/Tara Probe/);
    expect(z[0].akteur).toBe("Wochenplan (automatisch)");
  });
  it("témoin : une version par GESTE reste signée de l'homme", async () => {
    await dokumentAblage.nachfuehren(auftrag);
    await dokumentAblage.nachfuehren({ ...auftrag, felder: { a: "2" } });
    const z = (await journal()).filter((e) => e.aktion === "ausgangsdokument_version");
    if (z.length) expect(String(z[0].akteur)).toMatch(/Tara Probe/);
  });
});
