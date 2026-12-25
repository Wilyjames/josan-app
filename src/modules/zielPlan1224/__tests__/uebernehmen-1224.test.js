// ZWILLING-SMART-4 · 24.12 — T4 lot 3 : le plan choisi entre dans le Wochenplan par UNE écriture, et en ressort par UN retour.
// DONNÉES INVENTÉES (welt4Wochen). Le dépôt du plan est un faux en mémoire : aucune base, aucun réseau.
import { describe, it, expect } from "vitest";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { wocheEntpacken } from "../../v2/ziel/lesen/wocheEntpacken.js";
import { dreiPlaene } from "../dreiPlaene.js";
import { auftragAus, wocheBild, kastenBild, funktionWort, ZP_TUER, ZP_WIDERRUF } from "../uebernehmen.js";
import { kastenAus, zielPlanTueren } from "../uebernehmenTuer.js";

const W = welt4Wochen({ wochen: 2 });
const STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null };
const MONTAG = "2026-11-30";
const R = dreiPlaene(STAND, { heute: W.von, ziel: { baustelle: "Baustelle X", anzahl: 3, montag: MONTAG }, rolle: "chefin" });
const R6 = dreiPlaene(STAND, { heute: W.von, ziel: { baustelle: "Baustelle X", anzahl: 6, montag: MONTAG }, rolle: "chefin" });
const WOCHE = STAND.weeks.find((w) => wocheEntpacken(w) && String(w.monday || w.tag).includes("2026-11-30")) || STAND.weeks[1];

/** Un dépôt du plan en mémoire, avec la forme de data/repositories/planung.js. */
function fauxRepo(woche, { geschlossen = null, personenHaus = undefined } = {}) {
  const lager = { woche: JSON.parse(JSON.stringify(wocheEntpacken(woche))), schreibungen: 0, verlauf: [], nachgelesen: [] };
  const repo = async () => ({
    readWeek: async () => JSON.parse(JSON.stringify(lager.woche)),
    writeWeekZusammengefuehrt: async (tag, _, { ausServer }) => { const x = ausServer(JSON.parse(JSON.stringify(lager.woche))); if (!x) return { gespeichert: false }; lager.woche = x; lager.schreibungen += 1; return { gespeichert: true, woche: JSON.parse(JSON.stringify(x)) }; },
  });
  return { lager, tueren: zielPlanTueren({ repo, verlauf: async (e) => { lager.verlauf.push(e); }, monatZu: async () => geschlossen, nachlesen: (t) => lager.nachgelesen.push(t), ...(personenHaus ? { personenHaus } : {}) }) };
}

describe("avant le oui : ce que la carte montre", () => {
  it("le plan choisi devient un ordre complet : semaine, jours, heures, une ligne par poste, chaque personne par son nom", () => {
    const a = auftragAus(R.plaene[1], R, STAND);
    expect(a.ok).toBe(true);
    expect(a.args).toMatchObject({ weekTag: WOCHE.tag, baustelle: "Baustelle X", uhrzeit: "06:00-14:00", tage: [0, 1, 2, 3, 4], plan: "B" });
    expect(a.args.zeilen.map((z) => z.funktion)).toEqual(["100 SI", "150 SA", "300 SAS"]);
    for (const z of a.args.zeilen) for (const d of [0, 1, 2, 3, 4]) { expect(z.perDay[d].name).toMatch(/^Testperson \d{3}$/); expect(z.perDay[d].maId).toMatch(/^ma-\d{3}$/); }
    expect(a.args.gesehen).toBe(wocheBild(WOCHE));
    expect(a.zeilen.map((z) => z[0])).toEqual(["Baustelle", "Woche", "Tage", "Uhrzeit", "Plan", "Team", "Im Plan"]);
    expect(a.zeilen[2][1]).toBe("Mo 30.11., Di 01.12., Mi 02.12., Do 03.12., Fr 04.12.");
    expect(a.text).toBe("Baustelle X in KW 49 mit dem Team von Plan B in den Wochenplan eintragen");
    expect(a.offen.at(-1)).toMatch(/Plan senden/);
  });
  it("un poste tenu par un renfort externe reste une ligne ouverte, et c'est dit avant le oui", () => {
    const p = R6.plaene.find((x) => x.externPosten > 0);
    const a = auftragAus(p, R6, STAND);
    const leer = a.args.zeilen.reduce((s, z) => s + Object.values(z.perDay).filter((x) => !x.name).length, 0);
    expect(leer).toBe(p.externPosten);
    expect(a.offen[0]).toBe(`${p.externPosten} ${p.externPosten === 1 ? "Posten bleibt" : "Posten bleiben"} offen: dafür ist externe Verstärkung nötig.`);
  });
  it("semaine absente, plan vide : un arrêt dit, aucun ordre", () => {
    expect(auftragAus(R.plaene[0], R, { weeks: [], sd: STAND.sd })).toMatchObject({ ok: false, halt: "Diese Woche ist im Plan nicht geladen." });
    expect(auftragAus(null, R, STAND).ok).toBe(false);
    expect(auftragAus({ ...R.plaene[0], tage: R.plaene[0].tage.map((t) => ({ ...t, besetzt: false })) }, R, STAND).halt).toMatch(/keine Schicht/);
    expect(auftragAus(R.plaene[0], R, { ...STAND, sd: { mitarbeiter: [] } }).halt).toMatch(/kein Name gelesen/);
  });
  it("le mot du plan pour une fonction : le plus fréquent ; inconnue : le code de la maison", () => {
    expect(funktionWort(STAND.weeks, "100")).toBe("100 SI");
    expect(funktionWort([], "150")).toBe("150 SA");
  });
  it("le Kasten a la forme de l'écran : titres et heures aux jours du but, une ligne par poste", () => {
    const a = auftragAus(R.plaene[0], R, STAND), b = kastenAus(a.args);
    expect(b.titles).toEqual(["Baustelle X", "Baustelle X", "Baustelle X", "Baustelle X", "Baustelle X", "", ""]);
    expect(b.days.map((d) => d.uhrzeit)).toEqual(["06:00-14:00", "06:00-14:00", "06:00-14:00", "06:00-14:00", "06:00-14:00", "", ""]);
    expect(b.pers).toHaveLength(3);
    expect(b.pers[0].perDay[0]).toMatchObject({ funktion: "100 SI", abgerechnet: "" });
    expect(b.pers[0].perDay[5]).toEqual({});
  });
});

describe("un Ja, un Rückgängig", () => {
  it("le oui pose UN Kasten par UNE écriture ; le retour l'enlève par une écriture ; la semaine est alors celle d'avant, à l'octet", async () => {
    const { lager, tueren } = fauxRepo(WOCHE), vorher = JSON.stringify(lager.woche), a = auftragAus(R.plaene[1], R, STAND);
    const r = await tueren[ZP_TUER.NEHMEN]({ ...a.args, von: "Testleitung" });
    expect(r).toMatchObject({ ok: true, neu: lager.woche.blocks.length - 1, offen: 0, hinweis: null });
    expect(lager.schreibungen).toBe(1);
    expect(lager.woche.blocks.at(-1).titles[0]).toBe("Baustelle X");
    expect(lager.woche.blocks.at(-1).pers.map((p) => p.perDay[0].gemeldet)).toEqual(a.args.zeilen.map((z) => z.perDay[0].name));
    expect(lager.nachgelesen).toEqual([WOCHE.tag]);
    expect(lager.verlauf[0]).toMatchObject({ aktion: "schichten_angelegt", nachher: "Baustelle X", details: { ueber: "zwilling", zielPlan: "B", freigegebenVon: "Testleitung" } });
    const z = await tueren[ZP_WIDERRUF[ZP_TUER.NEHMEN].porte]({ weekTag: a.args.weekTag, baustelle: "Baustelle X", ergebnis: r, von: "Testleitung" });
    expect(z).toEqual({ ok: true });
    expect(lager.schreibungen).toBe(2);
    expect(JSON.stringify(lager.woche)).toBe(vorher);
    expect(lager.verlauf[1]).toMatchObject({ aktion: "schicht_geloescht", details: { rueckgaengig: true } });
  });
  it("le plan a changé depuis le calcul : rien ne s'écrit, et c'est dit", async () => {
    const { lager, tueren } = fauxRepo(WOCHE), a = auftragAus(R.plaene[0], R, STAND);
    lager.woche.blocks[0].pers[0].perDay[0].gemeldet = "Testperson 999";
    const r = await tueren[ZP_TUER.NEHMEN](a.args);
    expect(r).toMatchObject({ ok: false, refus: { code: "geaendert" } });
    expect(lager.schreibungen).toBe(0); expect(lager.verlauf).toEqual([]);
  });
  it("mois clos, ordre incomplet, semaine illisible : rien ne s'écrit", async () => {
    const a = auftragAus(R.plaene[0], R, STAND);
    const zu = fauxRepo(WOCHE, { geschlossen: "Dezember 2026: Monat abgeschlossen, keine Änderung mehr möglich." });
    expect(await zu.tueren[ZP_TUER.NEHMEN](a.args)).toMatchObject({ ok: false, refus: { code: "monat_geschlossen" } });
    expect(zu.lager.schreibungen).toBe(0);
    const f = fauxRepo(WOCHE);
    expect((await f.tueren[ZP_TUER.NEHMEN]({ ...a.args, zeilen: [] })).refus.code).toBe("unvollstaendig");
    const kaputt = zielPlanTueren({ repo: async () => ({ readWeek: async () => null }), monatZu: async () => null, verlauf: async () => {}, nachlesen: () => {} });
    expect((await kaputt[ZP_TUER.NEHMEN](a.args)).refus.code).toBe("nicht_gelesen");
  });
  it("le retour ne supprime rien qu'une personne a touché, ni un Kasten qui n'est plus le dernier", async () => {
    const a = auftragAus(R.plaene[0], R, STAND);
    const x = fauxRepo(WOCHE), r = await x.tueren[ZP_TUER.NEHMEN](a.args);
    x.lager.woche.blocks.at(-1).days[0].bemerkung = "Treffpunkt Tor 2";
    expect((await x.tueren[ZP_TUER.ZURUECK]({ weekTag: a.args.weekTag, ergebnis: r })).refus.text).toMatch(/schon etwas geändert/);
    const y = fauxRepo(WOCHE), r2 = await y.tueren[ZP_TUER.NEHMEN](a.args);
    y.lager.woche.blocks.push(kastenAus({ baustelle: "Baustelle Y", uhrzeit: "06:00-14:00", tage: [0], zeilen: [] }));
    expect((await y.tueren[ZP_TUER.ZURUECK]({ weekTag: a.args.weekTag, ergebnis: r2 })).refus.text).toMatch(/Danach kam noch eine Baustelle/);
    expect(y.lager.schreibungen).toBe(1);
    expect((await y.tueren[ZP_TUER.ZURUECK]({ weekTag: a.args.weekTag, ergebnis: { ok: true } })).refus.code).toBe("nichts");
    expect(kastenBild(x.lager.woche.blocks.at(-1))).not.toBe(r.inhalt);
  });
  it("après le oui, le moteur lit la semaine : les personnes du plan y tiennent leur Schicht, et un deuxième calcul ne les reprend pas ce jour-là", async () => {
    const { lager, tueren } = fauxRepo(WOCHE), a = auftragAus(R.plaene[1], R, STAND);
    await tueren[ZP_TUER.NEHMEN](a.args);
    const danach = { ...STAND, weeks: STAND.weeks.map((w) => (w === WOCHE ? lager.woche : w)) };
    const r2 = dreiPlaene(danach, { heute: W.von, ziel: { baustelle: "Baustelle Z", anzahl: 3, montag: MONTAG }, rolle: "chefin" });
    const belegt = new Set(R.plaene[1].zuteilungen.map((z) => `${z.ressourceId}|${z.engagementId}`));
    for (const p of r2.plaene) for (const z of p.zuteilungen) expect(belegt.has(`${z.ressourceId}|${z.engagementId}`)).toBe(false);
  });
});

describe("« Rückgängig » après « Plan senden »", () => {
  const lauf = async ({ gesendet, sagte = () => false, wirft = null }) => {
    const gesagt = [], a = auftragAus(R.plaene[0], R, STAND);
    const x = fauxRepo(WOCHE, { personenHaus: async () => ({ zugesagt: async () => { if (wirft === "lesen") throw new Error("weg"); return sagte; }, sagen: async (z) => { if (wirft === "sagen") throw new Error("weg"); gesagt.push(...z); } }) });
    const r = await x.tueren[ZP_TUER.NEHMEN](a.args); if (gesendet) x.lager.woche.blocks[r.neu].days[0].gesendet = { "testperson": { am: "2026-11-28" } };
    return { z: await x.tueren[ZP_TUER.ZURUECK]({ weekTag: a.args.weekTag, baustelle: "Baustelle X", ergebnis: r }), gesagt, r, a, blocks: x.lager.woche.blocks };
  };
  it("pas encore envoyé : personne n'est lu ni prévenu", async () => {
    const { z, gesagt } = await lauf({ gesendet: false, wirft: "lesen" }); expect(z).toEqual({ ok: true }); expect(gesagt).toEqual([]);
  });
  it("envoyé : chaque place est annoncée à la porte, avec qui avait confirmé ; l'écran dit combien l'apprennent", async () => {
    const { z, gesagt, r, a } = await lauf({ gesendet: true, sagte: (q) => q.pi === 0 && q.tag === 0 });
    expect(gesagt).toHaveLength(a.args.zeilen.length * a.args.tage.length); expect(gesagt.filter((q) => q.zugesagt)).toEqual([{ maId: a.args.zeilen[0].perDay[0].maId, weekTag: a.args.weekTag, block: r.neu, tag: 0, pi: 0, baustelle: "Baustelle X", zugesagt: true }]);
    const n = new Set(gesagt.map((q) => q.maId)).size - 1;
    expect(z.hinweis).toBe(`Der Plan war schon gesendet. 1 Person mit Zusage hat die Nachricht bekommen, dass der Einsatz entfällt. ${n} Personen ohne Zusage bekommen keine eigene Nachricht: Die Schicht steht nicht mehr in ihrem Plan.`);
  });
  it("les confirmations ne se lisent pas : rien ne bouge ; l'avis ne part pas : c'est dit", async () => {
    const x = await lauf({ gesendet: true, wirft: "lesen" }); expect(x.z.ok).toBe(false); expect(x.z.refus.text).toMatch(/Zusagen sind gerade nicht lesbar/); expect(x.blocks[x.r.neu]).toBeTruthy();
    const y = await lauf({ gesendet: true, wirft: "sagen" }); expect(y.z.ok).toBe(true); expect(y.z.hinweis).toMatch(/nicht bestätigt: Sag es ihnen bitte selbst/);
  });
});
