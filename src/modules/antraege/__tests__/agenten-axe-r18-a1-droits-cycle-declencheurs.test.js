// ============================================================
//  R18 · ANTRÄGE ET ÉCHANGES — BATTERIE V10, 03.09.2026.
//  RUBRIQUES A1 (les droits du lieu), A3 (le cycle de vie),
//  A4 (les déclencheurs).
//
//  CE QUE LE DOSSIER DEMANDE, MOT POUR MOT :
//   A1 « Qui demande (chacun pour soi, la vue empruntée jamais : frontière
//        R6), qui décide, qui voit les demandes des autres ; écran ET réseau. »
//   A3 « Un Antrag : créé, examiné, décidé (motif), exécuté, archivé ; le
//        retrait d'une demande avant décision. »
//   A4 « La demande notifie le décideur ; la décision notifie le demandeur
//        (frontière R17) ; rien ne meurt en silence (la famille du n°220). »
//
//  CE QU'ON JOUE : le magasin réel et les règles pures du lieu, sur le
//  magasin en mémoire. La part « réseau/RLS » de A1 est rendue à la ronde
//  (voir le dossier) ; ce qui se joue ici est la part que les organes de ce
//  module SAVENT jouer : les droits de DÉCISION et de VISIBILITÉ, et la
//  garde d'identité du collègue.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { kannBearbeiten, sichtbarTyp, antraegeFuer, antraegeVon,
  zustaendigFuer, offeneAnzahl, antragOffen } from "../logic.js";
import { antragTimeline, antragUebergangFehler, ANTRAG_UEBERGANG } from "../timeline.js";

const GESENDET = [];
const ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

const ANNA = "p-a1-anna", BODO = "p-a1-bodo", CARL = "p-a1-carl";

beforeEach(() => {
  setDemo(true); GESENDET.length = 0; ZURUECK.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
});

const cloches = (an) => GESENDET.filter((n) => n.an === an);
// 06.09.2026 · décision 37 — « Le dépôt exige Grund ET Schicht ». Chaque
// demande témoin nomme donc SA case, et une case à elle : une Schicht ne
// porte qu'un échange ouvert (règle du 03.09), et deux témoins du même test
// se refuseraient l'un l'autre pour une raison qui n'est pas celle qu'on
// mesure ici.
let refZaehler = 0;
const naechsteRef = () => ({ weekTag: "P-A1-WOCHE", block: refZaehler++, tag: 3 });
const tausch = (extra = {}) => repo.antragStellen({
  mitarbeiterId: ANNA, name: "Anna Muster", typ: "tausch",
  zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: naechsteRef(), ...extra });

// ------------------------------------------------------------
//  A1 — LES DROITS DU LIEU
// ------------------------------------------------------------
describe("R18 · A1 — qui demande, qui décide, qui voit", () => {
  it("QUI DÉCIDE : le Tausch à l'Einsatzleitung, le Vorschuss à la GF et au Lohn — le Teamleiter ne DÉCIDE pas l'argent", () => {
    // n°96 (06.08) donnait le Vorschuss à la GF et au Teamleiter ; l'Inhaber
    // l'a repris le 27.10.2026 (§6.17 ①) : GF et Lohn seuls, le Teamleiter le VOIT.
    expect(zustaendigFuer("tausch")).toEqual(["einsatzleiter"]);
    expect(zustaendigFuer("vorschuss")).toEqual(["chefin", "lohn"]);
    expect(kannBearbeiten("einsatzleiter", "tausch")).toBe(true);
    expect(kannBearbeiten("einsatzleiter", "vorschuss"), "l'Einsatzleitung ne tranche pas l'argent").toBe(false);
    expect(kannBearbeiten("teamleiter", "vorschuss"), "le Teamleiter VOIT le Vorschuss, il ne le décide pas").toBe(false);
    expect(kannBearbeiten("lohn", "vorschuss")).toBe(true);
    expect(kannBearbeiten("lohn", "tausch")).toBe(false);
    expect(kannBearbeiten("chefin", "vorschuss")).toBe(true);
    expect(kannBearbeiten("master", "tausch")).toBe(true);
    // Un profil de Mitarbeiter ne décide RIEN.
    expect(kannBearbeiten("mitarbeiter", "tausch")).toBe(false);
    expect(kannBearbeiten("mitarbeiter", "vorschuss")).toBe(false);
  });

  it("QUI VOIT : la visibilité est plus large que la décision, mais elle a un bord", () => {
    const A = [{ id: "t", typ: "tausch" }, { id: "v", typ: "vorschuss" }];
    for (const d of ["verwaltung", "einsatzleiter", "lohn", "chefin", "teamleiter", "master"])
      expect(antraegeFuer(A, d).length, `${d} voit les deux types`).toBe(2);
    // Le bord : un profil hors de la liste ne voit rien de ce panneau.
    expect(sichtbarTyp("mitarbeiter", "vorschuss")).toBe(false);
    expect(antraegeFuer(A, "mitarbeiter")).toHaveLength(0);
    expect(antraegeFuer(A, "fahrer")).toHaveLength(0);
  });

  it("QUI DEMANDE — chacun pour soi : seul le collègue NOMMÉ peut répondre", async () => {
    const a = await tausch();
    // Un tiers qui se présente à la place du collègue est refusé PAR LE
    // MAGASIN — pas par l'écran (leçon de S050).
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: CARL, antwort: "ja" }))
      .rejects.toThrow(/Nur der angefragte Kollege/);
    // Et le demandeur lui-même ne peut pas se répondre à sa propre place.
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: ANNA, antwort: "ja" }))
      .rejects.toThrow(/Nur der angefragte Kollege/);
    // Le vrai collègue, lui, passe.
    const z = await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    expect(z.kollegeAntwort).toBe("ja");
  });

  it("« chacun ne voit que les siennes » : la liste du Mitarbeiter est filtrée sur SON id", async () => {
    await tausch();
    await repo.antragStellen({ mitarbeiterId: BODO, name: "Bodo Beispiel",
      typ: "vorschuss", betrag: 100, grund: "privat" });
    const alle = (await repo.uebersicht()).antraege;
    expect(alle).toHaveLength(2);
    expect(antraegeVon(alle, ANNA)).toHaveLength(1);
    expect(antraegeVon(alle, ANNA)[0].mitarbeiterId).toBe(ANNA);
    expect(antraegeVon(alle, BODO)).toHaveLength(1);
    // Frontière R6 (la vue empruntée) : côté R18, la liste ne connaît qu'UN
    // paramètre — l'id qu'on lui donne. Elle n'a aucun moyen d'en servir un
    // autre, donc rien ici ne peut « emprunter » la vue de quelqu'un ; qui
    // fournit cet id, et sur quelle autorité, est la question de R6.
    expect(antraegeVon(alle, "p-inconnu")).toHaveLength(0);
    expect(antraegeVon(alle, null)).toHaveLength(0);
  });

  it("LE DROIT DE DÉCIDER est tenu au magasin — et re-signer une décision est encore décider", async () => {
    const a = await tausch();
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    // Sans droit : refusé, avec son motif.
    await expect(repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Praktikant Ben", darfEntscheiden: false }))
      .rejects.toThrow(/nur die zuständige Stelle/);
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    expect(g.bearbeitetVon).toBe("Vera Klein");
    // Et la re-signature (le trou du 02.09) ne réécrit plus rien : le magasin
    // REND la décision qui fait foi, sans toucher au nom du décideur ni au
    // motif, sans seconde ligne au Verlauf, sans seconde cloche.
    const vorLog = (await verlaufListe("antraege")).length;
    const wieder = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "auch OK",
      bearbeitetVon: "Praktikant Ben", darfEntscheiden: false });
    expect(wieder.bearbeitetVon, "la PREMIÈRE décision fait foi").toBe("Vera Klein");
    expect(wieder.bearbeitungNotiz).not.toBe("auch OK");
    expect((await verlaufListe("antraege")).length, "aucune seconde ligne au Verlauf").toBe(vorLog);
    const nach = (await repo.uebersicht()).antraege[0];
    expect(nach.bearbeitetVon).toBe("Vera Klein");
    // …et l'autre chemin, le droit lui-même, reste fermé : sur un Antrag
    // ENCORE ouvert, un appelant sans droit ne décide pas.
    const b = await tausch({ id: "sa-a1-zweit" });
    await repo.tauschKollegeAntwort({ id: b.id, mitarbeiterId: BODO, antwort: "ja" });
    await expect(repo.antragBearbeiten({ id: b.id, status: "abgelehnt", notiz: "nö",
      bearbeitetVon: "Praktikant Ben", darfEntscheiden: false }))
      .rejects.toThrow(/nur die zuständige Stelle/);
  });
});

// ------------------------------------------------------------
//  A3 — LE CYCLE DE VIE
// ------------------------------------------------------------
describe("R18 · A3 — créé, examiné, décidé (motif), exécuté, archivé", () => {
  it("le cycle complet d'un Vorschuss, étape par étape, chacune nommée", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 120, grund: "Umzug" });
    expect(a.status, "CRÉÉ").toBe("beantragt");
    // EXAMINÉ — l'étape que le §7 réclamait : « quelqu'un s'en occupe ».
    const p = await repo.antragBearbeiten({ id: a.id, status: "pruefung", bearbeitetVon: "Vera Klein" });
    expect(p.status).toBe("pruefung");
    // RÜCKFRAGE — elle revient au demandeur, et elle EXIGE sa question.
    await expect(repo.antragBearbeiten({ id: a.id, status: "rueckfrage", bearbeitetVon: "Vera Klein" }))
      .rejects.toThrow(/braucht eine Frage/);
    const r = await repo.antragBearbeiten({ id: a.id, status: "rueckfrage",
      notiz: "Für welchen Monat?", bearbeitetVon: "Vera Klein" });
    expect(r.status).toBe("rueckfrage");
    // …et le demandeur EST prévenu, sinon l'Antrag dort pour rien.
    expect(cloches("ma:" + ANNA).map((n) => n.id)).toContain("antrag-rueckfrage:" + a.id);
    // DÉCIDÉ (avec motif) — retour en Prüfung puis accord.
    await repo.antragBearbeiten({ id: a.id, status: "pruefung", bearbeitetVon: "Vera Klein" });
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      notiz: "ok bis 15.", bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    expect(g.status).toBe("genehmigt");
    expect(g.bearbeitungNotiz).toBe("ok bis 15.");
    // EXÉCUTÉ — la coupe au salaire clôt le circuit du Vorschuss.
    const ab = await repo.vorschussAbziehen({ id: a.id, abgezogenVon: "Vera Klein" });
    expect(ab.status, "terminus du Vorschuss").toBe("abgezogen");
    expect(antragOffen(ab.status), "et ce statut est CLOS").toBe(false);
    // ARCHIVÉ — le Verlauf garde l'histoire entière, dans l'ordre.
    // (`verlaufListe` rend le plus récent d'abord — on relit dans le sens de
    // la vie de l'Antrag.)
    const log = (await verlaufListe("antraege"))
      .filter((e) => e.ref && e.ref.antragId === a.id).reverse();
    expect(log.map((e) => e.aktion)).toEqual([
      "antrag_gestellt", "antrag_pruefung", "antrag_rueckfrage", "antrag_pruefung",
      "antrag_genehmigt", "vorschuss_abgezogen"]);
  });

  it("le RETRAIT avant décision : la ligne part, la trace reste, et rien ne sonne plus", async () => {
    const a = await tausch();
    expect(cloches("ma:" + BODO).map((n) => n.id)).toContain("tausch-anfrage:" + a.id);
    await repo.antragLoeschen(a.id, "Antrag hat sich erledigt");
    expect((await repo.uebersicht()).antraege, "la demande n'existe plus").toHaveLength(0);
    // Bloc 2 : « Conserve les historiques, même lorsque l'élément n'est plus actif ».
    const e = (await verlaufListe("antraege"))
      .find((x) => x.aktion === "antrag_geloescht" && x.ref && x.ref.antragId === a.id);
    expect(e).toMatchObject({ vorher: "kollege", nachher: "geloescht" });
    // §11.1 : la cloche du collègue ne sonne plus pour un Antrag qui n'existe pas.
    expect(ZURUECK).toContain("tausch-anfrage:" + a.id);
    expect(ZURUECK).toContain("antrag:" + a.id);
    // Et le demandeur l'apprend — rien ne meurt en silence.
    expect(cloches("ma:" + ANNA).map((n) => n.id)).toContain("antrag-geloescht:" + a.id);
  });

  it("le chemin de vie est FERMÉ : ce que la timeline n'a pas prévu, le magasin le refuse", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 50, grund: "x" });
    // « beantragt → abgezogen » : sauter la décision, c'est prendre l'argent
    // sans l'avoir accordé (§7 interdit ①).
    await expect(repo.antragBearbeiten({ id: a.id, status: "abgezogen",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true }))
      .rejects.toThrow(/ist nicht vorgesehen/);
    // Et les terminus sont des terminus : rien ne sort d'`abgezogen`.
    expect(ANTRAG_UEBERGANG.abgezogen).toEqual([]);
    expect(ANTRAG_UEBERGANG.umgesetzt).toEqual([]);
    expect(antragUebergangFehler("umgesetzt", "genehmigt", { darfEntscheiden: true })).toBeTruthy();
    // Un statut inconnu ne se faufile pas non plus.
    expect(antragUebergangFehler("beantragt", "erledigt", { darfEntscheiden: true }))
      .toBe("unbekannter Zielstatus");
  });

  it("la timeline VISIBLE dit où en est la demande — et pas d'étape qui ne la concerne pas", () => {
    // Un Tausch finit dans le PLAN, un Vorschuss au SALAIRE : deux fins.
    const t = antragTimeline({ typ: "tausch", status: "kollege", zielMitarbeiterId: BODO })
      .map((x) => x.schritt);
    expect(t).toContain("kollege");
    expect(t).toContain("umgesetzt");
    expect(t, "un Tausch n'attend jamais un « abgezogen »").not.toContain("abgezogen");
    const v = antragTimeline({ typ: "vorschuss", status: "genehmigt" }).map((x) => x.schritt);
    expect(v).toContain("abgezogen");
    expect(v).not.toContain("umgesetzt");
    // Un « — egal — » ne vise personne : pas d'étape « collègue » à attendre.
    expect(antragTimeline({ typ: "tausch", status: "beantragt" }).map((x) => x.schritt))
      .not.toContain("kollege");
    // Et un refus n'efface pas la timeline : il s'y INSCRIT.
    const ab = antragTimeline({ typ: "vorschuss", status: "abgelehnt" });
    expect(ab.find((x) => x.schritt === "abgelehnt")).toMatchObject({ zustand: "aktuell" });
    expect(ab.find((x) => x.schritt === "abgezogen")).toMatchObject({ zustand: "entfaellt" });
  });
});

// ------------------------------------------------------------
//  A4 — LES DÉCLENCHEURS
// ------------------------------------------------------------
describe("R18 · A4 — la demande notifie le décideur, la décision notifie le demandeur", () => {
  it("frontière R17 — chaque geste du circuit sonne chez QUELQU'UN, et jamais dans le vide", async () => {
    // ① LA DEMANDE notifie le décideur. Le Vorschuss retombe AUSSI chez le
    //    Lohn (n°114) : il doit le considérer.
    const v = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 90, grund: "privat" });
    expect(cloches("dispo:verwaltung").map((n) => n.id)).toContain("antrag:" + v.id);
    expect(cloches("dispo:lohn").map((n) => n.id)).toContain("antrag:" + v.id + ":lohn");
    // Côté R17 : la cloche porte une ADRESSE utilisable, pas seulement un texte.
    const bell = cloches("dispo:verwaltung").find((n) => n.id === "antrag:" + v.id);
    expect(bell.ziel).toMatchObject({ view: "antr" });
    expect(bell.prioritaet).toBe("wichtig");

    // ② LA DÉCISION notifie le demandeur — avec son motif.
    await repo.antragBearbeiten({ id: v.id, status: "genehmigt", notiz: "ok",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    const an = cloches("ma:" + ANNA).find((n) => n.id === "antrag-entscheid:" + v.id);
    expect(an).toBeTruthy();
    expect(an.titel).toMatch(/genehmigt/);
    expect(an.ziel).toMatchObject({ tab: "antr" });
  });

  it("la famille du n°220 — RIEN NE MEURT EN SILENCE : le refus du collègue remonte au demandeur", async () => {
    const a = await tausch();
    // Une Absage sans Grund est refusée (n°220, doctrine du 09.08).
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "nein" }))
      .rejects.toThrow(/braucht einen Grund/);
    const n = await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO,
      antwort: "nein", grund: "bin selbst im Urlaub" });
    expect(n.status, "le refus du collègue FERME l'Antrag").toBe("abgelehnt");
    // Le demandeur reçoit le mot, verbatim — pas un « abgelehnt » nu.
    const an = cloches("ma:" + ANNA).find((x) => x.id === "tausch-kollege:" + a.id);
    expect(an.titel).toMatch(/sagt ab/);
    expect(an.text).toContain("bin selbst im Urlaub");
    expect(an.prioritaet, "un refus est une urgence pour celui qui attend").toBe("wichtig");
    // Et l'Einsatzleitung n'est PAS dérangée : il n'y a plus rien à trancher.
    expect(cloches("dispo:einsatzleiter").map((x) => x.id))
      .not.toContain("tausch-entscheiden:" + a.id);
  });

  it("le compteur du décideur déclenche l'attention : ce qui attend un geste se COMPTE", async () => {
    const A = [{ id: "1", typ: "tausch", status: "kollege" },
      { id: "2", typ: "vorschuss", status: "genehmigt" },
      { id: "3", typ: "tausch", status: "pruefung" },
      { id: "4", typ: "tausch", status: "umgesetzt" },
      { id: "5", typ: "vorschuss", status: "abgezogen" },
      { id: "6", typ: "vorschuss", status: "abgelehnt" }];
    // n°69 : un `genehmigt` attend ENCORE un geste (l'écriture au plan, la
    // coupe au salaire). Trois ouverts, trois clos.
    expect(offeneAnzahl(A, "lohn")).toBe(3);
    expect(offeneAnzahl(A, "einsatzleiter")).toBe(3);
    expect(offeneAnzahl(A, "mitarbeiter"), "qui ne voit rien ne compte rien").toBe(0);
  });
});
