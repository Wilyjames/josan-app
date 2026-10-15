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
import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { nachweisReihe, kategorienAusDaten } from "../../../modules/lohn/nachweis.js";
import { ct } from "../../../modules/statistik/logic.js";
import { DATENSATZ, KALENDER, PHASEN, phaseBis, baustelleName, satzVon, AKTEURE, alsAkteur, weltBauen, stammdatenBauen } from "./welt.js";
import { stammdatenSchreiben } from "../../../lib/lohnsaetze.js";
import { sSet } from "../../../lib/storage.js";
import { lohnRepository } from "../../../modules/lohn/repository.js";
import { kalenderEntfalten } from "./kalender.js";
import { mondeJusqua, mondeMitLohn, basis, zeile, transportMatrix, KEYS, MONATE, E2,
  wirtschaftJeBaustelle, bueroMonatJeMitarbeiter, tankgeldSeuil, lohnkonditionenDatiert, jalonMessen, woche3Messen, winterTageMessen, verriegelungMessen, dokumentAblaufMessen, varianteK7Messen, winterGesteMessen, k7KonfliktLesen, lohnZeilenMessen, verriegelungFamilieMessen, woche2027Messen, tagesZaehlerMessen, tagesJalonMessen, beschriebeneGestenMessen, winterJalonMessen } from "./messung.js";

const MODUS = process.env.ORAKEL_ABLEITEN || "";
const ORAKEL_PFAD = fileURLToPath(new URL("./orakel.json", import.meta.url));
const LOESUNG_PFAD = fileURLToPath(new URL("./loesung.json", import.meta.url));
const HEUTE = new Date().toISOString().slice(0, 10);
/** Les jalons de l'écran (concept LAUF 4, §7 point 3) : fin de l'acte 1, fin de l'acte 2, fin des
 *  sept chantiers, fin du test. Lus dans le sol, jamais écrits en dur. */
const JALONS = [phaseBis("A1"), phaseBis("A2"), DATENSATZ.baustellenEnde, DATENSATZ.periode.bis];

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
    // 14.10.2026 · LAUF 4 (K3, décision de Wilfrid du 14.10) — LE SOL DÉCLARE LES RETENUES, IL NE
    // LES EXÉCUTE PLUS. Les onze actes de retenue (cinq avances, six abzüge de carburant) sont
    // laissés aux gestes du Drehbuch qui les jouent, parce que le calendrier les faisait le jour
    // même et que le banc trouvait l'acte déjà fait. `o.abzuege` ci-dessus est inchangé : il est
    // dérivé du SOL et non du monde rejoué, donc il reste l'attendu APRÈS le geste, celui que les
    // gestes du 09.12 citent par `orakel.json#abzuege.m01.vorschuss`.
    //
    // Cette assertion exigeait du MONDE DU SOL qu'il porte la coupe déclarée. Elle dit maintenant
    // l'inverse, et c'est le sens de la décision : le monde du sol ne coupe RIEN, et toute coupe
    // qui y apparaîtrait serait un acte que le test ne pourrait plus jouer.
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const A = W.monat[monat].rows.find((x) => x.maId === m.id);
        expect(E2(A.brutto - A.auszahlung), `${m.id} ${monat} · le monde du sol ne coupe rien`).toBe(0);
      }
    }
    // Et ce que le Drehbuch devra produire reste nommé, lu au sol : si ces deux comptes tombaient,
    // les gestes de retenue n'auraient plus d'objet à retenir.
    const retenues = DATENSATZ.mitarbeiter.flatMap((m) => m.abzuege || []);
    expect(retenues.filter((x) => x.art === "vorschuss").length, "cinq avances déclarées au sol").toBe(5);
    expect(retenues.filter((x) => x.art === "kraftstoff").length, "six abzüge de carburant déclarés au sol").toBe(6);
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

    // 11.10.2026 · LAUF 4, concept §7 point 3 — LES QUATRE JALONS, dérivés par le même lecteur
    // (messung.js#jalonMessen) sur le monde rejoué JUSQU'À chacun : 30.11 (fin de l'acte 1), 05.12
    // (fin de l'acte 2), 09.12 (fin des sept chantiers), 16.12 (fin du test). Le jalon du 09.12 est
    // l'oracle du LAUF 3 : il doit rendre les cibles du cahier au centime, ce qui prouve que la
    // troisième semaine n'a rien réécrit des deux premières. Le jalon du 16.12 est le monde entier :
    // il doit rendre les sections de premier niveau de cet oracle, lues par un autre chemin.
    o.jalons = { _: "L'état du monde à chaque jalon de l'écran (concept LAUF 4, §7 point 3), dérivé par jalonMessen sur mondeMitLohn(jalon). Avant le 09.12 le monde est incomplet : ces nombres ne sont pas les cibles du cahier, ils sont ce que l'écran doit montrer ce jour-là." };
    let WFin = null;
    for (const bis of JALONS) {
      // Toujours un monde rejoué à neuf : `jalonMessen` relit aussi les clefs de MEM, et MEM a été
      // rebâti au 05.12 pour `vorRechnungen` plus haut. Réutiliser `W` lirait l'argent du 16.12 et
      // les clefs du 05.12.
      const WJ = await mondeMitLohn(bis);
      o.jalons[bis] = await jalonMessen(WJ, bis);
      if (bis === DATENSATZ.periode.bis) WFin = WJ;
    }
    const ende = o.jalons[DATENSATZ.baustellenEnde];
    expect(ende.lohnTotal, "09.12 · le Lohn du cahier").toBe(ZIEL.lohnTotal);
    expect(ende.kosten.summe, "09.12 · les Kosten du cahier").toBe(ZIEL.kostenTotal);
    for (const [quelle, betrag] of Object.entries(ZIEL.kostenQuellen)) expect(ende.kosten[quelle], `09.12 · Kosten ${quelle}`).toBe(betrag);
    expect(ende.statistik.summe.erloes, "09.12 · l'Erlös du cahier").toBe(ZIEL.erloesTotal);
    expect(ende.statistik.summe.gewinn, "09.12 · le Gewinn du cahier").toBe(ZIEL.ergebnisTotal);
    for (const key of KEYS) expect(ende.statistik[key].gewinn, `09.12 · ${key} Ergebnis`).toBe(ZIEL.ergebnis[key]);
    const fin = o.jalons[DATENSATZ.periode.bis];
    expect(fin.lohnTotal, "16.12 · le jalon final relit le Lohn de l'oracle").toBe(o.lohnTotal);
    expect(fin.kosten.summe, "16.12 · le jalon final relit les Kosten de l'oracle").toBe(o.kosten.summe);
    expect(fin.statistik.summe.erloes).toBe(o.statistik.summe.erloes);
    for (const monat of MONATE) expect(fin.lohnJeMonat[monat], `16.12 · Lohn ${monat}`).toBe(o.lohnJeMonat[monat]);
    // Témoin contraire : les jalons ne sont pas quatre photos du même jour.
    expect(o.jalons[JALONS[0]].lohnTotal).toBeLessThan(ende.lohnTotal);
    expect(o.jalons[JALONS[0]].lohnJeMonat[MONATE[1]], "au 30.11, décembre n'a encore rien payé").toBe(0);

    // 11.10.2026 · LAUF 4 — LA TROISIÈME SEMAINE, LUE DANS LE MONDE (MEM est celui du 16.12 : le
    // dernier jalon vient de le rebâtir). Ce qu'elle change, mesuré entre le 09.12 et le 16.12.
    const w3 = await woche3Messen(WFin);
    const ent3 = kalenderEntfalten();
    const nachEnde = (d) => d > DATENSATZ.baustellenEnde;
    const dezember = MONATE[MONATE.length - 1];
    o.woche3 = { _: "La troisième semaine (acte A4, 10.12 au 16.12) : ce qu'elle a posé, relu dans les clefs que ses portes ont écrites, et ce qu'elle change entre le jalon du 09.12 et celui du 16.12. Aucun euro sur les chantiers de 2026 : le Brutto de décembre bouge par les absences payées, le Büro-Monat par les journées de bureau.",
      ...w3,
      abwesenheiten: ent3.abwesenheiten.filter((a) => nachEnde(a.von)).map((a) => ({ typ: a.typ, maId: a.maId, von: a.von, bis: a.bis })),
      bueroTage: ent3.buero.filter((b) => nachEnde(b.datum)).map((b) => ({ maId: b.maId, datum: b.datum, von: b.von, bis: b.bis })),
      bruttoDezember: {}, absenzenDezember: {} };
    for (const m of DATENSATZ.mitarbeiter) {
      const vor = o.jalons[DATENSATZ.baustellenEnde]; const nach = o.jalons[DATENSATZ.periode.bis];
      const d = E2((nach.bruttoJeMitarbeiter[m.id][dezember] || 0) - (vor.bruttoJeMitarbeiter[m.id][dezember] || 0));
      if (d) { o.woche3.bruttoDezember[m.id] = { am09: vor.bruttoJeMitarbeiter[m.id][dezember], am16: nach.bruttoJeMitarbeiter[m.id][dezember], delta: d };
        o.woche3.absenzenDezember[m.id] = E2((nach.absenzenBezahlt[m.id][dezember] || 0) - (vor.absenzenBezahlt[m.id][dezember] || 0)); }
    }
    o.woche3.bruttoDezember.summe = E2(o.jalons[DATENSATZ.periode.bis].bruttoJeMonat[dezember] - o.jalons[DATENSATZ.baustellenEnde].bruttoJeMonat[dezember]);
    // La règle du sol, jugée : aucun euro de chantier en 2026, aucune ligne de Rentabilität pour le
    // nouvel Auftrag, ses Schichten planifiées et non confirmées, aucun séjour après les chantiers.
    const fin16 = o.jalons[DATENSATZ.periode.bis]; const fin09 = o.jalons[DATENSATZ.baustellenEnde];
    expect(fin16.kosten, "la troisième semaine ne pose aucun euro sur les chantiers").toEqual(fin09.kosten);
    expect(fin16.statistik, "ni Erlös, ni Rentabilität").toEqual(fin09.statistik);
    expect(fin16.lohnJeMonat, "ni Lohn de Schicht").toEqual(fin09.lohnJeMonat);
    expect(o.woche3.bruttoDezember.summe, "mais la paie de décembre vit : absences payées").toBeGreaterThan(0);
    expect(w3.auftrag.projekt && w3.auftrag.projekt.budget.gesamt).toBe(DATENSATZ.woche3.auftrag.projekt.budget);
    expect(w3.auftrag.plan.schichten).toBe(DATENSATZ.woche3.auftrag.schichten.length);
    expect(w3.auftrag.plan.unbestaetigt, "planifiées, pas confirmées").toBe(w3.auftrag.plan.schichten);
    expect(w3.auftrag.plan.lohn).toBe(0);
    expect(w3.auftrag.rentabilitaetZeile, "aucune ligne de 2026 pour le nouvel Auftrag").toBe(false);
    expect(w3.unterkunft.offenNachEnde, "aucun séjour ouvert après la fin des chantiers").toBe(0);
    expect(w3.fuhrpark.zugeordnet.map((f) => f.maId)).toEqual(["m09"]);
    expect(w3.monatsabschluss[MONATE[0]]).toEqual({ lohn: "geschlossen", buero: "geschlossen" });
    expect(w3.monatsabschluss[dezember].lohn, "décembre reste ouvert").toBe(null);

    // 11.10.2026 · LAUF 4 — LES VARIANTES DU MONDE (concept LAUF 4, §2 bis et phase E ; tâche K3,
    // « taux daté du 01.12 »). L'oracle ne tranche pas un fait du staging qu'il ne peut pas lire : il
    // DÉRIVE chaque monde possible par les mêmes moteurs, et la phase E (le J0 relu) dit lequel le
    // staging porte. Le premier niveau de cet oracle est le monde du SOL. Trois variantes :
    //   A. le taux daté du complément du LAUF 3, REBASÉ sur le sol (M03 +2,40 €, M08 −1,20 € au
    //      01.12), posé au J0 par la porte du Lohn ;
    //   B. les Grundlöhne que le staging porte depuis le semis de septembre (sol :
    //      stagingGrundloehne), sans taux daté ;
    //   B+. les mêmes, avec le complément TEL QU'IL EST ÉCRIT (M03 et M08 de 45,60 € à 48,00 € et
    //      44,40 €) : le staging, s'il a reçu le complément sans recevoir les Grundlöhne du sol.
    const lohnSetzen = (konditionen) => async () => {
      await alsAkteur(AKTEURE.lohn, async () => {
        for (const k of konditionen) await lohnRepository.konditionenSetzen({ kondition: { ...k, notiz: "VT2609 · variante de l'oracle" }, akteur: AKTEURE.lohn.name, drole: "lohn" });
      });
      await lohnRepository.konditionen();
    };
    const stagingStamm = async () => {
      const sd = stammdatenBauen();
      for (const [id, x] of Object.entries(DATENSATZ.stagingGrundloehne.je)) sd.loehne[id] = { ...sd.loehne[id], std: x.staging };
      await alsAkteur(AKTEURE.master, () => stammdatenSchreiben(sd, { schreiben: async (k, v) => { await sSet(k, v); return true; }, drole: "master" }));
    };
    const lohnMann = (WX, id, monat) => { const A = WX.monat[monat].rows.find((x) => x.maId === id) || {}; return E2((A.grund || 0) + (A.zuschlagSum || 0)); };
    async function varianteMessen(vorKalender) {
      const WX = await mondeMitLohn(DATENSATZ.periode.bis, { vorKalender });
      const bsX = basis(WX);
      const v = { lohnTotal: 0, lohnBaustelle: {}, lohnJeMitarbeiter: {}, bruttoJeMonat: {}, statistik: {} };
      for (const key of KEYS) v.lohnBaustelle[key] = E2(bsX.get(baustelleName(key)).lohnCt / 100);
      v.lohnTotal = E2(KEYS.reduce((t, k) => t + v.lohnBaustelle[k], 0));
      for (const m of DATENSATZ.mitarbeiter) v.lohnJeMitarbeiter[m.id] = Object.fromEntries(MONATE.map((mo) => [mo, lohnMann(WX, m.id, mo)]));
      for (const mo of MONATE) v.bruttoJeMonat[mo] = E2(WX.monat[mo].rows.reduce((t, A) => t + A.brutto, 0));
      for (const key of KEYS) { const z = WX.rent.zeilen.find((x) => x.baustelle === baustelleName(key)); v.statistik[key] = { kosten: E2(z.kosten), gewinn: E2(z.gewinn), marge: z.marge, defizit: !!z.defizit }; }
      const S = WX.rent.summe;
      v.summe = { lohn: E2(S.lohn), kosten: E2(S.kosten), erloes: E2(S.erloes), gewinn: E2(S.gewinn), margeGenau: E2((S.gewinn / S.erloes) * 100), defizitaer: S.defizitaer };
      v.delta = { lohn: E2(v.summe.lohn - o.statistik.summe.lohn), kosten: E2(v.summe.kosten - o.kosten.summe), gewinn: E2(v.summe.gewinn - o.statistik.summe.gewinn) };
      return v;
    }
    const sd3 = DATENSATZ.woche3.satzDatiert;
    const betroffen = [...new Set(sd3.konditionen.map((k) => k.mitarbeiterId))];
    const A = await varianteMessen(lohnSetzen(sd3.konditionen));
    o.varianteSatzDatiert = { _: "Variante A : le même monde, avec les taux datés du complément REBASÉS sur le sol (sol : woche3.satzDatiert.konditionen) posés au J0 par lohnRepository.konditionenSetzen. À lire à la place du premier niveau dès que le staging porte ces taux (et les Grundlöhne du sol). Seuls M03 et M08, et leurs chantiers B01 et B03, bougent, et seulement en décembre.",
      konditionen: sd3.konditionen, ...A };
    const B = await varianteMessen(stagingStamm);
    o.varianteGrundlohnStaging = { _: "Variante B : le même monde, payé aux Grundlöhne que le staging porte depuis le semis de septembre (sol : stagingGrundloehne), sans taux daté. C'est ce que l'écran montrera tant que le staging n'a pas reçu les Grundlöhne du sol : le cahier n'y ferme pas.",
      grundloehne: DATENSATZ.stagingGrundloehne.je, ...B };
    const BPlus = await varianteMessen(async () => { await stagingStamm(); await lohnSetzen(sd3.konditionenErgaenzung)(); });
    o.varianteGrundlohnStagingMitErgaenzung = { _: "Variante B+ : la variante B, avec le complément du LAUF 3 TEL QU'IL EST ÉCRIT (M03 45,60 puis 48,00 € ; M08 45,60 puis 44,40 € au 01.12) : le staging s'il a reçu le complément sans recevoir les Grundlöhne du sol.",
      konditionen: sd3.konditionenErgaenzung, ...BPlus };
    // Témoins : A ne touche que M03, M08, B01 et B03, et seulement décembre ; B et B+ diffèrent du sol.
    const bewegt = KEYS.filter((k) => A.lohnBaustelle[k] !== o.lohnBaustelle[k]);
    expect(bewegt, "variante A : seuls les chantiers de M03 et M08 bougent").toEqual(["B01", "B03"]);
    for (const m of DATENSATZ.mitarbeiter) {
      expect(A.lohnJeMitarbeiter[m.id][MONATE[0]], `variante A · ${m.testRolle} : novembre ne bouge pas`).toBe(lohnMann(W, m.id, MONATE[0]));
      if (!betroffen.includes(m.id)) expect(A.lohnJeMitarbeiter[m.id][dezember], `variante A · ${m.testRolle} : intouché`).toBe(lohnMann(W, m.id, dezember));
      else expect(A.lohnJeMitarbeiter[m.id][dezember], `variante A · ${m.testRolle} : décembre bouge`).not.toBe(lohnMann(W, m.id, dezember));
    }
    expect(B.delta.kosten, "variante B : le staging de septembre paie moins que le sol").toBeLessThan(0);
    expect(BPlus.lohnTotal).not.toBe(B.lohnTotal);
    // Le monde suivant repart sans taux daté (welt.js remet le moteur à rien).
    // 12.10.2026 · LAUF 4 — LES SEPT JOURS D'HIVER DE K8. Mesurés sur le monde du 16.12 (que les
    // variantes viennent de rebâtir : on le refait, pour ne mesurer ni un taux ni un barème de variante).
    const WH = await mondeMitLohn(DATENSATZ.periode.bis);
    o.winterTage = await winterTageMessen(WH);
    for (const t of DATENSATZ.woche3.winterTage) {
      const x = o.winterTage.tage[t.datum];
      expect(x.feiertagImSol, `${t.datum} : le monde ne porte aucun Feiertag`).toBe(false);
      expect(x.lohn, `${t.datum} : aucun euro de Schicht hors fenêtre`).toBe(0);
      if (x.schichtenImPlan) expect(x.davonUnbestaetigt, `${t.datum} : le plan du nouvel Auftrag n'est pas confirmé`).toBe(x.schichtenImPlan);
    }
    expect(o.winterTage.fzRegel, "la règle FZ reste active à 125 % : c'est le calendrier qui est vide").toEqual({ proz: 125, aktiv: true });
    expect(Object.values(o.winterTage.tage).filter((x) => x.schichtenImPlan).length, "trois jours d'hiver portent le plan de B08").toBe(3);

    // 12.10.2026 · LAUF 4 — LES NEUF GESTES DES SEPT JOURS D'HIVER (K8) : ce que chaque contrôle
    // attend AU PASSAGE, mesuré par les portes qu'ils nomment. Monde jetable (il écrit).
    const WG = await mondeMitLohn(DATENSATZ.periode.bis);
    o.winterGesten = await winterGesteMessen(WG);
    const wg = o.winterGesten;
    expect(wg["2026-12-24"].isoWoche, "le 24.12.2026 est dans la semaine 52").toBe(52);
    expect(wg["2026-12-24"].feiertageImSol, "le monde ne porte aucun Feiertag").toEqual([]);
    expect(wg["2026-12-25"].feiertagTage, "aucune catégorie Feiertag au 25.12").toBe(0);
    expect(wg["2026-12-26"].feiertagBetrag, "aucun jour férié payé en décembre").toBe(0);
    expect(wg["2026-12-31"].isoWoche, "la semaine du 28.12.2026 est la 53 : 2026 a 53 semaines ISO").toBe(53);
    expect(wg["2027-01-04"].urlaub.uebernommen, "le passage d'année ne reporte QUE la poche de l'année qui s'ouvre, et elle est vide").toBe(0);
    expect(wg["2027-01-04"].urlaub.nachher.jahr, "le compte reste donc celui de 2026").toBe(2026);
    expect(wg["2027-01-04"].azkDezember.neu, "l'AZK Vormonat de janvier 2027 doit égaler ce NEU de décembre").toBe(-186.8);
    expect(wg["2027-01-06"].freigabe.ergebnis).toBe("accepté");
    expect(wg["2027-01-06"].abschluss.ergebnis, "au 06.01.2027 décembre est un mois passé").toBe("accepté");
    expect(wg["2027-01-06"].monate[MONATE[MONATE.length - 1]]).toBe(true);
    expect(wg["2027-01-07"].ergebnis, "le verrou du mois refuse la reprise de la Freigabe").toBe("refusé");
    expect(wg["2027-01-07"].motif).toMatch(/geschlossen/);

    // 13.10.2026 · LAUF 4 — LE JALON DES SEPT JOURS D'HIVER, dérivé d'avance pour K13 et K11.
    o.winterJalon = await winterJalonMessen();
    const wj = o.winterJalon;
    expect(Object.keys(wj.tage).length, "les sept jours d'hiver et le dernier jour du lauf").toBe(8);
    // ① Les quatre jours de décembre ne bougent RIEN : le calendrier ne joue rien après le 16.12.
    expect(wj.unveraendert, "les quatre jours de décembre sont identiques au dernier jour du lauf")
      .toEqual(["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31"]);
    // ② LES TROIS JOURS DE JANVIER BOUGENT, et d'un seul compteur : les Schichten PLANIFIÉES de
    //    2027 entrent dans le compte à mesure que leurs dates passent. Un bilan qui lirait 162 au
    //    04.01 se tromperait, et c'est exactement ce que K13 et K11 ont besoin de savoir.
    expect(wj.veraendert, "les trois jours de janvier bougent").toEqual(["2027-01-04", "2027-01-06", "2027-01-07"]);
    for (const iso of wj.veraendert)
      expect(wj.bewegt[iso].map((d) => d.zaehler), `${iso} : un seul compteur bouge, celui des Schichten`)
        .toEqual(["schichten"]);
    expect(wj.veraendert.map((iso) => wj.bewegt[iso][0].anDiesemTag),
      "quatre Schichten de plus par jour ouvré de la semaine de 2027").toEqual([166, 174, 178]);
    // ③ L'argent ne bouge sur aucun des sept jours : rien n'est joué après le 16.12.
    expect(wj.geldUnberuehrt, "aucun compteur d'argent ne bouge sur les sept jours").toBe(true);
    // ④ Et la paire qui compte : le planifié croît, le CONSTATÉ ne bouge pas.
    for (const [iso, x] of Object.entries(wj.geplantGegenDurchgefuehrt))
      expect(x.durchgefuehrt, `${iso} : aucune Schicht de 2027 n'est constatée`)
        .toBe(o.jalons[DATENSATZ.periode.bis].welt.schichtenDurchgefuehrt);

    // 13.10.2026 · LAUF 4 — LES QUATRE GESTES DÉCRITS MAIS NON JOUÉS (étage 2). Monde JETABLE :
    // les Abnahmen, la relecture du Leistungszeitraum et l'Austritt écrivent. Le sol affirmait
    // « aucun euro » ; ce n'est plus une affirmation, c'est une mesure, relue après les gestes.
    const WB2 = await mondeMitLohn(DATENSATZ.periode.bis);
    o.beschriebeneGesten = await beschriebeneGestenMessen(WB2);
    const bg = o.beschriebeneGesten;
    // ① Les sept Abnahmen passent par l'Endabnahme d'une Aufgabe et atteignent « geprueft ».
    expect(bg.pforten.abnahmen.anzahl, "une Abnahme par chantier du cahier").toBe(7);
    expect(bg.pforten.abnahmen.alleGeprueft, "et chacune atteint geprueft").toBe(true);
    // ② LA RELECTURE DU LEISTUNGSZEITRAUM EST REFUSÉE POUR SEPT FACTURES SUR HUIT, et mon sol ne le
    //    disait pas. Leur période COMMENCE le 26.11, dans novembre clos depuis le 03.12, et le
    //    verrou de la Statistik mord sur ce début. Seule la facture dont la période commence le
    //    01.12 passe. Le geste décrit n'est donc pas jouable tel quel le 15.12 : il faudrait
    //    rouvrir novembre d'abord, exactement comme le geste d'octobre qui manque à K7.
    const sr = bg.pforten.schlussrechnung;
    expect(sr.wortImCode, "l'app ne connaît ni Schluss- ni Abschlagsrechnung : le mot n'est pas dans son code").toBe(0);
    expect(sr.je.filter((x) => x.ergebnis === "refusé").length, "sept relectures sur huit refusent").toBe(7);
    expect(sr.je.filter((x) => x.ergebnis === "accepté").map((x) => x.nr),
      "la seule qui passe est celle dont la période commence en décembre").toEqual(["RE-VT2609-9003-N1"]);
    for (const x of sr.je.filter((y) => y.ergebnis === "refusé"))
      expect(x.motif, `${x.nr} : le refus nomme le mois clos`).toMatch(/2026-11/);
    // ③ L'Austritt est DEUX gestes, et le premier ne retire personne de Stammdaten.
    const au = bg.pforten.austritt;
    expect(au.imStammVorher, "la fiche d'essai est bien au staging").toBe(true);
    expect(au.kaskade.ergebnis, "la cascade accepte").toBe("accepté");
    expect(au.stammdatenNachKaskade, "et elle ne retire personne de Stammdaten").toBe(au.stammdatenVorher);
    expect(au.register.ergebnis, "le registre des sorties accepte").toBe("accepté");
    expect(au.stammdatenNachher, "et lui retire la fiche").toBe(au.stammdatenVorher - 1);
    expect(au.nochImStamm, "elle n'y est plus").toBe(false);
    expect(au.dieFuenfzehnUnberuehrt, "et aucun des quinze du cahier n'est touché (concept §12 décision 4)").toBe(true);
    // ④ L'embauche n'a AUCUNE porte : le banc ne peut pas la jouer, et c'est une limite du banc.
    expect(bg.pforten.einstellung.exporte, "`neuerMitarbeiterMitSpur` n'est exporté nulle part").toBe(0);
    expect(bg.pforten.einstellung.vorkommen, "elle n'existe que dans l'écran").toBeGreaterThan(0);
    expect(bg.pforten.einstellung.spielbarAmBanc).toBe(false);
    // ⑤ ET L'EURO : aucun des quatre gestes n'en bouge un seul, mesuré avant et après.
    // Aucun euro, aucune facture, aucune ligne de Rentabilität. Stammdaten, lui, BOUGE d'une fiche :
    // c'est l'Austritt, et c'est le seul effet des quatre gestes sur le monde. Le premier relevé
    // disait « rien n'a bougé » parce qu'il lisait le `W.sd` en cache au lieu du dépôt.
    expect(bg.euroBewegt, "aucun euro ne bouge ; la seule chose qui bouge est la fiche sortie")
      .toEqual({ brutto: false, rechnungen: false, rechnungenSumme: false,
        zeilenDerRentabilitaet: false, stammdaten: true });
    expect([bg.vorher.stammdaten, bg.nachher.stammdaten], "cent vingt fiches, puis cent dix-neuf").toEqual([120, 119]);

    // 13.10.2026 · LAUF 4 — LE JALON QUOTIDIEN COMPLET : les dix-neuf compteurs du monde à chacun
    // des vingt et un jours, un monde neuf par jour. L'oracle ne les mesurait qu'à quatre dates, et
    // l'étage des Schulungen a prouvé sur deux compteurs qu'un total juste au dernier jour peut
    // être faux au milieu. Chaque jour du Drehbuch lit un écran : il lui faut son jour, pas la fin.
    o.tagesJalon = await tagesJalonMessen();
    const tj = o.tagesJalon;
    expect(Object.keys(tj.tage).length, "les vingt et un jours").toBe(21);
    // 13.10.2026 au soir — VINGT-TROIS et non plus dix-neuf : l'état de la Freigabe et les dossiers
    // de clarification ont rejoint les compteurs, pour que l'oracle puisse trancher les lignes de
    // paie des VERGLEICH. Le nombre est une FORME qui a des lecteurs : celui-ci, la garde du jalon
    // quotidien, celle des sept jours d'hiver, la comparaison des quatre jalons avec la table et
    // la table porte-vers-compteur du script des 99 sont reprises dans le même geste.
    expect(tj.zaehler.length, "les vingt-trois compteurs du bloc welt").toBe(23);
    expect(tj.zaehler.filter((k) => k.startsWith("lohnFreigabe.") || k.startsWith("lohnKlaerung.")),
      "les quatre compteurs neufs de la paie")
      .toEqual(["lohnFreigabe.freigegeben", "lohnFreigabe.zurueckgenommen", "lohnKlaerung.faelle", "lohnKlaerung.offen"]);
    // ① Aucun compteur ne décroît : un recul dirait qu'un geste a été défait sans que le monde le
    //    sache, et ce serait un rouge, pas un détail.
    expect(tj.ruecklaeufig, "aucun compteur ne décroît d'un jour au suivant").toEqual([]);
    // ② LA GARDE QUI VAUT TOUT : chacun des quatre jalons déjà dérivés doit se retrouver à
    //    l'identique dans la table quotidienne. Les deux mesures passent par la même définition
    //    (`weltZaehlerMessen`) mais sur des mondes construits séparément : si un seul nombre
    //    diffère, c'est que la construction du monde n'est pas reproductible, et plus rien de cet
    //    oracle ne vaut. C'est le contrôle le plus sévère que je puisse poser sur mon propre outil.
    for (const j of JALONS) expect(tj.tage[j], `le jalon du ${j} se retrouve dans la table quotidienne`)
      .toEqual(o.jalons[j].welt);
    // ③ Le premier jour où chaque compteur bouge : ce que la phase F cherche quand elle demande à
    //    partir de quand l'écran doit montrer quelque chose. Trois valent d'être nommés ici.
    // 14.10.2026 · LAUF 4 (K3) — CETTE ASSERTION CANONISAIT UN DÉFAUT, et c'est elle qui
    // l'a gardé en vie. Elle disait « les avances ne bougent qu'au 09.12 », qui est la date
    // de la RETENUE : je l'avais écrite en lisant ma propre sortie au lieu de la lire au sol,
    // où les cinq demandes sont posées du 26.11 au 30.11 (`generieren.mjs#VORSCHUESSE`). La
    // cause était dans `kalender.js`, où une seule garde (`bis(abz.abgezogenAm)`) retenait les
    // DEUX actes, de sorte qu'un monde rejoué jusqu'au 27.11 ne portait aucune demande.
    // L'attendu se LIT désormais au sol et n'est plus écrit en dur : une assertion dérivée ne
    // peut plus canoniser ce qu'elle devait surveiller, et elle suit le sol s'il change.
    const vorschussZeilen = DATENSATZ.mitarbeiter
      .flatMap((m) => (m.abzuege || []).filter((x) => x.art === "vorschuss"));
    const frueheste = (feld) => vorschussZeilen.map((x) => x[feld]).sort()[0];
    expect(vorschussZeilen.length, "le sol porte cinq avances").toBe(5);
    expect(tj.ersterTag["vorschuesse.beantragt"], "la première demande d'avance, lue au sol")
      .toBe(frueheste("beantragtAm"));
    // 14.10.2026 (décision de Wilfrid du 14.10) — le sol ne RETIENT plus : l'acte est laissé aux
    // cinq gestes du 09.12. Le compteur des retenues ne bouge donc JAMAIS dans le monde du sol.
    // `abgezogenAm` n'est plus la date d'un acte du sol ; elle reste le jour où le Drehbuch
    // retiendra, et les deux règles ci-dessous lui gardent un lecteur sans écrire la date en dur.
    expect(tj.ersterTag["vorschuesse.abgezogen"], "le monde du sol ne retient jamais").toBe(null);
    for (const v of vorschussZeilen)
      expect(v.abgezogenAm > v.beantragtAm, `${v.maId} : la retenue est déclarée après la demande`).toBe(true);
    expect(new Set(vorschussZeilen.map((x) => x.abgezogenAm)).size,
      "les cinq retenues sont déclarées pour le même jour").toBe(1);
    expect(tj.ersterTag["material.verluste"], "les pertes de matériel qu'au 03.12").toBe("2026-12-03");
    expect(tj.ersterTag["abwesenheiten.urlaub"], "et le premier Urlaub au 30.11").toBe("2026-11-30");
    // 13.10.2026 au soir — QUATRE COMPTEURS NE BOUGENT JAMAIS, et c'est un fait du monde, pas un
    // manque : le calendrier ne libère aucune paie dans la fenêtre et n'ouvre aucun dossier de
    // clarification. La Freigabe du monde se joue au 06.01, dans les gestes d'hiver, sur un monde
    // jetable que le rejeu du calendrier ne porte pas. L'assertion nomme donc les quatre au lieu
    // d'exiger que tous bougent : c'était un lecteur du « dix-neuf » que je n'avais pas vu, et
    // c'est ma propre garde qui l'a trouvé.
    // 14.10.2026 · LAUF 4 (K3, décision de Wilfrid du 14.10) — ILS SONT SEPT, ET POUR DEUX RAISONS
    // QU'IL NE FAUT PAS CONFONDRE. Les quatre ci-dessus sont un VIDE DU SOL : le monde ne libère
    // aucune paie et n'ouvre aucun dossier, personne n'a à les remplir. Les trois nouveaux sont un
    // VIDE VOULU, que le test DOIT remplir : depuis la décision, le calendrier ne confirme plus les
    // six abzüge de carburant et ne retient plus les cinq avances, et ce sont les gestes du
    // Drehbuch qui les jouent. Un zéro du premier groupe est un fait ; un zéro du second, après le
    // rejeu du banc, serait un rouge.
    const nieBewegt = Object.entries(tj.ersterTag).filter(([, v]) => !v).map(([k]) => k);
    const leerImSol = ["lohnFreigabe.freigegeben", "lohnFreigabe.zurueckgenommen",
      "lohnKlaerung.faelle", "lohnKlaerung.offen"];
    const demTestUeberlassen = ["lohnabzuege.anzahl", "lohnabzuege.summe", "vorschuesse.abgezogen"];
    expect(nieBewegt.slice().sort(), "sept compteurs ne bougent jamais dans le monde du sol")
      .toEqual([...leerImSol, ...demTestUeberlassen].sort());
    expect(Object.entries(tj.ersterTag).filter(([k]) => !nieBewegt.includes(k)).every(([, v]) => !!v),
      "et les seize autres bougent tous au moins une fois").toBe(true);
    // Et `summe` est bien le dernier jour APLATI : comparé au jalon du dernier jour, aplati pareil.
    const aplatir = (x, p = "") => Object.entries(x).flatMap(([k, v]) =>
      (v && typeof v === "object" && !Array.isArray(v)) ? aplatir(v, `${p}${k}.`) : [[`${p}${k}`, v]]);
    expect(tj.summe, "le résumé de la table est le jalon du dernier jour, aplati")
      .toEqual(Object.fromEntries(aplatir(o.jalons[DATENSATZ.periode.bis].welt)));

    // 13.10.2026 · LAUF 4 — LES COMPTEURS JOUR PAR JOUR (étage 1). L'oracle portait les totaux du
    // dernier jour, 19 Schulungen et 34 Bürotage, et ne disait pas ce que l'écran doit montrer AU
    // JOUR où chacun tombe. Un compteur juste en fin de fenêtre peut être faux au milieu, et c'est
    // au milieu que la phase F regarde : chaque jour du Drehbuch lit un écran.
    o.tagesZaehler = tagesZaehlerMessen(W);
    const tz = o.tagesZaehler;
    expect(tz.summe.tage, "les vingt et un jours de la fenêtre").toBe(21);
    // L'invariant qui vaut la mesure : répartir par date ne doit RIEN perdre ni rien inventer.
    expect(tz.summe.schulungen, "la somme des jours égale le dépôt des Schulungen").toBe(tz.summe.schulungenImDepot);
    expect(tz.summe.bueroTage, "la somme des jours égale le dépôt des Bürotage").toBe(tz.summe.bueroTageImDepot);
    expect(tz.summe.ausserhalbDerPeriode, "et rien ne tombe hors de la fenêtre").toEqual({ schulungen: 0, buero: 0 });
    // Les deux totaux que l'oracle portait déjà, lus là où ils sont écrits : le jalon du dernier
    // jour les porte tous les deux (`o.welt` ne compte que les Bürotage).
    const jBis = o.jalons[DATENSATZ.periode.bis].welt;
    expect([tz.summe.schulungen, tz.summe.bueroTage], "la répartition par jour retombe sur le jalon du 16.12")
      .toEqual([jBis.schulungen, jBis.bueroTage]);
    expect(tz.summe.bueroTage, "et sur le compteur de la section welt").toBe(o.welt.bueroTage);
    expect([tz.summe.schulungStunden, tz.summe.bueroStunden], "et leurs heures, mesurées").toEqual([152, 136]);
    // Le cumul ne décroît jamais, et le dernier jour porte le total : sans cela un jalon mentirait.
    let vorSch = 0, vorBur = 0;
    for (const [iso, x] of Object.entries(tz.tage)) {
      expect(x.schulungen.kumuliert >= vorSch, `${iso} : le cumul des Schulungen ne décroît pas`).toBe(true);
      expect(x.buero.kumuliert >= vorBur, `${iso} : le cumul des Bürotage ne décroît pas`).toBe(true);
      vorSch = x.schulungen.kumuliert; vorBur = x.buero.kumuliert;
    }
    expect([vorSch, vorBur], "le dernier jour porte les totaux").toEqual([tz.summe.schulungen, tz.summe.bueroTage]);
    // Ce que le milieu de la fenêtre doit montrer, et que le total du dernier jour ne dit pas : au
    // 30.11 aucune Schulung n'a encore eu lieu, alors que la fenêtre en comptera dix-neuf.
    expect(tz.tage["2026-11-30"].schulungen.kumuliert, "au 30.11 l'écran doit montrer zéro Schulung").toBe(0);
    expect(tz.tage["2026-11-30"].buero.kumuliert, "et quinze Bürotage").toBe(15);

    // 13.10.2026 · LAUF 4 — LA SEMAINE DE 2027 ET SON ZÉRO EURO (étage 2). Garde de la décision
    // que Wilfrid a confirmée : le nouvel Auftrag se planifie dans la fenêtre, se travaille en 2027.
    o.woche2027 = await woche2027Messen(W);
    const w27 = o.woche2027;
    expect(w27.inhalt.existiert, "la semaine du nouvel Auftrag est écrite dans la planification").toBe(true);
    expect(w27.inhalt.woche, "et c'est la semaine du Leistungszeitraum").toBe("04.01-10.01.27");
    expect(w27.inhalt.schichten, "vingt Schichten, comme l'erwartet de K7 l'annonce").toBe(20);
    expect(w27.inhalt.kaesten, "un Kasten par homme").toBe(4);
    expect(w27.inhalt.maenner, "les quatre hommes que le sol nomme, et eux seuls")
      .toEqual([...DATENSATZ.woche3.auftrag.team].sort());
    expect(w27.inhalt.zeiten, "une seule plage, de six heures à dix-huit heures").toEqual(["06:00-18:00"]);
    expect(w27.inhalt.nettoMinuten, "vingt fois onze heures nettes : 13 200 minutes planifiées").toBe(13200);
    expect(w27.inhalt.baustellen, "et rien que le nouveau chantier").toEqual([DATENSATZ.woche3.auftrag.name]);
    expect(w27.inhalt.durchgefuehrt, "aucune n'est constatée : la semaine est PLANIFIÉE").toBe(0);
    // Le zéro euro, par ses trois causes indépendantes.
    expect(w27.nullEuro.ausDemZustand.zeilen, "① l'état : le moteur de paie ne rend aucune ligne pour janvier 2027").toBe(0);
    expect(w27.nullEuro.ausDemZustand.brutto, "① et donc aucun euro, même en lui demandant 2027").toBe(0);
    expect(w27.nullEuro.ausDemMonat.januarImLauf, "② le mois : janvier 2027 n'est pas un mois de paie du lauf").toBe(false);
    expect(w27.nullEuro.ausDemJahr.einsaetzeInDerMaterie,
      "③ l'année : les vingt Einsätze SONT dans la matière de la Statistik").toBe(20);
    expect(w27.nullEuro.ausDemJahr.zeilenDerRentabilitaet, "③ et la Rentabilität garde ses sept lignes").toBe(7);
    expect(w27.nullEuro.ausDemJahr.neueBaustelleHatZeile, "③ le nouveau chantier n'y a aucune ligne").toBe(false);

    // 13.10.2026 · LAUF 4 — LA FAMILLE ENTIÈRE DU VERROU DU MOIS, sur les portes qui écrivent de
    // l'argent (ordre de la coordination du 13.10). Monde JETABLE : chaque porte est appelée avec
    // un geste daté dans novembre, clos depuis le 03.12. Ce qui passe est un constat à trancher,
    // pas une faute de la porte, et Wilfrid décide sur la liste entière.
    const WF = await mondeMitLohn(DATENSATZ.periode.bis);
    o.verriegelungFamilie = await verriegelungFamilieMessen(WF);
    const fam = o.verriegelungFamilie;
    expect(fam.monate, "novembre clos depuis le 03.12, décembre ouvert : la contre épreuve exige les deux")
      .toEqual({ "2026-11": true, "2026-12": false });
    for (const m of ["2026-11", "2026-12"])
      expect(fam.schichten[m], `${m} : la Schicht de la sonde est prise dans le monde, jamais fabriquée`).toBeTruthy();
    // Chaque ligne doit être CONCLUANTE : ni « accepté sans rien écrire », ni « refusé des deux côtés ».
    expect(fam.summe.nichtBeweisbar, "aucune porte acceptée sans écriture prouvée").toBe(0);
    expect(fam.summe.beidseitigAbgelehnt, "aucun refus qui vaudrait aussi dans le mois ouvert").toBe(0);
    for (const p of fam.klassen.verriegelt.pforten) {
      expect(fam.pforten[p].imGeschlossenen.ergebnis, `${p} : refuse dans le mois clos`).toBe("refusé");
      expect(fam.pforten[p].imGeschlossenen.geschrieben, `${p} : et n'écrit rien en refusant`).toEqual([]);
      expect(fam.pforten[p].imOffenen.ergebnis, `${p} : laisse passer dans le mois ouvert`).toBe("accepté");
      expect(fam.pforten[p].imOffenen.geschrieben.length, `${p} : et le geste du mois ouvert ÉCRIT`).toBeGreaterThan(0);
    }
    for (const p of fam.klassen.ohneVerriegelung.pforten) {
      expect(fam.pforten[p].imGeschlossenen.ergebnis, `${p} : le geste du mois clos passe`).toBe("accepté");
      expect(fam.pforten[p].imGeschlossenen.geschrieben.length, `${p} : et il écrit pour de bon`).toBeGreaterThan(0);
    }
    expect(fam.klassen.verriegelt.pforten, "six portes tiennent, prouvées des deux côtés")
      .toEqual(["buero", "zeitbefund", "fuhrpark", "material", "kraftstoff", "durchfuehrung"]);
    expect(fam.klassen.dienstTuer.pforten, "une porte de service, déclarée par l'app").toEqual(["durchfuehrungMitGrund"]);
    expect(fam.klassen.ohneVerriegelung.pforten, "deux constats : confirmer une Schicht et réécrire une semaine du mois clos")
      .toEqual(["bestaetigung", "planung"]);

    // 13.10.2026 · LAUF 4 — LES LIGNES DE LA PAIE, contre la taille de Stammdaten. L'oracle
    // demandait les quinze qu'il connaît et ne disait donc rien du nombre de lignes que le moteur
    // rend : il n'aurait pas vu l'écran afficher les 105 fiches anonymes à 0,00 €. Mesuré : une
    // ligne naît d'un Einsatz, pas d'une fiche.
    o.lohnZeilen = lohnZeilenMessen(W);
    expect(o.lohnZeilen.stammdaten, "le monde porte bien les 120 fiches du staging").toBe(120);
    for (const m of MONATE) {
      const z = o.lohnZeilen.monate[m];
      expect(z.zeilen, `${m} : une ligne par homme qui a un Einsatz, pas une par fiche`).toBe(o.lohnZeilen.genannteMitarbeiter);
      expect(z.aufNull, `${m} : aucune ligne à 0,00 €`).toBe(0);
      expect(z.ohneSatz, `${m} : aucune ligne « ohne Satz » (le piège de l'embauche sans Stundenlohn)`).toBe(0);
      expect(z.maIds, `${m} : et ce sont les quinze nommés`).toEqual(DATENSATZ.mitarbeiter.map((x) => x.id).sort());
    }

    // 12.10.2026 · LAUF 4 — LA DÉCISION SUIVIE : mon sol fait foi, K7 déplace ses gestes d'argent.
    // L'oracle garde la LISTE mesurée aujourd'hui, pour que le banc sache reconnaître un geste
    // NOUVEAU. Il ne fige pas le NOMBRE : zéro sera juste aussi, le jour où K7 aura bougé.
    o.k7Konflikt = k7KonfliktLesen();
    const kk = o.k7Konflikt;
    expect(kk.dateien.length, "les sept jours de la troisième semaine de K7 sont lus").toBe(7);
    for (const g of kk.gesten) {
      expect(["B03", "B08"], `${g.id} : un chantier que la décision ne nomme pas`)
        .toContain(g.baustelle);
      expect(g.grund, `${g.id} : chaque geste trouvé dit pourquoi il contredit`).toBeTruthy();
    }
    // 12.10.2026 au soir — la décision S'EXÉCUTE : K7 a bougé ses gestes B03, il ne reste que B08
    // (dont le plan définitif du 14.12, confirmé par Wilfrid : « je confirme le geste de K7 »).
    // L'égalité stricte disait « les deux chantiers, et eux seuls » ; la loi vraie est le
    // SOUS-ENSEMBLE des chantiers que la décision nomme — zéro restera juste aussi.
    for (const b of Object.keys(kk.jeBaustelle))
      expect(DATENSATZ.woche3.k7Entscheidung.zuBewegen.baustellen, `${b} : un chantier que la décision ne nomme pas`).toContain(b);
    // 12.10.2026 au soir — ET CE QUI JOUE LE SOL AU LIEU DE LE CONTREDIRE : les gestes de plan dont
    // la semaine tombe hors de la fenêtre. Wilfrid a confirmé celui du 14.12 (porte 5, §1) : il
    // reste CONNU, mais rangé pour ce qu'il est, avec la semaine mesurée dans son propre champ.
    for (const g of kk.ausserhalb) {
      expect(g.wirktAb > DATENSATZ.periode.bis, `${g.id} : sa semaine devrait être hors fenêtre`).toBe(true);
      expect(g.geplanteWoche, `${g.id} : la semaine planifiée est lue, pas supposée`).toBeTruthy();
    }
    expect(kk.ausserhalb.map((g) => g.wirktAb), "les deux gestes de plan de B08 visent la première semaine de 2027")
      .toEqual(["2027-01-04", "2027-01-04"]);
    expect(kk.bekannt.length, "l'oracle connaît chaque geste des deux listes, pour que le banc sache reconnaître un geste nouveau")
      .toBe(kk.gesten.length + kk.ausserhalb.length);

    // 12.10.2026 · LAUF 4 — LE VERROU DU MOIS, SUR UN MONDE JETABLE (il clôt, rouvre et rattache).
    // L'oracle attend ce que l'app FAIT : la période qui FINIT dans un mois clos PASSE.
    // Monde NEUF : les gestes d'hiver ci-dessus ont déjà clos décembre sur le monde précédent,
    // et `schliessen` d'un mois déjà clos refuse. Sans ce monde neuf, la mesure dirait « refusé ».
    await mondeMitLohn(DATENSATZ.periode.bis);
    o.monatsverriegelung = await verriegelungMessen();
    const mv = o.monatsverriegelung;
    expect(mv.vorher, "au 16.12 novembre est clos depuis le 03.12, décembre est courant, octobre n'a jamais été clos dans ce monde")
      .toEqual({ "2026-10": false, "2026-11": true, "2026-12": false });
    expect(mv.bueroImGeschlossenenMonat.ergebnis, "① le verrou du Büro refuse un Bürotag rattrapé dans novembre clos").toBe("refusé");
    expect(mv.bueroImGeschlossenenMonat.motif, "et il nomme son mois").toMatch(/2026-11/);
    expect(mv.oktoberOeffnenWieImDrehbuch.ergebnis,
      "② tel que le Drehbuch l'écrit le geste REFUSE : rien ne clôt octobre, et on ne rouvre pas un mois ouvert").toBe("refusé");
    expect(mv.oktoberOeffnenWieImDrehbuch.motif).toMatch(/nicht geschlossen/);
    expect(mv.fehlenderSchritt.ergebnis, "le geste qui manque au Drehbuch : clore octobre d'abord").toBe("accepté");
    expect(mv.oktoberOeffnen.ergebnis, "② rejoué sur l'état qu'il présuppose, le master rouvre octobre avec son motif").toBe("accepté");
    expect(mv.endetImGeschlossenenMonat.ergebnis,
      "③ classe A : le verrou ne juge que le DÉBUT de la période (rechnungRepository.js:104 et 140)").toBe("accepté");
    expect(mv.zeitraumImDepot, "et le dépôt garde le Leistungszeitraum tel qu'il a été saisi")
      .toEqual({ bestaetigt: true, nr: "RE-VT2609-9005", betrag: 21000, von: "2026-10-28", bis: "2026-11-30" });
    expect(mv.zuordnungAufheben.ergebnis, "④ le Rückweg retire le rattachement").toBe("accepté");
    expect(mv.oktoberSchliessen.ergebnis, "⑤ octobre est reclos").toBe("accepté");
    expect(mv.nachher, "le jour laisse octobre et novembre clos, décembre ouvert")
      .toEqual({ "2026-10": true, "2026-11": true, "2026-12": false });
    expect(mv.serverFunktion.monatImText,
      "⑥ classe C : la fonction serveur du rattachement n'a aucun verrou de mois").toBe(0);
    expect(mv.beginntImGeschlossenenMonat.ergebnis, "⑦ témoin contraire : un DÉBUT dans le mois clos refuse").toBe("refusé");
    expect(mv.beginntImGeschlossenenMonat.motif).toMatch(/geschlossen/);

    // 12.10.2026 · LAUF 4 — LES SEPT ÉCHÉANCES DES FICHES ÉTRANGÈRES (J0-WELT.json, mesurées au
    // staging). L'oracle attend leurs sept avis `dokument_ablauf` : sans eux, la phase F les lirait
    // comme autant de défauts. Le lecteur ÉCRIT les avis : monde jetable, puis le monde est rebâti.
    const WA = await mondeMitLohn(DATENSATZ.periode.bis);
    o.dokumentAblauf = await dokumentAblaufMessen(WA, DATENSATZ.periode.bis);
    // Et le MÊME relevé au dernier jour de la fenêtre élargie : un palier franchi entre le 16.12 et
    // le 07.01 ne sonne qu'une fois, et c'est ce jour-là que la phase F le verra. Monde neuf, parce
    // que la porte garde ce qu'elle a déjà envoyé (`dok-ablauf:<dok>:<date>:<palier>` se relit).
    const WB = await mondeMitLohn(DATENSATZ.periode.bis);
    o.dokumentAblaufErweitert = await dokumentAblaufMessen(WB, DATENSATZ.woche3.fensterErweitert.bis);
    for (const x of o.dokumentAblaufErweitert.fremdeFichen.je) {
      expect(x.avis, `fenêtre élargie · ${x.fiche} · ${x.echeance}`).toBe(x.regel.avis);
    }
    expect(o.dokumentAblaufErweitert.am, "la fenêtre élargie finit au dernier jour d'hiver").toBe("2027-01-07");
    // Le relevé du sol est la source : chaque échéance qu'il porte doit avoir sa ligne mesurée.
    expect(o.dokumentAblauf.fremdeFichen.je.map((x) => x.fiche),
      "chaque échéance du relevé du staging a sa ligne, et aucune de plus")
      .toEqual(DATENSATZ.stagingPersonen.dokumentEcheancen.map((e) => e.fiche));
    // 12.10.2026 au soir — JUGÉ PAR LA RÈGLE DE L'APP, plus par un « un avis par échéance » en dur.
    // La porte n'émet qu'un avis par appel et par document, celui du palier courant. L'attendu de
    // chaque échéance est donc ce que `warnStufe` dit de ses paliers au jour mesuré : juste pour les
    // sept d'aujourd'hui, et juste encore quand le relevé du J0 (porte 5 §5) en apportera d'autres,
    // y compris une échéance trop loin pour tout palier, qui attendra zéro avis.
    for (const x of o.dokumentAblauf.fremdeFichen.je) {
      expect(x.avis, `${x.fiche} · ${x.echeance} · ${x.type} · paliers ${x.regel.paliere.join("/")}`)
        .toBe(x.regel.avis);
      if (x.regel.stufe !== null) expect(x.stufen, `${x.fiche} : le palier mesuré est celui de la règle`).toEqual([x.regel.stufe]);
    }
    expect(o.dokumentAblauf.fremdeFichen.anzahl, "la somme des avis attendus par la règle")
      .toBe(o.dokumentAblauf.fremdeFichen.je.reduce((a, x) => a + x.regel.avis, 0));
    expect(o.dokumentAblauf.welt.je.map((x) => x.maId), "et les deux pièces des quinze qui expirent dans la fenêtre").toEqual(["m06", "m12"]);
    expect(o.dokumentAblauf.sonstige.woher, "un seul avis hors du monde : celui de la démonstration").toEqual(["dn07"]);

    // 12.10.2026 · LAUF 4 — LA SEMAINE 3 DE K7, EN VARIANTE (conflit mesuré, décision à la
    // coordination). Ses objets joués par les portes, et ce que l'argent de 2026 devient.
    o.varianteWoche3K7 = await varianteK7Messen(o);
    const vk = o.varianteWoche3K7;
    expect(vk.delta.zeilen, "un huitième chantier en 2026").toBe(1);
    expect(vk.neueZeile.key).toBe(DATENSATZ.woche3.k7.wochen[1].name);
    expect(vk.delta.erloes, "la facture du Restabbau").toBe(DATENSATZ.woche3.k7.rechnung.betrag);
    expect(vk.delta.lohn, "les Schichten du 10.12 et de B08 paient").toBeGreaterThan(0);
    expect(vk.delta.kosten, "et elles coûtent, avec les 80 € de Kfz").toBeGreaterThan(vk.delta.lohn);
    expect(vk.ohneSatz[MONATE[1]].map((x) => x.maId), "le seizième homme n'a pas de taux : la paie le dit").toEqual([DATENSATZ.woche3.k7.neuerMann.maId]);

    await weltBauen();

    // ------------------------------------------------------------
    //  15.10.2026 — LE RELIQUAT DU JOUR 1 DU LAUF 3 QUI N'A PAS DE RÜCKWEG.
    //
    //  Décision 3 du §12 du concept (ligne 396) : « Ce qui a un Rückweg est
    //  défait par lui à l'écran, et compte comme preuve de RÜCKWEG ; LE RESTE
    //  EST INSCRIT DANS L'ORACLE AVEC UNE NOTE ÉCRITE. Motif : ne rien effacer
    //  à la main, et ne rien laisser que l'oracle ignore. »
    //
    //  UNE NOTE EST UN JUGEMENT, PAS UN NOMBRE DÉRIVÉ, et c'est pourquoi elle
    //  ne s'écrit pas ici : elle vit dans sa source relue,
    //  `docs/AUTOPILOT/VT2609/LAUF-4/RELIQUAT-SANS-RUECKWEG.json`, et l'oracle
    //  la PORTE. Les deux moitiés du motif tiennent alors ensemble : l'oracle
    //  n'ignore plus ces quatre objets, et aucune ligne n'est posée à la main
    //  dans un fichier dont l'en-tête dit « DÉRIVÉ, jamais posé ».
    //
    //  POURQUOI PAS DANS `ORAKEL-2026-10-07.json`, que la coordination nommait :
    //  son propre en-tête dit « dérivé par les moteurs (jamais posé) ». Une
    //  note à la main y contredirait son contrat, et la dérivation suivante
    //  l'effacerait. Dit à la coordination plutôt que fait en silence.
    // ------------------------------------------------------------
    const reliquatPfad = fileURLToPath(new URL(
      "../../../../docs/AUTOPILOT/VT2609/LAUF-4/RELIQUAT-SANS-RUECKWEG.json", import.meta.url));
    const reliquat = JSON.parse(readFileSync(reliquatPfad, "utf8"));
    expect(reliquat.notes.length, "les quatre objets sans Rückweg de la décision 3").toBe(4);
    for (const note of reliquat.notes) {
      for (const champ of ["objet", "ou", "valeur_mesuree", "pourquoi_sans_rueckweg",
        "reste_en_place_sciemment", "ce_que_l_oracle_en_dit"]) {
        expect(note[champ], `${note.objet} : une note incomplète ne vaut rien (${champ})`).toBeTruthy();
      }
    }
    o.reliquatOhneRueckweg = reliquat;

    writeFileSync(ORAKEL_PFAD, JSON.stringify(o, null, 2) + "\n");
    console.log(`VT2609 · orakel.json écrit (${ORAKEL_PFAD})`);
  }, 600000);
});
