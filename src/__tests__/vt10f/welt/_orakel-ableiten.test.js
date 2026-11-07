// ============================================================
//  VT10F · LA DÉRIVATION DE L'ORACLE — `ORAKEL_ABLEITEN=ausgleich | orakel`
//
//  L'oracle (orakel.json) est DÉRIVÉ, jamais posé : chaque nombre y est LU
//  dans les moteurs de l'application après avoir bâti le monde (welt.js) et
//  rejoué le calendrier (kalender.js), par les MÊMES lecteurs que le banc
//  maître (messung.js). Ce fichier est l'outil qui l'écrit ; il ne tourne
//  QUE sur demande explicite — sans la variable, il se déclare « skipped ».
//
//  Deux modes :
//   · ORAKEL_ABLEITEN=ausgleich — les Ausgleich du calendrier sont joués à
//     0 minute, on mesure le Lohn FIXE de chaque Baustelle, on calcule
//     l'écart aux cibles du contrat (8 000 · 7 000 · 5 000 · 4 000) et on
//     RÉSOUT les minutes de chaque Ausgleich (deux inconnues par chantier,
//     centimes entiers par minute, durées entre 30 et 660 min, les plus
//     équilibrées possible). Il IMPRIME la solution : c'est à la main
//     qu'on la recopie dans datensatz.json — le sol reste lisible, et rien
//     ne s'y écrit sans qu'un humain l'ait lu.
//   · ORAKEL_ABLEITEN=orakel — le monde complet est rejoué avec ses
//     Ausgleich et orakel.json est ÉCRIT, section par section, avec les
//     mêmes clefs que lisent vt10f-welt.test.js et les sondes d'écran.
//     Le test échoue AVANT d'écrire si les moteurs ne rendent pas les
//     cibles : un oracle qui ne ferme pas au centime ne s'écrit pas.
//
//  Lancement :
//    ORAKEL_ABLEITEN=ausgleich npx vitest run src/__tests__/vt10f/welt/_orakel-ableiten.test.js
//    ORAKEL_ABLEITEN=orakel    npx vitest run src/__tests__/vt10f/welt/_orakel-ableiten.test.js
// ============================================================
import "../../_ln-abgleich-aus.js";   // LAUF 4 · t24 (B.stat) : la MÊME rechnung que le banc maître (vt10f-welt.test.js, 1er import) — sans elle la dérivation payait le VMA du LN-ABGLEICH (8 €/jour) et lisait 284 au lieu de 300
import process from "node:process";
import { describe, it, expect, vi, afterAll } from "vitest";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { FUNKTIONS_KATALOG, funktionsCode } from "../../../lib/funktionen.js";
import { nachweisReihe, kategorienAusDaten } from "../../../modules/lohn/nachweis.js";
import { ct } from "../../../modules/statistik/logic.js";
import { DATENSATZ, KALENDER, PHASEN, phaseBis, baustelleName } from "./welt.js";
import { kalenderEntfalten } from "./kalender.js";
import { mondeJusqua, mondeMitLohn, basis, zeile, KEYS, MONATE, E2 } from "./messung.js";

const MODUS = process.env.ORAKEL_ABLEITEN || "";
const ORAKEL_PFAD = fileURLToPath(new URL("./orakel.json", import.meta.url));
/** Le rapport de la résolution des Ausgleich — la trace de la dérivation,
 *  à côté du contrat (vitest n'affiche pas toujours la console). */
const BERICHT_PFAD = join(process.cwd(), "docs", "AUTOPILOT", "VT10F", "AUSGLEICH-ABLEITUNG.json");
/** La date RÉELLE du jour, prise avant que l'horloge ne soit pilotée. */
const HEUTE = new Date().toISOString().slice(0, 10);

/** Les cibles littérales du CONTRAT.md §2 — recopiées pour être COMPARÉES. */
const ZIEL = {
  _: "Les cibles du CONTRAT.md §2, recopiées ici POUR ÊTRE COMPARÉES — jamais pour être crues. Le banc les redemande aux moteurs.",
  lohnBaustelle: { B01: 8000, B02: 7000, B03: 5000, B04: 4000 },
  lohnTotal: 24000,
  kostenQuellen: { lohn: 24000, kraftstoff: 2000, material: 2000, unterkunft: 2400, fuhrpark: 1600, verwaltung: 2000, statistiker: 2000 },
  kostenTotal: 36000,
  erloes: { B01: 20000, B02: 15000, B03: 9000, B04: 8000 },
  erloesTotal: 52000,
  ergebnis: { B01: 10000, B02: 5000, B03: -1000, B04: 2000 },
  ergebnisTotal: 16000,
  marge: 30.77,
  nachweisDelta: 0,
};

const MIN_MINUTEN = 30;
const MAX_MINUTEN = 660;

/** Le taux effectif d'un homme sur une fonction : Grundlohn + Zusatz du code. */
function satzVon(maId, funktion) {
  const m = DATENSATZ.mitarbeiter.find((x) => x.id === maId);
  const code = funktionsCode(funktion);
  return E2(m.grundlohn + (+DATENSATZ.funktionsZusaetze[code] || 0));
}
/** Centimes par minute — ENTIERS, sinon l'oracle ne peut pas se fermer. */
function ctProMinute(satz) {
  const c = (satz * 100) / 60;
  if (Math.abs(c - Math.round(c)) > 1e-9) {
    throw new Error(`Satz ${satz} € → ${c} ct/min n'est pas entier (Grundlohn + Zusatz doit être multiple de 0,60 €)`);
  }
  return Math.round(c);
}
/** Résout Σ cᵢ·mᵢ = luecke (en centimes) avec MIN ≤ mᵢ ≤ MAX, en préférant
 *  les durées les plus proches les unes des autres. Une, deux inconnues —
 *  ou plus, par récursion. */
function loesen(luecke, cs) {
  if (cs.length === 1) {
    const m = luecke / cs[0];
    return Number.isInteger(m) && m >= MIN_MINUTEN && m <= MAX_MINUTEN ? [m] : null;
  }
  if (cs.length === 2) {
    let best = null;
    for (let a = MIN_MINUTEN; a <= MAX_MINUTEN; a++) {
      const rest = luecke - cs[0] * a;
      if (rest % cs[1] !== 0) continue;
      const b = rest / cs[1];
      if (b < MIN_MINUTEN || b > MAX_MINUTEN) continue;
      if (!best || Math.abs(a - b) < Math.abs(best[0] - best[1])) best = [a, b];
    }
    return best;
  }
  const part = Math.round(luecke / cs.length / cs[0]);
  for (let d = 0; d <= MAX_MINUTEN; d++) {
    for (const a of [part - d, part + d]) {
      if (a < MIN_MINUTEN || a > MAX_MINUTEN) continue;
      const rest = loesen(luecke - cs[0] * a, cs.slice(1));
      if (rest) return [a, ...rest];
    }
  }
  return null;
}

// ============================================================
//  MODE « ausgleich » — l'écart par Baustelle et les minutes qui le ferment
// ============================================================
describe.skipIf(MODUS !== "ausgleich")("dérivation · les minutes des Ausgleich", () => {
  afterAll(() => vi.useRealTimers());

  it("mesure le Lohn FIXE de chaque Baustelle (Ausgleich à 0 min) et résout les minutes", async () => {
    vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
    const eintraege = [];
    for (const [maId, spec] of Object.entries(KALENDER.mitarbeiter)) {
      for (const g of spec.ausgleich || []) { eintraege.push({ maId, g, alt: g.minuten }); g.minuten = 0; }
    }
    try {
      const W = await mondeJusqua(DATENSATZ.periode.bis);
      const bs = basis(W);
      const bericht = {};
      let alleGeloest = true;
      for (const key of KEYS) {
        const fest = (bs.get(baustelleName(key)) || {}).lohnCt || 0;
        const luecke = ct(ZIEL.lohnBaustelle[key]) - fest;
        const kand = eintraege.filter((e) => e.g.baustelle === key)
          .map((e) => ({ maId: e.maId, funktion: e.g.funktion, datum: e.g.datum, satz: satzVon(e.maId, e.g.funktion) }))
          .map((k) => ({ ...k, ctMin: ctProMinute(k.satz) }));
        const sol = luecke > 0 && kand.length ? loesen(luecke, kand.map((k) => k.ctMin)) : null;
        if (!sol) alleGeloest = false;
        bericht[key] = {
          fest: fest / 100, ziel: ZIEL.lohnBaustelle[key], luecke: luecke / 100,
          maxMoeglich: kand.reduce((s, k) => s + k.ctMin * MAX_MINUTEN, 0) / 100,
          ausgleich: kand.map((k, i) => ({ ...k, minuten: sol ? sol[i] : null })),
        };
      }
      const ausgabe = {
        erzeugt: HEUTE, periode: DATENSATZ.periode,
        grundloehne: Object.fromEntries(DATENSATZ.mitarbeiter.map((m) => [m.id, m.grundlohn])),
        baustellen: bericht,
      };
      mkdirSync(join(process.cwd(), "docs", "AUTOPILOT", "VT10F"), { recursive: true });
      writeFileSync(BERICHT_PFAD, JSON.stringify(ausgabe, null, 2) + "\n");
      console.log("VT10F · AUSGLEICH\n" + JSON.stringify(bericht, null, 1));
      expect(alleGeloest, "chaque Baustelle doit pouvoir se refermer — sinon ajuster un Grundlohn ou une Schicht (voir le rapport ci-dessus)").toBe(true);
    } finally {
      for (const e of eintraege) e.g.minuten = e.alt;
    }
  }, 180000);
});

// ============================================================
//  MODE « orakel » — chaque nombre relu dans les moteurs, puis écrit
// ============================================================
describe.skipIf(MODUS !== "orakel")("dérivation · orakel.json", () => {
  afterAll(() => vi.useRealTimers());

  it("relit chaque nombre dans les moteurs, vérifie les cibles du contrat, puis écrit orakel.json", async () => {
    vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
    const W = await mondeMitLohn(DATENSATZ.periode.bis);
    const bs = basis(W);
    const o = {};
    o._ = "VT10F · L'ORACLE — DÉRIVÉ, jamais posé. Chaque nombre de ce fichier a été LU dans les moteurs de l'application après avoir bâti le monde (welt.js) et rejoué le calendrier des 14 jours (kalender.js), par _orakel-ableiten.test.js (mode « orakel ») et les lecteurs partagés de messung.js ; les heures des Schichten et les Lohnsätze du DATENSATZ ont été ajustés jusqu'à ce que les MOTEURS rendent les cibles du CONTRAT.md §2. Rien ici n'est un attendu écrit à la main : les cibles du contrat, elles, sont dans `ziel`, et `ziel` et `statistik` disent le même euro — c'est cela, la dérivation réussie.";
    o.erzeugt = HEUTE;
    o.lauf = "VT10F";
    o.periode = { von: DATENSATZ.periode.von, bis: DATENSATZ.periode.bis, monate: [...MONATE], tage: DATENSATZ.periode.tage };
    o._periode = `Sauf mention contraire, tout total « cumul » couvre les ${DATENSATZ.periode.tage} jours (${DATENSATZ.periode.von} → ${DATENSATZ.periode.bis}), donc SEPTEMBRE + OCTOBRE 2026. Les valeurs par mois sont données à côté : la fenêtre coupe les deux mois, et c'est voulu (Monatsabschluss, AZK Vormonat → NEU).`;
    o.ziel = ZIEL;

    // ① Lohn par Baustelle — `baustellenBasis`.
    o.lohnBaustelle = {};
    for (const key of KEYS) o.lohnBaustelle[key] = E2(bs.get(baustelleName(key)).lohnCt / 100);
    o.lohnTotal = E2(KEYS.reduce((s, k) => s + o.lohnBaustelle[k], 0));
    o._lohnBaustelle = "Le LOHN DE CHANTIER agrégé par `statistik/logic.js#baustellenBasis` — Grundlohn + Zuschläge des seules SCHICHTEN (Lohnarten 1000 · 8100 · 8101 · 8102), une ligne par (mois, Lohnart), l'arrondi une seule fois par ligne (décision 4). Il ne contient NI les absences payées NI le Büro : décision 29, « Baustelle (leer = allgemeine Kosten) ».";

    // ② La même masse, par homme.
    const jeMann = {};
    for (const monat of MONATE) {
      for (const A of W.monat[monat].rows) jeMann[A.maId] = E2((jeMann[A.maId] || 0) + A.grund + A.zuschlagSum);
    }
    o.lohnEinsatzJeMitarbeiter = { _: "Le MÊME argent, tranché par homme au lieu de par chantier. Les deux lectures tombent sur le total du contrat sans un centime d'écart." };
    for (const m of DATENSATZ.mitarbeiter) o.lohnEinsatzJeMitarbeiter[m.id] = E2(jeMann[m.id] || 0);
    o.lohnEinsatzJeMitarbeiter.summe = E2(DATENSATZ.mitarbeiter.reduce((s, m) => s + (jeMann[m.id] || 0), 0));

    // ③ La matrice de transport homme × chantier.
    const parMann = {};
    for (const e of W.geld.all) {
      const teile = W.geld.lohnTeileBy[e.id];
      if (!teile) continue;
      const id = (W.sd.mitarbeiter.find((m) => m.name === e.name) || {}).id;
      const k = `${id}|${e.baustelle}`;
      parMann[k] = (parMann[k] || 0) + teile.grund + (teile.zu || []).reduce((s, z) => s + (+z.eur || 0), 0);
    }
    o.transport = { _: "Qui a gagné quoi, où. C'est la matrice qui réconcilie la lecture par homme et la lecture par chantier ; le calendrier a été construit pour la réaliser." };
    for (const m of DATENSATZ.mitarbeiter) {
      o.transport[m.id] = {};
      for (const key of KEYS) {
        const v = parMann[`${m.id}|${baustelleName(key)}`];
        if (v) o.transport[m.id][key] = E2(v);
      }
    }

    // ④ Brutto, absences payées, Zuschläge, Abzüge, Auszahlung — le Lohn-Monat.
    o.bruttoJeMitarbeiter = { _: "Le BRUTTO de la surface CHANTIER (`berechneLohnMonat`) : Schichten + absences PAYÉES au Grundlohn nu. Le Büro a sa propre paie (décision 29) et n'y entre pas." };
    o.absenzenBezahlt = { _: "La part du Brutto qui n'a AUCUN chantier : Krank / Urlaub / UP au Grundlohn nu (`katBetrag`). C'est exactement l'écart entre `bruttoJeMitarbeiter` et `lohnEinsatzJeMitarbeiter`." };
    o.zuschlaege = { _: "Les lignes de Lohnart de majoration, telles que la paie les arrondit (n°230). Le pourcentage n'est écrit NULLE PART dans un banc : il se lit dans `sd.zuschlaege.regeln`. Quatre faits nommés du calendrier — le dimanche 27.09 (T01 · 150 SA, T04 · 350 HBÜP), la nuit du 01.10 (T02 · 250 BE, 22:00-06:00), le dimanche 04.10 (T02 · 275 MO LF) et le Feiertag du 03.10 (T05 · 375 HIB) — les mêmes dates que sur 21 jours." };
    o.auszahlung = { _: "Brutto − Abzüge, régime d'arrondi « none » : la ligne se referme sans Lohnart 2001." };
    let summeKumuliert = 0; let summeAbsenzen = 0; let summeZuschlaege = 0;
    for (const m of DATENSATZ.mitarbeiter) {
      o.bruttoJeMitarbeiter[m.id] = {}; o.absenzenBezahlt[m.id] = {}; o.auszahlung[m.id] = {};
      let kum = 0;
      for (const monat of MONATE) {
        const A = W.monat[monat].rows.find((x) => x.maId === m.id);
        if (!A) throw new Error(`${m.name} ${monat} : aucune ligne de paie`);
        o.bruttoJeMitarbeiter[m.id][monat] = E2(A.brutto);
        o.absenzenBezahlt[m.id][monat] = E2(A.katBetrag);
        o.auszahlung[m.id][monat] = E2(A.auszahlung);
        kum = E2(kum + A.brutto);
        summeAbsenzen = E2(summeAbsenzen + A.katBetrag);
        const je = {};
        for (const [k, v] of Object.entries(A.zuschlaege || {})) je[v.name || k] = E2(v.eur);
        if (Object.keys(je).length) {
          if (!o.zuschlaege[monat]) o.zuschlaege[monat] = {};
          o.zuschlaege[monat][m.id] = je;
        }
        summeZuschlaege = E2(summeZuschlaege + A.zuschlagSum);
      }
      o.bruttoJeMitarbeiter[m.id].kumuliert = kum;
      summeKumuliert = E2(summeKumuliert + kum);
    }
    o.bruttoJeMitarbeiter.summeKumuliert = summeKumuliert;
    o.absenzenBezahlt.summe = summeAbsenzen;
    o.zuschlaege.summe = summeZuschlaege;

    o.abzuege = { _: "DEUX portes différentes, donc deux motifs distincts sur la même Lohnart 2000 (décision S52). Le Vorschuss de T01, demandé le 24.09, tombe sur la paie d'OCTOBRE : n°115, « accordé après le 15, au 15 du mois suivant ». La différence de Tankbeleg de T02 (100,00 € libérés, 75,00 € dépensés) est reprise sur septembre." };
    let summeAbzuege = 0;
    for (const m of DATENSATZ.mitarbeiter) {
      for (const abz of m.abzuege || []) {
        o.abzuege[m.id] = { ...(o.abzuege[m.id] || {}), [abz.art]: E2(abz.betrag), monat: abz.monat };
        summeAbzuege = E2(summeAbzuege + abz.betrag);
        // …et la paie coupe bien ce montant, dans ce mois, pour cet homme.
        const A = W.monat[abz.monat].rows.find((x) => x.maId === m.id);
        expect(E2(A.brutto - A.auszahlung), `${m.id} ${abz.monat} · coupe`).toBe(E2(abz.betrag));
      }
    }
    o.abzuege.summe = summeAbzuege;

    // ⑤ Nachweis ↔ Lohn.
    o.nachweis = { _: "Ce que le Stundenzettel IMPRIME (`lohnkosten.stdUndZulagen`) contre le Brutto du Lohn-Monat, document par document. DOUZE documents (6 hommes × 2 mois), DOUZE deltas à 0,00 € : c'est la mesure du contrat « Nachweis ↔ Lohn delta 0,00 »." };
    let delta = 0; let dokumente = 0;
    o.nachweis.stdUndZulagen = {};
    for (const m of DATENSATZ.mitarbeiter) {
      const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
      o.nachweis.stdUndZulagen[m.id] = {};
      const reihe = nachweisReihe({
        name: ma.name, sd: W.sd, einsaetze: W.einsaetze, maId: m.id,
        monate: MONATE, ist: W.ist, merk: W.merk,
        kategorienVon: (monat) => kategorienAusDaten({ monat, ma, antraege: W.antraege,
          schulungen: W.schulungen, buero: W.buero, einsaetze: W.einsaetze,
          feiertage: W.sd.zuschlaege.feiertage }),
      });
      for (const n of reihe.filter((x) => x.bereich === "baustelle")) {
        const A = W.monat[n.kopf.monat].rows.find((x) => x.maId === m.id);
        o.nachweis.stdUndZulagen[m.id][n.kopf.monat] = E2(n.lohnkosten.stdUndZulagen);
        delta = Math.max(delta, Math.abs(E2(n.lohnkosten.stdUndZulagen - A.brutto)));
        dokumente++;
      }
    }
    o.nachweis.delta = E2(delta);
    o.nachweis = { _: o.nachweis._, delta: o.nachweis.delta, stdUndZulagen: o.nachweis.stdUndZulagen };

    // ⑥ Les sept sources de Kosten.
    const jeKat = {};
    for (const kp of W.kostenPositionen) jeKat[kp.kategorie] = E2((jeKat[kp.kategorie] || 0) + (+kp.betrag || 0));
    // t24 (F1-4, fuhrpark-f1) : la panne / l'Unfall / la Wartung sont « frei · Kfz-Reparatur », le TÜV reste « steuern » :
    // la source Fuhrpark se lit donc par son DOMAINE (erstelltRolle « fuhrpark »), plus par une seule catégorie.
    const fuhrparkEur = W.kostenPositionen.filter((kp) => kp.erstelltRolle === "fuhrpark").reduce((s, kp) => E2(s + (+kp.betrag || 0)), 0);
    o.kosten = {
      _: "36 000,00 € par SEPT sources, chacune entrée par la porte de SON domaine. Aucun euro ne part en Pauschal-Umlage : `rentabilitaet.pauschal.gesamt` vaut 0,00 €.",
      lohn: E2(W.rent.summe.lohn),
      kraftstoff: E2(jeKat.kraftstoff || 0), material: E2(jeKat.material || 0),
      unterkunft: E2(jeKat.unterkunft || 0), fuhrpark: fuhrparkEur,
      verwaltung: E2(jeKat.psa_kleidung || 0), statistiker: E2(jeKat.fremdleistung || 0),
      summe: E2(W.rent.summe.kosten),
      jeKategorie: jeKat,
      _jeKategorie: "La CATÉGORIE que porte chaque position dans le moteur : « steuern » (TÜV) et « frei » (Kfz-Reparatur, F1-4) sont les familles des événements du parc (`kostenAusEreignissen`), « psa_kleidung » celle de la Verwaltung, « fremdleistung » celle des Eigene Kosten du Statistiker.",
    };

    // ⑦ La Rentabilität par Baustelle.
    o.statistik = { _: "La Rentabilität telle que `rentabilitaetJeBaustelle` la rend, période « jahr », ancre 15.10.2026. Colonnes : `sonstige` = tout ce qui n'est ni Lohn, ni Kraftstoff, ni Material (donc Unterkunft + Fuhrpark + Verwaltung + Statistiker) ; `unterkunft` et `kfz` en sont deux sous-totaux nommés (poste S59 / BEFUND LNS-007)." };
    for (const key of KEYS) {
      const z = zeile(W, key);
      o.statistik[key] = {
        erloes: E2(z.erloes), kosten: E2(z.kosten), lohn: E2(z.lohn), kraftstoff: E2(z.kraftstoff),
        material: E2(z.material), sonstige: E2(z.sonstige), unterkunft: E2(z.unterkunft), kfz: E2(z.kfz),
        gewinn: E2(z.gewinn), marge: z.marge, defizit: !!z.defizit,
      };
    }
    const s = W.rent.summe;
    o.statistik.summe = {
      lohn: E2(s.lohn), kraftstoff: E2(s.kraftstoff), material: E2(s.material), sonstige: E2(s.sonstige),
      unterkunft: E2(s.unterkunft), kfz: E2(s.kfz), sonstigeRest: E2(s.sonstigeRest),
      pauschalUmlage: E2(W.rent.pauschal.gesamt), kosten: E2(s.kosten), erloes: E2(s.erloes),
      gewinn: E2(s.gewinn), marge: s.marge, margeGenau: E2((s.gewinn / s.erloes) * 100),
      defizitaer: s.defizitaer, erloesFehlt: s.erloesFehlt,
    };

    // ⑧ B04 avant sa Rechnung (fin de P3).
    const W3 = await mondeJusqua(phaseBis("P3"));
    const z3 = W3.rent.zeilen.find((x) => x.baustelle === baustelleName("B04"));
    o.b04VorRechnung = {
      _: `Le même chantier, DEUX INSTANTS. \`kalenderSpielen(phaseBis("P3"))\` arrête le monde au ${phaseBis("P3")} : B04 a des Kosten mais aucune Rechnung — \`erloesFehlt\` est VRAI et \`defizit\` est FAUX (S-116/S-120 : une Baustelle sans Erlös enregistré n'est pas condamnée à tort). La Rechnung tombe le ${DATENSATZ.baustellen.find((b) => b.key === "B04").rechnung.gestelltAm} (phase P5) et rend son Ergebnis.`,
      bis: phaseBis("P3"),
      erloes: E2(z3.erloes), erloesFehlt: !!z3.erloesFehlt, defizit: !!z3.defizit,
      lohn: E2(z3.lohn), kosten: E2(z3.kosten),
    };

    // ⑨ La forme du sol.
    const ent = kalenderEntfalten();
    const je = (typ) => ent.abwesenheiten.filter((a) => a.typ === typ).length;
    o.welt = {
      _: "Ce que le monde porte, en nombres — la forme du sol, pas son argent.",
      mitarbeiter: DATENSATZ.mitarbeiter.length, baustellen: DATENSATZ.baustellen.length,
      fahrzeuge: DATENSATZ.fahrzeuge.length, unterkuenfte: DATENSATZ.unterkuenfte.length,
      profile: DATENSATZ.profile.length, funktionsCodes: FUNKTIONS_KATALOG.length,
      schichten: ent.schichten.length, bueroTage: W.buero.length,
      abwesenheiten: { krank: je("krank"), urlaub: je("urlaub"), up: je("up") },
      phasen: PHASEN.length, tage: DATENSATZ.periode.tage,
    };

    console.log(`VT10F · dérivé — Lohn ${JSON.stringify(o.lohnBaustelle)} = ${o.lohnTotal} · Kosten ${o.kosten.summe} · Erlös ${o.statistik.summe.erloes} · Gewinn ${o.statistik.summe.gewinn} (${o.statistik.summe.margeGenau} %) · Nachweis delta ${o.nachweis.delta} sur ${dokumente} documents · Schichten ${o.welt.schichten} · Zuschläge ${o.zuschlaege.summe} · absences ${o.absenzenBezahlt.summe}`);

    // ⑩ Les cibles du contrat — AVANT d'écrire quoi que ce soit.
    for (const key of KEYS) {
      expect(o.lohnBaustelle[key], `${key} · Lohn`).toBe(ZIEL.lohnBaustelle[key]);
      expect(o.statistik[key].erloes, `${key} · Erlös`).toBe(ZIEL.erloes[key]);
      expect(o.statistik[key].gewinn, `${key} · Ergebnis`).toBe(ZIEL.ergebnis[key]);
    }
    expect(o.lohnTotal).toBe(ZIEL.lohnTotal);
    expect(o.lohnEinsatzJeMitarbeiter.summe).toBe(ZIEL.lohnTotal);
    expect(o.kosten.summe).toBe(ZIEL.kostenTotal);
    for (const [quelle, betrag] of Object.entries(ZIEL.kostenQuellen)) expect(o.kosten[quelle], `Kosten · ${quelle}`).toBe(betrag);
    expect(o.statistik.summe.erloes).toBe(ZIEL.erloesTotal);
    expect(o.statistik.summe.gewinn).toBe(ZIEL.ergebnisTotal);
    expect(o.statistik.summe.margeGenau).toBe(ZIEL.marge);
    expect(o.statistik.summe.pauschalUmlage, "rien en Pauschal-Umlage").toBe(0);
    expect(o.nachweis.delta).toBe(ZIEL.nachweisDelta);
    expect(dokumente, "six hommes × deux mois").toBe(12);
    expect(E2(o.bruttoJeMitarbeiter.summeKumuliert - o.absenzenBezahlt.summe), "Brutto − absences = Lohn de chantier").toBe(ZIEL.lohnTotal);
    expect(o.b04VorRechnung.erloesFehlt).toBe(true);
    expect(o.b04VorRechnung.defizit).toBe(false);

    writeFileSync(ORAKEL_PFAD, JSON.stringify(o, null, 2) + "\n");
    console.log(`VT10F · orakel.json écrit (${ORAKEL_PFAD})`);
  }, 300000);
});

// ============================================================
//  16.10.2026 · BUGS-947 · R1-3 — UN BANC GARDE PAR UNE VARIABLE D'ENVIRONNEMENT
//  DOIT DIRE QU'IL A ETE SAUTE, ET DIRE COMMENT ON LE JOUE.
//
//  `describe.skipIf(...)` saute proprement, et vitest compte les clauses
//  sautees — mais un lecteur du resume d'une suite de 680 fichiers lit
//  « vert » et ne voit nulle part que CE banc-la n'a rien mesure. La clause
//  ci-dessous tourne TOUJOURS : elle nomme la variable, elle nomme la
//  commande, et elle verifie que l'etat du depot est coherent avec le mode
//  dans lequel on se trouve. Un saut cesse d'etre un silence.
//
//  POURQUOI CES BANCS SONT GARDES, et c'est legitime : ils ECRIVENT dans
//  l'arbre qu'ils mesurent. Ils ne doivent donc jamais partir avec la suite.
// ============================================================
describe("dérivation · ce que ce fichier n'a PAS mesuré, et comment on le lui demande", () => {
  it("les deux dérivations sont gardées par ORAKEL_ABLEITEN, et le banc dit laquelle a tourné", () => {
    expect(["", "ausgleich", "orakel"],
      `ORAKEL_ABLEITEN="${MODUS}" n'est pas un mode connu de ce fichier`).toContain(MODUS);
    if (!MODUS) {
      // Les deux derivations ECRIVENT (orakel.json, AUSGLEICH-ABLEITUNG.json) :
      // elles ne partent jamais avec la suite. Ce qui doit etre vrai alors,
      // c'est que le contrat derive par une course PRECEDENTE est bien la —
      // les autres bancs de VT10F le lisent.
      //   ORAKEL_ABLEITEN=ausgleich npx vitest run src/__tests__/vt10f/welt/_orakel-ableiten.test.js
      //   ORAKEL_ABLEITEN=orakel    npx vitest run src/__tests__/vt10f/welt/_orakel-ableiten.test.js
      expect(existsSync(ORAKEL_PFAD),
        "aucune derivation n'a tourne ET le contrat orakel.json manque : plus rien ne tient").toBe(true);
      return;
    }
    if (MODUS === "orakel")
      expect(existsSync(ORAKEL_PFAD), "le mode orakel a tourne sans ecrire son contrat").toBe(true);
  });
});
