// ============================================================
//  R18 · ANTRÄGE ET ÉCHANGES — BATTERIE V10 JOUÉE EN MACHINE, 03.09.2026.
//  RUBRIQUES A2 (un chiffre suivi de bout en bout), A11 (l'argent) et
//  A13 (la trace).
//
//  CE QUE LE DOSSIER DEMANDE, MOT POUR MOT :
//   A2  « Un Schichttausch suivi : la demande, les deux portes consultées,
//        la décision, les deux plans changés, les deux notifications, la
//        paie qui suit (frontière R1). »
//   A11 « Le Vorschuss naît ici et sa dette vit en R3 : la frontière prouvée
//        des deux côtés ; le Tausch ne change pas un centime sans que la paie
//        le lise (R1). »
//   A13 « Qui a demandé, qui a décidé, avec quel motif ; le Tausch écrit les
//        DEUX côtés de son geste. »
//
//  COMMENT ON JOUE : le magasin réel (`sonstigeAntraegeRepository`) sur le
//  magasin en mémoire, le VRAI plan (`planungRepository`), et les lecteurs
//  d'aval de la paie (`computeWeek`, `weekEinsaetze`) — jamais l'écran, et
//  jamais une lecture de source à la place d'un geste.
//
//  LES FRONTIÈRES, PROUVÉES DES DEUX CÔTÉS :
//   · R1 (la paie) : côté R18 le Tausch écrit la case ; côté R1 `computeWeek`
//     compte les minutes AU NOM DU COLLÈGUE et plus à celui du demandeur.
//   · R3 (la dette du Vorschuss) : côté R18 la naissance écrit `betrag` et
//     `abzugFaellig` ; côté R3 `vorschussRest` / `abzugStand` / la coupe
//     lisent EXACTEMENT ces deux champs-là, sans en inventer un troisième.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { emptyBlock, computeWeek, weekEinsaetze } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { abzugStand } from "../logic.js";
import { vorschussRest } from "../timeline.js";

const GESENDET = [];
const ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

const TAG = "17.08-23.08.26";
const MONDAY = "2026-08-17";
const MI = 2, DO = 3;
const ANNA = "p-a2-anna", BODO = "p-a2-bodo";
const NOM_A = "ANNA MUSTER", NOM_B = "BODO BEISPIEL";

/** La semaine telle que la Disposition l'écrit : mercredi et jeudi planifiés,
 *  Anna `gemeldet` sur les deux. C'est la matière que la paie lira. */
function woche(statusMi = "") {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  for (const d of [MI, DO]) {
    b.titles[d] = "P-A2-R18";
    b.days[d].uhrzeit = "07:00-15:00";
    b.days[d].kunde = "Kunde";
  }
  b.days[MI].status = statusMi;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  for (const d of [MI, DO]) b.pers[0].perDay[d].gemeldet = NOM_A;
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

const schichtRef = { weekTag: TAG, block: 0, tag: MI, label: "Mi 19.08." };

beforeEach(async () => {
  setDemo(true); GESENDET.length = 0; ZURUECK.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche(""));
});

const cloches = (an) => GESENDET.filter((n) => n.an === an);

// ------------------------------------------------------------
//  A2 — UN CHIFFRE SUIVI DE BOUT EN BOUT
// ------------------------------------------------------------
describe("R18 · A2 — un Schichttausch suivi de la demande jusqu'à la paie", () => {
  it("le circuit entier : demande, deux portes, décision, plan changé, deux notifications", async () => {
    // ① LA DEMANDE. Anna demande d'échanger SON mercredi avec Bodo.
    const a = await repo.antragStellen({
      mitarbeiterId: ANNA, name: NOM_A, typ: "tausch",
      schichtRef, zielMitarbeiterId: BODO, grund: "Arzttermin",
    });
    // La demande NOMME un collègue : elle ne part pas à la décision, elle part
    // chez lui (11.08 — « on n'échange pas la Schicht de quelqu'un sans son
    // accord »).
    expect(a.status, "elle attend d'abord la Zusage du collègue").toBe("kollege");

    // ② LES DEUX PORTES CONSULTÉES. La porte du planning (n°245) a été
    //    consultée au dépôt — la preuve : le même dépôt sur un jour annulé est
    //    refusé (joué plus bas). Et la porte du collègue est OUVERTE : il est
    //    prévenu, il n'apprend pas la chose par le plan.
    expect(cloches("dispo:verwaltung").map((n) => n.id)).toContain("antrag:" + a.id);
    expect(cloches("ma:" + BODO).map((n) => n.id)).toContain("tausch-anfrage:" + a.id);

    // ③ LE COLLÈGUE RÉPOND. Sa parole est une porte, pas une politesse.
    const z = await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    expect(z.status, "sa Zusage rend la demande à l'Einsatzleitung").toBe("beantragt");
    expect(cloches("dispo:einsatzleiter").map((n) => n.id))
      .toContain("tausch-entscheiden:" + a.id);

    // ④ LA DÉCISION. Elle ne touche pas le plan : elle produit un Vorschlag.
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    expect(g.status).toBe("genehmigt");
    const wNachEntscheid = await planungRepository.readWeek(TAG);
    expect(wNachEntscheid.blocks[0].pers[0].perDay[MI].gemeldet,
      "accorder n'écrit RIEN dans le plan — c'est le geste suivant qui l'écrit")
      .toBe(NOM_A);
    expect(cloches("dispo:einsatzleiter").map((n) => n.id))
      .toContain("tausch-umsetzen:" + a.id);

    // ⑤ LE PLAN CHANGE — d'un seul geste cohérent, et c'est l'appelant qui
    //    tient la semaine (exactement ce que fait SonstigeAntraegeBereich).
    const u = await repo.tauschUmsetzen({ id: a.id, umgesetztVon: "Vera Klein",
      anwenden: async (x) => {
        const w = await planungRepository.readWeek(x.schichtRef.weekTag);
        w.blocks[x.schichtRef.block].pers[0].perDay[x.schichtRef.tag].gemeldet = NOM_B;
        await planungRepository.writeWeek(x.schichtRef.weekTag, w);
      } });
    expect(u.status).toBe("umgesetzt");

    // ⑥ LES DEUX NOTIFICATIONS. « Les DEUX concernés l'apprennent. »
    expect(cloches("ma:" + ANNA).map((n) => n.id)).toContain("tausch-fertig:" + a.id + ":" + ANNA);
    expect(cloches("ma:" + BODO).map((n) => n.id)).toContain("tausch-fertig:" + a.id + ":" + BODO);
    // Et la cloche du travail FAIT se retire (§11.1).
    expect(ZURUECK).toContain("tausch-umsetzen:" + a.id);

    // ⑦ FRONTIÈRE R1 — LA PAIE QUI SUIT. Côté R18 : la case porte Bodo.
    //    Côté R1 : `computeWeek`, ce que lisent le Lohn et le Zahlen-Cockpit,
    //    compte le mercredi AU NOM DE BODO et plus à celui d'Anna.
    const week = await planungRepository.readWeek(TAG);
    expect(week.blocks[0].pers[0].perDay[MI].gemeldet).toBe(NOM_B);
    const C = computeWeek(week);
    const minuten = (nom) => weekEinsaetze(week)
      .filter((e) => e.tag === MI && String(e.name || "").toUpperCase() === nom)
      .reduce((s, e) => s + (e.wirk.zaehlt ? e.net : 0), 0);
    expect(minuten(NOM_B), "le mercredi est désormais payé à Bodo").toBeGreaterThan(0);
    expect(minuten(NOM_A), "et plus à Anna").toBe(0);
    // La paie NOMME les deux : Anna garde son jeudi, Bodo gagne le mercredi.
    expect(Object.keys(C.perMA).map((k) => k.toUpperCase())).toContain(NOM_B);
    expect(Object.keys(C.perMA).map((k) => k.toUpperCase())).toContain(NOM_A);
  });

  it("frontière R8 — la porte du planning est consultée pour le dépôt ET pour l'écriture", async () => {
    // Côté R18 : le magasin pose la question « cette Schicht a-t-elle encore
    // lieu ? » aux DEUX bouts du circuit. Côté R8/R10 (« storniert = storniert
    // partout ») : le plan répond, et son mot fait loi ici.
    await planungRepository.writeWeek(TAG, woche("Storniert"));
    await expect(repo.antragStellen({
      mitarbeiterId: ANNA, name: NOM_A, typ: "tausch",
      schichtRef, zielMitarbeiterId: BODO, grund: "Arzttermin",
    }), "le dépôt sur un jour annulé est refusé PAR LE MAGASIN")
      .rejects.toThrow(/findet nicht statt/);

    // …et l'annulation SURVENUE PENDANT l'examen arrête le bout du circuit.
    await planungRepository.writeWeek(TAG, woche(""));
    const a = await repo.antragStellen({
      mitarbeiterId: ANNA, name: NOM_A, typ: "tausch",
      schichtRef, zielMitarbeiterId: BODO, grund: "Arzttermin" });
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    await planungRepository.writeWeek(TAG, woche("Storniert"));
    let angewendet = false;
    await expect(repo.tauschUmsetzen({ id: a.id, umgesetztVon: "Vera Klein",
      anwenden: async () => { angewendet = true; } }))
      .rejects.toThrow(/findet nicht statt/);
    expect(angewendet, "le refus tombe AVANT l'écriture au plan").toBe(false);
  });
});

// ------------------------------------------------------------
//  A11 — L'ARGENT
// ------------------------------------------------------------
describe("R18 · A11 — l'argent : le Vorschuss naît ici, sa dette vit en R3", () => {
  it("frontière R3 prouvée des deux côtés : ce que R18 écrit est EXACTEMENT ce que la dette lit", async () => {
    vi.setSystemTime(new Date("2026-01-10T09:00:00.000Z"));
    const a = await repo.antragStellen({
      mitarbeiterId: ANNA, name: NOM_A, typ: "vorschuss", betrag: "300", grund: "Umzug" });
    // CÔTÉ R18 — la naissance : le montant, et rien d'autre, entre au magasin.
    expect(a.betrag).toBe(300);
    expect(a.abzugFaellig, "l'échéance n'existe pas avant l'accord").toBeUndefined();

    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Rita Chef", darfEntscheiden: true });
    // L'accord pose les DEUX champs que R3 lira, et le Lohn est prévenu avec
    // la date — c'est cette date-là qui sera opposable au Mitarbeiter.
    expect(g.abzugFaellig).toBe("2026-01-15");
    const lohn = cloches("dispo:lohn").find((n) => n.id === "antrag-lohn:" + a.id);
    expect(lohn, "le Lohn est nommément prévenu").toBeTruthy();
    expect(lohn.text).toContain("fällig 15.01.2026"); expect(lohn.text).not.toContain("2026-01-15");   // 11.11.2026 (P065-G2) : la même échéance, au format de l'écran
    expect(lohn.text).toMatch(/300/);

    // CÔTÉ R3 — la dette : elle ne lit QUE ces champs-là.
    expect(vorschussRest(g, [])).toMatchObject({ soll: 300, bereits: 0, rest: 300, vollstaendig: false });
    const stand = abzugStand(g, new Date("2026-01-12T00:00:00.000Z"));
    expect(stand, "la dette existe avant l'échéance").toMatchObject({ stufe: "offen", faellig: "2026-01-15", rest: 300 });
    expect(abzugStand(g, new Date("2026-01-20T00:00:00.000Z")).stufe, "et devient en retard après")
      .toBe("ueberfaellig");
    vi.useRealTimers();
  });

  it("la coupe partielle : la dette s'étale, elle ne s'efface pas, et le Mitarbeiter le sait", async () => {
    vi.setSystemTime(new Date("2026-01-10T09:00:00.000Z"));
    const a = await repo.antragStellen({
      mitarbeiterId: ANNA, name: NOM_A, typ: "vorschuss", betrag: 300, grund: "Umzug" });
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Rita Chef", darfEntscheiden: true });
    // Le mois de janvier ne porte que 100 € : la règle écrête et REPORTE.
    const n1 = await repo.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn",
      monat: "2026-01", verfuegbar: 100 });
    expect(n1.abzugBetrag).toBe(100);
    expect(n1.status, "une coupe partielle ne solde pas l'engagement").toBe("genehmigt");
    expect(n1.abzugFaellig, "le reste redevient dû le 15 du mois SUIVANT").toBe("2026-02-15");
    expect(vorschussRest(n1, n1.abzuege.map((z) => ({ antragId: a.id, betrag: z.betrag }))).rest).toBe(200);
    // Le Mitarbeiter reçoit le RESTE en toutes lettres — c'est son argent.
    const info = cloches("ma:" + ANNA).find((n) => n.id === "vorschuss-abzug:" + a.id);
    expect(info.text).toMatch(/200/);
    // Et la cloche du Lohn RESTE : le fait n'est pas réglé.
    expect(ZURUECK).not.toContain("antrag-lohn:" + a.id);

    // Février solde. Le fait est réglé : la cloche se retire.
    const n2 = await repo.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn", monat: "2026-02" });
    expect(n2.status).toBe("abgezogen");
    expect(ZURUECK).toContain("antrag-lohn:" + a.id);
    // Et une TROISIÈME coupe est refusée : « nichts mehr offen » (§7 ④).
    await expect(repo.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn", monat: "2026-03" }))
      .rejects.toThrow(/bereits im Lohn .* abgezogen/);   // décision M1 13:10Z, PR-lohn-c-01
    vi.useRealTimers();
  });

  it("le Tausch ne change pas un centime sans que la paie le lise (R1)", async () => {
    // Le Tausch n'a pas de `betrag` — l'argent qu'il déplace est celui du PLAN,
    // et il ne se déplace que par la case écrite. Preuve : l'Antrag `umgesetzt`
    // ne porte aucun montant, et pourtant les minutes ont changé de nom (A2 ⑦).
    const a = await repo.antragStellen({
      mitarbeiterId: ANNA, name: NOM_A, typ: "tausch",
      schichtRef, zielMitarbeiterId: BODO, grund: "Arzttermin" });
    expect(a.betrag, "un Tausch ne porte pas de montant").toBe(null);
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    // Le geste SANS `anwenden` : le magasin marque « umgesetzt », mais le plan
    // n'a pas bougé — donc la paie ne bouge pas non plus. L'argent ne suit que
    // le plan, jamais le statut de l'Antrag.
    await repo.tauschUmsetzen({ id: a.id, umgesetztVon: "Vera Klein" });
    const week = await planungRepository.readWeek(TAG);
    expect(week.blocks[0].pers[0].perDay[MI].gemeldet,
      "sans écriture au plan, la paie ne voit RIEN changer").toBe(NOM_A);
    const C = computeWeek(week);
    expect(Object.keys(C.perMA).map((k) => k.toUpperCase())).not.toContain(NOM_B);
  });
});

// ------------------------------------------------------------
//  A13 — LA TRACE
// ------------------------------------------------------------
describe("R18 · A13 — qui a demandé, qui a décidé, avec quel motif", () => {
  it("le Tausch écrit les DEUX côtés de son geste au Verlauf central", async () => {
    const a = await repo.antragStellen({
      mitarbeiterId: ANNA, name: NOM_A, typ: "tausch",
      schichtRef, zielMitarbeiterId: BODO, grund: "Arzttermin" });
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    await repo.tauschUmsetzen({ id: a.id, umgesetztVon: "Vera Klein",
      anwenden: async () => {} });

    const log = (await verlaufListe("antraege")).filter((e) => e.ref && e.ref.antragId === a.id);
    const par = (aktion) => log.find((e) => e.aktion === aktion);
    // ① QUI A DEMANDÉ — le demandeur est nommé, et l'état écrit est celui qui
    //    a réellement été écrit (11.08 : plus de « beantragt » en dur).
    expect(par("antrag_gestellt")).toMatchObject({ akteur: NOM_A, rolle: "mitarbeiter", nachher: "kollege" });
    // ② LE CÔTÉ DU COLLÈGUE — son geste à lui, sous son propre nom.
    expect(par("tausch_kollege_ja")).toMatchObject({ akteur: BODO, vorher: "kollege", nachher: "beantragt" });
    // ③ QUI A DÉCIDÉ, et avec quel ancien→nouveau.
    expect(par("antrag_genehmigt")).toMatchObject({ akteur: "Vera Klein", vorher: "beantragt", nachher: "genehmigt" });
    // ④ QUI A ÉCRIT LE PLAN — le second côté du geste du Tausch.
    expect(par("tausch_umgesetzt")).toMatchObject({ akteur: "Vera Klein", vorher: "genehmigt", nachher: "umgesetzt" });
    expect(log.length, "quatre actes, quatre lignes — aucune muette").toBeGreaterThanOrEqual(4);
  });

  it("le MOTIF du refus est écrit dans la trace, pas seulement affiché", async () => {
    const a = await repo.antragStellen({
      mitarbeiterId: ANNA, name: NOM_A, typ: "vorschuss", betrag: 200, grund: "Umzug" });
    // La loi du refus : sans motif, pas de refus (doctrine du 09.08).
    await expect(repo.antragBearbeiten({ id: a.id, status: "abgelehnt",
      bearbeitetVon: "Rita Chef", darfEntscheiden: true }))
      .rejects.toThrow(/braucht einen Grund/);
    await repo.antragBearbeiten({ id: a.id, status: "abgelehnt", notiz: "Kasse zu knapp",
      bearbeitetVon: "Rita Chef", darfEntscheiden: true });
    const e = (await verlaufListe("antraege"))
      .find((x) => x.aktion === "antrag_abgelehnt" && x.ref && x.ref.antragId === a.id);
    expect(e.grund, "le motif vit dans le journal, pas seulement dans la cloche").toBe("Kasse zu knapp");
    expect(e.akteur).toBe("Rita Chef");
    // Et le demandeur le reçoit VERBATIM.
    const cloche = cloches("ma:" + ANNA).find((n) => n.id === "antrag-entscheid:" + a.id);
    expect(cloche.text).toContain("Kasse zu knapp");
  });

  it("le pointage aussi laisse sa trace — la présence entre dans la chaîne de l'argent", async () => {
    const c = await repo.checkinBuchen({ zuweisungRef: "z-a13-1", mitarbeiterId: ANNA,
      startIso: new Date().toISOString(), baustelle: "100 SI" });
    const e = (await verlaufListe("antraege"))
      .find((x) => x.aktion === "checkin_gebucht" && x.ref && x.ref.checkinId === c.id);
    expect(e, "aucune présence sans trace (doctrine n°158)").toBeTruthy();
    expect(e).toMatchObject({ akteur: ANNA, rolle: "mitarbeiter" });
    expect(e.ref.zuweisungRef).toBe("z-a13-1");
  });
});
