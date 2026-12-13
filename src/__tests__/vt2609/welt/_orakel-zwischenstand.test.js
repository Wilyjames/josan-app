import "../../_ln-abgleich-aus.js";   // 04.11.2026 · LN-ABGLEICH : l oracle intermédiaire reste sur la rechnung calibrée (comme vt-lns, vt10f…) — voir _ln-abgleich-aus.js
// ============================================================
//  VT2609 · L'ORACLE INTERMÉDIAIRE — l'état du monde à une DATE, pas
//  seulement au dernier jour.
//
//  La campagne se juge à quatre jalons (KAMPAGNE.md §1.4) : fin de l'acte 1
//  (28.09), fin de l'acte 2 (03.10), fin de l'acte 3 (07.10) et après le
//  cleanup. `orakel.json` ne décrit que le dernier jour ; au 28.09 le monde
//  n'a pas encore ses Rechnungen de l'acte 3 ni ses Kfz-Kosten d'octobre, et
//  comparer l'écran aux nombres finaux ferait un faux rouge.
//
//  Cette dérivation rejoue donc le monde JUSQU'À une date et écrit
//  `docs/AUTOPILOT/VT2609/ORAKEL-<date>.json` : les mêmes lecteurs que
//  l'oracle final (messung.js), donc les mêmes moteurs, jamais un recalcul
//  à la main. Elle n'affirme aucune cible du cahier (le monde est
//  incomplet à mi-parcours) : elle PHOTOGRAPHIE ce que les moteurs rendent.
//
//    VT2609_BIS=2026-11-30 npx vitest run src/__tests__/vt2609/welt/_orakel-zwischenstand.test.js
//    VT2609_BIS=alle       npx vitest run src/__tests__/vt2609/welt/_orakel-zwischenstand.test.js
// ============================================================
import process from "node:process";
import { describe, it, expect } from "vitest";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { DATENSATZ, phaseBis, baustelleName } from "./welt.js";
import { mondeMitLohn, basis, KEYS, MONATE, E2 } from "./messung.js";

const ZIEL = join(process.cwd(), "docs", "AUTOPILOT", "VT2609");
// 11.10.2026 · LAUF 4 : les quatre jalons de l'écran (concept LAUF 4, §7 point 3) — 30.11, 05.12,
// 09.12 (fin des sept chantiers) et 16.12 (fin du test). Leur version de référence vit désormais
// dans orakel.json#jalons, dérivée par messung.js#jalonMessen ; ce banc garde son format pour les
// sondes d'écran qui lisent docs/AUTOPILOT/VT2609/ORAKEL-<date>.json.
const JALONS = [phaseBis("A1"), phaseBis("A2"), DATENSATZ.baustellenEnde, DATENSATZ.periode.bis];
const DEMANDE = (process.env.VT2609_BIS || "").trim();
const DATEN = DEMANDE === "alle" ? JALONS : DEMANDE ? [DEMANDE] : [phaseBis("A1")];

// rouge-t3 (13.12) : « erzeugt » ne dépend plus du fuseau de la machine. L'horloge du monde est figée au jour
// LOCAL ; écrit tel quel, le même jour donnait …T23:00Z sous Berlin et …T00:00Z sous UTC, et un banc en UTC
// réécrivait le fichier suivi docs/AUTOPILOT/VT2609/ORAKEL-<date>.json. Désormais : minuit de Berlin de ce jour.
function erzeugtBerlin() {
  const j = new Date();
  const tag = Date.UTC(j.getFullYear(), j.getMonth(), j.getDate());
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23" }).format(new Date(tag)));
  return new Date(tag - h * 3600000).toISOString();
}

async function zwischenstand(bis) {
  const W = await mondeMitLohn(bis);
  const o = { _: `L'état du monde AU ${bis}, dérivé par les moteurs (jamais posé). Le monde est incomplet à cette date : ces nombres ne sont pas ceux du cahier, ils sont ce que les moteurs rendent ce jour-là.`,
    erzeugt: erzeugtBerlin(), runId: DATENSATZ.runId, bis, monate: MONATE };

  // Le Lohn par Baustelle, à cette date (basis() rend une Map par nom de chantier,
  // en centimes : les mêmes lecteurs que l'oracle final).
  const bs = basis(W);
  o.lohnBaustelle = {}; let lohnTotal = 0;
  for (const key of KEYS) {
    const e = bs.get(baustelleName(key));
    const v = e ? E2(e.lohnCt / 100) : 0;
    o.lohnBaustelle[key] = v; lohnTotal = E2(lohnTotal + v);
  }
  o.lohnTotal = lohnTotal;

  // Le Brutto, les majorations, les absences payées et le net de chaque homme,
  // mois par mois : ce que l'écran Lohn-Monat rend à cette date.
  o.bruttoJeMitarbeiter = {}; o.absenzenBezahlt = {}; o.zuschlaege = {}; o.auszahlung = {};
  for (const m of DATENSATZ.mitarbeiter) {
    o.bruttoJeMitarbeiter[m.id] = {}; o.absenzenBezahlt[m.id] = {}; o.auszahlung[m.id] = {};
    for (const monat of MONATE) {
      const A = (W.monat[monat] && W.monat[monat].rows || []).find((x) => x.maId === m.id);
      if (!A) continue;
      o.bruttoJeMitarbeiter[m.id][monat] = E2(A.brutto);
      o.absenzenBezahlt[m.id][monat] = E2(A.katBetrag);
      o.auszahlung[m.id][monat] = E2(A.auszahlung);
      const je = {};
      for (const [k, v] of Object.entries(A.zuschlaege || {})) je[v.name || k] = E2(v.eur);
      if (Object.keys(je).length) { (o.zuschlaege[monat] ||= {})[m.id] = je; }
    }
  }

  // Les coûts et la rentabilité par Baustelle, à cette date.
  o.statistik = {};
  for (const key of KEYS) {
    const z = W.rent.zeilen.find((x) => x.baustelle === baustelleName(key));
    if (!z) continue;
    o.statistik[key] = { erloes: E2(z.erloes), kosten: E2(z.kosten), lohn: E2(z.lohn), kraftstoff: E2(z.kraftstoff),
      material: E2(z.material), sonstige: E2(z.sonstige), unterkunft: E2(z.unterkunft), kfz: E2(z.kfz),
      gewinn: E2(z.gewinn), marge: z.marge, defizit: !!z.defizit, erloesFehlt: !!z.erloesFehlt };
  }
  const s = W.rent.summe;
  o.statistik.summe = { lohn: E2(s.lohn), kraftstoff: E2(s.kraftstoff), material: E2(s.material), sonstige: E2(s.sonstige),
    unterkunft: E2(s.unterkunft), kfz: E2(s.kfz), kosten: E2(s.kosten), erloes: E2(s.erloes), gewinn: E2(s.gewinn), marge: s.marge };

  // La forme du monde à cette date : ce qui est POSÉ, comptable à l'écran.
  //  · `e.date` est un objet Date (dayDate), pas une chaîne : il se compare en ISO ;
  //  · une Rechnung porte `von`/`bis` (son Leistungszeitraum) et n'existe qu'à partir
  //    de la date de son acte : le sol la range par phase (`phase`), et son dépôt
  //    est le dernier jour de cette phase pour A1 et A2, le jour dit pour A3.
  const iso = (d) => (d instanceof Date ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) : String(d || ""));
  const jusqua = (d) => iso(d) !== "" && iso(d) <= bis;
  o.welt = {
    schichten: W.einsaetze.filter((e) => jusqua(e.date)).length,
    bueroTage: (W.buero || []).filter((x) => jusqua(x.datum)).length,
    kraftstoffAnfragen: DATENSATZ.kosten.filter((k) => k.quelle === "kraftstoff" && !k.entwurf && jusqua(k.datum)).length,
    kraftstoffFreigegeben: E2(DATENSATZ.kosten.filter((k) => k.quelle === "kraftstoff" && !k.entwurf && !k.refus && jusqua(k.datum)).reduce((x, k) => x + (+k.betrag || 0), 0)),
    kraftstoffBelege: E2(DATENSATZ.kosten.filter((k) => k.quelle === "kraftstoff" && !k.entwurf && !k.refus && jusqua(k.datum)).reduce((x, k) => x + (+k.beleg || 0), 0)),
    materialAusgaben: (DATENSATZ.material.ausgaben || []).filter((a) => jusqua(a.datum)).length,
    kfzKosten: (DATENSATZ.kfzKosten || []).filter((k) => jusqua(k.datum)).length,
    // Une Rechnung compte quand son Leistungszeitraum est CLOS à cette date.
    rechnungen: (DATENSATZ.rechnungen || []).filter((r) => jusqua(r.bis)).length,
    rechnungenSumme: E2((DATENSATZ.rechnungen || []).filter((r) => jusqua(r.bis)).reduce((s, r) => s + (+r.betrag || 0), 0)),
  };
  return o;
}

describe("VT2609 · l'oracle intermédiaire", () => {
  for (const bis of DATEN) {
    it(`photographie le monde au ${bis}`, async () => {
      const o = await zwischenstand(bis);
      expect(o.lohnTotal).toBeGreaterThan(0);
      expect(Object.keys(o.statistik).length).toBeGreaterThan(1);
      mkdirSync(ZIEL, { recursive: true });
      const datei = join(ZIEL, `ORAKEL-${bis}.json`);
      writeFileSync(datei, JSON.stringify(o, null, 1) + "\n");
      console.log(`VT2609 · oracle au ${bis} : Lohn ${o.lohnTotal} €, Kosten ${o.statistik.summe.kosten} €, Erlös ${o.statistik.summe.erloes} €, ${o.welt.schichten} Schichten → ${datei}`);
    }, 600000);
  }
});
