// ============================================================
//  Q1 (13.12.2026) — CONTRE-AUDIT DU CONCEPT, CHAPITRE 3 « LA BOUCLE GÉNÉRALE » (lignes #25 à #50 du tableau).
//  Un `it` par ligne du tableau : il exécute le code réel (fonctions pures des modules Zwilling, producteurs réels des
//  sources de la file, `entscheidungen(welt)`), et affirme le comportement que la ligne du concept exige.
//  Quand la ligne n'est tenue qu'en partie, le test fige ce qui EXISTE et nomme l'écart (« ÉCART constaté ») : il rougira
//  le jour où l'écart sera comblé, et devra alors être réécrit pour affirmer l'exigence complète.
//  Aucune clé n'est allumée : les fonctions appelées sont pures (les écrans sous clé sont prouvés par leurs propres bancs,
//  cités dans le rapport). Monde INVENTÉ (hotfix-kette-1213.welt.js : aucun nom réel). Aucune donnée de paie ni de santé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as W from "./hotfix-kette-1213.welt.js";
import { leererTag, setDurchfuehrung, setBestaetigungsTor, weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { entscheidungen } from "../../../lib/entscheidungen.js";
import { fahrzeugTuevQuelle, fuehrerscheinQuelle } from "../../../lib/vorschau/fuhrpark.js";
import { GLIEDER, BEDINGUNGEN, ketteRechnen, bedingungenMessen, bedingungsEinsaetze } from "../stundenKette.js";
import { wocheMessenVoll, ketteVoll, sollJeGliederVoll, profilSollAusGesamt } from "../leitstand/kette.js";
import { profilZieleVoll } from "../leitstand/ziele.js";
import { ausnahmen } from "../leitstand/ausnahmen.js";
import { leitstandRechnen } from "../leitstandPremium/modell.js";
import { schichtWeg, ketteWahrMessen, ketteWahrRechnen, bedingungenWahr, zukunftSchichten, zeitraum } from "../kettePremium/wahrheit.js";
import { premiumSchichten, premiumDrill } from "../conceptReste/premium.js";
import { planSchichten } from "../conceptReste/plan.js";
import { stundenFuerFakt, nachEffektSortieren, mitStunden } from "../conceptReste/effekt.js";
import { querWirkung, gesamtZiel } from "../reglerPremium/modellVoll.js";

const R1 = (x) => Math.round(x * 10) / 10;
const Z = zeitraum(W.HEUTE);                                     // KW 49–50 échues ; 4 semaines à venir
const ZUK = () => zukunftSchichten(W.zukunft(), Z.zukunft);      // Schichten à venir (14.12.–10.01.)
const MAG = () => ({ ...W.erfasst(), ln: W.lnState() });         // une semaine réellement relevée
const wahr = (q = MAG()) => ketteWahrRechnen(ketteWahrMessen(W.wochen(), { von: Z.von, bis: W.HEUTE, ...q }));
const isoVon = (week, e) => { const d = dayDate(week.monday, e.tag); return d ? isoDay(d) : null; };
/** Heures du plan échu, calculées indépendamment de la chaîne (la vérité de référence du banc). */
function planEchu(pred) {
  let h = 0;
  for (const w of W.wochen()) for (const e of weekEinsaetze(w)) {
    const iso = isoVon(w, e);
    if (!iso || iso < Z.von || iso > W.HEUTE) continue;
    const s = (Number(e.net) || 0) / 60;
    if (s > 0 && pred(e)) h += s;
  }
  return R1(h);
}
const SA = (w, d) => `${w}-A-${d}`;                              // sid du chantier A, jour d (welt)
const PERS_A0 = "Mitarbeiter A01 (erfunden)";
const BST_A = W.BAUSTELLEN.A;

beforeAll(() => { setBestaetigungsTor(W.bestaetigungsTor()); setDurchfuehrung({}); });
afterAll(() => { setBestaetigungsTor(null); setDurchfuehrung({}); });

/** La file réelle : `entscheidungen(welt)` sur des sources posées comme leurs producteurs les posent. */
const file = (welt) => entscheidungen({ jetzt: W.JETZT, ...welt }).filter((f) => !f.nichtGemessen);

describe("Q1 · Audit A · Chapitre 3 — La boucle générale", () => {
  // ------------------------------------------------------------------ Soll général
  it("#25 · § 3 — Soll général fixé tout en haut : le Soll « gesamt » descend aux maillons 5–7 seulement (rang 4) ; 2–4 restent au Startwert", () => {
    const soll = sollJeGliederVoll([{ ziel: "gesamt", wert: 0.9, einheit: "anteil" }], {});
    for (const nr of [5, 6, 7]) expect(soll[nr]).toMatchObject({ quelle: "gesamt", wert: 0.9, rang: 4 });
    for (const nr of [2, 3, 4]) expect(soll[nr].quelle).toBe("start");          // ÉCART constaté : non dérivés du Soll général
    const g = gesamtZiel({ 3: [0.95, 0.96], 5: [0.86, 0.88] }, [{ ziel: "gesamt", wert: 0.9, einheit: "anteil" }]);
    expect(g).toMatchObject({ bis: 5, ist: 0.88, soll: 0.9, quelle: "leitung" });
    expect(g.gapPkt).toBeCloseTo(-2, 5);
  });

  // ------------------------------------------------------------------ les 7 maillons
  it("#26 · § 3 — Maillon 1 « Soll LV, par projet et par fonction » : l'enveloppe du projet (LV, sinon Soll par fonction additionné) au prorata de la semaine, « geschätzt » ; aucun détail par fonction", () => {
    const tage = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`s-${i}`) })); tage[0].uhrzeit = "06:00-14:00";
    const week = { tag: "KW50-q1", monday: "2026-12-07", blocks: [{ titles: ["Baustelle Q", "", "", "", "", "", ""], days: tage,
      pers: [{ perDay: { 0: { gemeldet: "Person Q (erfunden)", funktion: "150" } } }] }] };
    const P = { id: "pq", titel: "Projekt Q", baustellen: ["Baustelle Q"], zeitraum: { von: "2026-12-07", bis: "2026-12-18" }, sollStunden: { 150: 60, 100: 20 } };
    const g1 = wocheMessenVoll(week, { bis: "2026-12-13", projekte: [P] }).jeProjekt["Projekt Q"].glieder[1];
    expect(g1).toMatchObject({ stunden: 40, geschaetzt: true, vertrag: true, quelle: "Soll je Funktion (Projekt), anteilig je Woche" });
    expect(Object.keys(g1)).not.toContain("jeFunktion");                         // ÉCART constaté : les fonctions sont additionnées
    // la « Kette der Stunde » (clé stundenkette / fix wahrheit) mesure, elle, le maillon 1 sur le PLAN seul
    expect(wahr().glieder[0].quelle).toBe("Wochenplan (alle Schichten, auch Ausfälle)");
  });

  it("#27 · § 3 — Maillon 2 « heures posées dans le Wochenplan » : Ist = Schichten qui comptent ; la perte = les stornierte (20 h)", () => {
    const k = wahr();
    expect(k.glieder[1].stunden).toBe(planEchu((e) => geplanteSchicht(e)));
    expect(k.glieder[1].verlust).toBe(20);
    expect(k.glieder[1].verlust).toBe(R1(k.glieder[0].stunden - k.glieder[1].stunden));
  });

  it("#28 · § 3 — Maillon 3 « Schichten confirmées par l'employé » : la perte = les Schichten non confirmées (chantier E, 67,2 h)", () => {
    const k = wahr();
    expect(k.glieder[2].verlust).toBe(planEchu((e) => geplanteSchicht(e) && e.unbestaetigt === true));
    expect(k.glieder[2].verlust).toBe(67.2);
  });

  it("#29 · § 3 — Maillon 4 « constatées durchgeführt » : constat, Ist-Zeit, présence ou LN ; « nicht durchgeführt » = perte ; sans constat = offen ; titulaire Einsatzleitung seule (Sakra absent)", () => {
    const k = wahr();
    expect(k.glieder[3]).toMatchObject({ gemessen: true, verlust: 16 });                  // deux Schichten « nicht durchgeführt »
    expect(k.glieder[3].offen).toBeGreaterThan(0);                                          // pas encore constaté : jamais une perte
    const ohne = wahr({ durch: null, ist: null, anwesen: null, ln: null });
    expect(ohne.glieder[3]).toMatchObject({ gemessen: false, verlust: 0, status: "nicht_gelesen" });
    expect(GLIEDER[3].profil).toBe("einsatzleiter");
    expect(GLIEDER.some((g) => /sakra/i.test(g.profil))).toBe(false);                     // ÉCART constaté
    const sch = premiumSchichten({ weeks: W.wochen(), lnState: W.lnState(), ...W.erfasst() }, { wahr: true });
    const dr = premiumDrill(4, { schichten: sch, faelle: [], heute: W.HEUTE, von: Z.von });
    expect(dr.verlustPlan).toBe(16);
    expect(dr.profile.map((p) => p.profil)).toEqual(["einsatzleiter"]);
  });

  it("#30 · § 3 — Maillon 5 « LN signé, libéré, envoyé, Rücklauf contrôlé » : un seul état binaire (akzeptiert/unterschrieben/abgeleitet) ; eingereicht et Rücklauf reçu restent « offen », jamais distingués", () => {
    const e = { block: 0, tag: 0, name: PERS_A0, id: "x", wirk: { zaehlt: true } };
    const weg = (st) => schichtWeg(e, "KWx", { durch: null, ist: { x: { von: "06:00", bis: "14:00" } }, anwesen: null, ln: st ? { "KWx|0|0": { st } } : {} })[5];
    expect(weg("akzeptiert")).toBe("ja");
    expect(weg("unterschrieben")).toBe("ja");
    for (const st of ["eingereicht", "rueckgabe_erhalten", "in_korrektur", "abgelehnt", ""]) expect(weg(st)).toBe("offen");   // ÉCART : sous-étapes non mesurées
    const k = wahr();
    expect(k.glieder[4].gemessen).toBe(true);
    expect(k.glieder[4].quelle).toBe("Leistungsnachweise");
  });

  it("#31 · § 3 — Maillon 6 « Ist-Zeit libérée, mois clos » : statut de Freigabe seul (Leitstand complet) ; « mois clos » non mesuré ; la Kette der Stunde le dit « nicht gemessen »", () => {
    const k = wahr();
    expect(k.glieder[5]).toMatchObject({ gemessen: false, status: "ohne_quelle", quelle: null });   // vue « Kette der Stunde »
    const tage = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`f-${i}`) })); tage[0].uhrzeit = "06:00-14:00"; tage[1].uhrzeit = "06:00-14:00";
    const week = { tag: "KW50-f", monday: "2026-12-07", blocks: [{ titles: ["Baustelle F", "Baustelle F", "", "", "", "", ""], days: tage,
      pers: [{ perDay: { 0: { gemeldet: "Person F (erfunden)", funktion: "150" }, 1: { gemeldet: "Person F (erfunden)", funktion: "150" } } }] }] };
    setBestaetigungsTor(null);   // semaine sans porte de Bestätigung (la porte du monde W exigerait une confirmation)
    let r;
    try { r = wocheMessenVoll(week, { bis: "2026-12-13", istState: { "KW50-f_0_0_0": { st: "ok" }, "KW50-f_0_1_0": { st: "offen" } } }); }
    finally { setBestaetigungsTor(W.bestaetigungsTor()); }
    const g6 = r.jeProjekt["Baustelle F"].glieder[6];
    expect(g6.quelle).toBe("Zeitbefund (Status der Freigabe)");
    expect(g6.stunden).toBeCloseTo(r.einsaetze[0].stunden, 5);                             // une Schicht sur deux libérée
    expect(JSON.stringify(r)).not.toMatch(/monatsabschluss|abschluss/i);                   // ÉCART : aucune lecture du mois clos
  });

  it("#32 · § 3 — Maillon 7 « consommation de l'enveloppe LV, Wirtschaftlichkeit » : Abrufe du LV (quantités) ; Wirtschaftlichkeit sans source", () => {
    const tage = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`b-${i}`) })); tage[0].uhrzeit = "06:00-14:00";
    const week = { tag: "KW50-b", monday: "2026-12-07", blocks: [{ titles: ["Baustelle B7", "", "", "", "", "", ""], days: tage,
      pers: [{ perDay: { 0: { gemeldet: "Person B7 (erfunden)", funktion: "150" } } }] }] };
    const P = { id: "p7", titel: "Projekt 7", baustellen: ["Baustelle B7"], zeitraum: { von: "2026-12-07", bis: "2026-12-18" },
      lose: [{ id: "l", positionen: [{ nr: "01.0010", einheit: "h", mengeLV: 100 }, { nr: "01.0020", einheit: "St", mengeLV: 5 }],
        abrufe: [{ datum: "2026-12-08", mengen: { "01.0010": 6, "01.0020": 3 } }] }] };
    const g7 = wocheMessenVoll(week, { bis: "2026-12-13", projekte: [P] }).jeProjekt["Projekt 7"].glieder[7];
    expect(g7).toMatchObject({ stunden: 6, quelle: "LV-Tracker (Abrufe der LN, nur Mengen)" });   // les pièces (St) ne comptent pas
    const st = profilZieleVoll("statistiker", { gelesen: true, aufgaben: [] }, { heute: W.HEUTE });
    // Z1 · HF3 (fusion) : depuis F2B (quellenF2b.js), Wirtschaftlichkeit A une source (Baustellen du plan sans projet).
    // Deux sens distincts, chacun rendu dans son cas : source non lue → « nicht_gemessen » ; source lue → mesuré ;
    // un objectif SANS source dans l'app (l'AU, données de santé) reste « nicht_messbar ».
    expect(st.ziele.find((z) => z.id === "wirtschaft")).toMatchObject({ stand: "nicht_gemessen", grund: "Die Quelle ist gerade nicht gelesen." });
    const stGelesen = profilZieleVoll("statistiker", { gelesen: true, aufgaben: [] }, { heute: W.HEUTE, quellen: { wirtschaft: { projekte: [] } } });
    expect(stGelesen.ziele.find((z) => z.id === "wirtschaft")).toMatchObject({ stand: "erreicht", faelle: 0 });
    const lohn = profilZieleVoll("lohn", { gelesen: true, aufgaben: [] }, { heute: W.HEUTE });
    expect(lohn.ziele.find((z) => z.id === "au_3t")).toMatchObject({ stand: "nicht_messbar", grund: "Gesundheitsdaten werden vom Zwilling nicht gelesen." });
    expect(wahr().glieder[6].status).toBe("ohne_quelle");                                     // Kette der Stunde : « nicht gemessen »
  });

  it("#33 · § 3 — « Le bilan referme la boucle : Soll du maillon 1, Nachtrag, planification corrigée » : seul le signal Nachtrag existe (LV-Tracker), pas dérivé du maillon 7 ; aucune correction du plan", () => {
    const pm = profilZieleVoll("projektmanager", { gelesen: true, aufgaben: [] }, { heute: W.HEUTE,
      quellen: { lv_erschoepft: [{ id: "lv:p1:los1:pos1:jetzt-erschoepft:2026-12-10" }] } });
    expect(pm.ziele.find((z) => z.id === "nachtrag_frueh")).toMatchObject({ stand: "abweichung", faelle: 1 });
    // Z1 · HF3 (fusion) : « außer LV » a une source depuis F2B (heures d'une fonction sans position au LV) — non lue ici :
    // « nicht_gemessen » (pas encore mesuré), jamais « nicht_messbar » (sans source) ni « erreicht ».
    expect(pm.ziele.find((z) => z.id === "ausser_lv")).toMatchObject({ stand: "nicht_gemessen", grund: "Die Quelle ist gerade nicht gelesen." });
    // ÉCART : aucune fonction ne lit le maillon 7 pour juger le Soll du maillon 1 ni pour corriger les semaines suivantes
    const src = ["../leitstand/kette.js", "../stundenKette.js", "../kettePremium/wahrheit.js", "../conceptReste/premium.js"]
      .map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
    expect(src).not.toMatch(/export function \w*(nachtrag|bilanzSchliesst|planKorrektur)\w*/i);
  });

  // ------------------------------------------------------------------ les conditions
  it("#34 · § 3 — « Une condition rouge = un écart compté en heures bloquées » : Kette der Stunde sur les 4 semaines À VENIR ; le Leitstand complet les compte sur la période de la chaîne (jours échus)", () => {
    const zuk = ZUK();
    const f = [{ regel: "unterkunft_fehlt", baustelle: BST_A, tag: "2026-12-14", person: PERS_A0 }];
    const h = zuk.filter((x) => x.baustelle === BST_A && x.iso === "2026-12-14" && x.e.name === PERS_A0).reduce((s, x) => s + x.stunden, 0);
    expect(h).toBeGreaterThan(0);
    expect(bedingungenWahr(f, zuk).find((b) => b.key === "unterkunft")).toMatchObject({ status: "blockiert", stunden: R1(h) });
    const bas = bedingungenMessen(f, bedingungsEinsaetze([...W.wochen(), ...W.zukunft()], W.HEUTE));
    expect(bas.find((b) => b.key === "unterkunft")).toMatchObject({ stunden: R1(h), einheit: "h" });
    // ÉCART constaté : le Leitstand complet (leitstandRechnen = vue fix2) mesure les conditions sur v.einsaetze (jours échus)
    const ls = leitstandRechnen({ weeks: [...W.wochen(), ...W.zukunft()], lnState: W.lnState() }, f, W.HEUTE, "woche");
    expect(ls.bed.find((b) => b.key === "unterkunft")).toMatchObject({ stunden: null, einheit: "Fälle" });
  });

  it("#35 · § 3 — Condition Personne en règle (Verwaltung) : un Nachweis qui expire bloque la 1re Schicht seulement (betroffen ignoré) ; ma_nicht_planbar jamais en heures", () => {
    const zuk = ZUK();
    const moi = (iso) => zuk.filter((x) => x.e.name === PERS_A0 && x.iso === iso).reduce((s, x) => s + x.stunden, 0);
    const betroffen = ["2026-12-14", "2026-12-15", "2026-12-16"].map((t, d) => ({ sid: SA("KW51-zukunft", d), name: PERS_A0, tag: t, baustelle: BST_A }));
    const F = file({ nachweisLaeuftAb: [{ title: "Nachweis Arbeitsschutz (erfunden)", id: "n1", person: PERS_A0, baustelle: BST_A, tag: "2026-12-14", frist: "2026-12-14", stand: "laeuft_ab", betroffen }],
      maNichtPlanbar: [{ title: "Mitarbeiter B01 (erfunden)", person: "Mitarbeiter B01 (erfunden)", id: "m2" }] });
    const pr = bedingungenWahr(F, zuk).find((b) => b.key === "person_regel");
    expect(pr.faelle).toBe(2);
    expect(pr.stunden).toBe(R1(moi("2026-12-14")));                                         // ÉCART : 1 Schicht sur 3
    const tous = stundenFuerFakt(F.find((x) => x.regel === "nachweis_laeuft_ab"), planSchichten(W.zukunft()), { heute: W.HEUTE });
    expect(tous.h).toBe(R1(moi("2026-12-14") + moi("2026-12-15") + moi("2026-12-16")));     // le tri par effet, lui, compte les 3
  });

  it("#36 · § 3 — Condition Personne instruite (QM) : la source réelle est un COMPTE (einweisungFehltZahl) → toujours en Fälle, jamais en heures", () => {
    const F = file({ einweisungFehlt: 2 });
    expect(F.filter((f) => f.regel === "einweisung_fehlt")).toHaveLength(1);
    expect(F.find((f) => f.regel === "einweisung_fehlt")).toMatchObject({ sid: null, baustelle: null, tag: null });
    expect(bedingungenWahr(F, ZUK()).find((b) => b.key === "einweisung")).toMatchObject({ status: "faelle", faelle: 2, stunden: null });
    // si un fait nommait sa Schicht, la conversion existe (même fonction) : c'est la source qui manque
    expect(bedingungenWahr([{ regel: "einweisung_fehlt", sid: SA("KW51-zukunft", 0) }], ZUK()).find((b) => b.key === "einweisung").status).toBe("blockiert");
  });

  it("#37 · § 3 — Condition Véhicule et conducteur (Fuhrpark) : TÜV sans Schichten desservies, permis avec `betroffen` non lu → Fälle seulement", () => {
    const jetzt = new Date(W.JETZT);
    const tuev = fahrzeugTuevQuelle({ fahrzeuge: [{ id: "f1", kennzeichen: "XX-Q1 (erfunden)", tuevBis: "2026-12-20" }], jetzt });
    expect(tuev).toHaveLength(1);
    expect(tuev[0]).not.toHaveProperty("betroffen");                                       // aucune Schicht reliée au véhicule
    const fsq = fuehrerscheinQuelle({ weeks: W.zukunft(), mitarbeiter: [{ id: "m1", name: PERS_A0 }], fuehrerscheine: { m1: {} },
      zuordnungen: [{ mitarbeiterId: "m1", fahrzeugId: "f1", von: "2026-12-01" }], jetzt });
    expect(fsq[0].betroffen.length).toBeGreaterThan(0);                                     // le producteur NOMME les Schichten
    const F = file({ fahrzeugTuevLaeuftAb: tuev, fuehrerscheinLaeuftAb: fsq });
    const b = bedingungenWahr(F, ZUK()).find((x) => x.key === "fahrzeug");
    expect(b).toMatchObject({ status: "faelle", faelle: 2, stunden: null });               // ÉCART : 0 h bloquée
  });

  it("#38 · § 3 — Condition Trajet (Fahrgemeinschaft) : fait nommé par chantier + jour → heures de toutes les Schichten de ce chantier ce jour-là", () => {
    const zuk = ZUK();
    const F = file({ fahrtNachPlanaenderung: [{ name: BST_A, baustelle: BST_A, tag: "2026-12-15", id: "fg1", stand: "fahrer_weg" }] });
    const h = zuk.filter((x) => x.baustelle === BST_A && x.iso === "2026-12-15").reduce((s, x) => s + x.stunden, 0);
    expect(bedingungenWahr(F, zuk).find((b) => b.key === "fahrt")).toMatchObject({ status: "blockiert", stunden: R1(h), faelle: 1 });
  });

  it("#39 · § 3 — Condition Logement (Unterkunft) : chantier + jour + personne → les heures de la Schicht de cette personne", () => {
    const zuk = ZUK();
    const F = file({ unterkunftFehlt: [{ title: PERS_A0, baustelle: BST_A, tag: "2026-12-16", person: PERS_A0, id: "u1" }] });
    const h = zuk.filter((x) => x.baustelle === BST_A && x.iso === "2026-12-16" && x.e.name === PERS_A0).reduce((s, x) => s + x.stunden, 0);
    expect(h).toBeGreaterThan(0);
    expect(bedingungenWahr(F, zuk).find((b) => b.key === "unterkunft")).toMatchObject({ status: "blockiert", stunden: R1(h) });
  });

  it("#40 · § 3 — Condition Matériel : « nicht erhalten » nommé (chantier, jour, personne) → heures bloquées ; deux faits sur la même Schicht ne comptent qu'une fois", () => {
    const zuk = ZUK();
    const m = { baustelle: BST_A, tag: "2026-12-17", person: PERS_A0 };
    const F = file({ nichtErhaltenGemeldet: [{ title: "Warnweste (erfunden)", id: "ne1", ...m }, { title: "Helm (erfunden)", id: "ne2", ...m }] });
    const h = zuk.filter((x) => x.baustelle === BST_A && x.iso === "2026-12-17" && x.e.name === PERS_A0).reduce((s, x) => s + x.stunden, 0);
    expect(bedingungenWahr(F, zuk).find((b) => b.key === "material")).toMatchObject({ status: "blockiert", faelle: 2, stunden: R1(h) });
  });

  it("#41 · § 3 — Condition Carburant « Tankgeld-Anfrage bloquée pour un trajet planifié » : toujours en Fälle, même reliée à une Schicht", () => {
    const F = file({ kraftstoffOffen: [{ title: "Tankgeld-Anfrage (erfunden)", id: "k1", sid: SA("KW51-zukunft", 0), baustelle: BST_A, tag: "2026-12-14" }] });
    expect(F.find((f) => f.regel === "kraftstoff_offen").sid).toBe(SA("KW51-zukunft", 0));
    expect(BEDINGUNGEN.find((b) => b.key === "kraftstoff").stunden).toBe(false);
    expect(bedingungenWahr(F, ZUK()).find((b) => b.key === "kraftstoff")).toMatchObject({ status: "faelle", stunden: null });   // ÉCART
  });

  it("#42 · § 3 — Condition Système (Administrator) : aucune règle → « nicht gemessen » (jamais un faux « in Ordnung »), aucune mesure", () => {
    expect(BEDINGUNGEN.find((b) => b.key === "system").regeln).toEqual([]);
    expect(bedingungenWahr([], ZUK()).find((b) => b.key === "system")).toMatchObject({ status: "nicht_gemessen", stunden: null });
    expect(bedingungenMessen([], []).find((b) => b.key === "system")).toMatchObject({ gemessen: false, faelle: null });
  });

  // ------------------------------------------------------------------ comment la boucle générale tient les autres
  it("#43 · § 3 — « Le Soll descend … de chaque maillon et de chaque condition » : Soll par maillon et par profil (parts du général) ; aucune condition ne reçoit de Soll", () => {
    const kette = { luecke: 30, glieder: GLIEDER.map((g, i) => ({ ...g, gemessen: i < 5, wirksam: [100, 90, 80, 80, 70][i] ?? null, verlust: [0, 10, 10, 0, 10][i] ?? 0 })) };
    const soll = sollJeGliederVoll([{ ziel: "gesamt", wert: 0.9, einheit: "anteil" }], {});
    const p = profilSollAusGesamt(kette, soll, [{ key: "einweisung", profil: "qm", stunden: 10 }]);
    expect(p.lnb.soll_h).toBe(90);                                                           // 0,9 × 100 h (Soll général → maillon 5)
    expect(p.einsatzleiter.soll_h).toBe(97);                                                 // Startwert 0,97 (pas du général)
    expect(Object.values(p).reduce((s, x) => s + x.gewicht, 0)).toBeCloseTo(1, 2);
    expect(p.qm).toMatchObject({ blockiert_h: 10, soll_h: 0 });                              // ÉCART : la condition n'a pas de Soll
    expect(Object.keys(soll).every((k) => /^[2-7]$/.test(k))).toBe(true);
  });

  it("#44 · § 3 — « L'écart remonte dans une seule unité » : tout en heures, mais deux calculs d'heures de la chaîne coexistent (Leitstand complet ≠ Kette der Stunde) et le forfait 8 h sert hors plan", () => {
    const er = W.erfasst();
    setDurchfuehrung(er.durch);
    try {
      const leit = ketteVoll(W.wochen(), { lnState: W.lnState(), bis: W.HEUTE }).kette;
      const kd = wahr({ ...er, ln: W.lnState() });
      expect(leit.luecke).not.toBe(kd.luecke);                                               // ÉCART : deux Lücken pour la même semaine
      expect(leit.luecke).toBeGreaterThan(kd.luecke);                                        // le Leitstand compte « pas constaté » comme perte
    } finally { setDurchfuehrung({}); }
    const r = profilZieleVoll("einsatzleiter", { gelesen: true, aufgaben: [{ id: "a", regel: "schicht_problem", text: "x", aktion: { view: "plan" } }] }, { heute: W.HEUTE, einsaetze: [] });
    expect(r.aktionen[0]).toMatchObject({ stunden: 8, stundenArt: "geschaetzt" });           // forfait marqué « geschätzt »
  });

  it("#45 · § 3 — « écart général = somme des pertes, rien compté deux fois, rien n'échappe » : Σ pertes affichées = Lücke = beauftragt − (Ist + offen) du dernier maillon mesuré", () => {
    for (const q of [MAG(), { durch: {}, ist: {}, anwesen: {}, ln: W.lnState() }, { durch: null, ist: null, anwesen: null, ln: null }]) {
      const k = wahr(q);
      const gem = k.glieder.filter((g) => g.gemessen);
      const letzte = gem[gem.length - 1];
      expect(R1(gem.reduce((s, g) => s + g.verlust, 0))).toBe(k.luecke);
      expect(k.luecke).toBe(R1(k.basis - letzte.stunden - letzte.offen));
      expect(k.luecke).toBeLessThanOrEqual(k.basis);
    }
    const r = ketteRechnen({ glieder: { 1: { stunden: 100 }, 2: { stunden: 95 }, 3: { stunden: 97 }, 4: { stunden: 80 } } });
    expect(r.luecke).toBe(20);                                                                // une valeur qui remonte est bornée
  });

  it("#46 · § 3 — « On descend d'un clic : écart général, maillon, projet, profil, action » : drill = perte du maillon, par Baustelle, par profil, chaque action avec sa vue", () => {
    const daten = { weeks: W.wochen(), lnState: W.lnState(), ...W.erfasst() };
    const k = wahr();
    const sch = premiumSchichten(daten, { wahr: true });
    const faelle = [{ regel: "schicht_unbestaetigt", text: "Schicht nicht bestätigt", baustelle: W.BAUSTELLEN.E, tag: "2026-12-08", verantwortlich: "teamleiter", aktion: { view: "unbest" } }];
    let geprueft = 0;
    for (const g of k.glieder.filter((x) => x.gemessen && x.nr >= 2 && x.nr <= 5 && x.verlust > 0)) {
      const dr = premiumDrill(g.nr, { schichten: sch, faelle, heute: W.HEUTE, von: Z.von });
      expect(dr.verlustPlan).toBe(g.verlust);                                                // 1er clic : le maillon
      expect(R1(dr.baustellen.reduce((s, b) => s + b.stunden, 0))).toBe(g.verlust);          // 2e : par projet, sans reste
      expect(dr.profile[0].profil).toBe(g.profil);                                           // 3e : profil
      expect(dr.profile[0].aktionen[0].view).toBeTruthy();                                   // 4e : action (porte de l'app)
      geprueft += 1;
    }
    expect(geprueft).toBe(3);
    const d3 = premiumDrill(3, { schichten: sch, faelle, heute: W.HEUTE, von: Z.von, projekt: W.BAUSTELLEN.E });
    expect(d3.profile.map((p) => p.profil)).toEqual(expect.arrayContaining(["einsatzleiter", "teamleiter"]));
  });

  it("#47 · § 3 — « Le maillon le plus faible fixe la priorité de tous les profils » : le goulot est calculé mais ne change aucun ordre (exceptions et actions triées par heures seules)", () => {
    const k = wahr();
    expect(k.engpass).toBe(3);                                                                // goulot = Bestätigt (67,2 h)
    const einsaetze = ZUK().map((x) => ({ ...x, geplant: true }));
    const faelle = [
      { id: "u", regel: "unterkunft_fehlt", text: "Unterkunft", baustelle: BST_A, tag: "2026-12-14", aktion: { view: "unterkunft" } },
      { id: "b", regel: "schicht_unbestaetigt", text: "Bestätigung", baustelle: BST_A, tag: "2026-12-15", person: PERS_A0, aktion: { view: "unbest" } },
    ];
    const aus = ausnahmen(faelle, { einsaetze });
    expect(aus[0].regel).toBe("unterkunft_fehlt");                                            // ÉCART : l'action du goulot ne passe pas devant
    expect(ausnahmen(faelle, { einsaetze, engpass: 3 })[0].regel).toBe("unterkunft_fehlt");    // un « engpass » passé est ignoré
    const r = profilZieleVoll("einsatzleiter", { gelesen: true, aufgaben: faelle }, { heute: W.HEUTE, einsaetze });
    expect(r.aktionen[0].regel).toBe("unterkunft_fehlt");
  });

  it("#48 · § 3 — « Chaque action du catalogue porte ses effets sur les autres maillons » : la table du catalogue n'a aucune colonne d'effet ; effets croisés seulement statistiques (querWirkung) et pour le remplaçant (raccord 3)", () => {
    const mig = fs.readFileSync(path.join(__dirname, "../../../../supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql"), "utf8");
    const tabelle = mig.slice(mig.indexOf("create table if not exists public.zwilling_katalog ("), mig.indexOf(");", mig.indexOf("create table if not exists public.zwilling_katalog (")));
    expect(tabelle).toMatch(/profile\s+text\[\]/);
    expect(tabelle).not.toMatch(/wirkung|effekt|glied/i);                                     // ÉCART : aucun effet porté par l'action
    const q = querWirkung({ 3: [0.9, 0.95, 0.92, 0.96], 4: [0.85, 0.9, 0.9, 0.93], 5: [0.8, 0.8, 0.85, 0.9] }, 3);
    expect(q.map((x) => x.nr)).toEqual([4, 5]);
    for (const x of q) expect(x.pkt).toBeGreaterThan(0);
    expect(querWirkung({ 3: [0.9] }, 3)).toBeNull();                                          // pas d'historique : rien d'inventé
  });

  it("#49 · § 3 — « Les trois actions du jour … triées par heures débloquées pour toute la chaîne » : ≤ 3 actions triées par heures du PLAN de la Schicht touchée ; aucune pondération par la chaîne", () => {
    const einsaetze = ZUK().map((x) => ({ ...x, geplant: true }));
    const auf = [
      { id: "1", regel: "unterkunft_fehlt", text: "eine Schicht", baustelle: BST_A, tag: "2026-12-14", person: PERS_A0, aktion: { view: "unterkunft" } },
      { id: "2", regel: "fahrt_nach_planaenderung", text: "ganzer Tag", baustelle: BST_A, tag: "2026-12-15", aktion: { view: "fahrgemeinschaft" } },
      { id: "3", regel: "kraftstoff_offen", text: "ohne Schicht", aktion: { view: "fuel" } },
      { id: "4", regel: "material_nicht_bereit", text: "eine Schicht", baustelle: W.BAUSTELLEN.C, tag: "2026-12-14", person: "Mitarbeiter C01 (erfunden)", aktion: { view: "material" } },
    ];
    const r = profilZieleVoll("einsatzleiter", { gelesen: true, aufgaben: auf }, { heute: W.HEUTE, einsaetze });
    expect(r.aktionen).toHaveLength(3);
    expect(r.aktionen[0].id).toBe("2");                                                       // le jour entier du chantier A d'abord
    expect(r.aktionen.map((a) => a.stunden)).toEqual([...r.aktionen.map((a) => a.stunden)].sort((a, b) => (b ?? -1) - (a ?? -1)));
    expect(r.aktionen.every((a) => a.stundenArt === "plan")).toBe(true);                       // heures en jeu, pas l'effet sur la chaîne
    expect(r.aktionen.find((a) => a.id === "1").stunden).toBe(8);
    // le tri des listes des modules (Kompass / Radar, effekt.js) mesure le MÊME fait autrement : une personne nommée =
    // toutes ses heures à partir du jour du fait (4 semaines) → ÉCART : deux mesures d'heures pour un même fait
    const sortiert = nachEffektSortieren(mitStunden(auf, planSchichten(W.zukunft()), { heute: W.HEUTE }));
    const allePers = R1(ZUK().filter((x) => x.e.name === PERS_A0 && x.iso >= "2026-12-14").reduce((s, x) => s + x.stunden, 0));
    expect(sortiert[0]).toMatchObject({ id: "1", imSpiel: { h: allePers, quelle: "plan" } });
    expect(allePers).toBeGreaterThan(8);
    expect(sortiert[sortiert.length - 1].id).toBe("3");                                      // heures inconnues : à la fin, jamais 0
  });

  it("#50 · § 3 — « Ce qui ne se traduit pas en heures reste dans sa propre unité » : Kraftstoff en Fälle ; un fait non relié en Fälle ; droits et qualité des données sans mesure", () => {
    const F = file({ kraftstoffOffen: 3, belegeFehlen: [{ title: "Beleg (erfunden)", id: "b1" }] });
    const k = bedingungenMessen(F, bedingungsEinsaetze(W.zukunft(), W.HEUTE)).find((b) => b.key === "kraftstoff");
    expect(k).toMatchObject({ faelle: 4, stunden: null, einheit: "Fälle" });
    const u = bedingungenMessen([{ regel: "unterkunft_fehlt" }], []).find((b) => b.key === "unterkunft");
    expect(u).toMatchObject({ faelle: 1, einheit: "Fälle", stunden: null });
    expect(bedingungenMessen([], []).find((b) => b.key === "system").einheit).toBeNull();   // ÉCART : droits non mesurés
  });
});
