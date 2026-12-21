// ============================================================
//  QCM LOS-N2 · Q-140 (ID N1) — « Urgence sur chantier : prévenir aussi le
//  Sakra ». Antwort des Inhabers: « a) Oui, lot séparé ».
//
//  DER BEFUND AUF DER BASIS. `maMeldungSenden(repo,"notfall",…)` (W1-g,
//  `modules/notifications/maMeldung.js`) läutet NUR bei den Profilen, die
//  `schreiben.plan` halten — der Einsatzleitung. Der Sakra, der Chef DIESER
//  Baustelle und der einzige Mensch, der in Minuten vor Ort sein kann, erfährt
//  vom Notfall seines Kollegen nichts. Er steht im Plan derselben Schicht;
//  `woche.js#sakraOf` ist die Autorität des Hauses darüber, wer er ist.
//
//  WAS DIE ANTWORT VERLANGT, UND NUR DAS. „Urgence“ — also allein der
//  Notfall. Problem und Absage bleiben, wie sie sind. Der Teamleiter bleibt
//  ebenfalls draußen: Q-141 (N2) sagt « Laisser ; vous pouvez rendre le droit
//  à l'écran Droits » — ein Recht am Rechte-Schirm, keine Glocke im Code.
//
//  KEINE ECHTEN NAMEN. Die Personen dieser Bank sind erfunden.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { setRechteZeilen, setRechteKatalog } from "../../lib/rechteSpeicher.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { DISPO_PLAN_SCHREIBT } from "../../lib/roles.js";
import * as M from "../../modules/notifications/maMeldung.js";
import * as S from "../../modules/notifications/notfallSakra.js";
import { quelle, appAllein } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

afterEach(() => { setRechteZeilen([]); setRechteKatalog(null); setVerlaufAkteur(null); });

// ------------------------------------------------------------
//  Das Jahrzehnt der Bank: Montag 23.11.2026, Dienstag ist Tag 1.
// ------------------------------------------------------------
const MONTAG = new Date(2026, 10, 23);
const DIENSTAG_MITTAG = new Date(2026, 10, 24, 12, 0, 0);

const zelle = (name, maId, funktion) => ({ gemeldet: name, maId, funktion });
const person = (name, maId, funktion, tag = 1) => ({
  name, perDay: Array.from({ length: 7 }, (_, d) => (d === tag ? zelle(name, maId, funktion) : {})),
});

/** Eine Woche mit EINEM Kasten am Dienstag: ein Sakra (150) und zwei Helfer. */
function woche({ sakra = ["Sakra Eins", "ma-sakra", "150 SAKRA"], weitere = [] } = {}) {
  return {
    tag: "23.11-29.11.26", monday: MONTAG.toISOString(),
    blocks: [{
      titles: ["", "Baustelle Nord", "", "", "", "", ""],
      days: Array.from({ length: 7 }, (_, d) => (d === 1 ? { uhrzeit: "07:00-16:00" } : {})),
      pers: [person(...sakra), ...weitere.map((w) => person(...w))],
    }],
  };
}

const SD = { mitarbeiter: [
  { id: "ma-sakra", name: "Sakra Eins", tel: "000" },
  { id: "ma-helfer", name: "Helfer Zwei", tel: "000" },
  { id: "ma-allein", name: "Allein Drei", tel: "000" },
] };

const HELFER = ["Helfer Zwei", "ma-helfer", "200 HELFER"];

// ============================================================
//  ① DIE REGEL, REIN: wer ist der Sakra der Schicht des Melders?
// ============================================================
describe("① sakraFuerMeldung — der Sakra DERSELBEN Schicht", () => {
  it("findet den Sakra des Kastens, in dem der Melder an diesem Tag steht", () => {
    const w = woche({ weitere: [HELFER] });
    expect(S.sakraFuerMeldung({ week: w, tag: 1, wer: { maId: "ma-helfer", name: "Helfer Zwei" }, sd: SD }))
      .toEqual({ id: "ma-sakra", name: "Sakra Eins" });
  });

  it("der Melder IST der Sakra → niemand wird doppelt gerufen", () => {
    const w = woche({ weitere: [HELFER] });
    expect(S.sakraFuerMeldung({ week: w, tag: 1, wer: { maId: "ma-sakra", name: "Sakra Eins" }, sd: SD }))
      .toBe(null);
  });

  it("der Kasten hat keinen Sakra → null, keine erfundene Adresse", () => {
    const w = woche({ sakra: ["Allein Drei", "ma-allein", "200 HELFER"], weitere: [HELFER] });
    expect(S.sakraFuerMeldung({ week: w, tag: 1, wer: { maId: "ma-helfer", name: "Helfer Zwei" }, sd: SD }))
      .toBe(null);
  });

  it("der Melder steht an diesem Tag in keinem Kasten → null", () => {
    const w = woche();
    expect(S.sakraFuerMeldung({ week: w, tag: 1, wer: { maId: "ma-helfer", name: "Helfer Zwei" }, sd: SD }))
      .toBe(null);
  });

  it("der Melder wird auch über den NAMEN erkannt (alte Zelle ohne maId)", () => {
    const w = woche({ weitere: [["Helfer Zwei", "", "200 HELFER"]] });
    expect(S.sakraFuerMeldung({ week: w, tag: 1, wer: { maId: "", name: "helfer  zwei" }, sd: SD }))
      .toEqual({ id: "ma-sakra", name: "Sakra Eins" });
  });

  it("die Zweitfunktion zählt: 175 als zweite Funktion macht den Sakra", () => {
    const w = woche({ sakra: ["Allein Drei", "ma-allein", "200 HELFER"], weitere: [HELFER] });
    w.blocks[0].pers[0].perDay[1].zweitfunktion = "175 SAS";
    expect(S.sakraFuerMeldung({ week: w, tag: 1, wer: { maId: "ma-helfer", name: "Helfer Zwei" }, sd: SD }))
      .toEqual({ id: "ma-allein", name: "Allein Drei" });
  });
});

describe("① b — der Tag der Woche kommt aus dem Kalender, nicht aus dem Gefühl", () => {
  it("tagInWoche: Dienstag der laufenden Woche ist 1", () => {
    expect(S.tagInWoche(woche(), DIENSTAG_MITTAG)).toBe(1);
  });
  it("tagInWoche: Sonntag ist 6", () => {
    expect(S.tagInWoche(woche(), new Date(2026, 10, 29, 12, 0, 0))).toBe(6);
  });
  it("tagInWoche: ein Tag NACH der Woche ist null", () => {
    expect(S.tagInWoche(woche(), new Date(2026, 11, 24, 12, 0, 0))).toBe(null);
  });
  it("tagInWoche: ein Tag VOR der Woche ist null, nicht Montag", () => {
    expect(S.tagInWoche(woche(), new Date(2026, 10, 20, 12, 0, 0))).toBe(null);
  });
});

// ============================================================
//  ② DIE GLOCKE: eine zusätzliche Zeile, dieselbe Form wie die anderen.
// ============================================================
describe("② die Glocke an den Sakra", () => {
  it("Notfall: der Sakra bekommt seine eigene Zeile, kritisch, Id aus der Adresse", () => {
    const l = M.maMeldungNotifs("notfall", { msgId: "m9", text: "🚨 NOTFALL-STANDORT von Helfer Zwei: …",
      rollen: ["einsatzleiter"], sakra: { id: "ma-sakra", name: "Sakra Eins" } });
    expect(l.map((n) => n.an)).toEqual(["dispo:einsatzleiter", "ma:ma-sakra"]);
    const s = l[1];
    expect(s).toMatchObject({ id: "ma-meldung:m9:ma:ma-sakra", typ: "ma_notfall",
      prioritaet: "kritisch", ziel: { view: "msgs" } });
    expect(s.text).toBe("🚨 NOTFALL-STANDORT von Helfer Zwei: …");
  });

  it("Problem und Absage läuten NICHT beim Sakra — die Antwort nennt nur den Notfall", () => {
    for (const art of ["problem", "absage"])
      expect(M.maMeldungNotifs(art, { msgId: "m", text: "t", rollen: ["einsatzleiter"],
        sakra: { id: "ma-sakra", name: "Sakra Eins" } }).map((n) => n.an))
        .toEqual(["dispo:einsatzleiter"]);
  });

  it("ohne Sakra bleibt die Liste genau die alte", () => {
    expect(M.maMeldungNotifs("notfall", { msgId: "m", text: "t", rollen: ["einsatzleiter"] })
      .map((n) => n.an)).toEqual(["dispo:einsatzleiter"]);
    expect(M.maMeldungNotifs("notfall", { msgId: "m", text: "t", rollen: ["einsatzleiter"],
      sakra: { id: " ", name: "x" } }).map((n) => n.an)).toEqual(["dispo:einsatzleiter"]);
  });

  it("der Sakra läutet AUCH, wenn kein Profil mehr `schreiben.plan` hält", () => {
    const l = M.maMeldungNotifs("notfall", { msgId: "m", text: "t", rollen: [],
      sakra: { id: "ma-sakra", name: "Sakra Eins" } });
    expect(l.map((n) => n.an)).toEqual(["ma:ma-sakra"]);
  });
});

// ============================================================
//  ③ DER WEG: `maMeldungSenden` schickt beide in EINEM Lot.
// ============================================================
describe("③ maMeldungSenden", () => {
  it("Notfall mit Sakra: ein Lot, Dispo und Sakra zusammen", async () => {
    const lose = [];
    const repo = { sendeAlle: async (l) => { lose.push(l); return l; } };
    const ok = await M.maMeldungSenden(repo, "notfall",
      { msgId: "m7", text: "t", sakra: { id: "ma-sakra", name: "Sakra Eins" } });
    expect(ok).toBe(true);
    expect(lose.length).toBe(1);
    expect(lose[0].map((n) => n.an))
      .toEqual([...DISPO_PLAN_SCHREIBT.map((r) => "dispo:" + r).sort(), "ma:ma-sakra"]);
  });

  it("nur der Sakra übrig (kein Profil mit `schreiben.plan`) → es wird trotzdem gesendet", async () => {
    setRechteKatalog(["schreiben.plan"]);
    setRechteZeilen([{ rolle: "lohn", permission: "ansicht.lohn" }]);
    const gesendet = [];
    const repo = { sendeAlle: async (l) => { gesendet.push(...l); return l; } };
    expect(await M.maMeldungSenden(repo, "notfall",
      { msgId: "m8", text: "t", sakra: { id: "ma-sakra", name: "Sakra Eins" } })).toBe(true);
    expect(gesendet.map((n) => n.an)).toEqual(["ma:ma-sakra"]);
  });

  it("ohne Sitzung (kein Akteur) wird nichts aufgelöst — die alte Liste bleibt", async () => {
    const gesendet = [];
    const repo = { sendeAlle: async (l) => { gesendet.push(...l); return l; } };
    expect(await M.maMeldungSenden(repo, "notfall", { msgId: "m1", text: "t" })).toBe(true);
    expect(gesendet.map((n) => n.an)).toEqual(DISPO_PLAN_SCHREIBT.map((r) => "dispo:" + r).sort());
  });
});

// ============================================================
//  ④ DIE TÜREN: der Sucher liest Plan und Stammdaten, ohne den Schirm.
// ============================================================
describe("④ notfallSakraFinden", () => {
  const tore = (w = woche({ weitere: [HELFER] })) => ({
    listWeeks: async () => ["16.11-22.11.26", "23.11-29.11.26"],
    readWeek: async (tag) => (tag === "23.11-29.11.26" ? w : null),
    sdLesen: async () => SD,
  });

  it("findet den Sakra der heutigen Schicht des angemeldeten Mitarbeiters", async () => {
    expect(await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG,
      akteur: { name: "Helfer Zwei", maId: "ma-helfer", drole: "mitarbeiter" }, tore: tore() }))
      .toEqual({ id: "ma-sakra", name: "Sakra Eins" });
  });

  it("ohne Akteur: null, und KEINE Tür wird angefasst", async () => {
    let angefasst = 0;
    const t = { listWeeks: async () => { angefasst += 1; return []; },
      readWeek: async () => { angefasst += 1; return null; },
      sdLesen: async () => { angefasst += 1; return SD; } };
    expect(await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: null, tore: t })).toBe(null);
    expect(angefasst).toBe(0);
  });

  it("eine Tür, die wirft, nimmt den Notfall nicht mit: null statt Ausnahme", async () => {
    const t = { listWeeks: async () => { throw new Error("offline"); },
      readWeek: async () => null, sdLesen: async () => SD };
    expect(await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG,
      akteur: { name: "Helfer Zwei", maId: "ma-helfer" }, tore: t })).toBe(null);
  });

  it("keine Woche deckt heute ab → null, ohne die Woche zu lesen", async () => {
    let gelesen = 0;
    const t = { listWeeks: async () => ["16.11-22.11.26"],
      readWeek: async () => { gelesen += 1; return null; }, sdLesen: async () => SD };
    expect(await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG,
      akteur: { name: "Helfer Zwei", maId: "ma-helfer" }, tore: t })).toBe(null);
    expect(gelesen).toBe(0);
  });
});

// ============================================================
//  ⑤ DIE HAUSREGELN: keine Profilnamen im Code, die Autorität ist `sakraOf`.
// ============================================================
describe("⑤ Hausregeln", () => {
  const ohneKommentar = (p) => readFileSync(new URL(p, import.meta.url), "utf8")
    .split("\n").filter((l) => !l.trim().startsWith("//") && !l.trim().startsWith("*")).join("\n");

  it("kein Profilname fest im Modul (W1-g ③, weiter gültig)", () => {
    for (const p of ["../../modules/notifications/maMeldung.js", "../../modules/notifications/notfallSakra.js"])
      expect(ohneKommentar(p), p).not.toMatch(/"(master|chefin|einsatzleiter|teamleiter|verwaltung|lohn|unterkunft|kraftstoff)"/);
  });

  it("der Sakra wird von `sakraOf` benannt — keine zweite Lesart der Funktionen", () => {
    const q = ohneKommentar("../../modules/notifications/notfallSakra.js");
    expect(q).toMatch(/import \{[^}]*\bsakraOf\b[^}]*\} from "\.\.\/\.\.\/lib\/woche\.js"/);
    expect(q).not.toMatch(/150|175/);
  });

  it("App.jsx bleibt unberührt: der Notfall-Knopf ruft `maMeldungSenden` wie zuvor", () => {
    const app = quelle();
    // Zeilenneutral, wie `wc -l` zählt: der Schirm bleibt in diesem Los ungeöffnet.
    expect(appAllein().split("\n").length - (appAllein().endsWith("\n") ? 1 : 0)).toBe(22520);   // T36 MaPlan : le compte de lignes lit App.jsx SEUL
    expect(app).toMatch(/maMeldungSenden\(notificationsRepository,"notfall",\{msgId:m\.id,text:m\.text\}\)/);
  });
});
