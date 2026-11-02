// ============================================================
//  11.09.2026 · VT2609 — LA COLONNE DÉDIÉE DU LN-MANAGERS
//  (src/data/repositories/planung.js#planRechtFehler)
//
//  CE QUI ÉTAIT MESURÉ (staging, rz-lnb-rechnung, toast relevé pendant le
//  clic) : le LN-Manager (profil « lnb ») rattache une Rechnung à un Kasten
//  (ln/hooks.js#setRechnung → updateWeek → planungRepository.writeWeek) et la
//  frontière du 10.09 (VT10F-G1-003) répond « Keine Berechtigung: Rolle „lnb“
//  hat kein Schreibrecht „Einsatztabelle“ ». Le sidecar state:rechnungzuordnung
//  s'écrit, la Nr. du Kasten non : la ligne ZUGEORDNET vit le temps d'un
//  rechargement, la carte de la Baustelle ne porte jamais la Rechnung.
//  roles.js le disait pourtant (19.07) : « LN/RE → lnb, par une colonne dédiée ».
//
//  CE QUE LA PORTE FAIT MAINTENANT : un profil sans droit `plan` mais avec le
//  droit `ln` peut écrire la semaine SI, ET SEULEMENT SI, la différence avec
//  la semaine du magasin tient dans ses colonnes (rechnr du Kasten, cases RE
//  et LN des jours). Tout le reste reste refusé, mot pour mot comme avant.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { planungRepository, pfadeGeaendert } from "../data/repositories/planung.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { emptyBlock } from "../lib/woche.js";

const TAG = "2026-09-21";
const als = (drole) => setVerlaufAkteur(drole ? { name: "Test " + drole, drole } : null);

function semaine() {
  const b = emptyBlock();
  b.titles[0] = "VT2609-B05 Darmstadt";
  b.days[0].uhrzeit = "06:00-18:00"; b.days[0].kunde = "DB InfraGO"; b.days[0].anr = "A-VT2609-9005";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0].funktion = "100"; b.pers[0].perDay[0].gemeldet = "M01 Jonas Weber";
  return { tag: TAG, monday: new Date("2026-09-21T12:00:00.000Z"), blocks: [b] };
}

const REFUS = /Keine Berechtigung.*Einsatztabelle/;

describe("VT2609 · la colonne dédiée du LN-Managers dans le plan", () => {
  beforeEach(async () => {
    als("einsatzleiter");
    await planungRepository.writeWeek(TAG, semaine());
  });
  afterAll(() => als(null));

  it("pfadeGeaendert nomme les feuilles qui diffèrent, et rien d'autre", () => {
    const a = { x: 1, b: [{ r: "", d: [{ re: "" }] }] };
    const b = { x: 1, b: [{ r: "RE-1", d: [{ re: "X" }] }] };
    expect(pfadeGeaendert(a, b).sort()).toEqual(["b.0.d.0.re", "b.0.r"]);
    expect(pfadeGeaendert(a, a)).toEqual([]);
  });

  it("le LN-Manager pose la Nr. de Rechnung et la case RE : accepté, et relu", async () => {
    als("lnb");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].rechnr = "RE-VT2609-9005"; w.blocks[0].days[0].re = "X";
    await expect(planungRepository.writeWeek(TAG, w)).resolves.toBeUndefined();
    const relu = await planungRepository.readWeek(TAG);
    expect(relu.blocks[0].rechnr).toBe("RE-VT2609-9005");
    expect(relu.blocks[0].days[0].re).toBe("X");
  });

  it("le LN-Manager pose la case LN d'un jour : accepté", async () => {
    als("lnb");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].days[0].ln = "X";
    await expect(planungRepository.writeWeek(TAG, w)).resolves.toBeUndefined();
    expect((await planungRepository.readWeek(TAG)).blocks[0].days[0].ln).toBe("X");
  });

  it("le LN-Manager touche à une Schicht (un homme ajouté) : refusé, mot pour mot, et rien n'est écrit", async () => {
    als("lnb");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].pers[0].perDay[1].gemeldet = "M02 Emre Kaya"; w.blocks[0].pers[0].perDay[1].funktion = "100";
    await expect(planungRepository.writeWeek(TAG, w)).rejects.toThrow(REFUS);
    expect((await planungRepository.readWeek(TAG)).blocks[0].pers[0].perDay[1].gemeldet).toBe("");
  });

  it("la Nr. ET une heure changée dans la même écriture : refusé (la colonne ne couvre pas l'heure)", async () => {
    als("lnb");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].rechnr = "RE-VT2609-9005"; w.blocks[0].days[0].uhrzeit = "07:00-19:00";
    await expect(planungRepository.writeWeek(TAG, w)).rejects.toThrow(REFUS);
    expect((await planungRepository.readWeek(TAG)).blocks[0].rechnr).toBe("");
  });

  it("un profil sans droit `ln` (kraftstoff) pose une Nr. : refusé", async () => {
    als("kraftstoff");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].rechnr = "RE-VT2609-9005";
    await expect(planungRepository.writeWeek(TAG, w)).rejects.toThrow(REFUS);
  });

  it("le LN-Manager écrit une semaine que le magasin ne connaît pas : refusé (rien à comparer)", async () => {
    als("lnb");
    const w = semaine(); w.tag = "2026-09-28"; w.monday = new Date("2026-09-28T12:00:00.000Z");
    w.blocks[0].rechnr = "RE-VT2609-9005";
    await expect(planungRepository.writeWeek("2026-09-28", w)).rejects.toThrow(REFUS);
  });

  it("l'Einsatzleitung écrit toujours tout (la frontière du 10.09 est intacte)", async () => {
    als("einsatzleiter");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].days[0].uhrzeit = "07:00-19:00"; w.blocks[0].rechnr = "RE-VT2609-9005";
    await expect(planungRepository.writeWeek(TAG, w)).resolves.toBeUndefined();
    expect((await planungRepository.readWeek(TAG)).blocks[0].days[0].uhrzeit).toBe("07:00-19:00");
  });
});
