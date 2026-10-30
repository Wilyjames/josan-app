// ============================================================
//  QCM N3 (30.10.2026) — EINE GEMELDETE ABWESENHEIT LEHNT DEN KÜNFTIGEN
//  EINSATZ AB; DER HEUTIGE BLEIBT EINE MELDUNG.
//
//  Frage des Inhabers (QCM-2026-10-30.md, ID N3) : « Absence signalée : la
//  mission passe en "refusée" ? » Antwort, wörtlich : « a) Oui pour les
//  missions futures ; le jour même reste un message ».
//
//  DER BEFUND, den dieses Banc einfriert. A2 setzte JEDEN betroffenen Tag auf
//  „pendeln" — den künftigen wie den heutigen (`abwesenheitAbgleichen`,
//  bestaetigung/repository.js, `abwesenheitPendelnGrund` in absenz.js).
//  „pendeln" heißt „wartet wieder auf eine Antwort". Für einen Einsatz in
//  drei Tagen, dessen Mann seine Abwesenheit gemeldet hat, ist das zu
//  schwach: er stand weiter im Plan und wartete, statt abgelehnt zu sein.
//
//  WARUM DIESES BANC SEINE EIGENE UHR MITBRINGT. „künftig" und „heute" sind
//  nur gegen ein HEUTE zu messen. Ein Banc, das `new Date()` nähme, wäre in
//  einer Woche ein anderes Banc: seine künftigen Tage würden still zu
//  vergangenen, und die Wache schliefe ein, ohne rot zu werden. Darum baut
//  dieses Banc eine Woche und setzt `jetzt` auf deren MITTWOCH. Damit liegen
//  in EINER Woche alle drei Fälle: Montag (vergangen), Mittwoch (heute),
//  Freitag (künftig) — und das Urteil bleibt in zehn Jahren dasselbe.
//
//  ENTSCHIEDEN, im RENDU vermerkt (die Antwort sagt es nicht ausdrücklich;
//  die sichere Lösung wird gebaut, es wird nicht angehalten):
//   ① Der heutige Tag behält GENAU die Behandlung von vorher („reste" heißt
//     bleibt, nicht wird): pendeln + Fall + Glocke. Ihn still zu entschärfen
//     hieße, einen bestehenden Schutz abzubauen — das steht in keiner Antwort.
//   ② Ein VERGANGENER Tag wird wie heute behandelt, nicht wie die Zukunft.
//     Einen gelaufenen Einsatz nachträglich abzulehnen würde eine Leistung
//     umschreiben, die die Lohnabrechnung schon gelesen hat.
//   ③ Ohne Datum bleibt es pendeln: ohne zu wissen, ob der Tag künftig ist,
//     wird nicht abgelehnt.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { rueckRepository, CONF2_KEY, FAELLE_KEY } from "../../modules/bestaetigung/repository.js";
import { sKey, wKey, schnappschuss, fingerprint, wochenStatus } from "../../modules/bestaetigung/logic.js";
import { n3Wirkung, n3Grund, n3FallText, n3Notif, n3HeuteIso,
  abwesenheitsKonflikte, abwesenheitPendelnGrund, abwesenheitFallText, abwesenheitNotif }
  from "../../modules/bestaetigung/absenz.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const MA = "Dorian Hellmann";
const maId = (name) => (name === MA ? "dorian-hellmann" : null);
const istAbwesend = (name) => (name === MA ? "Krank" : null);

// Die Woche: Montag 26.10.2026. `jetzt` ist ihr MITTWOCH — siehe Kopf.
const MONTAG = new Date(2026, 9, 26);
const JETZT = new Date(2026, 9, 28, 10, 0, 0);
const TAG = "26.10-01.11.26";
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Dorian an Montag (0, vergangen), Mittwoch (2, heute) und Freitag (4, künftig). */
function mkWeek() {
  const b = emptyBlock();
  for (const d of [0, 2, 4]) {
    b.titles[d] = "Kaiserslautern Hbf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-17:00", kunde: "InfraGo", status: "" };
    const row = mkPers();
    row.perDay[d] = { funktion: "100 SI", gemeldet: MA, abgerechnet: "", auto: "" };
    b.pers.push(row);
  }
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
}

function setzeGruen(w, name) {
  const schichten = {};
  const ts = JETZT.toISOString();
  for (const e of weekEinsaetze(w).filter((x) => x.name === name && x.wirk.zaehlt)) {
    const snap = schnappschuss(e, w.monday);
    schichten[sKey(e)] = { st: "bestaetigt", ts, quelle: "app", v: fingerprint(snap), snap };
  }
  MEM[CONF2_KEY] = { ...(MEM[CONF2_KEY] || {}), [wKey(w.tag, name)]: { ts, schichten } };
}

const HEUTE = n3HeuteIso(JETZT);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("N3 ① die reine Entscheidung: künftig abgelehnt, heute und früher Meldung", () => {
  const k = (tagIso) => ({ name: MA, tagIso, grund: "Krank", baustelle: "Kaiserslautern Hbf" });

  it("ein KÜNFTIGER Tag wird abgelehnt", () => {
    expect(n3Wirkung(k("2026-10-30"), HEUTE)).toBe("abgelehnt");
    expect(n3Wirkung(k("2027-01-01"), HEUTE)).toBe("abgelehnt");
  });

  it("DER TAG SELBST bleibt eine Meldung — pendeln, wie bisher", () => {
    expect(n3Wirkung(k(HEUTE), HEUTE)).toBe("pendeln");
  });

  it("ein VERGANGENER Tag bleibt pendeln — nichts wird nachträglich abgelehnt", () => {
    expect(n3Wirkung(k("2026-10-26"), HEUTE)).toBe("pendeln");
    expect(n3Wirkung(k("2020-01-01"), HEUTE)).toBe("pendeln");
  });

  it("ohne Datum und ohne Uhr wird NICHT abgelehnt", () => {
    expect(n3Wirkung(k(null), HEUTE)).toBe("pendeln");
    expect(n3Wirkung(k(""), HEUTE)).toBe("pendeln");
    expect(n3Wirkung(k("2026-10-30"), "")).toBe("pendeln");
    expect(n3Wirkung(undefined, HEUTE)).toBe("pendeln");
  });

  it("für heute sind Grund, Falltext und Glocke WÖRTLICH die von vorher", () => {
    const h = k(HEUTE);
    expect(n3Grund(h, "pendeln")).toBe(abwesenheitPendelnGrund(h));
    expect(n3FallText(h, "pendeln")).toBe(abwesenheitFallText(h));
    expect(n3Notif(h, "pendeln")).toEqual(abwesenheitNotif(h));
  });

  it("für den künftigen Tag sagen Grund, Falltext und Glocke „abgelehnt“ — auf Deutsch", () => {
    const z = k("2026-10-30");
    expect(n3Grund(z, "abgelehnt")).toContain("abgelehnt");
    expect(n3FallText(z, "abgelehnt")).toContain("abgelehnt");
    expect(n3FallText(z, "abgelehnt")).toContain("Ersatz einplanen");
    const n = n3Notif(z, "abgelehnt");
    expect(n.an).toBe("dispo:einsatzleiter");
    expect(n.typ).toBe("abwesenheit_konflikt");
    expect(n.titel).toContain("abgelehnt");
    expect(n.ziel).toEqual({ view: "unbest" });
  });
});

describe("N3 ② der Abgleich schreibt die zwei Hälften wirklich", () => {
  it("Freitag abgelehnt, Mittwoch und Montag pendeln — in einem Lauf", async () => {
    const w = mkWeek();
    setzeGruen(w, MA);
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId, jetzt: JETZT });
    expect(r.faelle).toHaveLength(3);

    const schichten = MEM[CONF2_KEY][wKey(TAG, MA)].schichten;
    const nachTag = {};
    for (const f of r.faelle) nachTag[f.day] = schichten[f.schichtKey].st;
    expect(nachTag).toEqual({ 0: "pendeln", 2: "pendeln", 4: "abgelehnt" });
  });

  it("der abgelehnte Tag trägt seinen deutschen Grund, der heutige den alten", async () => {
    const w = mkWeek();
    setzeGruen(w, MA);
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId, jetzt: JETZT });
    const schichten = MEM[CONF2_KEY][wKey(TAG, MA)].schichten;
    const je = (tag) => schichten[r.faelle.find((f) => f.day === tag).schichtKey];
    expect(je(4).grund).toContain("Einsatz abgelehnt");
    expect(je(2).grund).toContain("Zuweisung erneut prüfen");
    expect(je(0).grund).toContain("Zuweisung erneut prüfen");
  });

  it("jeder Fall sagt, welche der zwei Suiten ihn traf", async () => {
    const w = mkWeek();
    setzeGruen(w, MA);
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId, jetzt: JETZT });
    expect(r.faelle.find((f) => f.day === 4).wirkung).toBe("abgelehnt");
    expect(r.faelle.find((f) => f.day === 2).wirkung).toBe("pendeln");
    expect(MEM[FAELLE_KEY]).toHaveLength(3);
  });

  it("der Einsatzleiter — und nur er — bekommt die drei Glocken", async () => {
    const w = mkWeek();
    setzeGruen(w, MA);
    await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId, jetzt: JETZT });
    const fuerEL = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    const k = fuerEL.filter((n) => n.typ === "abwesenheit_konflikt");
    expect(k).toHaveLength(3);
    expect(k.filter((n) => /abgelehnt/.test(n.titel))).toHaveLength(1);
    const fremd = await notificationsRepository.list({ art: "dispo", drole: "material" });
    expect(fremd.some((n) => n.typ === "abwesenheit_konflikt")).toBe(false);
  });

  it("der Abgleich bleibt idempotent — ein zweiter Lauf schreibt nichts nach", async () => {
    const w = mkWeek();
    setzeGruen(w, MA);
    await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId, jetzt: JETZT });
    const r2 = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId, jetzt: JETZT });
    expect(r2.faelle).toEqual([]);
    expect(MEM[FAELLE_KEY]).toHaveLength(3);
  });

  it("ohne Konflikt wird nichts geschrieben und niemand geweckt", async () => {
    const w = mkWeek();
    const statusMap = wochenStatus(w, {}, {});
    expect(abwesenheitsKonflikte(w, statusMap, istAbwesend, maId)).toEqual([]);
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId, jetzt: JETZT });
    expect(r.faelle).toEqual([]);
    expect(MEM[FAELLE_KEY]).toBeUndefined();
  });
});
