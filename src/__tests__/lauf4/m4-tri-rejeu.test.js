// ============================================================
//  LAUF 4 · M4 — LE TRI DU REJEU K2 (cdb7f09f5, 07.11.2026)
//
//  Chaque règle nouvelle de la file ne range que sur une PREUVE lue à la
//  source (la garde de la porte, l'instantané du monde, l'ancre dans l'app,
//  la recette du Drehbuch). Sans la preuve, la cause retombe à la règle
//  d'avant : c'est ce que chaque cas « sans preuve » ci-dessous verrouille.
// ============================================================
import { describe, it, expect } from "vitest";

const { defautDe, causesDe } = await import("../../../docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs");
const { caseDuGeste } = await import("../../../docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/tri-rejeu.mjs");

const notif = { typ: "KONTROLLE", fam: "NOTIFICATION", verdict: "FAIL", accepte: true, motif: "aucun avis n'est parti", tor: "durchfuehrungRepository.setzen" };
const geste = { id: "2026-11-26|einsatzleiter|durchfuehrung-feststellen|M04#v3", tag: "2026-11-26", ergebnis: { erwartet: "ok", erhalten: "ok" },
  aufruf: { objekt: { woche: "23.11-29.11.26" } } };

describe("① D-MONDE-PLAN-NON-ENVOYE : la cloche suit l'envoi du plan", () => {
  it("garde relue + aucun envoi au monde : M (le monde n'a pas « Plan senden »)", () => {
    expect(defautDe(notif, geste, { avisGardeParEnvoi: true, planGesendet: false })).toBe("D-MONDE-PLAN-NON-ENVOYE");
  });
  it("le plan EST envoyé et la cloche manque : la règle d'avant (défaut d'app possible)", () => {
    expect(defautDe(notif, geste, { avisGardeParEnvoi: true, planGesendet: true })).toBe("D-AVIS-QUI-NE-PART-PAS");
  });
  it("la porte n'a pas la garde d'envoi : la règle d'avant", () => {
    expect(defautDe(notif, geste, { avisGardeParEnvoi: false, planGesendet: false })).toBe("D-AVIS-QUI-NE-PART-PAS");
  });
  // Verdict C.rel-m4 (Majeur, sonde G1) : sans envoi, la cloche part AUSSI
  //  quand la semaine de la Schicht est finie (planSenden.js:102-103).
  it("G1 — semaine du 23.11 au 29.11, constat le 02.12, jamais envoyée, aucun avis : NON RANGÉ, jamais M", () => {
    const g1 = { ...geste, id: "2026-12-02|einsatzleiter|durchfuehrung-feststellen|M04#v3", tag: "2026-12-02" };
    expect(defautDe(notif, g1, { avisGardeParEnvoi: true, planGesendet: false })).toBe(null);
    expect(defautDe(notif, g1)).toBe(null);
  });
  it("la garde relue n'a plus sa branche « semaine finie » : la règle ne range plus (retour à la règle d'avant)", async () => {
    const fs = await import("node:fs");
    const ps = fs.readFileSync("src/modules/einsatzsteuerung/planSenden.js", "utf8");
    const sans = ps.replace("return berlinTagPlus(isoDay(mo), 6) < (heute || heuteIso());", "return false;");
    expect(sans).not.toBe(ps);
    expect(defautDe(notif, geste, { planGesendet: false, texte: { "src/modules/einsatzsteuerung/planSenden.js": sans } })).toBe("D-AVIS-QUI-NE-PART-PAS");
    expect(defautDe(notif, geste, { planGesendet: false, texte: { "src/modules/einsatzsteuerung/planSenden.js": ps } })).toBe("D-MONDE-PLAN-NON-ENVOYE");
  });
  it("le dimanche de la semaine est encore à venir ou est le jour joué : M ; semaine illisible : NON RANGÉ", () => {
    expect(defautDe(notif, { ...geste, tag: "2026-11-29" }, { avisGardeParEnvoi: true, planGesendet: false })).toBe("D-MONDE-PLAN-NON-ENVOYE");
    expect(defautDe(notif, { ...geste, aufruf: null, gespielt: { eingabeRoh: { datum: "2026-11-26" } } }, { avisGardeParEnvoi: true, planGesendet: false })).toBe("D-MONDE-PLAN-NON-ENVOYE");
    expect(defautDe(notif, { ...geste, aufruf: null }, { avisGardeParEnvoi: true, planGesendet: false })).toBe(null);
  });
  it("lu à la source : la garde de setzen et l'instantané du 26.11 sans envoi", () => {
    expect(defautDe(notif, geste)).toBe("D-MONDE-PLAN-NON-ENVOYE");
  });
});

describe("② D-BANC-MAUVAIS-COMPOSANT : l'ancre vit ailleurs dans l'app", () => {
  const lesen = { typ: "LESEN", fam: "plan#wochenplan.besetzung", accepte: true, soll: { zustand: "bestätigt" },
    motif: "balisage : ancre « wochenplan.besetzung » absente de SchichtBestaetigung", balisage: { gerendert: true, komponente: "SchichtBestaetigung" } };
  it("l'ancre est dans un autre composant : K (le banc rend le mauvais écran)", () => {
    expect(defautDe(lesen, geste, { ankerOrte: ["src/legacy/App.jsx"] })).toBe("D-BANC-MAUVAIS-COMPOSANT");
  });
  it("l'ancre n'est nulle part, ou seulement dans le composant rendu : A (la pose d'ancre manque)", () => {
    expect(defautDe(lesen, geste, { ankerOrte: [] })).toBe("D-ANCRE-ABSENTE");
    expect(defautDe(lesen, geste, { ankerOrte: ["src/modules/bestaetigung/components/SchichtBestaetigung.jsx"] })).toBe("D-ANCRE-ABSENTE");
  });
  it("lu à la source : wochenplan.besetzung est dans App.jsx", () => {
    expect(defautDe(lesen, geste)).toBe("D-BANC-MAUVAIS-COMPOSANT");
  });
});

describe("③ D-LECTEUR-PHASE-KRAFTSTOFF : l'écran dit la phase, le lecteur le code", () => {
  const lesen = (motif) => ({ typ: "LESEN", fam: "fuel#kraftstoff-annehmen", accepte: true, soll: { zustand: "freigegeben" }, motif });
  const m = "2 ligne(s) au Kraftstoff-Leitstand, aucune ne porte « freigegeben » (états vus : angenommen, fehlt)";
  it("phase relue dans logic.js : K", () => {
    expect(defautDe(lesen(m), geste, { phaseKraftstoff: true })).toBe("D-LECTEUR-PHASE-KRAFTSTOFF");
    expect(defautDe(lesen("statut lu « angenommen », attendu « freigegeben »"), geste, { phaseKraftstoff: true })).toBe("D-LECTEUR-PHASE-KRAFTSTOFF");
    expect(defautDe(lesen(m), geste)).toBe("D-LECTEUR-PHASE-KRAFTSTOFF");
  });
  it("sans la phase dans la source, ou sans « angenommen » vu : le mot du Drehbuch (I)", () => {
    expect(defautDe(lesen(m), geste, { phaseKraftstoff: false })).toBe("D-MOT-D-ETAT");
    expect(defautDe(lesen("1 ligne(s) au Kraftstoff-Leitstand, aucune ne porte « freigegeben » (états vus : eingereicht)"), geste, { phaseKraftstoff: true })).toBe("D-MOT-D-ETAT");
  });
  it("journée du Mitarbeiter : l'ancre Kraftstoff relue sur la Schicht est K ; une autre ancre reste au monde", () => {
    const h = (anker) => ({ typ: "LESEN", fam: "ma-tab:heute#" + anker, accepte: true, soll: { zustand: "freigegeben" }, motif: "statut lu « offen », attendu « freigegeben »" });
    expect(defautDe(h("mitarbeiter-kraftstoff-anfrage"), geste)).toBe("D-LECTEUR-HEUTE-SCHICHT");
    expect(defautDe(h("bestaetigung.zeile"), geste)).toBe("D-SEMAINE-DU-MONDE");
  });
});

describe("④ RÜCKWEG, registre et FEHLER", () => {
  const rw = { typ: "KONTROLLE", fam: "RÜCKWEG", verdict: "FAIL", accepte: true, tor: "kraftstoffRepository.rueckzahlungErledigen",
    motif: "l'objet à défaire est introuvable : id = {rueckzahlungId} : kraftstoffRepository.leitstand() › rueckzahlungen : aucun Rückzahlung" };
  it("la recette nomme la MÊME porte : I (recette fausse) ; une autre porte : non rangé", () => {
    expect(defautDe(rw, geste, { recette: { tor: "kraftstoffRepository.rueckzahlungErledigen", eingabe: { id: "{rueckzahlungId}" } } })).toBe("D-RUECKWEG-RECETTE-MEME-PORTE");
    expect(defautDe(rw, geste, { recette: { tor: "kraftstoffRepository.rueckzahlungWiederOeffnen", eingabe: { id: "{rueckzahlungId}" } } })).toBe(null);
    expect(defautDe(rw, geste, { recette: null })).toBe(null);
  });
  it("la porte rangée « L » qui écrit : le registre (K)", () => {
    const c = { typ: "KONTROLLE", fam: "AUDIT", verdict: "FAIL", accepte: true, tor: "dispoGruppeRepository.stumm",
      motif: "la porte rangée « L » (lecture) ÉCRIT : demo:dispogruppe — demo:dispogruppe.stumm. : absent → false" };
    expect(defautDe(c, geste)).toBe("D-REGISTRE-LECTURE-QUI-ECRIT");
    for (const fam of ["IDEMPOTENCE", "GOOD ACTOR", "WRONG ACTOR", "STALE VERSION/CAS"])
      expect(defautDe({ ...c, fam }, geste)).toBe("D-REGISTRE-LECTURE-QUI-ECRIT");
  });
  it("FEHLER : une seule cause, rangée selon ce que la source dit de la porte", () => {
    const f = (motif, tor) => causesDe({ verdict: "FEHLER", motif, tor, ergebnis: {} })[0];
    expect(defautDe(f("src/modules/ln/hooks.js n'exporte pas ln", "ln.sakraAnschreiben"), geste)).toBe("D-PORTE-DANS-UN-HOOK");
    expect(defautDe(f("le banc ne sait pas relire : aucun lecteur au banc pour l'écran « dokumentation »", "x.y"), geste)).toBe("D-LECTEUR-MANQUANT");
    const inc = "porte inconnue du Gate Sweep, et introuvable (cherché : …) : x";
    expect(defautDe(f(inc, "admin-accounts.invite"), geste)).toBe("D-PORTE-SERVEUR-HORS-BANC");
    expect(defautDe(f(inc, "lohnKonfiguration.nachweisSatzSetzen"), geste)).toBe("D-DREHBUCH-PORTE-INEXISTANTE");
    expect(defautDe(f(inc, "planungRepository.writeWeek"), geste)).toBe(null);
  });
});

describe("⑤ un rouge n'est jamais « rangé » par ses seuls contrôles injouables", () => {
  const o = { id: "2026-11-26|gf|ohne-g0|x.y#kontrolle", verdict: "FAIL", tor: "x.y",
    motif: "refus attendu pour « Eine Ablehnung braucht einen Grund », obtenu « Antrag nicht gefunden »",
    ergebnis: { erwartet: "refus", erhalten: "refus" },
    kontrollen: [{ kontrolle: "MISSING REASON", verdict: "NICHT_SPIELBAR", motif: "G0 n'est ni confirmé ni démenti" }] };
  it("le motif du geste devient une cause, et c'est lui qui donne la case", () => {
    const cs = causesDe(o);
    expect(cs.map((c) => c.typ)).toEqual(["KONTROLLE", "AUTRE"]);
    const ds = cs.map((c) => defautDe(c, o));
    expect(ds).toEqual(["D-CONTROLE-INJOUABLE", "D-MOTIF-DE-REFUS"]);
    expect(caseDuGeste(ds)).toBe("I");
    expect(caseDuGeste(["D-CONTROLE-INJOUABLE"])).toBe(null);
  });
  it("l'essai sans motif joué sur un objet que la porte refuse avant : I", () => {
    const c = { typ: "AUTRE", fam: "-", accepte: false, tor: "x.y",
      motif: "refus attendu sur le motif manquant, obtenu un refus qui n'en parle pas : « Diese Korrektur ist bereits zurückgenommen »" };
    expect(defautDe(c, { id: "2026-11-26|gf|veraltet|x.y#kontrolle" })).toBe("D-ESSAI-MOTIF-ETAT-PREALABLE");
  });
  // Verdict C.rel-m4, mineur 1 : « nicht gefunden » se range sur PREUVE que l'objet manque.
  it("« nicht gefunden » : id absent du monde de la veille → I ; présent → NON RANGÉ (l'app l'a peut-être perdu)", () => {
    const c = { typ: "AUTRE", fam: "-", accepte: false, tor: "sonstigeAntraegeRepository.tauschKollegeAntwort",
      motif: "refus attendu sur le motif manquant, obtenu un refus qui n'en parle pas : « Antrag nicht gefunden »" };
    const o = { id: "2026-11-27|mitarbeiter|ohne-grund|t#kontrolle", tag: "2026-11-27", gespielt: { eingabeRoh: { id: "vt2609-av-m09-tausch" } } };
    expect(defautDe(c, o, { objetAbsent: true })).toBe("D-ESSAI-MOTIF-ETAT-PREALABLE");
    expect(defautDe(c, o, { objetAbsent: false })).toBe(null);
    expect(defautDe(c, o)).toBe("D-ESSAI-MOTIF-ETAT-PREALABLE");
  });
  it("« nicht gefunden » sur un gabarit : sans règle au résolveur → K ; avec règle → NON RANGÉ", () => {
    const c = { typ: "AUTRE", fam: "-", accepte: false, tor: "materialRepository.uebergabeBestaetigen",
      motif: "refus attendu sur le motif manquant, obtenu un refus qui n'en parle pas : « Übergabe nicht gefunden »" };
    const o = { id: "2026-11-28|mitarbeiter|ohne-grund|u#kontrolle", tag: "2026-11-28", gespielt: { eingabeRoh: { id: "{id de l'Ausgabe a19}" } } };
    expect(defautDe(c, o)).toBe("D-GABARIT-SANS-REGLE");
    expect(defautDe(c, o, { gabaritSansRegle: false })).toBe(null);
  });
  it("le contrôle CLOSED MONTH qui date l'écriture du jour et non de la ligne : K", () => {
    const c = { typ: "KONTROLLE", fam: "CLOSED MONTH", verdict: "FAIL", accepte: true, tor: "bueroRepository.pruefen",
      motif: "2026-12 clos, l'écriture datée de 2026-12 passe", mesure: { geschrieben: ["x"] } };
    expect(defautDe(c, { id: "a", ergebnis: { rueckgabe: { datum: "2026-10-30" } } })).toBe("D-CONTROLE-MOIS-DU-JOUR");
    expect(defautDe(c, { id: "a", ergebnis: { rueckgabe: { datum: "2026-12-02" } } })).not.toBe("D-CONTROLE-MOIS-DU-JOUR");
  });
  it("la case d'un geste : A > K > M > I", () => {
    expect(caseDuGeste(["D-MOT-D-ETAT", "D-SEMAINE-DU-MONDE"])).toBe("M");
    expect(caseDuGeste(["D-MOT-D-ETAT", "D-LECTEUR-PHASE-KRAFTSTOFF", "D-SEMAINE-DU-MONDE"])).toBe("K");
    expect(caseDuGeste(["D-ECRAN-NON-RENDU", "D-MOIS-CLOS-SANS-GARDE"])).toBe("A");
  });
});
