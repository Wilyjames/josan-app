// ============================================================
//  JUMEAU-2 (24.12.2026) — famille B, domaines plan et komm : chaque geste fait l'aller ET le retour PAR LES VRAIES PORTES, sur un magasin en
//  mémoire : agit → l'état a changé ; Rückgängig → l'état d'avant, à l'identique (les histoires, elles, gardent les deux pas). Puis : si une
//  autre personne a changé la même chose depuis, rien n'est écrasé et la phrase le dit ; un ordre d'avant ce retour n'offre pas Rückgängig.
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { M } = vi.hoisted(() => ({ M: { kv: {}, glocken: [], spur: [] } }));
vi.mock("../../storage.js", async (orig) => { const o = await orig(); const klon = (x) => (x == null ? x : structuredClone(x));
  return { ...o, dualSchreiben: () => false, frischGelesen: () => true, leseFehlerFuer: () => null, sGet: async (k, d) => klon(k in M.kv ? M.kv[k] : d), sSet: async (k, v) => { M.kv[k] = klon(v); return true; }, sSeriell: async (_k, f) => f() }; });
vi.mock("../../verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async (e) => { M.spur.push(e); } }));
vi.mock("../../../modules/notifications/repository.js", async (orig) => ({ ...(await orig()), schichtenGlockenErledigen: async (l) => { M.still.push(...l); return l.length; }, notificationsRepository: {
  sende: async (n) => { M.glocken.push(n); }, sendeAlle: async (l) => { M.glocken.push(...l); }, meldungenVomTyp: async () => [],
  zurueckziehen: async (id) => { M.glocken = M.glocken.filter((g) => g.id !== id); }, zurueckziehenAlle: async (ids) => { M.glocken = M.glocken.filter((g) => !ids.includes(g.id)); return { entfernt: 1 }; } } }));
import { setVerlaufAkteur } from "../../verlauf.js";
import { gesteVon, gesteDeckel, rueckMoeglich, _bancGestenLeeren } from "../gesten.js";
import { registrieren as plan } from "../wirkung/plan.js";
import { registrieren as komm } from "../wirkung/komm.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { INZWISCHEN } from "../../rueckweg.js";
import { emptyBlock } from "../../woche.js";
import { wKey } from "../../../modules/bestaetigung/logic.js";

const W = wKey("KW 52", "A. Muster"), KO = "state:koordination", AN = "2026-12-01T08:00:00.000Z";
const todo = (x) => ({ id: "t1", titel: "Plan prüfen", status: "in_arbeit", quelle: "zugewiesen", besitzerRolle: "lnb", zugewiesenVon: "teamleiter", statusVerlauf: [], nachrichten: [], blockGrund: null, blockiertAm: null, nachbesserung: null, nachbesserungAm: null, nachbesserungVon: null, erledigtAm: null, organisationStatus: null, organisationDeadline: null, organisationAkzeptiertAm: null, createdAt: AN, updatedAt: AN, ...x });
const basis = () => ({ [KO]: {
  todos: [todo({ id: "t0" }), todo(), todo({ id: "t2", organisationStatus: "akzeptiert", organisationDeadline: "2026-12-30", organisationAkzeptiertAm: AN }), todo({ id: "t3", status: "erledigt", erledigtAm: AN }), todo({ id: "t4", organisationStatus: "vorgeschlagen", organisationDeadline: "2026-12-30" }), todo({ id: "t5", status: "geprueft", geprueftVon: "teamleiter", geprueftAm: AN, erledigtAm: AN }), todo({ id: "t9", status: "offen" })],
  ziele: [{ id: "z1", titel: "10 Kontrollen", rolle: "qm", status: "offen", periode: "woche", datum: "2026-12-21", nachbesserung: null, nachbesserungAm: null, nachbesserungVon: null, entschiedenAm: null, entschiedenVon: null, erreichtAm: null, erreichtVon: null }],
  berichte: [{ id: "b1", titel: "Lage KW 51", abteilung: "lohn", status: "gelesen", gelesenAm: AN, gelesenVon: "A", gelesenRolle: "chefin", leseHistorie: [{ ts: AN, wer: "A", rolle: "chefin" }], bearbeitungsHistorie: [], bearbeitungLueckenhaft: false }, { id: "b2", titel: "Lage KW 50", abteilung: "qm" }],
  entscheidungen: [{ id: "e1", regel: "ln_fehlt", grund: "erledigt", wer: "A", zeit: AN, besitzer: "lnb" }],
  entscheidungAufschuebe: [{ lfd: "L1", id: "e2", art: "vertagt", bis: "2026-12-28", grund: "Feiertag", wer: "A", besitzer: "lnb" }], faktenVerlauf: [] },
  "state:planungsfaelle": [{ id: "f1", tag: "KW 52", name: "A. Muster", schichtKey: "b0:t0:p0", status: "offen", quelle: "abwesenheit" }],
  "state:conf2": { [W]: { ts: AN, schichten: { "b0:t0:p0": { st: "bestaetigt", ts: AN, quelle: "app" } } } },
  "state:steuerfaelle": { faeden: { k1: { antwort: [{ wer: "lnb", text: "kommt morgen", am: AN, bereich: "ln" }] } } },
  "state:nachtraege": [{ id: "n1", nr: "NT-1", projektId: "p1", betreff: "Mehr Personal", betrag: 900, status: "pruefung", verlauf: [] }, { id: "n2", nr: "NT-2", projektId: "p1", betreff: "Verlängerung", betrag: 700, status: "eingereicht", verlauf: [] }],
  "chat:konv:abt_lohn": { messages: [{ id: "m1", text: "Hallo" }] },
});
const WOCHE = (() => { const b = emptyBlock(), row = { perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }; b.titles[0] = "Bahnhof Muster"; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde Muster" };
  row.perDay[0] = { funktion: "100 SI", gemeldet: "A. Muster", abgerechnet: "", auto: "" }; b.pers.push(row); return { tag: "KW 2", monday: new Date(2027, 0, 11).toISOString(), blocks: [b] }; })();
/** Ce qui raconte l'histoire garde l'aller et le retour ; tout le reste doit revenir à l'identique. */
const NICHT = ["updatedAt", "pruefungVerlauf", "statusVerlauf", "bearbeitungsHistorie", "leseHistorie", "verlauf", "ts"];
const bild = (kv) => JSON.parse(JSON.stringify(kv, (k, v) => (NICHT.includes(k) ? undefined : v)));
const einKo = (liste, id, k = "id") => M.kv[KO][liste].find((x) => x[k] === id);
beforeEach(() => { M.kv = basis(); M.glocken = []; M.spur = []; M.still = []; setVerlaufAkteur({ name: "Chef Test", drole: "master", droles: ["master"] }); _bancGestenLeeren(); plan(); komm(); });

const T = "km.todo.", P = "pl.koordination.";
/** [geste, brouillon, une main plus récente] */
const FAELLE = [
  [P + "aufgabePflegen.aufgabeStatusSetzen", { id: "t1", status: "blockiert", grund: "Material fehlt" }, null],
  [P + "aufgabePflegen.aufgabeStatusSetzen", { id: "t1", status: "erledigt" }, () => { einKo("todos", "t1").status = "geprueft"; }],
  ["pl.app.lnEskalation.aufgabeStatusSetzen", { id: "t1" }, () => { einKo("todos", "t1").status = "in_arbeit"; }],
  [P + "aufgabePflegen.aufgabeLoeschen", { id: "t1" }, () => { M.kv[KO].todos.push(todo({ titel: "neu" })); }],
  [P + "organisationVorschlagen.organisationVorschlagen", { id: "t1", organisationDeadline: "2026-12-29" }, () => { einKo("todos", "t1").organisationStatus = "akzeptiert"; }],
  [P + "organisationAkzeptieren.organisationZuruecknehmen", { id: "t2" }, () => { einKo("todos", "t2").organisationDeadline = "2027-01-04"; einKo("todos", "t2").organisationStatus = "akzeptiert"; }],
  [P + "organisationAkzeptieren.organisationAkzeptieren", { id: "t4" }, () => { einKo("todos", "t4").organisationStatus = "vorgeschlagen"; }],
  [P + "aufgabeZuweisenUndPruefen.aufgabePruefungAufheben", { id: "t5" }, () => { einKo("todos", "t5").status = "in_arbeit"; }],
  [P + "zielSetzenUndPruefen.zielPruefen", { id: "z1", status: "erreicht" }, () => { einKo("ziele", "z1").status = "verfehlt"; }],
  [P + "zielSetzenUndPruefen.zielLoeschen", { id: "z1" }, () => { M.kv[KO].ziele.push({ id: "z1" }); }],
  [P + "berichtLesenUndBearbeiten.berichtStatusSetzen", { id: "b1", status: "erledigt", rolle: "master" }, () => { einKo("berichte", "b1").status = "archiviert"; }],
  [P + "berichtGfVerwalten.berichtLoeschen", { id: "b1" }, () => { M.kv[KO].berichte.push({ id: "b1" }); }],
  [P + "entscheidungKorrigieren.entscheidungZuruecknehmen", { id: "e1" }, () => { M.kv[KO].entscheidungen.push({ id: "e1" }); }],
  [P + "entscheidungKorrigieren.entscheidungAufschubZuruecknehmen", { lfd: "L1" }, () => { einKo("entscheidungAufschuebe", "L1", "lfd").zurueckAm = "2030-01-01T00:00:00.000Z"; }],
  [T + "selbstAufgabe.aufgabeStarten", { id: "t9" }, () => { einKo("todos", "t9").status = "erledigt"; }],
  [T + "vorschlagUebernehmen.aufgabeErledigtMelden", { id: "t1" }, () => { einKo("todos", "t1").status = "geprueft"; }],
  [T + "aufgabeWiederoeffnen.aufgabeWiederoeffnen", { id: "t3" }, () => { einKo("todos", "t3").status = "in_arbeit"; }],
  ["km.dispoteam.aufgabeErledigen.aufgabeErledigtDirekt", { id: "t1" }, () => { einKo("todos", "t1").status = "geprueft"; }],
  [T + "zugewieseneAufgabeBearbeiten.organisationVorschlagen", { id: "t1", organisationDeadline: "2026-12-29" }, null],
  ["pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen", { id: "f1" }, () => { M.kv["state:planungsfaelle"][0].entschieden_am = "2030"; }],
  ["pl.bestaetigung.wocheZuruecknehmen.wocheZuruecknehmen", { tag: "KW 52", name: "A. Muster" }, () => { M.kv["state:conf2"][W] = { ts: "2030", schichten: { "b0:t0:p0": { st: "abgelehnt" } } }; }],
  ["pl.befehle.nachtragEinreichen.nachtragEinreichen", { id: "n1", status: "eingereicht", drole: "master" }, () => { M.kv["state:nachtraege"][0].status = "genehmigt"; }],
  ["pl.befehle.nachtragEntscheiden.nachtragEntscheiden", { id: "n2", status: "genehmigt", drole: "master" }, () => { M.kv["state:nachtraege"][1].status = "abgerechnet"; }],
];

describe("plan et komm · agit → Rückgängig → l'état d'avant", () => {
  it.each(FAELLE)("%s %o", async (id, ctx, fremd) => {
    const g = gesteVon(id), e = JSON.parse(JSON.stringify(g.entwurf(ctx))), davor = structuredClone(M.kv);
    expect(typeof g.rueckgaengig, id).toBe("function");
    const erg = JSON.parse(JSON.stringify(await g.ausfuehren(e, {})));
    expect(bild(M.kv), "le geste agit").not.toEqual(bild(davor));
    expect(Object.values(erg).every((v) => v === null || ["string", "number", "boolean"].includes(typeof v)), "le serveur ne garde que des valeurs simples").toBe(true);
    expect(rueckMoeglich(g, { ergebnis: erg })).toBe(true); expect(rueckMoeglich(g, { ergebnis: { id: "alt" } }), "un ordre d'avant : pas de bouton").toBe(false);
    const danach = structuredClone(M.kv);
    if (fremd) { fremd(); const verstellt = structuredClone(M.kv);
      const f = await g.rueckgaengig(e, { mensch: true }, erg).then(() => null, (x) => x); expect(f, "une main plus récente").toBeTruthy(); expect(f.sagbar, f.message).toBe(true); expect(M.kv).toEqual(verstellt); }
    M.kv = danach; const n = M.spur.length;
    await g.rueckgaengig(e, { mensch: true }, erg);
    expect(bild(M.kv)).toEqual(bild(davor));
    expect(M.spur.length, "le retour est au Verlauf").toBeGreaterThan(n); expect(M.spur.at(-1).akteur ?? "Chef Test").toBe("Chef Test");
  });
  it("un message ajouté entre-temps ne gêne pas le retour, et il reste", async () => {
    const g = gesteVon(T + "selbstAufgabe.aufgabeErledigtMelden"), e = g.entwurf({ id: "t1" }), erg = await g.ausfuehren(e, {});
    einKo("todos", "t1").nachrichten.push({ id: "n", text: "fertig" });
    expect(M.glocken.map((x) => x.id)).toContain("aufgabe:t1:rueckmeldung");
    await g.rueckgaengig(e, { mensch: true }, erg); const t = einKo("todos", "t1");
    expect(t.status).toBe("in_arbeit"); expect(t.nachrichten).toHaveLength(1); expect(t.statusVerlauf.map((x) => [x.von, x.nach])).toEqual([["in_arbeit", "erledigt"], ["erledigt", "in_arbeit"]]);
    expect(M.glocken.map((x) => x.id), "« bitte prüfen » s'éteint").not.toContain("aufgabe:t1:rueckmeldung");
  });
  it("une tâche effacée revient à sa place", async () => {
    const g = gesteVon(P + "aufgabePflegen.aufgabeLoeschen"), e = g.entwurf({ id: "t1" }), erg = await g.ausfuehren(e, {});
    await g.rueckgaengig(e, {}, erg); expect(M.kv[KO].todos.map((t) => t.id)).toEqual(["t0", "t1", "t2", "t3", "t4", "t5", "t9"]);
  });
  it("rien changé : rien à reprendre", async () => {
    const g = gesteVon(T + "selbstAufgabe.aufgabeStarten"), erg = await g.ausfuehren({ id: "t1" }, {}); expect(erg.wieder).toBeNull(); expect(rueckMoeglich(g, { ergebnis: erg })).toBe(false);
  });
  it("Steuerfall : la réponse retirée vaut de nouveau, une seule fois", async () => {
    const g = gesteVon("pl.einsatzsteuerung.steuerfall.fallAntwortZuruecknehmen"), e = g.entwurf({ schluessel: "k1", wer: "lnb", text: "kommt morgen", am: AN, bereich: "ln" }), davor = structuredClone(M.kv);
    const erg = await g.ausfuehren(e, {}); expect(M.kv["state:steuerfaelle"].faeden.k1.antwort[0].zurueckgezogen).toBeTruthy(); expect(rueckMoeglich(g, { ergebnis: erg })).toBe(true);
    await g.rueckgaengig(e, {}, erg); expect(M.kv).toEqual(davor); await expect(g.rueckgaengig(e, {}, erg)).rejects.toMatchObject({ sagbar: true });
  });
  it("Faden archivieren : rouvert ; déjà archivé avant : rien à reprendre", async () => {
    const g = gesteVon("km.dispoteam.anfragen.postfachArchivieren"), e = g.entwurf({ konvId: "abt_lohn", drole: "master" }), davor = structuredClone(M.kv), erg = await g.ausfuehren(e, {});
    expect(M.kv["chat:konv:abt_lohn"].archiviertAm).toBeTruthy(); const zwei = await g.ausfuehren(e, {}); expect(rueckMoeglich(g, { ergebnis: zwei })).toBe(false);
    await g.rueckgaengig(e, {}, erg); expect(M.kv).toEqual(davor);
  });
  it("Bestätigung reprise puis rendue : la cloche « bitte bestätigen » reposée s'éteint", async () => {
    const lies = vi.spyOn(planungRepository, "readWeek").mockResolvedValue({ ...WOCHE, tag: "KW 52" });
    const g = gesteVon("pl.app.bestaetigungRuecknahme.waBestaetigungZuruecknehmen"), e = g.entwurf({ tag: "KW 52", name: "A. Muster" }), erg = await g.ausfuehren(e, {});
    expect(M.kv["state:conf2"]).toEqual({}); await g.rueckgaengig(e, {}, erg); expect(M.kv["state:conf2"][W].schichten["b0:t0:p0"].st).toBe("bestaetigt"); lies.mockRestore();
  });
  it("Rückmeldung : übernehmen wirkt wirklich auf die Schicht (vorher : nur « validiert » gesagt), zurücknehmen und beides wieder zurück", async () => {
    const lies = vi.spyOn(planungRepository, "readWeek").mockResolvedValue(WOCHE);
    M.kv["state:conf2"] = {}; M.kv["state:warueck"] = [{ id: "r1", tag: "KW 2", name: "A. Muster", antwort: "bestaetigt", umfang: "woche", st: "offen", quelle: "whatsapp", empfangen_am: "2027-01-02T08:00:00.000Z", erfasst_am: "2027-01-02T08:00:00.000Z" }];
    const st = () => Object.values(M.kv["state:conf2"]).flatMap((x) => Object.values(x.schichten).map((y) => y.st)), r = () => M.kv["state:warueck"][0].st;
    const v = gesteVon("pl.bestaetigung.einsatzleitungNimmtAuf.rueckmeldungValidieren"), z = gesteVon("pl.bestaetigung.einsatzleitungNimmtAuf.rueckmeldungZuruecknehmen"), e = v.entwurf({ id: "r1", week: "KW 2" });
    await v.ausfuehren(e, {}); expect(r()).toBe("validiert"); expect(st()).toEqual(["bestaetigt"]); const gilt = structuredClone(M.kv);
    const erg = await z.ausfuehren(e, {}); expect(r()).toBe("zurueckgenommen"); expect(st()).not.toContain("bestaetigt"); expect(rueckMoeglich(z, { ergebnis: erg })).toBe(true);
    await z.rueckgaengig(e, { mensch: true }, erg); expect(bild(M.kv)).toEqual(bild(gilt)); 
    await v.rueckgaengig(e, { mensch: true }, { id: "r1" }); expect(r()).toBe("zurueckgenommen"); await expect(v.ausfuehren(e, {})).rejects.toMatchObject({ sagbar: true });
    lies.mockResolvedValue({ tag: "KW 2", monday: null, blocks: [] }); await expect(v.ausfuehren(e, {}), "Woche nicht gelesen : nichts").rejects.toThrow("Die Woche ist nicht gelesen"); lies.mockRestore();
  });
  it("LN-Phase zurückgenommen : sie steht wieder da, mit Grund und Frist", async () => {
    M.kv["state:ln"] = { "KW 2|0|1": { st: "hochgeladen", fileId: "f", phase: "in_korrektur", phaseVon: "A", phaseTs: AN, phaseGrund: "Unterschrift fehlt", korrekturFrist: "2027-01-08" } };
    const g = gesteVon("pl.app.lnDossier.lnDossierPhaseZuruecknehmen"), e = g.entwurf({ key: "KW 2|0|1", rolle: "master" }), erg = await g.ausfuehren(e, {}); expect(M.kv["state:ln"]["KW 2|0|1"].phase).toBeUndefined(); expect(gesteDeckel(g, e)).toBe(4);
    await g.rueckgaengig(e, { mensch: true }, erg); expect(M.kv["state:ln"]["KW 2|0|1"]).toMatchObject({ st: "hochgeladen", phase: "in_korrektur", phaseGrund: "Unterschrift fehlt", korrekturFrist: "2027-01-08", phaseVon: "Chef Test" });
  });
  it("Genehmigung zurückgenommen : wieder genehmigt, die Person erfährt es ; inzwischen abgelehnt : nichts", async () => {
    M.kv["state:sonstige_antraege"] = { antraege: [{ id: "a1", typ: "tausch", status: "genehmigt", name: "A. Muster", mitarbeiterId: "m1", createdAt: AN, updatedAt: AN }] };
    const [K] = Object.keys(M.kv).filter((k) => /antraege/.test(k)), a = () => M.kv[K].antraege[0], g = gesteVon("pl.antraege.antragKorrigieren.genehmigungZuruecknehmen"), e = g.entwurf({ id: "a1", rolle: "master" }), erg = await g.ausfuehren(e, {}); expect(a().status).toBe("pruefung");
    a().status = "abgelehnt"; await expect(g.rueckgaengig(e, { mensch: true }, erg)).rejects.toMatchObject({ sagbar: true }); a().status = "pruefung"; M.glocken = [];
    await g.rueckgaengig(e, { mensch: true }, erg); expect(a().status).toBe("genehmigt"); expect(M.glocken.some((n) => n.an === "ma:m1")).toBe(true);
  });
  it("prüfen und über Geld entscheiden bleibt bei einer Person ; alles andere kann bis 4", () => {
    const d = (id, ctx) => gesteDeckel(gesteVon(id), ctx);
    expect(d(P + "aufgabePflegen.aufgabeStatusSetzen", { id: "t1", status: "geprueft" })).toBe(3); expect(d("pl.befehle.nachtragEntscheiden.nachtragEntscheiden", { status: "genehmigt" })).toBe(3);
    for (const [id, ctx] of FAELLE.filter(([, c]) => c.status !== "genehmigt")) expect(d(id, ctx), id).toBe(4);
  });
  it("Inzwischen : la même phrase partout", async () => {
    const g = gesteVon(T + "selbstAufgabe.aufgabeErledigtMelden"), e = g.entwurf({ id: "t1" }), erg = await g.ausfuehren(e, {}); einKo("todos", "t1").status = "geprueft";
    await expect(g.rueckgaengig(e, {}, erg)).rejects.toThrow(INZWISCHEN);
  });
});
