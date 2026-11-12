import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  VT2609 · LE MONDE TIENT — le cahier V10 complet sur 14 jours, au banc
//
//  docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md. Ce banc mesure que le SOL est
//  là et que l'ORACLE est ATTEINT PAR LES MOTEURS — jamais recopié :
//   · §1 A : 15 Mitarbeiter en six langues, 14 profils + Sakra, 7 Baustellen,
//     8 Fahrzeuge, 4 Unterkünfte, 8 articles, les sept sources de Kosten ;
//   · §2 C : 75/75 couples homme × fonction réellement travaillés ;
//   · §3 D/E : Krank, Urlaub, UP, Büro pour chacun des quinze, deux mois ;
//     30 Nachweise à delta 0,00 ; §AJ Lohn = Statistik au centime ;
//   · §4 F, §5 H/I/J : Erlös 189 300, Kosten 130 830 par sept sources, la
//     matrice par Baustelle au centime, B04 déficitaire (−1 943,72) ;
//   · §4 T : B05 et B07 unvollständig avant leurs Rechnungen, jamais un
//     déficit artificiel ; puis complètes ;
//   · §5 K/M/N/O/P/Q : Material, Fuhrpark, Kraftstoff (32 Anfragen, 8 690 de
//     Vorschüsse, 8 400 de Belege, 290 d'écarts au Lohn), Unterkunft,
//     Verwaltung, Statistiker — chacun par la porte de son domaine.
//
//  À BLANC : MEM, démo locale, aucun réseau. Le temps est PILOTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { sGet } from "../../../lib/storage.js";
import { isoDay, berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { FUNKTIONS_KATALOG, funktionsCode, normFunktion } from "../../../lib/funktionen.js";
import { kategorienAusDaten, nachweisReihe } from "../../../modules/lohn/nachweis.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { unterkunftRepository } from "../../../modules/unterkunft/repository.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { ct } from "../../../modules/statistik/logic.js";
import { weltBauen, WELT_J0, DATENSATZ, KALENDER, PHASEN, ABSCHNITTE, phaseBis, AKTEURE, baustelleName, maVon } from "./welt.js";
import { kalenderEntfalten } from "./kalender.js";
import { mondeJusqua, mondeMitLohn, basis, zeile, transportMatrix, KEYS, MONATE, E2, jalonMessen, woche3Messen,
  winterTageMessen, verriegelungMessen, dokumentAblaufMessen, winterGesteMessen, k7KonfliktLesen, lohnZeilenMessen, verriegelungFamilieMessen, woche2027Messen, tagesZaehlerMessen, tagesJalonMessen, beschriebeneGestenMessen, winterJalonMessen } from "./messung.js";

const ORAKEL = JSON.parse(readFileSync(new URL("./orakel.json", import.meta.url), "utf8"));
const Z = ORAKEL.ziel;
let W = null;
// 11.10.2026 · LAUF 4 : le plan porte désormais la première semaine du nouvel Auftrag B08, en
// janvier 2027 (sol, `woche3.auftrag`) : vingt Schichten PLANIFIÉES, non confirmées, hors de la
// fenêtre. Les cas qui comptent les Schichten de la fenêtre les lisent par ce filtre ; le bloc
// « troisième semaine » plus bas lit le nouvel Auftrag pour lui-même.
const imFenster = (e) => isoDay(e.date) <= DATENSATZ.periode.bis;
const EIN = () => W.einsaetze.filter(imFenster);

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 23), toFake: ["Date"] });
  W = await mondeMitLohn(DATENSATZ.periode.bis);
}, 300000);
afterAll(() => vi.useRealTimers());

// 08.10.2026 (relecture de la phase 0) — CE BLOC NE SE COMPARAIT QU'À LUI-MÊME.
// Le premier écrit confrontait `ORAKEL.statistik[key]` à `ORAKEL.ziel[…]` :
// deux champs du MÊME fichier, que la dérivation venait déjà d'égaliser avant
// d'écrire orakel.json. Aucune rupture du monde n'aurait pu le faire rougir, et
// son titre promettait le contraire : « chaque cible DU CAHIER ». La cible du
// cahier ne se lisait nulle part — pas une ligne de banc n'ouvrait
// CAHIER-V10-14-TAGE.md, où les nombres sont écrits à la main par le propriétaire.
// Le bloc lit maintenant les DEUX tableaux du cahier (§2 B, les Lohnkosten des
// quinze ; §5 J, la matrice Erlös / Kosten / Ergebnis / Marge par chantier) et
// les confronte aux MOTEURS du monde construit par beforeAll — jamais au
// fichier dérivé. L'oracle n'est plus juge de sa propre cause.
const CAHIER = readFileSync(new URL("../../../../docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md", import.meta.url), "utf8");
/** « 18.332,41 », « +58.470,00 », « −1.943,72 » → un nombre. */
const euroDuCahier = (s) => Number(String(s).trim().replace(/−|–|—/g, "-").replace(/\./g, "").replace(",", ".").replace(/[^\d.-]/g, ""));
/** §5 J : | Baustelle | Erlös | Kosten | Ergebnis | Marge | */
const CAHIER_J = (() => {
  const out = {};
  for (const m of CAHIER.matchAll(/^\|\s*(B0[1-7]|GESAMT)\s*\|\s*([\d.,]+)\s*\|\s*([\d.,]+)\s*\|\s*([+−-][\d.,]+)\s*\|\s*([+−-]?[\d.,]+)\s*%\s*\|/gm))
    out[m[1]] = { erloes: euroDuCahier(m[2]), kosten: euroDuCahier(m[3]), ergebnis: euroDuCahier(m[4]), marge: euroDuCahier(m[5]) };
  return out;
})();
/** §2 B : | M01 | Startpunkt | Sprache | 6.500 € | */
const CAHIER_B = (() => {
  const out = {};
  for (const m of CAHIER.matchAll(/^\|\s*(M\d\d|TOTAL)\s*\|[^|]*\|[^|]*\|\s*([\d.,]+)\s*€\s*\|/gm)) out[m[1]] = euroDuCahier(m[2]);
  return out;
})();

describe("cahier · les tableaux ÉCRITS À LA MAIN et les moteurs disent le même euro", () => {
  it("les deux tableaux du cahier se lisent VRAIMENT : sept chantiers plus le total, quinze hommes plus le total", () => {
    // Si une table du cahier était reformatée, la lecture rendrait moins de
    // lignes et tout le bloc deviendrait vert pour rien : on la mesure d'abord.
    expect(Object.keys(CAHIER_J).sort()).toEqual(["B01", "B02", "B03", "B04", "B05", "B06", "B07", "GESAMT"]);
    expect(Object.keys(CAHIER_B)).toHaveLength(16);
    expect(CAHIER_B.TOTAL).toBe(91500);
    expect(CAHIER_J.GESAMT).toEqual({ erloes: 189300, kosten: 130830, ergebnis: 58470, marge: 30.89 });
    // Témoin contraire : la lecture des euros n'est pas une lecture de chaîne.
    expect(euroDuCahier("18.332,41")).toBe(18332.41);
    expect(euroDuCahier("−1.943,72")).toBe(-1943.72);
    expect(euroDuCahier("+58.470,00")).toBe(58470);
  });

  it("§5 J · la matrice du cahier, chantier par chantier, LUE DANS LES MOTEURS", () => {
    for (const key of KEYS) {
      const z = zeile(W, key);
      expect(E2(z.erloes), `${key} · Erlös du cahier`).toBe(CAHIER_J[key].erloes);
      expect(E2(z.kosten), `${key} · Kosten du cahier`).toBe(CAHIER_J[key].kosten);
      expect(E2(z.gewinn), `${key} · Ergebnis du cahier`).toBe(CAHIER_J[key].ergebnis);
      expect(E2((z.gewinn / z.erloes) * 100), `${key} · Marge du cahier`).toBe(CAHIER_J[key].marge);
    }
    expect(E2(W.rent.summe.erloes)).toBe(CAHIER_J.GESAMT.erloes);
    expect(E2(W.rent.summe.kosten)).toBe(CAHIER_J.GESAMT.kosten);
    expect(E2(W.rent.summe.gewinn)).toBe(CAHIER_J.GESAMT.ergebnis);
    expect(E2((W.rent.summe.gewinn / W.rent.summe.erloes) * 100)).toBe(CAHIER_J.GESAMT.marge);
  });

  it("§2 B · les Lohnkosten des quinze, du cahier, LUES DANS LE MOTEUR DU MOIS", () => {
    const je = {};
    for (const monat of MONATE) for (const A of W.monat[monat].rows) je[A.maId] = E2((je[A.maId] || 0) + A.grund + A.zuschlagSum);
    for (const m of DATENSATZ.mitarbeiter) {
      expect(CAHIER_B[m.testRolle], `${m.testRolle} doit être au tableau §2 B`).toBeTruthy();
      expect(je[m.id], `${m.testRolle} · Lohnkosten du cahier`).toBe(CAHIER_B[m.testRolle]);
    }
    expect(E2(Object.values(je).reduce((s, x) => s + x, 0))).toBe(CAHIER_B.TOTAL);
  });

  it("le `ziel` recopié dans l'oracle dit la même chose que le cahier : une recopie qui aurait dérivé se verrait", () => {
    // `ORAKEL.ziel` est une RECOPIE des cibles (son propre commentaire le dit :
    // « recopiées ici POUR ÊTRE COMPARÉES — jamais pour être crues »). On la
    // confronte donc à la source, une fois, plutôt que de s'en servir comme
    // juge : c'est ce qui manquait.
    for (const key of KEYS) {
      expect(Z.erloes[key], `${key} · ziel.erloes`).toBe(CAHIER_J[key].erloes);
      expect(Z.kostenJeBaustelle[key], `${key} · ziel.kosten`).toBe(CAHIER_J[key].kosten);
      expect(Z.ergebnis[key], `${key} · ziel.ergebnis`).toBe(CAHIER_J[key].ergebnis);
    }
    for (const m of DATENSATZ.mitarbeiter) expect(Z.lohnJeMitarbeiter[m.id], m.testRolle).toBe(CAHIER_B[m.testRolle]);
    expect(Z.lohnTotal).toBe(CAHIER_B.TOTAL);
    expect(Z.erloesTotal).toBe(CAHIER_J.GESAMT.erloes);
    expect(Z.kostenTotal).toBe(CAHIER_J.GESAMT.kosten);
    expect(Z.ergebnisTotal).toBe(CAHIER_J.GESAMT.ergebnis);
    expect(Z.marge).toBe(CAHIER_J.GESAMT.marge);
  });

  it("l'oracle DÉRIVÉ sur le disque est celui de CE monde : les sept sources et le Nachweis", () => {
    // Ce qui reste du premier écrit, et qui garde un vrai fait : orakel.json ne
    // doit pas être la photo d'un autre monde. On le confronte donc aux moteurs,
    // jamais à lui-même.
    const bs = basis(W);
    for (const key of KEYS) expect(ORAKEL.lohnBaustelle[key], `${key} · Lohn`).toBe(E2(bs.get(baustelleName(key)).lohnCt / 100));
    for (const [q, b] of Object.entries(Z.kostenQuellen)) expect(ORAKEL.kosten[q], q).toBe(b);
    expect(ORAKEL.kosten.summe).toBe(E2(W.rent.summe.kosten));
    expect(ORAKEL.nachweis.delta).toBe(0);
    expect(ORAKEL.periode.von).toBe(DATENSATZ.periode.von);
    expect(ORAKEL.periode.bis).toBe(DATENSATZ.periode.bis);
  });
});

describe("§1 A · le sol : 15 hommes, 14 profils et le Sakra, 7 chantiers, 8 voitures, 4 logements", () => {
  it("quinze Mitarbeiter, six langues, cinq fonctions chacun, un Teilzeit et un Austritt", () => {
    // 11.10.2026 · LAUF 4 — CHANGEMENT D'ATTENDU, ET SON MOTIF : le staging porte 120 fiches
    // (relevé de la coordination, RAPPORTS/M2-PHASE-E.md) et le banc les porte, les 105 autres
    // anonymes (sol : stagingPersonen). Le monde de l'oracle reste les quinze : aucune des 105 n'a
    // de Stundenlohn ni de ligne de paie.
    expect(W.sd.mitarbeiter).toHaveLength(DATENSATZ.stagingPersonen.fichen);
    expect(DATENSATZ.mitarbeiter.every((m) => W.sd.mitarbeiter.some((x) => x.id === m.id))).toBe(true);
    for (const monat of MONATE) expect(W.monat[monat].rows.map((A) => A.maId).sort(), `${monat} : quinze lignes de paie`).toEqual(DATENSATZ.mitarbeiter.map((m) => m.id).sort());
    expect(new Set(DATENSATZ.mitarbeiter.map((m) => m.sprache)).size, "six langues").toBe(6);
    for (const m of DATENSATZ.mitarbeiter) {
      const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
      expect(ma.funktionen, `${m.testRolle} · cinq fonctions`).toHaveLength(5);
      // 21.10.2026, Wortlaut 552 : le jeu de données garde l écriture de son jour (« 200 ARB ») ; le monde lit l écriture officielle (« 200 HELFER »).
      expect(ma.funktionen).toEqual(m.funktionen.map(normFunktion));
    }
    expect(maVon("M12").vertrag, "M12 : Vertragsgrenze — un Teilzeit").toBe("teilzeit_100");
    expect(maVon("M15").austritt, "M15 : Austritt le 05.10").toBe("2026-12-07");
  });

  it("les quinze profils du cahier sont des ACTEURS, chacun avec son drole", () => {
    expect(DATENSATZ.profile).toHaveLength(15);
    expect(new Set(DATENSATZ.profile.map((p) => p.drole)).size).toBe(15);
    for (const p of DATENSATZ.profile) {
      const a = p.drole === "mitarbeiter" ? AKTEURE.sakra : AKTEURE[p.id];
      expect(a && a.drole, p.id).toBe(p.drole);
    }
  });

  it("sept chantiers dans le plan, avec A-Nummer et client ; huit voitures ; quatre logements ; huit articles", async () => {
    const namen = new Set(EIN().map((e) => e.baustelle));
    expect(namen.size).toBe(7);
    for (const b of DATENSATZ.baustellen) {
      const eins = W.einsaetze.filter((e) => e.baustelle === b.name);
      expect(eins.length, b.name).toBeGreaterThan(0);
      expect(eins.every((e) => e.anr === b.anr && e.kunde === b.kunde), `${b.name} : A-Nummer ou client perdu`).toBe(true);
    }
    const fz = await fuhrparkRepository.liste();
    expect(fz).toHaveLength(8);
    const uk = await unterkunftRepository.liste();
    expect(uk).toHaveLength(4);
    const inv = (await materialRepository.uebersicht()).inventar || [];
    expect(DATENSATZ.material.artikel.every((a) => inv.some((x) => x.name === a.name && x.preis === a.preis))).toBe(true);
  });

  it("chaque type Pflicht a sa pièce contrôlée pour les quinze ; deux pièces expirent exprès (M06 30.09, M12 04.10)", async () => {
    const u = await verwaltungRepository.uebersicht();
    const pflicht = (u.dokumentTypen || []).filter((t) => t.pflicht);
    expect(pflicht.length).toBeGreaterThan(0);
    for (const m of DATENSATZ.mitarbeiter) {
      for (const t of pflicht) {
        const dok = (u.maDokumente || []).find((d) => d.mitarbeiterId === m.id && d.typId === t.id);
        expect(dok && dok.pruefung && dok.pruefung.status, `${m.testRolle} · ${t.name}`).toBe("geprueft");
      }
    }
    // 12.10.2026 · LAUF 4 — CHANGEMENT D'ATTENDU, ET SON MOTIF : le monde porte désormais les sept
    // pièces des fiches étrangères qui expirent dans la fenêtre (mesurées au staging, sol :
    // stagingPersonen.dokumentEcheancen). Ce cas parle des QUINZE : il les sépare des sept, et
    // affirme les deux listes, pour qu'aucune des deux ne puisse grossir en silence.
    const quinze = new Set(DATENSATZ.mitarbeiter.map((x) => x.id));
    const laufenAb = (u.maDokumente || []).filter((d) => d.ablaufAm <= DATENSATZ.periode.bis);
    expect(laufenAb.filter((d) => quinze.has(d.mitarbeiterId)).map((d) => [d.mitarbeiterId, d.ablaufAm]).sort())
      .toEqual([["m06", "2026-12-02"], ["m12", "2026-12-06"]]);
    expect(laufenAb.filter((d) => !quinze.has(d.mitarbeiterId)).map((d) => [d.mitarbeiterId, d.ablaufAm]).sort())
      .toEqual(DATENSATZ.stagingPersonen.dokumentEcheancen.map((e) => [e.maId, e.echeance]).sort());
  });
});

describe("§2 C · 75/75 couples homme × fonction, et les treize codes", () => {
  it("chaque homme travaille réellement ses cinq codes — Planung → Bestätigung → Durchführung → Lohn", () => {
    let couples = 0;
    for (const m of DATENSATZ.mitarbeiter) {
      const sien = new Set(W.einsaetze.filter((e) => e.name === m.name).map((e) => funktionsCode(e.funktion)));
      for (const f of m.funktionen) expect(sien.has(funktionsCode(f)), `${m.testRolle} · ${f} jamais travaillé`).toBe(true);
      couples += m.funktionen.length;
    }
    expect(couples).toBe(75);
    const codes = new Set(W.einsaetze.map((e) => funktionsCode(e.funktion)));
    expect(codes.size).toBe(FUNKTIONS_KATALOG.length);
    expect(EIN().filter((e) => e.unbestaetigt), "tout est confirmé dans la fenêtre").toHaveLength(0);
    expect(EIN().filter((e) => !e.durchgefuehrt), "tout est constaté dans la fenêtre").toHaveLength(0);
  });
});

describe("§3 D/E · les cas nommés : Krank, Urlaub, UP, Büro, nuits, dimanches, Feiertag — pour les quinze", () => {
  it("chacun des quinze a un Krank, un Urlaub, un UP et un Büro par mois ; les Zuweisungen sont celles du sol", async () => {
    const ent = kalenderEntfalten();
    for (const m of DATENSATZ.mitarbeiter) {
      for (const typ of ["krank", "urlaub", "up"])
        expect(ent.abwesenheiten.some((a) => a.maId === m.id && a.typ === typ), `${m.testRolle} · ${typ}`).toBe(true);
      for (const monat of MONATE)
        expect(W.buero.some((b) => b.maId === m.id && b.geprueft && String(b.datum).startsWith(monat)), `${m.testRolle} · Büro ${monat}`).toBe(true);
    }
    const antraege = await sGet("state:antraege", []);
    expect(antraege.every((a) => a.status === "genehmigt")).toBe(true);
    // 11.10.2026 · LAUF 4 — CHANGEMENT D'ATTENDU, ET SON MOTIF : la troisième semaine ajoute six
    // Urlaubsanträge (du 14 au 16.12), deux Krankmeldungen (M02, M12, le 14.12) et quatre
    // Unterweisungen du nouvel Auftrag (le 15.12). Le compte se lit dans le sol, jamais en dur :
    // les trente du LAUF 3 restent les trente d'avant la fin des chantiers.
    const ende = DATENSATZ.baustellenEnde;
    const anzahl = (pred) => ent.abwesenheiten.filter(pred).length;
    expect(antraege).toHaveLength(anzahl((a) => a.typ === "krank" || a.typ === "urlaub"));
    expect(antraege.filter((a) => a.von <= ende), "les trente du LAUF 3").toHaveLength(30);
    expect(antraege.filter((a) => a.von > ende).map((a) => `${a.typ}|${a.mitarbeiterId}|${a.von}|${a.bis}`).sort()).toEqual([
      "krank|m02|2026-12-14|2026-12-15", "krank|m12|2026-12-14|2026-12-14",
      ...["m01", "m03", "m05", "m07", "m08", "m13"].map((m) => `urlaub|${m}|2026-12-14|2026-12-16`)].sort());
    expect(W.schulungen).toHaveLength(anzahl((a) => a.typ === "up"));
    expect(W.schulungen.filter((x) => x.von > ende).map((x) => x.mitarbeiterId).sort()).toEqual(DATENSATZ.woche3.auftrag.team.slice().sort());
    expect(ent.schichten).toHaveLength(ORAKEL.welt.schichten);
    expect(EIN()).toHaveLength(ORAKEL.welt.schichten);
  });

  // 08.10.2026 · LAUF 3 : la fenêtre du 26.11 au 09.12 n'a aucun Feiertag, et le banc le DIT au
  // lieu de le taire. Les jours majorés se lisent dans le sol (`periode.sonntage`,
  // `zuschlaege.feiertage`), jamais en dur : une date de septembre écrite ici aurait survécu au
  // changement de fenêtre et rougi pour la mauvaise raison. La majoration FZ à 125 % — un jour
  // férié travaillé, et une nuit qui déborde sur lui — se prouve hors de ce monde, au banc ciblé
  // src/lib/__tests__/wortlaut-479-fz-125-die-nacht-auf-dem-feiertag.test.js (WELT.md §7.2).
  it("les deux dimanches, les samedis sans SZ et trois nuits sont travaillés ; aucun Feiertag dans la fenêtre — et tout est payé par la règle, jamais par un pourcentage recopié", () => {
    const tage = new Set(W.einsaetze.map((e) => isoDay(e.date)));
    // 11.10.2026 · LAUF 4 — CHANGEMENT D'ATTENDU, ET SON MOTIF. La fenêtre porte désormais un
    // troisième week-end (12 et 13.12) ; les sept chantiers sont finis depuis le 09.12, et personne
    // n'y travaille. Les jours de chantier sont ceux d'avant `baustellenEnde` : chacun de leurs
    // week-ends est travaillé, comme au LAUF 3. Après lui, AUCUN jour n'est travaillé sur les sept,
    // et le banc le dit au lieu de le taire : un week-end de la troisième semaine qui porterait une
    // Schicht serait un chantier qui ne finit pas quand le sol le dit.
    const ende = DATENSATZ.baustellenEnde;
    for (const d of DATENSATZ.periode.sonntage.filter((x) => x <= ende)) expect(tage.has(d), `dimanche ${d} travaillé`).toBe(true);
    for (const d of DATENSATZ.periode.samstage.filter((x) => x <= ende)) expect(tage.has(d), `samedi ${d} travaillé`).toBe(true);
    expect(DATENSATZ.periode.sonntage.filter((x) => x > ende), "le troisième dimanche est dans la fenêtre").toEqual(["2026-12-13"]);
    const sieben = new Set(DATENSATZ.baustellen.map((b) => b.name));
    expect(W.einsaetze.filter((e) => sieben.has(e.baustelle) && isoDay(e.date) > ende).map((e) => `${e.name} ${isoDay(e.date)}`),
      "aucune Schicht sur les sept chantiers après leur fin").toEqual([]);
    for (const d of DATENSATZ.zuschlaege.feiertage) expect(tage.has(d), `Feiertag ${d} travaillé`).toBe(true);
    expect(DATENSATZ.zuschlaege.feiertage, "la fenêtre du LAUF 3 ne porte aucun Feiertag").toEqual([]);
    expect(DATENSATZ.zuschlaege.regeln.find((r) => r.typ === "feiertag"),
      "la règle FZ reste ACTIVE : c'est le calendrier qui est vide, pas le barème").toMatchObject({ proz: 125, aktiv: true });
    const ent = kalenderEntfalten();
    expect(ent.schichten.filter((s) => s.von === "22:00" && s.bis === "06:00").map((s) => s.maId).sort()).toEqual(["m03", "m09", "m14"]);
    let summe = 0;
    for (const monat of MONATE) for (const A of W.monat[monat].rows) {
      const attendu = (ORAKEL.zuschlaege[monat] || {})[A.maId] || {};
      const je = {}; for (const [k, v] of Object.entries(A.zuschlaege || {})) je[v.name || k] = E2(v.eur);
      expect(je, `${A.maId} ${monat}`).toEqual(attendu);
      summe = E2(summe + A.zuschlagSum);
    }
    expect(summe).toBe(ORAKEL.zuschlaege.summe);
  });
});

describe("§AJ · Lohn = Statistik au centime, par chantier et par homme", () => {
  it("baustellenBasis rend les sept parts du cahier et 91 500 €", () => {
    const bs = basis(W);
    for (const key of KEYS) expect(bs.get(baustelleName(key)).lohnCt, key).toBe(ct(Z.lohnBaustelle[key]));
    expect([...bs.values()].reduce((s, r) => s + r.lohnCt, 0)).toBe(ct(91500));
  });
  it("la même masse par homme : les Lohnkosten cible de chacun des quinze, et la matrice de transport", () => {
    const je = {};
    for (const monat of MONATE) for (const A of W.monat[monat].rows) je[A.maId] = E2((je[A.maId] || 0) + A.grund + A.zuschlagSum);
    for (const m of DATENSATZ.mitarbeiter) expect(je[m.id], m.testRolle).toBe(Z.lohnJeMitarbeiter[m.id]);
    const T = transportMatrix(W);
    for (const m of DATENSATZ.mitarbeiter) for (const [, z] of Object.entries(m.zellen))
      expect(E2(T[`${m.id}|${baustelleName(z.baustelle)}`]), `${m.testRolle} → ${z.baustelle}`).toBe(z.ziel);
  });
  it("les Abzüge : cinq Vorschüsse retenus au dernier mois (n°115) et six Kraftstoff-Abzüge de 290 €, chacun au mois que le sol lui donne", async () => {
    const v = (await sonstigeAntraegeRepository.uebersicht()).antraege.filter((a) => a.typ === "vorschuss");
    expect(v).toHaveLength(5);
    expect(v.every((a) => a.status === "abgezogen")).toBe(true);
    // Décision n°7 (05.09) : les six écarts de Beleg passent par la paie ; le mois est celui du jour
    // où le Kraftstoff propose la retenue (Beleg + 3 jours). 08.10.2026 · LAUF 3 : la répartition
    // entre les deux mois ne s'écrit plus en dur (« cinq en septembre, un en octobre »). Elle se LIT
    // dans le sol, qui la calcule depuis la date du Beleg — un changement de fenêtre la déplace, et
    // un chiffre recopié aurait rougi sans rien prouver. Le total, lui, est une cible du cahier.
    const attendu = {};
    for (const m of DATENSATZ.mitarbeiter)
      for (const a of (m.abzuege || []).filter((x) => x.art === "kraftstoff"))
        attendu[a.monat] = { n: ((attendu[a.monat] || {}).n || 0) + 1, eur: E2(((attendu[a.monat] || {}).eur || 0) + a.betrag) };
    expect(Object.keys(attendu).sort(), "les deux mois de la fenêtre portent des Abzüge").toEqual([...MONATE]);
    for (const monat of MONATE) {
      const lu = (await kraftstoffRepository.lohnabzuege(monat) || []).filter((l) => l.status === "bestaetigt");
      expect(lu, `Abzüge ${monat}`).toHaveLength(attendu[monat].n);
      expect(E2(lu.reduce((s, l) => s + l.betrag, 0)), `Abzüge ${monat}`).toBe(attendu[monat].eur);
    }
    expect(Object.values(attendu).reduce((s, x) => s + x.n, 0), "six écarts de Beleg").toBe(6);
    expect(E2(Object.values(attendu).reduce((s, x) => s + x.eur, 0)), "290 € au cahier").toBe(290);
    for (const m of DATENSATZ.mitarbeiter) for (const monat of MONATE) {
      const A = W.monat[monat].rows.find((x) => x.maId === m.id);
      const erwartet = E2((m.abzuege || []).filter((x) => x.monat === monat).reduce((s, x) => s + x.betrag, 0));
      expect(E2(A.brutto - A.auszahlung), `${m.testRolle} ${monat}`).toBe(erwartet);
    }
  });
});

describe("§3 E · trente Nachweise, delta 0,00", () => {
  it("quinze hommes × deux mois : le Stundenzettel imprime exactement le Brutto", () => {
    let n = 0;
    for (const m of DATENSATZ.mitarbeiter) {
      const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
      const reihe = nachweisReihe({ name: ma.name, sd: W.sd, einsaetze: W.einsaetze, maId: m.id, monate: MONATE, ist: W.ist, merk: W.merk,
        kategorienVon: (monat) => kategorienAusDaten({ monat, ma, antraege: W.antraege, schulungen: W.schulungen, buero: W.buero, einsaetze: W.einsaetze, feiertage: W.sd.zuschlaege.feiertage, sd: W.sd }) });
      for (const d of reihe.filter((x) => x.bereich === "baustelle")) {
        const A = W.monat[d.kopf.monat].rows.find((x) => x.maId === m.id);
        expect(E2(d.lohnkosten.stdUndZulagen), `${m.testRolle} ${d.kopf.monat}`).toBe(ORAKEL.nachweis.stdUndZulagen[m.id][d.kopf.monat]);
        // 22.10, ordre de le propriétaire (15 h 05, « on bezahlt tjr 8 stunden ») : le
        // plancher est une ligne d'argent PROPRE (Lohnart 1006) — le
        // Stundenzettel l'imprime à part des heures, le Brutto la porte.
        // L'égalité s'étend donc du même terme que VT-LNS §20 ①.
        expect(Math.abs(E2(d.lohnkosten.stdUndZulagen + (d.lohnkosten.mindest || 0) - A.brutto))).toBe(0);
        n++;
      }
    }
    expect(n).toBe(30);
  });
});

describe("§4 F, §5 H/I/J · Erlös 189 300 · Kosten 130 830 par sept sources · la matrice au centime", () => {
  it("l'Erlös vient de huit Rechnungen (B03 en deux : la seconde est le Nachtrag), toutes bezahlt", () => {
    expect(W.fin.rechnungen).toHaveLength(8);
    expect(E2(W.fin.rechnungen.reduce((s, r) => s + r.betrag, 0))).toBe(189300);
    expect(W.fin.rechnungen.filter((r) => r.baustelle === baustelleName("B03"))).toHaveLength(2);
    expect(W.geld.unmatched).toHaveLength(0);
    for (const key of KEYS) expect(E2(zeile(W, key).erloes), key).toBe(Z.erloes[key]);
  });
  it("les sept sources, chacune par la porte de son domaine, et leur total", () => {
    const rollen = (kat) => [...new Set(W.kostenPositionen.filter((k) => k.kategorie === kat).map((k) => k.erstelltRolle))];
    expect(rollen("kraftstoff")).toEqual(["kraftstoff"]);
    expect(rollen("unterkunft").sort()).toEqual(["verwaltung"]);
    expect(W.kostenPositionen.filter((k) => k.quelle === "fuhrpark_kosten")).toHaveLength(23);
    expect(W.kostenPositionen.filter((k) => k.quelle === "fuhrpark_ereignis"), "la Panne est dans le ledger — comptée une fois").toHaveLength(0);
    expect(W.kostenPositionen.filter((k) => k.eigen)).toHaveLength(12);
    expect(W.kostenPositionen.filter((k) => k.erstelltRolle === "verwaltung" && !k.abgeleitet)).toHaveLength(19);
    expect(E2(W.rent.summe.kosten)).toBe(130830);
    expect(W.rent.pauschal.gesamt, "rien en Pauschal-Umlage").toBe(0);
    expect(W.rent.pauschal.nichtZugeordnet).toBe(0);
    for (const [q, b] of Object.entries(Z.kostenQuellen)) expect(ORAKEL.kosten[q], q).toBe(b);
  });
  it("Ergebnis = Erlös − Kosten chantier par chantier, la marge du cahier, B04 déficitaire", () => {
    for (const key of KEYS) {
      const z = zeile(W, key); const o = ORAKEL.statistik[key];
      expect(E2(z.kosten), `${key} Kosten`).toBe(Z.kostenJeBaustelle[key]);
      expect(E2(z.gewinn), `${key} Ergebnis`).toBe(Z.ergebnis[key]);
      expect(E2(z.lohn), `${key} Lohn`).toBe(o.lohn);
      expect(E2(z.kraftstoff), `${key} Kraftstoff`).toBe(Z.quellenJeBaustelle[key].fuel);
      expect(E2(z.material), `${key} colonne Material`).toBe(o.material);
      expect(E2(z.unterkunft), `${key} colonne Unterkunft`).toBe(o.unterkunft);
      expect(E2(z.kfz), `${key} colonne Kfz`).toBe(o.kfz);
      expect(E2(z.lohn + z.kraftstoff + z.material + z.unterkunft + z.sonstige + z.pauschalUmlage), `${key} : les colonnes font le total`).toBe(E2(z.kosten));
      expect(z.defizit, key).toBe(key === "B04");
    }
    expect(E2(W.rent.summe.gewinn)).toBe(58470);
    expect(E2((W.rent.summe.gewinn / W.rent.summe.erloes) * 100)).toBe(30.89);
    expect(W.rent.summe.defizitaer).toBe(1);
  });
  it("Kraftstoff (§5 N) : 32 Anfragen — 27 libérées et prouvées par Beleg, 4 refusées ; 8 690 € libérés, 8 400 € acceptés, 290 € d'écarts au Lohn (décision n°7 : jamais de Rückzahlung pour un écart de Beleg)", async () => {
    const fr = await sGet("state:fuelreq", {});
    const anfragen = fr.anfragen || [];
    expect(anfragen).toHaveLength(31);
    expect(anfragen.filter((a) => a.status === "abgelehnt")).toHaveLength(4);
    const frei = E2(anfragen.reduce((s, a) => s + (+a.betragFreigegeben || 0), 0));
    expect(frei).toBe(8690);
    const belege = (fr.belege || []).filter((b) => !b.geloescht);
    expect(belege).toHaveLength(27);
    expect(E2(belege.reduce((s, b) => s + (+b.belegBetrag || 0), 0))).toBe(8400);
    // Décision n°7 de le propriétaire (05.09) : un écart de Beleg vit au Kraftstoff-Konto et se règle par la
    // paie ; aucune Rückzahlung écrite (réservée aux Schichten storniert/Ausfall). Six écarts, 290 €.
    expect((fr.rueckzahlungen || []).filter((r) => r.status === "erledigt")).toHaveLength(0);
    const abz = (fr.lohnabzuege || []).filter((l) => l.status === "bestaetigt");
    expect(abz).toHaveLength(6);
    expect(E2(abz.reduce((s, l) => s + l.betrag, 0))).toBe(290);
  });
  it("Material (§5 K) : 24 sorties, six retours intacts, deux Schaden, deux Verlust — 5 950 € et les huit articles du cahier", async () => {
    const mat = await sGet("state:material", {});
    const bew = mat.bewegungen || [];
    expect(bew.filter((b) => b.typ === "ausgabe")).toHaveLength(24);
    expect(bew.filter((b) => b.typ === "verlust")).toHaveLength(2);
    // Un Verlust ne fait pas de position à part : la sortie jamais revenue reste « consommée » (material_ausgabe) ; le Schaden fait material_defekt.
    const pos = W.kostenPositionen.filter((k) => String(k.quelle || "").startsWith("material_"));
    expect(E2(pos.reduce((s, k) => s + k.betrag, 0))).toBe(5950);
    for (const key of KEYS)
      expect(E2(pos.filter((k) => k.baustelle === baustelleName(key)).reduce((s, k) => s + k.betrag, 0)), key).toBe(Z.quellenJeBaustelle[key].material);
  });
  it("Fuhrpark (§5 M) et Unterkunft (§5 O) : chaque ligne affectée à SA Baustelle, aucun Leerstand", () => {
    const kfz = W.kostenPositionen.filter((k) => k.quelle === "fuhrpark_kosten");
    expect(kfz.every((k) => W.stat.zuordnungen[k.id] && W.stat.zuordnungen[k.id].status === "manuell")).toBe(true);
    for (const key of KEYS) {
      const s = E2(kfz.filter((k) => (W.stat.zuordnungen[k.id] || {}).baustelle === baustelleName(key)).reduce((t, k) => t + k.betrag, 0));
      expect(s, `${key} Fuhrpark`).toBe(Z.quellenJeBaustelle[key].fuhrpark);
      const u = E2(W.kostenPositionen.filter((k) => k.quelle === "unterkunft" && k.baustelle === baustelleName(key)).reduce((t, k) => t + k.betrag, 0));
      expect(u, `${key} Unterkunft`).toBe(Z.quellenJeBaustelle[key].unterkunft);
    }
    expect(W.kostenPositionen.filter((k) => k.leerstand), "aucun Leerstand : les têtes couvrent la capacité").toHaveLength(0);
  });
});

describe("§4 T · B05 et B07 sont UNVOLLSTÄNDIG avant leurs Rechnungen, puis complètes", () => {
  it("à la fin de l'acte 2 (03.10) : Kosten sans Erlös, erloesFehlt, et aucun faux rouge", async () => {
    const W2 = await mondeJusqua(phaseBis("A2"));
    for (const key of ["B05", "B07"]) {
      const z = W2.rent.zeilen.find((x) => x.baustelle === baustelleName(key));
      expect(z && z.erloesFehlt, `${key} sans facture au 03.10`).toBe(true);
      expect(z.defizit, `${key} : pas de faux rouge`).toBe(false);
      expect(E2(z.kosten)).toBe(ORAKEL.vorRechnungen[key].kosten);
    }
    expect(W2.fin.rechnungen.map((r) => r.nr).sort()).toEqual(DATENSATZ.rechnungen.filter((r) => r.phase === "A1").map((r) => r.nr).sort());
    W = await mondeMitLohn(DATENSATZ.periode.bis);
  }, 300000);
  it("après l'acte 3 : B05 rend +8 614,87, B07 +6 160,27, et le Nachtrag de B03 est dans son Erlös", () => {
    expect(E2(zeile(W, "B05").gewinn)).toBe(8614.87);
    expect(E2(zeile(W, "B07").gewinn)).toBe(6160.27);
    expect(E2(zeile(W, "B03").erloes)).toBe(30600);
  });
});

// ============================================================
//  11.10.2026 · LAUF 4 — LA TROISIÈME SEMAINE ET LES JALONS, CONFRONTÉS AUX MOTEURS.
//  Chaque cas relit le monde rejoué par beforeAll (au 16.12) ou un monde rejoué à
//  un jalon, et le confronte à l'oracle du disque : jamais l'oracle à lui-même.
// ============================================================
describe("LAUF 4 · la troisième semaine (10.12 au 16.12) et les quatre jalons", () => {
  it("la troisième semaine ne pose aucun euro sur les chantiers : le Lohn, les Kosten et l'Erlös du 16.12 sont ceux du 09.12, donc ceux du cahier", () => {
    const j09 = ORAKEL.jalons[DATENSATZ.baustellenEnde];
    const bs = basis(W);
    for (const key of KEYS) expect(E2(bs.get(baustelleName(key)).lohnCt / 100), `${key} · Lohn`).toBe(j09.lohnBaustelle[key]);
    expect(E2(W.rent.summe.kosten)).toBe(j09.kosten.summe);
    expect(E2(W.rent.summe.erloes)).toBe(j09.statistik.summe.erloes);
    expect(E2(W.rent.summe.gewinn)).toBe(CAHIER_J.GESAMT.ergebnis);
    expect(W.rent.zeilen.map((z) => z.baustelle).sort(), "sept lignes de Rentabilität en 2026, pas une de plus").toEqual(DATENSATZ.baustellen.map((b) => b.name).sort());
  });

  it("la paie de décembre vit après la clôture de novembre : le Brutto de décembre grandit des seules absences payées, homme par homme", () => {
    const dez = MONATE[MONATE.length - 1];
    const j09 = ORAKEL.jalons[DATENSATZ.baustellenEnde];
    let summe = 0;
    for (const m of DATENSATZ.mitarbeiter) {
      const A = W.monat[dez].rows.find((x) => x.maId === m.id);
      const erwartet = (ORAKEL.woche3.bruttoDezember[m.id] || { delta: 0 }).delta;
      expect(E2(A.brutto - j09.bruttoJeMitarbeiter[m.id][dez]), `${m.testRolle} · Brutto de décembre, 09.12 → 16.12`).toBe(erwartet);
      summe = E2(summe + A.brutto);
    }
    expect(E2(summe - j09.bruttoJeMonat[dez])).toBe(ORAKEL.woche3.bruttoDezember.summe);
    // Et pas un euro de Schicht : le Lohn des Schichten de décembre est celui du 09.12.
    expect(E2(W.monat[dez].rows.reduce((t, A) => t + A.grund + A.zuschlagSum, 0))).toBe(j09.lohnJeMonat[dez]);
    // Témoin contraire : M12 est Teilzeit, sa Krankmeldung du 14.12 n'est pas payée (n° 64).
    expect(ORAKEL.woche3.abwesenheiten.some((a) => a.maId === "m12" && a.typ === "krank")).toBe(true);
    expect(ORAKEL.woche3.bruttoDezember.m12, "M12 : Krank non payé en Teilzeit").toBeUndefined();
  });

  it("l'Auszug, les véhicules rendus, la clôture de novembre et le nouvel Auftrag se relisent dans le monde comme l'oracle les dit", async () => {
    const w3 = await woche3Messen(W);
    expect(w3.unterkunft).toEqual(ORAKEL.woche3.unterkunft);
    expect(w3.fuhrpark).toEqual(ORAKEL.woche3.fuhrpark);
    expect(w3.monatsabschluss).toEqual(ORAKEL.woche3.monatsabschluss);
    expect(w3.auftrag).toEqual(ORAKEL.woche3.auftrag);
    const a = DATENSATZ.woche3.auftrag;
    expect(w3.auftrag.projekt.kunde, "un des Kunden semés").toBe(DATENSATZ.baustellen.find((b) => b.key === "B02").kunde);
    expect(w3.auftrag.plan.tage.every((d) => d > DATENSATZ.periode.bis && d.startsWith("2027-")), "planifié après la fenêtre, en 2027").toBe(true);
    expect(W.einsaetze.filter((e) => e.baustelle === a.name).every((e) => e.unbestaetigt && e.anr === a.anr && e.kunde === a.kunde)).toBe(true);
  });

  it("au J0 (25.11), le banc porte le plan du 26.11 que le staging porte déjà : seize Schichten planifiées, aucune confirmée, aucun euro", async () => {
    const W0 = await mondeMitLohn("2026-11-25");
    const tag = W0.einsaetze.filter((e) => isoDay(e.date) === DATENSATZ.j0Plan.bis);
    // Le compte se lit dans le sol, qui le tient de l'instantané du staging (lot K15) : seize lignes
    // au Drehbuch v3, vingt au staging, les quatre de trop défaites par le J0.
    expect(tag).toHaveLength(DATENSATZ.j0Plan.zeilenDrehbuch);
    expect(DATENSATZ.j0Plan.zeilenAmStaging - DATENSATZ.j0Plan.zeilenDrehbuch, "les quatre lignes en trop du jour 1 du LAUF 3").toBe(4);
    expect(W0.einsaetze.filter((e) => isoDay(e.date) !== DATENSATZ.j0Plan.bis), "rien d'autre au plan").toHaveLength(0);
    expect(tag.every((e) => e.unbestaetigt && !e.durchgefuehrt)).toBe(true);
    expect(E2(W0.rent.summe.lohn)).toBe(0);
    W = await mondeMitLohn(DATENSATZ.periode.bis);
  }, 300000);

  it("les quatre jalons du disque sont ceux de ce monde : rejoué au 30.11, au 05.12 et au 09.12, il rend leurs nombres", async () => {
    for (const bis of [phaseBis("A1"), phaseBis("A2"), DATENSATZ.baustellenEnde]) {
      const WJ = await mondeMitLohn(bis);
      const j = await jalonMessen(WJ, bis);
      const o = ORAKEL.jalons[bis];
      expect(j.lohnBaustelle, `${bis} · Lohn par chantier`).toEqual(o.lohnBaustelle);
      expect(j.kosten, `${bis} · Kosten par source`).toEqual(o.kosten);
      expect(j.statistik, `${bis} · Rentabilität`).toEqual(o.statistik);
      expect(j.bruttoJeMitarbeiter, `${bis} · Brutto par homme`).toEqual(o.bruttoJeMitarbeiter);
      expect(j.welt, `${bis} · la forme du monde`).toEqual(o.welt);
    }
    expect(Object.keys(ORAKEL.jalons).filter((k) => k !== "_")).toEqual(["2026-11-30", "2026-12-05", "2026-12-09", "2026-12-16"]);
    W = await mondeMitLohn(DATENSATZ.periode.bis);
  }, 300000);
});

// ============================================================
//  12.10.2026 · LAUF 4 — LE BANC DE GARDE DES DEUX AJOUTS DU 12.10.
//  Il confronte le monde rejoué à l'oracle du disque. Son rouge ne dira pas que
//  l'app a tort : il dira qu'elle a CHANGÉ, et que l'oracle doit être re-dérivé.
// ============================================================
describe("LAUF 4 · les sept jours d'hiver de K8 et le verrou du mois", () => {
  it("les sept jours d'hiver rendent ce que l'oracle dit : aucun Feiertag au monde, aucun euro, et le plan de B08 sur trois d'entre eux", async () => {
    const w = await winterTageMessen(W);
    expect(w).toEqual(ORAKEL.winterTage);
    // Les faits du calendrier allemand sont dans le sol ; le banc garde les deux qui comptent pour
    // un geste de régression : le 06.01 n'est pas férié là où vit le nouvel Auftrag, et le 24.12
    // n'est férié nulle part. La liste du monde étant vide, le moteur ne majore ni l'un ni l'autre.
    expect(w.tage["2027-01-06"].laender).toEqual(["BW", "BY", "ST"]);
    expect(w.tage["2026-12-24"].feiertagGesetzlich).toBe(false);
    for (const t of Object.values(w.tage)) expect(t.feiertagImSol).toBe(false);
  });

  it("les sept jours d'hiver ne bougent rien qu'un compteur, et pas un euro", async () => {
    // 13.10.2026 · LAUF 4 — lecture seule, huit mondes. Dérivé d'avance pour K13 et K11.
    const w = await winterJalonMessen();
    expect(w).toEqual(ORAKEL.winterJalon);
    expect(w.unveraendert.length, "les quatre jours de décembre sont identiques au 16.12").toBe(4);
    expect(w.geldUnberuehrt, "et aucun euro ne bouge sur les sept").toBe(true);
    for (const iso of w.veraendert)
      expect(w.bewegt[iso].map((d) => d.zaehler), `${iso} : seules les Schichten planifiées de 2027 entrent`).toEqual(["schichten"]);
  }, 900000);

  it("les quatre gestes décrits du sol rendent ce que l'oracle dit, et ne bougent aucun euro", async () => {
    // 13.10.2026 · LAUF 4 — ce cas ÉCRIT (Abnahmen, relecture, Austritt) : le monde est rebâti après.
    const b = await beschriebeneGestenMessen(W);
    expect(b).toEqual(ORAKEL.beschriebeneGesten);
    // Les trois faits que K5 à K7 doivent savoir avant d'écrire le 15 et le 16.12.
    expect(b.pforten.schlussrechnung.je.filter((x) => x.ergebnis === "refusé").length,
      "la relecture du Leistungszeitraum refuse pour sept factures sur huit : leur période commence dans novembre clos").toBe(7);
    expect(b.pforten.einstellung.spielbarAmBanc, "l'embauche a sa porte depuis le 31.10 (K1-M16-BAU, mitarbeiterAnlegen.js) : le banc la joue").toBe(true);
    expect(b.pforten.austritt.dieFuenfzehnUnberuehrt, "et aucun des quinze n'est touché par l'Austritt").toBe(true);
    W = await mondeMitLohn(DATENSATZ.periode.bis);
  }, 600000);

  it("le jalon quotidien complet retombe sur les quatre jalons, et aucun compteur ne décroît", async () => {
    // 13.10.2026 · LAUF 4 — ce cas rebâtit VINGT ET UN mondes (une quarantaine de secondes) : c'est
    // le prix de la seule garde qui prouve que la construction du monde est reproductible. Les deux
    // mesures passent par la même définition mais sur des mondes bâtis séparément ; si un seul
    // nombre diffère, plus rien de cet oracle ne vaut.
    const tj = await tagesJalonMessen();
    expect(tj).toEqual(ORAKEL.tagesJalon);
    expect(tj.ruecklaeufig, "aucun compteur ne décroît d'un jour au suivant").toEqual([]);
    for (const j of Object.keys(ORAKEL.jalons).filter((k) => k !== "_"))
      expect(tj.tage[j], `le jalon du ${j} se retrouve dans la table quotidienne`).toEqual(ORAKEL.jalons[j].welt);
  }, 900000);

  it("les compteurs des Schulungen et des Bürotage disent juste CHAQUE jour, pas seulement au dernier", () => {
    // 13.10.2026 · LAUF 4 — lecture pure. Un total juste en fin de fenêtre peut être faux au milieu.
    const t = tagesZaehlerMessen(W);
    expect(t).toEqual(ORAKEL.tagesZaehler);
    expect(t.summe.schulungen, "rien n'est perdu en répartissant par date").toBe(t.summe.schulungenImDepot);
    expect(t.summe.bueroTage).toBe(t.summe.bueroTageImDepot);
    expect(t.tage["2026-11-30"].schulungen.kumuliert, "au 30.11 l'écran montre zéro Schulung, pas dix-neuf").toBe(0);
  });

  it("la semaine de 2027 porte ses vingt Schichten et pas un euro de 2026", async () => {
    // 13.10.2026 · LAUF 4 — lecture pure : ce cas n'écrit rien et ne rebâtit pas le monde.
    const w = await woche2027Messen(W);
    expect(w).toEqual(ORAKEL.woche2027);
    expect(w.inhalt.schichten, "vingt Schichten planifiées").toBe(20);
    expect(w.inhalt.durchgefuehrt, "aucune constatée").toBe(0);
    expect(w.nullEuro.ausDemZustand.brutto, "zéro euro, même en demandant janvier 2027").toBe(0);
    expect(w.nullEuro.ausDemJahr.neueBaustelleHatZeile, "et aucune ligne de Rentabilität pour le nouveau chantier").toBe(false);
  }, 300000);

  it("chaque porte qui écrit de l'argent rend, dans le mois clos, ce que l'oracle dit", async () => {
    // 13.10.2026 · LAUF 4 — ce cas ÉCRIT sur les portes qui n'ont pas de verrou : monde rebâti après.
    const f = await verriegelungFamilieMessen(W);
    expect(f).toEqual(ORAKEL.verriegelungFamilie);
    // Les deux faits que la phase F doit savoir, et que le propriétaire tranchera sur la famille entière.
    expect(f.klassen.ohneVerriegelung.pforten, "confirmer une Schicht et réécrire une semaine du mois clos passent, écriture prouvée")
      .toEqual(["bestaetigung", "planung"]);
    expect(f.summe.nichtBeweisbar, "aucune ligne « accepté sans rien écrire »").toBe(0);
    expect(f.summe.beidseitigAbgelehnt, "aucun refus qui vaudrait aussi dans le mois ouvert").toBe(0);
    expect(f.pforten.durchfuehrungMitGrund.imGeschlossenen.ergebnis, "la Durchführung a une porte de service, motivée").toBe("accepté");
    W = await mondeMitLohn(DATENSATZ.periode.bis);
  }, 300000);

  it("la paie rend une ligne par homme qui travaille, pas une par fiche du staging", async () => {
    // 13.10.2026 · LAUF 4 — le monde porte 120 fiches, l'écran Lohn ne doit pas en montrer 120.
    const z = lohnZeilenMessen(W);
    expect(z).toEqual(ORAKEL.lohnZeilen);
    expect(z.stammdaten, "120 fiches en Stammdaten").toBe(120);
    for (const m of MONATE) {
      expect(z.monate[m].zeilen, `${m} : quinze lignes, pas cent vingt`).toBe(15);
      expect(z.monate[m].ohneSatz, `${m} : personne sans Stundenlohn dans la paie`).toBe(0);
    }
  });

  it("la décision du 12.10 est tenue : aucun geste d'argent NOUVEAU de K7 ne contredit le sol", () => {
    // 12.10.2026 · LAUF 4 — le propriétaire a tranché : mon sol fait foi, K7 déplace ses gestes d'argent
    // hors de la fenêtre. Ce cas LIT ses sept fichiers (il ne joue rien) et compare à ce que
    // l'oracle a mesuré le jour de la décision. DEUX états sont justes, et les deux sont verts :
    // les gestes connus sont encore là (K7 n'a pas bougé), ou il n'y en a plus (il a bougé). Rouge
    // seulement si un geste d'argent NOUVEAU paraît : le banc le nomme alors par son id et son
    // fichier, et c'est le seul signal qui doit réveiller quelqu'un.
    const k = k7KonfliktLesen();
    const bekannt = new Set(ORAKEL.k7Konflikt.bekannt);
    for (const g of [...k.gesten, ...k.ausserhalb]) {
      expect(bekannt.has(g.id),
        `geste d'argent nouveau dans ${g.datei} : ${g.id} (${g.baustelle} le ${g.tag}, ${g.tor}) · ${g.grund}`).toBe(true);
    }
    // Et le sol, lui, ne bouge pas : rien sur B01 à B07 après le 09.12, B08 travaillé en 2027.
    expect(DATENSATZ.woche3.k7Entscheidung.entschieden).toBe("mon sol fait foi, K7 déplace");
    expect(k.anzahl <= ORAKEL.k7Konflikt.anzahl,
      `K7 a ${k.anzahl} gestes d'argent qui contredisent le sol, l'oracle en connaissait ${ORAKEL.k7Konflikt.anzahl}`).toBe(true);
  });

  it("les six gestes du verrou que le Drehbuch joue le 16.12 rendent ce que l'oracle dit, et le septième le prouve par le contraire", async () => {
    // Ce cas CLÔT, ROUVRE, RATTACHE et RETIRE : il joue sur le monde en place, puis le monde est rebâti.
    const v = await verriegelungMessen();
    expect(v).toEqual(ORAKEL.monatsverriegelung);
    // Les trois faits que la phase F doit savoir avant d'écrire le 16.12.
    expect(v.endetImGeschlossenenMonat.ergebnis, "classe A du 12.10, non corrigée avant le test (décision de le propriétaire)").toBe("accepté");
    // 28.10.2026 · EXT-05b — ASSERTION ADAPTÉE, datée : l'Inhaber a décidé (28.10.2026, Koordinator
    // PR #6) qu'une facture se rattache AUSSI dans un mois de paie clos — elle ne change aucun
    // salaire — et que le geste se NOTE. Le témoin ne prouve donc plus un refus : il prouve le
    // Vermerk. Avant : « la même porte refuse un DÉBUT dans le mois clos » (toBe("refusé")).
    expect(v.beginntImGeschlossenenMonat.ergebnis, "un DÉBUT dans le mois clos passe (Inhaber-Entscheid 28.10.2026)").toBe("accepté");
    expect(v.beginntImGeschlossenenMonat.vermerk, "… et la Zuordnung note novembre clos").toEqual(["2026-11"]);
    expect(v.vermerkImDepot, "le geste 3 (FIN dans novembre clos) est noté de même").toEqual(["2026-11"]);
    expect(v.serverFunktion.monatImText, "classe C : aucun verrou de mois dans la fonction serveur").toBe(0);
    // Et le manque du Drehbuch : son geste 2 attend « ok » là où l'app refuse.
    expect(v.oktoberOeffnenWieImDrehbuch.drehbuchErwartet).toBe("accepté");
    expect(v.oktoberOeffnenWieImDrehbuch.ergebnis, "rien dans la semaine ne clôt octobre : la réouverture refuse").toBe("refusé");
    W = await mondeMitLohn(DATENSATZ.periode.bis);
  }, 300000);
});

describe("LAUF 4 · les neuf gestes des sept jours d'hiver", () => {
  it("chaque geste de régression de K8 rend ce que l'oracle dit : semaines ISO, catégories, passage d'année, verrou du mois", async () => {
    // Ce cas ÉCRIT (Urlaub repris, Lohn freigegeben, décembre clos) : le monde est rebâti après.
    const g = await winterGesteMessen(W);
    expect(g).toEqual(ORAKEL.winterGesten);
    // Les deux faits que la prose de K8 attend et que l'app ne donne pas d'elle-même.
    expect(g["2026-12-24"].feiertageImSol, "ni le 25 ni le 26.12 ne sont fériés dans ce monde").toEqual([]);
    expect(g["2027-01-04"].urlaub.uebernommen, "le passage d'année ne reporte pas le reste de l'année").toBe(0);
    // Et celui qu'elle donne : le verrou du mois refuse, en nommant le mois.
    expect(g["2027-01-07"].ergebnis).toBe("refusé");
    W = await mondeMitLohn(DATENSATZ.periode.bis);
  }, 300000);
});

describe("LAUF 4 · les sept échéances de document des fiches étrangères", () => {
  it("les sept pièces mesurées au staging sonnent chacune une fois à la Verwaltung, et les deux des quinze avec elles", async () => {
    // Ce cas ENVOIE les avis : il joue sur le monde en place, puis le monde est rebâti.
    const a = await dokumentAblaufMessen(W, DATENSATZ.periode.bis);
    expect(a).toEqual(ORAKEL.dokumentAblauf);
    expect(a.fremdeFichen.anzahl).toBe(DATENSATZ.stagingPersonen.dokumentEcheancen.length);
    expect(a.welt.je.map((x) => x.maId)).toEqual(["m06", "m12"]);
    // Témoin contraire : un avis de plus ou de moins serait un défaut à la phase F.
    expect(a.avisGesamt).toBe(a.fremdeFichen.anzahl + a.welt.anzahl + a.sonstige.anzahl);
    W = await mondeMitLohn(DATENSATZ.periode.bis);
  }, 300000);
});

describe("le monde est rejouable", () => {
  it("kalenderEntfalten est pur, la fenêtre est celle du cahier, les trois actes et les trois Abschnitte", () => {
    expect(JSON.stringify(kalenderEntfalten())).toBe(JSON.stringify(kalenderEntfalten()));
    const tage = EIN().map((e) => isoDay(e.date)).sort();
    expect(tage[0] >= KALENDER.von && tage[tage.length - 1] <= KALENDER.bis).toBe(true);
    // 11.10.2026 · LAUF 4 — CHANGEMENT D'ATTENDU, ET SON MOTIF : la fenêtre passe à vingt et un
    // jours (concept LAUF 4, §12 décision 1) et la troisième semaine est l'acte A4. Les trois actes
    // du LAUF 3 restent ce qu'ils étaient, et l'acte 3 finit le jour où finissent les chantiers. Les
    // trois Leistungsabschnitte ne bougent pas : la troisième semaine ne porte aucune Schicht des
    // sept chantiers, donc aucun LN nouveau.
    expect(PHASEN.map((p) => p.id)).toEqual(["A1", "A2", "A3", "A4"]);
    expect(ABSCHNITTE).toHaveLength(3);
    expect(PHASEN[0].von).toBe(DATENSATZ.periode.von);
    expect(phaseBis("A3")).toBe(DATENSATZ.baustellenEnde);
    expect(ABSCHNITTE[ABSCHNITTE.length - 1].bis).toBe(DATENSATZ.baustellenEnde);
    expect(PHASEN[PHASEN.length - 1].bis).toBe(DATENSATZ.periode.bis);
    expect(DATENSATZ.periode.tage).toBe(21);
  });
  it("weltBauen() est idempotent", async () => {
    const a = await weltBauen(); const b = await weltBauen();
    expect(Object.keys(b.ids.mitarbeiter)).toEqual(Object.keys(a.ids.mitarbeiter));
    expect(b.ids.rechnungen).toEqual(a.ids.rechnungen);
    expect(b.ids.dokumente.length).toBe(a.ids.dokumente.length);
    W = await mondeMitLohn(DATENSATZ.periode.bis);
    expect([...basis(W).values()].reduce((s, r) => s + r.lohnCt, 0)).toBe(ct(91500));
  }, 300000);
});

// ============================================================
//  REP.1 DANS LE MONDE — la serrure du TÜV aux DEUX portes de la Zuordnung
//
//  31.10.2026 · train r363.4s. REP.1 (`cf332e112`, décision de l'Inhaber
//  « REP.1 an beiden Zuordnungstüren ») est arrivée par le train, et la
//  WELT EST PLUS VIEILLE QU'ELLE : deux des huit véhicules portent un TÜV
//  qui expire DANS la fenêtre — exprès, les chaînes T10 ⑤ et ⑥ du Drehbuch
//  s'appuient dessus (ancres `fuhrpark-tuev`, `fuhrpark-nachuntersuchung`).
//  Jusqu'ici AUCUNE clause du monde ne mesurait la serrure : elle se
//  manifestait seulement en JETANT au milieu de la pose (étape ⑤) dès qu'un
//  rebâti tombait après le 03.12. Le monde couvre donc REP.1 lui-même
//  désormais, aux DEUX portes, au mot près.
//
//  Les jours viennent du SOL (`tuevBis` du véhicule, `berlinTagPlus`) :
//  jamais un « aujourd'hui » réel, jamais `toISOString` pour un jour.
// ============================================================
describe("REP.1 · le TÜV périmé ferme les deux portes de la Zuordnung", () => {
  /** Minuit LOCAL d'un jour calendaire, par ses trois nombres. */
  const tagUhr = (tag) => { const [j, m, t] = tag.split("-").map(Number); return new Date(j, m - 1, t); };
  const SPERRE = "TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden (erst neuen TÜV eintragen)";

  // Le J0 n'est pas un littéral choisi ici : c'est le stand du SEMIS DE SEPTEMBRE, le
  // même fichier et le même mot que `generieren.mjs` exige (l. 322). Sans cette clause,
  // n'importe quel jour antérieur au premier TÜV périmé rendrait le banc vert, et la
  // constante aurait pu dériver loin de sa source sans que rien ne le dise.
  it("WELT_J0 est le stand du semis de septembre, lu dans WELT-D0-DUMP.json", () => {
    const dump = JSON.parse(readFileSync(new URL("../../../../docs/AUTOPILOT/VT2609/WELT-D0-DUMP.json", import.meta.url), "utf8"));
    const tagImStand = (/(\d{4}-\d{2}-\d{2})/.exec(String(dump.stand)) || [])[1];
    expect(tagImStand, `le stand « ${dump.stand} » ne nomme pas de jour`).toBeTruthy();
    expect(WELT_J0).toBe(berlinTag(tagImStand));
    // et il précède bien la fenêtre : le stock est posé AVANT que le monde ne joue.
    expect(WELT_J0 < DATENSATZ.periode.von).toBe(true);
  });

  it("un véhicule du monde dont le TÜV est périmé est refusé par `zuordnen` ET par `zuordnungPeriodeSpeichern`, au mot près", async () => {
    // Le véhicule le plus tôt périmé du SOL, et la preuve qu'il expire DANS la fenêtre.
    const fzSol = [...DATENSATZ.fahrzeuge].sort((a, b) => String(a.tuevBis).localeCompare(String(b.tuevBis)))[0];
    expect(berlinTag(fzSol.tuevBis), "le SOL porte un TÜV qui expire dans la fenêtre").toBe(fzSol.tuevBis);
    expect(fzSol.tuevBis >= DATENSATZ.periode.von && fzSol.tuevBis <= DATENSATZ.periode.bis).toBe(true);

    // Le lendemain de l'expiration : le premier jour où la serrure doit mordre.
    const tagNach = berlinTagPlus(fzSol.tuevBis, 1);
    expect(tagNach > fzSol.tuevBis).toBe(true);

    const uhrVorher = new Date();
    try {
      const w = await weltBauen();
      const fahrzeugId = w.ids.fahrzeuge[fzSol.id];
      expect(fahrzeugId, `le monde porte ${fzSol.kennzeichen}`).toBeTruthy();
      // Un conducteur du monde AUTRE que le titulaire, donc porteur d'un permis valable
      // (2029-12-31) : c'est bien le TÜV qui refuse, pas le permis.
      const autre = maVon(DATENSATZ.fahrzeugZuordnung.find((z) => z.fahrzeugId !== fzSol.id).maId);

      // ① porte immédiate — `fuhrparkRepository.zuordnen` (logic.js#fahrzeugNutzungssperre).
      vi.setSystemTime(tagUhr(tagNach));
      await expect(fuhrparkRepository.zuordnen({
        fahrzeugId, mitarbeiterId: autre.id, mitarbeiterName: autre.name,
        akteur: AKTEURE.fuhrpark.name, rolle: "fuhrpark",
      })).rejects.toThrow(SPERRE);

      // ② porte par PÉRIODE — jugée sur toute la période, donc même au jour du monde
      //    l'horloge ne la sauve pas : `von` est après l'expiration. `grund` est donné
      //    pour que le chevauchement (R12 §IV) ne refuse pas AVANT la serrure.
      vi.setSystemTime(tagUhr(fzSol.tuevBis));
      await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({
        fahrzeugId, mitarbeiterId: autre.id, mitarbeiterName: autre.name,
        von: tagNach, bis: berlinTagPlus(tagNach, 3), akteur: AKTEURE.fuhrpark.name,
        grund: "Bank REP.1 — Überschneidung mit Motiv, damit die TÜV-Sperre antwortet",
        rolle: "fuhrpark",
      })).rejects.toThrow(SPERRE);

      // ③ LA CONTRE-ÉPREUVE, sans laquelle les deux premières prouveraient un refus
      //    quelconque : AU JOUR DU MONDE (J0) le TÜV tient encore, et la même porte
      //    avec le même couple ACCEPTE. La serrure mord sur la DATE, pas sur le geste.
      vi.setSystemTime(tagUhr(WELT_J0));
      expect(WELT_J0 < fzSol.tuevBis).toBe(true);
      await expect(fuhrparkRepository.zuordnen({
        fahrzeugId, mitarbeiterId: autre.id, mitarbeiterName: autre.name,
        akteur: AKTEURE.fuhrpark.name, rolle: "fuhrpark",
        grund: "Bank REP.1 — zweites Fahrzeug mit Motiv (R33)",
      })).resolves.toBeTruthy();
    } finally {
      vi.setSystemTime(uhrVorher);
    }
  }, 300000);
});
