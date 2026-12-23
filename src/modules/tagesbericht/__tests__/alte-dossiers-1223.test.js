// C2-BLOCKADEN (23.12.2026) — un dossier d'un Ablauf supprimé le 17.12. n'attend plus personne (hotfix:alt_weg_1217) ; un dossier d'aujourd'hui et le Monatsabschluss restent. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const W = vi.hoisted(() => ({ ketten: [] }));
vi.mock("../../../lib/ketten/repository.js", async (orig) => ({ ...(await orig()), kettenRepository: { liste: async () => W.ketten, holen: async (id) => W.ketten.find((k) => k.id === id) || null } }));
import ALT from "../../../lib/altWeg1217.gen.json";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ablaufGesten } from "../ablaufRepository.js";

const alt = ALT.alt.find((x) => !/lohn/.test(x));
const dossier = (modell) => ({ id: `funktion_folge:${modell}:a`, kette: "funktion_folge", schritte: [], kontext: { anlass: "a", folge: { modell: { id: modell, name: modell, version: 1 }, schritte: [] } } });
beforeEach(() => { W.ketten = [dossier(alt), dossier("d4_abschluss_monat_schliessen"), dossier("monatsabschluss_lohn")]; });
afterEach(() => schalterLeserSetzen(null));
const ids = async () => (await ablaufGesten.liste()).ketten.map((x) => x.kette.kontext.folge.modell.id);
describe("les dossiers des Abläufe supprimés", () => {
  it("clé AN : le supprimé ne se compte plus, les autres et la paie restent ; AUS : la liste d'hier", async () => {
    schalterLeserSetzen(() => ({ "hotfix:alt_weg_1217": "an" })); expect(await ids()).toEqual(["d4_abschluss_monat_schliessen", "monatsabschluss_lohn"]);
    schalterLeserSetzen(() => ({})); expect(await ids()).toEqual([alt, "d4_abschluss_monat_schliessen", "monatsabschluss_lohn"]);
  });
});
