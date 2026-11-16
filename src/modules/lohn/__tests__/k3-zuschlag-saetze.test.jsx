import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// globals node : déclarés par eslint.config.js (train 31)
// ============================================================
//  K3-ZUSCHLAG-SAETZE · 30.10.2026 — DIE BANK DES INHABERS (Nr. 9,
//  #20 6521778616 / Nachtrag 6521783276) :
//   ① eine Änderung ab einem Datum : Abrechnungen davor bleiben gleich,
//     danach gilt der neue Satz ;
//   ② ohne Eintrag rechnet alles wie bisher (Rückfall) — kein ÜZ ;
//   ③ ein Tag mit 9,5 h ergibt 1,5 h ÜZ zum eingetragenen Satz ;
//   ④ eine Änderung der Tagesreferenz gilt erst ab ihrem Datum ;
//   ⑤ Verpflegung (VMA) ab Datum, mit Historie ;
//   ⑥ die Eingabeprüfung (Zahl, Datum, geschlossener Monat) ;
//   ⑦ ohne das Recht kein Schirm, und die Tür schreibt nichts.
//  Server : src/__tests__/k3-zuschlag/zuschlaege-recht-pglite.test.js
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import { zuschlaegeFuer, ZUSCHLAG_DEF, vmaRegelAm, lohnVoll } from "../../../lib/lohn.js";
import { satzAbDatum, eingabePruefen, zuschlagSatzEintragen, darfZuschlaegeBearbeiten, saetzeUebersicht,
  ART_ZUSCHLAG, ART_UEZ, ART_VMA, UEZ_NAME } from "../zuschlagSaetze.js";
import ZuschlagSaetze from "../components/ZuschlagSaetze.jsx";

const SD = { zuschlaege: JSON.parse(JSON.stringify(ZUSCHLAG_DEF)), vma: { modus: "auszahlung", satz: 14, schwelle: 8 } };
const RATE = 20;
// Mittwoch-Nachtschicht 22:00–06:00 (8 h netto, ohne Pause gerechnet), und ein Tag 07:00–16:30 = 9,5 h netto.
const nacht = (tag) => [{ von: "22:00", bis: "06:00", net: 480 }, new Date(tag + "T12:00:00")];
const tag95 = (tag) => [{ von: "07:00", bis: "16:30", net: 570 }, new Date(tag + "T12:00:00")];
const zu = (sd, [e, d], name) => (zuschlaegeFuer(sd, e, d, RATE).list.find((z) => z.name === name) || null);
const ab = (sd, e) => satzAbDatum(sd, e).sd;

describe("① Nachtzuschlag 25 % → 30 % ab 01.11.2026", () => {
  const neu = ab(SD, { art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "30", gueltigAb: "2026-11-01" });
  it("Oktober bleibt bei 25 % — dasselbe Euro wie vorher", () => {
    expect(zu(neu, nacht("2026-10-14"), "Nachtzuschlag")).toEqual(zu(SD, nacht("2026-10-14"), "Nachtzuschlag"));
    expect(zu(neu, nacht("2026-10-14"), "Nachtzuschlag").proz).toBe(25);
  });
  it("November rechnet 30 %", () => {
    const z = zu(neu, nacht("2026-11-11"), "Nachtzuschlag");
    expect(z.proz).toBe(30);
    expect(z.eur).toBeCloseTo(z.h * RATE * 0.30, 10);
  });
  it("die alte Version bleibt (Historie), gleiche Lohnart, kein Doppelzuschlag", () => {
    const v = neu.zuschlaege.regeln.filter((r) => r.name === "Nachtzuschlag");
    expect(v.map((r) => [r.proz, r.gueltigAb || ""])).toEqual([[25, ""], [30, "2026-11-01"]]);
    expect(new Set(v.map((r) => r.lohnart))).toEqual(new Set([8100]));
    expect(zuschlaegeFuer(neu, ...nacht("2026-11-11"), RATE).list.filter((z) => z.name === "Nachtzuschlag").length).toBe(1);
  });
  it("dasselbe Datum noch einmal = Korrektur derselben Version, keine dritte", () => {
    const k = ab(neu, { art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "35", gueltigAb: "2026-11-01" });
    expect(k.zuschlaege.regeln.filter((r) => r.name === "Nachtzuschlag").map((r) => r.proz)).toEqual([25, 35]);
  });
});

describe("② Rückfall : ohne Eintrag wie bisher", () => {
  it("kein ÜZ ohne eingetragenen Satz, auch nicht bei 12 h", () => {
    const [e, d] = [{ von: "06:00", bis: "18:00", net: 720 }, new Date("2026-11-11T12:00:00")];
    expect(zuschlaegeFuer(SD, e, d, RATE).list.some((z) => z.typ === "ueberstunden")).toBe(false);
    expect(zuschlaegeFuer(SD, e, d, RATE)).toEqual(zuschlaegeFuer({}, e, d, RATE));
  });
  it("die Übersicht sagt « kein Satz » für ÜZ", () => {
    expect(saetzeUebersicht(SD, "2026-10-30").find((z) => z.art === ART_UEZ).jetzt).toBe(null);
  });
});

describe("③ ÜZ : 9,5 h ergeben 1,5 h über der Tagesreferenz 8 h", () => {
  const neu = ab(SD, { art: ART_UEZ, wert: "25", gueltigAb: "2026-11-01" });
  it("1,5 h ÜZ zu 25 %", () => {
    const z = zu(neu, tag95("2026-11-04"), UEZ_NAME);
    expect(z.h).toBeCloseTo(1.5, 10);
    expect(z.proz).toBe(25);
    expect(z.eur).toBeCloseTo(1.5 * RATE * 0.25, 10);
  });
  it("vor dem Datum : kein ÜZ (die Abrechnung von Oktober bleibt gleich)", () => {
    expect(zu(neu, tag95("2026-10-28"), UEZ_NAME)).toBe(null);
    expect(zuschlaegeFuer(neu, ...tag95("2026-10-28"), RATE)).toEqual(zuschlaegeFuer(SD, ...tag95("2026-10-28"), RATE));
  });
  it("8 h genau : kein ÜZ ; ÜZ hat eine eigene, freie Lohnart", () => {
    expect(zu(neu, [{ von: "07:00", bis: "15:00", net: 480 }, new Date("2026-11-04T12:00:00")], UEZ_NAME)).toBe(null);
    const r = neu.zuschlaege.regeln.find((x) => x.typ === "ueberstunden");
    expect(SD.zuschlaege.regeln.map((x) => x.lohnart)).not.toContain(r.lohnart);
  });
  it("lohnVoll trägt den ÜZ in die Lohnzeile", () => {
    const sd = { ...neu, mitarbeiter: [{ id: "m1", name: "Test Eins" }], loehne: { m1: { std: RATE } } };
    const L = lohnVoll(sd, { name: "Test Eins", funktion: "", status: "bestaetigt", wirk: { lohn: true, zuschl: true, zaehlt: true }, ...tag95("2026-11-04")[0] }, tag95("2026-11-04")[1]);
    const z = L.zu.list.find((x) => x.name === UEZ_NAME);
    expect(z && z.h).toBeCloseTo(1.5, 10);
  });
});

describe("④ Tagesreferenz 8 h → 9 h ab 01.12.2026", () => {
  const n1 = ab(SD, { art: ART_UEZ, wert: "25", gueltigAb: "2026-11-01" });
  const n2 = ab(n1, { art: ART_UEZ, wert: "25", referenz: "9", gueltigAb: "2026-12-01" });
  it("November : 1,5 h ; Dezember : 0,5 h", () => {
    expect(zu(n2, tag95("2026-11-25"), UEZ_NAME).h).toBeCloseTo(1.5, 10);
    expect(zu(n2, tag95("2026-12-02"), UEZ_NAME).h).toBeCloseTo(0.5, 10);
  });
  it("Historie : zwei Versionen mit Referenz", () => {
    const u = saetzeUebersicht(n2, "2026-12-15").find((z) => z.art === ART_UEZ);
    expect(u.versionen.map((v) => [v.ab, v.wert, v.referenz])).toEqual([["2026-11-01", 25, 8], ["2026-12-01", 25, 9]]);
    expect(u.referenz).toBe(9);
  });
});

describe("⑤ Verpflegung 14 € → 16 € ab 01.11.2026", () => {
  const neu = ab(SD, { art: ART_VMA, wert: "16", gueltigAb: "2026-11-01" });
  it("Oktober 14 €, November 16 €, Schwelle bleibt", () => {
    expect(vmaRegelAm(neu, "2026-10-15").satz).toBe(14);
    expect(vmaRegelAm(neu, "2026-11-15").satz).toBe(16);
    expect(vmaRegelAm(neu, "2026-11-15").schwelle).toBe(8);
    expect(vmaRegelAm(neu, "2026-10-15")).toEqual(vmaRegelAm(SD, "2026-10-15"));
  });
});

describe("⑥ Eingabeprüfung", () => {
  const p = (e, o) => eingabePruefen(e, { sd: SD, ...o });
  it("gute Eingabe : keine Meldung", () => {
    expect(p({ art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "30,5", gueltigAb: "2026-11-01" })).toEqual([]);
  });
  it("Zahl, Nachkommastellen, Datum, unbekannter Zuschlag", () => {
    expect(p({ art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "abc", gueltigAb: "2026-11-01" }).length).toBe(1);
    expect(p({ art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "30,55", gueltigAb: "2026-11-01" }).length).toBe(1);
    expect(p({ art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "-1", gueltigAb: "2026-11-01" }).length).toBe(1);
    expect(p({ art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "30", gueltigAb: "2026-02-30" }).length).toBe(1);
    expect(p({ art: ART_ZUSCHLAG, name: "Gibtsnicht", wert: "30", gueltigAb: "2026-11-01" }).length).toBe(1);
    expect(p({ art: ART_UEZ, wert: "25", referenz: "0", gueltigAb: "2026-11-01" }).length).toBe(1);
    expect(p({ art: ART_VMA, wert: "14,555", gueltigAb: "2026-11-01" }).length).toBe(1);
  });
  it("ein geschlossener Monat ab dem Datum wird verweigert", () => {
    expect(p({ art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "30", gueltigAb: "2026-09-15" }, { geschlossen: ["2026-09"] })[0]).toContain("2026-09");
    expect(p({ art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "30", gueltigAb: "2026-08-15" }, { geschlossen: ["2026-09"] })[0]).toContain("2026-09");
    expect(p({ art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "30", gueltigAb: "2026-10-01" }, { geschlossen: ["2026-09"] })).toEqual([]);
  });
});

describe("⑦ Recht : ohne Recht kein Schirm, die Tür schreibt nichts", () => {
  it("Standard : master, chefin, lohn — sonst niemand", () => {
    expect(["master", "chefin", "lohn"].every(darfZuschlaegeBearbeiten)).toBe(true);
    expect(["teamleiter", "einsatzleiter", "verwaltung", "statistiker", ""].some(darfZuschlaegeBearbeiten)).toBe(false);
  });
  it("die Tür verweigert und schreibt nicht", async () => {
    let geschrieben = 0;
    await expect(zuschlagSatzEintragen({ sd: SD, drole: "teamleiter", schreiben: () => { geschrieben++; },
      eingabe: { art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "30", gueltigAb: "2026-11-01" } })).rejects.toMatchObject({ code: "kein_recht" });
    expect(geschrieben).toBe(0);
  });
  it("die Tür schreibt mit Recht, und der Verlauf bekommt einen Eintrag", async () => {
    let neu = null; const spur = [];
    await zuschlagSatzEintragen({ sd: SD, drole: "lohn", schreiben: (s) => { neu = s; }, journal: (...a) => spur.push(a),
      eingabe: { art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "30", gueltigAb: "2026-11-01" } });
    expect(neu.zuschlaege.regeln.length).toBe(SD.zuschlaege.regeln.length + 1);
    expect(spur[0][0]).toBe("zuschlag_regel_geaendert");
    expect(spur[0][2]).toBe("25 %");
    expect(spur[0][3]).toBe("30 % ab 01.11.2026");
  });
  it("der Schirm : ohne Recht LESEND (QM sieht die Sätze, keine Eingabe) ; mit Recht mit Eingabe", () => {
    const r = (drole) => renderToStaticMarkup(createElement(ZuschlagSaetze, { sd: SD, setStammdaten: () => {}, drole, geschlossen: [] }));
    const qm = r("qm");
    expect(qm).toContain("Nachtzuschlag");
    expect(qm).toContain("25 %");
    expect(qm).toContain(UEZ_NAME);
    expect(qm).toContain("zs-nur-lesen");
    expect(qm).not.toContain("zs-uebernehmen");
    expect(qm).not.toContain("<input");
    const mit = r("lohn");
    expect(mit).toContain("zs-uebernehmen");
    expect(mit).not.toContain("zs-nur-lesen");
  });
  // ------------------------------------------------------------
  //  AUFLAGE W (#43 6535717055 §1) — DER GRUND HÄNGT AN « GRAU ».
  //
  //  S38 prüfte die Richtung des `title` nicht, und auch nicht, dass er
  //  überhaupt da ist : beide Mutationen des Prüfers (Bedingung umgedreht,
  //  `title` ganz weg) blieben grün. Diese Zusicherung hält beides.
  //
  //  Gerendert wird serverseitig — die Hausform dieser Bänke, es gibt kein
  //  jsdom. Der erste Render hat noch keine Auswahl, und das ist genau der
  //  Fall, in dem der Grund stehen MUSS. Die andere Hälfte (mit Auswahl ist
  //  der `title` leer) ist ohne Klick nicht zu rendern; sie wird deshalb an
  //  der QUELLE gehalten, mit derselben Technik, die diese Bank schon für
  //  die `fieldset`-Abschnitte benutzt : `disabled` und `title` hängen am
  //  gleichen Ausdruck, und der Gegenfall ist leer.
  // ------------------------------------------------------------
  it("der Übernehmen-Knopf nennt seinen Grund genau dann, wenn er grau ist", () => {
    const mit = renderToStaticMarkup(createElement(ZuschlagSaetze,
      { sd: SD, setStammdaten: () => {}, drole: "lohn", geschlossen: [] }));
    const knopf = /<button[^>]*data-testid="zs-uebernehmen"[^>]*>/.exec(mit);
    expect(knopf).not.toBeNull();
    // OHNE Auswahl : grau, und der Satz steht daneben.
    expect(knopf[0]).toContain("disabled");
    expect(knopf[0]).toContain('title="Zuerst eine Zuschlagsart wählen"');
    // MIT Auswahl : leer. Derselbe Ausdruck trägt beides.
    const q = readFileSync(path.join(process.cwd(), "src/modules/lohn/components/ZuschlagSaetze.jsx"), "utf8");
    expect(q).toMatch(/disabled=\{!gewaehlt\}\s+title=\{!gewaehlt \? tt\("Zuerst eine Zuschlagsart wählen"\) : ""\}/);
  });

  it("die alten Abschnitte : ohne Recht in einem fieldset disabled, nie ausgeblendet (App.jsx, KonditionenTab)", () => {
    const lb = readFileSync(path.join(process.cwd(), "src/modules/lohn/components/LohnBereich.jsx"), "utf8");
    const app = readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(lb.match(/<fieldset (?:data-anker="[^"]*" )?className="zs-lesend" disabled=\{!darfZ\}/g).length).toBe(3);
    expect(lb).not.toMatch(/\{darfZ && </);
    expect(app).toContain('<fieldset className="zs-lesend" disabled={!darfZuschlaegeBearbeiten(drole)}');
    expect(app).not.toContain('{darfZuschlaegeBearbeiten(drole)&&<button');
  });
  it("ein Satz schaltet eine ausgeschaltete Regel nicht ein (Samstag, K4 A4)", () => {
    const n = ab(SD, { art: ART_ZUSCHLAG, name: "Samstagszuschlag", wert: "25", gueltigAb: "2026-11-01" });
    expect(n.zuschlaege.regeln.filter((r) => r.name === "Samstagszuschlag").every((r) => r.aktiv === false)).toBe(true);
  });
});
