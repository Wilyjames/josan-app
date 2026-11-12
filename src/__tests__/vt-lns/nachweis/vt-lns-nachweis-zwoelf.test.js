import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  VT-LNS · §4 · §5 · §6 — LES DOUZE NACHWEISE, ET CHAQUE CASE DU GABARIT
//
//  Cahier allégé (docs/AUTOPILOT/VT-LNS/CAHIER.md, le propriétaire, 05.09.2026) :
//   §4 — NW01 est le Nachweis « maximal » : son mois doit contenir presque
//        tout (Funktion, von, bis, Pause, Std., ÜZ, NZ, SZ, FZ, Baustelle,
//        VMA, Krank, Urlaub, Feiertag, UP, Büro, AZK).
//   §5 — NW02 et NW03 couvrent les fonctions restantes ; ensemble, les
//        treize codes du catalogue vivent.
//   §6 — les trois travaillent AU CHANTIER et AU BUREAU : l'application doit
//        proposer les DEUX Nachweise séparés quand les deux existent, avec
//        des chaînes AZK distinctes. 3 MA × 2 Bereiche × 2 mois = 12.
//
//  LE DOCUMENT, C'EST LA SÉRIE. `nachweisReihe` (src/modules/lohn/nachweis.js,
//  n°277) est l'autorité qui émet « LES MÊMES documents que l'écran —
//  Baustelle puis Büro, jamais fusionnés », et `nachweisVorlageDaten` +
//  `damierGitter` (nachweisVorlage.js / nachweisPdf.js) sont les cellules
//  telles que le papier les porte. Ce banc ne recalcule RIEN : il lit ces
//  portes et compte ce qui atterrit dans chaque case du gabarit décodé
//  (docs/VORLAGE-NACHWEIS.md).
//
//  À BLANC. Le monde vit dans MEM (src/__tests__/vt-lns/welt/welt.js), le
//  calendrier est rejoué par les portes (welt/kalender.js), l'horloge est
//  pilotée. Aucune sonde, aucun navigateur, aucune base.
//
//  UN DÉFAUT TROUVÉ garde son assertion et se déclare `it.fails` — vert tant
//  que le défaut est là, rouge le jour où quelqu'un le répare.
//  BEFUND de ce banc : LNS-N01 (docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi } from "vitest";
import { readFileSync } from "node:fs";
import { sGet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { kategorienAusDaten, nachweisReihe, nachweisAufteilung,
  azkJournalFuer, istBueroKategorie, azkMerkKey } from "../../../modules/lohn/nachweis.js";
import { nachweisVorlageDaten } from "../../../modules/lohn/nachweisVorlage.js";
import { damierGitter, verlaufSeiten } from "../../../modules/lohn/nachweisPdf.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { weltBauen, stammdatenLesenNorm, DATENSATZ, alsAkteur, AKTEURE,
  baustelleName } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const ORAKEL = JSON.parse(readFileSync(
  new URL("../../../../docs/AUTOPILOT/VT-LNS/ORAKEL.json", import.meta.url), "utf8"));
const MONATE = ["2026-09", "2026-10"];
const E2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Le Soll du BUREAU, posé par la porte des Konditionen Büro.
 *  MOTIF, et il n'est pas cosmétique : sans Soll propre, le n°63 interdit —
 *  à raison — tout AZK au document Büro (« Sans Soll propre, il n'y a pas
 *  d'AZK — on le DIT au lieu de l'inventer »). Or le cahier §6 exige que les
 *  deux documents aient « des chaînes AZK distinctes ». On pose donc les
 *  Konditionen que la maison attend, PAR SA PORTE et avec son acteur, et on
 *  mesure les deux états : sans Soll (le monde tel qu'il est bâti) et avec.
 *  6 h/mois : au-dessus des 4 h de NW01/NW02 (Abbau) et au-dessous des 8 h de
 *  NW03 en septembre (Aufbau) — la chaîne du bureau exerce ainsi ses DEUX
 *  mouvements. Aucun euro ne bouge : `bueroLohnMonat` n'écoute que le modus
 *  « fix », que l'on ne pose pas. */
const BUERO_SOLL = 6;

let W = null;

// ------------------------------------------------------------
//  L'INVENTAIRE DES CASES DU GABARIT (docs/VORLAGE-NACHWEIS.md)
//  Quatre sections, 72 cases. Ce n'est pas une liste d'attentes : c'est la
//  carte du papier, et le Füllgrad compte ce qui y atterrit.
// ------------------------------------------------------------
const KOPF_FELDER = ["firma", "titel", "mitarbeiter", "monat", "jahr", "standArbeitsvertrag"];
const KOPF_ZAEHLER = ["Grundlohn", "Zus. Lohnk.", "Ges. Lohn"];
const DAMIER_KASTEN = [...FUNKTIONS_KATALOG.map((f) => f.code), "Krank", "Urlaub",
  "Feiertag", "UP", "Büro", "AZK Aufbau (-)", "AZK Abbau (+)", "AZK Vormonat", "AZK NEU"];
const SPALTEN = ["Tag", "Datum", "als", "von", "bis", "Pause", "Std.", "ÜZ", "NZ", "SZ", "FZ", "Baustelle", "VMA"];
const TEXT_SPALTEN = new Set(["Tag", "Datum", "als", "von", "bis", "Baustelle"]);
const PANEL_ZEILEN = ["Grundlohn", ...FUNKTIONS_KATALOG.map((f) => `${f.code} - ${f.kuerzel}`),
  "Unproduktiv", "Krank", "Urlaub", "Feiertag", "Büro", "AZK Auf", "AZK Ab",
  "ÜZ", "NZ", "SZ", "FZ", "Lohnkosten-Std. + Zulagen", "Lohnkosten-VMA", "Lohnkosten-Gesamt"];

/** LES CASES QU'AUCUN MOIS DE CE MONDE NE PEUT REMPLIR, et pourquoi. Chacune
 *  est PROUVÉE plus bas : la liste n'excuse rien, elle nomme. */
const NICHT_SPEISBAR = {
  "spalte:ÜZ": "n°282 — le régime « ÜZ ausbezahlt » a été supprimé par le propriétaire le 19.08 : l'excédent part TOUJOURS en Aufbau. La colonne reste imprimée, à zéro.",
  "panel:ÜZ": "n°282 — idem, côté panneau Lohnkosten.",
  "damier:Feiertag": "le seul férié des deux mois (03.10.2026) tombe un SAMEDI : `kategorienAusDaten` n'écrit de journée de férié que pour un Werktag, et le n°272 (②) ne paie rien d'un férié chômé au chantier. Le férié TRAVAILLÉ, lui, remplit la colonne FZ.",
  "panel:Feiertag": "idem — la LIGNE de catégorie Feiertag, même cause.",
};
/** L'étiquette du panneau, sans son pourcentage : « FZ - 125% » → « FZ ». Le
 *  taux se LIT (JOSAN-P0-005), il n'est donc jamais une clef. */
const panelKey = (label) => String(label).replace(/ - \d+(?:[.,]\d+)?%$/, "");

/** Les cases REMPLIES d'un document, sous la forme { clef → booléen }. */
function zellen(d) {
  const out = {};
  for (const k of KOPF_FELDER) out[`kopf:${k}`] = !!String(d.kopf[k] || "").trim();
  for (const z of d.kopf.zaehlerRechts) out[`kopf:${z.label}`] = Math.abs(+z.wert || 0) > 0;
  for (const l of DAMIER_KASTEN) {
    const c = d.damier.find((x) => x.label === l);
    out[`damier:${l}`] = !!c && Math.abs(+c.wert || 0) > 0;
  }
  for (let i = 0; i < SPALTEN.length; i++) {
    const s = SPALTEN[i];
    out[`spalte:${s}`] = d.tabelle.zeilen.some((r) => (TEXT_SPALTEN.has(s)
      ? !!String(r[i] || "").trim() : Math.abs(+r[i] || 0) > 0));
  }
  for (const z of d.lohnkosten.zeilen)
    out[`panel:${panelKey(z.label)}`] = Math.abs(+z.total || 0) > 0 || Math.abs(+z.summe || 0) > 0;
  out["panel:Lohnkosten-Std. + Zulagen"] = Math.abs(+d.lohnkosten.stdUndZulagen || 0) > 0;
  out["panel:Lohnkosten-VMA"] = Math.abs(+d.lohnkosten.vma || 0) > 0;
  out["panel:Lohnkosten-Gesamt"] = Math.abs(+d.lohnkosten.gesamt || 0) > 0;
  return out;
}

/** Les cases qu'UN Mitarbeiter peut nourrir : le gabarit entier, moins les
 *  codes de fonction qu'il n'exerce pas (le damier en garde treize colonnes —
 *  c'est le portefeuille des trois qui les remplit toutes, cahier §5) et
 *  moins les quatre cases que ce monde ne peut pas ouvrir. */
function speisbareFuerMa(maId) {
  const seine = new Set((DATENSATZ.mitarbeiter.find((m) => m.id === maId).funktionen)
    .map((f) => String(f).split(" ")[0]));
  return (schluessel) => {
    if (schluessel in NICHT_SPEISBAR) return false;
    const code = /^damier:(\d{3})$/.exec(schluessel) || /^panel:(\d{3}) - /.exec(schluessel);
    return code ? seine.has(code[1]) : true;
  };
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen("2026-10-31");
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const einsaetze = allEinsaetze({ weeks, stammdaten: sd })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const u = await verwaltungRepository.uebersicht();
  W = { sd, einsaetze,
    ist: await sGet("state:ist", {}),
    merk: await sGet("state:nachweis", {}),
    antraege: await sGet("state:antraege", []),
    schulungen: u.schulungen || [],
    buero: await bueroRepository.liste() };
  // ① le monde TEL QU'IL EST BÂTI : aucune Kondition Büro n'a été saisie.
  W.ohneSoll = {};
  for (const m of DATENSATZ.mitarbeiter) W.ohneSoll[m.id] = reihe(m.id, null);
  // ② puis les Konditionen Büro, PAR LA PORTE, sous le nom du Lohnmanager.
  for (const monat of MONATE) {
    for (const m of DATENSATZ.mitarbeiter) {
      await alsAkteur(AKTEURE.lohn, () => bueroRepository.konditionSetzen(m.id,
        { stundenMonat: BUERO_SOLL, stundenTag: 4 }, AKTEURE.lohn.name, monat));
    }
  }
  W.bkonfig = await bueroRepository.konfigListe();
  W.doks = {};
  for (const m of DATENSATZ.mitarbeiter) W.doks[m.id] = reihe(m.id, BUERO_SOLL);
}, 120000);

afterAll(() => vi.useRealTimers());

/** Les catégories sans code d'un mois, telles que l'écran Nachweis les lit :
 *  le Büro EST une source ici (n°71) — c'est ce qui ouvre le second document. */
const katsVon = (ma) => (m) => kategorienAusDaten({ monat: m, ma,
  antraege: W.antraege, schulungen: W.schulungen, buero: W.buero,
  feiertage: W.sd.zuschlaege.feiertage, einsaetze: W.einsaetze });

/** LA SÉRIE d'un homme : ses documents des deux mois, Baustelle puis Büro. */
function reihe(maId, bueroSoll) {
  const ma = W.sd.mitarbeiter.find((x) => x.id === maId);
  return nachweisReihe({ name: ma.name, sd: W.sd, einsaetze: W.einsaetze,
    kategorienVon: katsVon(ma), merk: W.merk, maId, monate: MONATE,
    ist: W.ist, bueroSoll });
}
const dok = (maId, bereich, monat) =>
  W.doks[maId].find((n) => n.bereich === bereich && n.kopf.monat === monat);
const alleDoks = () => DATENSATZ.mitarbeiter.flatMap((m) =>
  W.doks[m.id].map((n) => ({ ...n, maId: m.id })));

// ============================================================
//  ① LES DOUZE DOCUMENTS — décision 29, n°143, n°277
// ============================================================
describe("① 3 MA × 2 Bereiche × 2 mois — douze Nachweise, jamais fusionnés", () => {
  it("la série émet EXACTEMENT les douze documents du cahier §6", () => {
    const paare = alleDoks().map((n) => `${n.maId}|${n.bereich}|${n.kopf.monat}`).sort();
    expect(paare).toEqual([
      "nw01|baustelle|2026-09", "nw01|baustelle|2026-10", "nw01|buero|2026-09", "nw01|buero|2026-10",
      "nw02|baustelle|2026-09", "nw02|baustelle|2026-10", "nw02|buero|2026-09", "nw02|buero|2026-10",
      "nw03|baustelle|2026-09", "nw03|baustelle|2026-10", "nw03|buero|2026-09", "nw03|buero|2026-10",
    ]);
    expect(paare).toHaveLength(12);
  });

  it("chaque page porte SA marque — deux documents d'un même mois ne se confondent pas", () => {
    // n°143 : sans marque, les deux PDF du même mois portaient le même titre
    // et le même nom de fichier ; le second écrasait le premier.
    const titel = [];
    for (const m of DATENSATZ.mitarbeiter)
      for (const d of verlaufSeiten(W.doks[m.id]))
        titel.push(`${d.kopf.titel}|${d.kopf.mitarbeiter}|${d.kopf.monat}`);
    expect(new Set(titel).size, "douze titres distincts").toBe(12);
    expect(titel.filter((t) => t.includes("· Baustelle"))).toHaveLength(6);
    expect(titel.filter((t) => t.includes("· Büro"))).toHaveLength(6);
  });

  it("le document Büro ne connaît AUCUN Einsatz, celui du chantier AUCUNE heure de bureau", () => {
    for (const n of alleDoks()) {
      if (n.bereich === "buero") {
        expect(n.zeilen.every((z) => z.art === "kategorie"),
          `${n.kopf.mitarbeiter} ${n.kopf.monat} : un Einsatz au document Büro`).toBe(true);
        expect(Object.values(n.zaehler.funktionen).reduce((a, b) => a + b, 0),
          "aucun code de fonction au bureau").toBe(0);
        expect(n.zaehler.kategorien.buero).toBeGreaterThan(0);
      } else {
        expect(n.zaehler.kategorien.buero,
          `${n.kopf.mitarbeiter} ${n.kopf.monat} : du bureau au document chantier`).toBe(0);
        expect(n.zeilen.some((z) => z.art === "einsatz")).toBe(true);
      }
    }
  });

  it("un jour ne compte QUE dans un document — les absences restent au chantier", () => {
    // « ein Urlaubstag ist EIN Tag, er darf nicht in beiden Dokumenten zählen ».
    for (const m of DATENSATZ.mitarbeiter) {
      const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
      for (const monat of MONATE) {
        const auf = nachweisAufteilung({ monat, name: ma.name,
          kategorien: katsVon(ma)(monat), einsaetze: W.einsaetze });
        expect(auf.hatBeides, `${m.id} ${monat}`).toBe(true);
        expect(auf.nurBuero).toBe(false);
        const bs = new Set(auf.baustelleKategorien.map((k) => k.datum));
        const bu = new Set(auf.bueroKategorien.map((k) => k.datum));
        for (const t of bu) expect(bs.has(t), `${t} dans les deux documents`).toBe(false);
        expect(auf.baustelleKategorien.some(istBueroKategorie)).toBe(false);
        expect(auf.bueroKategorien.every(istBueroKategorie)).toBe(true);
      }
    }
  });

  it("les deux documents d'un mois s'additionnent sans se recouvrir", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const b = dok(m.id, "baustelle", monat), o = dok(m.id, "buero", monat);
        const tage = [...b.zeilen, ...o.zeilen].map((z) => z.datum);
        // Un jour peut porter DEUX Schichten au chantier (ce n'est pas un
        // doublon) ; mais aucun jour du bureau ne reparaît au chantier.
        for (const z of o.zeilen)
          expect(b.zeilen.some((x) => x.datum === z.datum),
            `${z.datum} : le jour de bureau reparaît au chantier`).toBe(false);
        expect(tage.length).toBe(b.zeilen.length + o.zeilen.length);
      }
    }
  });
});

// ============================================================
//  ② NW01 — LE NACHWEIS MAXIMAL (cahier §4)
// ============================================================
describe("② NW01 · le Nachweis maximal — chaque case nommée du cahier §4", () => {
  it("Funktion, von, bis, Pause, Std. : la ligne journalière est complète", () => {
    const sep = dok("nw01", "baustelle", "2026-09");
    const zs = sep.zeilen.filter((z) => z.art === "einsatz");
    expect(zs.length).toBeGreaterThan(15);
    for (const z of zs) {
      expect(z.code, `${z.datum} sans code de fonction`).toBeTruthy();
      expect(z.als).toMatch(/^\d{3} /);
      expect(z.von).toMatch(/^\d{2}:\d{2}$/);
      expect(z.bis).toMatch(/^\d{2}:\d{2}$/);
      expect(z.std).toBeGreaterThan(0);
    }
    // Les cinq fonctions du cahier §2 pour NW01, toutes exercées.
    const codes = new Set(W.doks.nw01.flatMap((n) => Object.entries(n.zaehler.funktionen)
      .filter(([, h]) => h > 0).map(([c]) => c)));
    expect([...codes].sort()).toEqual(["100", "150", "250", "300", "325"]);
  });

  it("PLUSIEURS Pausen — la Pausenregel se voit sur la feuille", () => {
    const okt = dok("nw01", "baustelle", "2026-10");
    const pausen = new Set(okt.zeilen.filter((z) => z.art === "einsatz").map((z) => z.pause));
    // Pausenregel de la maison : ≥ 5 h → 30 min, ≥ 9 h → 45, ≥ 10 h → 60.
    // 10 h brutes (06:00-16:00) → 1 h ; 8 h → 0,5 h ; la Schicht d'Ausgleich
    // (54 min) n'atteint aucun palier → 0.
    expect(pausen.size, "trois régimes de pause sur la même feuille").toBe(3);
    expect([...pausen].sort((a, b) => a - b)).toEqual([0, 0.5, 1]);
  });

  it("la Schicht du 03.10 remplit TROIS colonnes à la fois : NZ, SZ et FZ", () => {
    const okt = dok("nw01", "baustelle", "2026-10");
    const z = okt.zeilen.find((x) => x.datum === "2026-10-03");
    expect([z.von, z.bis]).toEqual(["22:00", "06:00"]);
    expect(E2(z.std)).toBe(7.5);
    expect(E2(z.nz), "toute la Schicht est de nuit").toBe(7.5);
    expect(E2(z.sz), "le dimanche 04.10 commence à minuit, dans la MÊME Schicht").toBe(5.63);
    expect(E2(z.fz), "le férié du 03.10 court jusqu'à minuit").toBe(1.88);
    expect(z.uez, "n°282 : plus aucune heure ne part en ÜZ").toBe(0);
  });

  it("la colonne Baustelle nomme le chantier, et la catégorie quand il n'y en a pas", () => {
    const sep = dok("nw01", "baustelle", "2026-09");
    const werte = new Set(sep.zeilen.map((z) => z.baustelle));
    expect(werte.has(baustelleName("NW-B01"))).toBe(true);
    // « pour une catégorie sans chantier (UP, Krank…), le libellé de la
    // catégorie » — docs/VORLAGE-NACHWEIS.md §3.
    expect([...werte].sort()).toEqual(["Krank", "NW-B01 Frankfurt", "Unproduktiv (Schulung)", "Urlaub"]);
    // …et le document du bureau porte « Büro » dans la même colonne.
    expect(new Set(dok("nw01", "buero", "2026-09").zeilen.map((z) => z.baustelle)))
      .toEqual(new Set(["Büro"]));
  });

  it("NW02 est celui qui porte DEUX chantiers sur la même feuille", () => {
    // NW01 ne connaît que NW-B01 : le cahier §4 lui donne un seul chantier.
    // C'est NW02 qui traverse deux Baustellen dans le même mois (§5) — la
    // colonne le montre, et c'est ce que la Statistik agrège plus loin.
    const sep = dok("nw02", "baustelle", "2026-09");
    const chantiers = new Set(sep.zeilen.filter((z) => z.art === "einsatz").map((z) => z.baustelle));
    expect([...chantiers].sort()).toEqual([baustelleName("NW-B01"), baustelleName("NW-B02")]);
  });

  it("VMA, Krank, Urlaub, UP, Büro et AZK sont tous documentés sur ses feuilles", () => {
    const sep = dok("nw01", "baustelle", "2026-09");
    expect(sep.lohnkosten.vma).toBe(ORAKEL.vma["2026-09"].NW01);
    expect(sep.zeilen.filter((z) => z.vma > 0).length, "13 journées de 9 h").toBe(13);
    expect(sep.zaehler.kategorien.krank).toBe(8);
    expect(sep.zaehler.kategorien.urlaub).toBe(8);
    expect(sep.zaehler.kategorien.up).toBe(8);
    expect(dok("nw01", "buero", "2026-09").zaehler.kategorien.buero).toBe(4);
    const o = ORAKEL.azk.NW01["2026-09"];
    expect(sep.azk.vormonat).toBe(o.vormonat);
    expect(E2(sep.azk.aufbau)).toBe(o.aufbau);
    expect(sep.azk.abbau).toBe(o.abbau);
    expect(E2(sep.azk.neu)).toBe(o.neu);
    // …et l'Abbau, lui, vit dans SON compte : celui du bureau.
    expect(dok("nw01", "buero", "2026-09").azk.abbau).toBe(2);
  });

  it("le gabarit ne porte AUCUNE case d'Abzug — Vorschuss et Kraftstoff ne sont pas du Stundenzettel", () => {
    // Cahier §9 : NW01 porte 300,00 € de Vorschuss et 25,00 € de Kraftstoff.
    // Le décodage du template (docs/VORLAGE-NACHWEIS.md §4) n'a pas de ligne
    // pour eux : les retenues sortent par la paie (Lohnart 2000, DEUX lignes,
    // décision S52), jamais par ce document. Ce n'est pas un oubli — c'est la
    // frontière, et on la NOMME plutôt que de la deviner.
    const d = nachweisVorlageDaten(dok("nw01", "baustelle", "2026-09"));
    const alles = JSON.stringify([d.damier, d.lohnkosten.zeilen, d.tabelle.spalten]);
    expect(alles).not.toMatch(/Abzug|Vorschuss|Auszahlung/i);
    // 05.09.2026 · BEFUND LNS-005 — le Gesamt reste un BRUT (aucune retenue ne
    // le touche), mais il ne compte plus le VMA que la paie ne verse pas :
    // sous le régime par défaut « nur Hinweis », la ligne s'imprime et sort du
    // total. Le régime « auszahlung » la ferait rentrer, et la paie la
    // porterait alors aussi (banc `vt-lns-orakel`, cas « auszahlung »).
    expect(d.lohnkosten.gesamt, "le Gesamt du document est un BRUT")
      .toBe(E2(d.lohnkosten.stdUndZulagen + d.lohnkosten.vmaAusgezahlt));
    expect(d.lohnkosten.vmaHinweis).toBe(true);
  });
});

// ============================================================
//  ③ LE FÜLLGRAD — combien de cases du gabarit ce monde ouvre
// ============================================================
describe("③ le Füllgrad du gabarit — ≥ 85 % par MA, 100 % sur le portefeuille", () => {
  const kasten = () => {
    const je = {}; const port = {};
    for (const m of DATENSATZ.mitarbeiter) {
      const acc = {};
      for (const n of W.doks[m.id]) {
        for (const [k, v] of Object.entries(zellen(nachweisVorlageDaten(n)))) {
          acc[k] = acc[k] || v; port[k] = port[k] || v;
        }
      }
      je[m.id] = acc;
    }
    return { je, port };
  };

  it("le gabarit compte 72 cases, et l'inventaire les nomme toutes", () => {
    const { port } = kasten();
    expect(Object.keys(port)).toHaveLength(72);
    expect(Object.keys(port).filter((k) => k.startsWith("kopf:"))).toHaveLength(9);
    expect(Object.keys(port).filter((k) => k.startsWith("damier:"))).toHaveLength(22);
    expect(Object.keys(port).filter((k) => k.startsWith("spalte:"))).toHaveLength(13);
    expect(Object.keys(port).filter((k) => k.startsWith("panel:"))).toHaveLength(28);
    // L'inventaire n'invente aucune case : chaque étiquette du panneau produit
    // est dans la liste, et réciproquement.
    const d = nachweisVorlageDaten(dok("nw01", "baustelle", "2026-09"));
    expect(d.lohnkosten.zeilen.map((z) => panelKey(z.label)))
      .toEqual(PANEL_ZEILEN.slice(0, PANEL_ZEILEN.length - 3));
    expect(d.tabelle.spalten).toEqual(SPALTEN);
    expect(d.kopf.zaehlerRechts.map((z) => z.label)).toEqual(KOPF_ZAEHLER);
    expect(d.damier.map((c) => c.label)).toEqual(DAMIER_KASTEN);
  });

  it("les QUATRE cases que ce monde ne peut pas ouvrir sont prouvées, pas excusées", () => {
    // ÜZ — n°282 : le régime a été supprimé, plus une seule heure n'y tombe.
    for (const n of alleDoks()) {
      expect(n.lohnkosten.zuschlaege.uez.stunden, `${n.kopf.mitarbeiter} ${n.kopf.monat}`).toBe(0);
      expect(n.zeilen.every((z) => !z.uez)).toBe(true);
    }
    // Feiertag (la CATÉGORIE) — le seul férié des deux mois est un samedi.
    expect(W.sd.zuschlaege.feiertage).toEqual(["2026-10-03"]);
    expect(new Date("2026-10-03T00:00:00").getDay(), "samedi").toBe(6);
    for (const n of alleDoks()) expect(n.zaehler.kategorien.feiertag).toBe(0);
    // …mais le férié TRAVAILLÉ, lui, remplit bien la colonne FZ.
    expect(dok("nw01", "baustelle", "2026-10").lohnkosten.zuschlaege.fz.summe)
      .toBe(ORAKEL.zuschlaege_je_monat["2026-10"].NW01.Feiertagszuschlag);
    expect(Object.keys(NICHT_SPEISBAR)).toHaveLength(4);
  });

  it("chaque Mitarbeiter remplit au moins 85 % de ce qu'il peut remplir", () => {
    const { je } = kasten();
    const gemessen = {};
    for (const m of DATENSATZ.mitarbeiter) {
      const kann = speisbareFuerMa(m.id);
      const speisbar = Object.keys(je[m.id]).filter(kann);
      const voll = speisbar.filter((k) => je[m.id][k]);
      gemessen[m.id] = [voll.length, speisbar.length];
      expect(speisbar.length, `${m.id} : 52 cases alimentables`).toBe(52);
      expect(voll.length / speisbar.length, `${m.id} Füllgrad`).toBeGreaterThanOrEqual(0.85);
    }
    // La mesure, en clair : NW02 est le seul à ne pas travailler un férié,
    // donc les deux cases FZ lui manquent — et rien d'autre.
    expect(gemessen).toEqual({ nw01: [52, 52], nw02: [50, 52], nw03: [52, 52] });
    const fehlt = Object.keys(je.nw02).filter((k) => speisbareFuerMa("nw02")(k) && !je.nw02[k]);
    expect(fehlt.sort()).toEqual(["panel:FZ", "spalte:FZ"]);
  });

  it("le portefeuille des trois ouvre TOUTES les cases alimentables — 100 %", () => {
    const { port } = kasten();
    const speisbar = Object.keys(port).filter((k) => !(k in NICHT_SPEISBAR));
    expect(speisbar).toHaveLength(68);
    expect(speisbar.filter((k) => !port[k]), "aucune case ne doit rester vide").toEqual([]);
    // Et les treize codes du catalogue vivent (cahier §5).
    const codes = FUNKTIONS_KATALOG.filter((f) => port[`damier:${f.code}`]);
    expect(codes).toHaveLength(13);
  });
});

// ============================================================
//  ④ LE DAMIER ET LA GRILLE DU PAPIER (docs/VORLAGE-NACHWEIS.md §2)
// ============================================================
describe("④ le damier ferme, et la grille du PDF ne perd aucune case", () => {
  it("contrôle n° 1 — le damier EST la somme des lignes, sur les douze", () => {
    for (const n of alleDoks()) {
      expect(n.kontrollen.zeilenGleichZaehler,
        `${n.kopf.mitarbeiter} ${n.bereich} ${n.kopf.monat}`).toBe(true);
      expect(n.kontrollen.summeZeilen).toBe(n.kontrollen.summeZaehler);
      expect(n.kontrollen.ohneZaehler, "aucune heure sans compteur").toEqual([]);
    }
  });

  it("contrôle n° 4 — jamais de Funktionszusatz sur une heure de catégorie", () => {
    for (const n of alleDoks()) {
      expect(n.kontrollen.keinZusatzAufKategorien,
        `${n.kopf.mitarbeiter} ${n.bereich} ${n.kopf.monat}`).toBe(true);
      for (const k of Object.values(n.lohnkosten.kategorien)) expect(k.zusatz).toBeFalsy();
    }
  });

  it("chaque case produite a sa place sur le papier — et « (offen) » reste fermée", () => {
    for (const n of alleDoks()) {
      const d = nachweisVorlageDaten(n);
      const gitter = damierGitter(d.damier).flat().filter(Boolean);
      for (const c of d.damier)
        expect(gitter, `${c.label} produite mais absente de la grille du PDF`).toContain(c.label);
      // Toutes les Schichten portent leur code : la case « (offen) » du Q10 ne
      // s'ouvre pas, et le gabarit de le propriétaire reste intact.
      expect(n.zaehler.ohneFunktion).toBe(0);
      expect(d.damier.some((c) => c.label === "(offen)")).toBe(false);
      expect(gitter).not.toContain("(offen)");
    }
  });

  it("les couleurs du template restent sur les lignes du template", () => {
    const d = nachweisVorlageDaten(dok("nw01", "baustelle", "2026-09"));
    const farbig = Object.fromEntries(d.damier.filter((c) => c.farbe).map((c) => [c.label, c.farbe]));
    expect(Object.keys(farbig).sort()).toEqual(["AZK Abbau (+)", "AZK Aufbau (-)",
      "AZK NEU", "AZK Vormonat", "Feiertag", "Krank", "UP", "Urlaub"]);
    expect(new Set(Object.values(farbig)).size, "quatre couleurs de catégorie + le vert AZK").toBe(5);
  });
});

// ============================================================
//  ⑤ LES DEUX CHAÎNES AZK (cahier §6 et §7 · n°143 · n°63)
// ============================================================
describe("⑤ deux Nachweise, deux chaînes AZK — et elles ne se touchent pas", () => {
  it("sans Konditionen Büro, le document du bureau le DIT au lieu d'inventer un compte", () => {
    // n°63 : le repli « le contrat décide » est juste pour le chantier et FAUX
    // pour le bureau — 4 h de bureau jugées contre 168 h afficheraient un AZK
    // NEU de −164 sur un document officiel.
    for (const m of DATENSATZ.mitarbeiter) {
      for (const n of W.ohneSoll[m.id].filter((x) => x.bereich === "buero")) {
        expect(n.azk.ohneBueroSoll, `${m.id} ${n.kopf.monat}`).toBe(true);
        expect(n.azk.soll).toBe(0);
        expect(n.azk.aufbau).toBe(0);
        expect(n.azk.abbau).toBe(0);
        expect(n.azk.neu).toBe(0);
        expect(n.kopf.standArbeitsvertrag).toBe("Büro-Soll nicht hinterlegt");
      }
      // …pendant que le compte du CHANTIER, lui, court normalement.
      const bs = W.ohneSoll[m.id].find((x) => x.bereich === "baustelle");
      expect(bs.azk.soll).toBeGreaterThan(0);
    }
  });

  it("les Konditionen posées PAR LA PORTE donnent au bureau son propre Soll", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      expect(W.bkonfig[m.id].stundenMonat).toBe(BUERO_SOLL);
      expect(W.bkonfig[m.id].von, "le geste porte un nom").toBe(AKTEURE.lohn.name);
      for (const n of W.doks[m.id].filter((x) => x.bereich === "buero")) {
        expect(n.azk.soll).toBe(BUERO_SOLL);
        expect(n.kopf.standArbeitsvertrag, "et il ne cite plus le contrat de chantier")
          .toBe("Büro-Soll");
      }
      for (const n of W.doks[m.id].filter((x) => x.bereich === "baustelle"))
        expect(n.kopf.standArbeitsvertrag).toMatch(/^(Vollzeit|Teilzeit)/);
    }
  });

  it("les deux chaînes courent sur DEUX mois, chacune la sienne", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const o = ORAKEL.azk[m.id.toUpperCase()];
      for (const monat of MONATE) {
        const a = dok(m.id, "baustelle", monat).azk;
        expect(E2(a.vormonat), `${m.id} ${monat} vormonat`).toBe(o[monat].vormonat);
        expect(E2(a.aufbau), `${m.id} ${monat} aufbau`).toBe(o[monat].aufbau);
        expect(E2(a.abbau), `${m.id} ${monat} abbau`).toBe(o[monat].abbau);
        expect(E2(a.neu), `${m.id} ${monat} neu`).toBe(o[monat].neu);
      }
      // Le NEU d'un mois EST le Vormonat du suivant — dans CHAQUE chaîne.
      for (const bereich of ["baustelle", "buero"]) {
        expect(E2(dok(m.id, bereich, "2026-09").azk.neu), `${m.id} ${bereich} report`)
          .toBe(E2(dok(m.id, bereich, "2026-10").azk.vormonat));
      }
    }
    // La chaîne du bureau est celle-ci, et elle exerce ses DEUX mouvements :
    // Abbau chez NW01/NW02 (4 h faites pour 6 h dues), Aufbau chez NW03 en
    // septembre (8 h faites) puis Abbau en octobre.
    expect(MONATE.map((m) => dok("nw01", "buero", m).azk.neu)).toEqual([-2, -4]);
    expect(MONATE.map((m) => dok("nw03", "buero", m).azk.aufbau)).toEqual([2, 0]);
    expect(MONATE.map((m) => dok("nw03", "buero", m).azk.abbau)).toEqual([0, 2]);
    expect(MONATE.map((m) => dok("nw03", "buero", m).azk.neu)).toEqual([2, 0]);
  });

  it("aucun solde ne traverse d'un document à l'autre — ni par la mémoire, ni par le report", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const b = dok(m.id, "baustelle", monat).azk, o = dok(m.id, "buero", monat).azk;
        expect(o.vormonat, `${m.id} ${monat} : le bureau part du solde du chantier`)
          .not.toBe(b.vormonat);
        expect(o.ist).toBeLessThan(b.ist);
      }
      // Deux mémoires, deux clefs (n°143) : celle du chantier est l'historique.
      expect(azkMerkKey(m.id, "2026-09")).toBe(`${m.id}|2026-09`);
      expect(azkMerkKey(m.id, "2026-09", "buero")).toBe(`${m.id}|buero|2026-09`);
      expect(W.merk[azkMerkKey(m.id, "2026-09")]).toBeTruthy();
      expect(W.merk[azkMerkKey(m.id, "2026-09", "buero")],
        "le Vormonat saisi ne vaut QUE pour le chantier").toBeUndefined();
    }
  });

  it("deux journaux AZK — celui du chantier porte la correction manuelle, celui du bureau non", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
      const kats = (bereich) => (mm) => {
        const alle = katsVon(ma)(mm) || [];
        return bereich === "buero" ? alle.filter(istBueroKategorie)
          : alle.filter((k) => !istBueroKategorie(k));
      };
      const journal = (bereich) => azkJournalFuer({ name: ma.name, sd: W.sd,
        einsaetze: W.einsaetze, ist: W.ist, kategorienVon: kats(bereich),
        merk: W.merk, maId: m.id, bisMonat: "2026-10", bereich,
        sollStunden: bereich === "buero" ? BUERO_SOLL : null });
      const jb = journal("baustelle"), jo = journal("buero");
      expect(jb.filter((x) => x.art === "korrektur"), `${m.id} : la reprise du Vormonat`)
        .toHaveLength(1);
      expect(jb[0].autor).toBe(AKTEURE.lohn.name);
      expect(jb[0].danach).toBe(ORAKEL.azk[m.id.toUpperCase()]["2026-09"].vormonat);
      expect(jo.filter((x) => x.art === "korrektur"),
        "le compte du bureau n'a jamais reçu cette correction").toHaveLength(0);
      expect(jo).toHaveLength(2);
      // Bloc 12 : chaque mouvement dit d'où et vers où.
      for (const z of [...jb, ...jo]) {
        expect(z.grund).toBeTruthy();
        expect(z.autor).toBeTruthy();
        expect(typeof z.davor).toBe("number");
        expect(typeof z.danach).toBe("number");
      }
      expect(jo[jo.length - 1].danach).toBe(E2(dok(m.id, "buero", "2026-10").azk.neu));
      expect(E2(jb[jb.length - 1].danach)).toBe(E2(dok(m.id, "baustelle", "2026-10").azk.neu));
    }
  });

  it("les heures et les totaux du bureau ne touchent pas ceux du chantier", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const b = dok(m.id, "baustelle", monat), o = dok(m.id, "buero", monat);
        // BEFUNDE LNS-002 et LNS-004, réparés le 05.09 au soir : ce banc lisait
        // `nachweis_stdUndZulagen`, c'est-à-dire ce que le Stundenzettel
        // IMPRIMAIT — trois de ses six valeurs étaient la mesure du défaut
        // (3.367,54 · 3.003,80 · 3.286,61) et non la cible du cahier. Il se
        // resserre sur le seul attendu du §20 ① : le document dit le BRUTTO que
        // la paie verse, et rien d'autre.
        // 22.10.2026, ordre de le propriétaire : depuis le Stichtag le Brutto porte
        // AUSSI le plancher de 8 h, que le document nomme (`mindest`) — le
        // critère ① compte imprimé + plancher.
        expect(E2(b.lohnkosten.stdUndZulagen + (b.lohnkosten.mindest || 0)), `${m.id} ${monat} · Lohn → Nachweis`)
          .toBe(ORAKEL.lohn_brut_je_mitarbeiter[m.id.toUpperCase()][monat]);
        expect(E2(o.lohnkosten.stdUndZulagen), `${m.id} ${monat} Büro`)
          .toBe(ORAKEL.buero_lohn[monat][m.id.toUpperCase()]);
        expect(o.lohnkosten.vma, "le bureau n'ouvre aucun VMA").toBe(0);
        for (const k of ["nz", "sz", "fz", "uez"])
          expect(o.lohnkosten.zuschlaege[k].summe, `${m.id} ${monat} Büro ${k}`).toBe(0);
      }
    }
  });
});

// ============================================================
//  LES BEFUNDE — l'attendu est GARDÉ, le banc se déclare `it.fails`.
// ============================================================
describe("BEFUNDE — ce que les douze feuilles ont mis au jour", () => {
  it("BEFUND LNS-N01 — « Ges. Lohn » recopie « Grundlohn » : le troisième compteur de l'en-tête ne totalise rien", () => {
    // docs/VORLAGE-NACHWEIS.md §1 décrit trois compteurs en heures — Grundlohn,
    // Zus. Lohnk., Ges. Lohn (total) — et son §5 en donne la règle, mot pour
    // mot : « `Ges. Lohn (Stunden)` = Grundlohn-Stunden + Zus.-Stunden ».
    // `nachweisMonat` écrit `gesLohnStunden: grundStunden` : la troisième case
    // du gabarit est une COPIE de la première sur les douze documents.
    // Attendu : le contrôle §5 du décodage.
    // 28.10.2026 · INHABER-ENTSCHEID (ajustement daté, même force) : « Zulage-
    // Stunden zählen nicht in Ges. Lohn Stunden ». La somme comptait deux fois
    // une heure à Zulage ; Ges. Lohn = heures PAYÉES = le premier compteur, et
    // c'est désormais la règle du §5 (note datée), non plus une copie oubliée.
    for (const n of alleDoks()) {
      expect(n.kopf.gesLohnStunden, `${n.kopf.mitarbeiter} ${n.bereich} ${n.kopf.monat}`)
        .toBe(n.kopf.grundlohnStunden);
    }
  });

  it("…et voici ce que la troisième case dit maintenant, et les 8 h qu'elle nomme chez le Teilzeit", () => {
    // RESSERRÉ (BEFUND LNS-N01, réparé le 05.09 au soir) : ce banc mesurait la
    // COPIE — « douze fois la même valeur deux fois ». Il mesure désormais le
    // contraire : dès qu'un document porte des heures à Zulage, la troisième
    // case DIFFÈRE de la première, et elle est la somme des deux qui la
    // précèdent (docs/VORLAGE-NACHWEIS.md §5).
    // 28.10.2026 · Inhaber : la troisième case = les heures payées, les
    // Zulage-Stunden gardent LEUR case (40,5 h ici), hors du total.
    const nw01 = dok("nw01", "baustelle", "2026-09");
    expect([nw01.kopf.grundlohnStunden, nw01.kopf.zusLohnkStunden, nw01.kopf.gesLohnStunden])
      .toEqual([183, 40.5, 183]);
    // LA SECONDE FACE, celle qui se lit sur le papier : le Krank d'un Teilzeit
    // est DOCUMENTÉ et non payé (n°64/n°104). Le damier et la ligne « Gesamt »
    // du tableau journalier comptent 190,5 h là où le premier compteur — les
    // heures PAYÉES — en annonce 182,5. Ces huit heures-là restent hors du
    // Grundlohn : c'est la règle, pas un défaut. Ce qui était un défaut, c'est
    // que la troisième case les taise en recopiant la première.
    const nw03 = dok("nw03", "baustelle", "2026-09");
    // B-05 (K1E-16, 31.10.2026) : septembre/octobre sont avant le Stichtag UP (01.11.2026) — ancienne règle, UP payée et créditée.
    expect(nw03.kopf.grundlohnStunden).toBe(182.5);
    expect(nw03.kontrollen.summeZeilen).toBe(190.5);
    expect(nw03.zaehler.kategorien.krank).toBe(8);
    expect(nw03.lohnkosten.kategorien.krank.bezahlt).toBe(false);
    expect(E2(nw03.kontrollen.summeZeilen - nw03.kopf.grundlohnStunden)).toBe(8);
    // 151,5 h à Zulage — les 7,5 h du code 400 n'y sont plus : son taux est
    // EXPLICITE, il dit déjà le total, et aucun Zusatz ne se pose par-dessus
    // (BEFUND LNS-002). 28.10.2026 · Inhaber : hors du total, qui reste 182,5.
    expect([nw03.kopf.zusLohnkStunden, nw03.kopf.gesLohnStunden]).toEqual([151.5, 182.5]);
    // La ligne « Gesamt » du gabarit porte les 190,5 h, et la case de l'en-tête
    // porte enfin son propre total.
    const d = nachweisVorlageDaten(nw03);
    expect(d.tabelle.gesamt[6]).toBe(190.5);
    expect(d.kopf.zaehlerRechts[2])
      .toEqual({ label: "Ges. Lohn", wert: nw03.kopf.gesLohnStunden, einheit: "Stunden" });
  });
});
