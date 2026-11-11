// ============================================================
//  R18 · RÉPARATION DU 03.09.2026 (15 h) — BANC DE NON-RÉGRESSION.
//
//  Quatre défauts mesurés le 03.09 par l'agent du Revier R18, réparés ici et
//  gardés par ce banc. Chacun avait la même forme : un FAIT extérieur arrive,
//  et la demande qui le portait ne bouge pas — elle dort dans un état qui
//  réclame encore un geste, et personne n'est prévenu.
//
//   ① (mittel) LA SCHICHT ANNULÉE PENDANT L'EXAMEN. Le bout du circuit
//     refusait l'écriture au plan — c'était juste — mais l'Antrag restait
//     « genehmigt » : le badge du décideur le comptait, le demandeur ne savait
//     rien, et le dossier disait pourtant « la demande se met à JOUR ».
//     RÉPARÉ : statut TERMINAL `entfallen`, motif, trace n°158, UNE cloche au
//     demandeur et UNE au décideur. Et la porte `schichtStorniert` existe
//     pour que la cascade de R10/PLAN ferme le jour SANS attendre un clic.
//
//   ② (leicht, DÉCISION TRANCHÉE) DEUX DEMANDES CROISÉES SUR LA MÊME SCHICHT.
//     Elles coexistaient jusqu'à s'écrire au plan l'une sur l'autre. RÈGLE :
//     une Schicht ne porte qu'UN échange en cours — la seconde est refusée AU
//     DÉPÔT ; et la première ACCEPTÉE fait tomber ce qui reste ouvert sur la
//     case, motif « Schicht bereits getauscht ».
//
//   ③ (leicht) LE REJEU APRÈS UNE PANNE ENTRE `anwenden` ET `sSet`.
//     Le magasin ne savait pas, en se relisant, qu'un plan avait déjà été
//     écrit pour lui : le rejeu RAPPELAIT `anwenden`. RÉPARÉ : la marque
//     `planGeschrieben` s'écrit AVANT `anwenden`, et un rejeu qui la trouve
//     n'applique plus. Si `anwenden` REFUSE, la marque est retirée — sinon un
//     rejeu poserait « umgesetzt » sur un plan jamais touché.
//
//   ④ LA PORTE DU MITARBEITER RETIRÉ. `mitarbeiterEntfernt(maId, akteur)` :
//     la cascade de `verwaltung` a désormais UNE adresse à appeler.
//
//  TOUT SE JOUE PAR LES PORTES RÉELLES : le magasin en mémoire (MEM/DEMO), le
//  VRAI plan (`planungRepository`), le VRAI journal (`lib/verlauf.js`). Seules
//  les cloches et `sSet` sont enveloppés — pour les COMPTER et pour ARMER la
//  panne, pas pour changer une règle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { verlaufListe } from "../../../lib/verlauf.js";

/** La panne, armée sur une clé — et sur QUELLE écriture de cette clé :
 *  `tauschUmsetzen` en fait deux (la marque du plan, puis le statut). */
let PANNE_AUF = null;
let PANNE_NACH = 0;
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: async (key, wert, opt) => {
    if (PANNE_AUF && String(key) === PANNE_AUF) {
      if (PANNE_NACH > 0) { PANNE_NACH -= 1; }
      else {
        PANNE_AUF = null;
        throw new Error("Netzwerk weg — Schreiben abgebrochen");
      }
    }
    return echt.sSet(key, wert, opt);
  } };
});

const GESENDET = [];
const ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); }, zurueckziehenAlle: async (ids) => { for (const id of ids) ZURUECK.push(id); } } };   // L1 (11.11.2026) : hors démo le retrait part en lot — mêmes clefs, mêmes assertions
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: repo, SONSTIGE_KEY,
  ENTFALLEN_SCHICHT_STORNIERT, ENTFALLEN_SCHON_GETAUSCHT,
  ENTFALLEN_MITARBEITER_WEG, ENTFALLEN_KOLLEGE_WEG,
  SCHICHT_HAT_SCHON_ANTRAG } = await import("../repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { antragOffen, offeneAnzahl } = await import("../logic.js");
const { ANTRAG_UEBERGANG, tauschUmsetzbarFehler } = await import("../timeline.js");

const TAG = "17.08-23.08.26";
const MI = 2, DO = 3;
const ANNA = "p-rep-anna", BODO = "p-rep-bodo", CARL = "p-rep-carl";

function woche(statusMi = "", statusDo = "") {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  for (const d of [MI, DO]) {
    b.titles[d] = "P-REP-R18";
    b.days[d].uhrzeit = "07:00-15:00";
    b.days[d].kunde = "Kunde";
  }
  b.days[MI].status = statusMi;
  b.days[DO].status = statusDo;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  for (const d of [MI, DO]) b.pers[0].perDay[d].gemeldet = "ANNA MUSTER";
  return { tag: TAG, monday: "2026-08-17", blocks: [b] };
}
const refMi = { weekTag: TAG, block: 0, tag: MI, label: "Mi" };
const refDo = { weekTag: TAG, block: 0, tag: DO, label: "Do" };

beforeEach(async () => {
  setDemo(true); GESENDET.length = 0; ZURUECK.length = 0;
  PANNE_AUF = null; PANNE_NACH = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche("", ""));
});
afterEach(() => { PANNE_AUF = null; PANNE_NACH = 0; });

const cloches = (an) => GESENDET.filter((n) => n.an === an);
const spuren = async (aktion) =>
  (await verlaufListe("antraege")).filter((e) => e.aktion === aktion);

async function tauschBisGenehmigt(ref = refMi, wer = ANNA, name = "Anna Muster") {
  const a = await repo.antragStellen({ mitarbeiterId: wer, name,
    typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: ref });
  await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
  return repo.antragBearbeiten({ id: a.id, status: "genehmigt",
    bearbeitetVon: "Vera Klein", darfEntscheiden: true });
}

// ------------------------------------------------------------
//  ① LA SCHICHT ANNULÉE PENDANT L'EXAMEN
// ------------------------------------------------------------
describe("R18 réparé ① — la Schicht annulée ne laisse plus la demande dormir", () => {
  it("le bout du circuit fait TOMBER la demande : statut terminal, motif, trace, deux cloches", async () => {
    const g = await tauschBisGenehmigt();
    // Frontière R10/R8 : la Disposition annule le jour, sans rien savoir de
    // cette demande. « Storniert = storniert partout » (Wortlaut du 06.08).
    await planungRepository.writeWeek(TAG, woche("Storniert"));
    let angewendet = false;
    await expect(repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async () => { angewendet = true; } }),
      "le geste demandé n'a pas eu lieu : l'appelant l'apprend par une erreur")
      .rejects.toThrow(/findet nicht statt/);
    expect(angewendet, "et le plan n'est même pas touché").toBe(false);

    const nach = (await repo.uebersicht()).antraege[0];
    expect(nach.status).toBe("entfallen");
    expect(nach.entfallenGrund).toBe(ENTFALLEN_SCHICHT_STORNIERT);
    expect(nach.entfallenVon).toBe("Vera Klein");
    expect(nach.entfallenAm).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    // Elle reste LISIBLE : on ferme, on ne supprime pas.
    expect((await repo.uebersicht()).antraege).toHaveLength(1);
    // Et elle ne compte PLUS comme un travail à faire (n°69).
    expect(antragOffen(nach.status)).toBe(false);
    expect(offeneAnzahl([nach], "einsatzleiter")).toBe(0);

    // UNE cloche au demandeur, UNE au décideur — et pas deux.
    const auMa = cloches("ma:" + ANNA).filter((n) => n.id === "antrag-entfallen:" + g.id);
    expect(auMa).toHaveLength(1);
    expect(auMa[0].text).toBe(ENTFALLEN_SCHICHT_STORNIERT);
    expect(auMa[0].prioritaet).toBe("wichtig");
    expect(auMa[0].ziel, "R17 : toute cloche porte une adresse").toBeTruthy();
    const auDispo = cloches("dispo:einsatzleiter")
      .filter((n) => n.id === "antrag-entfallen:" + g.id + ":dispo");
    expect(auDispo).toHaveLength(1);
    expect(auDispo[0].text).toContain("Anna Muster");
    // §11.1 : le travail « jetzt im Plan eintragen » n'a plus d'objet.
    expect(ZURUECK).toContain("tausch-umsetzen:" + g.id);

    // n°158 : l'ancien, le nouveau, l'auteur, le MOTIF.
    const s = await spuren("antrag_entfallen");
    expect(s).toHaveLength(1);
    expect(s[0].vorher).toBe("genehmigt");
    expect(s[0].nachher).toBe("entfallen");
    expect(s[0].grund).toBe(ENTFALLEN_SCHICHT_STORNIERT);
    expect(s[0].ref.antragId).toBe(g.id);
  });

  it("UNE SEULE FOIS : le second clic ne re-sonne pas et n'écrit pas une seconde trace", async () => {
    const g = await tauschBisGenehmigt();
    await planungRepository.writeWeek(TAG, woche("Storniert"));
    await expect(repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein" }))
      .rejects.toThrow(/findet nicht statt/);
    // Le motif du second refus DIT ce qui s'est passé, au lieu d'inviter à un
    // geste impossible (« erst genehmigen » sur une demande tombée).
    await expect(repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein" }))
      .rejects.toThrow(/ist entfallen/);
    expect(await spuren("antrag_entfallen"), "une fin, une trace").toHaveLength(1);
    // Q-144 (ABW.6, 30.10.2026) : les lecteurs de la cloche viennent de
    // l'écran Droits — leur NOMBRE n'est plus une constante du code. Ce que
    // ce banc mesure est l'IDEMPOTENCE : une seule cloche PAR LECTEUR, pas
    // deux. (Avant : 1 au demandeur + 1 à l'Einsatzleitung ; aujourd'hui
    // 1 au demandeur + une à chaque profil qui tranche ce type.)
    const fins = GESENDET.filter((n) => n.typ === "antrag_entfallen");
    expect(new Set(fins.map((n) => n.id)).size, "aucune cloche posée deux fois")
      .toBe(fins.length);
    expect(fins.filter((n) => n.an === "ma:" + ANNA),
      "une seule fin pour le demandeur").toHaveLength(1);
  });

  it("LA PORTE DE LA CASCADE `schichtStorniert` ferme le jour sans attendre un clic", async () => {
    // Trois demandes : deux sur le mercredi annulé (l'une ouverte à la Zusage,
    // l'autre accordée), une sur le jeudi qui, lui, a toujours lieu.
    const offenMi = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: refMi });
    const anderer = await repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Umzug", schichtRef: refDo });
    await planungRepository.writeWeek(TAG, woche("Storniert"));

    const zu = await repo.schichtStorniert({ tag: TAG, schichtKey: `${TAG}_0_${MI}_1`,
      akteur: "Dispo Storno" });
    expect(zu.map((x) => x.id), "seule la case annulée tombe").toEqual([offenMi.id]);
    const A = (await repo.uebersicht()).antraege;
    expect(A.find((x) => x.id === offenMi.id).status).toBe("entfallen");
    expect(A.find((x) => x.id === offenMi.id).entfallenGrund).toBe(ENTFALLEN_SCHICHT_STORNIERT);
    expect(A.find((x) => x.id === anderer.id).status,
      "le jeudi n'est pas annulé : sa demande vit").toBe("kollege");
    // Le demandeur et le décideur l'apprennent, sans qu'aucun écran ne s'ouvre.
    expect(cloches("ma:" + ANNA).map((n) => n.id))
      .toContain("antrag-entfallen:" + offenMi.id);
    expect(cloches("dispo:einsatzleiter").map((n) => n.id))
      .toContain("antrag-entfallen:" + offenMi.id + ":dispo");
    // §11.1 : la cloche « deine Zusage fehlt » du collègue n'a plus d'objet.
    expect(ZURUECK).toContain("tausch-anfrage:" + offenMi.id);
  });

  it("LA PORTE LIT LES TROIS FORMES DE RÉFÉRENCE, et le doute ne DÉTRUIT jamais", async () => {
    await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: refMi });
    // Une référence illisible, une semaine inconnue, un appel vide : la
    // cascade ne touche à RIEN (n°245 — « le doute ne refuse jamais », donc
    // il ne détruit pas non plus).
    for (const arg of [{}, { tag: null }, { schichtKey: "zwei-teile" },
      { schichtRef: { weekTag: "KW99", block: 0, tag: 4 } }]) {
      expect(await repo.schichtStorniert(arg), JSON.stringify(arg)).toEqual([]);
      expect((await repo.uebersicht()).antraege[0].status).toBe("kollege");
    }
    // Les trois formes que `schichtOrt` connaît désignent la MÊME case.
    expect(await repo.schichtStorniert({ schichtKey: `${TAG}:0:${MI}:${ANNA}` }))
      .toHaveLength(1);
    expect((await repo.uebersicht()).antraege[0].status).toBe("entfallen");
    // Un deuxième storno du même jour ne referme rien : elle est déjà close.
    expect(await repo.schichtStorniert({ schichtRef: refMi })).toEqual([]);
    expect(await spuren("antrag_entfallen")).toHaveLength(1);
  });

  it("UN FAIT NE S'ANNULE PAS RÉTROACTIVEMENT : ce qui est décidé ou écrit au plan ne tombe pas", async () => {
    const g = await tauschBisGenehmigt();
    await repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein", anwenden: async () => {} });
    await planungRepository.writeWeek(TAG, woche("Storniert"));
    expect(await repo.schichtStorniert({ schichtRef: refMi, akteur: "Dispo Storno" }),
      "un Tausch déjà inscrit au plan est un fait — la cascade ne le réécrit pas")
      .toEqual([]);
    expect((await repo.uebersicht()).antraege[0].status).toBe("umgesetzt");
  });

  it("`entfallen` est TERMINAL, et le catalogue de la machine le dit", () => {
    expect(ANTRAG_UEBERGANG.entfallen, "aucune sortie : on redépose, on ne ressuscite pas")
      .toEqual([]);
    for (const von of ["beantragt", "kollege", "pruefung", "rueckfrage", "genehmigt"])
      expect(ANTRAG_UEBERGANG[von], von).toContain("entfallen");
    expect(tauschUmsetzbarFehler({ typ: "tausch", status: "entfallen" }))
      .toMatch(/ist entfallen/);
  });
});

// ------------------------------------------------------------
//  ② DEUX DEMANDES CROISÉES SUR LA MÊME SCHICHT
// ------------------------------------------------------------
describe("R18 réparé ② — une Schicht ne porte qu'UN échange en cours", () => {
  it("AU DÉPÔT : la seconde demande sur la même case est REFUSÉE, avec son motif", async () => {
    await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: refMi });
    await expect(repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Umzug", schichtRef: refMi }))
      .rejects.toThrow(SCHICHT_HAT_SCHON_ANTRAG);
    expect((await repo.uebersicht()).antraege).toHaveLength(1);
    // La même case, nommée par une AUTRE forme de référence : même refus —
    // sinon la règle se contournerait en changeant de vocabulaire. Depuis la
    // décision 37 le refus tombe UN CRAN PLUS TÔT : une chaîne ne désigne
    // aucune case exécutable (`schichtBenannt`), et le dépôt la renvoie avant
    // même d'aller chercher le doublon. Le contournement reste fermé.
    await expect(repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Umzug",
      schichtRef: `${TAG}_0_${MI}_1` }))
      .rejects.toThrow(/Grund und Schicht/);
    expect((await repo.uebersicht()).antraege, "et rien n'est né de ce détour")
      .toHaveLength(1);
    // 06.09.2026 · décision 37 — le « — egal — » (aucune case visée) n'est
    // plus permis DU TOUT : « Le dépôt exige Grund ET Schicht ». Ce n'est plus
    // la règle du doublon qui le laisse passer faute de case, c'est la porte
    // du dépôt qui le refuse avant elle.
    await expect(repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", grund: "irgendwann" })).rejects.toThrow(/Grund und Schicht/);
    // Un AUTRE jour, lui, reste permis.
    expect((await repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Umzug", schichtRef: refDo })).id)
      .toBeTruthy();
    // Et un Vorschuss n'a rien à voir avec une case du plan.
    expect((await repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "vorschuss", betrag: 50, grund: "Umzug" })).id).toBeTruthy();
  });

  it("LA CASE LIBÉRÉE REDEVIENT DEMANDABLE — un refus ne gèle pas le jour pour toujours", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: refMi });
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "nein",
      grund: "Ich arbeite schon" });
    expect((await repo.uebersicht()).antraege[0].status).toBe("abgelehnt");
    // La demande est CLOSE : la case n'est plus prise.
    const zweiter = await repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Umzug", schichtRef: refMi });
    expect(zweiter.id).toBeTruthy();
  });

  it("À L'ACCORD : la première acceptée gagne, l'autre TOMBE avec « Schicht bereits getauscht »", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: refMi });
    // Une seconde demande sur la même case, entrée SANS passer par le dépôt
    // (base plus ancienne que la règle, ou course de deux écrans) : c'est
    // exactement ce que le balayage de l'accord doit rattraper.
    MEM[SONSTIGE_KEY].antraege.push({ ...a, id: "sa-rep-doublon", mitarbeiterId: CARL,
      name: "Carl Dritt", status: "beantragt", zielMitarbeiterId: null });
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });

    const A = (await repo.uebersicht()).antraege;
    expect(A.find((x) => x.id === a.id).status, "la première acceptée garde la case")
      .toBe("genehmigt");
    const tombee = A.find((x) => x.id === "sa-rep-doublon");
    expect(tombee.status).toBe("entfallen");
    expect(tombee.entfallenGrund).toBe(ENTFALLEN_SCHON_GETAUSCHT);
    expect(tombee.entfallenVon).toBe("Vera Klein");
    // Sa cloche part chez SON demandeur, pas chez celui de la gagnante.
    expect(cloches("ma:" + CARL).map((n) => n.id)).toContain("antrag-entfallen:sa-rep-doublon");
    expect(cloches("ma:" + ANNA).map((n) => n.id)).not.toContain("antrag-entfallen:" + a.id);
    // n°158 — et la trace nomme le motif de la règle, pas un refus de personne.
    const s = await spuren("antrag_entfallen");
    expect(s).toHaveLength(1);
    expect(s[0].grund).toBe(ENTFALLEN_SCHON_GETAUSCHT);
    expect(s[0].ref.antragId).toBe("sa-rep-doublon");
  });

  it("LE BALAYAGE NE TOUCHE QUE LA MÊME CASE — ni un autre jour, ni un Vorschuss", async () => {
    const jeudi = await repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Umzug", schichtRef: refDo });
    const geld = await repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "vorschuss", betrag: 100, grund: "Umzug" });
    await tauschBisGenehmigt();
    const A = (await repo.uebersicht()).antraege;
    expect(A.find((x) => x.id === jeudi.id).status).toBe("kollege");
    expect(A.find((x) => x.id === geld.id).status).toBe("beantragt");
    expect(await spuren("antrag_entfallen")).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  ③ LA PANNE ENTRE `anwenden` ET `sSet`
// ------------------------------------------------------------
describe("R18 réparé ③ — l'écriture au plan est idempotente au rejeu", () => {
  it("PANNE : `anwenden` réussit, `sSet` jette — le rejeu n'applique PAS une seconde fois", async () => {
    const g = await tauschBisGenehmigt();
    let angewendet = 0;
    // La première écriture de `tauschUmsetzen` est la MARQUE ; on laisse
    // passer celle-là et l'on frappe l'écriture du STATUT — le sens que le
    // dossier appelle « la panne entre `anwenden` et `sSet` ».
    PANNE_AUF = SONSTIGE_KEY; PANNE_NACH = 1;
    await expect(repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async (x) => {
        angewendet += 1;
        const w = await planungRepository.readWeek(x.schichtRef.weekTag);
        w.blocks[0].pers[0].perDay[MI].gemeldet = "BODO BEISPIEL";
        await planungRepository.writeWeek(x.schichtRef.weekTag, w);
      } })).rejects.toThrow(/Netzwerk weg/);

    // Le plan a changé ; l'Antrag ne MENT pas (il ne dit pas « fait ») ; et le
    // magasin SAIT désormais qu'un plan a été écrit pour lui.
    expect((await planungRepository.readWeek(TAG)).blocks[0].pers[0].perDay[MI].gemeldet)
      .toBe("BODO BEISPIEL");
    const zwischen = (await repo.uebersicht()).antraege[0];
    expect(zwischen.status).toBe("genehmigt");
    expect(zwischen.planGeschrieben).toBe(true);
    expect(zwischen.planGeschriebenAm).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(ZURUECK, "le travail restant ne disparaît pas dans la panne")
      .not.toContain("tausch-umsetzen:" + g.id);

    // LE REJEU : le statut se pose enfin, et `anwenden` n'est PAS rappelé.
    const u = await repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async () => { angewendet += 1; } });
    expect(angewendet, "UNE seule application du plan").toBe(1);
    expect(u.status).toBe("umgesetzt");
    expect(u.umgesetztAm).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    // Le tour complet a bien eu lieu : les deux notifiés, la cloche retirée.
    for (const maId of [ANNA, BODO])
      expect(cloches("ma:" + maId).map((n) => n.id))
        .toContain("tausch-fertig:" + u.id + ":" + maId);
    expect(ZURUECK).toContain("tausch-umsetzen:" + g.id);
    expect(await spuren("tausch_umgesetzt"), "et UNE seule trace d'écriture").toHaveLength(1);
  });

  it("LE PLAN REFUSE : la marque est RETIRÉE — sans quoi le rejeu mentirait", async () => {
    const g = await tauschBisGenehmigt();
    let angewendet = 0;
    await expect(repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async () => { angewendet += 1; throw new Error("Woche gesperrt"); } }))
      .rejects.toThrow(/Woche gesperrt/);
    const nach = (await repo.uebersicht()).antraege[0];
    expect(nach.status).toBe("genehmigt");
    expect(nach.planGeschrieben, "aucun plan n'a été écrit : rien n'est marqué")
      .toBe(false);
    // Le rejeu REFAIT donc le geste — c'est l'inverse du cas précédent, et
    // c'est la seule façon que le plan reçoive un jour l'échange.
    const u = await repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async () => { angewendet += 1; } });
    expect(angewendet).toBe(2);
    expect(u.status).toBe("umgesetzt");
  });

  it("LE GESTE SANS `anwenden` ne se marque pas d'un plan qu'il n'a pas écrit", async () => {
    // Le magasin ne prétend jamais qu'un plan a été touché quand personne ne
    // lui a donné d'écrivain : la marque reste absente.
    const g = await tauschBisGenehmigt();
    const u = await repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein" });
    expect(u.status).toBe("umgesetzt");
    expect(u.planGeschrieben).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  ④ LE MITARBEITER RETIRÉ
// ------------------------------------------------------------
describe("R18 réparé ④ — la porte du Mitarbeiter retiré", () => {
  it("`mitarbeiterEntfernt(maId, akteur)` ferme SES demandes ouvertes, avec motif et trace", async () => {
    const v = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 200, grund: "Umzug" });
    const t = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: refMi });
    const fremd = await repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "vorschuss", betrag: 30, grund: "x" });

    const zu = await repo.mitarbeiterEntfernt(ANNA, "Vera Klein", null, "Banc: Austritt");
    expect(zu.map((x) => x.id).sort()).toEqual([v.id, t.id].sort());
    const A = (await repo.uebersicht()).antraege;
    // ON FERME, ON NE SUPPRIME PAS : trois lignes, toujours lisibles.
    expect(A).toHaveLength(3);
    for (const id of [v.id, t.id]) {
      const x = A.find((y) => y.id === id);
      expect(x.status, id).toBe("entfallen");
      expect(x.entfallenGrund).toBe(ENTFALLEN_MITARBEITER_WEG);
      expect(x.entfallenVon).toBe("Vera Klein");
    }
    expect(A.find((y) => y.id === fremd.id).status, "les demandes des autres ne bougent pas")
      .toBe("beantragt");
    // On ne sonne pas chez quelqu'un que l'application vient de retirer…
    expect(cloches("ma:" + ANNA)
      .filter((n) => n.typ === "antrag_entfallen")).toHaveLength(0);
    // …mais le décideur, lui, doit savoir pourquoi sa liste a maigri.
    expect(cloches("dispo:verwaltung").map((n) => n.id))
      .toContain("antrag-entfallen:" + v.id + ":dispo");
    expect(cloches("dispo:einsatzleiter").map((n) => n.id))
      .toContain("antrag-entfallen:" + t.id + ":dispo");
    // §11.1 : ce que son cycle avait semé cesse de sonner.
    for (const id of ["antrag:" + v.id, "antrag:" + v.id + ":lohn",
      "tausch-anfrage:" + t.id]) expect(ZURUECK, id).toContain(id);
    // n°158 : deux fermetures, deux lignes, chacune avec son avant/après.
    const s = await spuren("antrag_entfallen");
    expect(s).toHaveLength(2);
    for (const e of s) {
      expect(e.nachher).toBe("entfallen");
      expect(e.grund).toBe(ENTFALLEN_MITARBEITER_WEG);
      expect(e.akteur).toBe("Vera Klein");
    }
  });

  it("LE COLLÈGUE NOMMÉ QUI PART fait tomber le Tausch — et SON demandeur l'apprend", async () => {
    const t = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: refMi });
    const zu = await repo.mitarbeiterEntfernt(BODO, "Vera Klein", null, "Banc: Austritt");
    expect(zu.map((x) => x.id)).toEqual([t.id]);
    const x = (await repo.uebersicht()).antraege[0];
    expect(x.status).toBe("entfallen");
    expect(x.entfallenGrund).toBe(ENTFALLEN_KOLLEGE_WEG);
    // Le demandeur est encore là : rien ne meurt en silence (famille du n°220).
    const an = cloches("ma:" + ANNA).find((n) => n.id === "antrag-entfallen:" + t.id);
    expect(an).toBeTruthy();
    expect(an.text).toBe(ENTFALLEN_KOLLEGE_WEG);
  });

  it("LA PORTE EST SÛRE À REJOUER, et elle ne touche ni un fait, ni un inconnu", async () => {
    const v = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 90, grund: "x" });
    await repo.antragBearbeiten({ id: v.id, status: "abgelehnt", notiz: "Kasse leer",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    // Une décision PRISE est un fait : la cascade ne la réécrit pas.
    expect(await repo.mitarbeiterEntfernt(ANNA, "Vera Klein", null, "Banc: Austritt")).toEqual([]);
    expect((await repo.uebersicht()).antraege[0].status).toBe("abgelehnt");
    // Un id vide ou inconnu ne fait rien, et ne jette pas : une cascade ne
    // doit pas faire échouer la suppression d'un Mitarbeiter chez le voisin.
    for (const arg of [null, undefined, "", "p-inconnu"])
      expect(await repo.mitarbeiterEntfernt(arg, "Vera Klein", null, "Banc: Austritt"), String(arg)).toEqual([]);
    // Et la forme objet est acceptée — le voisin nomme ses paramètres.
    const t = await repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: refDo });
    expect((await repo.mitarbeiterEntfernt({ mitarbeiterId: CARL, akteur: "Rita Chef" }, null, "Banc: Austritt"))
      .map((x) => x.id)).toEqual([t.id]);
    expect((await repo.uebersicht()).antraege.find((x) => x.id === t.id).entfallenVon)
      .toBe("Rita Chef");
  });
});
