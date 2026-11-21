// ============================================================
//  11.09.2026 · VT2609 — LE REFUS D'UN PASSAGER PRÉVIENT L'ÉQUIPAGE
//  (fahrgemeinschaft/repository.js#mitfahrtAbsagen, App.jsx « ✗ Kann nicht mitfahren »)
//
//  CE QUI ÉTAIT MESURÉ (staging, rz-fg-glocke, profil m14, BEFUNDE classe B) :
//  après le refus de M15, la cloche du conducteur M14 portait sa propre
//  confirmation et rien sur le refus. Le refus passait par
//  `fgProblemRepository.melden` (la planification) et `statusSetzen(Problem)`
//  (le statut) ; personne ne parlait au conducteur, qui attendait au Treffpunkt.
//
//  CE QUE LA PORTE FAIT MAINTENANT : la Fahrgemeinschaft passe « Problem »,
//  l'engagement de l'homme est levé, le refus est journalisé avec son motif,
//  et l'équipage (conducteur, autres passagers, planification) reçoit une
//  notification qui nomme l'homme et son motif. Motif Pflicht.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fahrgemeinschaftenRepository, FAHRGN_KEY, _fgGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const HEUTE = new Date().toISOString().slice(0, 10);
const fuerMa = (id) => notificationsRepository.list({ art: "ma", id });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "M15 Burak Şahin", drole: "mitarbeiter" });
  await sSet(FAHRGN_KEY, { fahrgemeinschaften: [{
    id: "fg-b06", datum: HEUTE, baustelle: "VT2609-B06 Nürnberg", status: "Bestätigt",
    fahrer: { maId: "m14", name: "M14 Stefan Huber" },
    mitfahrer: [{ maId: "m07", name: "M07 Kamil Nowak" }, { maId: "m15", name: "M15 Burak Şahin" }],
    treffpunkt: "Sammelplatz VT2609 Nürnberg", abfahrtZeit: "05:42", kennzeichen: "N-VT 2606",
    empfangen: { m15: new Date().toISOString() } }] });
});

const fg = async () => (await fahrgemeinschaftenRepository.liste()).find((x) => x.id === "fg-b06");

describe("VT2609 · le refus d'un passager prévient l'équipage", () => {
  it("sans motif, rien ne se passe : refus dit, statut intact, aucune cloche de plus", async () => {
    // Le magasin de démo porte ses propres notifications d'exemple : on compte AVANT et APRÈS.
    const vor = (await fuerMa("m14")).length;
    await expect(fahrgemeinschaftenRepository.mitfahrtAbsagen("fg-b06", { maId: "m15", name: "M15 Burak Şahin" }, "  ", "M15 Burak Şahin"))
      .rejects.toThrow(/Grund ist Pflicht/);
    expect((await fg()).status).toBe("Bestätigt");
    expect((await fuerMa("m14")).length).toBe(vor);
  });

  it("avec motif : Problem, engagement levé, refus journalisé, et le conducteur le lit dans sa cloche", async () => {
    const neu = await fahrgemeinschaftenRepository.mitfahrtAbsagen("fg-b06", { maId: "m15", name: "M15 Burak Şahin" }, "Kind krank", "M15 Burak Şahin"); await _fgGlockenRuhe();
    expect(neu.status).toBe("Problem");
    const relu = await fg();
    expect(relu.status).toBe("Problem");
    expect(relu.empfangen.m15).toBeUndefined();
    expect(relu.absagen.m15.grund).toBe("Kind krank");
    expect(relu.absagen.m15.name).toBe("M15 Burak Şahin");

    const fahrer = (await fuerMa("m14")).filter((n) => n.typ === "fahrgemeinschaft_geaendert");
    expect(fahrer.length).toBeGreaterThan(0);
    const text = fahrer.map((n) => `${n.titel} ${n.text}`).join(" | ");
    expect(text).toMatch(/M15 Burak Şahin/);
    expect(text).toMatch(/Kind krank/);
    expect(text).toMatch(/Sammelplatz VT2609 Nürnberg/);

    const anderer = (await fuerMa("m07")).filter((n) => n.typ === "fahrgemeinschaft_geaendert");
    expect(anderer.map((n) => n.text).join(" | ")).toMatch(/M15 Burak Şahin/);

    const v = (await verlaufListe()).filter((e) => e.aktion === "mitfahrt_abgesagt");
    expect(v.length).toBe(1);
    expect(v[0].grund).toBe("Kind krank");
    expect(v[0].vorher).toBe("Bestätigt");
    expect(v[0].nachher).toBe("Problem");
  });

  it("une personne qui n'est pas de l'équipage ne peut pas refuser pour lui : id inconnu, rien d'écrit", async () => {
    await expect(fahrgemeinschaftenRepository.mitfahrtAbsagen("fg-unbekannt", { maId: "m15", name: "M15" }, "x", "M15"))
      .rejects.toThrow(/nicht gefunden/);
  });
});
