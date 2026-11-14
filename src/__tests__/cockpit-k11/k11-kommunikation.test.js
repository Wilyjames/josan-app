// ============================================================
//  COCKPIT-TEST · KAPITEL 11 — Kommunikation, Aufgaben und Assistent.
//
//  Ein `it` je Prüfpunkt K11.n aus docs/COCKPIT-TEST/ERGEBNIS-k3-k11.md.
//  Quelle: Josan-Cockpit-Beschreibung (29.10.2026), Seite 11. Die Welt ist
//  erfunden; geprüft wird die Logik, die das Schirmbild trägt.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { maSchichten, chatAbteilungenFuer, darfAbteilungChat, abteilungEmpfaenger } from "../../modules/chat/logic.js";
import { sichtbarFuer, leserTokens, aushaengeZuBestaetigen, anschlagEmpfaenger } from "../../modules/anschlaege/logic.js";
import { aktionenFuer, gruppiere, istOffen, sicheresZiel, tieflinkLesen } from "../../modules/notifications/logic.js";
import { schichtZuweisungNotif, schichtAenderungNotif, materialRueckgabeFaelligNotif } from "../../modules/notifications/ereignisse.js";
import { autoTodos, neueVorschlaege, vorschlaegeFuer } from "../../modules/todo/logic.js";
import { ueberwachung } from "../../modules/koordination/logic.js";
import { lesen } from "../../lib/assistent/grammatik.js";
import { planSchichtVorbereiten, planSchreibenTuer } from "../../lib/assistent/planTuer.js";
import { dikatVerfuegbar, dikatErlaubt, dikatErlauben, diktatGrund } from "../../modules/assistent/stimme.js";

const JETZT = new Date(2026, 9, 7, 9, 0, 0);
const zelle = (o = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
const woche = () => ({
  tag: "2026-KW41", monday: "2026-10-05",
  blocks: [{
    addr: "", rechnr: "",
    titles: ["Kandel", "Kandel", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Infrago", status: "" })),
    pers: [
      { perDay: Array(7).fill(null).map(() => zelle({ funktion: "150 SA" })) },
      { perDay: Array(7).fill(null).map((_, t) => zelle({ funktion: "250 BÜP", gemeldet: t === 1 ? "Malik Sow" : "", maId: t === 1 ? "m2" : "" })) },
    ],
    mat: [],
  }],
});
const STAMM = { mitarbeiter: [{ id: "m1", name: "Alain Nguemnang" }, { id: "m2", name: "Malik Sow" }, { id: "m3", name: "Bea Kurz" }] };
const ja = () => ({ erlaubt: true, gruende: [] });
const ARGS = { was: "plane", person: "Alain Nguemnang", ort: "Kandel", funktion: "SA", zeit: { iso: "2026-10-06" } };

describe("Chat und Schwarzes Brett", () => {
  it("K11.1 Schichtchat: nur das eingesetzte Team hat den Faden seiner Schicht", () => {
    const data = { weeks: [woche()] };
    const malik = maSchichten(data, "Malik Sow", new Date(2026, 9, 5));
    expect(malik.map((s) => s.id)).toEqual(["s_2026-kw41_b0_t1"]);
    expect(maSchichten(data, "Bea Kurz", new Date(2026, 9, 5))).toEqual([]);
  });

  it("K11.2 Büro-Kanal: das zuständige Büro liest und antwortet, ein fremdes nicht; die Glocke geht nur an das Büro", () => {
    expect(chatAbteilungenFuer("lohn").map((a) => a.id)).toEqual(["lohn"]);
    expect(darfAbteilungChat("lohn", "lohn")).toBe(true);
    expect(darfAbteilungChat("kraftstoff", "lohn")).toBe(false);
    expect(abteilungEmpfaenger("a_lohn_malik-sow", null)).toEqual(["lohn"]);
  });

  it("K11.3 Aushang gezielt: ein Aushang für Sakras erreicht keinen anderen Mitarbeiter", () => {
    const a = { id: "x", zielgruppe: "sakra" };
    expect(sichtbarFuer(a, leserTokens({ istSakra: true }))).toBe(true);
    expect(sichtbarFuer(a, leserTokens({ istSakra: false }))).toBe(false);
  });

  it("K11.4 Lesebestätigung: offen bis gelesen, nach Änderung wieder offen", () => {
    const a = { id: "a1", titel: "TEST-COCKPIT Aushang", zielgruppe: "alle", ts: "2026-10-01T08:00:00Z" };
    const leser = { id: "m1", art: "mitarbeiter" };
    const offen = aushaengeZuBestaetigen({ items: [a] }, {}, leser, { jetzt: JETZT });
    expect(offen.map((x) => x.grund)).toEqual(["neu"]);
    const gelesen = { a1: { "ma:m1": "2026-10-02T08:00:00Z", m1: "2026-10-02T08:00:00Z" } };
    expect(aushaengeZuBestaetigen({ items: [a] }, gelesen, leser, { jetzt: JETZT })).toEqual([]);
    const geaendert = { ...a, inhaltGeaendertAm: "2026-10-03T08:00:00Z" };
    expect(aushaengeZuBestaetigen({ items: [geaendert] }, gelesen, leser, { jetzt: JETZT }).map((x) => x.grund)).toEqual(["geaendert"]);
  });

  it("K11.5 Empfängerkreis: ein Aushang an die Disposition klingelt bei keinem Mitarbeiter", () => {
    const an = anschlagEmpfaenger({ zielgruppe: "dispo" }, { mitarbeiter: [{ id: "m1" }], droles: ["lohn", "chefin"] });
    expect(an.sort()).toEqual(["dispo:chefin", "dispo:lohn"]);
  });
});

describe("Benachrichtigungen mit Ziel", () => {
  it("K11.6 Neue und geänderte Schicht landen in der Glocke des Mitarbeiters, mit Ziel im Plan", () => {
    const n = schichtZuweisungNotif("m1", "Kandel", { wi: 0, block: 0, tag: 1 });
    const g = schichtAenderungNotif("m1", "Kandel", { wi: 0, block: 0, tag: 1 });
    expect([n.an, n.typ, n.ziel.tab]).toEqual(["ma:m1", "schicht_zuweisung", "plan"]);
    expect([g.an, g.typ, g.ziel.tab]).toEqual(["ma:m1", "schicht_aenderung", "plan"]);
  });

  it("K11.7 Offene Bestätigung: die Schicht-Glocke bietet Bestätigen und bleibt offen", () => {
    const n = { ...schichtZuweisungNotif("m1", "Kandel", { wi: 0, block: 0, tag: 1 }), id: "n1" };
    expect(aktionenFuer(n, { now: new Date(2026, 9, 1) }).map((a) => a.kind)).toContain("bestaetigen");
    expect(istOffen(n)).toBe(true);
    //  K11.7 · 30.10.2026 — OHNE SCHICHT-ZIEL KEIN « BESTÄTIGEN ».
    //  Die Server-Glocke (Trigger `trg_70_benachrichtigung`) trägt KEIN ziel:
    //  ein « Bestätigen » quittierte dort nur die Glocke (App.jsx:19848), nie
    //  die Schicht. Ohne Schicht-Ziel also nur « Im Plan öffnen ».
    for (const typ of ["schicht_zuweisung", "schicht_aenderung"]) {
      const srv = { id: "srv1", an: "ma:m1", typ, prioritaet: "wichtig", titel: "Neue Schicht am 24.09.2026", ziel: null };
      const a = aktionenFuer(srv, { now: new Date(2026, 9, 1) });
      expect(a.map((x) => x.kind), typ).not.toContain("bestaetigen");
      expect(a.map((x) => x.kind), typ).not.toContain("ablehnen");
      expect(a.find((x) => x.prim)).toMatchObject({ kind: "nav", label: "Im Plan öffnen", ziel: { tab: "plan" } });
    }
    //  Mit Schicht-Ziel bleibt alles wie bisher.
    expect(aktionenFuer(n, { now: new Date(2026, 9, 1) }).filter((x) => x.prim).map((x) => x.kind)).toEqual(["bestaetigen"]);
  });

  it("K11.8 Fehlender Beleg: die Mahnung an den Mitarbeiter führt zum Hochladen, nicht zur Büro-Ansicht", () => {
    //  Genau die Glocke, die `kraftstoffRepository.erinnern` an den Mitarbeiter sendet.
    const n = { id: "beleg-fehlt:b1", an: "ma:m1", typ: "tankbeleg_fehlt", prioritaet: "wichtig",
      titel: "Tankbeleg fehlt — bitte einreichen", ziel: { tab: "antr" } };
    const prim = aktionenFuer(n, { now: JETZT }).find((a) => a.prim);
    expect(prim.kind).toBe("nav");
    expect(prim.ziel && prim.ziel.tab).toBe("antr");
    expect(prim.label).not.toBe("Mitarbeiter erinnern");
    //  Im Büro bleibt der Erinnerungs-Knopf.
    const buero = aktionenFuer({ id: "k1", an: "dispo:kraftstoff", typ: "tankbeleg_fehlt", prioritaet: "wichtig" }, { now: JETZT });
    expect(buero[0]).toMatchObject({ label: "Mitarbeiter erinnern", ziel: { view: "fuel" } });
  });

  it("K11.9 Anstehende Rückgabe: an den Träger, mit Ziel im Material", () => {
    const n = materialRueckgabeFaelligNotif("m1", { artikel: "Helm", menge: 1, baustelle: "Kandel" });
    expect([n.an, n.typ, n.ziel.tab]).toEqual(["ma:m1", "material_rueckgabe_faellig", "material"]);
  });

  it("K11.10 Prioritäten: kritisch vor wichtig, Info getrennt", () => {
    const { zuErledigen, infos } = gruppiere([
      { id: "w", prioritaet: "wichtig", created_at: "2026-10-02" },
      { id: "i", prioritaet: "info", created_at: "2026-10-03" },
      { id: "k", prioritaet: "kritisch", created_at: "2026-10-01" },
    ]);
    expect(zuErledigen.map((n) => n.id)).toEqual(["k", "w"]);
    expect(infos.map((n) => n.id)).toEqual(["i"]);
  });

  it("K11.11 Ziel: ein Klick führt nur auf ein Schirmbild, das das Profil öffnen darf; der Push-Link öffnet die Glocke", () => {
    const z = sicheresZiel({ an: "dispo:kraftstoff", ziel: { view: "fuel" } }, { art: "dispo", drole: "kraftstoff" });
    expect(z.view).toBe("fuel");
    const fremd = sicheresZiel({ an: "dispo", ziel: { view: "diagnose" } }, { art: "dispo", drole: "kraftstoff" });
    expect(fremd.view).not.toBe("diagnose");
    expect(tieflinkLesen("https://x.invalid/?notif=abc")).toMatchObject({ id: "abc" });
  });
});

describe("Aufgaben und Kompass", () => {
  it("K11.12 Kompass führt Auffälligkeiten zusammen und gibt jedem Büro seine", () => {
    const d = autoTodos({ belegeFehlen: [{ id: "b1", mitarbeiter: "TEST", datum: "2026-10-06" }], lnOffen: [{ id: "l1", baustelle: "Kandel", datum: "2026-10-06" }] }, JETZT);
    expect(d.map((x) => x.besitzerRolle).sort()).toEqual(["kraftstoff", "lnb"]);
    expect(vorschlaegeFuer(d, "kraftstoff").map((x) => x.refId)).toEqual(["b1"]);
  });

  it("K11.13 Ein Hinweis wird erst durch Übernahme eine Aufgabe, mit Termin am Ereignis", () => {
    const [d] = autoTodos({ belegeFehlen: [{ id: "b1", datum: "2026-10-06" }] }, JETZT);
    expect(d.quelle).toBe("auto_vorschlag");
    expect(d.fristAusEreignis).toBe(true);
    expect(d.deadline.slice(0, 10)).toBe("2026-10-07");
    expect(neueVorschlaege([d], [])).toHaveLength(1);
    expect(neueVorschlaege([d], [{ ...d, id: "t1" }])).toHaveLength(0);
  });

  it("K11.14 Die koordinierende Stelle sieht offene, überfällige und unbeantwortete Zuweisungen", () => {
    const u = ueberwachung([
      { id: "t1", quelle: "zugewiesen", status: "zugewiesen", zugewiesenVon: "teamleiter", deadline: "2026-10-01T00:00:00Z" },
      { id: "t2", quelle: "zugewiesen", status: "in_arbeit", zugewiesenVon: "teamleiter", organisationStatus: "akzeptiert" },
      { id: "t3", quelle: "selbst", status: "offen" },
    ], JETZT);
    expect(u.map((t) => t.id).sort()).toEqual(["t1", "t2"]);
    const t1 = u.find((t) => t.id === "t1");
    expect([t1.offen, t1.ueberfaellig, t1.organisationOffen]).toEqual([true, true, true]);
    expect(u.find((t) => t.id === "t2").organisationOffen).toBe(false);
  });
});

describe("Der Josan-Assistent", () => {
  it("K11.15 Erkennung und Formulierung sind lokal: kein Netzaufruf in lib/assistent", () => {
    const dir = fileURLToPath(new URL("../../lib/assistent/", import.meta.url));
    for (const f of ["grammatik.js", "formulierung.js", "planTuer.js"]) {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      expect(src, f).not.toMatch(/\bfetch\s*\(|supabase|XMLHttpRequest|functions\.invoke/);
    }
  });

  it("K11.16 Verstehen und Finden: « Wo finde ich die Tankbelege? » wird als Zeigen der Tankbelege gelesen", () => {
    const l = lesen("Wo finde ich die Tankbelege?");
    expect([l.verb, l.objekt]).toEqual(["zeig", "tankbeleg"]);
  });

  it("K11.17 Planungsauftrag: Vorschau schreibt nichts, ohne ausdrückliches Ja wird nichts geschrieben", async () => {
    const w = woche();
    const vor = JSON.stringify(w);
    const r = planSchichtVorbereiten({ weeks: [w], args: ARGS, stammdaten: STAMM, darf: ja, jetzt: JETZT });
    expect(r.ok).toBe(true);
    expect(JSON.stringify(w)).toBe(vor);
    let schreib = 0;
    const tuer = planSchreibenTuer({ weeks: () => [w], anzeige: () => 0, stammdaten: () => STAMM, darf: ja, jetzt: () => JETZT,
      updateWeek: () => { schreib += 1; }, logEreignis: async () => {}, sende: null });
    await expect(tuer({ ...ARGS })).rejects.toMatchObject({ code: "ohne_freigabe" });
    expect(schreib).toBe(0);
  });

  it("K11.18 Ohne passende Voraussetzung (Qualifikation, Doppelbelegung) wird nicht geplant", () => {
    const w = woche();
    const nein = () => ({ erlaubt: false, gruende: [{ code: "quali", text: "Qualifikation fehlt." }] });
    expect(planSchichtVorbereiten({ weeks: [w], args: ARGS, stammdaten: STAMM, darf: nein, jetzt: JETZT }).refus.code).toBe("quali");
    const doppelt = planSchichtVorbereiten({ weeks: [w], args: { ...ARGS, person: "Malik Sow" }, stammdaten: STAMM, darf: ja, jetzt: JETZT });
    expect(doppelt.refus.code).toBe("doppelt");
  });

  it("K11.19 Der Planungsweg besetzt nur eine freie Zeile, keine neue Schicht und keine neue Zeile", () => {
    const w = woche();
    expect(planSchichtVorbereiten({ weeks: [w], args: { ...ARGS, zeit: { iso: "2026-10-08" } }, stammdaten: STAMM, darf: ja, jetzt: JETZT }).refus.code).toBe("keine_schicht");
    expect(planSchichtVorbereiten({ weeks: [w], args: { ...ARGS, funktion: "BÜP" }, stammdaten: STAMM, darf: ja, jetzt: JETZT }).refus.code).toBe("keine_zeile");
    const r = planSchichtVorbereiten({ weeks: [w], args: ARGS, stammdaten: STAMM, darf: ja, jetzt: JETZT });
    expect([r.bi, r.pi]).toEqual([0, 0]);
    expect(w.blocks).toHaveLength(1);
    expect(w.blocks[0].pers).toHaveLength(2);
  });

  it("K11.20 Sprache: Diktat nur mit Browser-API und Freigabe; ein verweigertes Mikrofon wird benannt", () => {
    expect(dikatVerfuegbar({})).toBe(false);
    expect(dikatVerfuegbar({ webkitSpeechRecognition: function () {} })).toBe(true);
    const mem = new Map();
    const sp = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
    expect(dikatErlaubt(sp)).toBe(false);
    dikatErlauben(sp, true);
    expect(dikatErlaubt(sp)).toBe(true);
    expect(diktatGrund("fehler:not-allowed")).toBe("diktat_verweigert");
    expect(diktatGrund("fehler:audio-capture")).toBe("diktat_kein_mikro");
  });
});
