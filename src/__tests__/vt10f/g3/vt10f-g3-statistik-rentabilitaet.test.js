import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  VT10F · G3 · STATISTIK ① — L'ORACLE §8 : ERLÖS, KOSTEN, ERGEBNIS, MARGE
//
//  Contrat (docs/AUTOPILOT/VT10F/CONTRAT.md §2, oracle) :
//   · Erlös 52 000 € (B01 20 000 · B02 15 000 · B03 9 000 · B04 8 000) ;
//   · Lohn PAR Baustelle : B01 8 000 · B02 7 000 · B03 5 000 · B04 4 000 =
//     24 000 € ; Nachweis ↔ Lohn delta 0,00 ;
//   · Kosten : Lohn 24 000 · Kraftstoff 2 000 · Material 2 000 ·
//     Unterkunft 2 400 · Fuhrpark 1 600 · Verwaltung 2 000 · Statistiker
//     eigene 2 000 = 36 000 € ;
//   · Ergebnis : B01 +10 000 · B02 +5 000 · B03 −1 000 (ROT) · B04
//     unvollständig → +2 000 après Rechnung ; total +16 000, marge 30,77 %.
//
//  À BLANC — mêmes règles que VT-LNS (docs/AUTOPILOT/VT10F/CONTRAT.md §1) :
//  le monde vit dans MEM (`weltBauen`), le calendrier est rejoué par les
//  portes (`kalenderSpielen`), ON AGIT PAR LES PORTES
//  (`statistikRepository.*`, `verwaltungRepository.*`), et ce banc
//  RE-DEMANDE les nombres aux moteurs — il ne les recopie jamais depuis un
//  document. Le pattern (structure, gestes, helpers) copie
//  src/__tests__/vt-lns/statistik/vt-lns-statistik-rentabilitaet.test.js.
//
//  UN DÉFAUT TROUVÉ garde son assertion et se déclare `it.fails` — la ligne
//  va dans docs/AUTOPILOT/VT10F/BEFUNDE-g3.jsonl (§1 du contrat).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi } from "vitest";
import { readFileSync } from "node:fs";
import { sGet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten } from "../../../modules/lohn/nachweis.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { baustellenBasis, rentabilitaetJeBaustelle, ct } from "../../../modules/statistik/logic.js";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { weltBauen, stammdatenLesenNorm, alsAkteur, AKTEURE, DATENSATZ, baustelleName, phaseBis } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

let ORAKEL = null;
try {
  ORAKEL = JSON.parse(readFileSync(new URL("../welt/orakel.json", import.meta.url), "utf8"));
} catch { ORAKEL = null; }

const KEYS = ["B01", "B02", "B03", "B04"];
const E2 = (x) => Math.round((+x || 0) * 100) / 100;
const ANKER = new Date(2026, 9, 15);

/** Un profil du contrat §3, sans dépendre des clefs exactes de `AKTEURE` du
 *  monde partagé (les autres groupes n'ont pas forcément le même besoin de
 *  profils que G3) — même geste que `alsAkteur`, juste posé ici. */
const PROJEKTMANAGER = { name: "VT10F Projektmanager · Beweis G3", drole: "projektmanager" };

async function kostenPositionenLesen(W, bisMonat = "2026-10") {
  const u = await verwaltungRepository.uebersicht();
  const stat = await statistikRepository.uebersicht();
  W.uebersichtV = u;
  W.stat = stat;
  W.kostenPositionen = [
    ...abgeleiteteKosten({
      material: await sGet("state:material", {}),
      fuelreq: await sGet("state:fuelreq", {}),
      verwaltung: u,
      fuhrpark: await sGet("state:fuhrpark", {}),
      unterkunft: await sGet("state:unterkunft", {}),
      mitarbeiter: W.sd.mitarbeiter,
      // Sans `bisMonat`, `kostenAusUnterkunft` ne rend RIEN (sammler.js :
      // « if (!bisMonat) return []; ») — le mois jusqu'où la maison veut le
      // loyer, comme `_kalibrierung.test.js` et l'écran.
      bisMonat,
    }),
    ...(u.kostenPositionen || []),
    ...(stat.eigeneKosten || []),
  ];
  return W.kostenPositionen;
}

const rentabilitaet = (W, extra = []) => rentabilitaetJeBaustelle({
  einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
  erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy,
  kostenPositionen: [...W.kostenPositionen, ...extra],
  decisions: W.stat.zuordnungen, periode: "jahr", ankerIso: ANKER,
  einstellungen: W.stat.einstellungen,
});
const zeile = (res, key) => res.zeilen.find((z) => z.baustelle === baustelleName(key));

async function lohnMonat(W, monat) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
    if (!ma) continue;
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze, feiertage: W.sd.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd: W.sd, konfig: W.konfig,
    ist: W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}

/** Bâtit le monde et joue le calendrier jusqu'à `bis`. Rend un `W` chargé,
 *  exactement comme l'écran le composerait. */
async function mondeJusqua(bis) {
  await weltBauen();
  await kalenderSpielen(bis);
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd };
  const einsaetze = allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const W = {
    weeks, sd, data, einsaetze,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    fin: normFin(await sGet("state:finanzen", null)),
  };
  W.geld = buildGeld(W.data, W.fin, { ist: W.ist, fuelwk: {} });
  await kostenPositionenLesen(W, String(bis).slice(0, 7));
  W.schulungen = W.uebersichtV.schulungen || [];
  W.rent = rentabilitaet(W);
  return W;
}

// ============================================================
//  ① LE MONDE COMPLET (24.09 → 07.10.2026 depuis la refonte 14 jours, les 5 phases du contrat §2)
// ============================================================
describe("§8 · l'oracle du monde complet, au centime", () => {
  let W = null;

  beforeAll(async () => {
    vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
    W = await mondeJusqua(DATENSATZ.periode.bis);
    W.monat = { "2026-09": await lohnMonat(W, "2026-09"), "2026-10": await lohnMonat(W, "2026-10") };
  }, 120000);

  afterAll(() => vi.useRealTimers());

  it("Lohn par Baustelle : B01 8.000 · B02 7.000 · B03 5.000 · B04 4.000 = 24.000 €, au centime", () => {
    const bs = baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {},
      erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER });
    const attendu = { B01: 8000, B02: 7000, B03: 5000, B04: 4000 };
    for (const key of KEYS)
      expect(bs.get(baustelleName(key)).lohnCt, key).toBe(ct(attendu[key]));
    expect([...bs.values()].reduce((s, r) => s + r.lohnCt, 0)).toBe(2400000);
  });

  it("Nachweis ↔ Lohn : delta 0,00 — le même euro des deux côtés de la maison", () => {
    const parBaustelle = [...baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy,
      fuelBy: {}, erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy,
      periode: "jahr", ankerIso: ANKER }).values()].reduce((s, r) => s + r.lohnCt, 0);
    const parMann = ["2026-09", "2026-10"].reduce((s, monat) => s + W.monat[monat].rows
      .reduce((t, A) => t + ct(A.grund) + ct(A.zuschlagSum), 0), 0);
    expect(E2((parBaustelle - parMann) / 100), "delta Nachweis ↔ Lohn").toBe(0);
  });

  it("Kosten Gesamt 36.000 € — Lohn 24.000 + Kraftstoff 2.000 + Material 2.000 + Unterkunft 2.400 + Fuhrpark 1.600 + Verwaltung 2.000 + Statistiker 2.000", () => {
    expect(E2(W.rent.summe.lohn)).toBe(24000);
    expect(E2(W.rent.summe.kosten)).toBe(36000);
    const je = {};
    for (const kp of W.kostenPositionen) je[kp.kategorie] = E2((je[kp.kategorie] || 0) + (+kp.betrag || 0));
    expect(E2(Object.values(je).reduce((s, x) => s + x, 0) + W.rent.summe.lohn), "familles + Lohn = Kosten Gesamt")
      .toBe(36000);
  });

  it("Erlös 52.000 € — B01 20.000 · B02 15.000 · B03 9.000 · B04 8.000", () => {
    const attendu = { B01: 20000, B02: 15000, B03: 9000, B04: 8000 };
    for (const key of KEYS) expect(E2(zeile(W.rent, key).erloes), key).toBe(attendu[key]);
    expect(E2(W.rent.summe.erloes)).toBe(52000);
  });

  it("Ergebnis : B01 +10.000 · B02 +5.000 · B03 −1.000 (ROT) · B04 +2.000 — total +16.000, marge 30,77 %", () => {
    const attendu = { B01: 10000, B02: 5000, B03: -1000, B04: 2000 };
    for (const key of KEYS) {
      const z = zeile(W.rent, key);
      expect(E2(z.gewinn), key).toBe(attendu[key]);
      expect(E2(z.gewinn), key + " · gewinn = erloes - kosten").toBe(E2(z.erloes - z.kosten));
    }
    expect(zeile(W.rent, "B03").defizit, "B03 est ROUGE — vrai déficit, Erlös posé").toBe(true);
    expect(zeile(W.rent, "B04").erloesFehlt, "B04 a bien reçu sa facture à la fin du calendrier").toBe(false);
    expect(E2(W.rent.summe.gewinn)).toBe(16000);
    expect(W.rent.summe.marge, "marge 30,77 % au centième de point (champ 1 décimale)").toBe(30.8);
    const margeExacte = E2((W.rent.summe.gewinn / W.rent.summe.erloes) * 100);
    expect(margeExacte, "marge du cahier, au centième").toBe(30.77);
  });
});

// ============================================================
//  ② B04 « UNVOLLSTÄNDIG » PUIS RECHNUNG — la même Baustelle, deux instants
// ============================================================
describe("§8 · B04 est d'abord unvollständig, puis la Rechnung la complète", () => {
  it("avant la fin du calendrier : B04 attend sa facture — erloesFehlt, pas de faux déficit", async () => {
    vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
    try {
      // P1..P3 seulement — avant que P4/P5 ne posent la Rechnung de B04.
      const W = await mondeJusqua(phaseBis("P3"));
      const z = zeile(W.rent, "B04");
      expect(z.erloesFehlt, "B04 : encore aucune facture à ce stade").toBe(true);
      // S-116/S-120 (maison) : « erloesFehlt » n'est PAS « defizit » — une
      // Baustelle sans Erlös enregistré n'est pas condamnée à tort.
      expect(z.defizit, "pas de faux rouge tant que la facture manque").toBe(false);
    } finally { vi.useRealTimers(); }
  }, 120000);

  it("après le calendrier complet : B04 a sa Rechnung, +2.000 € — au centime, sans faux double-compte", async () => {
    vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
    try {
      const W = await mondeJusqua(DATENSATZ.periode.bis);
      const z = zeile(W.rent, "B04");
      expect(z.erloesFehlt, "la facture est posée").toBe(false);
      expect(E2(z.erloes)).toBe(8000);
      expect(E2(z.gewinn)).toBe(2000);
    } finally { vi.useRealTimers(); }
  }, 120000);
});

// ============================================================
//  ③ L'ORAKEL DÉRIVÉ (quand welt/orakel.json existe déjà) — même geste que
//     VT-LNS : le banc RE-DEMANDE le nombre au moteur, ORAKEL est la
//     référence tierce, jamais recopiée à l'aveugle.
// ============================================================
describe("§8 · vérification croisée avec l'oracle dérivé (welt/orakel.json)", () => {
  it("si l'oracle existe déjà, le total Kosten qu'il porte concorde avec le moteur", async () => {
    if (!ORAKEL || !ORAKEL.statistik) return; // orakel.json pas encore semé — ce banc attend le monde.
    vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
    try {
      const W = await mondeJusqua(DATENSATZ.periode.bis);
      for (const key of KEYS) {
        const o = ORAKEL.statistik[key];
        if (!o) continue;
        const z = zeile(W.rent, key);
        expect(E2(z.erloes), key + " · erloes (orakel)").toBe(o.erloes);
        expect(E2(z.kosten), key + " · kosten (orakel)").toBe(o.kosten);
        expect(E2(z.gewinn), key + " · gewinn (orakel)").toBe(o.gewinn);
      }
    } finally { vi.useRealTimers(); }
  }, 60000);
});

// ============================================================
//  ④ GARDE NÉGATIVE — le domaine « kosten » refuse à la frontière
// ============================================================
describe("§5 NEGATIVE RIGHTS · le domaine kosten n'est ni Verwaltung ni Projektmanager", () => {
  it("un Projektmanager ne peut pas régler le Kostenmodell — refusé par le repository, pas par un bouton caché", async () => {
    vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
    try {
      await weltBauen();
      await expect(alsAkteur(PROJEKTMANAGER, () => statistikRepository.kostenmodellSetzen({
        kategorie: "material", wirkung: "pauschal_tage",
        akteur: PROJEKTMANAGER.name, drole: PROJEKTMANAGER.drole, monat: null,
      }))).rejects.toThrow(/Schreibrechte|Kosten/i);
      // …et le droit rétabli (le rôle statistiker, standard) réussit le même geste.
      const avant = await statistikRepository.uebersicht();
      const res = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.kostenmodellSetzen({
        kategorie: "material", wirkung: "pauschal_tage",
        akteur: AKTEURE.statistiker.name, drole: "statistiker", monat: null,
      }));
      expect(res.kostenmodell.material).toBe("pauschal_tage");
      // Remise au standard pour ne pas polluer les bancs voisins de ce fichier.
      await alsAkteur(AKTEURE.statistiker, () => statistikRepository.kostenmodellZuruecksetzen({
        kategorie: "material", akteur: AKTEURE.statistiker.name, drole: "statistiker", monat: null, grund: "Zurück zum Standard" }));
      const apres = await statistikRepository.uebersicht();
      expect(apres.einstellungen.kostenmodell.material, "retour exact au standard")
        .toBe(avant.einstellungen.kostenmodell.material);
    } finally { vi.useRealTimers(); }
  }, 60000);
});
