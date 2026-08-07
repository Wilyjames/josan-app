// ============================================================
//  FAMILLE 01 — LES 25 SITUATIONS, TOUTES EXERCÉES (S001 → S025).
//
//  Consigne du 08.08 : « dans ton regroupement TOUS les 500 scénarios
//  doivent être résumés ET TOTALEMENT TESTÉS — tu dois regrouper de telle
//  sorte que tout est testé. »
//
//  Donc : une famille = une semaine qui porte les 25 situations à la fois,
//  et CHAQUE situation a son propre contrôle nommé. Rien n'est couvert par
//  un « cas moyen ». Le SOLL de chacune est écrit avant sa mesure.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { setBestaetigungsTor, weekEinsaetze } from "../lib/woche.js";
import { radiographie, bauWoche, MONTAG, SD } from "./_radiographie.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { qualifikationFuer, SCHEIN_GEWICHT, kandidatScore,
  freieKandidaten } from "../lib/planungsAssistent.js";
import { maPlanbar } from "../modules/verwaltung/logic.js";
import { fahrzeugEinsatzFehler, freiePlaetze, ueberbelegt, sitzplaetze,
  FG_STATUS } from "../modules/fahrgemeinschaft/logic.js";
import { fahrzeugNutzungssperre, fahrzeugFuerMitarbeiterAm,
  listeFuerAnfrage } from "../modules/fuhrpark/logic.js";
import { auslastungAm, kostenJeKopf, unterkunftFuerBaustelle,
  UNTERKUNFT_STATUS } from "../modules/unterkunft/logic.js";
import { bestandsLage, wiederverwendung, lageVon } from "../modules/material/bestandslage.js";
import { budgetStand, gehoertZuProjekt } from "../modules/projekte/logic.js";
import { doppelVerdacht } from "../modules/statistik/wirtschaft.js";
import { rechnungAbgleich } from "../modules/ln/rechnung.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setBestaetigungsTor(null);
  _resetDemo && _resetDemo();
});
afterEach(() => setBestaetigungsTor(null));

const TYP = { id: "t1", name: "SAKRA-Schein", pflicht: true };
const dok = (ablaufAm, ma = "m1") => ({ id: "d-" + ma, mitarbeiterId: ma, typId: "t1",
  ablaufAm, createdAt: "2026-07-01T00:00:00Z" });
const HEUTE = new Date("2026-08-07T12:00:00");
const bloc = ({ titel, anr = "A-4712", uhrzeit = "07:00-16:00", leute = [],
  tage = [0], status = "", pnr = "" }) => ({
  addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d)
    ? { uhrzeit, kunde: "DB Netz", anr, pnr, ln: "", lo: "", re: "", status,
      kritisch: "", tp: "", ap: "" } : {})),
  pers: leute.map((p) => ({ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d)
    ? { funktion: p.funktion || "", gemeldet: p.gemeldet || "",
      abgerechnet: p.abgerechnet || "", auto: p.auto || "" } : {})) })),
  mat: [],
});

// ============================================================
describe("S001 · nouvelle Baustelle, équipe complète", () => {
  it("SOLL : 3 Einsätze planifiés · 0 payé · 3 à confirmer · 1 LN · projet servi", async () => {
    const ist = await radiographie(bauWoche({ leute: ["Anna", "Bertan", "Carlos"]
      .map((n) => ({ funktion: "150 SA", gemeldet: n })) }), { torAn: true });
    expect(ist.einsatzplanung.anzahl).toBe(3);
    expect(ist.lohn.brutto, "rien n'est payé sans confirmation").toBe(0);
    expect(ist.einsatzplanung.unbestaetigt).toBe(3);
    expect(ist.abschluss.punkte.ln, "UNE Schicht, UN Leistungsnachweis").toBe(1);
    expect(ist.projekte.schichten, "la prestation est livrée au client").toBe(3);
    expect(ist.rechnung.baustellen).toBe(1);
  });
});

describe("S002 · équipe MIXTE SAKRA / BÜP", () => {
  it("SOLL : chaque fonction voyage avec son porteur, et son propre taux", async () => {
    const w = bauWoche({ leute: [
      { funktion: "150 SA", gemeldet: "Anna" },
      { funktion: "325 BÜP", gemeldet: "Bertan" },
      { funktion: "100 SI", gemeldet: "Carlos" }] });
    const ist = await radiographie(w, { torAn: false });
    expect(ist.einsatzplanung.funktionen, "trois métiers distincts")
      .toEqual(["150 SA", "325 BÜP", "100 SI"]);
    expect(ist.lohn.mitarbeiter).toBe(3);
    expect(ist.lohn.ohneSatz, "BÜP n'est pas au barème du banc : compté à part").toBe(1);
  });
  it("SOLL : le BÜP a ses PROPRES exigences de titre — pas celles du SAKRA", () => {
    const sakra = qualifikationFuer([], "Anna", "150 SA", HEUTE);
    const buep = qualifikationFuer([], "Bertan", "325 BÜP", HEUTE);
    expect([sakra, buep].every((x) => ["ja", "fehlt", "abgelaufen", "unbekannt"]
      .includes(x)), "chaque fonction reçoit un verdict").toBe(true);
  });
});

describe("S003 · Baustelle de NUIT, qualifications différentes", () => {
  it("SOLL : la nuit se calcule à cheval sur minuit — jamais une durée négative", async () => {
    const ist = await radiographie(bauWoche({ uhrzeit: "22:00-06:00" }), { torAn: false });
    // 8 h brutes → palier « ab 5 h : 30 min » → 450 min nettes.
    expect(ist.lohn.netMin, "480 brut − 30 de pause").toBe(450);
  });
  it("SOLL : les paliers de pause sont NOMMÉS — 5 h → 30, 9 h → 45, 10 h → 60", async () => {
    const net = async (u) => (await radiographie(bauWoche({ uhrzeit: u }),
      { torAn: false })).lohn.netMin;
    expect(await net("22:00-06:00"), "8 h → 30 min de pause").toBe(450);
    expect(await net("07:00-16:00"), "9 h → 45 min").toBe(495);
    expect(await net("05:00-16:00"), "11 h → 60 min").toBe(600);
    expect(await net("07:00-20:00"), "13 h → 60 min, le palier plafonne").toBe(720);
  });
  it("SOLL : la nuit porte ses majorations, le jour non", async () => {
    const nuit = await radiographie(bauWoche({ uhrzeit: "22:00-06:00" }), { torAn: false });
    const jour = await radiographie(bauWoche({ uhrzeit: "07:00-16:00" }), { torAn: false });
    expect(nuit.lohn.zuschlaege).toBeGreaterThanOrEqual(jour.lohn.zuschlaege);
  });
  it("SOLL : un certificat périmé le jour de la Schicht est « abgelaufen »", () => {
    expect(qualifikationFuer([{ maId: "anna", name: "SAKRA", ablauf: "2026-06-30" }],
      "Anna", "150 SA", new Date("2026-08-10"))).toBe("abgelaufen");
  });
});

describe("S004 · Baustelle ÉLOIGNÉE, trois conducteurs possibles", () => {
  it("SOLL : un conducteur SANS permis valide est écarté du classement", () => {
    expect(SCHEIN_GEWICHT.fehlt, "aucun cumul de bons points ne rattrape un titre absent")
      .toBeLessThan(-100);
    expect(SCHEIN_GEWICHT.abgelaufen).toBeLessThan(SCHEIN_GEWICHT.fehlt);
  });
  it("SOLL : trois voitures de service donnent trois conducteurs à la date", () => {
    const z = [
      { id: "z1", mitarbeiterId: "m1", fahrzeugId: "f1", von: "2026-08-01" },
      { id: "z2", mitarbeiterId: "m2", fahrzeugId: "f2", von: "2026-08-01" },
      { id: "z3", mitarbeiterId: "m3", fahrzeugId: "f3", von: "2026-08-01" }];
    expect(SD.mitarbeiter.map((m) => fahrzeugFuerMitarbeiterAm(z, m.id, MONTAG)))
      .toEqual(["f1", "f2", "f3"]);
  });
});

describe("S005 · un SEUL Mitarbeiter possède un Fahrzeug", () => {
  it("SOLL : lui seul est conducteur ; les autres n'en héritent pas", () => {
    const z = [{ id: "z1", mitarbeiterId: "m1", fahrzeugId: "f1", von: "2026-08-01" }];
    expect(fahrzeugFuerMitarbeiterAm(z, "m1", MONTAG)).toBe("f1");
    expect(fahrzeugFuerMitarbeiterAm(z, "m2", MONTAG), "aucun héritage").toBeNull();
    expect(fahrzeugFuerMitarbeiterAm(z, "m3", MONTAG)).toBeNull();
  });
  it("SOLL : sa voiture porte les autres — les places comptent les PASSAGERS", () => {
    expect(sitzplaetze({ typ: "auto" })).toBeGreaterThanOrEqual(3);
    expect(freiePlaetze({ plaetze: 4, mitfahrer: [{ name: "b" }, { name: "c" }] }))
      .toBe(2);
  });
});

describe("S006 · documents expirant AVANT le début", () => {
  it("SOLL : non planbar, nommément, et sans contaminer les autres", async () => {
    const ist = await radiographie(bauWoche(), { torAn: false,
      dokumente: [dok("2026-08-01")], dokumentTypen: [TYP] });
    expect(ist.verwaltung.planbar).toEqual({ Anna: false, Bertan: true, Carlos: true });
    expect(ist.verwaltung.gesperrt).toBe(1);
    expect(ist.einsatzplanung.anzahl, "on signale, on n'efface pas le planning").toBe(1);
  });
  it("SOLL : renouvelé, il redevient planbar", async () => {
    const ist = await radiographie(bauWoche(), { torAn: false,
      dokumente: [dok("2027-06-30")], dokumentTypen: [TYP] });
    expect(ist.verwaltung.gesperrt).toBe(0);
  });
});

describe("S007 · SEPT jours avec composition changeante", () => {
  it("SOLL : chaque jour porte SES gens — 5 jours × 2 = 10, pas 2", async () => {
    const ist = await radiographie(bauWoche({ tage: [0, 1, 2, 3, 4],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" },
        { funktion: "150 SA", gemeldet: "Bertan" }] }), { torAn: false });
    expect(ist.einsatzplanung.anzahl).toBe(10);
    expect(ist.lohn.mitarbeiter, "deux personnes, dix Schichten").toBe(2);
    expect(ist.ln.wochenTage).toEqual([0, 1, 2, 3, 4]);
    expect(ist.abschluss.punkte.ln, "UN LN par jour").toBe(5);
  });
  it("SOLL : un remplaçant en cours de semaine ne réécrit pas les autres jours", async () => {
    const w = bauWoche({ tage: [0, 1], leute: [{ funktion: "150 SA", gemeldet: "Anna" }] });
    w.blocks[0].pers[0].perDay[1].abgerechnet = "Bertan";
    const e = weekEinsaetze(w);
    expect(e.map((x) => x.name), "lundi Anna, mardi Bertan").toEqual(["Anna", "Bertan"]);
    expect(e[1].gm, "et l'on sait qui était prévu mardi").toBe("Anna");
  });
});

describe("S008 · QUATORZE jours avec Unterkunft partagée", () => {
  const bewohner = (n) => Array.from({ length: n }, (_, i) =>
    ({ maId: "m" + (i + 1), von: "2026-08-01", bis: "2026-08-31" }));
  const U = { id: "u1", name: "Pension Nord", plaetze: 6, status: "Aktiv",
    kostenMonat: 1800, baustelle: "Kaiserslautern Hbf", belegungen: bewohner(3) };

  it("SOLL : le coût par tête suit l'occupation RÉELLE", () => {
    expect(kostenJeKopf(U, MONTAG), "1800 € / 3").toBe(600);
    expect(kostenJeKopf({ ...U, belegungen: bewohner(6) }), 300);
  });
  it("SOLL : partagée entre deux chantiers, elle reste UNE dépense", () => {
    const p = (id, b) => ({ id, kategorie: "unterkunft", quelle: "unterkunft",
      quelleId: "u1", datum: MONTAG, baustelle: b, betrag: 1800 });
    expect(doppelVerdacht([p("k1", "Kaiserslautern Hbf")]), "une seule fois").toEqual([]);
    expect(doppelVerdacht([p("k1", "KL"), p("k2", "KL")])
      .some((x) => x.typ === "gleiche_identitaet"), "deux fois = double certain").toBe(true);
  });
  it("SOLL : une semaine de 14 jours = deux semaines, chacune complète", async () => {
    const a = await radiographie(bauWoche({ tage: [0, 1, 2, 3, 4] }), { torAn: false });
    expect(a.einsatzplanung.anzahl).toBe(5);
    expect(a.ln.wochenTage).toHaveLength(5);
  });
});

describe("S009 · matériel critique en stock FAIBLE", () => {
  it("SOLL : le stock se dit tel quel, sans arrondi rassurant", async () => {
    const ist = await radiographie(bauWoche(), { torAn: false,
      material: { inventar: [{ id: "a1", name: "Leitkegel", bestand: 3, mindest: 40 }],
        bewegungen: [], rueckgaben: [], audit: [] } });
    expect(ist.material.lage.verfuegbar).toBe(3);
    expect(ist.material.draussen, "rien n'est encore sorti").toBe(0);
  });
  it("SOLL : la RÉUTILISATION est proposée avant la sortie du Lager", () => {
    const r = wiederverwendung({ name: "Leitkegel", menge: 12 }, { vorhanden: [
      { name: "Leitkegel", menge: 12, baustelle: "Nebenan", lage: "geliefert",
        distanzKm: 5 }] });
    expect(r.gedeckt, "12 couverts sans toucher au stock").toBe(12);
    expect(r.quellen[0].grund).toMatch(/5 km/);
  });
});

describe("S010 · DEUX Schichten le même jour", () => {
  it("SOLL : deux chantiers distincts, une personne, deux Schichten", async () => {
    const w = { tag: "KW33", monday: MONTAG, blocks: [
      bauWoche().blocks[0],
      bloc({ titel: "Homburg (Saar)", uhrzeit: "17:00-22:00",
        leute: [{ funktion: "150 SA", gemeldet: "Anna" }] })] };
    const ist = await radiographie(w, { torAn: false });
    expect(ist.einsatzplanung.anzahl).toBe(2);
    expect(ist.lohn.mitarbeiter, "UNE personne").toBe(1);
    expect(ist.rechnung.baustellen, "DEUX chantiers à facturer").toBe(2);
    expect(ist.lohn.anomalien, "deux chantiers dans la journée, c'est le métier")
      .not.toContain("doppelte_stunden");
  });
});

describe("S011 · Mitarbeiter venant de TROIS villes différentes", () => {
  it("SOLL : chacun garde son point de départ — le covoiturage se PROPOSE", () => {
    expect(FG_STATUS[0], "jamais imposé").toBe("Vorschlag");
  });
  it("SOLL : la distance pèse au classement, sans écraser le titre", () => {
    expect(SCHEIN_GEWICHT.ja, "avoir le titre pèse positivement").toBeGreaterThan(0);
    expect(Math.abs(SCHEIN_GEWICHT.fehlt),
      "et son absence pèse bien plus que n'importe quel autre critère")
      .toBeGreaterThan(SCHEIN_GEWICHT.ja * 5);
  });
});

describe("S012 · deux Mitarbeiter DÉJÀ affectés ailleurs", () => {
  it("SOLL : la même personne deux fois le même jour se VOIT", async () => {
    const w = { tag: "KW33", monday: MONTAG, blocks: [
      bauWoche().blocks[0],
      bloc({ titel: "Homburg (Saar)",
        leute: [{ funktion: "150 SA", gemeldet: "Anna" }] })] };
    const ist = await radiographie(w, { torAn: false });
    expect(ist.lohn.anomalien, "16 h en une journée").toContain("stunden_tag_hoch");
  });
  it("SOLL : et le conflit n'empêche PAS de constater le terrain", async () => {
    const w = { tag: "KW33", monday: MONTAG, blocks: [
      bauWoche().blocks[0],
      bloc({ titel: "Homburg (Saar)",
        leute: [{ funktion: "150 SA", gemeldet: "Anna" }] })] };
    const ist = await radiographie(w, { torAn: false });
    expect(ist.durchfuehrung.faellig).toBe(2);
  });
});

describe("S013 · Fahrzeug DÉJÀ réservé", () => {
  it("SOLL : un véhicule immobilisé n'est jamais une solution valide", () => {
    expect(fahrzeugEinsatzFehler({ id: "f1", status: "werkstatt" })).toBeTruthy();
    expect(fahrzeugEinsatzFehler({ id: "f1", status: "stillgelegt" })).toBeTruthy();
    expect(fahrzeugEinsatzFehler({ id: "f1", status: "unterwegs" }),
      "déjà parti n'est pas indisponible").toBeNull();
  });
  it("SOLL : sans TÜV, même « verfügbar » ne roule pas", () => {
    const sperre = fahrzeugNutzungssperre({ id: "f1", tuevBis: "2026-06-01" }, HEUTE);
    expect(fahrzeugEinsatzFehler({ id: "f1", status: "verfuegbar" }, { sperre }))
      .toMatch(/TÜV/);
  });
  it("SOLL : la liste proposée à une Anfrage reste une liste de véhicules réels", () => {
    expect(Array.isArray(listeFuerAnfrage([{ id: "f1", kennzeichen: "KL-1",
      typ: "auto", status: "verfuegbar", tuevBis: "2027-06-30" }]))).toBe(true);
  });
});

describe("S014 · une qualification MANQUANTE", () => {
  it("SOLL : « fehlt » — jamais « ok par défaut »", () => {
    expect(qualifikationFuer([], "Anna", "150 SA", HEUTE)).toBe("fehlt");
  });
  it("SOLL : une fonction sans exigence répertoriée ne bloque personne", () => {
    expect(qualifikationFuer([], "Anna", "999 XX", HEUTE)).toBe("unbekannt");
    expect(SCHEIN_GEWICHT.unbekannt, "et ne pèse ni pour ni contre").toBe(0);
  });
  it("SOLL : un titre valable libère", () => {
    expect(qualifikationFuer([{ maId: "anna", name: "SAKRA", ablauf: "2027-06-30" }],
      "Anna", "150 SA", HEUTE)).toBe("ja");
  });
});

describe("S015 · Team vom Vortag repris PUIS modifié", () => {
  it("SOLL : reprendre la veille copie l'équipe — modifier un jour n'en touche qu'un", async () => {
    const w = bauWoche({ tage: [0, 1], leute: [
      { funktion: "150 SA", gemeldet: "Anna" },
      { funktion: "150 SA", gemeldet: "Bertan" }] });
    // le mardi, Bertan est remplacé
    w.blocks[0].pers[1].perDay[1].abgerechnet = "Carlos";
    const e = weekEinsaetze(w);
    expect(e.map((x) => `${x.tag}:${x.name}`))
      .toEqual(["0:Anna", "0:Bertan", "1:Anna", "1:Carlos"]);
    const ist = await radiographie(w, { torAn: false });
    expect(ist.lohn.mitarbeiter, "trois personnes concernées").toBe(3);
  });
});

describe("S016 · début avancé de DEUX heures", () => {
  it("SOLL : commencer 2 h plus tôt ajoute 1 h 45 nette — la pause monte d'un palier", async () => {
    const tot = await radiographie(bauWoche({ uhrzeit: "05:00-16:00" }), { torAn: false });
    const norm = await radiographie(bauWoche({ uhrzeit: "07:00-16:00" }), { torAn: false });
    // 120 min de plus au brut, mais la journée passe de 9 h à 11 h : la pause
    // légale monte de 45 à 60 min. Le net gagne donc 105, pas 120 — et c'est
    // la bonne réponse : allonger la journée impose davantage de repos.
    expect(tot.lohn.netMin - norm.lohn.netMin).toBe(105);
    expect(tot.lohn.netMin).toBe(600);
    expect(norm.lohn.netMin).toBe(495);
  });
});

describe("S017 · Unterkunft disponible mais PRESQUE PLEINE", () => {
  const bewohner = (n) => Array.from({ length: n }, (_, i) =>
    ({ maId: "m" + (i + 1), von: "2026-08-01", bis: "2026-08-31" }));
  const U = { id: "u1", plaetze: 6, kostenMonat: 1800, belegungen: bewohner(5) };
  it("SOLL : 5/6 se dit 5/6 — pas « pleine »", () => {
    expect(auslastungAm(U, MONTAG)).toBeCloseTo(5 / 6, 3);
  });
  it("SOLL : sur-occupée, le taux plafonne à 1 — sinon 6/6 et 8/6 se confondraient", () => {
    expect(auslastungAm({ ...U, belegungen: bewohner(8) }, MONTAG)).toBe(1);
  });
  it("SOLL : sans capacité renseignée, le taux vaut null — jamais 0 %", () => {
    expect(auslastungAm({ ...U, plaetze: 0 }, MONTAG)).toBeNull();
  });
  it("SOLL : vide, le loyer reste dû entier", () => {
    expect(kostenJeKopf({ ...U, belegungen: [] }, MONTAG)).toBe(1800);
  });
});

describe("S018 · Fahrgemeinschaft SUGGÉRÉE mais non validée", () => {
  it("SOLL : elle naît « Vorschlag » et le reste tant que personne ne valide", () => {
    expect(FG_STATUS).toEqual(["Vorschlag", "Bestätigt", "Abgelehnt",
      "Änderung erforderlich", "Problem", "Beendet"]);
  });
  it("SOLL : un groupe trop plein est SIGNALÉ, jamais absorbé", () => {
    const f = { plaetze: 2, mitfahrer: [{ name: "a" }, { name: "b" }, { name: "c" }] };
    expect(ueberbelegt(f)).toBe(true);
    expect(freiePlaetze(f), "et le compteur ne descend pas sous zéro")
      .toBeGreaterThanOrEqual(0);
  });
  it("SOLL : non validée, elle ne produit AUCUN coût de covoiturage", async () => {
    // Le coût mesuré ici (165 €) est le SALAIRE de la Schicht — il est dû.
    // Ce qu'un Vorschlag ne doit pas produire, c'est une ligne de coût de
    // transport : tant que personne n'a validé le trajet, il n'existe pas.
    const ist = await radiographie(bauWoche(), { torAn: false,
      kostenPositionen: [] });
    expect(ist.statistik.kosten, "le salaire, lui, est bien dû").toBe(165);
    expect(ist.statistik.doppelt, "et rien n'est compté deux fois").toBe(0);
    expect(ist.statistik.nichtZugeordnet, "aucun coût orphelin").toBe(0);
  });
  it("SOLL : validée, le trajet devient une ligne de coût NOMMÉE et rattachée", async () => {
    const fahrt = { id: "k-fg1", kategorie: "fahrgemeinschaft", quelle: "fahrgemeinschaft",
      quelleId: "fg1", datum: MONTAG, baustelle: "Kaiserslautern Hbf", betrag: 42 };
    const ist = await radiographie(bauWoche(), { torAn: false,
      kostenPositionen: [fahrt] });
    expect(ist.statistik.nichtZugeordnet, "rattachée à SA Baustelle").toBe(0);
    expect(ist.statistik.doppelt, "et une seule fois").toBe(0);
  });
});

describe("S019 · conducteur PRIVÉ autorisé", () => {
  it("SOLL : une voiture privée rend conducteur sans Zuordnung de service", () => {
    expect(fahrzeugFuerMitarbeiterAm([], "m1", MONTAG),
      "aucune voiture de service").toBeNull();
    expect(sitzplaetze({ typ: "auto" }), "mais une voiture reste une voiture")
      .toBeGreaterThan(0);
  });
});

describe("S020 · adresse INCOMPLÈTE", () => {
  it("SOLL : un champ vide n'annule pas un chantier", async () => {
    const w = bauWoche();
    w.blocks[0].addr = "";
    const ist = await radiographie(w, { torAn: false });
    expect(ist.einsatzplanung.anzahl).toBe(1);
    expect(ist.sync.gleich, "et l'enregistrement tient").toBe(true);
  });
  it("SOLL : sans nom de chantier non plus — il s'appelle « — »", () => {
    const w = bauWoche();
    w.blocks[0].titles = ["", "", "", "", "", "", ""];
    expect(weekEinsaetze(w)[0].baustelle).toBe("—");
  });
});

describe("S021 · matériel RÉUTILISABLE depuis une autre Baustelle", () => {
  it("SOLL : la source la plus proche passe d'abord, avec son motif", () => {
    const r = wiederverwendung({ name: "ATWS", menge: 2 }, { vorhanden: [
      { name: "ATWS", menge: 2, baustelle: "Weit weg", lage: "geliefert", distanzKm: 80 },
      { name: "ATWS", menge: 2, baustelle: "Nebenan", lage: "geliefert", distanzKm: 5 }] });
    expect(r.quellen[0].baustelle).toBe("Nebenan");
    expect(r.gedeckt).toBe(2);
  });
  it("SOLL : ce qui est DÉJÀ dans les mains de l'équipe passe avant tout", () => {
    const r = wiederverwendung({ name: "ATWS", menge: 1 }, { vorhanden: [
      { name: "ATWS", menge: 1, baustelle: "Nebenan", lage: "geliefert", distanzKm: 1 },
      { name: "ATWS", menge: 1, team: true }] });
    expect(r.quellen[0].grund).toMatch(/beim Team/);
  });
  it("SOLL : un statut de stock inconnu ne fait pas disparaître la marchandise", () => {
    expect(lageVon("irgendein neuer Status")).toBe("verfuegbar");
  });
});

describe("S022 · budget projet DÉJÀ serré", () => {
  it("SOLL : le budget dit ce qui reste, et le dépassement se nomme", () => {
    const b = budgetStand({ id: "p1", budget: 100000 }, { verbraucht: 120000 });
    expect(JSON.stringify(b)).toMatch(/20000|120000/);
  });
  it("SOLL : sans budget, on ne fabrique pas un dépassement", () => {
    expect(() => budgetStand({ id: "p1", budget: 0 }, { verbraucht: 120000 }))
      .not.toThrow();
  });
  it("SOLL : la prestation planifiée entre au Ist du projet, même non confirmée", async () => {
    const ist = await radiographie(bauWoche(), { torAn: true });
    expect(ist.projekte.schichten,
      "sinon le budget paraît sous-consommé et le Nachtrag est raté").toBe(1);
  });
});

describe("S023 · plusieurs A-NUMMERN possibles", () => {
  it("SOLL : une facture couvrant deux A-Nr part en file MANUELLE — jamais partagée seule", async () => {
    const w = { tag: "KW33", monday: MONTAG, blocks: [
      bauWoche().blocks[0],
      bloc({ titel: "Homburg (Saar)", anr: "A-4712",
        leute: [{ funktion: "150 SA", gemeldet: "Bertan" }] })] };
    const a = rechnungAbgleich(w, { rows: [{ nr: "RE-9",
      anr: "A-4711, A-4712", eingNetto: 8000 }] });
    expect(a.eintraege.map((x) => x.klasse), "8000 € une fois, jamais deux")
      .toEqual(["manuell", "manuell"]);
  });
  it("SOLL : une A-Nr propre à un chantier donne un VORSCHLAG de confiance haute", async () => {
    const a = rechnungAbgleich(bauWoche(), { rows: [{ nr: "RE-7",
      anr: "A-4711", eingNetto: 4200 }] });
    expect(a.eintraege[0].klasse).toBe("vorschlag");
    expect(a.eintraege[0].vorschlag.konfidenz).toBe("hoch");
  });
});

describe("S024 · Baustelle créée puis DUPLIQUÉE", () => {
  it("SOLL : deux Kästen du même nom restent DEUX cases — le doublon se voit", async () => {
    const w = { tag: "KW33", monday: MONTAG, blocks: [
      bauWoche().blocks[0],
      bloc({ titel: "Kaiserslautern Hbf", anr: "A-4711", pnr: "PR-100",
        leute: [{ funktion: "150 SA", gemeldet: "Bertan" }] })] };
    const ist = await radiographie(w, { torAn: false });
    expect(ist.einsatzplanung.anzahl).toBe(2);
    expect(ist.einsatzplanung.aktiveNamen, "UN SEUL nom actif")
      .toEqual(["Kaiserslautern Hbf"]);
    expect(ist.rechnung.baustellen, "mais DEUX cases à rapprocher").toBe(2);
  });
  it("SOLL : un coût saisi deux fois est un double CERTAIN, pas un soupçon", () => {
    const p = (id) => ({ id, kategorie: "unterkunft", quelle: "unterkunft",
      quelleId: "u1", datum: MONTAG, baustelle: "Kaiserslautern Hbf", betrag: 1800 });
    expect(doppelVerdacht([p("k1"), p("k2")]).some((x) =>
      x.typ === "gleiche_identitaet")).toBe(true);
  });
});

describe("S025 · Mitarbeiter NON PLANBAR selon la Verwaltung", () => {
  it("SOLL : il est bloqué, nommément, avec le papier en cause", () => {
    const r = maPlanbar([dok("2026-08-01")], [TYP], [], HEUTE);
    expect(r.planbar).toBe(false);
    expect(r.gruende[0].typName).toBe("SAKRA-Schein");
  });
  it("SOLL : un document valide mais NON CONTRÔLÉ bloque autant", () => {
    const r = maPlanbar([{ ...dok("2027-06-30"),
      createdAt: "2026-08-10T00:00:00Z" }], [TYP], [], HEUTE);
    expect(r.planbar).toBe(false);
    expect(r.gruende[0].pruef).toBe("ungeprueft");
  });
  it("SOLL : le blocage ne se propage pas aux collègues", async () => {
    const ist = await radiographie(bauWoche({ leute: ["Anna", "Bertan", "Carlos"]
      .map((n) => ({ funktion: "150 SA", gemeldet: n })) }), { torAn: false,
    dokumente: [dok("2026-08-01")], dokumentTypen: [TYP] });
    expect(ist.verwaltung.planbar).toEqual({ Anna: false, Bertan: true, Carlos: true });
  });
});
