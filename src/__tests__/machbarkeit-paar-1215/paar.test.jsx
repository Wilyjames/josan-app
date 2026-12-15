// ============================================================
//  HOTFIX 15.12 — clé hotfix:machbarkeit_paar_1215 (lib/zwilling/paar1215.js ; fiche docs/schalter/hotfix-machbarkeit-paar-1215.md).
//  Revue externe « Limites du jumeau » (travail/DOK/REVUE-EXTERNE-LIMITES-JUMEAU-1215.md), points 1, 3 et 6, rejoués tels
//  quels sur les vraies portes : wochePruefen → machbarkeit, bedarfsprognose → abdeckung4Wochen → abdeckungBefund,
//  machbarkeit (Unterkunft, Material). Données inventées. AUS : le défaut d'aujourd'hui est épinglé ; AN : le critère
//  de réussite de la revue.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { MACHBARKEIT_PAAR_SCHALTER, paarAn, zeitfenster, kollidiert, doppelteMaterialZeilen, materialZusammenfuehren } from "../../lib/zwilling/paar1215.js";
import { wochePruefen } from "../../modules/einsatzsteuerung/wochePruefen.js";
import { WochePruefenErgebnis } from "../../modules/einsatzsteuerung/components/WochePruefen.jsx";
import { machbarkeit, ZEILEN_STAND } from "../../lib/zwilling/machbarkeit.js";
import { bedarfsprognose } from "../../lib/bedarfsprognose.js";
import { abdeckung4Wochen } from "../../modules/zwillingRegler/etape6/vorausblick.js";
import { abdeckungBefund } from "../../modules/zwillingRegler/verhalten/appZwilling.js";
import { emptyBlock } from "../../lib/woche.js";
import { welt as musterstadt } from "../../lib/zwilling/__tests__/_musterstadt-welt.js";

const karte = (an, extra = {}) => schalterLeserSetzen(() => ({ ...(an ? { [MACHBARKEIT_PAAR_SCHALTER]: "an" } : {}), ...extra }));
afterEach(() => schalterLeserSetzen(null));

// ---- une semaine : des Kästen, chacun avec ses postes ouverts (fonction posée, personne absente) ----
const MONTAG = new Date(2026, 9, 12);   // lundi 12.10.2026 (heure locale : la règle du plan)
const ISO = ["2026-10-12", "2026-10-13", "2026-10-14"];
function kasten(titel, d, uhrzeit, funktionen) {
  const b = emptyBlock();
  b.titles = Array(7).fill(titel);
  b.days[d] = { ...b.days[d], uhrzeit, kunde: "Musterkunde" };
  b.pers = funktionen.map((fn) => { const p = { perDay: Array(7).fill(null).map(() => ({})) }; p.perDay[d] = { funktion: fn, gemeldet: "" }; return p; });
  return b;
}
function woche(kaesten, personen = [{ id: "ma-a", name: "A. Muster", scheine: ["SiPo-Schein"] }], verf = "ja") {
  const week = { tag: "12.10-18.10.26", monday: MONTAG.toISOString(), blocks: kaesten };
  return {
    week, weeks: [week],
    sd: { mitarbeiter: personen.map(({ id, name }) => ({ id, name })) },
    verf: Object.fromEntries(personen.map((p) => [p.id, Object.fromEntries(ISO.map((i) => [i, verf]))])),
    antraege: [],
    dokumente: { maDokumente: [], dokumentTypen: [], schulungen: [],
      qualis: personen.flatMap((p) => (p.scheine || []).map((n, i) => ({ id: `${p.id}-${i}`, maId: p.id, name: n, ablauf: "2028-01-01" }))) },
    jetzt: "2026-10-01T09:00:00.000Z",
  };
}
const kurz = (r) => r.zeilen.map((z) => [z.baustelle, z.code, z.fehlt, z.status]);

describe("la clé", () => {
  it("éteinte sans carte, allumée par « an » seulement", () => {
    karte(false); expect(paarAn()).toBe(false);
    schalterLeserSetzen(() => ({ [MACHBARKEIT_PAAR_SCHALTER]: "ein" })); expect(paarAn()).toBe(false);
    karte(true); expect(paarAn()).toBe(true);
  });
});

describe("① un seul agent pour deux postes simultanés (revue, point 1)", () => {
  const AB = () => woche([kasten("A", 0, "22:00-06:00", ["100 SI"]), kasten("B", 0, "22:00-06:00", ["100 SI"])]);
  it("AUS (aujourd'hui) : A et B se croient couverts par la même personne — « 2 offen · machbar », 0 Lücke", () => {
    karte(false);
    const r = wochePruefen(AB());
    expect(r.posten).toBe(2);
    expect(r.luecken).toBe(0);
    expect(kurz(r)).toEqual([["A", "100", 0, ZEILEN_STAND.GEDECKT], ["B", "100", 0, ZEILEN_STAND.GEDECKT]]);
  });
  it("AN : 1 couvert, 1 manquant, et le conflit nomme l'autre créneau", () => {
    karte(true);
    const r = wochePruefen(AB());
    expect(r.luecken).toBe(1);
    expect(r.fehlen).toBe(1);
    expect(kurz(r)).toEqual([["A", "100", 0, ZEILEN_STAND.GEDECKT], ["B", "100", 1, ZEILEN_STAND.LUECKE]]);
    expect(r.zeilen[0].zugeteilt).toEqual({ sicher: 1, zuBestaetigen: 0 });
    expect(r.zeilen[1].konflikt).toEqual([{ baustelle: "A", iso: "2026-10-12", uhrzeit: "22:00-06:00", label: "100 SI" }]);
    expect(r.zeilen[0].konflikt.map((k) => k.baustelle)).toEqual(["B"]);
  });
  it("témoin : deux postes dans UN Kasten donnaient déjà 1 Lücke — inchangé AUS et AN", () => {
    for (const an of [false, true]) {
      karte(an);
      const r = wochePruefen(woche([kasten("A", 0, "22:00-06:00", ["100 SI", "100 SI"])]));
      expect([r.luecken, r.zeilen[0].fehlt]).toEqual([1, 1]);
    }
  });
  it("variante SI + SA : un agent habilité aux deux, A demande SI, B demande SA aux mêmes heures", () => {
    const w = () => woche([kasten("A", 0, "22:00-06:00", ["100 SI"]), kasten("B", 0, "22:00-06:00", ["150 SA"])],
      [{ id: "ma-a", name: "A. Muster", scheine: ["SiPo-Schein", "Sakra-Schein"] }]);
    karte(false); expect(wochePruefen(w()).luecken).toBe(0);
    karte(true);
    const r = wochePruefen(w());
    expect([r.luecken, r.fehlen]).toEqual([1, 1]);
    expect(r.zeilen.find((z) => z.code === "150").konflikt[0]).toMatchObject({ baustelle: "A", label: "100 SI" });
  });
  it("après minuit : A lundi 22:00-06:00 et B mardi 05:00-13:00 se chevauchent → 1 manquant", () => {
    karte(true);
    const r = wochePruefen(woche([kasten("A", 0, "22:00-06:00", ["100 SI"]), kasten("B", 1, "05:00-13:00", ["100 SI"])]));
    expect(r.fehlen).toBe(1);
  });
  it("repos : B mardi 14:00-22:00 laisse 8 h après A (moins de 11 h) → 1 manquant ; B mardi 22:00-06:00 (16 h) → les deux tenus", () => {
    karte(true);
    expect(wochePruefen(woche([kasten("A", 0, "22:00-06:00", ["100 SI"]), kasten("B", 1, "14:00-22:00", ["100 SI"])])).fehlen).toBe(1);
    const r = wochePruefen(woche([kasten("A", 0, "22:00-06:00", ["100 SI"]), kasten("B", 1, "22:00-06:00", ["100 SI"])]));
    expect([r.fehlen, r.luecken]).toEqual([0, 0]);
    expect(r.zeilen.every((z) => z.konflikt.length === 0)).toBe(true);
  });
  it("« à confirmer » se distingue d'« affecté » : une disponibilité non déclarée est attribuée comme « zu bestätigen »", () => {
    karte(true);
    const r = wochePruefen(woche([kasten("A", 0, "22:00-06:00", ["100 SI"])], undefined, ""));
    expect(r.zeilen[0]).toMatchObject({ fehlt: 0, status: ZEILEN_STAND.ZU_BESTAETIGEN, zugeteilt: { sicher: 0, zuBestaetigen: 1 } });
  });
  it("créneaux : la nuit finit le lendemain ; une heure illisible occupe la journée", () => {
    const f = zeitfenster("2026-10-12", "22:00-06:00");
    expect(f.bis - f.von).toBe(480);
    expect(zeitfenster("2026-10-12", "").gelesen).toBe(false);
    expect(kollidiert(zeitfenster("2026-10-12", "06:00-14:00"), zeitfenster("2026-10-13", "06:00-14:00"))).toBe(false);
  });
  it("l'écran dit le manque, l'attribution et le conflit", () => {
    karte(true);
    const html = renderToStaticMarkup(h(WochePruefenErgebnis, { ergebnis: wochePruefen(AB()) }));
    expect(html).toContain("<b>1</b> Posten fehlt");
    expect(html).toContain("Dieselben Personen werden auch gebraucht für");
    expect(html).toContain("zugeteilt 1");
    karte(false);
    const aus = renderToStaticMarkup(h(WochePruefenErgebnis, { ergebnis: wochePruefen(AB()) }));
    expect(aus).not.toContain("Posten fehlt");
    expect(aus).not.toContain("zwilling.woche.konflikt");
  });
});

describe("① la prévision (bedarfsprognose) : une personne une fois par jour, toutes fonctions confondues", () => {
  const mo = () => { const h0 = new Date(); return new Date(Date.UTC(h0.getFullYear(), h0.getMonth(), h0.getDate() + 7 - ((h0.getDay() + 6) % 7))); };
  function prog() {
    const m = mo();
    const b = kasten("A", 0, "22:00-06:00", ["100 SI"]);
    const c = kasten("B", 0, "22:00-06:00", ["150 SA"]);
    const iso0 = m.toISOString().slice(0, 10);
    return { weeks: [{ tag: "x", monday: m.toISOString(), blocks: [b, c] }], sd: { mitarbeiter: [{ id: "ma-a", name: "A. Muster" }] },
      verf: { "ma-a": { [iso0]: "ja" } }, antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
      qualis: [{ id: "q1", maId: "ma-a", name: "SiPo-Schein", ablauf: "2030-01-01" }, { id: "q2", maId: "ma-a", name: "Sakra-Schein", ablauf: "2030-01-01" }],
      horizontKW: 2, jetzt: new Date() };
  }
  const zahlen = (p) => p.zeilen.map((z) => [z.funktion, z.bedarf, z.kapazitaet, z.defizit]);
  it("AUS : SI et SA comptent chacune la même personne — aucun déficit", () => {
    karte(false);
    expect(zahlen(bedarfsprognose(prog()))).toEqual([["100", 1, 1, 0], ["150", 1, 1, 0]]);
  });
  it("AN : 1 couvert, 1 manquant ; la carte Abdeckung le dit", () => {
    karte(true, { "hotfix:abdeckung_1214": "an" });
    const p = bedarfsprognose(prog());
    expect(zahlen(p)).toEqual([["100", 1, 1, 0], ["150", 1, 0, 1]]);
    expect(p.zeilen[0].detail.geteilt).toBe(1);
    const b = abdeckungBefund({ abdeckung: abdeckung4Wochen(p) });
    expect(b.titel).toMatch(/^KW \d\d: 1 Schichttag noch nicht besetzt$/);
    expect(b.zeilen[0].warum).toContain("Eine Person zählt je Tag nur einmal, auch wenn sie mehrere Funktionen kann (1 Personen-Tag betroffen).");
  });
});

describe("③ une réservation partielle ne vaut plus « gebucht » (revue, point 3)", () => {
  const w = (von, bis) => { const x = musterstadt(); x.unterkuenfte.entscheidungen[0] = { ...x.unterkuenfte.entscheidungen[0], schritt: "gebucht", von, bis }; return x; };
  const uk = (r) => r.zeilen.find((z) => z.art === "unterkunft");
  it("AUS (aujourd'hui) : 1 nuit réservée sur 5 → « Unterkunft gebucht », gedeckt", () => {
    karte(false);
    expect(uk(machbarkeit(w("2026-10-12", "2026-10-12")))).toMatchObject({ status: ZEILEN_STAND.GEDECKT });
  });
  it("AN : 1 nuit sur 5 → 4 nuits à traiter, l'arrivée couverte, le départ non", () => {
    karte(true);
    const z = uk(machbarkeit(w("2026-10-12", "2026-10-12")));
    expect(z.status).toBe(ZEILEN_STAND.LUECKE);
    expect(z.fehlendeNaechte).toEqual(["2026-10-13", "2026-10-14", "2026-10-15", "2026-10-16"]);
    expect([z.gedeckteNaechte, z.naechteGesamt]).toEqual([1, 5]);
    expect(z.anreise).toEqual({ iso: "2026-10-12", gedeckt: true });
    expect(z.abreise).toEqual({ iso: "2026-10-16", gedeckt: false });
    expect(z.naechte1215[0]).toMatchObject({ betten: 1, benoetigt: 4, belegt: ["Anna Muster"], fehlt: 3 });
  });
  it("AN : toutes les nuits réservées pour une personne sur quatre → à confirmer (lits), pas « gebucht »", () => {
    karte(true);
    const z = uk(machbarkeit(w("2026-10-12", "2026-10-16")));
    expect(z.status).toBe(ZEILEN_STAND.ZU_BESTAETIGEN);
    expect(z.fehlendeNaechte).toEqual([]);
    expect(z.zuWenigBetten.length).toBe(5);
  });
});

describe("⑥ deux lignes de matériel ne consomment plus le même stock (revue, point 6)", () => {
  const w = () => { const x = musterstadt(); x.weeks[0].blocks[0].mat = []; x.auftrag.material = [{ name: "Funkgerät", menge: 2 }, { name: "Funkgerät", menge: 2 }]; return x; };
  const mat = (r) => r.zeilen.find((z) => z.art === "material");
  it("AUS (aujourd'hui) : « Funkgerät: 2, Funkgerät: 2 » pour 2 en stock → couvert", () => {
    karte(false);
    expect(mat(machbarkeit(w())).status).toBe(ZEILEN_STAND.GEDECKT);
  });
  it("AN : 4 demandés, 2 disponibles → manque 2, une position, deux lignes fusionnées", () => {
    karte(true);
    const m = mat(machbarkeit(w()));
    expect(m.status).toBe(ZEILEN_STAND.LUECKE);
    expect(m.positionen).toHaveLength(1);
    expect(m.positionen[0]).toMatchObject({ name: "Funkgerät", menge: 4, zusammengefasst: 2 });
    expect(m.positionen[0].naechte.every((n) => n.fehlt === 2)).toBe(true);
  });
  it("à la saisie : les doublons sont nommés et la fusion additionne", () => {
    const l = [{ name: "Funkgerät", menge: "2" }, { name: "funkgerät ", menge: "2" }, { name: "Kabel", menge: "1,5" }];
    expect(doppelteMaterialZeilen(l)).toEqual([{ name: "Funkgerät", zeilen: 2, mengen: ["2", "2"] }]);
    expect(materialZusammenfuehren(l)).toEqual([{ name: "Funkgerät", menge: "4" }, { name: "Kabel", menge: "1,5" }]);
  });
});

describe("l'écran Machbarkeit (sous la clé)", async () => {
  const { UkNaechte1215, MaterialDoppelt1215 } = await import("../../modules/projekte/machbarkeitPaar1215.jsx");
  it("le logement nuit par nuit : nuits gebucht / offen, arrivée, départ, occupants", () => {
    karte(true);
    const x = musterstadt(); x.unterkuenfte.entscheidungen[0] = { ...x.unterkuenfte.entscheidungen[0], schritt: "gebucht", von: "2026-10-12", bis: "2026-10-12" };
    const z = machbarkeit(x).zeilen.find((r) => r.art === "unterkunft");
    const html = renderToStaticMarkup(h(UkNaechte1215, { z }));
    expect(html).toContain("1 von 5 Nächten gebucht");
    expect(html).toContain("4 Nächte offen");
    expect(html).toContain("1 Bett für 4 Personen (Anna Muster)");
    expect(html).toMatch(/Abreise [^:]+: nicht gebucht/);
  });
  it("les doublons de matériel : nommés, et un bouton qui fusionne (title dit ce qu'il fait)", () => {
    let neu = null;
    const el = MaterialDoppelt1215({ material: [{ name: "Funkgerät", menge: "2" }, { name: "Funkgerät", menge: "2" }], onZusammen: (m) => { neu = m; } });
    const html = renderToStaticMarkup(el);
    expect(html).toContain("<b>Funkgerät</b> steht 2× in der Liste (2 + 2)");
    expect(html).toContain('title="Fasst gleiche Artikel zu einer Zeile zusammen; die Mengen werden addiert."');
    const knopf = el.props.children[1];
    knopf.props.onClick();
    expect(neu).toEqual([{ name: "Funkgerät", menge: "4" }]);
    expect(MaterialDoppelt1215({ material: [{ name: "Funkgerät", menge: "2" }], onZusammen: () => {} })).toBe(null);
  });
});

describe("complément (audit AUTO-LN) : trois Kästen, le déficit jour par jour, jeTag", () => {
  const SA2 = [{ id: "ma-a", name: "A. Muster", scheine: ["Sakra-Schein"] }, { id: "ma-b", name: "B. Muster", scheine: ["Sakra-Schein"] }];
  it("(A) AUS : 3 Kästen le même lundi, 1×150 SA chacun, 2 SA libres → 3 « gedeckt », 0 Lücke", () => {
    karte(false);
    const r = wochePruefen(woche(["A", "B", "C"].map((t) => kasten(t, 0, "22:00-06:00", ["150 SA"])), SA2));
    expect([r.luecken, ...kurz(r).map((z) => z[2])]).toEqual([0, 0, 0, 0]);
  });
  it("(A) AN : il en manque 1 — 2 tenus, 1 Lücke", () => {
    karte(true);
    const r = wochePruefen(woche(["A", "B", "C"].map((t) => kasten(t, 0, "22:00-06:00", ["150 SA"])), SA2));
    expect(r.luecken).toBe(1);
    expect(r.fehlen).toBe(1);
    expect(kurz(r).map((z) => z[2]).sort()).toEqual([0, 0, 1]);
  });
  const mo = () => { const h0 = new Date(); return new Date(Date.UTC(h0.getFullYear(), h0.getMonth(), h0.getDate() + 7 - ((h0.getDay() + 6) % 7))); };
  const isoPlus = (m, d) => new Date(m.getTime() + d * 864e5).toISOString().slice(0, 10);
  function prog() {   // lundi 3 SA, mardi 1 SA ; 2 SA libres les deux jours
    const m = mo();
    const blocks = [kasten("A", 0, "22:00-06:00", ["150 SA"]), kasten("B", 0, "22:00-06:00", ["150 SA"]), kasten("C", 0, "22:00-06:00", ["150 SA"]), kasten("D", 1, "22:00-06:00", ["150 SA"])];
    const tage = { [isoPlus(m, 0)]: "ja", [isoPlus(m, 1)]: "ja" };
    return { weeks: [{ tag: "x", monday: m.toISOString(), blocks }], sd: { mitarbeiter: SA2.map(({ id, name }) => ({ id, name })) },
      verf: { "ma-a": tage, "ma-b": tage }, antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
      qualis: SA2.map((p, i) => ({ id: `q${i}`, maId: p.id, name: "Sakra-Schein", ablauf: "2030-01-01" })), horizontKW: 2, jetzt: new Date() };
  }
  const zahlen = (p) => p.zeilen.map((z) => [z.funktion, z.bedarf, z.kapazitaet, z.defizit]);
  it("(B) AUS : Σbesoin − Σcapacité sur la semaine — 4 − 4 → déficit 0", () => {
    karte(false);
    const p = bedarfsprognose(prog());
    expect(zahlen(p)).toEqual([["150", 4, 4, 0]]);
    expect(p.zeilen[0].jeTag).toBe(undefined);
  });
  it("(B) AN : jour par jour — lundi 3 contre 2 → il en manque 1 ; jeTag dit chaque jour", () => {
    karte(true, { "hotfix:abdeckung_1214": "an" });
    const p = bedarfsprognose(prog());
    expect(zahlen(p)).toEqual([["150", 4, 4, 1]]);
    expect(p.zeilen[0].jeTag).toEqual([{ iso: isoPlus(mo(), 0), bedarf: 3, kapazitaet: 2 }, { iso: isoPlus(mo(), 1), bedarf: 1, kapazitaet: 2 }]);
    const ab = abdeckung4Wochen(p);
    expect(ab.wochen[0].defizit).toBe(1);
    expect(ab.wochen[0].ton).toBe("gefahr");
    expect(abdeckungBefund({ abdeckung: ab }).titel).toMatch(/^KW \d\d: 1 Schichttag noch nicht besetzt$/);
  });
  it("Vorausblick : AUS « Alle Wochen sind gedeckt. », AN la Lücke", async () => {
    const { vorausblickRechnen } = await import("../../modules/zwillingRegler/etape6/components/Vorausblick.jsx");
    const lauf = (an) => {
      karte(an, { "hotfix:abdeckung_1214": "an" });
      const q = prog();
      return vorausblickRechnen({ weeks: q.weeks, sd: q.sd, verf: q.verf, antraege: [], qualis: q.qualis, vw: { schulungen: [], maDokumente: [], dokumentTypen: [] } },
        { prognose: (a) => bedarfsprognose({ ...a, horizontKW: 2 }), vorschau: () => null, jetzt: new Date() }).abdeckung.wochen[0];
    };
    expect([lauf(false).defizit, lauf(false).ton]).toEqual([0, "ok"]);
    expect([lauf(true).defizit, lauf(true).ton]).toEqual([1, "gefahr"]);
  });
});

describe("sha suivant (DOK 15.12) : le motif Material dit la vraie cause ; le singulier sur la carte Abdeckung", () => {
  const mat = (r) => r.zeilen.find((z) => z.art === "material");
  const doppelt = () => { const x = musterstadt(); x.weeks[0].blocks[0].mat = []; x.auftrag.material = [{ name: "Funkgerät", menge: 2 }, { name: "Funkgerät", menge: 2 }]; return x; };
  it("AUS : le motif d'aujourd'hui, inchangé (« gebunden »)", () => {
    karte(false);
    karte(true); const gebunden = mat(machbarkeit(musterstadt())).text; karte(false);
    expect(mat(machbarkeit(musterstadt())).text).toBe(gebunden);
    expect(gebunden).toBe("Ein erwartetes Gerät ist bereits anderweitig gebunden");
  });
  it("AN : stock trop petit → « 4 gebraucht, 2 frei — 2 fehlen (je Nacht) », pas « gebunden »", () => {
    karte(true);
    expect(mat(machbarkeit(doppelt())).text).toBe("4 gebraucht, 2 frei — 2 fehlen (je Nacht)");
  });
  it("AN : vraiment pris ailleurs (le stock suffirait) → le motif « gebunden » reste", () => {
    karte(true);
    const m = mat(machbarkeit(musterstadt()));
    expect(m.status).toBe(ZEILEN_STAND.LUECKE);
    expect(m.text).toBe("Ein erwartetes Gerät ist bereits anderweitig gebunden");
  });
  const mo = () => { const h0 = new Date(); return new Date(Date.UTC(h0.getFullYear(), h0.getMonth(), h0.getDate() + 7 - ((h0.getDay() + 6) % 7))); };
  function prog() {   // lundi : 2 SA demandés ; une seule personne SA, sans réponse → 1 Schichttag sûrement sans personne, 1 Person
    const m = mo(); const iso0 = m.toISOString().slice(0, 10);
    return { weeks: [{ tag: "x", monday: m.toISOString(), blocks: [kasten("A", 0, "22:00-06:00", ["150 SA"]), kasten("B", 0, "22:00-06:00", ["150 SA"])] }], sd: { mitarbeiter: [{ id: "ma-a", name: "A. Muster" }] },
      verf: { "ma-a": { [iso0]: "" } }, antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
      qualis: [{ id: "q1", maId: "ma-a", name: "Sakra-Schein", ablauf: "2030-01-01" }], horizontKW: 2, jetzt: new Date() };
  }
  const kacheln = () => abdeckungBefund({ abdeckung: abdeckung4Wochen(bedarfsprognose(prog())) }).zahlen.map((z) => [z.n, z.text]);
  it("AUS : « 1 Schichttage … », « 1 Personen … » (aujourd'hui)", () => {
    karte(false, { "hotfix:abdeckung_1214": "an" });
    expect(kacheln()).toEqual([[1, "Schichttage ohne Person"], ["1 von 1", "Wochen mit Lücken"], [1, "Personen ohne Rückmeldung zur Verfügbarkeit"]]);
  });
  it("AN : « 1 Schichttag ohne Person », « 1 Person ohne Rückmeldung zur Verfügbarkeit »", () => {
    karte(true, { "hotfix:abdeckung_1214": "an" });
    expect(kacheln()).toEqual([[1, "Schichttag ohne Person"], ["1 von 1", "Wochen mit Lücken"], [1, "Person ohne Rückmeldung zur Verfügbarkeit"]]);
  });
});
