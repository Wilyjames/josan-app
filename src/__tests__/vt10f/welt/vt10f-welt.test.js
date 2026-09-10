// ============================================================
//  VT10F · LE MONDE TIENT
//
//  CONTRAT.md §2. Ce banc mesure que le SOL est là et que l'ORACLE est
//  ATTEINT PAR LES MOTEURS — pas recopié depuis un document :
//   · le monde est IDEMPOTENT : deux `weltBauen()` rendent le même sol ;
//   · les TREIZE codes du catalogue sont réellement travaillés (Planung → Ist
//     → Lohn → Nachweis), aucun n'est décoratif ;
//   · Lohn par Baustelle B01 8 000 · B02 7 000 · B03 5 000 · B04 4 000 =
//     24 000 €, AU CENTIME, rendu par `statistik/logic.js#baustellenBasis` ;
//   · Nachweis ↔ Lohn : delta 0,00 sur les DOUZE documents (6 hommes × 2 mois) ;
//   · Statistik par Baustelle : Erlös 52 000 · Kosten 36 000 par SEPT sources ·
//     Ergebnis +10 000 / +5 000 / −1 000 / +2 000, marge 30,77 % ;
//   · B03 est DÉFICITAIRE (Erlös posé, résultat rouge) ;
//   · B04 est UNVOLLSTÄNDIG avant sa Rechnung (erloesFehlt, sans faux rouge),
//     puis +2 000 € une fois la Rechnung posée en phase P5.
//
//  À BLANC : MEM, démo locale, aucun réseau, aucune base, aucun navigateur.
//  Le temps est PILOTÉ (`vi.useFakeTimers({ toFake: ["Date"] })`). ON N'ÉCRIT
//  QUE PAR LES PORTES — les deux seules écritures directes sont NOMMÉES dans
//  welt.js (`state:finanzen`, `state:nachweis`) et kalender.js (`state:ist`).
//
//  L'ORACLE (welt/orakel.json) est DÉRIVÉ : ce banc RE-DEMANDE chaque nombre
//  au moteur et le compare. `ORAKEL.ziel` porte, à côté, les cibles littérales
//  du contrat — les deux doivent dire le MÊME euro, et c'est ce que le premier
//  test vérifie.
//
//  Un défaut réel du moteur garderait son assertion et se déclarerait
//  `it.fails`, avec sa ligne dans docs/AUTOPILOT/VT10F/BEFUNDE-welt.jsonl.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { sGet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { FUNKTIONS_KATALOG, funktionsCode } from "../../../lib/funktionen.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten, nachweisReihe } from "../../../modules/lohn/nachweis.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { unterkunftRepository } from "../../../modules/unterkunft/repository.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { baustellenBasis, rentabilitaetJeBaustelle, ct } from "../../../modules/statistik/logic.js";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";
import { weltBauen, stammdatenLesenNorm, DATENSATZ, KALENDER, PHASEN, phaseBis,
  AKTEURE, baustelleName, maVon } from "./welt.js";
import { kalenderSpielen, kalenderEntfalten } from "./kalender.js";

const ORAKEL = JSON.parse(readFileSync(new URL("./orakel.json", import.meta.url), "utf8"));
const KEYS = ["B01", "B02", "B03", "B04"];
const MONATE = DATENSATZ.periode.monate;
/** L'ancre de la période : « jahr » 2026 couvre septembre ET octobre. */
const ANKER = new Date(2026, 9, 15);
const E2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Bâtit le monde, joue le calendrier jusqu'à `bis`, et rend l'état que
 *  l'écran composerait — exactement le geste de VT-LNS. */
async function mondeJusqua(bis) {
  await weltBauen();
  await kalenderSpielen(bis);
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd };
  const einsaetze = allEinsaetze(data)
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const u = await verwaltungRepository.uebersicht();
  const stat = await statistikRepository.uebersicht();
  const W = {
    weeks, sd, data, einsaetze, uebersichtV: u, stat,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    merk: await sGet("state:nachweis", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    schulungen: u.schulungen || [],
    buero: await bueroRepository.liste(),
    fin: normFin(await sGet("state:finanzen", null)),
  };
  W.geld = buildGeld(data, W.fin, { ist: W.ist, fuelwk: {} });
  W.kostenPositionen = [
    ...abgeleiteteKosten({
      material: await sGet("state:material", {}),
      fuelreq: await sGet("state:fuelreq", {}),
      verwaltung: u,
      fuhrpark: await sGet("state:fuhrpark", {}),
      unterkunft: await sGet("state:unterkunft", {}),
      bisMonat: MONATE[MONATE.length - 1],
      mitarbeiter: sd.mitarbeiter,
    }),
    ...(u.kostenPositionen || []),
    ...(stat.eigeneKosten || []),
  ];
  W.rent = rentabilitaetJeBaustelle({
    einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {}, erloes: W.geld.erloes,
    lohnTeile: W.geld.lohnTeileBy, kostenPositionen: W.kostenPositionen,
    decisions: stat.zuordnungen, periode: "jahr", ankerIso: ANKER,
    einstellungen: stat.einstellungen,
  });
  return W;
}

/** Le Lohn-Monat de la surface CHANTIER, tel que l'écran de la paie le
 *  construit : les Einsätze, les catégories payées, puis les retenues. */
async function lohnMonat(W, monat) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze,
      feiertage: W.sd.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd: W.sd, konfig: W.konfig,
    ist: W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}

/** Le Lohn agrégé PAR BAUSTELLE, tel que le Statistiker le reçoit. */
const basis = (W) => baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy,
  fuelBy: {}, erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy,
  periode: "jahr", ankerIso: ANKER });
const zeile = (W, key) => W.rent.zeilen.find((z) => z.baustelle === baustelleName(key));

let W = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
  W = await mondeJusqua(DATENSATZ.periode.bis);
  W.monat = {};
  for (const m of MONATE) W.monat[m] = await lohnMonat(W, m);
}, 180000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① L'ORACLE EST DÉRIVÉ, ET IL DIT LA MÊME CHOSE QUE LE CONTRAT
// ============================================================
describe("§2 · l'oracle dérivé et les cibles du contrat disent le même euro", () => {
  it("chaque cible du contrat §2 se retrouve, au centime, dans l'oracle DÉRIVÉ", () => {
    // Si ces deux-là divergeaient, le monde n'aurait pas été ajusté : l'oracle
    // serait un vœu et non une mesure. C'est le seul test de ce banc qui
    // compare deux documents — tous les autres interrogent les MOTEURS.
    const Z = ORAKEL.ziel;
    for (const key of KEYS) {
      expect(ORAKEL.lohnBaustelle[key], `${key} · Lohn`).toBe(Z.lohnBaustelle[key]);
      expect(ORAKEL.statistik[key].erloes, `${key} · Erlös`).toBe(Z.erloes[key]);
      expect(ORAKEL.statistik[key].gewinn, `${key} · Ergebnis`).toBe(Z.ergebnis[key]);
    }
    expect(ORAKEL.lohnTotal).toBe(Z.lohnTotal);
    expect(ORAKEL.kosten.summe).toBe(Z.kostenTotal);
    expect(ORAKEL.statistik.summe.erloes).toBe(Z.erloesTotal);
    expect(ORAKEL.statistik.summe.gewinn).toBe(Z.ergebnisTotal);
    expect(ORAKEL.statistik.summe.margeGenau).toBe(Z.marge);
    expect(ORAKEL.nachweis.delta).toBe(Z.nachweisDelta);
    for (const [quelle, betrag] of Object.entries(Z.kostenQuellen))
      expect(ORAKEL.kosten[quelle], `Kosten · ${quelle}`).toBe(betrag);
  });
});

// ============================================================
//  ② LE SOL — six hommes, quatre chantiers, trois voitures, deux logements
// ============================================================
describe("§2 · le sol du monde : 6 MA · 4 Baustellen · 3 Fahrzeuge · 2 Unterkünfte · 15 profils", () => {
  it("les six Mitarbeiter portent leur langue, leur contrat et leur rôle de test", () => {
    expect(W.sd.mitarbeiter).toHaveLength(ORAKEL.welt.mitarbeiter);
    const par = Object.fromEntries(W.sd.mitarbeiter.map((m) => [m.id, m]));
    expect(DATENSATZ.mitarbeiter.map((m) => m.testRolle))
      .toEqual(["T01", "T02", "T03", "T04", "T05", "T06"]);
    expect(["t01", "t02", "t03", "t04", "t05", "t06"].map((k) => par[k].sprache),
      "six langues, une par rôle de test").toEqual(["de", "fr", "en", "tr", "pl", "ro"]);
    expect(par.t04.vertrag, "un Teilzeit — pour que le Krank NON payé (n°64) soit mesurable")
      .toBe("teilzeit_100");
    for (const m of DATENSATZ.mitarbeiter) {
      expect(m.schwerpunkt, `${m.testRolle} sans rôle de test`).toBeTruthy();
      expect(par[m.id].funktionen, `${m.testRolle} · fonctions`).toEqual(m.funktionen);
    }
  });

  it("les quinze profils du contrat §3 sont des ACTEURS, chacun avec son drole", () => {
    expect(DATENSATZ.profile).toHaveLength(ORAKEL.welt.profile);
    const droles = DATENSATZ.profile.map((p) => p.drole);
    expect(new Set(droles).size, "quinze profils DISTINCTS").toBe(15);
    for (const p of DATENSATZ.profile) {
      const a = p.drole === "mitarbeiter" ? AKTEURE.sakra : AKTEURE[p.id];
      expect(a, `profil ${p.id} absent de AKTEURE`).toBeTruthy();
      expect(a.drole, `profil ${p.id} · drole`).toBe(p.drole);
      expect(a.name, `profil ${p.id} · nom`).toBe(p.name);
    }
    // …et chacun des six Mitarbeiter peut pousser une porte sous SON nom.
    for (const m of DATENSATZ.mitarbeiter)
      expect(AKTEURE.ma[m.id]).toEqual({ name: m.name, drole: "mitarbeiter", maId: m.id });
  });

  it("les quatre chantiers existent dans le plan, avec leur A-Nummer et leur client", () => {
    const namen = new Set(W.einsaetze.map((e) => e.baustelle));
    expect(namen.size).toBe(ORAKEL.welt.baustellen);
    for (const b of DATENSATZ.baustellen) {
      expect(namen.has(b.name), b.name).toBe(true);
      const eins = W.einsaetze.filter((e) => e.baustelle === b.name);
      expect(eins.every((e) => e.anr === b.anr), `${b.name} : A-Nummer perdue`).toBe(true);
      expect(eins.every((e) => e.kunde === b.kunde), `${b.name} : client perdu`).toBe(true);
    }
    // La clef courte du contrat (« B01 ») et le nom complet mènent au même.
    for (const b of DATENSATZ.baustellen) {
      expect(baustelleName(b.key)).toBe(b.name);
      expect(baustelleName(b.name)).toBe(b.name);
    }
  });

  it("trois Fahrzeuge, deux Unterkünfte et l'inventaire du Material sont posés par leurs portes", async () => {
    const fz = await fuhrparkRepository.liste();
    expect(fz).toHaveLength(ORAKEL.welt.fahrzeuge);
    for (const f of DATENSATZ.fahrzeuge)
      expect(fz.some((x) => x.kennzeichen === f.kennzeichen), f.kennzeichen).toBe(true);
    const uk = await unterkunftRepository.liste();
    expect(uk).toHaveLength(ORAKEL.welt.unterkuenfte);
    for (const u of DATENSATZ.unterkuenfte) {
      const treffer = uk.find((x) => x.name === u.name);
      expect(treffer, u.name).toBeTruthy();
      expect(treffer.baustelle, `${u.name} doit NOMMER sa Baustelle (règle du plus précis)`)
        .toBe(baustelleName(u.baustelle));
    }
    const inv = (await materialRepository.uebersicht()).inventar || [];
    for (const a of DATENSATZ.material.artikel) {
      const art = inv.find((x) => x.name === a.name);
      expect(art, a.name).toBeTruthy();
      expect(art.preis, `${a.name} sans prix ne produit AUCUN coût (sammler.js)`).toBe(a.preis);
    }
  });

  it("chaque type Pflicht a sa pièce, contrôlée, pour les six — sauf celle qui EXPIRE exprès", async () => {
    const u = await verwaltungRepository.uebersicht();
    const pflicht = (u.dokumentTypen || []).filter((t) => t.pflicht);
    expect(pflicht.length, "les standards de la maison, tous obligatoires").toBeGreaterThan(0);
    const sd = await sGet("app:stammdaten", null);
    expect(sd.dokumentRegel, "un dossier incomplet BLOQUE (décision 13)").toBe("auch_fehlend");
    const ablauf = DATENSATZ.dokumente.ablaufend;
    for (const m of DATENSATZ.mitarbeiter) {
      for (const t of pflicht) {
        const dok = (u.maDokumente || []).find((d) => d.mitarbeiterId === m.id && d.typId === t.id);
        expect(dok, `${m.name} n'a pas de ${t.name}`).toBeTruthy();
        expect(dok.pruefung && dok.pruefung.status, `${m.name} · ${t.name} non contrôlé`).toBe("geprueft");
      }
      const abgelaufen = (u.maDokumente || [])
        .filter((d) => d.mitarbeiterId === m.id && d.ablaufAm <= DATENSATZ.periode.bis);
      expect(abgelaufen.length, `${m.name} · pièces qui expirent pendant la fenêtre`)
        .toBe(m.id === ablauf.maId ? 1 : 0);
    }
    // …et le compte de congés de chacun est posé, avec son auteur.
    for (const m of DATENSATZ.mitarbeiter) {
      const k = (u.urlaubKonto || {})[m.id];
      expect(k, `${m.name} sans compte de congés`).toBeTruthy();
      expect(k.anspruch).toBe(m.urlaubKonto.anspruch);
    }
  });
});

// ============================================================
//  ③ LES TREIZE CODES SONT RÉELLEMENT TRAVAILLÉS
// ============================================================
describe("§2 · les TREIZE codes du catalogue sont exercés — aucun n'est décoratif", () => {
  it("chacun des treize codes porte au moins une Schicht, et le monde n'en invente aucun", () => {
    const codes = new Set(W.einsaetze.map((e) => funktionsCode(e.funktion)).filter(Boolean));
    for (const f of FUNKTIONS_KATALOG)
      expect(codes.has(f.code), `le code ${f.code} ${f.kuerzel} n'est exercé par personne`).toBe(true);
    expect(codes.size, "treize, ni plus ni moins").toBe(ORAKEL.welt.funktionsCodes);
    expect(codes.size).toBe(FUNKTIONS_KATALOG.length);
  });

  it("les fonctions de chaque homme sont bien LES SIENNES", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const sien = new Set(W.einsaetze.filter((e) => e.name === m.name)
        .map((e) => funktionsCode(e.funktion)).filter(Boolean));
      expect([...sien].sort(), m.name).toEqual(m.funktionen.map(funktionsCode).sort());
    }
  });

  it("un code travaillé va jusqu'au bout de la chaîne : Planung → Bestätigung → Ist → Lohn → Nachweis", () => {
    // Aucune Schicht non confirmée (elle ne paierait rien) ni non constatée
    // (le Prüfassistent bloquerait le mois).
    expect(W.einsaetze.filter((e) => e.unbestaetigt),
      "une Schicht non confirmée ne paie pas un centime").toHaveLength(0);
    expect(W.einsaetze.filter((e) => !e.durchgefuehrt),
      "le Prüfassistent bloque un mois non constaté").toHaveLength(0);
    // …et chaque code se retrouve dans une ligne de paie ET dans le damier du
    // Nachweis de son homme.
    const bezahlt = new Set();
    for (const monat of MONATE)
      for (const A of W.monat[monat].rows)
        for (const r of A.rows || []) bezahlt.add(funktionsCode(r.funktion));
    for (const f of FUNKTIONS_KATALOG)
      expect(bezahlt.has(f.code), `le code ${f.code} n'a pas de ligne de paie`).toBe(true);
    expect(W.monat[MONATE[0]].rows.every((A) => A.ohneSatz === 0),
      "aucun code sans taux : rien ne paie 0,00 € dans ce monde").toBe(true);
  });

  it("les cas NOMMÉS du calendrier existent vraiment : Feiertag, nuit, dimanche, Büro, absences", async () => {
    const ent = kalenderEntfalten();
    const tage = new Set(W.einsaetze.map((e) => isoDay(e.date)));
    expect(tage.has("2026-10-03"), "le Feiertag 03.10 est travaillé — sinon aucun FZ").toBe(true);
    expect(ent.schichten.some((s) => s.von === "22:00" && s.bis === "06:00"),
      "une nuit, pour le Nachtzuschlag").toBe(true);
    expect(["2026-09-27", "2026-10-04"].every((t) => tage.has(t)),
      "deux dimanches, pour le Sonntagszuschlag").toBe(true);
    expect(W.buero, "les Bürotage de T03 (double domaine)").toHaveLength(ORAKEL.welt.bueroTage);
    expect(W.buero.every((b) => b.geprueft && b.maId === "t03"),
      "seul le Büro CONTRÔLÉ fait foi (Bloc 15), et c'est celui de T03").toBe(true);
    const je = (typ) => ent.abwesenheiten.filter((a) => a.typ === typ).length;
    expect({ krank: je("krank"), urlaub: je("urlaub"), up: je("up") })
      .toEqual(ORAKEL.welt.abwesenheiten);
    // Krank et Urlaub sont DÉCIDÉS, pas seulement demandés.
    const antraege = await sGet("state:antraege", []);
    expect(antraege.length).toBe(je("krank") + je("urlaub"));
    expect(antraege.every((a) => a.status === "genehmigt")).toBe(true);
    // …et l'UP est une Schulung de la Verwaltung.
    expect(W.schulungen).toHaveLength(je("up"));
  });
});

// ============================================================
//  ④ L'ORACLE ATTEINT PAR LES MOTEURS — LOHN
// ============================================================
describe("§2 oracle · Lohn par Baustelle 8/7/5/4 mille = 24 000 €, au centime", () => {
  it("`baustellenBasis` rend exactement les quatre parts et leur somme", () => {
    const bs = basis(W);
    for (const key of KEYS)
      expect(bs.get(baustelleName(key)).lohnCt, key).toBe(ct(ORAKEL.lohnBaustelle[key]));
    expect([...bs.values()].reduce((s, r) => s + r.lohnCt, 0)).toBe(ct(ORAKEL.lohnTotal));
    expect(E2(ORAKEL.lohnTotal)).toBe(24000);
  });

  it("la même masse, lue PAR HOMME : la paie et le chantier disent le même euro", () => {
    const parBaustelle = [...basis(W).values()].reduce((s, r) => s + r.lohnCt, 0);
    // Côté paie : Grundlohn + Zuschläge, sans les absences payées ni le Büro —
    // ce sont les seules lignes qui portent une Baustelle (décision 29).
    const parMann = MONATE.reduce((s, monat) => s + W.monat[monat].rows
      .reduce((t, A) => t + ct(A.grund) + ct(A.zuschlagSum), 0), 0);
    expect(parBaustelle, "la paie et le chantier doivent dire le même euro").toBe(parMann);
    const je = {};
    for (const monat of MONATE)
      for (const A of W.monat[monat].rows) je[A.maId] = E2((je[A.maId] || 0) + A.grund + A.zuschlagSum);
    for (const m of DATENSATZ.mitarbeiter)
      expect(je[m.id], m.name).toBe(ORAKEL.lohnEinsatzJeMitarbeiter[m.id]);
    expect(E2(Object.values(je).reduce((s, x) => s + x, 0))).toBe(ORAKEL.lohnTotal);
  });

  it("la matrice de transport réconcilie les deux lectures, sans reste", () => {
    const parMann = {};
    for (const e of W.geld.all) {
      const teile = W.geld.lohnTeileBy[e.id];
      if (!teile) continue;
      const id = (W.sd.mitarbeiter.find((m) => m.name === e.name) || {}).id;
      const k = `${id}|${e.baustelle}`;
      parMann[k] = (parMann[k] || 0) + teile.grund
        + (teile.zu || []).reduce((s, z) => s + (+z.eur || 0), 0);
    }
    for (const [maId, je] of Object.entries(ORAKEL.transport))
      if (!maId.startsWith("_")) for (const [key, eur] of Object.entries(je))
        expect(E2(parMann[`${maId}|${baustelleName(key)}`]), `${maId} → ${key}`).toBe(eur);
    // Les tranches recomposent la colonne du chantier.
    for (const key of KEYS) {
      const name = baustelleName(key);
      const somme = Object.entries(parMann)
        .filter(([k]) => k.endsWith(`|${name}`)).reduce((s, [, v]) => s + v, 0);
      expect(E2(somme), key).toBe(ORAKEL.lohnBaustelle[key]);
    }
  });

  it("les Zuschläge viennent des faits du calendrier, jamais d'un pourcentage recopié", () => {
    // AUCUN pourcentage n'est écrit ici : les règles se lisent dans les
    // Stammdaten, et c'est la paie qui applique la sienne.
    const regeln = W.sd.zuschlaege.regeln.filter((r) => r.aktiv);
    const namen = new Set(regeln.map((r) => r.name));
    expect(namen.has("Nachtzuschlag") && namen.has("Sonntagszuschlag")
      && namen.has("Feiertagszuschlag"), "les trois règles actives du monde").toBe(true);
    expect(W.sd.zuschlaege.regeln.find((r) => r.name === "Samstagszuschlag").aktiv,
      "le samedi est INACTIF — le 03.10 (samedi ET férié) reste un cas propre").toBe(false);
    let summe = 0;
    for (const monat of MONATE) {
      for (const A of W.monat[monat].rows) {
        const attendu = (ORAKEL.zuschlaege[monat] || {})[A.maId] || {};
        const je = {};
        for (const [k, v] of Object.entries(A.zuschlaege || {})) je[v.name || k] = E2(v.eur);
        expect(je, `${A.maId} ${monat}`).toEqual(attendu);
        summe = E2(summe + A.zuschlagSum);
      }
    }
    expect(summe, "les majorations du monde, au centime").toBe(ORAKEL.zuschlaege.summe);
  });

  it("les Abzüge : deux portes, deux motifs, et le 15 qui coupe (n°115)", async () => {
    const v = (await sonstigeAntraegeRepository.uebersicht()).antraege
      .filter((a) => a.typ === "vorschuss");
    expect(v).toHaveLength(1);
    expect(v[0].status).toBe("abgezogen");
    const kraft = (await kraftstoffRepository.lohnabzuege(ORAKEL.abzuege.t02.monat) || [])
      .filter((l) => l.status === "bestaetigt");
    expect(kraft).toHaveLength(1);
    expect(kraft[0].betrag).toBe(ORAKEL.abzuege.t02.kraftstoff);
    // …et la paie les retranche du bon mois, pour le bon homme.
    for (const [maId, spec] of Object.entries(ORAKEL.abzuege)) {
      if (maId.startsWith("_") || maId === "summe") continue;
      for (const monat of MONATE) {
        const A = W.monat[monat].rows.find((x) => x.maId === maId);
        const coupe = E2(A.brutto - A.auszahlung);
        expect(coupe, `${maId} ${monat}`).toBe(monat === spec.monat
          ? E2((spec.vorschuss || 0) + (spec.kraftstoff || 0)) : 0);
      }
    }
  });
});

// ============================================================
//  ⑤ NACHWEIS ↔ LOHN — DELTA 0,00 SUR LES DOUZE DOCUMENTS
// ============================================================
describe("§2 oracle · Nachweis ↔ Lohn : delta 0,00", () => {
  it("les douze Stundenzettel impriment EXACTEMENT le Brutto de la paie", () => {
    let dokumente = 0;
    for (const m of DATENSATZ.mitarbeiter) {
      const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
      const reihe = nachweisReihe({
        name: ma.name, sd: W.sd, einsaetze: W.einsaetze, maId: m.id,
        monate: MONATE, ist: W.ist, merk: W.merk,
        kategorienVon: (monat) => kategorienAusDaten({ monat, ma, antraege: W.antraege,
          schulungen: W.schulungen, buero: W.buero, einsaetze: W.einsaetze,
          feiertage: W.sd.zuschlaege.feiertage }),
      });
      for (const n of reihe.filter((x) => x.bereich === "baustelle")) {
        const A = W.monat[n.kopf.monat].rows.find((x) => x.maId === m.id);
        expect(A, `${m.name} ${n.kopf.monat} sans ligne de paie`).toBeTruthy();
        expect(n.lohnkosten.stdUndZulagen, `${m.name} ${n.kopf.monat} · Nachweis`)
          .toBe(ORAKEL.nachweis.stdUndZulagen[m.id][n.kopf.monat]);
        expect(E2(n.lohnkosten.stdUndZulagen - A.brutto),
          `${m.name} ${n.kopf.monat} · delta Nachweis ↔ Lohn`).toBe(ORAKEL.nachweis.delta);
        dokumente++;
      }
    }
    expect(dokumente, "six hommes × deux mois").toBe(12);
  });

  it("le Brutto lui-même est celui de l'oracle, et il se décompose", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      let kum = 0;
      for (const monat of MONATE) {
        const A = W.monat[monat].rows.find((x) => x.maId === m.id);
        expect(A.brutto, `${m.name} ${monat}`).toBe(ORAKEL.bruttoJeMitarbeiter[m.id][monat]);
        expect(A.katBetrag, `${m.name} ${monat} · absences payées`)
          .toBe(ORAKEL.absenzenBezahlt[m.id][monat]);
        expect(A.auszahlung, `${m.name} ${monat} · Auszahlung`)
          .toBe(ORAKEL.auszahlung[m.id][monat]);
        kum = E2(kum + A.brutto);
      }
      expect(kum, `${m.name} cumulé`).toBe(ORAKEL.bruttoJeMitarbeiter[m.id].kumuliert);
    }
    // Brutto − absences payées = le Lohn de chantier. Rien ne se perd.
    const brut = E2(DATENSATZ.mitarbeiter
      .reduce((s, m) => s + ORAKEL.bruttoJeMitarbeiter[m.id].kumuliert, 0));
    expect(brut).toBe(ORAKEL.bruttoJeMitarbeiter.summeKumuliert);
    expect(E2(brut - ORAKEL.absenzenBezahlt.summe)).toBe(ORAKEL.lohnTotal);
  });
});

// ============================================================
//  ⑥ LA STATISTIK PAR BAUSTELLE — 52 000 · 36 000 · +16 000
// ============================================================
describe("§2 oracle · Erlös 52 000 · Kosten 36 000 · Ergebnis +16 000", () => {
  it("l'Erlös n'est pas saisi : il vient de QUATRE Rechnungen, réparties au centime", () => {
    expect(W.fin.rechnungen).toHaveLength(4);
    expect(E2(W.fin.rechnungen.reduce((s, r) => s + r.betrag, 0))).toBe(ORAKEL.ziel.erloesTotal);
    expect(W.fin.rechnungen.every((r) => r.bezahlt)).toBe(true);
    for (const b of DATENSATZ.baustellen) {
      const z = W.fin.regZeit[b.rechnung.nr];
      expect(z, `${b.rechnung.nr} sans Leistungszeitraum`).toBeTruthy();
      expect(z.akzeptiert, `${b.rechnung.nr} : la GARDE du Statistiker n'a pas accepté`).toBe(true);
    }
    expect(W.geld.unmatched, "aucune facture ne reste sans chantier").toHaveLength(0);
    for (const key of KEYS)
      expect(E2(zeile(W, key).erloes), key).toBe(ORAKEL.statistik[key].erloes);
    expect(E2(W.rent.summe.erloes)).toBe(ORAKEL.statistik.summe.erloes);
  });

  it("les SEPT sources de Kosten arrivent, chacune par la porte de son domaine", () => {
    const je = {};
    for (const kp of W.kostenPositionen)
      je[kp.kategorie] = E2((je[kp.kategorie] || 0) + (+kp.betrag || 0));
    expect(je, "les catégories que le moteur voit").toEqual(ORAKEL.kosten.jeKategorie);
    expect(E2(W.rent.summe.lohn), "la septième source, c'est la paie").toBe(ORAKEL.kosten.lohn);
    expect(E2(W.rent.summe.kosten)).toBe(ORAKEL.kosten.summe);
    expect(E2(Object.values(je).reduce((s, x) => s + x, 0) + W.rent.summe.lohn),
      "familles + Lohn = Kosten Gesamt").toBe(ORAKEL.kosten.summe);
    // Chaque famille NOMME son module d'origine — rien n'est recopié à la main.
    const rollen = (kat) => [...new Set(W.kostenPositionen
      .filter((k) => k.kategorie === kat).map((k) => k.erstelltRolle))];
    expect(rollen("kraftstoff")).toEqual(["kraftstoff"]);
    expect(rollen("material")).toEqual(["material"]);
    expect(rollen("steuern"), "les événements du parc").toEqual(["fuhrpark"]);
    expect(rollen("unterkunft"), "le loyer mensuel, dérivé du logement").toEqual(["verwaltung"]);
    expect(rollen("psa_kleidung")).toEqual(["verwaltung"]);
    expect(W.kostenPositionen.filter((k) => k.kategorie === "fremdleistung")
      .every((k) => k.eigen), "les Eigene Kosten du Statistiker").toBe(true);
  });

  it("pas un euro en Pauschal-Umlage : tout atterrit sur un chantier", () => {
    expect(W.rent.pauschal.gesamt, "tout est direct dans ce monde").toBe(0);
    expect(W.rent.pauschal.nichtUmgelegt, "rien d'écarté").toBe(0);
    expect(W.rent.pauschal.nichtZugeordnet, "rien en attente").toBe(0);
    // Les événements du parc n'ont PAS de Baustelle dans leur module (« un
    // véhicule roule pour tous les chantiers ») : c'est le Statistiker qui les
    // affecte, par SA porte, et le journal le dit.
    const ereignisse = W.kostenPositionen.filter((k) => k.quelle === "fuhrpark_ereignis");
    expect(ereignisse).toHaveLength(DATENSATZ.fuhrparkEreignisse.length);
    expect(ereignisse.every((k) => !k.baustelle),
      "le module du parc ne nomme aucun chantier — et c'est correct").toBe(true);
    for (const k of ereignisse) {
      const d = W.stat.zuordnungen[k.id];
      expect(d, `${k.id} sans décision du Statistiker`).toBeTruthy();
      expect(d.status).toBe("manuell");
    }
  });

  it("le geste d'affectation a laissé sa trace, sous le nom du Statistiker", async () => {
    const v = await verlaufListe("statistik");
    const zeilen = (v || []).filter((e) => e.aktion === "kosten_zuordnung");
    expect(zeilen).toHaveLength(DATENSATZ.fuhrparkEreignisse.length);
    expect(zeilen.every((e) => e.akteur === AKTEURE.statistiker.name)).toBe(true);
    expect(zeilen.every((e) => e.vorher === "vorschlag" && /^manuell → /.test(e.nachher)),
      "avant → après : sans ça, personne ne peut dire qui a bougé quoi").toBe(true);
  });

  it("Ergebnis = Erlös − Kosten, chantier par chantier, et la marge du contrat", () => {
    for (const key of KEYS) {
      const z = zeile(W, key);
      const o = ORAKEL.statistik[key];
      expect(E2(z.lohn), `${key} lohn`).toBe(o.lohn);
      expect(E2(z.kraftstoff), `${key} kraftstoff`).toBe(o.kraftstoff);
      expect(E2(z.material), `${key} material`).toBe(o.material);
      expect(E2(z.sonstige), `${key} sonstige`).toBe(o.sonstige);
      expect(E2(z.unterkunft), `${key} unterkunft (poste S59)`).toBe(o.unterkunft);
      expect(E2(z.kfz), `${key} kfz (poste du parc)`).toBe(o.kfz);
      expect(E2(z.kosten), `${key} kosten`).toBe(o.kosten);
      expect(E2(z.gewinn), `${key} gewinn`).toBe(E2(z.erloes - z.kosten));
      expect(E2(z.gewinn), `${key} gewinn (oracle)`).toBe(o.gewinn);
      expect(z.marge, `${key} marge`).toBe(o.marge);
      expect(E2(z.lohn + z.kraftstoff + z.material + z.sonstige + z.pauschalUmlage),
        `${key} : les colonnes doivent faire le total`).toBe(E2(z.kosten));
    }
    const s = W.rent.summe;
    expect(E2(s.gewinn)).toBe(ORAKEL.statistik.summe.gewinn);
    expect(s.marge, "le champ de la maison porte UNE décimale").toBe(ORAKEL.statistik.summe.marge);
    expect(E2((s.gewinn / s.erloes) * 100), "la marge du contrat, au centième")
      .toBe(ORAKEL.statistik.summe.margeGenau);
    expect(s.anzahlBaustellen).toBe(4);
  });
});

// ============================================================
//  ⑦ B03 DÉFICITAIRE · B04 UNVOLLSTÄNDIG PUIS COMPLÈTE
// ============================================================
describe("§2 oracle · B03 est ROUGE, B04 est d'abord UNVOLLSTÄNDIG", () => {
  it("B03 : l'Erlös est posé, les Kosten le dépassent — un VRAI déficit, pas un trou", () => {
    const z = zeile(W, "B03");
    expect(z.erloesFehlt, "B03 porte bien sa facture").toBe(false);
    expect(E2(z.erloes)).toBe(9000);
    expect(E2(z.kosten)).toBe(10000);
    expect(E2(z.gewinn)).toBe(-1000);
    expect(z.defizit, "B03 est le chantier rouge du monde").toBe(true);
    expect(W.rent.summe.defizitaer, "un seul rouge").toBe(ORAKEL.statistik.summe.defizitaer);
    for (const key of ["B01", "B02", "B04"])
      expect(zeile(W, key).defizit, `${key} n'est pas rouge`).toBe(false);
  });

  it("B04 au 03.10 (fin de P3) : unvollständig — erloesFehlt, et AUCUN faux rouge", async () => {
    const avant = await mondeJusqua(phaseBis("P3"));
    const z = avant.rent.zeilen.find((x) => x.baustelle === baustelleName("B04"));
    expect(z, "B04 travaille déjà, elle est donc au tableau").toBeTruthy();
    expect(z.erloesFehlt, "aucune facture à ce stade").toBe(ORAKEL.b04VorRechnung.erloesFehlt);
    expect(E2(z.erloes)).toBe(ORAKEL.b04VorRechnung.erloes);
    // S-116/S-120 : une Baustelle sans Erlös enregistré n'est pas condamnée.
    expect(z.defizit, "pas de faux rouge tant que la facture manque")
      .toBe(ORAKEL.b04VorRechnung.defizit);
    expect(E2(z.lohn)).toBe(ORAKEL.b04VorRechnung.lohn);
    expect(E2(z.kosten)).toBe(ORAKEL.b04VorRechnung.kosten);
    expect(avant.fin.rechnungen.map((r) => r.nr).sort(),
      "trois factures sur quatre au 03.10")
      .toEqual(DATENSATZ.baustellen.filter((b) => b.rechnung.phase === "P1")
        .map((b) => b.rechnung.nr).sort());
    // …et le monde du banc est remis en place derrière nous.
    W = await mondeJusqua(DATENSATZ.periode.bis);
    W.monat = {};
    for (const m of MONATE) W.monat[m] = await lohnMonat(W, m);
  }, 180000);

  it("après P5 : la Rechnung est posée, B04 rend +2 000 € — et rien n'est compté deux fois", () => {
    const z = zeile(W, "B04");
    expect(z.erloesFehlt, "la facture est posée").toBe(false);
    expect(E2(z.erloes)).toBe(8000);
    expect(E2(z.gewinn)).toBe(2000);
    // La facture de B04 n'existe qu'en UN exemplaire, et son Leistungszeitraum
    // est passé par la GARDE comme les trois autres.
    const b04 = DATENSATZ.baustellen.find((b) => b.key === "B04");
    expect(W.fin.rechnungen.filter((r) => r.nr === b04.rechnung.nr)).toHaveLength(1);
    expect(W.fin.regZeit[b04.rechnung.nr].akzeptiert).toBe(true);
  });
});

// ============================================================
//  ⑧ LE MONDE EST REJOUABLE
// ============================================================
describe("§2 · le monde est IDEMPOTENT et rejouable", () => {
  it("`kalenderEntfalten` est pur : deux lectures rendent le même calendrier", () => {
    const a = kalenderEntfalten(); const b = kalenderEntfalten();
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(a.schichten.length, "les Schichten des 21 jours").toBe(ORAKEL.welt.schichten);
    expect(W.einsaetze).toHaveLength(ORAKEL.welt.schichten);
    // La fenêtre est bien celle du contrat, et rien n'en sort.
    const tage = W.einsaetze.map((e) => isoDay(e.date)).sort();
    expect(tage[0] >= KALENDER.von && tage[tage.length - 1] <= KALENDER.bis).toBe(true);
    expect(PHASEN).toHaveLength(ORAKEL.welt.phasen);
    expect(PHASEN[0].von).toBe(DATENSATZ.periode.von);
    expect(PHASEN[PHASEN.length - 1].bis).toBe(DATENSATZ.periode.bis);
  });

  it("les identifiants sont positionnels et uniques — semaine_bloc_jour_personne", () => {
    const ids = W.einsaetze.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of W.einsaetze)
      expect(e.id).toBe(`${e.weekTag}_${e.block}_${e.tag}_${e.pi}`);
  });

  it("`weltBauen()` est IDEMPOTENT — deux appels, le même sol", async () => {
    const a = await weltBauen();
    const b = await weltBauen();
    // Ce qui est IDEMPOTENT, c'est le SOL — pas les identifiants techniques :
    // chaque porte de la maison frappe son propre UUID, et deux mondes bâtis à
    // la suite ne peuvent pas porter les mêmes. Ce qui doit se répéter, ce sont
    // les clefs MÉTIER et le compte des pièces.
    expect(b.ids.mitarbeiter).toEqual(a.ids.mitarbeiter);
    expect(b.ids.baustellen).toEqual(a.ids.baustellen);
    expect(b.ids.profile).toEqual(a.ids.profile);
    expect(b.ids.rechnungen).toEqual(a.ids.rechnungen);
    for (const k of ["dokumente", "kosten", "eigeneKosten"])
      expect(b.ids[k].length, k).toBe(a.ids[k].length);
    for (const k of ["fahrzeuge", "unterkuenfte", "artikel"])
      expect(Object.keys(b.ids[k]), k).toEqual(Object.keys(a.ids[k]));
    expect(Object.keys(b.ids.mitarbeiter)).toEqual(["t01", "t02", "t03", "t04", "t05", "t06"]);
    expect(Object.keys(b.ids.baustellen)).toEqual(KEYS);
    // …et le monde reconstruit reste utilisable : on remet celui du banc.
    W = await mondeJusqua(DATENSATZ.periode.bis);
    W.monat = {};
    for (const m of MONATE) W.monat[m] = await lohnMonat(W, m);
    expect([...basis(W).values()].reduce((s, r) => s + r.lohnCt, 0)).toBe(ct(ORAKEL.lohnTotal));
  }, 180000);

  it("les portes d'accès du monde répondent aux clefs du contrat", () => {
    for (const b of DATENSATZ.baustellen) expect(baustelleVonOk(b.key)).toBe(true);
    for (const m of DATENSATZ.mitarbeiter) {
      expect(maVon(m.id).name).toBe(m.name);
      expect(maVon(m.testRolle).id).toBe(m.id);
      expect(maVon(m.name).id).toBe(m.id);
    }
    expect(phaseBis("P3")).toBe("2026-10-03");
    expect(phaseBis("P5")).toBe(DATENSATZ.periode.bis);
  });
});

/** « B01 » comme « VT10F-B01 Frankfurt » mènent au même chantier. */
function baustelleVonOk(key) {
  const b = DATENSATZ.baustellen.find((x) => x.key === key);
  return baustelleName(key) === b.name && baustelleName(b.name) === b.name
    && baustelleName(b.anr) === b.name;
}
