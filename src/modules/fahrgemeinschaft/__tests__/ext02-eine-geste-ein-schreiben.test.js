// ============================================================
//  EXT-02 · 28.10.2026 — FAHRGEMEINSCHAFT ENDE ZU ENDE : UNE GESTE, UNE
//  ÉCRITURE ; PERSONNE N'EST PRÉVENU DE SON PROPRE GESTE.
//
//  Joué de bout en bout (Dispo confirme → le MA voit Fahrer, Treffpunkt,
//  Abfahrt → il se décommande / signale → la Dispo reprend). Trois défauts :
//
//  ① « ✗ Kann nicht mitfahren » (App.jsx, MaFahrgemeinschaftPanel) faisait
//    DEUX appels : `mitfahrtAbsagen` puis `fgProblemRepository.melden`. La
//    Dispo recevait deux cloches par profil pour un seul refus (l'« Absage »
//    de `meldeTeilnehmer`, puis le « Fahrgemeinschaft-Problem »), et un échec
//    du second appel laissait l'équipage en « Problem » sans cas à traiter.
//    La porte fait désormais les deux : un appel, un cas, une cloche par profil.
//  ② celui qui se décommande recevait la cloche de SON propre refus
//    (`meldeTeilnehmer` prévenait tout l'équipage, lui compris). Idem pour
//    « Doch nicht mitfahren » (`empfangZurueckziehen`).
//  ③ « Problem » posé sur un équipage déjà « Problem » (`statusSetzen`)
//    réécrivait le magasin et journalisait « Problem → Problem ».
//  ④ la carte du MA qui s'est décommandé lui disait « deine Zusage gilt
//    weiter » et lui rouvrait « ✓ Ich komme », alors que son refus reste
//    écrit (`absagen`) : un clic le faisait à la fois absent et présent.
//
//  Ce qui ne doit pas casser (MA-Sicht seit 3.5) : on ne se décommande que
//  pour soi, et le cas créé porte `von` = le MA lui-même (règle serveur
//  `state:fahrgemeinschaft_probleme` : eigen name:von).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const W = [];
vi.mock("../../../lib/storage.js", async (orig) => {
  const e = await orig();
  return { ...e, sSet: async (k, v, ...r) => { W.push(k); return e.sSet(k, v, ...r); } };
});
const { MEM, setDemo, setGlobalDemo, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../../lib/verlauf.js");
const { fahrgemeinschaftenRepository: R, fgProblemRepository, FAHRGN_KEY, _fgGlockenRuhe } = await import("../repository.js");
const { notificationsRepository, _resetDemo } = await import("../../notifications/repository.js");

const APP = readFileSync(join(import.meta.dirname, "..", "..", "..", "legacy", "App.jsx"), "utf8");
const PANNEAU = APP.slice(APP.indexOf("function MaFahrgemeinschaftPanel("), APP.indexOf("function MaFahrzeugPanel("));
const HEUTE = new Date().toISOString().slice(0, 10);
const fuerMa = (id) => notificationsRepository.list({ art: "ma", id });
const fuerDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const fgLesen = async () => (await R.liste()).find((x) => x.id === "fg-e2");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  await sSet(FAHRGN_KEY, { fahrgemeinschaften: [{ id: "fg-e2", datum: HEUTE, baustelle: "EXT02-B1",
    status: "Bestätigt", plaetze: 4, fahrer: { maId: "m1", name: "Anna Fahrer" },
    mitfahrer: [{ maId: "m2", name: "Bernd Mit" }, { maId: "m3", name: "Cem Mit" }],
    treffpunkt: "Hof Süd", abfahrtZeit: "05:30", empfangen: { m3: new Date().toISOString() } }] });
  W.splice(0);
  setVerlaufAkteur({ name: "Cem Mit", drole: "mitarbeiter" });
});

describe("EXT-02 · une geste, une écriture", () => {
  it("① « Kann nicht mitfahren » : UN appel, et le cas est là pour la Dispo — posé au nom du MA", async () => {
    await R.mitfahrtAbsagen("fg-e2", { maId: "m3", name: "Cem Mit" }, "Kind krank", "Cem Mit"); await _fgGlockenRuhe();
    const probleme = await fgProblemRepository.liste();
    const meins = probleme.filter((p) => p.fgId === "fg-e2" && p.typ === "passagier_offen");
    expect(meins.length, "la porte pose le cas").toBe(1);
    expect(meins[0].von, "eigen name:von").toBe("Cem Mit");
    expect(meins[0].text).toMatch(/Cem Mit/);
    expect(meins[0].text).toMatch(/Kind krank/);
    expect(W.filter((k) => k === FAHRGN_KEY).length, "l'équipage s'écrit une fois").toBe(1);
  });

  it("① l'écran n'appelle plus que la porte (pas de second `melden` après l'absage)", () => {
    const i = PANNEAU.indexOf("fahrgemeinschaftenRepository.mitfahrtAbsagen(");
    expect(i).toBeGreaterThan(0);
    const danach = PANNEAU.slice(i, PANNEAU.indexOf("Kann nicht mitfahren\")}", i));
    expect(danach).not.toContain("fgProblemRepository.melden(");
  });

  it("① la Dispo reçoit UNE cloche par profil pour un refus, celle du cas (retirée quand il est geklärt)", async () => {
    const vor = { fahrgemeinschaft: (await fuerDispo("fahrgemeinschaft")).length,
      einsatzleiter: (await fuerDispo("einsatzleiter")).length };
    await R.mitfahrtAbsagen("fg-e2", { maId: "m3", name: "Cem Mit" }, "Kind krank", "Cem Mit"); await _fgGlockenRuhe();
    for (const d of ["fahrgemeinschaft", "einsatzleiter"]) {
      const alle = await fuerDispo(d);
      expect(alle.length - vor[d], d).toBe(1);
      expect(alle.some((n) => n.typ === "fahrgemeinschaft_passagier_offen"), d).toBe(true);
    }
  });

  it("② celui qui se décommande n'est pas prévenu de son propre refus ; le conducteur et l'autre passager, si", async () => {
    const vor3 = (await fuerMa("m3")).length;
    await R.mitfahrtAbsagen("fg-e2", { maId: "m3", name: "Cem Mit" }, "Kind krank", "Cem Mit"); await _fgGlockenRuhe();
    expect((await fuerMa("m3")).length, "pas de cloche pour lui-même").toBe(vor3);
    expect((await fuerMa("m1")).some((n) => /Cem Mit/.test(n.text))).toBe(true);
    expect((await fuerMa("m2")).some((n) => /Cem Mit/.test(n.text))).toBe(true);
  });

  it("② idem pour « Doch nicht mitfahren »", async () => {
    const vor3 = (await fuerMa("m3")).length;
    await R.empfangZurueckziehen("fg-e2", { maId: "m3", name: "Cem Mit" }, "Zug verpasst", "Cem Mit"); await _fgGlockenRuhe();
    expect((await fuerMa("m3")).length).toBe(vor3);
    expect((await fuerMa("m1")).some((n) => /Zug verpasst/.test(n.text))).toBe(true);
  });

  it("le rejeu (double clic) de l'absage n'écrit plus rien, nulle part", async () => {
    await R.mitfahrtAbsagen("fg-e2", { maId: "m3", name: "Cem Mit" }, "Kind krank", "Cem Mit"); await _fgGlockenRuhe();
    W.splice(0);
    await R.mitfahrtAbsagen("fg-e2", { maId: "m3", name: "Cem Mit" }, "Kind krank", "Cem Mit");
    expect(W).toEqual([]);
    expect((await fgProblemRepository.liste()).filter((p) => p.fgId === "fg-e2").length).toBe(1);
  });

  it("on ne se décommande que pour soi : un étranger est refusé, rien n'est écrit", async () => {
    await expect(R.mitfahrtAbsagen("fg-e2", { maId: "m9", name: "Fremder" }, "x", "Fremder"))
      .rejects.toThrow(/fährt in dieser Fahrgemeinschaft nicht mit/);
    expect(W).toEqual([]);
    expect(await fgProblemRepository.liste()).toEqual([]);
  });

  it("③ « Problem » sur un équipage déjà « Problem » : ni écriture, ni ligne « Problem → Problem »", async () => {
    setVerlaufAkteur({ name: "EL", drole: "einsatzleiter" });
    await R.statusSetzen("fg-e2", "Problem", "EL", "Treffpunkt unklar");
    W.splice(0);
    const v0 = (await verlaufListe()).filter((e) => e.aktion === "status_gesetzt").length;
    const r = await R.statusSetzen("fg-e2", "Problem", "EL", "noch einmal");
    expect(r.status).toBe("Problem");
    expect(W.filter((k) => k === FAHRGN_KEY)).toEqual([]);
    expect((await verlaufListe()).filter((e) => e.aktion === "status_gesetzt").length).toBe(v0);
    expect((await fgLesen()).status).toBe("Problem");
  });

  it("④ la carte du MA qui s'est décommandé : son refus à lui, pas « deine Zusage gilt weiter », pas « Ich komme »", () => {
    expect(PANNEAU).toContain("const eigeneAbsage=");
    expect(PANNEAU, "« Ich komme » se tait tant que son refus est écrit")
      .toContain("{!(f.empfangen||{})[me?.id||clean(name)]&&lebt&&!eigeneAbsage&&");
    // 28.10.2026 · train-r35 : r35 E9 (fix/r34-lesen-a4-a8) lit la liste avec la CLÉ
    // (`Object.entries`, le motif seulement sur le sien) ; le filtre d'EXT-02 reste le même.
    expect(PANNEAU, "la liste des autres ne le compte plus").toContain("Object.entries(f.absagen||{}).filter(([,x])=>x!==eigeneAbsage)");
    expect(PANNEAU, "ni son retrait").toContain("Object.entries(f.empfangZurueckgezogen||{}).filter(([,x])=>x!==eigenZurueck)");
    expect(PANNEAU, "son refus, en clair").toContain('{eigeneAbsage&&<div className="warnrow">↩ {tt("Du hast abgesagt")}');
  });
});
