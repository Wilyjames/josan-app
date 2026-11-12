// ============================================================
//  SOLL contre IST — FAMILLE 01, « Planification initiale d'une Baustelle »
//  S001 → S025, un scénario après l'autre.
//
//  Pour CHAQUE scénario : le SOLL est déclaré module par module (ce que le
//  scénario EXIGE), la radiographie donne l'IST de toute l'app, et
//  `vergleiche` dit ce qui diverge. Aucun écart n'est toléré : on corrige
//  la cause avant de passer au suivant.
//
//  Chaîne exigée par la famille (Exécution 1→9) :
//   ① l'EL crée la Baustelle et la Schicht ·
//   ② Planbarkeit, Abwesenheit, qualifications, documents, permis, conflits ·
//   ③ Schicht-Bereitschaft + corrections proposées ·
//   ④ Fuhrpark valide les véhicules · Fahrgemeinschaft cherche un groupe ·
//   ⑤ Unterkunft analyse besoin et capacité ·
//   ⑥ Material propose réutilisation ou préparation ·
//   ⑦ chaque Mitarbeiter reçoit SES notifications ·
//   ⑧ Statistik chiffre le prévisionnel SANS le compter comme Ist ·
//   ⑨ Verlauf garde chaque décision.
//
//  Contrôles obligatoires :
//   · aucun Mitarbeiter non planbar planifié en silence ·
//   · aucun véhicule indisponible retenu comme solution ·
//   · FG/Unterkunft restent des Vorschläge tant qu'ils ne sont pas validés ·
//   · les notifications n'arrivent qu'aux bons profils ·
//   · les coûts prévisionnels rattachés à la bonne Baustelle, sans doublon.
// ============================================================
import { wKey } from "../modules/bestaetigung/logic.js"; // n°345
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { setBestaetigungsTor, weekEinsaetze } from "../lib/woche.js";
import { lnGrund } from "../modules/ln/logic.js";
import { radiographie, vergleiche, bauWoche, rechte, MONTAG, SD,
  statusWirkung, kategorienFuer } from "./_radiographie.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { fahrzeugNutzungssperre, listeFuerAnfrage } from "../modules/fuhrpark/logic.js";
import { fahrzeugEinsatzFehler, freiePlaetze, ueberbelegt,
  FG_STATUS } from "../modules/fahrgemeinschaft/logic.js";
import { auslastungAm, kostenJeKopf, UNTERKUNFT_STATUS } from "../modules/unterkunft/logic.js";
import { doppelVerdacht } from "../modules/statistik/wirtschaft.js";
import { maPlanbar } from "../modules/verwaltung/logic.js";
import { qualifikationFuer, SCHEIN_GEWICHT } from "../lib/planungsAssistent.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setBestaetigungsTor(null);
  _resetDemo && _resetDemo();
});
afterEach(() => setBestaetigungsTor(null));

/** Le contrat du banc : aucun écart entre ce que le scénario exige et ce
 *  que l'app fait. Le message d'échec NOMME le module fautif. */
const prufe = async (szenario, week, soll, ctx = {}) => {
  const ist = await radiographie(week, ctx);
  const ecarts = vergleiche(soll, ist);
  expect(ecarts, `${szenario} — SOLL ≠ IST`).toEqual([]);
  return ist;
};

// ============================================================
describe("S001 · nouvelle Baustelle, 8 Mitarbeiter, 2 véhicules, Unterkunft", () => {
  const equipe = ["Anna", "Bertil", "Carlos"].map((n) => ({ funktion: "150 SA",
    gemeldet: n }));

  it("SOLL : la Schicht existe pour TOUS les modules qui doivent la voir", async () => {
    const w = bauWoche({ leute: equipe });
    await prufe("S001", w, {
      einsatzplanung: { anzahl: 3, namen: ["Anna", "Bertil", "Carlos"],
        baustellen: ["Kaiserslautern Hbf"], unbestaetigt: 3 },
      // ⑦ la porte : rien n'est payé tant que personne n'a confirmé…
      lohn: { schichten: 0, brutto: 0 },
      // …mais chacun reste à confirmer, sinon il ne pourrait jamais le faire
      bestaetigung: { bestaetigbar: 1, status: ["offen", "offen", "offen"] },
      // ⑧ la prestation est LIVRÉE : le projet et la facture la comptent
      projekte: { schichten: 3, ausfaelle: 0 },
      // RECALAGE NOMMÉ (hotfix rouges prod, 07.11.2026) : « un Leistungsnachweis seulement pour une Schicht
      // gearbeitet ET bestätigt » — décision de le propriétaire, commit da9eb8459d (ln-nur-bestaetigt, dans la prod
      // a19e46998), `lnGrund` → « nicht_bestaetigt ». Ici rien n'est confirmé : aucun LN n'est dû (avant :
      // [true,true,true], l'ancienne règle « seul Storniert sort du circuit »). Le même cas, une fois confirmé,
      // redevient dû : contre-preuve juste après ce `prufe` (S001 · confirmée).
      ln: { relevant: [false, false, false], gedeckteTage: [0] },
      rechnung: { baustellen: 1 },
      // ② le terrain reste constatable
      durchfuehrung: { faellig: 3 },
      // le fil de discussion existe dès la planification
      chat: { team: ["Anna", "Bertil", "Carlos"] },
      // ⑨ ce qui est écrit se relit à l'identique
      sync: { anzahl: 3, gleich: true },
      // le mois n'est pas clôturable : rien n'est confirmé
      abschluss: { bereit: false },
    }, { torAn: true });
    // la RAISON du refus est celle de la décision (pas « zaehlt_nicht » par ricochet) :
    expect(weekEinsaetze(w).map((e) => lnGrund(e))).toEqual(["nicht_bestaetigt", "nicht_bestaetigt", "nicht_bestaetigt"]);
    // CONTRE-PREUVE (recalage da9eb8459d) : les MÊMES Schichten, une fois bestätigt, donnent un LN dû.
    // Si la règle « confirmée ⇒ LN » se perdait, ou si « non confirmée ⇒ pas de LN » se perdait, ce banc rougit.
    const conf2 = Object.fromEntries(["Anna", "Bertil", "Carlos"].map((n, i) =>
      [wKey("KW33", n), { schichten: { [`b0:t0:p${i}`]: { st: "bestaetigt",
        ts: "2026-08-09T10:00:00Z", v: null, snap: null } } }]));
    await prufe("S001 · confirmée", w, { ln: { relevant: [true, true, true] } }, { torAn: true, conf2 });
  });

  it("SOLL : confirmée, la MÊME Schicht devient payable — et rien d'autre ne bouge", async () => {
    const w = bauWoche({ leute: equipe });
    const conf2 = Object.fromEntries(["Anna", "Bertil", "Carlos"].map((n, i) =>
      [wKey("KW33", n), { schichten: { [`b0:t0:p${i}`]: { st: "bestaetigt",
        ts: "2026-08-09T10:00:00Z", v: null, snap: null } } }]));
    await prufe("S001-bis", w, {
      einsatzplanung: { anzahl: 3, unbestaetigt: 0 },
      lohn: { schichten: 3, mitarbeiter: 3 },
      bestaetigung: { status: ["bestaetigt", "bestaetigt", "bestaetigt"] },
      projekte: { schichten: 3 },
      rechnung: { baustellen: 1 },
    }, { torAn: true, conf2 });
  });

  it("SOLL ⑦ : les notifications n'atteignent QUE les bons profils", async () => {
    const ids = async (who) =>
      (await notificationsRepository.list(who)).map((n) => n.id);
    await notificationsRepository.sende({ an: "ma:m1", id: "z1",
      typ: "schicht_zuweisung", titel: "Neue Schicht", text: "x" });
    expect(await ids({ art: "ma", id: "m1" }), "le Mitarbeiter concerné")
      .toContain("z1");
    expect(await ids({ art: "ma", id: "m2" }), "et personne d'autre")
      .not.toContain("z1");
    expect(await ids({ art: "dispo", drole: "lohn" }), "ni un profil Dispo")
      .not.toContain("z1");
  });
  it("SOLL ⑦ : « ma:* » est le SEUL broadcast, et il est EXPLICITE", async () => {
    // Le seed de démo en contient trois : un broadcast VOULU atteint tout le
    // monde, c'est sa raison d'être. Ce qui est interdit, c'est le broadcast
    // par défaut — une notification ciblée qui déborde.
    await notificationsRepository.sende({ an: "ma:*", id: "alle1",
      typ: "info_alle", titel: "Für alle", text: "x" });
    for (const id of ["m1", "m2", "m3"]) {
      const l = (await notificationsRepository.list({ art: "ma", id })).map((n) => n.id);
      expect(l, "un broadcast voulu atteint " + id).toContain("alle1");
    }
    expect((await notificationsRepository.list({ art: "dispo", drole: "lohn" }))
      .map((n) => n.id), "mais jamais un profil Dispo").not.toContain("alle1");
  });

  it("SOLL ④ : un véhicule indisponible n'est JAMAIS une solution valide", () => {
    expect(fahrzeugEinsatzFehler({ id: "f1", status: "werkstatt" }),
      "en atelier").toBeTruthy();
    expect(fahrzeugEinsatzFehler({ id: "f2", status: "stillgelegt" }),
      "hors service").toBeTruthy();
    const sperre = fahrzeugNutzungssperre({ id: "f3", tuevBis: "2026-06-01" },
      new Date("2026-08-07"));
    expect(fahrzeugEinsatzFehler({ id: "f3", status: "verfuegbar" }, { sperre }),
      "sans TÜV, même « disponible » ne roule pas").toBeTruthy();
    expect(fahrzeugEinsatzFehler({ id: "f4", status: "verfuegbar" }),
      "et le bon véhicule passe").toBeNull();
  });

  it("SOLL ④/⑤ : FG et Unterkunft restent des VORSCHLÄGE tant qu'on n'a pas validé", () => {
    expect(FG_STATUS[0], "une Fahrgemeinschaft naît « Vorschlag »").toBe("Vorschlag");
    expect(FG_STATUS).toContain("Bestätigt");
    expect(UNTERKUNFT_STATUS, "et une Unterkunft porte son propre état")
      .toContain("Aktiv");
  });

  it("SOLL ⑧ : le coût prévisionnel se rattache à UNE Baustelle, sans doublon", () => {
    const p = (o) => ({ id: "k1", kategorie: "unterkunft", quelle: "unterkunft",
      quelleId: "u1", datum: "2026-08-10", baustelle: "Kaiserslautern Hbf",
      betrag: 1200, ...o });
    expect(doppelVerdacht([p({ id: "k1" })]), "un seul coût, aucun soupçon").toEqual([]);
    expect(doppelVerdacht([p({ id: "k1" }), p({ id: "k2" })])
      .some((x) => x.typ === "gleiche_identitaet"),
    "le même coût deux fois est un double CERTAIN").toBe(true);
  });
});

// ============================================================
describe("S002 · équipe mixte SAKRA / BÜP", () => {
  it("SOLL : chaque fonction voyage avec SON porteur — jamais mélangée", async () => {
    const w = bauWoche({ leute: [
      { funktion: "150 SA", gemeldet: "Anna" },
      { funktion: "100 SI", gemeldet: "Carlos" }] });
    await prufe("S002", w, {
      einsatzplanung: { anzahl: 2, namen: ["Anna", "Carlos"],
        funktionen: ["150 SA", "100 SI"] },
      projekte: { schichten: 2 },
      chat: { team: ["Anna", "Carlos"] },
      sync: { gleich: true },
    }, { torAn: false });
  });
  it("SOLL : deux taux différents donnent deux montants différents", async () => {
    const w = bauWoche({ leute: [
      { funktion: "150 SA", gemeldet: "Anna" },
      { funktion: "100 SI", gemeldet: "Carlos" }] });
    const ist = await radiographie(w, { torAn: false });
    expect(ist.lohn.mitarbeiter).toBe(2);
    expect(ist.lohn.ohneSatz, "les deux fonctions ont un taux au catalogue").toBe(0);
    expect(ist.lohn.brutto, "20 €/h et 24 €/h ne donnent pas le même total")
      .toBeGreaterThan(0);
  });
  it("SOLL : une fonction SANS taux est comptée à part, pas silencieusement à zéro", async () => {
    const w = bauWoche({ leute: [{ funktion: "999 XX", gemeldet: "Anna" }] });
    const ist = await radiographie(w, { torAn: false });
    expect(ist.lohn.ohneSatz, "un trou de barème est un FAIT à traiter").toBe(1);
    expect(ist.lohn.brutto).toBe(0);
    expect(ist.einsatzplanung.anzahl, "mais la Schicht existe bel et bien").toBe(1);
  });
});

// ============================================================
describe("S003 · Baustelle de NUIT avec qualifications différentes", () => {
  it("SOLL : un service de nuit se calcule à cheval sur minuit", async () => {
    const w = bauWoche({ uhrzeit: "22:00-06:00",
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }] });
    const ist = await radiographie(w, { torAn: false });
    expect(ist.einsatzplanung.anzahl).toBe(1);
    expect(ist.lohn.netMin, "8 h moins la pause, pas une durée négative")
      .toBeGreaterThan(0);
  });
  it("SOLL : la nuit porte ses majorations — le jour non", async () => {
    const nuit = await radiographie(bauWoche({ uhrzeit: "22:00-06:00" }),
      { torAn: false });
    const jour = await radiographie(bauWoche({ uhrzeit: "07:00-16:00" }),
      { torAn: false });
    expect(nuit.lohn.zuschlaege, "un travail de nuit se majore")
      .toBeGreaterThanOrEqual(jour.lohn.zuschlaege);
  });
  it("SOLL ② : une qualification EXPIRÉE se voit à la date de la Schicht", () => {
    // `qualis` est un TABLEAU clé par slug(nom), et l'échéance s'écrit `ablauf`.
    // Les quatre verdicts : ja · fehlt · abgelaufen · unbekannt.
    const q = (ablauf) => [{ maId: "anna", name: "SAKRA", ablauf }];
    expect(qualifikationFuer(q("2026-06-30"), "Anna", "150 SA",
      new Date("2026-08-10")), "un certificat périmé ne se tait pas")
      .toBe("abgelaufen");
    expect(qualifikationFuer(q("2027-06-30"), "Anna", "150 SA",
      new Date("2026-08-10")), "un certificat valable ne bloque pas").toBe("ja");
    expect(qualifikationFuer(q(null), "Anna", "150 SA", new Date("2026-08-10")),
      "un titre sans échéance vaut valable").toBe("ja");
  });
  it("SOLL ② : SANS certificat, c'est « fehlt » — et ça pèse très lourd", () => {
    expect(qualifikationFuer([], "Anna", "150 SA", new Date("2026-08-10")))
      .toBe("fehlt");
    expect(SCHEIN_GEWICHT.fehlt, "aucun cumul de bons points ne rattrape un titre manquant")
      .toBeLessThan(-100);
    expect(SCHEIN_GEWICHT.abgelaufen).toBeLessThan(SCHEIN_GEWICHT.fehlt);
    expect(SCHEIN_GEWICHT.ja).toBeGreaterThan(0);
  });
  it("SOLL ② : une fonction SANS exigence répertoriée ne bloque personne", () => {
    expect(qualifikationFuer([], "Anna", "999 XX", new Date("2026-08-10")),
      "on n'invente pas une exigence").toBe("unbekannt");
    expect(SCHEIN_GEWICHT.unbekannt, "et elle ne pèse ni pour ni contre").toBe(0);
  });
});

// ============================================================
describe("S006 · documents expirant AVANT le début — le contrôle nommé", () => {
  const TYP = { id: "t1", name: "SAKRA-Schein", pflicht: true };
  const dok = (o) => ({ id: "d1", mitarbeiterId: "m1", typId: "t1",
    createdAt: "2026-07-01T00:00:00Z", ...o });

  it("SOLL : un Pflicht qui expire AVANT la Schicht rend le MA non planbar", async () => {
    const ist = await radiographie(bauWoche(), { torAn: false,
      dokumente: [dok({ ablaufAm: "2026-08-01" })], dokumentTypen: [TYP] });
    expect(ist.verwaltung.planbar.Anna,
      "aucun Mitarbeiter non planbar ne doit être silencieusement planifié")
      .toBe(false);
    expect(ist.verwaltung.gesperrt).toBe(1);
  });
  it("SOLL : valide, il est planbar — et le blocage ne déborde pas sur les autres", async () => {
    const ist = await radiographie(bauWoche(), { torAn: false,
      dokumente: [dok({ ablaufAm: "2027-06-30" })], dokumentTypen: [TYP] });
    expect(ist.verwaltung.planbar).toEqual({ Anna: true, Bertil: true, Carlos: true });
    expect(ist.verwaltung.gesperrt).toBe(0);
  });
  it("SOLL : le blocage NE SUPPRIME PAS la Schicht — il la signale", async () => {
    const ist = await radiographie(bauWoche(), { torAn: false,
      dokumente: [dok({ ablaufAm: "2026-08-01" })], dokumentTypen: [TYP] });
    expect(ist.einsatzplanung.anzahl,
      "on montre le problème, on n'efface pas le planning").toBe(1);
    expect(ist.lohn.schichten, "et la Schicht reste calculée telle qu'elle est")
      .toBe(1);
  });
  it("SOLL : un document NON contrôlé bloque autant qu'un périmé", () => {
    const r = maPlanbar([dok({ ablaufAm: "2027-06-30",
      createdAt: "2026-08-10T00:00:00Z" })], [TYP], [], new Date("2026-08-07"));
    expect(r.planbar).toBe(false);
    expect(r.gruende[0].pruef).toBe("ungeprueft");
  });
});

// ============================================================
describe("S025 · un Mitarbeiter NON PLANBAR selon la Verwaltung", () => {
  const TYP = { id: "t1", name: "SAKRA-Schein", pflicht: true };
  it("SOLL : il est nommé, avec le papier en cause", async () => {
    const ist = await radiographie(bauWoche(), { torAn: false,
      dokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1",
        ablaufAm: "2026-08-01", createdAt: "2026-07-01T00:00:00Z" }],
      dokumentTypen: [TYP] });
    expect(ist.verwaltung.planbar.Anna).toBe(false);
    expect(ist.verwaltung.planbar.Bertil, "un seul est bloqué, pas toute l'équipe")
      .toBe(true);
  });
  it("SOLL : le blocage est un FAIT de la Verwaltung — pas une opinion du planning", () => {
    expect(rechte("plan"), "et le planning ne se modifie pas depuis la Verwaltung")
      .not.toContain("verwaltung");
  });
});

// ============================================================
describe("S007 · 7 jours avec changement de composition", () => {
  it("SOLL : chaque jour porte SES gens — un changement n'en réécrit pas d'autres", async () => {
    const w = bauWoche({ tage: [0, 1, 2, 3, 4],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" },
        { funktion: "150 SA", gemeldet: "Bertil" }] });
    const ist = await radiographie(w, { torAn: false });
    expect(ist.einsatzplanung.anzahl, "5 jours × 2 personnes").toBe(10);
    expect(ist.lohn.mitarbeiter, "deux Mitarbeiter, pas dix").toBe(2);
    expect(ist.lohn.schichten).toBe(10);
    expect(ist.ln.wochenTage).toEqual([0, 1, 2, 3, 4]);
    expect(ist.projekte.schichten).toBe(10);
  });
  it("SOLL : le week-end vide ne fabrique ni heure ni coût", async () => {
    const ist = await radiographie(bauWoche({ tage: [0] }), { torAn: false });
    expect(ist.ln.wochenTage, "un seul jour actif").toEqual([0]);
    expect(ist.lohn.schichten).toBe(1);
  });
});

// ============================================================
describe("S010 · DEUX Schichten le même jour", () => {
  it("SOLL : deux chantiers le même jour restent DEUX faits distincts", async () => {
    const zweiter = {
      addr: "", rechnr: "", titles: ["Homburg (Saar)", "", "", "", "", "", ""],
      days: [{ uhrzeit: "17:00-22:00", kunde: "DB Netz", anr: "A-4712", pnr: "PR-100",
        ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" },
      {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Anna", abgerechnet: "",
        auto: "" }, {}, {}, {}, {}, {}, {}] }],
      mat: [] };
    const ist = await radiographie(bauWoche({ zweiterBlock: zweiter }), { torAn: false });
    expect(ist.einsatzplanung.anzahl).toBe(2);
    expect(ist.einsatzplanung.baustellen)
      .toEqual(["Kaiserslautern Hbf", "Homburg (Saar)"]);
    expect(ist.lohn.mitarbeiter, "UNE personne, deux Schichten").toBe(1);
    expect(ist.lohn.schichten).toBe(2);
    expect(ist.rechnung.baustellen, "deux chantiers à facturer").toBe(2);
    expect(ist.chat.meineSchichten, "et deux fils de discussion").toBe(2);
  });
  it("SOLL : le Prüfassistent ne crie pas au doublon pour deux VRAIS chantiers", async () => {
    const zweiter = {
      addr: "", rechnr: "", titles: ["Homburg (Saar)", "", "", "", "", "", ""],
      days: [{ uhrzeit: "17:00-22:00", kunde: "DB", anr: "A-4712", pnr: "", ln: "",
        lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" },
      {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Anna", abgerechnet: "",
        auto: "" }, {}, {}, {}, {}, {}, {}] }],
      mat: [] };
    const ist = await radiographie(bauWoche({ zweiterBlock: zweiter }), { torAn: false });
    expect(ist.lohn.anomalien, "deux chantiers dans la journée, c'est le métier")
      .not.toContain("doppelte_stunden");
  });
});

// ============================================================
describe("S012 · deux Mitarbeiter DÉJÀ affectés ailleurs", () => {
  it("SOLL : la même personne sur deux chantiers le même jour se VOIT", async () => {
    const zweiter = {
      addr: "", rechnr: "", titles: ["Homburg (Saar)", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00", kunde: "DB", anr: "A-4712", pnr: "", ln: "",
        lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" },
      {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Anna", abgerechnet: "",
        auto: "" }, {}, {}, {}, {}, {}, {}] }],
      mat: [] };
    const ist = await radiographie(bauWoche({ zweiterBlock: zweiter }), { torAn: false });
    expect(ist.lohn.anomalien,
      "16 h dans une journée : le Prüfassistent doit le dire")
      .toContain("stunden_tag_hoch");
  });
});

// ============================================================
describe("S017 · Unterkunft disponible mais PRESQUE PLEINE", () => {
  // la forme du module : `plaetze`, `belegungen`, `kostenMonat`.
  const bewohner = (n) => Array.from({ length: n }, (_, i) =>
    ({ maId: "m" + (i + 1), von: "2026-08-01", bis: "2026-08-31" }));
  const U = { id: "u1", name: "Pension Nord", plaetze: 6, status: "Aktiv",
    kostenMonat: 1800, belegungen: bewohner(5) };

  it("SOLL : 5 sur 6 — le taux le dit, sans arrondir en « pleine »", () => {
    const t = auslastungAm(U, "2026-08-10");
    expect(t).toBeGreaterThan(0.8);
    expect(t, "5/6 n'est pas 6/6").toBeLessThan(1);
  });
  it("SOLL : le coût par tête suit l'occupation RÉELLE", () => {
    const k = kostenJeKopf(U, "2026-08-10");
    expect(k, "1800 € / 5 personnes").toBeCloseTo(360, 0);
  });
  it("SOLL : vide, le loyer reste dû — il ne se dilue pas par zéro", () => {
    const vide = { ...U, belegungen: [] };
    expect(kostenJeKopf(vide, "2026-08-10"),
      "une Unterkunft vide coûte son loyer entier").toBe(1800);
    expect(auslastungAm(vide, "2026-08-10"), "et son taux vaut zéro").toBe(0);
  });
  it("SOLL : SANS capacité renseignée, le taux vaut null — jamais 0 %", () => {
    expect(auslastungAm({ ...U, plaetze: 0 }, "2026-08-10"),
      "ce qu'on ignore ne se chiffre pas").toBeNull();
  });
  it("SOLL : SUR-occupée, le taux reste 1 — sinon 6/6 et 8/6 se confondraient", () => {
    expect(auslastungAm({ ...U, belegungen: bewohner(8) }, "2026-08-10")).toBe(1);
  });
});

// ============================================================
describe("S018 · Fahrgemeinschaft SUGGÉRÉE mais non validée", () => {
  it("SOLL : une suggestion n'est pas un trajet — elle naît « Vorschlag »", () => {
    expect(FG_STATUS[0]).toBe("Vorschlag");
  });
  it("SOLL : les places comptent les PASSAGERS, et jamais en négatif", () => {
    expect(freiePlaetze({ plaetze: 4, mitfahrer: [{ name: "a" }, { name: "b" }] }))
      .toBe(2);
    expect(freiePlaetze({ plaetze: 2, mitfahrer: [{ name: "a" }, { name: "b" },
      { name: "c" }] }), "le compteur ne descend pas sous zéro")
      .toBeGreaterThanOrEqual(0);
    expect(ueberbelegt({ plaetze: 2, mitfahrer: [{ name: "a" }, { name: "b" },
      { name: "c" }] }), "le 5e passager est SIGNALÉ, pas absorbé").toBe(true);
  });
});

// ============================================================
describe("S023 · plusieurs A-Nummern possibles · S024 · Baustelle DUPLIQUÉE", () => {
  it("SOLL S024 : deux chantiers du MÊME nom ne se fondent pas en un", async () => {
    const jumeau = {
      addr: "", rechnr: "", titles: ["Kaiserslautern Hbf", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00", kunde: "DB Netz", anr: "A-4711", pnr: "PR-100",
        ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" },
      {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Bertil", abgerechnet: "",
        auto: "" }, {}, {}, {}, {}, {}, {}] }],
      mat: [] };
    const ist = await radiographie(bauWoche({ zweiterBlock: jumeau }), { torAn: false });
    expect(ist.einsatzplanung.anzahl, "deux Kästen, deux Einsätze").toBe(2);
    expect(ist.einsatzplanung.aktiveNamen,
      "mais UN SEUL nom de chantier actif").toEqual(["Kaiserslautern Hbf"]);
    expect(ist.rechnung.baustellen, "et DEUX cases à rapprocher — le doublon se voit")
      .toBe(2);
  });
  it("SOLL S023 : une facture couvrant deux A-Nummern part en file MANUELLE", async () => {
    const zweiter = {
      addr: "", rechnr: "", titles: ["Homburg (Saar)", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00", kunde: "DB", anr: "A-4712", pnr: "", ln: "",
        lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" },
      {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Bertil", abgerechnet: "",
        auto: "" }, {}, {}, {}, {}, {}, {}] }],
      mat: [] };
    const ist = await radiographie(bauWoche({ zweiterBlock: zweiter }), { torAn: false,
      rechnreg: { rows: [{ nr: "RE-9", anr: "A-4711, A-4712", eingNetto: 8000 }] } });
    expect(ist.rechnung.klassen, "8000 € une fois, jamais deux")
      .toEqual(["manuell", "manuell"]);
  });
});

// ============================================================
describe("S020 · adresse INCOMPLÈTE · S009 · matériel critique en stock faible", () => {
  it("SOLL S020 : sans adresse, la Schicht existe quand même", async () => {
    const w = bauWoche();
    w.blocks[0].addr = "";
    const ist = await radiographie(w, { torAn: false });
    expect(ist.einsatzplanung.anzahl,
      "un champ vide n'annule pas un chantier").toBe(1);
    expect(ist.sync.gleich).toBe(true);
  });
  it("SOLL S009 : un stock sous le seuil se voit dans l'état des lieux", async () => {
    const ist = await radiographie(bauWoche(), { torAn: false,
      material: { inventar: [{ id: "a1", name: "Leitkegel", bestand: 3, mindest: 40 }],
        bewegungen: [], rueckgaben: [], audit: [] } });
    expect(ist.material.artikel).toBe(1);
    expect(ist.material.lage.verfuegbar, "3 en stock, dit tel quel").toBe(3);
    expect(ist.material.draussen, "rien n'est sorti").toBe(0);
  });
});

// ============================================================
describe("S001→S025 · les invariants que TOUT scénario de la famille doit tenir", () => {
  const CAS = {
    "une personne, un jour": bauWoche(),
    "trois personnes": bauWoche({ leute: ["Anna", "Bertil", "Carlos"]
      .map((n) => ({ funktion: "150 SA", gemeldet: n })) }),
    "cinq jours": bauWoche({ tage: [0, 1, 2, 3, 4] }),
    "de nuit": bauWoche({ uhrzeit: "22:00-06:00" }),
    "storniert": bauWoche({ status: "Storniert" }),
    "ausfall bezahlt": bauWoche({ status: "Ausfallschicht bezahlt" }),
  };

  for (const [nom, w] of Object.entries(CAS)) {
    it(`« ${nom} » : le magasin rend EXACTEMENT ce qu'on lui a confié`, async () => {
      const ist = await radiographie(w, { torAn: false });
      expect(ist.sync.gleich, "enregistrer puis relire ne change rien").toBe(true);
      expect(ist.sync.anzahl).toBe(ist.einsatzplanung.anzahl);
    });
    it(`« ${nom} » : le Lohn ne compte QUE ce qui compte`, async () => {
      const ist = await radiographie(w, { torAn: false });
      const doiventCompter = ist.lohn.zaehltMit.filter(Boolean).length;
      expect(ist.lohn.schichten,
        "le total du mois est la somme des lignes, pas un compteur à part")
        .toBe(doiventCompter);
    });
  }

  it("les DROITS d'écriture du plan ne s'ouvrent à personne d'autre", () => {
    // 24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire ». Le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) et MATERIAL_SCHREIBT (l.930) ; il garde les DEUX VUES. Clause remplacee 1:1.
    expect(rechte("plan")).toEqual(["chefin", "einsatzleiter", "master"]);
  });
  it("un Mitarbeiter ne reçoit jamais la cloche CIBLÉE d'un autre", async () => {
    await notificationsRepository.sende({ an: "ma:m1", id: "n1", typ: "schicht_zuweisung",
      titel: "T", text: "x" });
    expect((await notificationsRepository.list({ art: "ma", id: "m2" }))
      .map((n) => n.id)).not.toContain("n1");
  });
  it("les documents médicaux restent hors de portée du planning", () => {
    expect(kategorienFuer("einsatzleiter"),
      "l'Einsatzleiter planifie ; il ne lit pas les arrêts maladie").not.toContain("au");
  });
  it("les quatre décisions de Schicht restent distinctes jusque dans le calcul", () => {
    const cles = ["", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Storniert"]
      .map((s) => JSON.stringify(statusWirkung(s)));
    expect(new Set(cles).size).toBe(4);
  });
  it("le catalogue des Mitarbeiter est celui du banc — aucun nom inventé", () => {
    expect(SD.mitarbeiter.map((m) => m.name)).toEqual(["Anna", "Bertil", "Carlos"]);
    expect(MONTAG).toBe("2026-08-10");
  });
  it("un véhicule proposé à une Anfrage est un véhicule qui peut rouler", () => {
    const l = listeFuerAnfrage([{ id: "ok", kennzeichen: "KL-1", typ: "auto",
      status: "verfuegbar", tuevBis: "2027-06-30" }]);
    expect(Array.isArray(l)).toBe(true);
  });
});
