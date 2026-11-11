// ROUGE VOULU : deux onglets sur la même Schicht — l'onglet A pose « ✓ Durchgeführt », l'onglet B (resté sur « ○ Noch nicht festgestellt ») pose « ✗ Nicht durchgeführt — Krank » et ÉCRASE A sans un mot : la Schicht passe de payée à non payée — à verdir par la correction dans src/modules/durchfuehrung/repository.js (setzen, l.242-262 : comparer l'état vu par l'écran à l'état relu)
//
// PARCOURS 051 (11.11.2026) · profil Lohnbuchhaltung. Mesuré (build local, monde de banc,
// deux onglets du même compte) : A « ✓ Durchgeführt » (Fabian, Mo) → state:durchfuehrung
// st=durchgefuehrt ; B, ouvert avant, montre toujours « Noch nicht festgestellt », choisit
// « Krank gemeldet », confirme « Nicht durchgeführt festhalten » : PATCH accepté, st devient
// nicht_durchgefuehrt, aucun avertissement. `setzen` relit bien le magasin (sGet) mais ne
// compare rien à ce que l'écran avait VU. Proposition : un champ `gesehen` (statut affiché
// au moment du clic, « offen » par défaut côté écran) ; s'il diffère de l'état relu,
// refuser avec « Inzwischen von <akteur> als „…“ festgestellt — bitte neu laden ».
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setActiveLang } from "../../i18n.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";

const BASIS = { tag: "09.11-15.11.26", name: "P051 Person", maId: "p051", schichtKey: "b0:t0:p1",
  akteur: "P-Rolle-Lohn", rolle: "lohn", baustelle: "BS-P051", datumLabel: "Mo 09.11.26", schichtDatum: "2026-11-09" };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setActiveLang("de"); });

describe("PARCOURS 051 · Durchführung, deux onglets — un constat ne s'écrase pas à l'aveugle", () => {
  it("B, qui a vu « offen », ne remplace pas en silence le « durchgefuehrt » posé par A", async () => {
    const a = await durchfuehrungRepository.setzen({ ...BASIS, status: "durchgefuehrt", grundId: "", notiz: "", gesehen: "offen" });
    expect(a && a.st).toBe("durchgefuehrt");
    let fehler = null; let b = null;
    try { b = await durchfuehrungRepository.setzen({ ...BASIS, status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", notiz: "", gesehen: "offen" }); }
    catch (e) { fehler = e; }
    expect(fehler, `écrasé sans avertissement : ${b && b.st}`).not.toBeNull();
    expect(String(fehler && fehler.message)).toMatch(/inzwischen|bereits|neu laden/i);
  });
});
