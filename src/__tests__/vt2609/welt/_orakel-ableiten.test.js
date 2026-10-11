// ============================================================
//  VT2609 · LA DÉRIVATION DE L'ORACLE — `ORAKEL_ABLEITEN=ausgleich | orakel`
//
//  Même outil que VT10F, généralisé aux CELLULES homme × chantier du cahier
//  complet (la matrice de transport). Mode « ausgleich » : les Ausgleich à
//  0 min et les Schichten justierbar sans delta, on mesure le Lohn FIXE de
//  chaque cellule dans les moteurs (`lohnTeileBy`), on calcule l'écart à
//  la cible de la cellule et on résout les deux inconnues (minutes de
//  l'Ausgleich, delta de la Schicht justierbar) ; la solution s'écrit dans
//  `loesung.json`, que generieren.mjs relit pour la poser dans le sol.
//  Mode « orakel » : le monde complet, chaque nombre relu dans les moteurs,
//  les cibles du cahier vérifiées AVANT d'écrire orakel.json.
//
//    ORAKEL_ABLEITEN=ausgleich npx vitest run src/__tests__/vt2609/welt/_orakel-ableiten.test.js
//    node src/__tests__/vt2609/welt/generieren.mjs
//    ORAKEL_ABLEITEN=orakel    npx vitest run src/__tests__/vt2609/welt/_orakel-ableiten.test.js
// ============================================================
import process from "node:process";
import { describe, it, expect, vi, afterAll } from "vitest";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { nachweisReihe, kategorienAusDaten } from "../../../modules/lohn/nachweis.js";
import { ct } from "../../../modules/statistik/logic.js";
import { DATENSATZ, KALENDER, PHASEN, phaseBis, baustelleName, satzVon } from "./welt.js";
import { kalenderEntfalten } from "./kalender.js";
import { mondeJusqua, mondeMitLohn, basis, zeile, transportMatrix, KEYS, MONATE, E2,
  wirtschaftJeBaustelle, bueroMonatJeMitarbeiter, tankgeldSeuil, lohnkonditionenDatiert } from "./messung.js";

const MODUS = process.env.ORAKEL_ABLEITEN || "";
const ORAKEL_PFAD = fileURLToPath(new URL("./orakel.json", import.meta.url));
const LOESUNG_PFAD = fileURLToPath(new URL("./loesung.json", import.meta.url));
const HEUTE = new Date().toISOString().slice(0, 10);

/** Les cibles du cahier (§2 B, §4 F, §5 H/I/J) — lues dans le sol généré. */
const ZIEL = {
  _: "Les cibles du cahier CAHIER-V10-14-TAGE.md, recopiées ici POUR ÊTRE COMPARÉES — jamais pour être crues.",
  lohnBaustelle: Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.key, b.ziel.lohn])),
  lohnJeMitarbeiter: Object.fromEntries(DATENSATZ.mitarbeiter.map((m) => [m.id, m.lohnkostenZiel])),
  lohnTotal: 91500,
  kostenQuellen: { lohn: 91500, kraftstoff: 8400, material: 5950, unterkunft: 6500, fuhrpark: 4910, verwaltung: 7290, statistiker: 6280 },
  kostenTotal: 130830,
  kostenJeBaustelle: Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.key, b.ziel.kosten])),
  erloes: Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.key, b.erloes])),
  erloesTotal: 189300,
  ergebnis: Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.key, b.ziel.ergebnis])),
  ergebnisTotal: 58470,
  marge: 30.89,
  margeJeBaustelle: Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.key, b.ziel.marge])),
  quellenJeBaustelle: Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.key, { fuel: b.ziel.fuel, material: b.ziel.material, unterkunft: b.ziel.unterkunft, fuhrpark: b.ziel.fuhrpark, verwaltung: b.ziel.verwaltung, statistik: b.ziel.statistik }])),
  nachweisDelta: 0,
};

const MIN_M = 30; const MAX_M = 660; const MAX_D = 180;
// 08.10.2026 · LAUF 3 : les dimanches et les Feiertage se LISENT dans le sol, ils ne se
// recopient plus. La fenêtre du 26.11 n'a aucun Feiertag ; `FEIERTAG` sort donc undefined, et
// `datum === FEIERTAG` est faux pour toute date — le facteur reste 1,5 le dimanche et 1 ailleurs.
// Écrit en dur, le jour du Feiertag de septembre aurait survécu au changement de fenêtre.
const SONNTAGE = new Set(DATENSATZ.periode.sonntage);
const FEIERTAGE = new Set(DATENSATZ.zuschlaege.feiertage || []);
const faktor = (datum) => (FEIERTAGE.has(datum) ? 2.25 : SONNTAGE.has(datum) ? 1.5 : 1);
function ctProMinute(satz, f = 1) {
  const c = (satz * f * 100) / 60;
  if (Math.abs(c - Math.round(c)) > 1e-9) throw new Error(`Satz ${satz} € × ${f} → ${c} ct/min n'est pas entier`);
  return Math.round(c);
}
/** c1·m + c2·δ = luecke, m ∈ [30, 660], δ ∈ [−180, 180] — le plus petit |δ|, puis m le plus proche de 300. */
function loesen(luecke, c1, c2) {
  let best = null;
  for (let d = 0; d <= MAX_D; d++) {
    for (const delta of d === 0 ? [0] : [-d, d]) {
      const rest = luecke - c2 * delta;
      if (rest % c1 !== 0) continue;
      const m = rest / c1;
      if (m < MIN_M || m > MAX_M) continue;
      if (!best || Math.abs(m - 300) < Math.abs(best.m - 300)) best = { m, delta };
    }
    if (best) return best;
  }
  return null;
}
/** Les cellules du monde : (homme, chantier, cible, Ausgleich, Schicht justierbar). */
function zellen() {
  const out = [];
  for (const m of DATENSATZ.mitarbeiter) {
    const kal = KALENDER.mitarbeiter[m.id];
    for (const [k, z] of Object.entries(m.zellen)) {
      const g = (kal.ausgleich || []).find((x) => x.zelle === k);
      const j = (kal.sonder || []).find((s) => s.justierbar && s.baustelle === z.baustelle);
      if (!g || !j) throw new Error(`${m.testRolle} ${z.baustelle} : Ausgleich ou Schicht justierbar manquants`);
      out.push({ maId: m.id, nr: m.testRolle, zelle: k, baustelle: z.baustelle, ziel: z.ziel, g, j });
    }
  }
  return out;
}

describe.skipIf(MODUS !== "ausgleich")("dérivation · les deux inconnues de chaque cellule", () => {
  afterAll(() => vi.useRealTimers());
  it("mesure le Lohn fixe de chaque cellule (Ausgleich à 0, delta à 0) et résout", async () => {
    vi.useFakeTimers({ now: new Date(2026, 8, 23), toFake: ["Date"] });
    const Z = zellen();
    const alt = Z.map((c) => ({ m: c.g.minuten, d: c.j.delta }));
    for (const c of Z) { c.g.minuten = 0; c.j.delta = 0; }
    try {
      const W = await mondeJusqua(DATENSATZ.periode.bis);
      const T = transportMatrix(W);
      const loesung = {}; const bericht = []; let alle = true;
      for (const c of Z) {
        const fest = ct(T[`${c.maId}|${baustelleName(c.baustelle)}`] || 0);
        const luecke = ct(c.ziel) - fest;
        const c1 = ctProMinute(satzVon(c.maId, c.g.funktion), faktor(c.g.datum));
        const c2 = ctProMinute(satzVon(c.maId, c.j.funktion), 1);
        const sol = luecke > 0 ? loesen(luecke, c1, c2) : null;
        if (!sol) alle = false;
        loesung[`${c.maId}|${c.zelle}`] = sol ? { minuten: sol.m, delta: sol.delta } : null;
        bericht.push({ ma: c.nr, zelle: c.zelle, baustelle: c.baustelle, ziel: c.ziel, fest: fest / 100, luecke: luecke / 100,
          ausgleich: { datum: c.g.datum, funktion: c.g.funktion, ctMin: c1 }, justierbar: { datum: c.j.datum, funktion: c.j.funktion, ctMin: c2 },
          minuten: sol ? sol.m : null, delta: sol ? sol.delta : null });
      }
      writeFileSync(LOESUNG_PFAD, JSON.stringify({ erzeugt: HEUTE, bericht, loesung }, null, 2) + "\n");
      console.log("VT2609 · AUSGLEICH\n" + bericht.map((b) => `${b.ma} ${b.baustelle} cible ${b.ziel} fixe ${b.fest} écart ${b.luecke} → ${b.minuten} min · δ ${b.delta}`).join("\n"));
      expect(alle, "chaque cellule doit se refermer — voir loesung.json (bericht)").toBe(true);
    } finally {
      Z.forEach((c, i) => { c.g.minuten = alt[i].m; c.j.delta = alt[i].d; });
    }
  }, 300000);
});

describe.skipIf(MODUS !== "orakel")("dérivation · orakel.json", () => {
  afterAll(() => vi.useRealTimers());
  it("relit chaque nombre dans les moteurs, vérifie les cibles du cahier, puis écrit orakel.json", async () => {
    vi.useFakeTimers({ now: new Date(2026, 8, 23), toFake: ["Date"] });
    const W = await mondeMitLohn(DATENSATZ.periode.bis);
    const bs = basis(W);
    const o = {};
    o._ = "VT2609 · L'ORACLE du cahier V10 complet sur 14 jours — DÉRIVÉ, jamais posé. Chaque nombre a été LU dans les moteurs après weltBauen() + kalenderSpielen() par les lecteurs de messung.js ; le sol (datensatz.json, généré) a été ajusté jusqu'à ce que les MOTEURS rendent les cibles du cahier. `ziel` porte les cibles littérales ; `ziel` et les sections dérivées doivent dire le même euro.";
    o.erzeugt = HEUTE; o.lauf = "VT2609"; o.runId = DATENSATZ.runId;
    o.periode = { ...DATENSATZ.periode };
    o.ziel = ZIEL;

    o.lohnBaustelle = {};
    for (const key of KEYS) o.lohnBaustelle[key] = E2(bs.get(baustelleName(key)).lohnCt / 100);
    o.lohnTotal = E2(KEYS.reduce((s, k) => s + o.lohnBaustelle[k], 0));
    // 08.10.2026 · LAUF 3, concept §7 : « le mois » est une valeur à plusieurs lecteurs, et le
    // `lohnTotal` par mois en est le premier. Il se DÉRIVE du moteur du Lohn-Monat, mois par mois
    // et homme par homme (Grundlohn des Schichten et des absences payées, plus les Zuschläge),
    // jamais d'une part supposée de la fenêtre. La somme des deux mois est le MÊME argent que le
    // Lohn par chantier et que le Lohn par homme : 91 500 €, lu une troisième fois, par le mois.
    // C'est la raison du choix de cette fenêtre : les deux Lohn-Monate ne portent QUE ce lauf, et
    // le mois se ferme donc au centime sans qu'on ait à retrancher le résidu d'un autre.
    o.lohnJeMonat = { _: "Le Lohn du moteur par mois (Grundlohn + Zuschläge) — dérivé. Sa somme est le même "
      + "91 500 € que le Lohn par chantier et que le Lohn par homme, lu une troisième fois." };
    for (const monat of MONATE)
      o.lohnJeMonat[monat] = E2(W.monat[monat].rows.reduce((s, A) => s + A.grund + A.zuschlagSum, 0));
    o.lohnJeMonat.summe = E2(MONATE.reduce((s, mo) => s + o.lohnJeMonat[mo], 0));
    o.zuschlaegeJeMonat = { _: "Les majorations du moteur par mois — dérivées ; leur somme est o.zuschlaege.summe." };
    for (const monat of MONATE)
      o.zuschlaegeJeMonat[monat] = E2(W.monat[monat].rows.reduce((s, A) => s + A.zuschlagSum, 0));
    o.zuschlaegeJeMonat.summe = E2(MONATE.reduce((s, mo) => s + o.zuschlaegeJeMonat[mo], 0));

    const jeMann = {};
    for (const monat of MONATE) for (const A of W.monat[monat].rows) jeMann[A.maId] = E2((jeMann[A.maId] || 0) + A.grund + A.zuschlagSum);
    o.lohnEinsatzJeMitarbeiter = { _: "Le même argent, tranché par homme : les Lohnkosten cible du cahier (§2 B)." };
    for (const m of DATENSATZ.mitarbeiter) o.lohnEinsatzJeMitarbeiter[m.id] = E2(jeMann[m.id] || 0);
    o.lohnEinsatzJeMitarbeiter.summe = E2(DATENSATZ.mitarbeiter.reduce((s, m) => s + (jeMann[m.id] || 0), 0));

    const T = transportMatrix(W);
    o.transport = { _: "La matrice homme × chantier ; ses lignes font §2 B, ses colonnes §5 I." };
    for (const m of DATENSATZ.mitarbeiter) {
      o.transport[m.id] = {};
      for (const key of KEYS) { const v = T[`${m.id}|${baustelleName(key)}`]; if (v) o.transport[m.id][key] = E2(v); }
    }

    o.bruttoJeMitarbeiter = { _: "Le Brutto de la surface chantier (berechneLohnMonat) : Schichten + absences payées au Grundlohn." };
    o.absenzenBezahlt = { _: "Krank / Urlaub / UP au Grundlohn nu (katBetrag) — Krank NON payé pour un Teilzeit (n°64, M12)." };
    o.zuschlaege = { _: `Les majorations par homme et par mois : les dimanches ${[...SONNTAGE].join(", ")}, trois nuits (M03 03.12, M09 01.12, M14 03.12)${FEIERTAGE.size ? ", le Feiertag " + [...FEIERTAGE].join(", ") : ", et AUCUN Feiertag dans la fenêtre"}.` };
    o.auszahlung = { _: "Brutto − Abzüge (Vorschüsse retenus au dernier jour, Kraftstoff-Abzüge au mois du jour où le Kraftstoff les propose : Beleg + 3 jours)." };
    let summeKum = 0, summeAbs = 0, summeZu = 0;
    for (const m of DATENSATZ.mitarbeiter) {
      o.bruttoJeMitarbeiter[m.id] = {}; o.absenzenBezahlt[m.id] = {}; o.auszahlung[m.id] = {};
      let kum = 0;
      for (const monat of MONATE) {
        const A = W.monat[monat].rows.find((x) => x.maId === m.id);
        if (!A) throw new Error(`${m.name} ${monat} : aucune ligne de paie`);
        o.bruttoJeMitarbeiter[m.id][monat] = E2(A.brutto);
        o.absenzenBezahlt[m.id][monat] = E2(A.katBetrag);
        o.auszahlung[m.id][monat] = E2(A.auszahlung);
        kum = E2(kum + A.brutto); summeAbs = E2(summeAbs + A.katBetrag);
        const je = {};
        for (const [k, v] of Object.entries(A.zuschlaege || {})) je[v.name || k] = E2(v.eur);
        if (Object.keys(je).length) { if (!o.zuschlaege[monat]) o.zuschlaege[monat] = {}; o.zuschlaege[monat][m.id] = je; }
        summeZu = E2(summeZu + A.zuschlagSum);
      }
      o.bruttoJeMitarbeiter[m.id].kumuliert = kum; summeKum = E2(summeKum + kum);
    }
    o.bruttoJeMitarbeiter.summeKumuliert = summeKum; o.absenzenBezahlt.summe = summeAbs; o.zuschlaege.summe = summeZu;

    // 11.10.2026 · LAUF 4 : le jour de la retenue se LIT dans le sol (`abgezogenAm`). Le texte disait
    // « le dernier jour de la fenêtre » : vrai sur quatorze jours, faux d'une semaine sur vingt et un.
    const retenue = [...new Set(DATENSATZ.mitarbeiter.flatMap((m) => (m.abzuege || []).filter((x) => x.art === "vorschuss").map((x) => x.abgezogenAm)))].sort().join(", ");
    o.abzuege = { _: `Vorschüsse (n°115 : demandés dans l'acte 1, retenus le ${retenue}, dernier jour des sept chantiers) et Kraftstoff-Abzüge (290 € au total, au mois du jour où le Kraftstoff les propose : Beleg + 3 jours) — deux portes, deux motifs.` };
    let summeAbz = 0;
    for (const m of DATENSATZ.mitarbeiter) {
      for (const abz of m.abzuege || []) {
        const e = o.abzuege[m.id] || {};
        e[abz.art] = E2((e[abz.art] || 0) + abz.betrag); e[`monat_${abz.art}`] = abz.monat;
        o.abzuege[m.id] = e; summeAbz = E2(summeAbz + abz.betrag);
      }
    }
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const A = W.monat[monat].rows.find((x) => x.maId === m.id);
        const erwartet = E2((m.abzuege || []).filter((x) => x.monat === monat).reduce((s, x) => s + x.betrag, 0));
        expect(E2(A.brutto - A.auszahlung), `${m.id} ${monat} · coupe`).toBe(erwartet);
      }
    }
    o.abzuege.summe = summeAbz;

    let delta = 0; let dokumente = 0;
    const std = {};
    for (const m of DATENSATZ.mitarbeiter) {
      const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
      std[m.id] = {};
      const reihe = nachweisReihe({ name: ma.name, sd: W.sd, einsaetze: W.einsaetze, maId: m.id, monate: MONATE, ist: W.ist, merk: W.merk,
        kategorienVon: (monat) => kategorienAusDaten({ monat, ma, antraege: W.antraege, schulungen: W.schulungen, buero: W.buero, einsaetze: W.einsaetze, feiertage: W.sd.zuschlaege.feiertage }) });
      for (const n of reihe.filter((x) => x.bereich === "baustelle")) {
        const A = W.monat[n.kopf.monat].rows.find((x) => x.maId === m.id);
        std[m.id][n.kopf.monat] = E2(n.lohnkosten.stdUndZulagen);
        delta = Math.max(delta, Math.abs(E2(n.lohnkosten.stdUndZulagen - A.brutto)));
        dokumente++;
      }
    }
    o.nachweis = { _: "Le Stundenzettel imprimé contre le Brutto, document par document : 15 hommes × 2 mois = 30, delta 0,00.", delta: E2(delta), dokumente, stdUndZulagen: std };

    const jeKat = {};
    for (const kp of W.kostenPositionen) jeKat[kp.kategorie] = E2((jeKat[kp.kategorie] || 0) + (+kp.betrag || 0));
    const quelleSumme = (pred) => E2(W.kostenPositionen.filter(pred).reduce((s, kp) => s + (+kp.betrag || 0), 0));
    o.kosten = {
      _: "130 830 € par SEPT sources (cahier §5 H), chacune entrée par la porte de SON domaine.",
      lohn: E2(W.rent.summe.lohn),
      kraftstoff: quelleSumme((kp) => kp.quelle === "kraftstoff" || kp.kategorie === "kraftstoff"),
      material: quelleSumme((kp) => kp.quelle === "material" || (kp.kategorie === "material" && !kp.eigen)),
      unterkunft: quelleSumme((kp) => kp.quelle === "unterkunft"),
      fuhrpark: quelleSumme((kp) => kp.quelle === "fuhrpark_kosten" || kp.quelle === "fuhrpark_ereignis"),
      verwaltung: quelleSumme((kp) => kp.erstelltRolle === "verwaltung" && !kp.abgeleitet),
      statistiker: quelleSumme((kp) => kp.eigen),
      summe: E2(W.rent.summe.kosten),
      jeKategorie: jeKat,
    };

    o.statistik = { _: `La Rentabilität par Baustelle (période « jahr », ancre ${DATENSATZ.periode.bis}, le dernier jour de la fenêtre) — la matrice §5 I/J du cahier, au centime.` };
    for (const key of KEYS) {
      const z = zeile(W, key);
      o.statistik[key] = { erloes: E2(z.erloes), kosten: E2(z.kosten), lohn: E2(z.lohn), kraftstoff: E2(z.kraftstoff), material: E2(z.material),
        sonstige: E2(z.sonstige), unterkunft: E2(z.unterkunft), kfz: E2(z.kfz), gewinn: E2(z.gewinn), marge: z.marge, defizit: !!z.defizit, erloesFehlt: !!z.erloesFehlt };
    }
    const s = W.rent.summe;
    o.statistik.summe = { lohn: E2(s.lohn), kraftstoff: E2(s.kraftstoff), material: E2(s.material), sonstige: E2(s.sonstige), unterkunft: E2(s.unterkunft), kfz: E2(s.kfz),
      sonstigeRest: E2(s.sonstigeRest), pauschalUmlage: E2(W.rent.pauschal.gesamt), kosten: E2(s.kosten), erloes: E2(s.erloes), gewinn: E2(s.gewinn),
      marge: s.marge, margeGenau: E2((s.gewinn / s.erloes) * 100), defizitaer: s.defizitaer, erloesFehlt: s.erloesFehlt };

    // B05 et B07 avant leurs Rechnungen : fin de l'acte 2.
    const W2 = await mondeJusqua(phaseBis("A2"));
    o.vorRechnungen = { _: `Au ${phaseBis("A2")} (fin de l'acte 2) : B05 et B07 ont des Kosten et aucune Rechnung — erloesFehlt, jamais un déficit artificiel (cahier §4 T).`, bis: phaseBis("A2") };
    for (const key of ["B05", "B07"]) {
      const z = W2.rent.zeilen.find((x) => x.baustelle === baustelleName(key));
      o.vorRechnungen[key] = { erloes: E2(z.erloes), erloesFehlt: !!z.erloesFehlt, defizit: !!z.defizit, lohn: E2(z.lohn), kosten: E2(z.kosten) };
    }

    const ent = kalenderEntfalten();
    const je = (typ) => ent.abwesenheiten.filter((a) => a.typ === typ).length;
    o.welt = { _: "La forme du sol, en nombres.", mitarbeiter: DATENSATZ.mitarbeiter.length, baustellen: DATENSATZ.baustellen.length, fahrzeuge: DATENSATZ.fahrzeuge.length,
      unterkuenfte: DATENSATZ.unterkuenfte.length, artikel: DATENSATZ.material.artikel.length, profile: DATENSATZ.profile.length, funktionsCodes: FUNKTIONS_KATALOG.length,
      schichten: ent.schichten.length, bueroTage: W.buero.length, abwesenheiten: { krank: je("krank"), urlaub: je("urlaub"), up: je("up") },
      kraftstoffAnfragen: DATENSATZ.kosten.filter((k) => k.quelle === "kraftstoff").length, materialAusgaben: DATENSATZ.material.ausgaben.length,
      rechnungen: DATENSATZ.rechnungen.length, phasen: PHASEN.length, tage: DATENSATZ.periode.tage };

    console.log(`VT2609 · dérivé — Lohn ${o.lohnTotal} ${JSON.stringify(o.lohnBaustelle)} · Kosten ${o.kosten.summe} ${JSON.stringify({ ...o.kosten, _: undefined, jeKategorie: undefined })} · Erlös ${o.statistik.summe.erloes} · Gewinn ${o.statistik.summe.gewinn} (${o.statistik.summe.margeGenau} %) · Nachweis delta ${o.nachweis.delta} / ${dokumente} · Schichten ${o.welt.schichten}`);
    for (const key of KEYS) console.log(`  ${key} ${JSON.stringify(o.statistik[key])}`);

    // LES COLONNES DE L'ÉCRAN ne sont pas les départements du cahier : la Rentabilität range par CATÉGORIE.
    //  · « Material » = Material physique + l'Umlage « material » du Statistiker ;
    //  · « Unterkunft » = loyers du module + la catégorie « unterkunft » de la Verwaltung (Sonderkosten) ;
    //  · « Kfz » = catégories steuern + leasing, d'où qu'elles viennent (ledger du Fuhrpark, Verwaltung, Umlage) ;
    //    la réparation et le « sonstiges » du parc sont « frei », donc en Sonstige.
    // Même euro, deux présentations : le total par chantier (§5 I, Gesamtkosten) est le juge.
    const umlage = (kats) => {
      const je = Object.fromEntries(KEYS.map((k) => [k, 0]));
      for (const k of DATENSATZ.kosten.filter((x) => x.quelle === "statistik" && x.wirkung === "aufteilen" && kats.includes(x.kategorie))) {
        const betragCt = Math.round(k.betrag * 100); let rest = betragCt;
        k.aufteilung.forEach((a, i) => {
          const teil = i === k.aufteilung.length - 1 ? rest : Math.round(betragCt * a.prozent / 100);
          rest -= teil; je[a.baustelle] = E2(je[a.baustelle] + teil / 100);
        });
      }
      return je;
    };
    const verwaltungKat = (key, kats) => E2(DATENSATZ.kosten.filter((x) => x.quelle === "verwaltung" && x.baustelle === key && kats.includes(x.kategorie)).reduce((s, x) => s + x.betrag, 0));
    const ledgerKat = (key, arten) => E2((DATENSATZ.kfzKosten || []).filter((x) => x.baustelle === key && arten.includes(x.art)).reduce((s, x) => s + x.betrag, 0));
    const umlageMaterial = umlage(["material"]); const umlageKfz = umlage(["steuern", "leasing"]);
    const spalten = Object.fromEntries(KEYS.map((key) => [key, {
      material: E2(ZIEL.quellenJeBaustelle[key].material + umlageMaterial[key]),
      unterkunft: E2(ZIEL.quellenJeBaustelle[key].unterkunft + verwaltungKat(key, ["unterkunft"])),
      kfz: E2(ledgerKat(key, ["kfz_steuer", "versicherung", "leasing"]) + verwaltungKat(key, ["steuern", "leasing"]) + umlageKfz[key]),
    }]));
    o.statistik._spalten = { _: "Les colonnes d'écran attendues, modélisées depuis le sol (voir le commentaire de la dérivation).", ...spalten };
    for (const key of KEYS) {
      expect(o.lohnBaustelle[key], `${key} · Lohn`).toBe(ZIEL.lohnBaustelle[key]);
      expect(o.statistik[key].erloes, `${key} · Erlös`).toBe(ZIEL.erloes[key]);
      expect(o.statistik[key].kosten, `${key} · Kosten`).toBe(ZIEL.kostenJeBaustelle[key]);
      expect(o.statistik[key].gewinn, `${key} · Ergebnis`).toBe(ZIEL.ergebnis[key]);
      expect(o.statistik[key].kraftstoff, `${key} · Kraftstoff`).toBe(ZIEL.quellenJeBaustelle[key].fuel);
      // La colonne Material de l'écran porte AUSSI l'Umlage « material » du Statistiker (cahier §5 Q : 150 €),
      // que la matrice du cahier range dans sa colonne Stat.-Kosten : même euro, deux présentations.
      expect(o.statistik[key].material, `${key} · colonne Material`).toBe(spalten[key].material);
      expect(o.statistik[key].unterkunft, `${key} · colonne Unterkunft`).toBe(spalten[key].unterkunft);
      expect(o.statistik[key].kfz, `${key} · colonne Kfz`).toBe(spalten[key].kfz);
    }
    for (const m of DATENSATZ.mitarbeiter) expect(o.lohnEinsatzJeMitarbeiter[m.id], `${m.testRolle} · Lohnkosten`).toBe(ZIEL.lohnJeMitarbeiter[m.id]);
    expect(o.lohnTotal).toBe(ZIEL.lohnTotal);
    // Le mois ne se devine pas : la somme des deux mois doit valoir le Brutto que le moteur rend,
    // et chaque mois doit porter de l'argent — une fenêtre dont un mois serait vide ne jouerait
    // pas le changement de mois, qui est la raison même de ce choix de fenêtre (concept §3).
    expect(o.lohnJeMonat.summe, "le mois est une TROISIÈME lecture du même argent").toBe(ZIEL.lohnTotal);
    for (const monat of MONATE) expect(o.lohnJeMonat[monat], `Lohn ${monat}`).toBeGreaterThan(0);
    // 08.10.2026 (relecture de la phase 0) — CETTE LIGNE NE POUVAIT PAS ROUGIR.
    // Le premier écrit comparait `o.zuschlaegeJeMonat.summe` à
    // `o.zuschlaege.summe` : deux sommes des MÊMES `A.zuschlagSum`, construites
    // à quelques lignes d'écart, l'une par mois, l'autre par homme. Changer
    // l'ordre d'une addition n'est pas une preuve. Le second lecteur du mois
    // est la VENTILATION par majoration (`A.zuschlaege[*].eur`, ce que
    // l'écran montre) : c'est un autre chemin dans la donnée du moteur, et la
    // somme de la ventilation doit faire le total du mois. Témoin positif, et
    // la ligne d'à côté reste le témoin négatif (un mois vide serait vu).
    // L'arrondi se pose au MÊME endroit que pour le total du mois (une fois, à
    // la fin) : un arrondi par terme ferait apparaître un centime qui n'est pas
    // dans la donnée ([[une-loi-ecrite-en-arithmetique-derive]]).
    const ventile = {};
    for (const monat of MONATE) {
      let s = 0;
      for (const A of W.monat[monat].rows) for (const v of Object.values(A.zuschlaege || {})) s += +v.eur || 0;
      ventile[monat] = E2(s);
    }
    for (const monat of MONATE)
      expect(ventile[monat], `Zuschläge ${monat} : la ventilation de l'écran doit faire le total du mois`).toBe(o.zuschlaegeJeMonat[monat]);
    expect(E2(MONATE.reduce((s, mo) => s + ventile[mo], 0)), "et les deux mois font la masse des majorations").toBe(o.zuschlaege.summe);
    for (const monat of MONATE) expect(o.zuschlaegeJeMonat[monat], `Zuschläge ${monat} : un mois sans majoration ne jouerait ni dimanche ni nuit`).toBeGreaterThan(0);
    expect(o.zuschlaegeJeMonat.summe).toBe(o.zuschlaege.summe);
    expect(o.kosten.summe).toBe(ZIEL.kostenTotal);
    for (const [quelle, betrag] of Object.entries(ZIEL.kostenQuellen)) expect(o.kosten[quelle], `Kosten · ${quelle}`).toBe(betrag);
    expect(o.statistik.summe.erloes).toBe(ZIEL.erloesTotal);
    expect(o.statistik.summe.gewinn).toBe(ZIEL.ergebnisTotal);
    expect(o.statistik.summe.margeGenau).toBe(ZIEL.marge);
    expect(o.statistik.summe.pauschalUmlage, "rien en Pauschal-Umlage").toBe(0);
    expect(o.nachweis.delta).toBe(ZIEL.nachweisDelta);
    expect(dokumente, "quinze hommes × deux mois").toBe(30);
    expect(o.statistik.B04.defizit, "B04 est le chantier rouge").toBe(true);
    expect(o.vorRechnungen.B05.erloesFehlt && o.vorRechnungen.B07.erloesFehlt, "B05 et B07 unvollständig avant leurs Rechnungen").toBe(true);
    expect(o.vorRechnungen.B05.defizit || o.vorRechnungen.B07.defizit, "jamais un déficit artificiel").toBe(false);

    // 08.10.2026 · LAUF 3, concept §7 et §9 phase 0 point 1 — LES SECTIONS NOUVELLES,
    // dérivées des moteurs par les lecteurs de messung.js (agent SONDES D'ORACLE).
    o.wirtschaft = { _: "Les trois niveaux d'Erlös et la complétude AVANT le mot déficit, par Baustelle (Wirtschaft.jsx) — dérivés de erloesStufenJeBaustelle/vollstaendigkeit/defizitUrteil, jamais recalculés ici." };
    for (const key of KEYS) o.wirtschaft[key] = wirtschaftJeBaustelle(W, key);
    // B04 est le chantier rouge (cible du cahier) : la complétude doit l'affirmer,
    // pas seulement l'arithmétique brute (concept §7, « complétude avant le mot déficit »).
    expect(["defizit_bestaetigt", "defizit_vermutet"], "B04 : la Wirtschaft affirme un déficit, avec son mot exact")
      .toContain(o.wirtschaft.B04.urteil.urteil);

    o.bueroMonat = { _: "La photo bueroLohnMonat() par mois et par homme de bureau — heures ERFASST, heures qui FONT FOI (geprueft), Bürolohn ou salaire fixe, Soll de la configuration (bueroSoll). Un homme sans ligne de bureau ce mois-là est ABSENT de la section, jamais un zéro inventé." };
    for (const monat of MONATE) o.bueroMonat[monat] = bueroMonatJeMitarbeiter(W, monat);

    o.tankgeldSeuil = await tankgeldSeuil();
    expect(o.tankgeldSeuil.aktuell.tankAufmerksamkeitAbEuro, "clause 273 : seuil d'attention 150 €").toBe(150);
    expect(o.tankgeldSeuil.aktuell.tankAufmerksamkeitAbTagen, "clause 273 : dès 2 jours").toBe(2);
    expect(o.tankgeldSeuil.aktuell.tankHochAbEuro, "clause 273 : seuil dringend 400 €").toBe(400);
    expect(o.tankgeldSeuil.aktuell.ruheHinweisAbTagenInFolge, "clause 273 : repos dès 5 jours de suite").toBe(5);

    // Les conditions datées (E2, second taux au 01.12 pour deux hommes) sont un
    // COMPLÉMENT DE STOCK écrit par le générateur mais non encore fusionné sur le
    // staging (rapport de l'agent l3-welt, §pas_fait) : `seme` dit honnêtement si
    // le sol les porte déjà ; aucune cible n'est vérifiée tant qu'il vaut faux.
    o.lohnkonditionenDatiert = await lohnkonditionenDatiert();

    writeFileSync(ORAKEL_PFAD, JSON.stringify(o, null, 2) + "\n");
    console.log(`VT2609 · orakel.json écrit (${ORAKEL_PFAD})`);
  }, 600000);
});
