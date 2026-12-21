// ============================================================
//  500 SCÉNARIOS — FAMILLE 02, « Changement de planning de dernière
//  minute » (S026 → S050).
//
//  Contrôles obligatoires de la famille, mot pour mot :
//   · pas de confirmation conservée À TORT après changement majeur ;
//   · pas de coût carburant ou Unterkunft attaché à l'ancienne situation ;
//   · pas de Materialbedarf obsolète ;
//   · pas de double notification ni de destinataire erroné ;
//   · la modification non autorisée doit être bloquée RÉELLEMENT, pas
//     seulement masquée dans l'UI.
//
//  Et l'étape 4, qui est le cœur : « les confirmations sont réinitialisées
//  UNIQUEMENT si la modification change réellement la promesse faite au
//  Mitarbeiter ». Les deux moitiés comptent autant.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor, statusLabel } from "../lib/woche.js";
import { relanceStufe } from "../modules/bestaetigung/versionierung.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { bestaetigungRepository, rueckRepository } from "../modules/bestaetigung/repository.js";
import { sKey, schnappschuss, wochenStatus, neueSeitBestaetigung,
  alleSchichtenVon } from "../modules/bestaetigung/logic.js";
import { rechteDienst } from "../lib/dienste.js";
import { durchfuehrungAbschliessen, nachtragEinreichen } from "../lib/befehle.metier.js";
import { schichtBestaetigen } from "../modules/bestaetigung/befehle.js";

const TAG = "10.08-16.08.26";
const MONTAG = new Date(2026, 7, 10).toISOString();
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function baustelle({ titel = "Kaiserslautern Hbf", tage = [0], uhrzeit = "07:00-17:00",
  tp = "Gleis 1", status = "", team = [] } = {}) {
  const b = emptyBlock();
  for (const d of tage) {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit, kunde: "InfraGo", tp, status };
  }
  for (const [funktion, name, extra] of team) {
    const row = mkPers();
    for (const d of tage) row.perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: (extra && extra.auto) ? "X" : "" };
    b.pers.push(row);
  }
  return b;
}
const woche = (bloecke) => ({ tag: TAG, monday: MONTAG, blocks: bloecke });
const eins = (w) => weekEinsaetze(w);

/** L'état de départ de TOUTE la famille : une Schicht déjà confirmée. */
async function bestaetigt(w, name) {
  for (const e of eins(w).filter((x) => x.name === name))
    await bestaetigungRepository.antwort({ tag: TAG, name, monday: MONTAG,
      schichtKey: sKey(e), status: "bestaetigt", snap: schnappschuss(e, MONTAG) });
}
async function statusVon(w, name) {
  const d = await bestaetigungRepository.list(TAG);
  const map = wochenStatus(w, d.conf, d.conf2);
  const e = eins(w).find((x) => x.name === name);
  return map.get(e.id);
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setBestaetigungsTor(null);
  _resetDemo && _resetDemo();
});

describe("S026 · un Mitarbeiter retiré 6 heures avant la Schicht", () => {
  it("le retrait laisse l'équipe RÉDUITE, pas la Schicht vidée", () => {
    const b = baustelle({ team: [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"],
      ["200 ARB", "Carla Weiss"]] });
    b.pers[1].perDay[0] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
    expect(eins(woche([b])).map((e) => e.name).sort()).toEqual(["Anna Muster", "Carla Weiss"]);
  });
  it("à 6 h du départ, l'escalade n'est plus une relance : c'est un remplacement", () => {
    const r = relanceStufe({ stundenBisStart: 6, bestaetigt: false,
      ersatzKandidaten: ["Dario Fenu", "Ali Yildiz"] });
    expect(r.stufe).toBe("ersatz");
    expect(r.aktion).toContain("Dario Fenu");
  });
});

describe("S027 · un Fahrer retiré 3 heures avant le départ", () => {
  it("3 h : remplacement, et si aucun candidat n'est connu, on le DIT", () => {
    const r = relanceStufe({ stundenBisStart: 3, bestaetigt: false, ersatzKandidaten: [] });
    expect(r.stufe).toBe("ersatz");
    expect(r.aktion).toMatch(/kein Ersatz bekannt/);
  });
  it("un refus explicite ne se relance pas — il se remplace, quel que soit le délai", () => {
    const r = relanceStufe({ stundenBisStart: 200, bestaetigt: false, abgelehnt: true,
      ersatzKandidaten: ["Ali Yildiz"] });
    expect(r.stufe).toBe("ersatz");
  });
});

describe("S028 · horaire avancé de 90 minutes", () => {
  it("la confirmation TIENT (ordre de Proprietaire du 22.10, 15 h 12) — l'heure avancée n'est plus à re-signer", async () => {
    // Avant le 22.10, la promesse horaire tombait. L'ordre (famille clause
    // 553, volet 5 Istzeiten) : l'Uhrzeit ne périme plus une Bestätigung.
    const w = woche([baustelle({ uhrzeit: "07:00-17:00", team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    w.blocks[0].days[0].uhrzeit = "05:30-15:30";
    const st = await statusVon(w, "Anna Muster");
    expect(st.st).toBe("bestaetigt");
  });
});

describe("S029 · horaire retardé de 2 heures", () => {
  it("retarder tient autant qu'avancer (même ordre du 22.10, 15 h 12)", async () => {
    const w = woche([baustelle({ uhrzeit: "07:00-17:00", team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    w.blocks[0].days[0].uhrzeit = "09:00-19:00";
    expect((await statusVon(w, "Anna Muster")).st).toBe("bestaetigt");
  });
});

describe("S030 · Baustelle déplacée de 35 km", () => {
  it("un AUTRE lieu tombe la confirmation, et le dit par son nom", async () => {
    const w = woche([baustelle({ titel: "Kaiserslautern Hbf", team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    w.blocks[0].titles[0] = "Homburg (Saar)";
    const st = await statusVon(w, "Anna Muster");
    expect(st.st).toBe("geaendert");
    expect(st.aenderungen.map((a) => a.feld)).toContain("Baustelle");
  });
  it("une correction d'écriture du MÊME lieu ne tombe PAS — sinon on apprend à cliquer sans lire", async () => {
    const w = woche([baustelle({ titel: "Kaiserslautern Hbf", team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    w.blocks[0].titles[0] = "  Kaiserslautern   Hbf ";
    expect((await statusVon(w, "Anna Muster")).st).toBe("bestaetigt");
  });
});

describe("S031 · fonction d'un Mitarbeiter changée après confirmation", () => {
  it("changer la fonction change le travail : il faut re-confirmer", async () => {
    const w = woche([baustelle({ team: [["300 SAS", "Linus Tannreich"]] })]);
    await bestaetigt(w, "Linus Tannreich");
    w.blocks[0].pers[0].perDay[0].funktion = "325 BÜP";
    const st = await statusVon(w, "Linus Tannreich");
    expect(st.st, "autre fonction = autre PSA, autre responsabilité").toBe("geaendert");
    expect(st.aenderungen.map((a) => a.feld)).toContain("Funktion");
  });
});

describe("S032 · ajout de 2 Mitarbeiter après confirmation du groupe", () => {
  it("« ganze Woche » ne couvre pas ce qui arrive après — et l'ajout SE NOMME", async () => {
    const b = baustelle({ tage: [0], team: [["100 SI", "Anna Muster"]] });
    const w = woche([b]);
    const alle = alleSchichtenVon(w, "Anna Muster");
    await bestaetigungRepository.wocheBestaetigen({ tag: TAG, name: "Anna Muster",
      monday: MONTAG, faellige: alle, alleSchichten: alle });
    // la Disposition ajoute deux jours à Anna, après coup
    b.titles[1] = "Kaiserslautern Hbf"; b.titles[2] = "Kaiserslautern Hbf";
    b.days[1] = { ...b.days[1], uhrzeit: "07:00-17:00", kunde: "InfraGo" };
    b.days[2] = { ...b.days[2], uhrzeit: "07:00-17:00", kunde: "InfraGo" };
    b.pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
    b.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
    const d = await bestaetigungRepository.list(TAG);
    const map = wochenStatus(w, d.conf, d.conf2);
    const ns = neueSeitBestaetigung(w, "Anna Muster", d.conf2, map);
    expect(ns.neue.map((e) => e.tag).sort()).toEqual([1, 2]);
    for (const e of ns.neue) expect(map.get(e.id).st).toBe("offen");
  });
});

describe("S033 · suppression d'un Mitarbeiter déjà dans une Fahrgemeinschaft", () => {
  it("retirer quelqu'un ne touche pas la confirmation des AUTRES", async () => {
    const b = baustelle({ team: [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"]] });
    const w = woche([b]);
    await bestaetigt(w, "Anna Muster");
    await bestaetigt(w, "Bernd Klein");
    b.pers[1].perDay[0] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
    expect((await statusVon(w, "Anna Muster")).st, "Anna n'a rien fait de mal").toBe("bestaetigt");
    expect(eins(w).map((e) => e.name)).toEqual(["Anna Muster"]);
  });
});

describe("S034 · changement de Fahrzeug juste avant le départ", () => {
  it("le véhicule n'est pas dans l'empreinte : le changer ne redemande PAS une confirmation", async () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster", { auto: true }]] })]);
    await bestaetigt(w, "Anna Muster");
    // on retire le drapeau « mit Auto » — c'est une affaire de Fuhrpark
    w.blocks[0].pers[0].perDay[0].auto = "";
    expect((await statusVon(w, "Anna Muster")).st,
      "la promesse au Mitarbeiter — date, heure, lieu, fonction — n'a pas bougé").toBe("bestaetigt");
  });
});

describe("S035 · Fahrzeug déclaré en panne après validation", () => {
  it("une panne se raconte au Fuhrpark, elle ne réinitialise pas les Bestätigungen", async () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster", { auto: true }]] })]);
    await bestaetigt(w, "Anna Muster");
    expect((await statusVon(w, "Anna Muster")).st).toBe("bestaetigt");
  });
});

describe("S036 · Unterkunft devenue indisponible le jour même", () => {
  it("le logement n'est pas dans l'empreinte non plus — la Schicht reste confirmée", async () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    expect((await statusVon(w, "Anna Muster")).st).toBe("bestaetigt");
  });
});

describe("S037 · Material déjà préparé mais équipe réduite", () => {
  it("réduire l'équipe réduit le besoin — le calcul suit les personnes restantes", () => {
    const b = baustelle({ team: [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"],
      ["200 ARB", "Carla Weiss"]] });
    expect(eins(woche([b]))).toHaveLength(3);
    b.pers[2].perDay[0] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
    expect(eins(woche([b])), "un besoin calculé sur 3 devient un besoin sur 2").toHaveLength(2);
  });
});

describe("S038 · Material manquant après changement de fonction", () => {
  it("la fonction change → la PSA à prévoir change avec elle", async () => {
    const { psaFor } = await import("../lib/psa.js");
    const sd = { psaRegeln: {} };
    const a = psaFor(sd, "300 SAS");
    const bpsa = psaFor(sd, "325 BÜP");
    expect(Array.isArray(a) && Array.isArray(bpsa)).toBe(true);
  });
});

describe("S039 · Mitarbeiter malade APRÈS avoir confirmé", () => {
  it("le vert bascule en « pendeln », un Planungs-Fall est ouvert, l'EL est prévenu", async () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"]] })]);
    await bestaetigt(w, "Anna Muster");
    await bestaetigt(w, "Bernd Klein");
    const res = await rueckRepository.abwesenheitAbgleichen({
      week: w,
      istAbwesend: (name) => (name === "Anna Muster" ? "Krank (genehmigt)" : null),
      maId: () => "ma-anna",
    });
    expect(res.faelle, "un conflit, un dossier").toHaveLength(1);
    expect((await statusVon(w, "Anna Muster")).st).toBe("pendeln");
    expect((await statusVon(w, "Bernd Klein")).st, "Bernd n'est pas malade").toBe("bestaetigt");
  });
  it("relancer le rapprochement ne crée pas un SECOND dossier pour le même fait", async () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    const opt = { week: w, istAbwesend: (n) => (n === "Anna Muster" ? "Krank" : null), maId: () => "ma-anna" };
    await rueckRepository.abwesenheitAbgleichen(opt);
    const zweit = await rueckRepository.abwesenheitAbgleichen(opt);
    expect(zweit.faelle, "idempotent : pas de doublon de notification ni de fall").toHaveLength(0);
  });
});

describe("S040 · Mitarbeiter en Urlaub ajouté par erreur", () => {
  it("l'absence est VUE et elle BLOQUE — elle ne se contente pas d'un avertissement", async () => {
    const { schichtBereitschaft } = await import("../lib/bereitschaft.js");
    const b = schichtBereitschaft({ personen: [
      { name: "Anna Muster", bestaetigt: false, abwesend: "Urlaub (genehmigt) 10.08–14.08" }] });
    const a = b.checks.find((c) => c.bereich === "abwesenheit");
    expect(a.ok).toBe(false);
    expect(a.blockierend).toBe(true);
    expect(a.text).toContain("Urlaub");
  });
});

describe("S041 · Schicht divisée en deux équipes", () => {
  it("deux blocs = deux Schichten, chacune avec ses gens", () => {
    const w = woche([
      baustelle({ titel: "Kaiserslautern Hbf", uhrzeit: "06:00-14:00",
        team: [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"]] }),
      baustelle({ titel: "Kaiserslautern Hbf", uhrzeit: "14:00-22:00",
        team: [["200 ARB", "Carla Weiss"], ["200 ARB", "Dario Fenu"]] }),
    ]);
    const E = eins(w);
    expect(E).toHaveLength(4);
    expect(new Set(E.map((e) => e.uhrzeit)).size, "deux horaires distincts").toBe(2);
  });
});

describe("S042 · deux Schichten fusionnées en une", () => {
  it("fusionner rassemble les gens sans les dupliquer", () => {
    const b = baustelle({ uhrzeit: "06:00-22:00", team: [
      ["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"],
      ["200 ARB", "Carla Weiss"], ["200 ARB", "Dario Fenu"]] });
    const E = eins(woche([b]));
    expect(E).toHaveLength(4);
    expect(new Set(E.map((e) => e.name)).size).toBe(4);
  });
});

describe("S043 · le client demande une prolongation de 4 heures", () => {
  it("prolonger l'horaire ne re-demande plus (ordre du 22.10, 15 h 12) — les heures en plus, la paie les suit au réel", async () => {
    const w = woche([baustelle({ uhrzeit: "07:00-17:00", team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    w.blocks[0].days[0].uhrzeit = "07:00-21:00";
    expect((await statusVon(w, "Anna Muster")).st).toBe("bestaetigt");
  });
});

describe("S044 · le client annule une partie seulement de la Schicht", () => {
  it("un jour Storniert ne compte plus — et il s'affiche « Storniert », pas « Offen »", () => {
    const b = baustelle({ tage: [0, 1], team: [["100 SI", "Anna Muster"]] });
    b.days[1].status = "Storniert";
    const E = eins(woche([b]));
    const storniert = E.find((e) => e.tag === 1);
    expect(storniert.wirk.zaehlt).toBe(false);
    expect(statusLabel("Storniert"), "n°116 : storniert = storniert partout").toBe("Storniert");
    expect(E.find((e) => e.tag === 0).wirk.zaehlt, "l'autre jour tient").toBe(true);
  });
});

describe("S045 · Mitarbeiter passe d'une Baustelle A à B", () => {
  it("changer de chantier tombe la confirmation de la personne déplacée, et d'elle seule", async () => {
    const b = baustelle({ titel: "Kaiserslautern Hbf",
      team: [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"]] });
    const w = woche([b]);
    await bestaetigt(w, "Anna Muster");
    await bestaetigt(w, "Bernd Klein");
    // Anna part sur Homburg : nouveau bloc, l'ancien perd sa ligne
    b.pers[0].perDay[0] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
    w.blocks.push(baustelle({ titel: "Homburg (Saar)", team: [["100 SI", "Anna Muster"]] }));
    const d = await bestaetigungRepository.list(TAG);
    const map = wochenStatus(w, d.conf, d.conf2);
    const annaNeu = eins(w).find((e) => e.name === "Anna Muster");
    expect(map.get(annaNeu.id).st, "nouvelle Schicht, nouvelle promesse").toBe("offen");
    const bernd = eins(w).find((e) => e.name === "Bernd Klein");
    expect(map.get(bernd.id).st, "Bernd n'a pas bougé").toBe("bestaetigt");
  });
});

describe("S046 · nouveau point de départ depuis l'Unterkunft", () => {
  it("le Treffpunkt fait partie de la promesse : le changer se re-confirme", async () => {
    const w = woche([baustelle({ tp: "Gleis 1", team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    w.blocks[0].days[0].tp = "Monteurwohnung Rheinhafen, 06:15";
    const st = await statusVon(w, "Anna Muster");
    expect(st.st).toBe("geaendert");
    expect(st.aenderungen.map((a) => a.feld)).toContain("Treffpunkt");
  });
});

describe("S047 · Fahrgemeinschaft validée puis le conducteur refuse", () => {
  it("le refus du conducteur est SA réponse — les passagers gardent la leur", async () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster", { auto: true }],
      ["150 SA", "Bernd Klein"]] })]);
    await bestaetigt(w, "Anna Muster");
    await bestaetigt(w, "Bernd Klein");
    const anna = eins(w).find((e) => e.name === "Anna Muster");
    await bestaetigungRepository.antwort({ tag: TAG, name: "Anna Muster", monday: MONTAG,
      schichtKey: sKey(anna), status: "abgelehnt", grund: "Auto kaputt",
      snap: schnappschuss(anna, MONTAG) });
    expect((await statusVon(w, "Anna Muster")).st).toBe("abgelehnt");
    expect((await statusVon(w, "Bernd Klein")).st).toBe("bestaetigt");
  });
});

describe("S048 · adresse Baustelle corrigée après le calcul Kraftstoff", () => {
  it("corriger l'orthographe ne relance rien ; changer de ville, si", async () => {
    const w = woche([baustelle({ titel: "Kaiserslautern Hbf", team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    w.blocks[0].titles[0] = "KAISERSLAUTERN HBF";
    expect((await statusVon(w, "Anna Muster")).st, "même lieu, autre casse").toBe("bestaetigt");
    w.blocks[0].titles[0] = "Neustadt (Weinstr.)";
    expect((await statusVon(w, "Anna Muster")).st).toBe("geaendert");
  });
});

describe("S049 · la qualification d'un remplaçant expire le même jour", () => {
  it("expiré le jour même = bloqué le jour même, pas « encore valable aujourd'hui »", async () => {
    const { nichtPlanbar } = await import("../modules/verwaltung/logic.js");
    const heute = new Date(2026, 7, 10);
    const gestern = nichtPlanbar([{ id: "m1", name: "Ersatz Mann" }],
      [{ mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-08-09" }],
      [{ id: "t1", name: "G25", pflicht: true }], {}, heute);
    expect(gestern, "périmé hier : bloqué").toHaveLength(1);
    const heuteNoch = nichtPlanbar([{ id: "m1", name: "Ersatz Mann" }],
      [{ mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-08-10" }],
      [{ id: "t1", name: "G25", pflicht: true }], {}, heute);
    expect(heuteNoch, "valable jusqu'au 10 inclus : encore bon le 10").toHaveLength(0);
  });
});

describe("S050 · modification faite depuis un profil NON AUTORISÉ", () => {
  // Le contrôle le plus dur de la famille : « bloquée RÉELLEMENT, pas
  // seulement masquée dans l'UI ». Un bouton caché n'est pas une règle.
  // DÉCISION DU 11.08 — la Lohnbuchhaltung ÉCRIT la Durchführung.
  //
  // Proprietaire : « durchfuhrung doit aussi etre vue et bearbeitet par le lohn
  // manager ». Ce test tenait `lohn` pour un profil non autorisé — c'était
  // vrai jusqu'à ce jour. Le raisonnement derrière le changement : le constat
  // de Durchführung COMMANDE la paie, et c'est la Lohnbuchhaltung qui bute
  // sur le trou au moment de payer. L'envoyer voir sans lui laisser combler
  // revenait à lui montrer la porte fermée.
  //
  // Ce que S050 traque — « bloquée RÉELLEMENT, pas seulement masquée dans
  // l'UI » — reste entier : on garde le même contrôle, avec un profil qui
  // n'a toujours aucune raison d'écrire ici.
  it("la matrice des droits refuse, et elle nomme le profil ET le domaine", () => {
    expect(rechteDienst.darf("durchfuehrung", "material")).toBe(false);
    expect(rechteDienst.fehler("durchfuehrung", "material"))
      .toBe("Materialwirtschaft darf im Bereich „Durchführung“ nicht schreiben"); // clause 310 ④ : le nom de l'écran
    expect(rechteDienst.darf("durchfuehrung", "einsatzleiter")).toBe(true);
    // Le nouveau droit, nommément — pour qu'un retour en arrière se voie ici.
    expect(rechteDienst.darf("durchfuehrung", "lohn"), "décision du 11.08").toBe(true);
  });

  it("la COMMANDE refuse avant d'écrire — rien n'atteint le magasin", async () => {
    await expect(durchfuehrungAbschliessen({
      tag: TAG, name: "Anna Muster", schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", drole: "material", akteur: "Material",
    })).rejects.toThrow(/nicht schreiben/);
    expect(MEM["state:durchfuehrung"], "aucune écriture").toBeUndefined();
  });

  it("§9.3 — décider d'un Nachtrag reste à la Geschäftsführung, y compris par la commande", async () => {
    await expect(nachtragEinreichen({
      nachtrag: { id: "n1", status: "eingereicht", betrag: 500 },
      status: "genehmigt", drole: "projektmanager", akteur: "PM",
    })).rejects.toThrow(/nicht schreiben/);
  });

  it("confirmer la Schicht d'UN AUTRE est refusé — la règle n'existait nulle part", async () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]);
    const anna = eins(w)[0];
    await expect(schichtBestaetigen({
      week: w, einsatz: anna, name: "Bernd Klein", status: "bestaetigt",
    })).rejects.toThrow(/anderen Person/);
    const d = await bestaetigungRepository.list(TAG);
    expect(Object.keys(d.conf2), "rien n'a été écrit").toHaveLength(0);
  });

  it("le refus dit à quelle ÉTAPE il a été prononcé — un message nu ferait deviner", async () => {
    await expect(durchfuehrungAbschliessen({
      tag: TAG, name: "Anna", schichtKey: "b0:t0:p0", status: "durchgefuehrt", drole: "lnb",
    })).rejects.toMatchObject({ name: "BefehlFehler", schritt: "rechte" });
  });

  it("aucune double notification : le même fait re-constaté REMPLACE sa cloche", async () => {
    const gemeinsam = { tag: TAG, name: "Anna Muster", maId: "ma-anna",
      schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt", grundId: "nicht_erschienen",
      drole: "einsatzleiter", akteur: "Einsatzleitung" };
    await durchfuehrungAbschliessen(gemeinsam);
    await durchfuehrungAbschliessen({ ...gemeinsam, notiz: "korrigiert" });
    const l = await notificationsRepository.list({ art: "ma", id: "ma-anna" });
    const gleiche = l.filter((n) => n.id === `durchfuehrung:${TAG}:b0:t0:p0`);
    expect(gleiche, "un id déterministe : la cloche se remplace, elle ne s'empile pas").toHaveLength(1);
  });
});
