// Max remplacé par Erika dans la case : l'écran montre une case vide, mais la porte répondait « schon » sans rien écrire
// (Erika restait à ses heures du plan) ou refusait « inzwischen geändert » pour toujours.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { weltNeu, weltZu, kasten, woche, planSetzen, ort, lohnMinuten, schirm, MO } from "./_welt1224.js";
import { sGet } from "../../../lib/storage.js";
import { zeitbefundRepository as rep } from "../repository.js";

const MAX = { name: "Max Erfunden", maId: "ma-max" }, ERI = { name: "Erika Erfunden", maId: "ma-eri" }, K = "07.12-13.12.26_0_0_0";
const wMax = () => woche(kasten([MAX])), wEri = () => woche(kasten([ERI]));
const basis = { sid: "sid-x", tag: MO, ort: ort(), akteur: "Lohn Person", rolle: "lohn", kanal: "lohn" };
const ist = (person, bis, mehr = {}) => rep.istSetzen({ ...basis, person: { name: person.name }, von: "06:00", bis, abgleich: "ok", planNetto: 450, ...mehr });
const LEER = { von: "", bis: "", pause: null };
beforeEach(() => weltNeu()); afterEach(weltZu);

describe("défaut 3 : la même heure pour une autre personne s'écrit", () => {
  it("Erika est payée à ses heures, sous sa fiche, sans rien hériter", async () => {
    await planSetzen(wMax()); await ist(MAX, "16:00"); expect((await lohnMinuten(wMax()))[0][2]).toBe(540);
    await planSetzen(wEri()); const r = await ist(ERI, "16:00");
    expect(r.schon).toBeUndefined(); expect((await sGet("state:ist"))[K].maId).toBe("ma-eri"); expect((await lohnMinuten(wEri()))[0][2]).toBe(540);
  });
  it("la même personne : le second clic reste « schon »", async () => {
    await planSetzen(wMax()); await ist(MAX, "16:00"); const alt = JSON.stringify(await sGet("state:ist"));
    expect((await ist(MAX, "16:00")).schon).toBe(true); expect(JSON.stringify(await sGet("state:ist"))).toBe(alt);
  });
});

describe("défaut 4 : la case réattribuée se remplit depuis l'écran", () => {
  const vorbei = async () => { await planSetzen(wMax()); await ist(MAX, "16:00", { rolle: "einsatzleiter", abgleich: "offen" });
    await rep.qualifizieren({ ...basis, person: MAX, status: "abwesend", grund: "krank" }); await planSetzen(wEri()); };
  it("Ist attendue vide : acceptée ; rien de l'ancienne personne ne reste dans la case", async () => {
    await planSetzen(wMax()); await ist(MAX, "16:00", { akteur: MAX.name, rolle: "mitarbeiter", kanal: "sakra", abgleich: "offen" });
    expect((await sGet("state:ist"))[K].meldung).toBeTruthy(); await planSetzen(wEri());
    await ist(ERI, "15:30", { erwartet: LEER }); const c = (await sGet("state:ist"))[K];
    expect([c.maId, c.bis, c.meldung]).toEqual(["ma-eri", "15:30", undefined]);
  });
  it("Präsenz : le même mot s'écrit, un autre n'est plus refusé, le motif de Max ne passe pas à Erika", async () => {
    await vorbei(); await rep.qualifizieren({ ...basis, person: ERI, status: "abwesend", grund: "krank", erwartet: "offen" });
    expect((await schirm(wEri()))[0].praesenz.status).toBe("abwesend");
    await vorbei(); await rep.qualifizieren({ ...basis, person: ERI, status: "anwesend", erwartet: "offen" });
    expect((await schirm(wEri()))[0].praesenz.status).toBe("anwesend");
    await vorbei(); await rep.melden({ sid: "sid-x", tag: MO, person: ERI, ort: ort(), status: "abwesend", melder: "Sakra Person", rolle: "einsatzleiter", melderTeam: "t", schichtTeam: "t", heute: MO });
    expect((await sGet("state:anwesen"))[K]).toMatchObject({ st: "abwesend", name: ERI.name }); expect((await sGet("state:anwesen"))[K].grund).toBeUndefined();
  });
  it("« Planzeiten übernehmen » remplit la case, mais jamais celle qui porte déjà les heures de la personne", async () => {
    const plan = (person) => rep.kastenNachPlan({ bestaetigt: true, rolle: "einsatzleiter", akteur: "Einsatz Person",
      eintraege: [{ sid: "sid-x", tag: MO, person: { name: person.name }, ort: ort(), von: "07:00", bis: "15:00", planNetto: 450, abgleich: "ok" }] });
    await planSetzen(wMax()); await ist(MAX, "16:00"); expect((await plan(MAX)).anzahl).toBe(0);
    await planSetzen(wEri()); expect((await plan(ERI)).anzahl).toBe(1); expect((await sGet("state:ist"))[K]).toMatchObject({ von: "07:00", bis: "15:00", maId: "ma-eri" });
    expect((await plan(ERI)).anzahl).toBe(0);
  });
  it("remettre à « offen » n'efface pas le fait de l'ancienne personne", async () => {
    await vorbei(); const alt = await sGet("state:anwesen");
    await rep.qualifizieren({ ...basis, person: ERI, status: "offen" }); await ist(ERI, "", { von: "" });
    expect(await sGet("state:anwesen")).toEqual(alt); expect((await sGet("state:ist"))[K].maId).toBe("ma-max");
  });
  it("une vraie modification entre-temps pour la MÊME personne reste refusée", async () => {
    await planSetzen(wEri()); await ist(ERI, "16:00"); await expect(ist(ERI, "15:00", { erwartet: LEER })).rejects.toThrow(/inzwischen/);
  });
});
