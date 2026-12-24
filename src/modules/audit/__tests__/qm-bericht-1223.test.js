// QM-LEITWERK, 24.12.2026 : « Wochenbericht erstellen » et « Kontrolle jetzt machen ». Données inventées.
import { afterEach, describe, expect, it, vi } from "vitest";
import { berichtBlatt, berichtWoche, qmBericht } from "../qmBericht.js";
import { berichtSehen, berichtWeg, kontrolleZiel } from "../abweichungVorlage.js";
import { qmLeitwerk } from "../qmLeitwerk.js";
import { qmKontrollen, qmWoche } from "../qmTeile2.js";
import { qmForm } from "../../planspielFassung/direkt/form/qm.js";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { phaseCStand, phaseCZuruecksetzen } from "../../../lib/phasec.js";
import { pdfBytes } from "../../../lib/export/pdf.js";

const HEUTE = "2026-12-23", kasten = (name, tage) => ({ titles: Array(7).fill(name), days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { uhrzeit: "07:00-15:00", kunde: "Kunde", anr: "" } : {})) });
const WEEK = { tag: "21.12-27.12.26", monday: new Date(2026, 11, 21), blocks: [kasten("Ort A", [0, 2]), kasten("Ort B", [0, 3]), kasten("Ort C", [0])] };
const kontrollen = qmKontrollen({ weeks: [WEEK], elkontrolle: {}, dokumente: [], heute: HEUTE }), von = (wo) => kontrollen.faelle.find((f) => f.wo === wo);
const E = (id, regel, daten, frist) => ({ id: `kompass:${regel}:${id}`, regel, titel: regel, daten, ziel: { view: "plan" }, frist, schwere: "rot", besitzer: "einsatzleiter", quelle: "Test" });
const lw = (l) => qmLeitwerk(l, { heute: HEUTE, abweichungen: [] });
const text = (d) => JSON.stringify(d.bloecke);

describe("Wochenbericht", () => {
  const woche = qmWoche({ abweichungen: [], heute: HEUTE });
  it("la semaine, son nom de fichier, les nombres de l'écran, aucun nom de personne", () => {
    expect(berichtWoche(HEUTE)).toEqual({ kw: 52, jahr: 2026, von: "2026-12-21", bis: "2026-12-27" });
    const q = lw(Array.from({ length: 12 }, (_, i) => E(i, "pflicht_vor_einsatz", { person: "Quinn Schablone", baustelle: "Ort A", tag: "2026-12-24" }, "2026-12-22"))), d = qmBericht({ leitwerk: q, weitere: [kontrollen, woche], heute: HEUTE, stand: "14:05" });
    expect(d).toMatchObject({ titel: "Wochenbericht Qualität, KW 52/2026", dateiname: "Wochenbericht-Qualitaet_KW52-2026.pdf" }); expect(text(d)).not.toContain("Quinn"); expect(text(d)).toContain(q.satz);
    expect(d.bloecke.find((b) => b.typ === "kpis").kpis.map((k) => k.wert)).toEqual([String(q.n), String(q.ue)]); const teil1 = q.teile.find((t) => t.teil === 1), tab = d.bloecke.find((b) => b.typ === "tabelle" && b.titel === teil1.name);
    expect(tab.zeilen).toHaveLength(Math.min(10, teil1.zahl)); if (teil1.zahl > 10) expect(text(d)).toContain("in der App: QM-Übersicht");
    expect(text(d)).not.toContain("Nicht vollständig");
  });
  it("une partie pas lue s'écrit « nicht gelesen », jamais 0, et le rapport le dit en tête", () => {
    const ng = qmKontrollen({ weeks: null, heute: HEUTE }), d = qmBericht({ leitwerk: qmLeitwerk(null, { heute: HEUTE, abweichungen: null }), weitere: [ng, qmWoche({ abweichungen: null, heute: HEUTE })], heute: HEUTE });
    expect(text(d)).toContain("Nicht vollständig"); expect(text(d)).toContain("Kontrollen auf der Baustelle"); for (const z of d.bloecke.find((b) => b.typ === "tabelle" && b.kopf[0] === "Teil").zeilen) expect(z.slice(1)).toEqual(["nicht gelesen", "–"]);
    expect(d.bloecke.find((b) => b.typ === "kpis").kpis.map((k) => k.wert)).toEqual(["nicht gelesen", "nicht gelesen"]);
    expect(text(qmBericht({ leitwerk: lw([]), weitere: [kontrollen, woche], heute: HEUTE, laedt: true }))).toContain("noch Fälle gelesen");
  });
  it("il devient un vrai PDF ; la feuille demande un Ja", async () => {
    const o = await pdfBytes(qmBericht({ leitwerk: lw([]), weitere: [kontrollen, woche], heute: HEUTE })); expect(new TextDecoder("latin1").decode(o.slice ? o.slice(0, 5) : new Uint8Array(o).slice(0, 5))).toBe("%PDF-");
    expect(berichtBlatt({ leitwerk: lw([]), heute: HEUTE })).toMatchObject({ was: "Wochenbericht KW 52 erstellen?", geste: "PDF herunterladen" });
  });
});

describe("Kontrolle jetzt machen", () => {
  afterEach(() => { phaseCZuruecksetzen(); berichtWeg(); });
  it("la Schicht d'aujourd'hui, sinon la prochaine, sinon la dernière", () => {
    expect(von("Ort A")).toMatchObject({ tun: "Kontrolle jetzt machen", kontrolle: { kasten: "21.12-27.12.26|0", tag: 2, jetzt: true } });
    expect(von("Ort B")).toMatchObject({ tun: "Kontrolle vorbereiten", kontrolle: { kasten: "21.12-27.12.26|1", tag: 3, jetzt: false } });
    expect(von("Ort C")).toMatchObject({ tun: "Kontrolle vorbereiten", kontrolle: { kasten: "21.12-27.12.26|2", tag: 0, jetzt: false } });
  });
  it("la ville reçoit le Kasten et le jour, et l'app ouvre ce Bogen après son écran", () => {
    const D = qmForm(lw([]), { s: String, bsI: () => -1, maI: () => -1, schirm: () => "Postfach", offen: () => true, weg: () => "/postfach", zwei: { teile: [kontrollen] } }); expect(D.t2[0].l.find((f) => f.wo === "Ort A").ko).toEqual(["21.12-27.12.26|0", 2, 1]);
    const ziel = vi.fn(() => true), hand = () => ({ weeks: [], ziel }), qm = { tun: "kontrolle", ...von("Ort A").kontrolle };
    expect(gesteOeffnen({ pfad: "/postfach", qm }, {}, hand)).toBe(""); expect(ziel).toHaveBeenCalledWith({ view: "postfach" }); expect(phaseCStand()).toMatchObject({ schirm: "kontrolle", baustelleKey: "21.12-27.12.26|0", tag: 2, jetzt: true });
  });
  it("un écran refusé, un Kasten ou un jour illisible : aucun Bogen", () => {
    const zu = () => ({ weeks: [], ziel: () => false }), auf = () => ({ weeks: [], ziel: () => true });
    expect(gesteOeffnen({ pfad: "/postfach", qm: { tun: "kontrolle", ...von("Ort A").kontrolle } }, {}, zu)).toBe("nicht_offen"); expect(phaseCStand()).toBe(null);
    for (const x of [{ kasten: "x", tag: 1 }, { kasten: "21.12-27.12.26|0", tag: 7 }, { kasten: "21.12-27.12.26|0", tag: "1" }, {}]) { expect(kontrolleZiel(x)).toBe(null); expect(gesteOeffnen({ pfad: "/postfach", qm: { tun: "kontrolle", ...x } }, {}, auf)).toBe("ziel_ungueltig"); }
    expect(phaseCStand()).toBe(null);
  });
  it("le vœu du Wochenbericht : posé quand l'écran s'ouvre, ôté quand il est refusé", () => {
    expect(gesteOeffnen({ pfad: "/qmcockpit", qm: { tun: "wochenbericht" } }, {}, () => ({ weeks: [], ziel: () => false }))).toBe("nicht_offen"); expect(berichtSehen()).toBe(false);
    expect(gesteOeffnen({ pfad: "/qmcockpit", qm: { tun: "wochenbericht" } }, {}, () => ({ weeks: [], ziel: () => true }))).toBe(""); expect(berichtSehen()).toBe(true);
  });
});

describe("24.12. : le Bogen, quand le profil ne peut pas le créer", () => {
  it("le QM sans la clé : les profils qui le peuvent, par leur nom ; avec la clé, ou pour qui peut : rien à dire", async () => {
    const { bogenAndereLegen, kontrolleVorbereitenSetzen } = await import("../../../lib/dokument/kontrolleVorbereitenTuer.js"), { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
    try {
      kontrolleVorbereitenSetzen(false); setVerlaufAkteur({ name: "Person Übung", drole: "qm" }); const l = bogenAndereLegen(); expect(l).toContain("Geschäftsführung"); expect(l.join()).not.toMatch(/chefin|undefined/);
      setVerlaufAkteur({ name: "Person Übung", drole: "chefin" }); expect(bogenAndereLegen()).toBe(null); setVerlaufAkteur({ name: "Person Übung", drole: "qm" }); kontrolleVorbereitenSetzen(true); expect(bogenAndereLegen()).toBe(null);
    } finally { kontrolleVorbereitenSetzen(null); setVerlaufAkteur(null); }
  });
});
