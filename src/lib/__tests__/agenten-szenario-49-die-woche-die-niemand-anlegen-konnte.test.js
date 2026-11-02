// ============================================================
//  S49 (05.09.2026) — « AUSFALL BEZAHLT : DIE FAHRT FÄLLT, DAS BETT BLEIBT ».
//  LE SCÉNARIO EST TOMBÉ AVANT SON PREMIER GESTE.
//
//  MESURÉ À L'ÉCRAN, pas déduit du code (mesureur voie 3, 05.09, rôle
//  Einsatzleitung, clics réels et répétés sur « › » du Wochenplan) :
//      le ruban saute de « KW 37 · 07.09-13.09.26 » à « KW 53 · 28.12-03.01.27 »
//  KW38 (14.09-20.09.26) — la semaine du 17.09 sur laquelle S49 pose ses
//  quatre « Ausfallschicht bezahlt » — n'existe pas dans le plan.
//
//  Un sol manquant SE SÈME. Mais la porte pour le semer était fermée : la
//  seule porte de création d'une semaine future est la Wochen-Übersicht
//  (colonnes « ＋ KW », doctrine du n°62). Ses colonnes partaient de l'ANCRE
//  de continuité du n°412 — la dernière semaine existante si elle est dans
//  les 52 semaines. Le plan porte encore `28.12-03.01.27`, résidu du TEST 22
//  (cf. n°188) : les colonnes proposées commençaient donc au 04.01.2027 et
//  les SEIZE semaines d'ici là — KW38 comprise — n'avaient plus un bouton
//  dans toute l'application.
//
//  Second constat de la même mesure, rôle Lohnbuchhaltung : le Lohn-Monat
//  atterrissait sur « Februar 2027 » et septembre 2026 n'était PAS dans la
//  barre — le mois courant, celui du 17.09 payé, était injoignable, donc
//  inexportable (n°188 : DATEV et CSV portent sur le mois AFFICHÉ). La
//  décision du 02.09 (K-1417) l'exigeait déjà pour MonatView ; le Lohn-Monat
//  ne l'avait jamais reçue.
//
//  Ce banc rejoue les deux portes fermées, garde le n°412 vivant, et tient
//  le cœur métier du scénario : un Ausfall PAYÉ paie l'homme et ne met
//  personne sur la route.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zukunftAnker, zukunftsWochen, monatsLeiste, weekTagFor, monthKey } from "../dates.js";
import { statusWirkung } from "../lohn.js";
import { niemandVorOrt } from "../woche.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

const MO = (y, m, d) => new Date(y, m - 1, d);          // un lundi, en local
const TAG = (y, m, d) => weekTagFor(MO(y, m, d));

//  Le plan de la maison au 05.09.2026, tel que l'écran l'a montré :
//  KW32 → KW37, puis le résidu de bascule d'année.
const HEUTE = new Date(2026, 8, 5, 10, 0, 0);            // samedi 05.09.2026
const VORHANDEN = [
  TAG(2026, 8, 3), TAG(2026, 8, 10), TAG(2026, 8, 17), TAG(2026, 8, 24),
  TAG(2026, 8, 31), TAG(2026, 9, 7), TAG(2026, 12, 28),
];
const KW38 = TAG(2026, 9, 14);                            // « 14.09-20.09.26 »
const LETZTER = MO(2026, 12, 28);

describe("S49 · ① la porte de création : KW38 était injoignable", () => {
  it("⭐ le défaut d'origine, REJOUÉ — l'ancienne marche partait de l'ancre et sautait KW38", () => {
    const basis = zukunftAnker(LETZTER, HEUTE);
    expect(basis, "l'ancre tombe sur le résidu du 28.12").toEqual(MO(2026, 12, 28));
    const alt = [];
    for (let k = 1; alt.length < 12 && k < 132; k++) {
      const m = new Date(basis.getTime() + k * 7 * 86400000);
      const tag = weekTagFor(m);
      if (!VORHANDEN.includes(tag)) alt.push(tag);
    }
    expect(alt[0], "la première colonne proposée était en janvier 2027").toBe(TAG(2027, 1, 4));
    expect(alt, "KW38 n'avait aucun bouton").not.toContain(KW38);
  });

  it("⭐ désormais KW38 est la PREMIÈRE colonne proposée", () => {
    const neu = zukunftsWochen({ vorhandeneTags: VORHANDEN, ab: HEUTE, anker: zukunftAnker(LETZTER, HEUTE), anzahl: 12 });
    expect(neu[0].tag, "la semaine du 17.09 s'ouvre en un clic").toBe(KW38);
    expect(neu.map((z) => z.tag)).toContain(TAG(2026, 9, 21));
  });

  it("② une semaine déjà au plan n'est jamais proposée deux fois", () => {
    const neu = zukunftsWochen({ vorhandeneTags: VORHANDEN, ab: HEUTE, anker: LETZTER, anzahl: 12 });
    for (const tag of VORHANDEN) expect(neu.map((z) => z.tag)).not.toContain(tag);
    expect(new Set(neu.map((z) => z.tag)).size, "ni deux fois la même").toBe(neu.length);
  });

  it("③ la CONTINUITÉ après l'ancre survit au trou — au moins une colonne", () => {
    const neu = zukunftsWochen({ vorhandeneTags: VORHANDEN, ab: HEUTE, anker: LETZTER, anzahl: 12 });
    expect(neu.map((z) => z.tag), "le lendemain de la semaine de bascule reste offert")
      .toContain(TAG(2027, 1, 4));
    expect(neu.length).toBe(12);
  });

  it("④ n°412 tenu : un tag égaré en 2078 ne déporte plus rien en 2078", () => {
    const anker = zukunftAnker(MO(2078, 2, 28), HEUTE);
    expect(anker, "l'ancre revient au lundi courant").toEqual(MO(2026, 8, 31));
    const neu = zukunftsWochen({ vorhandeneTags: VORHANDEN, ab: HEUTE, anker, anzahl: 12 });
    expect(neu.every((z) => z.monday.getFullYear() === 2026), "tout reste en 2026").toBe(true);
    expect(neu[0].tag, "et la première proposée reste KW38").toBe(KW38);
  });

  it("⑤ un plan vide propose quand même le futur, à partir de la semaine où l'on vit", () => {
    const neu = zukunftsWochen({ vorhandeneTags: [], ab: HEUTE, anker: zukunftAnker(null, HEUTE), anzahl: 3 });
    expect(neu.map((z) => z.tag)).toEqual([TAG(2026, 8, 31), TAG(2026, 9, 7), TAG(2026, 9, 14)]);
  });

  it("⑥ ⭐ le changement d'heure ne décale plus un lundi sur un dimanche", () => {
    // Une semaine ne dure pas toujours 168 h : fin octobre elle en dure 169.
    // L'ancienne marche en millisecondes proposait « 25.10-31.10.26 » — un
    // DIMANCHE présenté comme un lundi, donc une semaine créée de travers.
    const neu = zukunftsWochen({ vorhandeneTags: [], ab: HEUTE, anker: null, anzahl: 20 });
    for (const z of neu) {
      expect(z.monday.getDay(), `${z.tag} doit être un lundi`).toBe(1);
      expect(z.monday.getHours(), `${z.tag} doit être à minuit`).toBe(0);
    }
    expect(neu.map((z) => z.tag), "la semaine du 26.10 est bien celle du 26").toContain(TAG(2026, 10, 26));
    expect(neu.map((z) => z.tag)).not.toContain("25.10-31.10.26");
  });
});

describe("S49 · ⑥ la barre du Lohn-Monat : le mois où l'on vit s'ouvre", () => {
  //  Le plan mesuré le 05.09 : rien en septembre 2026, des journées jusqu'en
  //  février 2027 — la barre atterrissait donc sur « Februar 2027 ».
  const MIT_DATEN = ["2026-08", "2026-12", "2027-01", "2027-02", "2027-03"];

  it("⭐ le défaut d'origine, REJOUÉ — septembre 2026 n'était pas dans la barre", () => {
    expect(MIT_DATEN, "l'ancienne barre = les seuls mois qui portent des jours")
      .not.toContain(monthKey(HEUTE));
  });

  it("⭐ le mois courant entre TOUJOURS, à sa place chronologique", () => {
    const bar = monatsLeiste(MIT_DATEN, HEUTE);
    expect(bar).toContain("2026-09");
    expect(bar).toEqual(["2026-08", "2026-09", "2026-12", "2027-01", "2027-02", "2027-03"]);
  });

  it("⑦ les mois vides du PASSÉ restent absents — on n'a pas trop ouvert", () => {
    expect(monatsLeiste(MIT_DATEN, HEUTE)).not.toContain("2026-07");
    expect(monatsLeiste([], HEUTE), "un plan vide n'ouvre que le mois d'aujourd'hui").toEqual(["2026-09"]);
  });

  it("⑧ l'ATTERRISSAGE ne bouge pas : il se décide sur les mois qui portent des données", () => {
    // La règle telle qu'elle vit dans LohnMonatView.
    const landung = (mitDaten, heute) => {
      const c = monthKey(heute);
      return mitDaten.includes(c) ? c : (mitDaten[mitDaten.length - 1] || c);
    };
    expect(landung(MIT_DATEN, HEUTE), "hier comme aujourd'hui : le dernier mois qui porte des jours").toBe("2027-03");
    expect(landung(["2026-08", "2026-09"], HEUTE), "et le mois courant dès qu'il porte des jours").toBe("2026-09");
  });

  it("⑨ un mois déjà présent n'est pas doublé", () => {
    const bar = monatsLeiste(["2026-08", "2026-09"], HEUTE);
    expect(bar).toEqual(["2026-08", "2026-09"]);
  });
});

// ------------------------------------------------------------
//  ⑩ LE CŒUR DU SCÉNARIO, CÔTÉ RÈGLE : « die Fahrt fällt, das Bett bleibt ».
//  Ces deux réponses opposées au MÊME statut sont tout l'objet de S49 — et
//  elles doivent rester opposées.
// ------------------------------------------------------------
describe("S49 · ⑩ Ausfall bezahlt : payé, et personne sur la route", () => {
  it("l'homme est payé sans avoir travaillé — la journée compte", () => {
    const w = statusWirkung("Ausfallschicht bezahlt");
    expect(w.zaehlt, "les heures planifiées comptent").toBe(true);
    expect(w.lohn, "le 17.09 est payé").toBe(true);
    expect(w.fuel, "mais aucun carburant n'est dû").toBe(false);
  });

  it("et personne n'est allé sur place — donc aucun trajet ne se propose", () => {
    expect(niemandVorOrt("Ausfallschicht bezahlt"), "payé n'est pas présent").toBe(true);
    expect(niemandVorOrt("Storniert")).toBe(true);
    expect(niemandVorOrt(""), "une journée normale, elle, a bien lieu").toBe(false);
  });

  it("les deux règles ne se confondent pas : payer n'est pas être là", () => {
    expect(statusWirkung("Ausfallschicht bezahlt").lohn).toBe(true);
    expect(niemandVorOrt("Ausfallschicht bezahlt")).toBe(true);
    expect(statusWirkung("Ausfallschicht unbezahlt").lohn).toBe(false);
  });
});

// ------------------------------------------------------------
//  ⑪ KETTE — les deux écrans lisent bien ces deux portes.
// ------------------------------------------------------------
describe("S49 · ⑪ KETTE — les écrans lisent les portes réparées", () => {
  it("la Wochen-Übersicht propose ses colonnes par `zukunftsWochen`, ancre du n°412 comprise", () => {
    expect(APP).toContain("const basis=zukunftAnker(letzter,today0());");
    expect(APP).toContain("zukunftsWochen({vorhandeneTags:vorhanden,ab:today0(),anker:basis,anzahl:zukunftN})");
    expect(APP, "l'ancienne marche depuis l'ancre est retirée")
      .not.toContain("const m=new Date(basis.getTime()+k*7*86400000);");
  });

  it("le Lohn-Monat construit sa barre par `monatsLeiste`", () => {
    expect(APP).toContain("monatsLeiste(lohnMonateMitDaten,new Date())");
    expect(APP, "et son atterrissage reste sur les mois qui portent des données")
      .toContain("lohnMonateMitDaten.includes(c)?c:(lohnMonateMitDaten[lohnMonateMitDaten.length-1]||c)");
  });
});
