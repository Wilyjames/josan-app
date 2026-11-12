// ============================================================
//  10.11.2026 · MIETMATERIAL — LE BANC DE LA LOGIQUE ET DES PORTES.
//  le propriétaire : « le prix, les costings, le temps d'utilisation […] la
//  Buchhaltung du matériel et le suivi du retour ».
//   ① la durée et les coûts (jour, semaine commencée, forfait, frais annexes,
//     Kaution hors coûts), la part de chaque mois ;
//   ② l'alerte de retour (≤ 3 jours, en retard, chantier terminé) et le statut ;
//   ③ les portes : droit, juge, double clic, retour confirmé, son retrait,
//     archivage réversible — jamais de suppression ; la trace ;
//   ④ les droits d'affichage des montants (liste blanche) ;
//   ⑤ totaux, filtres et CSV.
//  Noms de personnes et de loueurs : fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import {
  mietTage, mietKosten, kostenImMonat, mieteHinweise, rueckgabeWarnung, mieteStatus, mieteFehler, mieteNormieren,
  rueckgabeFehlerMiete, mieteGeldSicht, MIETE_GELD_ROLLEN, mieteFiltern, mieteSummen, mieteKennzahlen, mieteCsv,
  mieteMonateVon, MIETE_FEHLER, istArchiviert, csvText,
} from "../miete.js";

const basis = (x = {}) => ({ id: "m1", bezeichnung: "Minibagger", menge: 1, vermieter: { name: "Muster-Verleih", kontakt: "0000 111" },
  baustelle: "Bahnhof Nord", beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: 45,
  nebenkosten: [{ id: "a", art: "lieferung", betrag: 80 }, { id: "b", art: "kaution", betrag: 500 }], status: "im_einsatz", ...x });

describe("① durée et coûts", () => {
  it("les jours comptent du début à aujourd'hui, bornes comprises ; 0 avant le début", () => {
    expect(mietTage(basis(), "2026-11-10")).toBe(10);
    expect(mietTage(basis(), "2026-11-01")).toBe(1);
    expect(mietTage(basis({ beginn: "2026-11-15" }), "2026-11-10")).toBe(0);
  });
  it("au retour, la durée s'arrête au jour du retour réel", () => {
    expect(mietTage(basis({ rueckgabeIst: "2026-11-05" }), "2026-11-30")).toBe(5);
  });
  it("loyer au jour + frais annexes ; la Kaution est à part, hors coûts", () => {
    const k = mietKosten(basis(), "2026-11-10");
    expect(k).toMatchObject({ tage: 10, grund: 450, neben: 80, gesamt: 530, kaution: 500, endgueltig: false });
  });
  it("semaine COMMENCÉE, forfait", () => {
    expect(mietKosten(basis({ preisArt: "woche", preis: 300, nebenkosten: [] }), "2026-11-10").gesamt).toBe(600);
    expect(mietKosten(basis({ preisArt: "woche", preis: 300, nebenkosten: [] }), "2026-11-07").gesamt).toBe(300);
    expect(mietKosten(basis({ preisArt: "pauschal", preis: 1200, nebenkosten: [] }), "2026-11-03").gesamt).toBe(1200);
  });
  it("relecture C4 : au jour, le prix est PAR PIÈCE — Menge 1 / 3 / 2,5", () => {
    const tag = (menge) => mietKosten(basis({ menge, nebenkosten: [] }), "2026-11-10");
    expect(tag(1)).toMatchObject({ tage: 10, grund: 450, gesamt: 450 });
    expect(tag(3)).toMatchObject({ tage: 10, grund: 1350, gesamt: 1350 });
    expect(tag(2.5)).toMatchObject({ tage: 10, grund: 1125, gesamt: 1125 });
    expect(mietKosten(basis({ menge: mieteNormieren({ menge: "2,5" }).menge, nebenkosten: [] }), "2026-11-10").gesamt, "saisie allemande « 2,5 »").toBe(1125);
  });
  it("relecture C4 : à la semaine commencée, le prix est PAR PIÈCE — Menge 1 / 3 / 2,5", () => {
    const woche = (menge) => mietKosten(basis({ menge, preisArt: "woche", preis: 300, nebenkosten: [] }), "2026-11-10").gesamt;
    expect(woche(1)).toBe(600);
    expect(woche(3)).toBe(1800);
    expect(woche(2.5)).toBe(1500);
  });
  it("relecture C4 : le forfait est le TOTAL, jamais multiplié — Menge 1 / 3 / 2,5", () => {
    for (const menge of [1, 3, 2.5]) expect(mietKosten(basis({ menge, preisArt: "pauschal", preis: 1200, nebenkosten: [] }), "2026-11-10").gesamt, String(menge)).toBe(1200);
  });
  it("relecture C4 : les frais annexes restent comptés UNE fois, la Kaution reste à part", () => {
    expect(mietKosten(basis({ menge: 3 }), "2026-11-10")).toMatchObject({ grund: 1350, neben: 80, gesamt: 1430, kaution: 500 });
  });
  it("relecture C4 : une Menge absente ou illisible vaut 1 (les locations déjà saisies ne changent pas)", () => {
    for (const menge of [undefined, null, "", 0, -2, "abc"]) expect(mietKosten(basis({ menge, nebenkosten: [] }), "2026-11-10").gesamt, String(menge)).toBe(450);
  });
  it("relecture C4 : la part de chaque mois compte la Menge, et la somme des mois reste le total", () => {
    const m = basis({ menge: 3, beginn: "2026-10-28", rueckgabeIst: "2026-11-03" });
    expect(kostenImMonat(m, "2026-10", "2026-11-30")).toBe(4 * 45 * 3 + 80);
    expect(kostenImMonat(m, "2026-11", "2026-11-30")).toBe(3 * 45 * 3);
    const w = basis({ menge: 2.5, preisArt: "woche", preis: 300, beginn: "2026-10-28", rueckgabeIst: "2026-11-10", nebenkosten: [] });
    expect(kostenImMonat(w, "2026-10", "2026-11-30") + kostenImMonat(w, "2026-11", "2026-11-30")).toBe(mietKosten(w, "2026-11-30").gesamt);
    const p = basis({ menge: 3, preisArt: "pauschal", preis: 99, beginn: "2026-10-28", rueckgabeIst: "2026-11-03", nebenkosten: [] });
    expect([kostenImMonat(p, "2026-10", "2026-11-30"), kostenImMonat(p, "2026-11", "2026-11-30")]).toEqual([99, 0]);
  });
  it("coût final : figé au retour (endgueltig)", () => {
    const k = mietKosten(basis({ rueckgabeIst: "2026-11-04" }), "2026-12-31");
    expect(k).toMatchObject({ tage: 4, gesamt: 4 * 45 + 80, endgueltig: true });
  });
  it("la part de chaque mois : la somme des mois est le total", () => {
    const m = basis({ beginn: "2026-10-28", rueckgabeIst: "2026-11-03" });
    expect(kostenImMonat(m, "2026-10", "2026-11-30")).toBe(4 * 45 + 80);
    expect(kostenImMonat(m, "2026-11", "2026-11-30")).toBe(3 * 45);
    expect(mieteMonateVon(m, "2026-11-30")).toEqual(["2026-10", "2026-11"]);
    const w = basis({ preisArt: "woche", preis: 300, beginn: "2026-10-28", rueckgabeIst: "2026-11-10", nebenkosten: [] });
    expect(kostenImMonat(w, "2026-10", "2026-11-30") + kostenImMonat(w, "2026-11", "2026-11-30")).toBe(mietKosten(w, "2026-11-30").gesamt);
  });
});

describe("② alerte de retour et statut", () => {
  const heute = "2026-11-10";
  it("≤ 3 jours : « bald » ; 4 jours : rien", () => {
    expect(rueckgabeWarnung(basis({ rueckgabeGeplant: "2026-11-13" }), heute)).toMatchObject({ art: "bald", tage: 3 });
    expect(rueckgabeWarnung(basis({ rueckgabeGeplant: "2026-11-10" }), heute).text).toBe("Rückgabe heute fällig");
    expect(rueckgabeWarnung(basis({ rueckgabeGeplant: "2026-11-14" }), heute)).toBeNull();
  });
  it("dépassé : « überfällig » avec le nombre de jours", () => {
    expect(rueckgabeWarnung(basis({ rueckgabeGeplant: "2026-11-08" }), heute)).toMatchObject({ art: "ueberfaellig", tage: 2 });
  });
  it("Baustelle terminée et location encore ouverte : signalée", () => {
    const h = mieteHinweise(basis({ rueckgabeGeplant: "2026-12-01" }), heute, "2026-11-07");
    expect(h.map((x) => x.art)).toEqual(["baustelle_beendet"]);
    expect(mieteHinweise(basis({ rueckgabeGeplant: "2026-12-01" }), heute, "2026-11-10")).toEqual([]);
  });
  it("rendue ou archivée : plus aucune alerte", () => {
    expect(mieteHinweise(basis({ rueckgabeGeplant: "2026-11-01", rueckgabeIst: "2026-11-02" }), heute, "2026-11-01")).toEqual([]);
    expect(mieteHinweise(basis({ rueckgabeGeplant: "2026-11-01", archiv: { art: "storniert" } }), heute)).toEqual([]);
  });
  it("le statut affiché monte à « Rückgabe fällig » avec l'alerte, « Zurückgegeben » au retour", () => {
    expect(mieteStatus(basis({ status: "im_einsatz" }), heute)).toBe("im_einsatz");
    expect(mieteStatus(basis({ status: "unterwegs" }), heute)).toBe("unterwegs");
    expect(mieteStatus(basis({ rueckgabeGeplant: "2026-11-12" }), heute)).toBe("rueckgabe_faellig");
    expect(mieteStatus(basis(), heute, "2026-11-05")).toBe("rueckgabe_faellig");
    expect(mieteStatus(basis({ rueckgabeIst: "2026-11-09" }), heute)).toBe("zurueckgegeben");
  });
});

describe("le juge d'une saisie", () => {
  it("nomme le premier manque", () => {
    expect(mieteFehler(mieteNormieren({}))).toBe(MIETE_FEHLER.bezeichnung);
    const ok = { bezeichnung: "Rüttelplatte", vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord", beginn: "2026-11-01",
      rueckgabeGeplant: "2026-11-05", preisArt: "tag", preis: "12,50" };
    expect(mieteFehler(mieteNormieren(ok))).toBeNull();
    expect(mieteNormieren(ok).preis).toBe(12.5);
    expect(mieteFehler(mieteNormieren({ ...ok, rueckgabeGeplant: "2026-10-30" }))).toBe(MIETE_FEHLER.geplantVorBeginn);
    expect(mieteFehler(mieteNormieren({ ...ok, preis: "abc" }))).toBe(MIETE_FEHLER.preis);
    expect(mieteFehler(mieteNormieren({ ...ok, preisArt: "monat" }))).toBe(MIETE_FEHLER.preisArt);
    expect(mieteFehler(mieteNormieren({ ...ok, beginn: "0026-11-01" }))).toBe(MIETE_FEHLER.beginn);
    expect(mieteFehler(mieteNormieren({ ...ok, nebenkosten: [{ art: "lieferung", betrag: "-3" }] }))).toBe(MIETE_FEHLER.neben);
  });
  it("le retour : ni avant le début, ni dans le futur, ni deux fois", () => {
    expect(rueckgabeFehlerMiete(basis(), "2026-10-30", "2026-11-10")).toBe(MIETE_FEHLER.rueckVorBeginn);
    expect(rueckgabeFehlerMiete(basis(), "2026-11-11", "2026-11-10")).toBe(MIETE_FEHLER.rueckZukunft);
    expect(rueckgabeFehlerMiete(basis({ rueckgabeIst: "2026-11-05" }), "2026-11-06", "2026-11-10")).toBe(MIETE_FEHLER.schonZurueck);
    expect(rueckgabeFehlerMiete(basis(), "2026-11-10", "2026-11-10")).toBeNull();
  });
});

describe("④ les montants : liste blanche, comme la Wochenbilanz", () => {
  it("argent et saisie du prix : oui", () => {
    for (const r of ["master", "chefin", "lohn", "material", "einsatzleiter"]) expect(mieteGeldSicht(r), r).toBe(true);
    expect([...MIETE_GELD_ROLLEN].sort()).toEqual(["chefin", "einsatzleiter", "lohn", "master", "material"]);
  });
  it("les autres profils, un nom vide ou inconnu : non", () => {
    for (const r of ["teamleiter", "qm", "statistiker", "verwaltung", "kraftstoff", "fuhrpark", "lnb", "projektmanager",
      "unterkunft", "fahrgemeinschaft", "", null, undefined, "toString", "MASTER", " material "]) {
      expect(mieteGeldSicht(r), String(r)).toBe(false);
    }
  });
});

describe("⑤ totaux, filtres, CSV", () => {
  const heute = "2026-11-30";
  const liste = [
    basis({ id: "a", baustelle: "Bahnhof Nord", vermieter: { name: "Muster-Verleih" }, beginn: "2026-11-01", rueckgabeIst: "2026-11-10", nebenkosten: [] }),
    basis({ id: "b", baustelle: "Brücke Süd", vermieter: { name: "Beispiel Mietpark" }, beginn: "2026-10-25", rueckgabeIst: "2026-10-31", preis: 10, nebenkosten: [] }),
    basis({ id: "c", baustelle: "Bahnhof Nord", vermieter: { name: "Beispiel Mietpark" }, preisArt: "pauschal", preis: 99, beginn: "2026-11-05", rueckgabeIst: "2026-11-06", nebenkosten: [] }),
    basis({ id: "d", archiv: { art: "storniert", grund: "doppelt" } }),
  ];
  it("filtre mois / Baustelle / loueur ; les archivées à part", () => {
    expect(mieteFiltern(liste, { heute }).map((m) => m.id)).toEqual(["a", "b", "c"]);
    expect(mieteFiltern(liste, { heute, monat: "2026-10" }).map((m) => m.id)).toEqual(["b"]);
    expect(mieteFiltern(liste, { heute, baustelle: "Bahnhof Nord" }).map((m) => m.id)).toEqual(["a", "c"]);
    expect(mieteFiltern(liste, { heute, vermieter: "Beispiel Mietpark" }).map((m) => m.id)).toEqual(["b", "c"]);
    expect(mieteFiltern(liste, { heute, archiv: true }).map((m) => m.id)).toEqual(["d"]);
  });
  it("totaux par Baustelle et par loueur", () => {
    const akt = mieteFiltern(liste, { heute });
    expect(mieteSummen(akt, heute, "baustelle", "", true)).toEqual([
      { name: "Bahnhof Nord", anzahl: 2, kosten: 450 + 99 }, { name: "Brücke Süd", anzahl: 1, kosten: 70 }]);
    expect(mieteSummen(akt, heute, "vermieter", "", true)).toEqual([
      { name: "Muster-Verleih", anzahl: 1, kosten: 450 }, { name: "Beispiel Mietpark", anzahl: 2, kosten: 169 }]);
  });
  it("relecture C5 : sans le droit aux montants, l'ordre est celui des NOMS — le rang ne trahit pas le plus cher", () => {
    const akt = mieteFiltern(liste, { heute });
    expect(mieteSummen(akt, heute, "vermieter", "", true).map((z) => z.name)).toEqual(["Muster-Verleih", "Beispiel Mietpark"]);
    expect(mieteSummen(akt, heute, "vermieter", "", false).map((z) => z.name)).toEqual(["Beispiel Mietpark", "Muster-Verleih"]);
    expect(mieteSummen(akt, heute, "vermieter").map((z) => z.name), "défaut : liste blanche, par nom").toEqual(["Beispiel Mietpark", "Muster-Verleih"]);
    const teuerZuletzt = [basis({ id: "z", baustelle: "Zeche West", preis: 900 }), basis({ id: "y", baustelle: "Alte Mühle", preis: 1 })];
    expect(mieteSummen(teuerZuletzt, heute, "baustelle", "", true).map((z) => z.name)).toEqual(["Zeche West", "Alte Mühle"]);
    expect(mieteSummen(teuerZuletzt, heute, "baustelle", "", false).map((z) => z.name)).toEqual(["Alte Mühle", "Zeche West"]);
  });
  it("chiffres : les archivées ne comptent pas", () => {
    expect(mieteKennzahlen(liste, heute)).toMatchObject({ offen: 0, zurueck: 3 });
  });
  it("CSV : « ; », virgule décimale, CRLF, une ligne par location", () => {
    const csv = mieteCsv(mieteFiltern(liste, { heute }), { heute, monat: "2026-11" });
    const z = csv.split("\r\n");
    expect(z[0]).toMatch(/^Bezeichnung;Menge;Vermieter;/);
    expect(z[0]).toMatch(/Kosten 2026-11;Status$/);
    expect(z).toHaveLength(5);
    expect(z[1]).toMatch(/;450,00;Zurückgegeben$/);
    expect(z[2]).toMatch(/;0,00;Zurückgegeben$/);
  });
  it("relecture C11 (a) · CSV : un texte qui commence par = + - @, tabulation ou retour chariot ne s'exécute pas comme formule", () => {
    const boese = ["=HYPERLINK(\"http://example.invalid\")", "+49 000 111", "-2+3", "@SUM(A1)", "\tTAB", "\rCR"];
    const lesen = (feld, wert) => {
      const csv = mieteCsv([basis({ nebenkosten: [], ...feld(wert) })], { heute });
      return csv.split("\r\n")[1];
    };
    for (const wert of boese) {
      for (const [name, feld] of [["Bezeichnung", (w) => ({ bezeichnung: w })], ["Vermieter", (w) => ({ vermieter: { name: w } })],
        ["Kontakt", (w) => ({ vermieter: { name: "Muster-Verleih", kontakt: w } })], ["Baustelle", (w) => ({ baustelle: w })],
        ["Mietschein", (w) => ({ vertragNr: w })], ["Bestätigt von", (w) => ({ rueckgabeIst: "2026-11-05", rueckgabeVon: w })]]) {
        const zeile = lesen(feld, wert);
        const roh = wert.replace(/"/g, '""');
        expect(zeile.includes(`'${roh}`), `${name} · ${JSON.stringify(wert)} est préfixé`).toBe(true);
        expect(zeile.split(`'${roh}`).join("").includes(roh), `${name} · ${JSON.stringify(wert)} ne reste nulle part sans apostrophe`).toBe(false);
        expect(/(^|;)"?[=+@\t\r]/.test(zeile), `${name} · aucune cellule ne commence par une formule`).toBe(false);
      }
    }
    expect(csvText("=1+1")).toBe("'=1+1");
    for (const harmlos of ["Minibagger 1,7 t", "Muster-Verleih", "a=b", "0000 111", "", null, undefined]) expect(csvText(harmlos)).toBe(harmlos == null ? "" : harmlos);
  });
  it("relecture C11 (a) · CSV : les nombres et les dates sortent tels quels (pas d'apostrophe)", () => {
    const z = mieteCsv([basis({ nebenkosten: [], rueckgabeIst: "2026-11-10" })], { heute }).split("\r\n")[1].split(";");
    expect(z).toContain("01.11.2026");
    expect(z).toContain("450,00");
    expect(z.some((f) => f.startsWith("'"))).toBe(false);
  });
  it("relecture C11 (b) · CSV : la Menge sort avec la virgule allemande", () => {
    const menge = (m) => mieteCsv([basis({ menge: m, nebenkosten: [] })], { heute }).split("\r\n")[1].split(";")[1];
    expect(menge(2.5)).toBe("2,5");
    expect(menge(3)).toBe("3");
    expect(menge(1)).toBe("1");
    expect(menge(undefined)).toBe("1");
    expect(menge(0.25)).toBe("0,25");
  });
  it("relecture C13 · CSV : une colonne « Notiz » et une colonne « Notiz zur Rückgabe », neutralisées comme les autres textes", () => {
    const zeilen = mieteCsv([basis({ id: "n", notiz: "Schlüssel beim Polier", rueckgabeIst: "2026-11-05", rueckgabeNotiz: "=Kratzer links", nebenkosten: [] }),
      basis({ id: "o", nebenkosten: [] })], { heute }).split("\r\n").map((l) => l.split(";"));
    const spalte = (name) => zeilen[0].indexOf(name);
    expect(spalte("Notiz")).toBeGreaterThan(0);
    expect(spalte("Notiz zur Rückgabe")).toBeGreaterThan(spalte("Notiz"));
    expect(zeilen[1][spalte("Notiz")]).toBe("Schlüssel beim Polier");
    expect(zeilen[1][spalte("Notiz zur Rückgabe")]).toBe("'=Kratzer links");
    expect([zeilen[2][spalte("Notiz")], zeilen[2][spalte("Notiz zur Rückgabe")]]).toEqual(["", ""]);
    expect(zeilen[1]).toHaveLength(zeilen[0].length);
  });
  it("relecture C4 · CSV : deux colonnes de prix (« je Stück » au jour et à la semaine, « gesamt » au forfait) et le coût compte la Menge", () => {
    const zeilen = mieteCsv([basis({ id: "x", menge: 3, beginn: "2026-11-01", rueckgabeIst: "2026-11-10", nebenkosten: [] }),
      basis({ id: "y", menge: 3, preisArt: "pauschal", preis: 99, beginn: "2026-11-05", rueckgabeIst: "2026-11-06", nebenkosten: [] })], { heute }).split("\r\n").map((l) => l.split(";"));
    const spalte = (name) => zeilen[0].indexOf(name);
    expect(spalte("Preis je Stück (€)")).toBeGreaterThan(0);
    expect(spalte("Pauschale gesamt (€)")).toBe(spalte("Preis je Stück (€)") + 1);
    expect(zeilen[0]).not.toContain("Preis");
    expect([zeilen[1][spalte("Preis je Stück (€)")], zeilen[1][spalte("Pauschale gesamt (€)")], zeilen[1][spalte("Kosten gesamt")]]).toEqual(["45,00", "", "1350,00"]);
    expect([zeilen[2][spalte("Preis je Stück (€)")], zeilen[2][spalte("Pauschale gesamt (€)")], zeilen[2][spalte("Kosten gesamt")]]).toEqual(["", "99,00", "99,00"]);
  });
});

describe("③ les portes (magasin DÉMO, sans réseau)", () => {
  const recht = { rolle: "material", schreibRechte: null };
  const daten = { bezeichnung: "Rüttelplatte", vermieter: { name: "Muster-Verleih", kontakt: "info@example.invalid" }, baustelle: "Bahnhof Nord",
    beginn: "2026-11-01", rueckgabeGeplant: "2026-11-12", preisArt: "tag", preis: "20", nebenkosten: [{ art: "lieferung", betrag: "15" }], vertragNr: "MS-0001" };
  afterEach(() => { vi.useRealTimers(); });
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T10:00:00Z"));
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false); _resetDemo();
    setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material", drole: "material" });
  });
  const lesen = async () => ((await materialRepository.uebersicht()).miete || []);

  it("erfassen : un tiroir `miete` du même magasin, deux traces, et le double clic rend l'existant", async () => {
    const a = await materialRepository.mieteSpeichern({ daten, wer: "Nadja Lager", clientRequestId: "ruf-1", ...recht });
    const b = await materialRepository.mieteSpeichern({ daten, wer: "Nadja Lager", clientRequestId: "ruf-1", ...recht });
    expect(b.id).toBe(a.id);
    const l = await lesen();
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ bezeichnung: "Rüttelplatte", preis: 20, status: expect.any(String), angelegtVon: "Nadja Lager" });
    expect(Object.keys(MEM).some((k) => k.endsWith(MATERIAL_KEY)), "le magasin state:material").toBe(true);
    const s = (await materialRepository.uebersicht());
    expect(s.audit.filter((x) => x.aktion === "miete_angelegt")).toHaveLength(1);
    expect((await verlaufListe()).filter((e) => e.aktion === "material_miete_angelegt")).toHaveLength(1);
  });

  it("le droit : un profil sans écriture Material est refusé, rien n'est écrit", async () => {
    await expect(materialRepository.mieteSpeichern({ daten, wer: "X", rolle: "teamleiter", schreibRechte: null })).rejects.toThrow(MIETE_FEHLER.recht);
    await expect(materialRepository.mieteSpeichern({ daten, wer: "X" })).rejects.toThrow(MIETE_FEHLER.recht);
    expect(await lesen()).toEqual([]);
  });

  it("le juge de la porte est celui de l'écran", async () => {
    await expect(materialRepository.mieteSpeichern({ daten: { ...daten, baustelle: "" }, ...recht })).rejects.toThrow(MIETE_FEHLER.baustelle);
  });

  it("retour confirmé : date, qui, coût final ; une seconde confirmation est refusée ; le retrait exige un motif", async () => {
    const a = await materialRepository.mieteSpeichern({ daten, wer: "Nadja Lager", ...recht });
    const r = await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-11-04", wer: "Nadja Lager", ...recht });
    expect(r).toMatchObject({ status: "zurueckgegeben", rueckgabeIst: "2026-11-04", rueckgabeVon: "Nadja Lager", endkosten: 4 * 20 + 15 });
    await expect(materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-11-04", ...recht })).rejects.toThrow(MIETE_FEHLER.schonZurueck);
    await expect(materialRepository.mieteRueckgabeZuruecknehmen({ id: a.id, grund: " ", ...recht })).rejects.toThrow(MIETE_FEHLER.grund);
    const z = await materialRepository.mieteRueckgabeZuruecknehmen({ id: a.id, grund: "falsches Gerät", wer: "Nadja Lager", ...recht });
    expect(z).toMatchObject({ status: "im_einsatz", rueckgabeIst: null, endkosten: null });
    const v = (await verlaufListe()).map((e) => e.aktion);
    expect(v).toContain("material_miete_rueckgabe_bestaetigt");
    expect(v).toContain("material_miete_rueckgabe_zurueckgenommen");
  });

  it("archiver : jamais de suppression, motif obligatoire, réversible", async () => {
    const a = await materialRepository.mieteSpeichern({ daten, wer: "Nadja Lager", ...recht });
    await expect(materialRepository.mieteArchivieren({ id: a.id, art: "storniert", grund: "", ...recht })).rejects.toThrow(MIETE_FEHLER.grund);
    const s = await materialRepository.mieteArchivieren({ id: a.id, art: "storniert", grund: "doppelt erfasst", wer: "Nadja Lager", ...recht });
    expect(istArchiviert(s)).toBe(true);
    let l = await lesen();
    expect(l).toHaveLength(1);
    expect(l[0].archiv).toMatchObject({ art: "storniert", grund: "doppelt erfasst", von: "Nadja Lager" });
    await expect(materialRepository.mieteSpeichern({ daten: { ...daten, id: a.id }, ...recht })).rejects.toThrow(MIETE_FEHLER.archiviert);
    await materialRepository.mieteWiederherstellen({ id: a.id, grund: "doch gebraucht", wer: "Nadja Lager", ...recht });
    l = await lesen();
    expect(l).toHaveLength(1);
    expect(istArchiviert(l[0])).toBe(false);
    expect(l[0].verlauf.map((x) => x.aktion)).toEqual(["angelegt", "storniert", "wiederhergestellt"]);
  });

  it("une autre porte du module garde le tiroir intact", async () => {
    await materialRepository.mieteSpeichern({ daten, wer: "Nadja Lager", ...recht });
    await materialRepository.inventarSpeichern({ name: "Absperrbake Test", kategorie: "absperrung", einheit: "Stück", bestand: 3 }, recht);
    expect(await lesen()).toHaveLength(1);
  });
});
