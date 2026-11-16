// ============================================================
//  S7 · BANC D'UNITÉ (premier étage) — « Machbarkeit prüfen » sur le monde
//  inventé de Musterstadt (Wortlaut 268, Wortlaut 274 ; concept concret v1 §1,
//  concept « entreprise vivante » v1 §8).
//
//  CE QUE CE BANC TIENT, ET CE QU'IL NE TIENT PAS. Il appelle la fonction PURE
//  et lit ce qu'elle rend. Il ne voit aucun écran : rien de ce qui est vert ici
//  n'est une preuve d'écran (« un banc n'est pas un navigateur »).
//
//  LES ASSERTIONS DE LA MISSION, une par une :
//   ① la simulation nomme les deux nuits sans BÜP (mardi, mercredi) ;
//   ② l'option A nomme la vacation découverte à Beispielhausen, et dit qu'à
//     l'origine personne ne la remplace ;
//   ③ l'option B dit « Preis fehlt » et ne devine aucun montant ;
//   ④ l'option C rend les trois nuits réalisables ;
//   ⑤ le comparatif rend les DEUX résultats avec leurs hypothèses ;
//   ⑥ `weeks` est identique avant et après, octet pour octet ;
//  plus les trois états (`null` ≠ `[]`) et les motifs nommés.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  machbarkeit, ZEILEN_STAND, MACHBARKEIT_TEXT, MACHBARKEIT_AUSNAHME, AUSNAHME_TEXT,
  varianteFehler, annahmeFehler, varianteSchnappschuss, varianteText, auftragNaechte,
} from "../machbarkeit.js";
import { AUSNAHME, UNSICHER } from "../../bedarfsprognose.js";
import { netMinutes } from "../../lohn.js";
import { welt, NAECHTE } from "./_musterstadt-welt.js";

const zeile = (r, art, code = null) => r.zeilen.find((z) => z.art === art && (code == null || z.code === code));
const tief = (o) => { if (o && typeof o === "object" && !Object.isFrozen(o)) { Object.freeze(o); for (const v of Object.values(o)) tief(v); } return o; };

describe("① les fonctions : le tableau du §1, ligne par ligne", () => {
  const r = machbarkeit(welt());

  it("une ligne par fonction demandée, puis Matériel, Unterkunft, Wirtschaft — dans cet ordre", () => {
    expect(r.zeilen.map((z) => z.art + (z.code ? ":" + z.code : "")))
      .toEqual(["funktion:150", "funktion:100", "funktion:325", "material", "unterkunft", "wirtschaft"]);
    expect(r.schreibt).toBe(false);
    expect(r.planHinweis).toBe(MACHBARKEIT_TEXT.PLAN_UNVERAENDERT);
  });

  it("150 SA : cinq nuits couvertes, avec deux personnes (Anna en congé jeudi et vendredi)", () => {
    const sa = zeile(r, "funktion", "150");
    expect(sa.status).toBe(ZEILEN_STAND.GEDECKT);
    expect(sa.text).toBe(MACHBARKEIT_TEXT.GEDECKT);
    expect([...sa.personen].sort()).toEqual(["Anna Muster", "Bernd Muster"]);
    const jeudi = sa.naechte.find((n) => n.iso === "2026-10-15");
    expect(jeudi.ausgeschlossen).toContainEqual({ name: "Anna Muster", grund: AUSNAHME.ABWESEND });
  });

  it("100 SI : couvert, mais une disponibilité reste à confirmer — et la ligne dit laquelle", () => {
    const si = zeile(r, "funktion", "100");
    expect(si.status).toBe(ZEILEN_STAND.ZU_BESTAETIGEN);
    const mercredi = si.naechte.find((n) => n.iso === "2026-10-14");
    expect(mercredi.fehlt).toBe(0);
    expect(mercredi.sicher).toEqual(["Carla Muster"]);
    expect(mercredi.zuBestaetigen).toEqual([{ name: "Dirk Muster", grund: UNSICHER.VERFUEGBARKEIT_NICHT_ERKLAERT }]);
  });

  it("le repos ArbZG exclut Hans la nuit du lundi (il travaille mardi à 06:00), avec son motif", () => {
    const lundi = zeile(r, "funktion", "100").naechte.find((n) => n.iso === "2026-10-12");
    expect(lundi.ausgeschlossen).toContainEqual({ name: "Hans Beispiel", grund: MACHBARKEIT_AUSNAHME.ARBZG_RUHE });
    expect(AUSNAHME_TEXT[MACHBARKEIT_AUSNAHME.ARBZG_RUHE]).toBe("weniger als 11 Stunden Ruhe (ArbZG)");
    // Mardi, il n'est pas « repos » : il est pris ailleurs, et la ligne nomme où.
    const mardi = zeile(r, "funktion", "100").naechte.find((n) => n.iso === "2026-10-13");
    const hans = mardi.ausgeschlossen.find((x) => x.name === "Hans Beispiel");
    expect(hans.grund).toBe(AUSNAHME.ANDERWEITIG_EINGEPLANT);
    expect(hans.einsaetze[0].baustelle).toBe("Beispieldorf");
  });

  it("① 325 BÜP : la simulation nomme les DEUX nuits sans BÜP, mardi et mercredi", () => {
    const buep = zeile(r, "funktion", "325");
    expect(buep.status).toBe(ZEILEN_STAND.LUECKE);
    expect(buep.luecken).toEqual(["2026-10-13", "2026-10-14"]);
    const mardi = buep.naechte.find((n) => n.iso === "2026-10-13");
    expect(mardi.ausgeschlossen).toContainEqual(expect.objectContaining({ name: "Frieda Muster", grund: AUSNAHME.ANDERWEITIG_EINGEPLANT }));
    expect(mardi.ausgeschlossen).toContainEqual({ name: "Gustav Beispiel", grund: AUSNAHME.SCHEIN_ABGELAUFEN });
  });
});

describe("② le matériel et l'Unterkunft", () => {
  const r = machbarkeit(welt());
  it("l'équipement attendu est déjà affecté ailleurs le mardi, et la ligne nomme où", () => {
    const m = zeile(r, "material");
    expect(m.status).toBe(ZEILEN_STAND.LUECKE);
    expect(m.text).toBe(MACHBARKEIT_TEXT.MAT_GEBUNDEN);
    const mardi = m.positionen[0].naechte.find((n) => n.iso === "2026-10-13");
    expect(mardi).toMatchObject({ frei: 0, reicht: false, anderswo: [{ baustelle: "Beispielhausen", menge: 2 }] });
    expect(m.positionen[0].naechte.filter((n) => n.reicht).map((n) => n.iso))
      .toEqual(["2026-10-12", "2026-10-14", "2026-10-15", "2026-10-16"]);
  });
  it("une offre existe, la réservation n'est pas confirmée — l'état reste « à confirmer »", () => {
    const u = zeile(r, "unterkunft");
    expect(u.status).toBe(ZEILEN_STAND.ZU_BESTAETIGEN);
    expect(u.text).toBe(MACHBARKEIT_TEXT.UK_ANGEBOT);
    expect(u.angebot).toMatchObject({ name: "Pension Beispiel", preisProNacht: 50, gebucht: false });
  });
});

describe("③ les options A, B, C sous les nuits sans BÜP", () => {
  const r = machbarkeit(welt());
  it("② option A : Frieda, ET la vacation qu'elle découvre à Beispielhausen — sans remplaçant là-bas", () => {
    expect(r.optionen.A.map((l) => l.iso)).toEqual(["2026-10-13", "2026-10-14"]);
    for (const l of r.optionen.A) {
      expect(l.kandidaten.map((k) => k.name)).toEqual(["Frieda Muster"]);
      const [u] = l.kandidaten[0].ursprung;
      expect(u).toMatchObject({ baustelle: "Beispielhausen", code: "325", aufgedeckt: true });
      expect(u.einsatzId).toMatch(/^12\.10-18\.10\.26_0_[12]_0$/);
      expect(u.ersatzAmUrsprung).toEqual({ sicher: 0, zuBestaetigen: 0, namen: [] });
      expect(u.text, "le problème ne sort pas de l'écran").toBe(MACHBARKEIT_TEXT.OPTION_A_KEIN_ERSATZ);
      expect(l.kandidaten[0].arbzg, "ce qui n'est pas vérifié se dit").toBe("nicht_geprueft");
    }
  });
  it("③ option B : deux vacations BÜP, « Preis fehlt », aucun montant inventé", () => {
    expect(r.optionen.B).toEqual([expect.objectContaining({ code: "325", schichten: 2,
      naechte: ["2026-10-13", "2026-10-14"], preisJeSchicht: null, kosten: null,
      preisText: MACHBARKEIT_TEXT.PREIS_FEHLT, formel: null })]);
  });
  it("option B avec un prix SAISI : le montant et sa formule", () => {
    const w = welt();
    w.auftrag.fremdPreise = { 325: 640 };
    const b = machbarkeit(w).optionen.B[0];
    expect(b).toMatchObject({ preisJeSchicht: 640, kosten: 1280, preisText: null });
    expect(b.formel).toContain("2 × 640,00 €");
  });
  it("④ option C : les trois nuits réalisables, et la recette de ces trois nuits seulement", () => {
    expect(r.optionen.C.naechte).toEqual(["2026-10-12", "2026-10-15", "2026-10-16"]);
    expect(r.optionen.C.zuBestaetigen).toEqual([]);
    const h = netMinutes("22:00", "06:00") / 60;
    expect(r.optionen.C.erloes).toMatchObject({ zustand: "real", wert: Math.round(3 * h * (75 + 2 * 50 + 87.5) * 100) / 100 });
  });
});

describe("④ le comparatif trajets contre Unterkunft : deux résultats, leurs hypothèses", () => {
  const r = machbarkeit(welt());
  const W = r.wirtschaft;
  const h = netMinutes("22:00", "06:00") / 60;
  const erloes = Math.round(5 * h * 262.5 * 100) / 100;

  it("⑤ les deux résultats, et chacun se recompose par ses lignes", () => {
    expect(W.koepfe).toBe(4);
    expect(W.spalten.pendeln.ergebnis).toBe(Math.round((erloes - 6800 - 1800) * 100) / 100);
    expect(W.spalten.unterkunft.ergebnis).toBe(Math.round((erloes - 6800 - 360 - 1000) * 100) / 100);
    const fahrten = W.spalten.pendeln.zeilen.find((z) => z.feld === "fahrten");
    expect(fahrten.formel, "20 allers-retours × 2 × 300 km au Tankgeld de Kraftstoff").toBe("12000 km × 8 l/100 km × 1,88 €/l");
    expect(W.spalten.unterkunft.zeilen.find((z) => z.feld === "fahrten").posten.wert, "l'aller et le retour restent dus (269)").toBe(360);
    expect(W.spalten.unterkunft.zeilen.find((z) => z.feld === "uebernachtung").posten.wert).toBe(1000);
    expect(W.spalten.pendeln.zeilen.find((z) => z.feld === "uebernachtung").posten).toMatchObject({ zustand: "real", wert: 0 });
  });
  it("les hypothèses sont lisibles : nuits de nuit, prix par nuit et sa source, et la formule d'entscheidung.js", () => {
    expect(W.naechteJeKopf).toBe(5);
    expect(W.naechteFormel).toContain("Nachtschicht");
    expect(W.preisProNacht).toBe(50);
    expect(W.preisQuelle).toBe("angebot");
    expect(W.vergleich.formel).toContain("1.800,00 € Fahrten");
    expect(W.vorbehalte).toEqual([MACHBARKEIT_TEXT.FREMD_NICHT_ENTHALTEN, MACHBARKEIT_TEXT.ANGEBOT_ZU_BESTAETIGEN]);
  });
  it("un coût non renseigné ne devient pas zéro : le résultat se tait et nomme ce qui manque", () => {
    const w = welt();
    delete w.auftrag.wirtschaft.kostenOhneMobilitaetEuro;
    const s = machbarkeit(w).wirtschaft.spalten;
    expect(s.pendeln.ergebnis).toBeNull();
    expect(s.pendeln.fehlt).toEqual(["kosten"]);
    expect(machbarkeit(w).wirtschaft.zeile.text).toBe(MACHBARKEIT_TEXT.WI_TEIL);
  });
  it("un prix de vente absent n'est pas « 0 € » de recette", () => {
    const w = welt();
    delete w.preise.projekt.preise[325];
    const e = machbarkeit(w).wirtschaft.spalten.pendeln.zeilen.find((z) => z.feld === "erloes").posten;
    expect(e.zustand).toBe("unbekannt");
    expect(e.wert).toBeNull();
    expect(e.fehlendeCodes).toEqual(["325"]);
  });
});

describe("⑥ une simulation ne modifie pas le réel", () => {
  it("weeks est identique octet pour octet, même avec la semaine gelée en profondeur", () => {
    const w = welt();
    const avant = JSON.stringify(w.weeks);
    tief(w.weeks);
    expect(() => machbarkeit(w)).not.toThrow();
    expect(JSON.stringify(w.weeks)).toBe(avant);
  });
});

describe("⑦ trois états : une source non lue ne rend pas « faisable »", () => {
  it("sans plan ni effectif, il n'y a pas de tableau — `null`, pas `[]`", () => {
    const w = welt();
    const r = machbarkeit({ ...w, weeks: null });
    expect(r.zeilen).toBeNull();
    expect(r.stand.fehlendeQuellen).toContain("weeks");
  });
  it("titres non lus : la ligne SA ne dit plus « gedeckt », elle dit qu'elle ne peut pas juger", () => {
    const w = welt();
    const r = machbarkeit({ ...w, dokumente: { ...w.dokumente, qualis: null } });
    const sa = zeile(r, "funktion", "150");
    expect(sa.status).toBe(ZEILEN_STAND.NICHT_BEURTEILBAR);
    expect(sa.vorbehalt).toEqual(["qualis"]);
    // Sans les titres, Gustav (Schein BÜP échu le 30.09) redevient un candidat
    // et comble la place : c'est EXACTEMENT le faux « faisable » que la ligne
    // doit refuser. Elle ne dit ni « gedeckt » ni « zu bestätigen ».
    expect(zeile(r, "funktion", "325").status).toBe(ZEILEN_STAND.NICHT_BEURTEILBAR);
  });
  it("un juge absent ne peut qu'agrandir la capacité : une lacune trouvée sans lui reste une lacune", () => {
    const w = welt();
    // Les Schulungen non lues : personne n'en sort exclu, et pourtant mardi et
    // mercredi restent sans BÜP — la lacune est donc sûre, elle se dit telle.
    const r = machbarkeit({ ...w, dokumente: { ...w.dokumente, schulungen: null } });
    expect(zeile(r, "funktion", "325").status).toBe(ZEILEN_STAND.LUECKE);
    expect(zeile(r, "funktion", "325").vorbehalt).toEqual(["schulungen"]);
    expect(zeile(r, "funktion", "150").status).toBe(ZEILEN_STAND.NICHT_BEURTEILBAR);
    expect(r.stand.fehlendeQuellen).toEqual(["schulungen"]);
  });
  it("disponibilités non lues : à confirmer, jamais « disponible »", () => {
    const w = welt();
    const r = machbarkeit({ ...w, verf: null });
    const si = zeile(r, "funktion", "100");
    expect(si.status).toBe(ZEILEN_STAND.ZU_BESTAETIGEN);
    expect(si.naechte[0].zuBestaetigen.every((x) => x.grund === UNSICHER.VERFUEGBARKEIT_NICHT_GELESEN)).toBe(true);
  });
  it("inventaire non lu, décisions d'Unterkunft non lues : la ligne le dit", () => {
    const w = welt();
    const r = machbarkeit({ ...w, material: null, unterkuenfte: { ...w.unterkuenfte, entscheidungen: null } });
    expect(zeile(r, "material")).toMatchObject({ status: ZEILEN_STAND.NICHT_BEURTEILBAR, text: MACHBARKEIT_TEXT.MAT_NICHT_GELESEN });
    expect(zeile(r, "unterkunft")).toMatchObject({ status: ZEILEN_STAND.NICHT_BEURTEILBAR, text: MACHBARKEIT_TEXT.UK_NICHT_GELESEN });
  });
  it("le stand porte l'heure de lecture, la période et ses limites (§8)", () => {
    const r = machbarkeit(welt());
    expect(r.stand.gelesenAm).toBe("2026-10-01T09:00:00.000Z");
    expect(r.stand.zeitraum).toEqual({ von: NAECHTE[0], bis: NAECHTE[4] });
    expect(r.stand.fehlendeQuellen).toEqual([]);
    expect(r.stand.grenzen.length).toBeGreaterThan(0);
  });
  it("une date illisible n'entre pas, elle est rendue à part", () => {
    expect(auftragNaechte({ naechte: ["2026-10-12", "31.02.2026", "2026-02-30"] }))
      .toEqual({ naechte: ["2026-10-12"], unlesbar: ["31.02.2026", "2026-02-30"] });
  });
});

describe("⑧ la variante : ce que la porte exige", () => {
  it("option connue et motif obligatoire ; l'acceptation exige au moins une condition écrite", () => {
    expect(varianteFehler({ option: "C", grund: "" })).toBe("Grund ist Pflicht");
    expect(varianteFehler({ option: "Z", grund: "x" })).toBe("Unbekannte Option");
    expect(varianteFehler({ option: "C", grund: "Kunde fragt drei Nächte an" })).toBeNull();
    expect(annahmeFehler({ bedingungen: ["  "], grund: "ok" })).toBe("Mindestens eine Bedingung ist Pflicht");
    expect(annahmeFehler({ bedingungen: ["BÜP Di/Mi extern"], grund: "" })).toBe("Grund ist Pflicht");
    expect(annahmeFehler({ bedingungen: ["BÜP Di/Mi extern"], grund: "GF-Freigabe" })).toBeNull();
  });
  it("le cliché garde ce qui a été montré, sans aucune référence vivante au plan", () => {
    const r = machbarkeit(welt());
    const s = varianteSchnappschuss(r, { option: "C" });
    expect(s.option_C).toMatchObject({ naechte: ["2026-10-12", "2026-10-15", "2026-10-16"] });
    expect(s.zeilen.find((z) => z.label === "325 BÜP").luecken).toEqual(["2026-10-13", "2026-10-14"]);
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
    expect(varianteText({ option: "C" })).toBe("Variante C");
    expect(varianteSchnappschuss({ zeilen: null }, {})).toBeNull();
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
