// ============================================================
//  VT10F · G6 · MODULE 5 — ANTRÄGE (Tausch, Vorschuss)
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §3 (module 5), §5 (droits/CAS),
//  §6 (sortie). `src/modules/antraege/repository.js` (grep des `export`) ne
//  porte QUE deux types réels (`ANTRAG_TYP = ["tausch","vorschuss"]`,
//  logic.js) — Kraftstoff/Urlaub/Krank/Gespräch/Sonstiges, que le §3 nomme
//  entre parenthèses pour le module, vivent ailleurs (kraftstoff,
//  abwesenheit) ou n'existent pas comme type d'Antrag ici ; ce banc reste
//  donc sur ce que la porte tient réellement, avec sa preuve positive et sa
//  garde négative pour chacun des deux (décision 37 : Tausch exige Grund ET
//  Schicht ; décision de S30 : seuls chefin/teamleiter/master décident,
//  jamais un profil hors matrice).
//
//  À BLANC : `weltBauen()` (idempotent), horloge pilotée, acteur nommé à
//  chaque porte (`alsAkteur`, n°159). Aucun `sSet` direct sur une clef
//  métier.
//
//  ÉTAPE 2 (10.09) : `welt.js` est arrivé — `AKTEURE` porte les 15 profils
//  du contrat, indexés par l'id du profil (`AKTEURE.gf` pour la
//  Geschäftsführung — drole `chefin` ; `AKTEURE.teamleiter`,
//  `AKTEURE.einsatzleiter`, `AKTEURE.lohn`), voir `datensatz.json#profile`.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { weltBauen, alsAkteur, AKTEURE, DATENSATZ } from "../welt/welt.js";

const AKT_GF = AKTEURE.gf;                 // drole "chefin"
const AKT_TL = AKTEURE.teamleiter;
const AKT_EL = AKTEURE.einsatzleiter;

const t01 = () => (DATENSATZ.mitarbeiter || []).find((m) => m.id === "t01");
const t02 = () => (DATENSATZ.mitarbeiter || []).find((m) => m.id === "t02");

/** Une case de plan fabriquée pour le banc — `schichtTorFehler` ne refuse
 *  QUE ce qu'il a LU et trouvé annulé (le doute ne refuse jamais) ; une
 *  semaine qui n'existe pas dans le monde VT10F laisse donc passer la porte
 *  du dépôt (`antragFehler`) et celle de l'exécution (`tauschUmsetzbarFehler`)
 *  sans qu'on dépende du semis exact d'un autre agent. */
const SCHICHT_REF = { weekTag: "2026-W40-VT10F-G6", block: 0, tag: 1, label: "VT10F-G6 Mo Block 1" };

let VORSCHUSS_MA = null;
let TAUSCH_MA = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 22, 8, 0, 0), toFake: ["Date"] });
  await weltBauen();
  VORSCHUSS_MA = t01();
  TAUSCH_MA = t02();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① VORSCHUSS — la chaîne complète, et le droit de décider.
// ============================================================
describe("① Anträge · Vorschuss — beantragt → genehmigt → abgezogen", () => {
  let antrag = null;

  it("un Mitarbeiter dépose un Vorschuss — la Disposition et le Lohn sont prévenus", async () => {
    antrag = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: VORSCHUSS_MA.id, name: VORSCHUSS_MA.name, typ: "vorschuss",
      betrag: 150, grund: "VT10F-G6 Vorschuss Test",
    });
    expect(antrag.status).toBe("beantragt");
    const spur = (await verlaufListe("antraege")).filter((e) => e.ref && e.ref.antragId === antrag.id);
    expect(spur.some((e) => e.aktion === "antrag_gestellt"), "Verlauf : le dépôt est tracé").toBe(true);
    const cloches = await notificationsRepository.meldungenVomTyp(["antrag_neu"]);
    expect(cloches.some((n) => n.id === "antrag:" + antrag.id && n.an === "dispo:verwaltung")).toBe(true);
    expect(cloches.some((n) => n.id === "antrag:" + antrag.id + ":lohn" && n.an === "dispo:lohn")).toBe(true);
  });

  it("GARDE NÉGATIVE — un profil hors matrice (Einsatzleitung) ne peut pas décider d'un Vorschuss", async () => {
    await expect(alsAkteur(AKT_EL, () => sonstigeAntraegeRepository.antragBearbeiten({
      id: antrag.id, status: "genehmigt", bearbeitetVon: "einsatzleiter",
    }))).rejects.toThrow(/zuständige Stelle/);
    // et le magasin n'a pas bougé — le refus est réel, pas un décor écran.
    const releve = (await sonstigeAntraegeRepository.uebersicht()).antraege.find((a) => a.id === antrag.id);
    expect(releve.status).toBe("beantragt");
  });

  it("la Geschäftsführung accorde — le Lohn est prévenu, l'échéance de coupe est posée", async () => {
    const neu = await alsAkteur(AKT_GF, () => sonstigeAntraegeRepository.antragBearbeiten({
      id: antrag.id, status: "genehmigt", bearbeitetVon: "chefin",
    }));
    expect(neu.status).toBe("genehmigt");
    expect(neu.abzugFaellig).toBeTruthy();
    const cloches = await notificationsRepository.meldungenVomTyp(["vorschuss_genehmigt"]);
    expect(cloches.some((n) => n.id === "antrag-lohn:" + antrag.id && n.an === "dispo:lohn")).toBe(true);
    const spur = (await verlaufListe("antraege")).filter((e) => e.ref && e.ref.antragId === antrag.id);
    expect(spur.some((e) => e.aktion === "antrag_genehmigt" && e.vorher === "beantragt" && e.nachher === "genehmigt")).toBe(true);
  });

  // 27.10.2026 — Inhaber (§6.17 ①) : le Vorschuss se décide chez la GF et le Lohn ;
  // le Teamleiter ne décide plus (serveur : antraege.vorschuss_entscheiden, 040785).
  it("le Teamleiter ne décide PAS le Vorschuss ; le Lohn le refuse avec motif", async () => {
    const second = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: VORSCHUSS_MA.id, name: VORSCHUSS_MA.name, typ: "vorschuss",
      betrag: 80, grund: "VT10F-G6 Vorschuss Teamleiter",
    });
    await expect(alsAkteur(AKT_TL, () => sonstigeAntraegeRepository.antragBearbeiten({
      id: second.id, status: "abgelehnt", notiz: "VT10F-G6 refus test", bearbeitetVon: "teamleiter",
    }))).rejects.toThrow(/zuständige Stelle/);
    const neu = await sonstigeAntraegeRepository.antragBearbeiten({
      id: second.id, status: "abgelehnt", notiz: "VT10F-G6 refus test", bearbeitetVon: "lohn",
    });
    expect(neu.status).toBe("abgelehnt");
    expect(neu.bearbeitungNotiz).toBe("VT10F-G6 refus test");
  });

  it("le Lohn coupe le Vorschuss — l'aval (le solde du Mitarbeiter) réagit visiblement", async () => {
    // Décidé le 22.09 (après le 15) : l'échéance de coupe (`abzugFaelligkeit`)
    // tombe le 15 du mois SUIVANT — on ne nomme donc pas `monat` ici, et la
    // porte prend l'échéance qu'elle a elle-même posée à l'accord.
    const neu = await alsAkteur(AKTEURE.lohn, () => sonstigeAntraegeRepository.vorschussAbziehen({
      id: antrag.id, abgezogenVon: AKTEURE.lohn.name, rolle: "lohn",
    }));
    expect(neu.status).toBe("abgezogen");
    expect(neu.abzuege).toHaveLength(1);
    expect(neu.abzuege[0].betrag).toBe(150);
    const cloches = await notificationsRepository.meldungenVomTyp(["vorschuss_abgezogen"]);
    expect(cloches.some((n) => n.id === "vorschuss-abzug:" + antrag.id)).toBe(true);
  });
});

// ============================================================
//  ② TAUSCH — décision 37 (Grund + Schicht au dépôt), le collègue avant
//     l'Einsatzleitung, puis l'inscription au plan.
// ============================================================
describe("② Anträge · Tausch — Grund et Schicht exigés, le collègue répond avant la décision", () => {
  it("GARDE NÉGATIVE — un dépôt sans Grund NI Schicht est refusé à la porte", async () => {
    await expect(sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: TAUSCH_MA.id, name: TAUSCH_MA.name, typ: "tausch",
      zielMitarbeiterId: VORSCHUSS_MA.id,
    })).rejects.toThrow("Grund und Schicht angeben");
  });

  let tausch = null;

  it("un Tausch complet (Grund + Schicht + collègue nommé) naît « kollege »", async () => {
    tausch = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: TAUSCH_MA.id, name: TAUSCH_MA.name, typ: "tausch",
      zielMitarbeiterId: VORSCHUSS_MA.id, grund: "VT10F-G6 Tausch Test", schichtRef: SCHICHT_REF,
    });
    expect(tausch.status).toBe("kollege");
    const cloches = await notificationsRepository.meldungenVomTyp(["tausch_anfrage"]);
    expect(cloches.some((n) => n.id === "tausch-anfrage:" + tausch.id && n.an === "ma:" + VORSCHUSS_MA.id)).toBe(true);
  });

  it("GARDE NÉGATIVE — seul le collègue nommé peut répondre", async () => {
    await expect(sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: tausch.id, mitarbeiterId: "quelqu-un-d-autre", antwort: "ja",
    })).rejects.toThrow(/angefragte Kollege/);
  });

  it("le collègue accepte — la demande repasse à l'Einsatzleitung", async () => {
    const neu = await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: tausch.id, mitarbeiterId: VORSCHUSS_MA.id, antwort: "ja",
    });
    expect(neu.status).toBe("beantragt");
    const cloches = await notificationsRepository.meldungenVomTyp(["tausch_entscheiden"]);
    expect(cloches.some((n) => n.id === "tausch-entscheiden:" + tausch.id && n.an === "dispo:einsatzleiter")).toBe(true);
  });

  it("l'Einsatzleitung accorde — un Vorschlag va au plan, pas une écriture silencieuse", async () => {
    const neu = await alsAkteur(AKT_EL, () => sonstigeAntraegeRepository.antragBearbeiten({
      id: tausch.id, status: "genehmigt", bearbeitetVon: "einsatzleiter",
    }));
    expect(neu.status).toBe("genehmigt");
    const cloches = await notificationsRepository.meldungenVomTyp(["tausch_umsetzen"]);
    expect(cloches.some((n) => n.id === "tausch-umsetzen:" + tausch.id && n.an === "dispo:einsatzleiter")).toBe(true);
  });

  it("l'inscription au plan (T5-Regel) referme le cycle — statut « umgesetzt », les deux MA prévenus", async () => {
    const neu = await alsAkteur(AKT_EL, () => sonstigeAntraegeRepository.tauschUmsetzen({
      id: tausch.id, umgesetztVon: AKT_EL.name,
    }));
    expect(neu.status).toBe("umgesetzt");
    const cloches = await notificationsRepository.meldungenVomTyp(["tausch_umgesetzt"]);
    expect(cloches.some((n) => n.id === "tausch-fertig:" + tausch.id + ":" + TAUSCH_MA.id)).toBe(true);
    expect(cloches.some((n) => n.id === "tausch-fertig:" + tausch.id + ":" + VORSCHUSS_MA.id)).toBe(true);
    const spur = (await verlaufListe("antraege")).filter((e) => e.ref && e.ref.antragId === tausch.id);
    expect(spur.some((e) => e.aktion === "tausch_umgesetzt")).toBe(true);
  });
});
