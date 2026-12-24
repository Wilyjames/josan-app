// A2-TERRAIN · 23.12.2026 — les parties 4, 6 et 7 du Quality Manager : même forme que les autres, pas lu n'est jamais 0. Données inventées.
import { describe, it, expect } from "vitest";
import { KONTROLLE_VORLAGE_ID } from "../../../lib/kontrolle.js";
import { montagVon, qmAudit, qmKontrollen, qmWoche } from "../qmTeile2.js";
import { zeileVon } from "../qmTafel.js";

const HEUTE = "2026-12-23", W = (tag, monday, blocks) => ({ tag, monday, blocks });
const kasten = (name, tage, x = {}) => ({ titles: Array(7).fill(name), days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { uhrzeit: "07:00-15:00", kunde: "Kunde", anr: x.anr || "", sakra: [], sipo: [], ...x.tag } : {})) });
const ALT = W("14.12-20.12.26", new Date(2026, 11, 14), [kasten("Ort A", [0, 1]), kasten("Ort Weg", [0])]), NEU = W("21.12-27.12.26", new Date(2026, 11, 21), [kasten("Ort A", [0, 1, 3]), kasten("Ort B", [2, 3]), kasten("Ort C", [0])]);
const k = (o = {}) => qmKontrollen({ weeks: [ALT, NEU], elkontrolle: {}, dokumente: [], heute: HEUTE, ...o });

describe("4 · Kontrollen", () => {
  it("lundi de la semaine", () => { expect([montagVon(HEUTE), montagVon("2026-12-27"), montagVon("2026-12-21")]).toEqual(["2026-12-21", "2026-12-21", "2026-12-21"]); });
  it("les Baustellen où l'on travaille, avec leurs jours finis sans Kontrolle ; rien pour un jour à venir ni pour un chantier quitté", () => {
    const t = k(); expect(t).toMatchObject({ teil: 4, gelesen: true, zahl: 2, ue: 0 }); expect(t.faelle.map((f) => [f.wo, f.stueck, f.seit, f.tag])).toEqual([["Ort A", 4, "2026-12-14", "2026-12-24"], ["Ort C", 1, "2026-12-21", null]]);
    expect(t.faelle[0]).toMatchObject({ art: "Keine Kontrolle eingetragen", warum: "4 Schicht-Tage ohne Kontrolle. Seit KW 51 ist keine Kontrolle eingetragen." });
  });
  it("une Kontrolle compte dès qu'elle est confirmée ou que son document est fini ; un Entwurf, non", () => {
    expect(k({ elkontrolle: { "21.12-27.12.26|0|0": { status: "bestaetigt" } } }).faelle.find((f) => f.wo === "Ort A")).toMatchObject({ stueck: 1, seit: "2026-12-22", letzte: "2026-12-21", art: "Seit der letzten Kontrolle gearbeitet" });
    const d = (zustand) => [{ id: "d", vorlage: KONTROLLE_VORLAGE_ID, baustelle: "21.12-27.12.26|2", zeitraum: { von: "2026-12-21", bis: "2026-12-21" }, zustand }];
    expect(k({ dokumente: d("vorbereitet") }).faelle.map((f) => f.wo)).toEqual(["Ort A"]); expect(k({ dokumente: d(undefined) }).zahl).toBe(2);
  });
  it("storniert n'est pas un jour de travail ; une source pas lue : pas lu", () => {
    expect(qmKontrollen({ weeks: [W("21.12-27.12.26", new Date(2026, 11, 21), [kasten("Ort S", [0], { tag: { status: "Storniert (bezahlt)" } })])], elkontrolle: {}, dokumente: [], heute: HEUTE }).zahl).toBe(0);
    for (const o of [{ weeks: null }, { elkontrolle: null }, { dokumente: null }]) expect(k(o)).toMatchObject({ gelesen: false, zahl: null, faelle: null });
  });
  it("la même fenêtre que la ville : une semaine plus vieille que 12 semaines ne change rien, quel que soit celui qui la lit", () => {
    const uralt = W("14.09-20.09.26", new Date(2026, 8, 14), [kasten("Ort A", [0, 1, 2])]), q = (weeks) => ({ weeks, wochenFehlend: 0, lnState: {}, durchfuehrung: {}, elkontrolle: {}, nks: [], qualis: null, dokumente: [] });
    expect(k({ weeks: [uralt, ALT, NEU] })).toEqual(k()); expect(qmAudit({ quellen: q([uralt, ALT, NEU]), heute: HEUTE })).toEqual(qmAudit({ quellen: q([ALT, NEU]), heute: HEUTE }));
  });
  it("la ligne de l'app : un bouton, sans date de retard inventée", () => { expect(zeileVon(k().faelle[0], HEUTE)).toMatchObject({ was: "Keine Kontrolle eingetragen", wo: "Ort A", geste: "Kontrolle vorbereiten", bis: null, dringend: false }); });
});

describe("6 · Audit", () => {
  const quellen = { weeks: [ALT, NEU], wochenFehlend: 0, lnState: {}, durchfuehrung: {}, elkontrolle: {}, nks: [], qualis: null, dokumente: [] };
  it("seulement les Baustellen de cette semaine ; ce qui manque est nommé avec les mots de la Audit-Mappe ; ce qui n'est pas mesuré n'est pas « fehlt »", () => {
    const t = qmAudit({ quellen, heute: HEUTE }); expect(t.gelesen).toBe(true); expect(t.faelle.map((f) => f.wo)).toEqual(["Ort A", "Ort C"]); const a = t.faelle.find((f) => f.wo === "Ort A");
    expect(a.warum).toContain("Leistungsnachweis"); expect(a.warum).toContain("Baustellenkontrolle"); expect(a.warum).not.toContain("PSA"); expect(a.warum).toMatch(/^Seit KW 51: /); expect(a.stueck).toBe(a.warum.split(" · ").length);
  });
  it("pas lu", () => { expect(qmAudit({ quellen: null, heute: HEUTE })).toMatchObject({ gelesen: false, zahl: null }); expect(qmAudit({ quellen: { ...quellen, weeks: null }, heute: HEUTE }).gelesen).toBe(false); });
});

describe("7 · Diese Woche in Zahlen", () => {
  const n = (id, am, zu) => ({ id, titel: "Absperrung", erfasstAm: `${am}T08:00:00Z`, ziel: { art: "baustelle", id: "Ort A" }, ...(zu ? { abschluss: { am: `${zu}T08:00:00Z` } } : {}) });
  it("cette semaine à côté de la dernière, avec unité ; la durée seulement s'il y a de quoi", () => {
    const z = qmWoche({ abweichungen: [n("1", "2026-12-22"), n("2", "2026-12-15", "2026-12-21"), n("3", "2026-12-16", "2026-12-18")], heute: HEUTE }).zahlen;
    expect(z.map((x) => [x.wert, x.vorwoche])).toEqual([[1, 2], [1, 1], [1, null], [6, null], [2, null]]); for (const x of z) expect(x.einheit).toBeTruthy();
    expect(qmWoche({ abweichungen: [], heute: HEUTE }).zahlen[3]).toMatchObject({ wert: null, leer: "Diese Woche wurde noch keine Abweichung geschlossen." });
  });
  it("pas lu : aucun nombre", () => { expect(qmWoche({ abweichungen: null, heute: HEUTE })).toMatchObject({ gelesen: false, zahlen: null }); });
});

describe("darfQmWoche : la question ne part que chez qui la base répond (sinon 403 dans la console)", async () => {
  const { darfQmWoche } = await import("../qmVergleich.js");
  it("QM et direction oui, Verwaltung non, un double profil avec QM oui, profil inconnu : la base décide", () => {
    for (const p of ["qm", "chefin", "master", ["verwaltung", "qm"], [], null]) expect(darfQmWoche(p), String(p)).toBe(true);
    for (const p of ["verwaltung", ["lohn"], ["verwaltung", "fuhrpark"]]) expect(darfQmWoche(p), String(p)).toBe(false);
  });
});
