// MA-1 · 23.12.2026 — son Lohn dans « Alles, was über dich läuft » : les états, qui est dran, et jamais un « pas là » pour un « pas lu ». DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { lohnFaeden, istLage, vormonat, monatZaehlen, PROFIL_LOHN } from "../../modules/zwillingMa/lohnEigen.js";
import { lohnTage } from "../../modules/zwillingMa/quellen.js";
import { lohnVoll, normSd } from "../../lib/lohn.js";
import { emptyBlock, setDurchfuehrung, weekEinsaetze } from "../../lib/woche.js";
import { ketteBauen } from "../../modules/zwillingMa/kette.js";
import { maKetteOhneLohnwort } from "../../modules/zwillingMa/maWortfilter.js";
import { wirdGeprueft } from "../../modules/maDesign2/stunden/Stunden.jsx";

const HEUTE = "2026-12-23", ok = { st: "ok", von: "07:00", bis: "15:00" }, offen = { st: "offen", von: "07:00", bis: "15:00", meldung: { von: "07:00", bis: "15:00" } }, nein = { st: "abgelehnt", von: "07:00", bis: "15:00" };
const t = (datum, ist = ok) => ({ datum, ist }), NOV = [t("2026-11-02"), t("2026-11-03")];
const lauf = (d) => lohnFaeden({ tage: NOV, abrechnungen: [], stand: { "2026-11": "offen", "2026-12": "offen" }, ...d }, { heute: HEUTE });
const f = (l, id) => l.find((x) => x.id === id);

describe("l'état d'une Ist-Zeit est celui de l'écran Stunden", () => {
  it("fehlt, abgelehnt, in Prüfung, erfasst", () => {
    expect([null, nein, offen, ok].map(istLage)).toEqual(["fehlt", "abgelehnt", "pruef", "erfasst"]);
    for (const roh of [null, nein, offen, ok, { st: "offen", von: "07:00", bis: "15:00" }, { ...ok, geprueft: { rolle: "lohn", am: "x" } }, { st: "offen", von: "07:00", bis: "15:00", geprueft: { rolle: "lohn", am: "x" } }])
      expect([JSON.stringify(roh), istLage(roh) === "pruef"]).toEqual([JSON.stringify(roh), wirdGeprueft({ istFuer: () => roh }, {})]);
  });
  it("seulement les Schichten passées, dans leur mois ; janvier vient après décembre", () => {
    expect(monatZaehlen([t("2026-12-22"), t(HEUTE), t("2026-12-24"), t("2026-11-30")], "2026-12", HEUTE).alle).toBe(1);
    expect(vormonat("2027-01-05")).toBe("2026-12"); expect(vormonat(HEUTE)).toBe("2026-11");
  });
});

describe("le mois passé", () => {
  it("complet et ouvert : la Lohnbuchhaltung est dran ; aucune date promise", () => {
    const x = f(lauf(), "lohn:monat:2026-11");
    expect(x).toMatchObject({ titel: "Stunden November 2026", detail: "2 Schichten, 2 erfasst", zustand: "Monat noch nicht abgeschlossen", am: "buero", wer: "Lohnbuchhaltung" });
    expect(x.grund).toBe("Danach kommt deine Abrechnung. Sobald sie da ist, steht sie in deinem Profil.");
  });
  it("une Ist-Zeit fehlt : c'est à lui, avec le chemin", () => {
    expect(f(lauf({ tage: [...NOV, t("2026-11-04", null)] }), "lohn:monat:2026-11")).toMatchObject({ detail: "3 Schichten, 2 erfasst, 1 ohne Ist-Zeit", zustand: "eine Ist-Zeit fehlt", am: "ma", geste: { ziel: { tab: "stunden" } } });
    expect(f(lauf({ tage: [t("2026-11-04", null), t("2026-11-05", nein)] }), "lohn:monat:2026-11").zustand).toBe("2 Ist-Zeiten fehlen");
    expect(f(lauf({ tage: [t("2026-11-05", nein)] }), "lohn:monat:2026-11")).toMatchObject({ zustand: "eine Ist-Zeit abgelehnt", am: "ma" });
    expect(f(lauf({ tage: [t("2026-11-04", nein), t("2026-11-05", nein)] }), "lohn:monat:2026-11").zustand).toBe("2 Ist-Zeiten abgelehnt");
  });
  it("en Prüfung ; abgeschlossen sans Abrechnung ; verrou pas lu", () => {
    expect(f(lauf({ tage: [t("2026-11-04", offen)] }), "lohn:monat:2026-11")).toMatchObject({ zustand: "wird geprüft", am: "buero" });
    expect(f(lauf({ stand: { "2026-11": "zu" }, tage: [t("2026-11-04", null)] }), "lohn:monat:2026-11")).toMatchObject({ titel: "Lohnabrechnung November 2026", zustand: "Monat abgeschlossen, Abrechnung noch nicht da", am: "buero" });
    expect(f(lauf({ stand: {} }), "lohn:monat:2026-11")).toMatchObject({ zustand: "Abschluss nicht gelesen", am: null });
  });
  it("l'Abrechnung est là : elle remplace le mois, et mène au Profil", () => {
    const l = lauf({ abrechnungen: [{ monat: "2026-10", fileId: "a", ts: "2026-11-05" }, { monat: "2026-11", fileId: "b", ts: "2026-12-05T08:00:00Z" }] });
    expect(l.map((x) => x.id)).toEqual(["lohn:da:2026-11"]); expect(l[0]).toMatchObject({ titel: "Lohnabrechnung November 2026", zustand: "ist da", geste: { ziel: { profil: PROFIL_LOHN } } });
    expect(lauf({ abrechnungen: [{ monat: "2026-11", fileId: "", ts: "" }] })[0].zustand).toBe("Datei nicht mehr vorhanden");
  });
});

describe("une Schicht que la paie retient (ni constat, ni Ist-Zeit libérée) ne compte pas le plan", () => {
  const satz = (ist, offen) => f(lauf({ tage: [NOV[0], { ...t("2026-11-03", ist), konstatOffen: offen }] }), "lohn:monat:2026-11").grund;
  it("sans Ist-Zeit, refusée ou en Prüfung", () => {
    for (const ist of [null, nein]) expect(satz(ist, true)).toBe("Eine Schicht ohne gültige Ist-Zeit zählt erst, wenn das Büro sie geprüft hat. Ist der Monat abgeschlossen, kannst du sie nicht mehr eintragen.");
    expect(satz(offen, true)).toBe("Eine Schicht zählt erst, wenn das Büro sie geprüft hat.");
  });
  it("la source dit ce que la paie fait : retenue sans constat, payée avec un constat ou une Ist-Zeit libérée", () => {
    const b = emptyBlock(), leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }; b.titles[0] = "Probe Nord"; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:30", kunde: "K" };
    b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d ? leer : { ...leer, funktion: "100 SI", gemeldet: "Mia Erfunden", maId: "m1" })) }];
    const w = { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] }, sd = normSd({ mitarbeiter: [{ id: "m1", name: "Mia Erfunden" }], loehne: { m1: { std: 20 } } });
    const bild = (ist = {}) => { const e = weekEinsaetze(w)[0], x = lohnTage([w], ist, () => true)[0]; return [x.datum, x.konstatOffen, lohnVoll(sd, e, new Date(2026, 10, 2, 12), x.ist).total > 0]; };
    try {
      setDurchfuehrung({}); const id = weekEinsaetze(w)[0].id;
      expect(bild()).toEqual(["2026-11-02", true, false]); expect(bild({ [id]: offen })).toEqual(["2026-11-02", true, false]); expect(bild({ [id]: ok })).toEqual(["2026-11-02", false, true]);
      setDurchfuehrung({ "02.11-08.11.26_mia erfunden": { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } } }); expect(bild()).toEqual(["2026-11-02", false, true]);
    } finally { setDurchfuehrung({}); }
  });
  it("avec un constat : les phrases d'hier", () => {
    expect(satz(null, false)).toBe("Bis du sie einträgst, zählt der Plan. Ist der Monat abgeschlossen, kannst du sie nicht mehr eintragen.");
    expect(satz(offen, false)).toBe("Bis zur Prüfung zählt der Plan.");
  });
});

describe("pas lu n'est pas « pas là »", () => {
  it("Abrechnungen ou heures pas lues : c'est dit", () => {
    expect(f(lauf({ abrechnungen: null }), "lohn:ungelesen").zustand).toBe("nicht gelesen");
    expect(lauf({ tage: null }).map((x) => x.id)).toEqual(["lohn:stunden-ungelesen"]);
    // S4 (MA-RECETTE, 24.12.) : la lecture tombe et le mois est fermé — l'Abrechnung était peut-être là, on ne dit pas « noch nicht da »
    const zu = f(lauf({ abrechnungen: null, stand: { "2026-11": "zu" } }), "lohn:monat:2026-11");
    expect(zu).toMatchObject({ titel: "Stunden November 2026", zustand: "Monat abgeschlossen", am: null, wer: null, grund: null });
    expect(JSON.stringify(lauf({ abrechnungen: null, stand: { "2026-11": "zu" } }))).not.toMatch(/nicht da/);
  });
  it("personne sans Schicht : aucune ligne inventée", () => { expect(lauf({ tage: [] })).toEqual([]); });
});

describe("dans la chaîne", () => {
  const q = { lohn: { ok: true, daten: { tage: NOV, abrechnungen: [], stand: { "2026-11": "offen" } } } }, ma = { id: "m1", name: "Anna Muster" };
  it("sa vue seulement, et seulement si l'hôte l'a lu ; ses mots restent", () => {
    const k = maKetteOhneLohnwort(ketteBauen({ ma, heute: HEUTE, sicht: "ma", quellen: q }), { an: true }), b = k.bereiche.find((x) => x.bereich === "lohn");
    expect(b.titel).toBe("Lohn"); expect(b.faeden[0].wer).toBe("Lohnbuchhaltung");
    expect(ketteBauen({ ma, heute: HEUTE, sicht: "buero", quellen: q }).bereiche.some((x) => x.bereich === "lohn")).toBe(false);
    expect(ketteBauen({ ma, heute: HEUTE, sicht: "ma", quellen: {} }).bereiche.some((x) => x.bereich === "lohn")).toBe(false);
    expect(JSON.stringify(b)).not.toMatch(/€|betrag/);
  });
});
