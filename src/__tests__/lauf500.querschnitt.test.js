// ============================================================
//  500 SCÉNARIOS — LE BANC TRANSVERSAL.
//
//  Question posée le 08.08 : « est-ce que les AUTRES modules réagissent
//  comme ils le devraient ? est-ce qu'ils font ce qu'ils doivent faire ? »
//
//  Les vingt bancs de famille jugent chacun leur domaine. Celui-ci juge la
//  seule chose qu'aucun d'eux ne voit : LA PROPAGATION. Un acte métier est
//  posé une fois, et on demande à CHAQUE module en aval : « et toi, que
//  fais-tu maintenant ? » Le résultat attendu est connu — c'est celui du
//  scénario. On ne vérifie pas que rien ne casse : on vérifie que chacun
//  fait ce qu'il doit.
//
//  En annexe (§Z), l'autre moitié de la question : une donnée dégradée ne
//  doit éteindre aucun écran.
// ============================================================
import { wKey } from "../modules/bestaetigung/logic.js"; // n°345
import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, vi } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { weekEinsaetze, packWeek, unpackWeek, blockHatEinsatz, emptyBlock,
  aktiveBaustellenNamen, setBestaetigungsTor,
  BESTAETIGUNG_PFLICHT_AB } from "../lib/woche.js";
import { berechneLohnMonat, zaehltMit } from "../modules/lohn/logic.js";
import { wochenStatus, sKey, fingerprintVon } from "../modules/bestaetigung/logic.js";
import { gedeckteEinsaetze } from "../modules/bestaetigung/rueck.js";
import { schichtTeam, maSchichten } from "../modules/chat/logic.js";
import { projektIst } from "../modules/projekte/logic.js";
import { projekteRepository } from "../modules/projekte/repository.js";
import { forecast, nachtragErloesCt } from "../modules/projekte/nachtrag.js";
import { lnRelevant } from "../modules/ln/logic.js";
import { lnManagementListe, lnBaustellenboxen, wochenTage,
  tageImZeitraum } from "../modules/ln/management.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { LN_KEY } from "../modules/ln/repository.js";
import { lnPriorisieren } from "../modules/ln/pruefscore.js";
import { baustellenDerWoche, rechnungAbgleich } from "../modules/ln/rechnung.js";
import { baustellenMitBedarf, fahrzeugEinsatzFehler } from "../modules/fahrgemeinschaft/logic.js";
import { fahrzeugNutzungssperre } from "../modules/fuhrpark/logic.js";
import { maPlanbar } from "../modules/verwaltung/logic.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen,
  BAUSTELLE_DELETE_AUDIT_KEY } from "../lib/baustelleCascade.js";
import { arbeitsliste, DURCH_KEY, statusVon } from "../modules/durchfuehrung/logic.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { abschlussPruefung } from "../modules/abschluss/logic.js";
import { lohnAnomalien } from "../modules/lohn/pruefassistent.js";
import { sonstigeAntraegeRepository, SONSTIGE_KEY } from "../modules/antraege/repository.js";
import { materialRepository, MATERIAL_KEY } from "../modules/material/repository.js";
// 05.09.2026 · S77 — l'ACTE 10 mesure désormais ce que le comptoir a vraiment
// après une suppression de chantier : l'autorité du stock, pas un comptage.
import { artikelStand } from "../modules/material/logic.js";
import { stornoKaskade } from "../modules/material/bestandslage.js";
import { verlaufListe } from "../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setBestaetigungsTor(null); // porte débranchée par défaut
  _resetDemo && _resetDemo();
});
afterEach(() => setBestaetigungsTor(null));

// La semaine de référence : APRÈS le Stichtag de la porte de confirmation,
// pour que le régime réel de l'app soit celui qu'on teste.
const MONTAG = "2026-08-10";
const woche = (status = "", o = {}) => ({ tag: "KW33", monday: MONTAG,
  blocks: [{
    addr: "Bahnhofstr. 1", rechnr: "", titles: ["Kaiserslautern Hbf", "", "", "", "", "", ""],
    days: [{ uhrzeit: o.uhrzeit || "07:00-16:00", kunde: "DB Netz", anr: "A-4711",
      pnr: "PR-100", ln: "", lo: "", re: "", status, kritisch: "", tp: "", ap: "" },
    {}, {}, {}, {}, {}, {}],
    pers: [{ perDay: [{ funktion: o.funktion || "150 SA", gemeldet: "Anna",
      abgerechnet: "", auto: "" }, {}, {}, {}, {}, {}, {}] }],
    mat: [],
  }] });

const SD = { mitarbeiter: [{ id: "m1", name: "Anna" }], loehne: { m1: { "150 SA": 20 } } };
const PROJEKT = { id: "p1", pnr: "PR-100", anrs: ["A-4711"],
  baustellen: ["Kaiserslautern Hbf"] };
const datiert = (es) => es.map((e) => ({ ...e, date: new Date(MONTAG + "T08:00:00") }));
const lohnVon = (es) => berechneLohnMonat({ einsaetze: datiert(es), sd: SD, konfig: {},
  monat: "2026-08" });

// ============================================================
//  ACTE 1 — LE MITARBEITER N'A PAS CONFIRMÉ
//  Attendu : rien n'est payé, MAIS il reste partout visible pour pouvoir
//  l'être. Le piège que la porte a déjà tendu une fois : exclure des listes
//  la Schicht qu'on veut justement faire confirmer.
// ============================================================
describe("ACTE 1 · non confirmé — chaque module fait ce qu'il doit", () => {
  const ouvrirLaPorte = () => setBestaetigungsTor({ conf: {}, conf2: {},
    ab: BESTAETIGUNG_PFLICHT_AB });

  it("le calcul : la Schicht ne compte pas, mais elle est MARQUÉE non confirmée", () => {
    ouvrirLaPorte();
    const e = weekEinsaetze(woche());
    expect(e[0].wirk.zaehlt, "elle ne compte pas").toBe(false);
    expect(e[0].unbestaetigt, "et l'on sait POURQUOI elle ne compte pas").toBe(true);
  });
  it("LOHN : aucune heure ne part en paie", () => {
    ouvrirLaPorte();
    const r = lohnVon(weekEinsaetze(woche()));
    expect(r.summe.count).toBe(0);
    expect(r.summe.brutto, "on ne paie pas ce que personne n'a confirmé").toBe(0);
  });
  it("BESTÄTIGUNG : elle reste VISIBLE — sinon elle ne pourrait jamais l'être", () => {
    ouvrirLaPorte();
    const w = woche();
    expect(gedeckteEinsaetze(w, { name: "Anna", umfang: "woche" }),
      "le piège déjà tombé une fois : la porte cachait ceux qu'elle vise")
      .toHaveLength(1);
  });
  it("DURCHFÜHRUNG : elle reste constatable — le terrain ne dépend pas d'un clic", () => {
    ouvrirLaPorte();
    const w = woche();
    expect(arbeitsliste(w, {}, new Date("2026-08-20"), weekEinsaetze(w)),
      "l'Einsatzleiter doit pouvoir dire ce qui s'est passé").toHaveLength(1);
  });
  it("CHAT : le fil de la Schicht existe déjà — on se parle avant de confirmer", () => {
    ouvrirLaPorte();
    expect(schichtTeam(woche(), 0, 0).map((m) => m.name)).toEqual(["Anna"]);
  });
  it("ABSCHLUSS : le mois n'est PAS prêt — et il dit exactement pourquoi", () => {
    // Le défaut trouvé par ce banc : la porte retirait de `zaehlende` les
    // Schichten non confirmées, c'est-à-dire CELLES QUE LE POINT COMPTE. Le
    // mois s'affichait « bereit » alors que personne n'avait confirmé.
    ouvrirLaPorte();
    const e = weekEinsaetze(woche()).map((x) => ({ ...x,
      date: new Date(MONTAG + "T08:00:00") }));
    const p = abschlussPruefung({ monat: "2026-08", einsaetze: e,
      statusMap: new Map(), lnState: {} });
    expect(p.einsaetze, "elle entre dans le périmètre du mois").toBe(1);
    expect(p.punkte.find((x) => x.id === "bestaetigt").offen,
      "le point « Alle Stunden bestätigt » compte enfin quelque chose").toBe(1);
    expect(p.punkte.find((x) => x.id === "ln").offen,
      "et son justificatif est réclamé").toBe(1);
    expect(p.bereit, "aucune clôture silencieuse").toBe(false);
  });
  it("un STORNIERT, lui, reste dehors de partout — la porte n'a pas trop ouvert", () => {
    ouvrirLaPorte();
    const w = woche("Storniert");
    const e = weekEinsaetze(w).map((x) => ({ ...x, date: new Date(MONTAG + "T08:00:00") }));
    expect(e[0].unbestaetigt,
      "on ne demande jamais de confirmer une Schicht annulée").toBeUndefined();
    const p = abschlussPruefung({ monat: "2026-08", einsaetze: e,
      statusMap: new Map(), lnState: {} });
    expect(p.einsaetze, "ABSCHLUSS ne la réclame pas").toBe(0);
    expect(p.bereit).toBe(true);
    expect(projektIst({ weeks: [w], projekt: PROJEKT }).schichten,
      "PROJEKTE non plus").toBe(0);
  });
  it("PRÜFASSISTENT : il le nomme, chiffré", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna",
      schichten: [{ datum: MONTAG, stunden: 8, bestaetigt: false }] }]);
    expect(a[0].typ).toBe("nicht_bestaetigt");
  });
  it("LN et RECHNUNG, eux, NE bougent PAS — et c'est la bonne réaction", () => {
    // La règle croisée la moins évidente de toute l'app : la porte de
    // confirmation commande la PAIE, pas la FACTURE. Le travail a été fait ;
    // que le Mitarbeiter ait cliqué ou non ne regarde pas le client. Couper
    // la facturation ici ferait perdre de l'argent à chaque oubli de clic.
    ouvrirLaPorte();
    const w = woche();
    expect(weekEinsaetze(w)[0].wirk.zaehlt, "la paie attend").toBe(false);
    expect(baustellenDerWoche(w), "mais le chantier reste facturable").toHaveLength(1);
    expect(tageImZeitraum(w, 0, "2026-08-10", "2026-08-14"),
      "et son jour reste couvert par un LN").toEqual([0]);
    // 07.11 ln-nur-bestaetigt (recalage nommé, décision le propriétaire B w1zj) : une Schicht non confirmée
    // n'est plus réclamée au Sakra/MA (« nicht möglich »). La facture, la couverture LN et le projet ne bougent pas.
    expect(lnRelevant(weekEinsaetze(w)[0]),
      "son justificatif n'est plus réclamé tant qu'elle n'est pas confirmée").toBe(false);
    expect(projektIst({ weeks: [w], projekt: PROJEKT }).schichten,
      "et le projet compte la prestation livrée").toBe(1);
    expect(projektIst({ weeks: [w], projekt: PROJEKT }).gesamtStunden,
      "avec ses heures — sinon la détection de Nachtrag rate les Mehrstunden")
      .toBeGreaterThan(0);
  });

  it("une fois CONFIRMÉE, tout revient d'un coup — et rien ne reste en arrière", () => {
    const w = woche();
    const e0 = weekEinsaetze(w)[0];
    const conf2 = { [wKey("KW33", "Anna")]: { schichten: { [sKey(e0)]: { st: "bestaetigt",
      ts: "2026-08-09T10:00:00Z", v: fingerprintVon(e0, MONTAG) } } } };
    setBestaetigungsTor({ conf: {}, conf2, ab: BESTAETIGUNG_PFLICHT_AB });
    const e = weekEinsaetze(w);
    expect(e[0].wirk.zaehlt, "elle compte").toBe(true);
    expect(e[0].unbestaetigt, "et la marque a disparu").toBeUndefined();
    expect(lohnVon(e).summe.count, "LOHN : elle part en paie").toBe(1);
    expect(lohnVon(e).summe.brutto).toBeGreaterThan(0);
    const st = wochenStatus(w, {}, conf2);
    expect(st.get(e[0].id).st, "BESTÄTIGUNG : verte").toBe("bestaetigt");
  });
});

// ============================================================
//  ACTE 2 — APRÈS LA CONFIRMATION, L'EL CHANGE LA SCHICHT
//  Attendu (§3.4) : la confirmation ne vaut QUE pour la version confirmée.
// ============================================================
describe("ACTE 2 · la Schicht change après coup — la confirmation doit se redemander", () => {
  const confirmerPuisChanger = (changement) => {
    const avant = woche();
    const e0 = weekEinsaetze(avant)[0];
    const conf2 = { [wKey("KW33", "Anna")]: { schichten: { [sKey(e0)]: { st: "bestaetigt",
      ts: "2026-08-09T10:00:00Z", v: fingerprintVon(e0, MONTAG),
      snap: { d: "2026-08-10", u: "07:00-16:00", b: "Kaiserslautern Hbf", t: "",
        f: "150 SA" } } } } };
    const apres = woche("", changement);
    return { conf2, apres, eApres: weekEinsaetze(apres)[0] };
  };

  it("l'HORAIRE change : la confirmation TIENT (ordre de le propriétaire du 22.10, 15 h 12)", () => {
    // Avant le 22.10 : « on ne fait pas travailler quelqu'un 2 h plus tôt
    // sans lui redemander » — geändert. L'ordre (famille clause 553, volet 5
    // Istzeiten) renverse : l'Uhrzeit ne périme plus une Bestätigung ; le
    // témoin FONCTION juste en dessous garde la règle verte armée.
    const { conf2, apres, eApres } = confirmerPuisChanger({ uhrzeit: "05:00-14:00" });
    const st = wochenStatus(apres, {}, conf2).get(eApres.id);
    expect(st.st).toBe("bestaetigt");
  });
  it("la FONCTION change : idem — c'est un autre métier, une autre PSA", () => {
    const { conf2, apres, eApres } = confirmerPuisChanger({ funktion: "100 SI" });
    expect(wochenStatus(apres, {}, conf2).get(eApres.id).st).toBe("geaendert");
  });
  it("RIEN ne change : la confirmation tient — on ne harcèle personne", () => {
    const { conf2, apres, eApres } = confirmerPuisChanger({});
    expect(wochenStatus(apres, {}, conf2).get(eApres.id).st).toBe("bestaetigt");
  });
  it("et la PORTE suit le même verdict : l'heure bougée reste confirmée et PAIE ; la fonction bougée, elle, ne paie pas", () => {
    // Même ordre du 22.10 (15 h 12) : torBestaetigt continue de payer une
    // Schicht confirmée dont l'heure a bougé — et le témoin « fonction »
    // prouve que la porte refuse toujours un vrai changement.
    const { conf2, apres } = confirmerPuisChanger({ uhrzeit: "05:00-14:00" });
    setBestaetigungsTor({ conf: {}, conf2, ab: BESTAETIGUNG_PFLICHT_AB });
    const e = weekEinsaetze(apres);
    expect(e[0].wirk.zaehlt,
      "la porte et l'écran ne peuvent pas dire deux choses différentes").toBe(true);
    expect(lohnVon(e).summe.brutto).toBeGreaterThan(0);
    const fn = confirmerPuisChanger({ funktion: "100 SI" });
    setBestaetigungsTor({ conf: {}, conf2: fn.conf2, ab: BESTAETIGUNG_PFLICHT_AB });
    const e2 = weekEinsaetze(fn.apres);
    expect(e2[0].wirk.zaehlt, "un autre métier reste à re-signer, et ne paie pas").toBe(false);
    expect(lohnVon(e2).summe.brutto).toBe(0);
  });
});

// ============================================================
//  ACTE 3 — L'EL CONSTATE « NICHT DURCHGEFÜHRT »
// ============================================================
describe("ACTE 3 · constat négatif — la paie, le projet et le Mitarbeiter suivent", () => {
  it("LOHN et PROJEKTE tombent à zéro, ensemble", () => {
    const e = weekEinsaetze(woche()).map((x) => ({ ...x,
      wirk: { zaehlt: false, lohn: false, zuschl: false, fuel: false,
        label: "Nicht durchgeführt" } }));
    expect(lohnVon(e).summe.brutto).toBe(0);
    expect(zaehltMit(e[0], {}, null)).toBe(false);
  });
  it("NOTIFICATION : le Mitarbeiter est prévenu, avec le motif", async () => {
    await durchfuehrungRepository.setzen({ tag: "KW33", name: "Anna", maId: "m1",
      schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt", grundId: "nicht_erschienen",
      notiz: "nicht am Treffpunkt", akteur: "Einsatzleitung",
      baustelle: "Kaiserslautern Hbf", datumLabel: "Mo 10.08." });
    const n = await notificationsRepository.list({ art: "ma", id: "m1" });
    const m = n.find((x) => x.typ === "schicht_nicht_durchgefuehrt");
    expect(m, "sans avertissement, il l'apprend sur sa fiche de paie").toBeTruthy();
    expect(m.text).toMatch(/Kaiserslautern Hbf/);
    expect(m.text).toMatch(/nicht am Treffpunkt/);
  });
  it("et RE-constater le MÊME fait ne fait pas sonner deux fois", async () => {
    const acte = { tag: "KW33", name: "Anna", maId: "m1", schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "EL",
      baustelle: "Kaiserslautern Hbf" };
    await durchfuehrungRepository.setzen(acte);
    await durchfuehrungRepository.setzen({ ...acte, notiz: "korrigiert" });
    const n = await notificationsRepository.list({ art: "ma", id: "m1" });
    expect(n.filter((x) => x.typ === "schicht_nicht_durchgefuehrt"),
      "un id déterministe REMPLACE la cloche au lieu d'en empiler une").toHaveLength(1);
  });
  it("DURCHFÜHRUNG : le constat se relit tel qu'il a été écrit", async () => {
    await durchfuehrungRepository.setzen({ tag: "KW33", name: "Anna",
      schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt", grundId: "nicht_erschienen",
      akteur: "EL" });
    const S = await sGet(DURCH_KEY, {});
    expect(statusVon(S, "KW33", "Anna", "b0:t0:p0")).toBe("nicht_durchgefuehrt");
  });
});

// ============================================================
//  ACTE 4 — LE MOIS EST CLÔTURÉ
// ============================================================
describe("ACTE 4 · mois clôturé — le verrou s'applique partout, sans être un mur", () => {
  const fermerJuillet = () => abschlussRepository.schliessen({ rolle: "master", monat: "2026-07",
    akteur: "GF" });

  it("DURCHFÜHRUNG : le mauvais profil est refusé", async () => {
    await fermerJuillet();
    await expect(durchfuehrungRepository.setzen({ tag: "KW28", name: "Anna",
      schichtKey: "b0:t0:p0", status: "durchgefuehrt", akteur: "Anna",
      rolle: "mitarbeiter", schichtDatum: "2026-07-12" }))
      .rejects.toThrow(/darf eine abgeschlossene Schicht nicht ändern/);
  });
  it("le BON profil AVEC motif passe — corriger reste possible", async () => {
    await fermerJuillet();
    await durchfuehrungRepository.setzen({ tag: "KW28", name: "Anna",
      schichtKey: "b0:t0:p0", status: "durchgefuehrt", akteur: "EL",
      rolle: "einsatzleiter", notiz: "Stunden nachgetragen", schichtDatum: "2026-07-12" });
    const S = await sGet(DURCH_KEY, {});
    expect(statusVon(S, "KW28", "Anna", "b0:t0:p0")).toBe("durchgefuehrt");
  });
  it("VERLAUF : la correction porte son NOM — nachtrag, pas « modification »", async () => {
    await fermerJuillet();
    await durchfuehrungRepository.setzen({ tag: "KW28", name: "Anna",
      schichtKey: "b0:t0:p0", status: "durchgefuehrt", akteur: "EL",
      rolle: "einsatzleiter", notiz: "Stunden nachgetragen", schichtDatum: "2026-07-12" });
    const v = (await verlaufListe()).filter((e) =>
      String(e.aktion || "").startsWith("korrektur_"));
    expect(v, "une correction sur mois clos ne se noie pas dans les constats ordinaires")
      .toHaveLength(1);
    expect(v[0].details.art).toBe("nachtrag");
    expect(v[0].details.wirktAuf, "et elle DIT ce qu'elle fait bouger")
      .toEqual(["Lohn", "Statistik", "Verlauf"]);
  });
  it("le GESTE DE MASSE saute le mois clos — et DIT lequel", async () => {
    await fermerJuillet();
    const r = await durchfuehrungRepository.alleDurchgefuehrt({ tag: "KW28", akteur: "EL",
      eintraege: [
        { name: "Anna", schichtKey: "b0:t0:p0", datum: "2026-07-12" },
        { name: "Bertil", schichtKey: "b0:t0:p1", datum: "2026-08-12" },
      ] });
    expect(r.anzahl, "un clic de masse ne porte pas de motif : il n'écrase pas").toBe(1);
    expect(r.uebersprungen.map((e) => e.name),
      "et le silence rendrait la clôture décorative").toEqual(["Anna"]);
  });
  it("le mois ROUVERT redevient modifiable — le verrou suit l'état, pas l'histoire", async () => {
    await fermerJuillet();
    await abschlussRepository.oeffnen({ rolle: "master", monat: "2026-07", akteur: "GF", grund: "Korrektur" });
    expect(await abschlussRepository.istGeschlossen("2026-07")).toBe(false);
    await durchfuehrungRepository.setzen({ tag: "KW28", name: "Anna",
      schichtKey: "b0:t0:p0", status: "durchgefuehrt", akteur: "Anna",
      rolle: "mitarbeiter", schichtDatum: "2026-07-12" });
    const S = await sGet(DURCH_KEY, {});
    expect(statusVon(S, "KW28", "Anna", "b0:t0:p0")).toBe("durchgefuehrt");
  });
  it("un AOÛT ouvert n'est pas touché par un JUILLET clos", async () => {
    await fermerJuillet();
    await durchfuehrungRepository.setzen({ tag: "KW33", name: "Anna",
      schichtKey: "b0:t0:p0", status: "durchgefuehrt", akteur: "Anna",
      rolle: "mitarbeiter", schichtDatum: "2026-08-12" });
    const S = await sGet(DURCH_KEY, {});
    expect(statusVon(S, "KW33", "Anna", "b0:t0:p0"),
      "fermer un mois ne ferme pas les autres").toBe("durchgefuehrt");
  });
});

// ============================================================
//  ACTE 5 — LE LN EST REFUSÉ DEUX FOIS
// ============================================================
describe("ACTE 5 · LN refusé deux fois — le déposant, la coordination et la file", () => {
  const refuser = (rec) => lnManagementRepository.ablehnen({ key: "KW33|0|0", rec,
    grundId: "unvollstaendig", note: "Zeiten fehlen", akteur: "LN-Management",
    baustelle: "Kaiserslautern Hbf", wer: "Anna", maId: "m1" });

  it("1er refus : le DÉPOSANT est prévenu, la coordination NON", async () => {
    const r = await refuser(null);
    expect(r.eskalation).toBe(false);
    const ma = await notificationsRepository.list({ art: "ma", id: "m1" });
    expect(ma.some((x) => x.typ === "ln_abgelehnt"),
      "sans avertissement il ne peut pas corriger").toBe(true);
    const tl = await notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
    expect(tl.some((x) => x.typ === "ln_eskalation"),
      "un premier refus reste une affaire entre deux personnes").toBe(false);
  });
  it("2e refus : la COORDINATION reprend la main, en critique", async () => {
    const r1 = await refuser(null);
    const r2 = await refuser(r1.rec);
    expect(r2.eskalation).toBe(true);
    const tl = await notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
    const e = tl.find((x) => x.typ === "ln_eskalation");
    expect(e.prioritaet).toBe("kritisch");
    expect(e.titel).toMatch(/2× abgelehnt/);
  });
  it("la FILE de travail le remonte en tête — deux refus pèsent", async () => {
    const l = lnPriorisieren([
      { lnId: "calme", baustelle: "Ruhig", betragOffen: 200 },
      { lnId: "chaud", baustelle: "KL", abgelehntZaehler: 2 },
    ]);
    expect(l[0].lnId).toBe("chaud");
  });
  it("l'ENREGISTREMENT garde motif, note et compteur — l'histoire ne s'efface pas", async () => {
    const r1 = await refuser(null);
    await lnManagementRepository.akzeptieren({ key: "KW33|0|0", rec: r1.rec,
      akteur: "LN-Management", baustelle: "KL", wer: "Anna" });
    const S = await sGet(LN_KEY, {});
    expect(S["KW33|0|0"].st, "corrigé puis accepté").toBe("geprueft");
    expect(S["KW33|0|0"].anzahlAblehnungen, "mais le refus a bien eu lieu").toBe(1);
  });
  it("ABSCHLUSS : tant que le LN manque, le mois n'est pas prêt", () => {
    const p = abschlussPruefung({ monat: "2026-08",
      einsaetze: [{ id: "e1", date: MONTAG, wirk: { zaehlt: true }, tag: 0, block: 0,
        weekTag: "KW33" }],
      statusMap: new Map([["e1", { st: "bestaetigt" }]]), lnState: {} });
    expect(p.punkte.find((x) => x.id === "ln").offen).toBe(1);
    expect(p.bereit).toBe(false);
  });
});

// ============================================================
//  ACTE 6 — LE NACHTRAG EST DÉCIDÉ
// ============================================================
describe("ACTE 6 · Nachtrag décidé — la recette, la prévision et le Projektmanager", () => {
  const deposer = async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "p1",
      betreff: "Mehrstunden", betrag: 3000 }, "PM");
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    return n;
  };

  it("déposé : la GF est prévenue, l'Erlös ne bouge PAS encore", async () => {
    await deposer();
    const gf = await notificationsRepository.list({ art: "dispo", drole: "chefin" });
    expect(gf.some((x) => x.typ === "nachtrag_eingereicht")).toBe(true);
    expect(nachtragErloesCt({ status: "eingereicht", betragCt: 300000 }),
      "un espoir n'est pas une recette").toBe(0);
  });
  it("GENEHMIGT : la recette entre, et le Projektmanager l'apprend", async () => {
    const n = await deposer();
    await projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "Kunde ok",
      { istGf: true });
    const pm = await notificationsRepository.list({ art: "dispo", drole: "projektmanager" });
    expect(pm.some((x) => x.typ === "nachtrag_entschieden")).toBe(true);
    const f = forecast({ erloesGesichertCt: 900000, istKostenCt: 600000,
      nachtraege: [{ status: "genehmigt", betragCt: 300000 }] });
    expect(f.nachtragGenehmigtCt).toBe(300000);
    expect(f.erloesSicherCt, "PRÉVISION : elle entre dans l'acquis").toBe(1200000);
  });
  it("ABGELEHNT : la recette n'entre JAMAIS, ni acquise ni espérée", async () => {
    const n = await deposer();
    await projekteRepository.nachtragStatus(n.id, "abgelehnt", "GF", "Kunde nein",
      { istGf: true });
    const f = forecast({ erloesGesichertCt: 900000, istKostenCt: 600000,
      nachtraege: [{ status: "abgelehnt", betragCt: 300000 }] });
    expect(f.nachtragGenehmigtCt).toBe(0);
    expect(f.nachtragOffenCt, "même pas dans les possibles").toBe(0);
    expect(f.erloesSicherCt).toBe(900000);
  });
  it("un AUSFALL du projet devient candidat — la fuite la plus discrète se voit", () => {
    const ist = projektIst({ weeks: [woche("Ausfallschicht bezahlt")], projekt: PROJEKT });
    expect(ist.ausfaelle, "ça coupe toujours : toujours candidat").toHaveLength(1);
    expect(ist.schichten, "sans compter comme prestation vendue").toBe(0);
  });
});

// ============================================================
//  ACTE 7 — LE VORSCHUSS EST COUPÉ EN DEUX FOIS
// ============================================================
describe("ACTE 7 · Vorschuss partiel — le solde, la cloche et le Prüfassistent", () => {
  // n°170 : horloge fixe — la règle « le 15 qui coupe » ne doit pas dépendre
  // du jour où le banc tourne.
  beforeAll(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-08-10T09:00:00Z")); });
  afterAll(() => { vi.useRealTimers(); });

  const poser = async () => {
    await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", name: "Anna",
      mitarbeiterId: "m1", betrag: 500, grund: "Auto-Reparatur" });
    const S = await sGet(SONSTIGE_KEY, {});
    const id = S.antraege[0].id;
    await sonstigeAntraegeRepository.antragBearbeiten({ id, status: "genehmigt",
      bearbeitetVon: "GF", darfEntscheiden: true });
    return id;
  };

  it("1re tranche : l'engagement N'EST PAS soldé, et le MA sait ce qu'il doit", async () => {
    const id = await poser();
    const a = await sonstigeAntraegeRepository.vorschussAbziehen({ id,
      abgezogenVon: "Lohn", monat: "2026-08", betrag: 300,
      aenderungsGrund: "in zwei Raten" });
    expect(a.status, "300 pris, 200 dus : l'affaire n'est pas close").toBe("genehmigt");
    const n = await notificationsRepository.list({ art: "ma", id: "m1" });
    expect(n.find((x) => x.typ === "vorschuss_abgezogen").text)
      .toMatch(/200,00 € von 500,00 €/);
  });
  it("la CLOCHE du Lohn reste — le fait n'est pas réglé", async () => {
    const id = await poser();
    await notificationsRepository.sende({ an: "dispo:lohn", id: "antrag-lohn:" + id,
      typ: "vorschuss_genehmigt", titel: "Abziehen", text: "x", prioritaet: "wichtig" });
    await sonstigeAntraegeRepository.vorschussAbziehen({ id, abgezogenVon: "Lohn",
      monat: "2026-08", betrag: 300, aenderungsGrund: "Rate 1" });
    const l = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(l.some((x) => x.id === "antrag-lohn:" + id),
      "il reste de l'argent à couper : la cloche RESTE").toBe(true);
  });
  it("2e tranche : soldé — et la cloche se retire d'elle-même", async () => {
    const id = await poser();
    await notificationsRepository.sende({ an: "dispo:lohn", id: "antrag-lohn:" + id,
      typ: "vorschuss_genehmigt", titel: "Abziehen", text: "x", prioritaet: "wichtig" });
    await sonstigeAntraegeRepository.vorschussAbziehen({ id, abgezogenVon: "Lohn",
      monat: "2026-08", betrag: 300, aenderungsGrund: "Rate 1" });
    const b = await sonstigeAntraegeRepository.vorschussAbziehen({ id,
      abgezogenVon: "Lohn", monat: "2026-09" });
    expect(b.status).toBe("abgezogen");
    expect(b.abzuege.map((z) => z.betrag)).toEqual([300, 200]);
    const l = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(l.some((x) => x.id === "antrag-lohn:" + id),
      "le fait est réglé : la cloche n'attend pas qu'on la lise").toBe(false);
  });
  it("PRÜFASSISTENT : tant que rien n'est coupé, il le réclame", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna", vorschussOffen: 500 }]);
    expect(a[0].typ).toBe("vorschuss_offen");
    expect(a[0].schwere).toBe("hoch");
  });
});

// ============================================================
//  ACTE 8 — LE MATÉRIEL EST SORTI, PUIS LA SCHICHT EST ANNULÉE
// ============================================================
describe("ACTE 8 · matériel sorti puis Schicht annulée — stock, action et argent", () => {
  it("MATERIAL : la sortie baisse le stock disponible", async () => {
    await materialRepository.inventarSpeichern({ rolle: "material", id: "a1", name: "ATWS", bestand: 10 });
    await materialRepository.bewegungBuchen({ artikelId: "a1", typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 3, wer: "Material", empfaenger: "Anna",
      gueltigeBaustellen: ["Kaiserslautern Hbf"] });
    const S = await sGet(MATERIAL_KEY, {});
    const dehors = S.bewegungen.reduce((s, b) =>
      s + (b.typ === "rueckgabe" ? -1 : 1) * (+b.menge || 0), 0);
    expect(dehors, "3 sont sur le chantier").toBe(3);
  });
  it("la CASCADE dit qu'il faut aller le chercher — elle ne l'efface pas", () => {
    const k = stornoKaskade([{ id: "p1", name: "ATWS", menge: 3, status: "auf Baustelle",
      kostenCt: 30000 }]);
    expect(k.zuErledigen, "quelqu'un doit y aller").toHaveLength(1);
    expect(k.positionen[0].folge).toMatch(/zurückholen/);
    expect(k.verlaufBleibt).toBe(true);
  });
  it("et l'ARGENT est chiffré, jamais soustrait en douce", () => {
    const k = stornoKaskade([{ id: "p1", status: "auf Baustelle", kostenCt: 30000 }]);
    expect(k.wertBetroffenCt).toBe(30000);
    expect(k.kostenHinweis).toMatch(/[Nn]ichts wird automatisch abgezogen/);
  });
  it("ce qui a été CONSOMMÉ reste dû — on ne libère que ce qui n'a pas servi", () => {
    expect(stornoKaskade([{ id: "p1", status: "benutzt", kostenCt: 30000 }])
      .wertBetroffenCt, "5 rouleaux déroulés ne se rendent pas").toBe(0);
  });
});

// ============================================================
//  ACTE 9 — LE VÉHICULE TOMBE EN PANNE / LE DOCUMENT EXPIRE
// ============================================================
describe("ACTE 9 · panne et document expiré — les autres modules cessent de proposer", () => {
  it("FAHRGEMEINSCHAFT : un véhicule à l'atelier n'est plus proposé", () => {
    expect(fahrzeugEinsatzFehler({ id: "f1", status: "werkstatt" }))
      .toMatch(/nicht einsetzbar/);
    expect(fahrzeugEinsatzFehler({ id: "f1", status: "verfuegbar" })).toBeNull();
  });
  it("le TÜV périmé passe AVANT le statut — une seule règle, celle du Fuhrpark", () => {
    const sperre = fahrzeugNutzungssperre({ id: "f1", tuevBis: "2026-06-01" },
      new Date("2026-08-07"));
    expect(fahrzeugEinsatzFehler({ id: "f1", status: "verfuegbar" }, { sperre }),
      "disponible mais sans contrôle technique : il ne roule pas").toBe(sperre);
  });
  it("VERWALTUNG : un Pflicht-Dokument périmé rend le Mitarbeiter non planifiable", () => {
    const TYP = { id: "t1", name: "SAKRA-Schein", pflicht: true };
    const DOK = { id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-08-01",
      createdAt: "2026-07-01T00:00:00Z" };
    const r = maPlanbar([DOK], [TYP], [], new Date("2026-08-07"));
    expect(r.planbar).toBe(false);
    expect(r.gruende[0].typName, "et l'on sait QUEL papier manque").toBe("SAKRA-Schein");
  });
  it("un exemplaire RENOUVELÉ débloque — l'historique ne punit pas", () => {
    const TYP = { id: "t1", name: "SAKRA-Schein", pflicht: true };
    const base = { mitarbeiterId: "m1", typId: "t1", createdAt: "2026-07-01T00:00:00Z" };
    expect(maPlanbar([{ ...base, id: "alt", ablaufAm: "2026-08-01" },
      { ...base, id: "neu", ablaufAm: "2027-06-30" }], [TYP], [],
    new Date("2026-08-07")).planbar).toBe(true);
  });
});

// ============================================================
//  ACTE 10 — LA BAUSTELLE EST SUPPRIMÉE
// ============================================================
describe("ACTE 10 · Baustelle supprimée — tout ce qui la nommait, et rien d'autre", () => {
  it("elle disparaît de TOUS les lecteurs de la semaine, d'un coup", () => {
    const w = woche();
    const apres = baustellenLoeschplan([w], { baustelle: "Kaiserslautern Hbf" }).weeks[0];
    expect(weekEinsaetze(apres), "plus d'Einsatz").toEqual([]);
    expect(baustellenDerWoche(apres), "plus rien à facturer").toEqual([]);
    expect(schichtTeam(apres, 0, 0), "plus d'équipe au Chat").toEqual([]);
    expect(projektIst({ weeks: [apres], projekt: PROJEKT }).schichten, "plus de Ist").toBe(0);
    expect(aktiveBaustellenNamen([apres]), "plus de nom actif").toEqual([]);
    expect(wochenTage(apres), "et plus de jour à traiter au LN").toEqual([]);
  });
  it("l'INVENTAIRE survit — supprimer un chantier ne vide pas le Lager", async () => {
    await materialRepository.inventarSpeichern({ rolle: "material", id: "a1", name: "ATWS", bestand: 10 });
    await materialRepository.bewegungBuchen({ artikelId: "a1", typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 3, wer: "M", empfaenger: "Anna",
      gueltigeBaustellen: ["Kaiserslautern Hbf"] });
    const plan = baustellenLoeschplan([woche()], { baustelle: "Kaiserslautern Hbf" });
    await baustelleSidecarsLoeschen(plan, { wer: "Disposition", grund: "Kunde abgesagt" });
    const S = await sGet(MATERIAL_KEY, {});
    expect(S.inventar.map((a) => a.id), "le stock reste au Lager").toEqual(["a1"]);
    // ------------------------------------------------------------------
    //  05.09.2026 · S77 — CE BANC SE RESSERRE, IL NE SE DÉSARME PAS.
    //
    //  Son sujet — « supprimer un chantier ne vide pas le Lager » — est non
    //  seulement gardé, il est ÉTENDU : le scénario S77 (« Wenn eine
    //  Baustelle verschwindet ») exige que les sorties encore dehors
    //  survivent et arment le radar sept jours (« 3 sorties → Rückgabe
    //  fällig … échéance 21.09 »), et range « le radar matériel ne s'arme
    //  pas » parmi ses signatures d'échec. Effacer l'AFFECTATION rendait les
    //  trois ATWS disponibles au comptoir alors qu'ils sont sur un chantier :
    //  le Lager n'était pas vidé, il était REMPLI de pièces qu'il n'a pas.
    //  L'écriture reste donc, MARQUÉE, et le stock ne bouge pas d'un gramme.
    // ------------------------------------------------------------------
    expect(S.bewegungen, "une seule ligne, celle qui est encore dehors").toHaveLength(1);
    expect(S.bewegungen[0], "marquée, jamais rebookée")
      .toMatchObject({ artikelId: "a1", typ: "ausgabe", menge: 3, baustelleEntfallen: true });
    expect(S.bewegungen.filter((b) => b.typ === "rueckgabe"),
      "signature d'échec : le matériel qui « rentre » tout seul").toEqual([]);
    expect(artikelStand(S.inventar[0], S.bewegungen).imLager,
      "10 − 3 : le comptoir ne récupère pas ce qui est sur le chantier").toBe(7);
  });
  it("l'AUDIT reste — effacer n'efface pas la preuve d'avoir effacé", async () => {
    const plan = baustellenLoeschplan([woche()], { baustelle: "Kaiserslautern Hbf" });
    await baustelleSidecarsLoeschen(plan, { wer: "Disposition", grund: "Kunde abgesagt" });
    const audit = await sGet(BAUSTELLE_DELETE_AUDIT_KEY, []);
    expect(audit[0]).toMatchObject({ baustelle: "Kaiserslautern Hbf",
      wer: "Disposition", grund: "Kunde abgesagt", kaesten: 1 });
  });
  it("un AUTRE chantier n'est pas emporté au passage", () => {
    const w = { tag: "KW33", monday: MONTAG, blocks: [
      woche().blocks[0],
      { ...woche().blocks[0], titles: ["Homburg (Saar)", "", "", "", "", "", ""] },
    ] };
    const apres = baustellenLoeschplan([w], { baustelle: "Kaiserslautern Hbf" }).weeks[0];
    expect(apres.blocks.map((b) => b.titles[0])).toEqual(["Homburg (Saar)"]);
    expect(weekEinsaetze(apres).map((e) => e.baustelle)).toEqual(["Homburg (Saar)"]);
  });
});

// ============================================================
//  ACTE 11 — LES QUATRE DÉCISIONS DE SCHICHT, VUES DE PARTOUT
//  Le test qui résume tous les autres : quatre décisions métier doivent
//  produire quatre empreintes DISTINCTES à travers les modules. Deux qui
//  se confondraient seraient deux décisions qu'on ne peut pas distinguer.
// ============================================================
describe("ACTE 11 · quatre décisions, quatre empreintes distinctes", () => {
  const empreinte = (st) => {
    const w = woche(st);
    const e = weekEinsaetze(w);
    const ist = projektIst({ weeks: [w], projekt: PROJEKT });
    return {
      lohnZaehlt: e.length ? zaehltMit(e[0], {}, null) : null,
      zuschlaege: e.length ? e[0].wirk.zuschl : null,
      kraftstoff: e.length ? e[0].wirk.fuel : null,
      brutto: lohnVon(e).summe.brutto,
      lnTage: tageImZeitraum(w, 0, "2026-08-10", "2026-08-14").length,
      rechnungBaustellen: baustellenDerWoche(w).length,
      projektSchichten: ist.schichten,
      projektAusfaelle: ist.ausfaelle.length,
      bestaetigbar: gedeckteEinsaetze(w, { name: "Anna", umfang: "woche" }).length,
      chatTeam: schichtTeam(w, 0, 0).length,
    };
  };

  it("les quatre empreintes diffèrent — aucune décision n'en imite une autre", () => {
    const e = ["", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Storniert"]
      .map(empreinte);
    expect(new Set(e.map((x) => JSON.stringify(x))).size).toBe(4);
  });
  it("NORMALE : tout compte, partout", () => {
    expect(empreinte("")).toMatchObject({ lohnZaehlt: true, zuschlaege: true,
      kraftstoff: true, lnTage: 1, rechnungBaustellen: 1, projektSchichten: 1,
      projektAusfaelle: 0, bestaetigbar: 1, chatTeam: 1 });
    expect(empreinte("").brutto).toBeGreaterThan(0);
  });
  it("AUSFALL BEZAHLT : payée, sans majoration, candidate au Nachtrag", () => {
    expect(empreinte("Ausfallschicht bezahlt")).toMatchObject({ lohnZaehlt: true,
      zuschlaege: false, kraftstoff: false, projektSchichten: 0, projektAusfaelle: 1 });
    expect(empreinte("Ausfallschicht bezahlt").brutto).toBeGreaterThan(0);
  });
  it("AUSFALL UNBEZAHLT : rien n'est payé, mais elle reste candidate", () => {
    expect(empreinte("Ausfallschicht unbezahlt")).toMatchObject({ lohnZaehlt: false,
      brutto: 0, projektSchichten: 0, projektAusfaelle: 1 });
  });
  it("STORNIERT : rien nulle part — SAUF le fil de discussion, qui garde l'histoire", () => {
    expect(empreinte("Storniert")).toMatchObject({ lohnZaehlt: false, brutto: 0,
      lnTage: 0, rechnungBaustellen: 0, projektSchichten: 0, projektAusfaelle: 0,
      bestaetigbar: 0 });
    expect(empreinte("Storniert").chatTeam,
      "annuler une Schicht n'efface pas ce qui s'y est dit").toBe(1);
  });
});

// ============================================================
//  §Z — ANNEXE : la donnée DÉGRADÉE ne doit éteindre aucun écran.
//  (Contrôle de la famille 16, appliqué à la fonction la plus consommée
//   de l'app : 39 fichiers hors tests, 15 modules.)
// ============================================================
describe("§Z · une semaine incomplète ne fait tomber aucun module", () => {
  const DEGRADEES = {
    "sans blocks": { tag: "KW33", monday: MONTAG },
    "blocks vide": { tag: "KW33", monday: MONTAG, blocks: [] },
    "bloc null": { tag: "KW33", monday: MONTAG, blocks: [null] },
    "bloc nu": { tag: "KW33", monday: MONTAG, blocks: [{}] },
    "sans days": { tag: "KW33", monday: MONTAG, blocks: [{ titles: ["KL"], pers: [] }] },
    "days trop court": { tag: "KW33", monday: MONTAG,
      blocks: [{ titles: ["KL"], days: [{ uhrzeit: "07:00-16:00" }], pers: [] }] },
    "sans titles": { tag: "KW33", monday: MONTAG,
      blocks: [{ days: [{ uhrzeit: "07:00-16:00", kunde: "DB" }, {}, {}, {}, {}, {}, {}],
        pers: [{ perDay: [{ gemeldet: "Anna" }, {}, {}, {}, {}, {}, {}] }] }] },
    "sans pers": { tag: "KW33", monday: MONTAG,
      blocks: [{ titles: ["KL"], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}] }] },
    "perDay trop court": { tag: "KW33", monday: MONTAG,
      blocks: [{ titles: ["KL"],
        days: [{}, {}, {}, { uhrzeit: "07:00-16:00", kunde: "DB" }, {}, {}, {}],
        pers: [{ perDay: [{ gemeldet: "Anna" }] }] }] },
    "pers sans perDay": { tag: "KW33", monday: MONTAG,
      blocks: [{ titles: ["KL"],
        days: [{ uhrzeit: "07:00-16:00", kunde: "DB" }, {}, {}, {}, {}, {}, {}],
        pers: [{}] }] },
    "sans mat": { tag: "KW33", monday: MONTAG,
      blocks: [{ titles: ["KL"], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}],
        pers: [] }] },
    "sans monday": { tag: "KW33", blocks: [{ titles: ["KL"],
      days: [{ uhrzeit: "07:00-16:00", kunde: "DB" }, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ gemeldet: "Anna" }, {}, {}, {}, {}, {}, {}] }] }] },
  };

  const CONSOMMATEURS = {
    "woche · weekEinsaetze": (w) => weekEinsaetze(w),
    "woche · blockHatEinsatz": (w) => ((w.blocks) || []).map(blockHatEinsatz),
    "woche · aktiveBaustellenNamen": (w) => aktiveBaustellenNamen([w]),
    "woche · packWeek (SAUVEGARDE)": (w) => packWeek(w),
    "woche · aller-retour magasin": (w) => weekEinsaetze(unpackWeek(packWeek(w))),
    "bestaetigung · gedeckteEinsaetze": (w) =>
      gedeckteEinsaetze(w, { name: "Anna", umfang: "woche" }),
    "bestaetigung · wochenStatus": (w) => wochenStatus(w, {}, {}),
    "durchfuehrung · arbeitsliste": (w) =>
      arbeitsliste(w, {}, new Date("2026-08-20"), weekEinsaetze(w)),
    "chat · schichtTeam": (w) => schichtTeam(w, 0, 0),
    "chat · maSchichten": (w) => maSchichten({ weeks: [w] }, "Anna", new Date("2026-08-01")),
    "projekte · projektIst": (w) => projektIst({ weeks: [w], projekt: PROJEKT }),
    "ln · wochenTage": (w) => wochenTage(w),
    "ln · tageImZeitraum": (w) => tageImZeitraum(w, 0, "2026-08-10", "2026-08-14"),
    "ln · lnManagementListe": (w) => lnManagementListe(w, {}, SD),
    "ln · lnBaustellenboxen": (w) => lnBaustellenboxen(w, {}, SD),
    "ln · baustellenDerWoche": (w) => baustellenDerWoche(w),
    "ln · rechnungAbgleich": (w) => rechnungAbgleich(w, { rows: [] }),
    "fahrgemeinschaft · baustellenMitBedarf": (w) =>
      baustellenMitBedarf({ weeks: [w], datumIso: MONTAG }),
    "cascade · baustellenLoeschplan": (w) => baustellenLoeschplan([w], { baustelle: "KL" }),
    "lohn · berechneLohnMonat": (w) => lohnVon(weekEinsaetze(w)),
  };

  for (const [nom, w] of Object.entries(DEGRADEES)) {
    it(`« ${nom} » traverse les ${Object.keys(CONSOMMATEURS).length} consommateurs`, () => {
      const morts = [];
      for (const [wo, fn] of Object.entries(CONSOMMATEURS)) {
        try { fn(w); } catch (e) { morts.push(`${wo} → ${e.message}`); }
      }
      expect(morts, "un champ manquant ne doit éteindre AUCUN écran").toEqual([]);
    });
  }

  it("la semaine SAINE et le bloc VIDE du catalogue passent aussi", () => {
    for (const w of [woche(), { tag: "KW33", monday: MONTAG, blocks: [emptyBlock()] }]) {
      const morts = [];
      for (const [wo, fn] of Object.entries(CONSOMMATEURS)) {
        try { fn(w); } catch (e) { morts.push(`${wo} → ${e.message}`); }
      }
      expect(morts).toEqual([]);
    }
  });
  it("l'aller-retour au magasin ne perd ni ne fabrique d'Einsatz", () => {
    const a = weekEinsaetze(woche()).map((e) => ({ ...e, wirk: null }));
    const b = weekEinsaetze(unpackWeek(packWeek(woche()))).map((e) => ({ ...e, wirk: null }));
    expect(b, "ce qui repart du magasin est ce qui y est entré").toEqual(a);
  });
  it("et les numéros de facturation survivent au magasin", () => {
    const e = weekEinsaetze(unpackWeek(packWeek(woche())))[0];
    expect(e).toMatchObject({ anr: "A-4711", pnr: "PR-100", kunde: "DB Netz" });
  });
});
