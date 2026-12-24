// ============================================================
//  M3 c3ox (29.11.2026) — LE JOUR DE BERLIN, pas le jour UTC, dans quatre lectures de Kraftstoff :
//  ① kraftstoffPostfach.js:25 (`tag` : tri, KW, « 📅 ») ; ② doppelbeleg.js:180 (« Doppel: 29.11 … ») ;
//  ③ BelegStellvertretend.jsx:81 (libellé de l'option de transaction, le jour de la porte 901700) ;
//  ④ KraftstoffDossier.jsx:46 (« 🔒 archiviert · JJ.MM.AAAA »).
//  Hier : les 10 premiers caractères de l'instant, la veille entre 00:00 et 01:00 (02:00 l'été).
//  Données fictives.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const { kraftstoffPostfach, isoKw } = await import("../kraftstoffPostfach.js");
const { doppelSignal } = await import("../doppelbeleg.js");
const { BelegStellvertretendDialog } = await import("../components/BelegStellvertretend.jsx");
const { DossierTabelle } = await import("../components/KraftstoffDossier.jsx");
const { ARCHIV_STAND } = await import("../wochenArchiv.js");

// [instant, jour de Berlin attendu, nom du cas]
const FAELLE = [
  ["2026-11-28T23:30:00.000Z", "2026-11-29", "hiver, 00:30 à Berlin"],
  ["2026-07-14T23:30:00.000Z", "2026-07-15", "été, 01:30 à Berlin"],
  ["2026-10-24T22:30:00.000Z", "2026-10-25", "bascule du 25.10, 00:30 CEST"],
  ["2026-10-25T23:30:00.000Z", "2026-10-26", "lendemain de la bascule, 00:30 CET"],
  ["2026-11-28T23:30:00", "2026-11-29", "sans fuseau : lu en UTC"],
  ["2026-11-29T00:30:00+01:00", "2026-11-29", "décalage explicite"],
  ["2026-11-20", "2026-11-20", "jour seul inchangé"],
];
const de = (t) => `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}`;

describe("① Kraftstoff-Postfach — `tag` au jour de Berlin", () => {
  for (const [x, soll, name] of FAELLE)
    it(`${name} : ${x} → ${soll}`, () => {
      const pf = kraftstoffPostfach({ anfragen: [], zuordnungListe: [], rueckFaelle: [], rueckzahlungen: [{ id: "r1", status: "offen", createdAt: x, betrag: 5 }] });
      expect(pf.eintraege[0].datum).toBe(soll);
    });
  it("illisible : pas de date, jamais un faux jour", () => {
    for (const x of ["", null, "gestern", "2026-11-29T99:99:00Z"]) {
      const pf = kraftstoffPostfach({ anfragen: [], zuordnungListe: [], rueckFaelle: [], rueckzahlungen: [{ id: "r1", status: "offen", createdAt: x, betrag: 5 }] });
      expect(pf.eintraege[0].datum).toBe(null);
      expect(pf.perioden[0].kw).toBe("ohne Datum");
    }
  });
  it("Tankbeleg eingereicht : le jour de Berlin du dépôt ; le jour de Schicht (« T12:00:00 ») reste ce jour", () => {
    const a = { id: "a1", name: "Probe Fahrer", status: "ausgezahlt", schichtId: "s1", schichtInfo: { datum: "2026-11-27" },
      beleg: { status: "eingereicht", createdAt: "2026-11-29T23:30:00.000Z", betrag: 40 } };
    const pf = kraftstoffPostfach({ anfragen: [a] });
    expect(pf.eintraege.find((x) => x.art === "beleg_pruefen").datum).toBe("2026-11-30");
    const f = { ...a, beleg: { status: "fehlt" } };
    expect(kraftstoffPostfach({ anfragen: [f] }).eintraege[0].datum).toBe("2026-11-27");
  });
  it("Besonderheit : anfrageZeitpunkt = createdAt, au jour de Berlin", () => {
    const a = { id: "b1", name: "Probe Fahrer", status: "eingereicht", besonderheit: true, createdAt: "2026-11-28T23:30:00.000Z" };
    expect(kraftstoffPostfach({ anfragen: [a] }).eintraege[0].datum).toBe("2026-11-29");
  });
  it("le tri : un dépôt du 29.11 à 00:30 passe APRÈS un dépôt du 28.11 à 20:00", () => {
    const pf = kraftstoffPostfach({ anfragen: [], zuordnungListe: [], rueckFaelle: [], rueckzahlungen: [
      { id: "a-nacht", status: "offen", createdAt: "2026-11-28T23:30:00.000Z", betrag: 1 },
      { id: "z-abend", status: "offen", createdAt: "2026-11-28T19:00:00.000Z", betrag: 2 },
    ] });
    expect(pf.eintraege.map((x) => x.id)).toEqual(["rz:z-abend", "rz:a-nacht"]);
  });
  it("la KW : un lundi 30.11 à 00:30 reste en KW 49, pas en KW 48", () => {
    const pf = kraftstoffPostfach({ anfragen: [], zuordnungListe: [], rueckFaelle: [], rueckzahlungen: [
      { id: "mo", status: "offen", createdAt: "2026-11-29T23:30:00.000Z", betrag: 1 },
    ] });
    expect(pf.perioden.map((p) => p.kw)).toEqual(["KW 49/2026"]);
    expect(isoKw("2026-11-29T23:30:00.000Z")).toBe("KW 49/2026");
    expect(isoKw("2026-11-30")).toBe("KW 49/2026");
    expect(isoKw("2026-11-29")).toBe("KW 48/2026");
  });
});

describe("② doppelbeleg — le dépôt de l'autre Beleg nommé au jour de Berlin", () => {
  const signal = (createdAt) => doppelSignal({ rang: "datei", sicher: true, ticket: null, andere: { id: "x", createdAt, belegBetrag: 62.4 } }).text;
  it("hiver, 00:30 : « Doppel: 29.11, 62,40 € »", () => {
    expect(signal("2026-11-28T23:30:00.000Z")).toMatch(/^Doppel: 29\.11, 62,40/);
  });
  for (const [x, soll, name] of FAELLE)
    it(`${name} : ${x} → ${soll.slice(8, 10)}.${soll.slice(5, 7)}`, () => {
      expect(signal(x)).toMatch(new RegExp(`^Doppel: ${soll.slice(8, 10)}\\.${soll.slice(5, 7)}, `));
    });
  it("illisible : aucun jour, le montant seul", () => {
    expect(signal("2026-11-29T99:99:00Z")).toMatch(/^Doppel: 62,40/);
    expect(signal("")).toMatch(/^Doppel: 62,40/);
  });
  it("la date lue du ticket l'emporte toujours (inchangé)", () => {
    const t = doppelSignal({ rang: "ticket", sicher: true, ticket: { datum: "2026-11-04" }, andere: { createdAt: "2026-11-28T23:30:00.000Z", belegBetrag: 62.4 } }).text;
    expect(t).toMatch(/^Doppel: 04\.11, /);
  });
});

describe("③ Beleg stellvertretend — libellé de l'option au jour de Berlin (celui de la porte 901700)", () => {
  const option = (gesendetAm, createdAt = gesendetAm) => {
    const tx = { id: "tx-a", maId: "ma-a", betrag: 40, createdAt, gesendetAm };
    const a = { id: "an-a", maId: "ma-a", name: "Probe Fahrer", status: "ausgezahlt", nummer: "T-7", transaktion: tx, beleg: { status: "fehlt" } };
    const html = renderToStaticMarkup(h(BelegStellvertretendDialog, { a }));
    // Wortlaut 459 (M13, 03.12) : la liste est une JosanWahl ; la transaction préchoisie se lit sur son bouton, tel qu'affiché.
    const m = /data-feld="transaktionId"[^>]*><span class="jw-wert[^"]*"[^>]*>([^<]*)<\/span>/.exec(html);
    return m && m[1];
  };
  for (const [x, soll, name] of FAELLE)
    it(`${name} : ${x} → ${soll}`, () => {
      expect(option(x)).toMatch(new RegExp(`^T-7 · ${soll.slice(8, 10)}\\.${soll.slice(5, 7)}\\.${soll.slice(0, 4)} · 40,00`));
    });
  it("sans gesendetAm : createdAt, au jour de Berlin", () => {
    expect(option(undefined, "2026-11-28T23:30:00.000Z")).toMatch(/^T-7 · 29\.11\.2026 · /);
  });
  it("illisible : pas de faux jour", () => {
    expect(option("2026-11-29T99:99:00Z")).toMatch(/^T-7 · {2}· 40,00/);
  });
});

describe("④ Dossier — « 🔒 archiviert · JJ.MM.AAAA » au jour de Berlin", () => {
  const stand = (eingefrorenAm) => {
    const html = renderToStaticMarkup(h(DossierTabelle, { zeilen: [{ weekTag: "2026-11-23", stand: ARCHIV_STAND.ARCHIVIERT,
      zeile: { eingefrorenAm, eingefrorenVon: "Probe Leitung", schaetzung: null, ausgezahlt: 0 } }] }));
    const m = /<span data-anker="kraftstoff\.dossier-stand"[^>]*>([^<]*)<\/span>/.exec(html);
    return m && m[1];
  };
  it("archivée lundi 30.11 à 00:30 : « archiviert · 30.11.2026 », pas le dimanche", () => {
    expect(stand("2026-11-29T23:30:00.000Z")).toMatch(/archiviert · 30\.11\.2026 · Probe Leitung$/);
  });
  for (const [x, soll, name] of FAELLE)
    it(`${name} : ${x} → ${de(soll)}`, () => {
      expect(stand(x)).toMatch(new RegExp(`archiviert · ${de(soll).replace(/\./g, "\\.")} · Probe Leitung$`));
    });
  it("illisible : pas de date, le reste de la ligne demeure", () => {
    expect(stand("2026-11-29T99:99:00Z")).toMatch(/archiviert · Probe Leitung$/);
  });
});
