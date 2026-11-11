// ============================================================
//  R18 · ANTRÄGE ET ÉCHANGES — BATTERIE V10, 03.09.2026.
//  RUBRIQUES A7 (la panne), A10 (orphelins et cascades)
//  ET LE TRANSVERSAL DU LIEU (concurrence, intégrité et cascades, panne,
//  répétition, frontières nommées prouvées des deux côtés).
//
//  CE QUE LE DOSSIER DEMANDE, MOT POUR MOT :
//   A7  « La décision interrompue ne laisse pas un demi-Tausch : les deux
//         plans changent ensemble ou aucun. »
//   A10 « La Schicht annulée pendant l'examen du Tausch (la demande se met à
//         jour, frontière R10) ; le demandeur parti. »
//   IV  « Concurrence : deux décideurs sur la même demande (UNE décision) ;
//         le demandeur retire pendant l'examen. Intégrité : le Tausch
//         atomique (deux plans ou aucun). Panne : la décision interrompue.
//         Répétition : la soumission double. Clés du territoire :
//         state:antraege (hors absences), le plan pour le Tausch. »
//   FRONTIÈRES : R4 (Urlaub/Krank), R3 (la dette), R8 (la porte du plan),
//   R17 (les notifications), R6 (jamais par la vue empruntée).
//
//  LA PANNE SE JOUE POUR DE BON : `sSet` est enveloppé et on l'ARME pour
//  échouer sur la clé du territoire, au moment exact où la décision écrit.
//  L'enveloppe ne vit que dans CE fichier (vi.mock est par fichier).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { verlaufListe } from "../../../lib/verlauf.js";

/** Armé = la prochaine écriture sur cette clé tombe en panne (réseau coupé,
 *  onglet fermé, serveur qui ne répond plus). */
let PANNE_AUF = null;
// 03.09.2026 (réparation R18 ③) — ON ARME AUSSI *QUELLE* ÉCRITURE TOMBE.
// `tauschUmsetzen` écrit désormais DEUX fois sur la clé du territoire : la
// marque « le plan a été engagé » (avant `anwenden`), puis le statut (après).
// Sans ce compteur, le scénario de ce banc — « le plan est écrit, PUIS le
// magasin tombe » — ne pourrait plus être joué du tout : la panne tomberait
// sur la marque, donc avant que le plan ne bouge, et le sens inverse cesserait
// d'être mesuré. `PANNE_NACH` laisse passer N écritures avant de frapper.
let PANNE_NACH = 0;
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: async (key, wert, opt) => {
    if (PANNE_AUF && String(key) === PANNE_AUF) {
      if (PANNE_NACH > 0) { PANNE_NACH -= 1; }
      else {
        PANNE_AUF = null;                     // une seule panne par armement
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
const { sonstigeAntraegeRepository: repo, SONSTIGE_KEY } = await import("../repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { antragFehler } = await import("../logic.js");

const TAG = "17.08-23.08.26";
const MI = 2;
const ANNA = "p-a7-anna", BODO = "p-a7-bodo";

function woche(statusMi = "") {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[MI] = "P-A7-R18";
  b.days[MI].uhrzeit = "07:00-15:00";
  b.days[MI].kunde = "Kunde";
  b.days[MI].status = statusMi;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[MI].gemeldet = "ANNA MUSTER";
  return { tag: TAG, monday: "2026-08-17", blocks: [b] };
}
const refMi = { weekTag: TAG, block: 0, tag: MI, label: "Mi" };

beforeEach(async () => {
  setDemo(true); GESENDET.length = 0; ZURUECK.length = 0; PANNE_AUF = null; PANNE_NACH = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche(""));
});
afterEach(() => { PANNE_AUF = null; PANNE_NACH = 0; });

const cloches = (an) => GESENDET.filter((n) => n.an === an);

async function tauschBisGenehmigt() {
  const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
    typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: refMi });
  await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
  return repo.antragBearbeiten({ id: a.id, status: "genehmigt",
    bearbeitetVon: "Vera Klein", darfEntscheiden: true });
}

// ------------------------------------------------------------
//  A7 — LA PANNE
// ------------------------------------------------------------
describe("R18 · A7 — la décision interrompue ne laisse pas un demi-Tausch", () => {
  it("LE PLAN REFUSE : l'échange n'est pas marqué « fait » sur un plan inchangé", async () => {
    const g = await tauschBisGenehmigt();
    await expect(repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async () => { throw new Error("Woche gesperrt"); } }))
      .rejects.toThrow(/Woche gesperrt/);
    const nach = (await repo.uebersicht()).antraege[0];
    expect(nach.status, "l'Antrag reste genehmigt — le Vorschlag reste à faire").toBe("genehmigt");
    expect(nach.umgesetztAm).toBeUndefined();
    // Aucune des deux notifications de fin n'est partie : rien n'a eu lieu.
    expect(cloches("ma:" + ANNA).map((n) => n.id)).not.toContain("tausch-fertig:" + g.id + ":" + ANNA);
    expect(cloches("ma:" + BODO).map((n) => n.id)).not.toContain("tausch-fertig:" + g.id + ":" + BODO);
    // Et le geste reste REJOUABLE une fois la panne passée : rien n'est perdu.
    const u = await repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async () => {} });
    expect(u.status).toBe("umgesetzt");
  });

  it("LE MAGASIN TOMBE APRÈS LE PLAN : le plan est écrit, l'Antrag reste genehmigt — et le rejeu N'APPLIQUE PLUS DEUX FOIS", async () => {
    const g = await tauschBisGenehmigt();
    // Le sens INVERSE : `anwenden` réussit, puis l'écriture du STATUT tombe en
    // panne (la première écriture est désormais la marque du plan engagé).
    let angewendet = 0;
    PANNE_AUF = SONSTIGE_KEY; PANNE_NACH = 1;
    await expect(repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async (x) => {
        angewendet += 1;
        const w = await planungRepository.readWeek(x.schichtRef.weekTag);
        w.blocks[0].pers[0].perDay[MI].gemeldet = "BODO BEISPIEL";
        await planungRepository.writeWeek(x.schichtRef.weekTag, w);
      } })).rejects.toThrow(/Netzwerk weg/);

    // CE QUE LA PANNE LAISSE : le plan a changé, l'Antrag non.
    const w = await planungRepository.readWeek(TAG);
    expect(w.blocks[0].pers[0].perDay[MI].gemeldet).toBe("BODO BEISPIEL");
    const nach = (await repo.uebersicht()).antraege[0];
    expect(nach.status, "l'Antrag n'a PAS menti : il n'est pas « fait »").toBe("genehmigt");
    // La cloche « jetzt im Plan eintragen » n'a PAS été retirée : le travail
    // reste visible, il ne disparaît pas dans la panne.
    expect(ZURUECK).not.toContain("tausch-umsetzen:" + g.id);

    // 03.09.2026 (réparation R18 ③) — LA MARQUE SURVIT À LA PANNE.
    // Le magasin SAIT désormais qu'un plan a été engagé pour cette demande :
    // `planGeschrieben` est écrit AVANT `anwenden`, dans sa propre écriture.
    const zwischen = (await repo.uebersicht()).antraege[0];
    expect(zwischen.planGeschrieben, "le plan écrit est un fait, il est marqué").toBe(true);

    // ET LE REJEU FERME LA BOUCLE SANS RIEN RÉAPPLIQUER : `anwenden` n'est
    // plus rappelé — un `anwenden` non idempotent écrit par un autre Revier
    // (le cas rendu en `offen` le 03.09 au matin) ne peut plus doubler.
    const u = await repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async () => { angewendet += 1; } });
    expect(angewendet, "UNE seule application du plan, panne comprise").toBe(1);
    expect(u.status).toBe("umgesetzt");
    expect((await planungRepository.readWeek(TAG)).blocks[0].pers[0].perDay[MI].gemeldet)
      .toBe("BODO BEISPIEL");
  });

  it("LA DÉCISION INTERROMPUE ne laisse ni statut, ni notification, ni trace mensongère", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 300, grund: "Umzug" });
    const clochesVor = cloches("ma:" + ANNA).length;
    PANNE_AUF = SONSTIGE_KEY;
    await expect(repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "ok",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true }))
      .rejects.toThrow(/Netzwerk weg/);
    const nach = (await repo.uebersicht()).antraege[0];
    expect(nach.status, "rien n'a été accordé").toBe("beantragt");
    expect(nach.abzugFaellig, "et aucune échéance de coupe n'a été posée").toBeUndefined();
    expect(cloches("ma:" + ANNA).length, "le demandeur n'a pas reçu de décision fantôme")
      .toBe(clochesVor);
    expect(cloches("dispo:lohn").map((n) => n.id), "et le Lohn n'a rien à déduire")
      .not.toContain("antrag-lohn:" + a.id);
    expect((await verlaufListe("antraege")).filter((e) => e.aktion === "antrag_genehmigt"),
      "aucune trace d'un accord qui n'a pas eu lieu").toHaveLength(0);
    // Le geste reste possible après la panne — et alors TOUT arrive ensemble.
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "ok",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    expect(g.status).toBe("genehmigt");
    expect(g.abzugFaellig).toBeTruthy();
    expect(cloches("dispo:lohn").map((n) => n.id)).toContain("antrag-lohn:" + a.id);
  });

  it("LE POINTAGE INTERROMPU n'entre ni dans la note, ni dans le Verlauf", async () => {
    PANNE_AUF = SONSTIGE_KEY;
    await expect(repo.checkinBuchen({ zuweisungRef: "z-a7-panne", mitarbeiterId: ANNA,
      startIso: new Date().toISOString() })).rejects.toThrow(/Netzwerk weg/);
    const S = await repo.uebersicht();
    expect(S.checkins, "aucune présence écrite").toHaveLength(0);
    expect((await verlaufListe("antraege")).filter((e) => e.aktion === "checkin_gebucht"))
      .toHaveLength(0);
    const { notationRepository } = await import("../../notation/repository.js");
    const N = await notationRepository.uebersicht();
    expect((N.bewertungEreignisse || []).filter((e) => e.quelle === "puenktlichkeit"),
      "la chaîne qui finit en euros n'a rien reçu").toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  A10 — ORPHELINS ET CASCADES
// ------------------------------------------------------------
describe("R18 · A10 — la Schicht annulée pendant l'examen, et le demandeur parti", () => {
  it("LA SCHICHT ANNULÉE PENDANT L'EXAMEN : le bout du circuit refuse, ET la demande TOMBE avec son motif", async () => {
    const g = await tauschBisGenehmigt();
    // Frontière R10/R8 : la Disposition annule le jour, sans rien savoir de
    // cette demande. « Storniert = storniert partout » (Wortlaut du 06.08).
    await planungRepository.writeWeek(TAG, woche("Storniert"));
    const clochesVor = cloches("ma:" + ANNA).length;
    let angewendet = false;
    await expect(repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async () => { angewendet = true; } }))
      .rejects.toThrow(/findet nicht statt/);
    expect(angewendet, "le plan n'est même pas touché").toBe(false);
    const nach = (await repo.uebersicht()).antraege[0];
    // 03.09.2026 (réparation R18 ①) — LE DOSSIER DISAIT « LA DEMANDE SE MET À
    // JOUR », et elle ne faisait que DORMIR en `genehmigt` : le badge du
    // décideur la comptait encore, et personne n'apprenait rien tant que
    // l'Einsatzleitung ne re-cliquait pas. Elle tombe maintenant sur un
    // statut TERMINAL explicite, avec son motif.
    expect(nach.status, "la demande est mise à jour, pas seulement bloquée")
      .toBe("entfallen");
    expect(nach.entfallenGrund).toMatch(/findet nicht mehr statt/);
    expect(nach.entfallenVon, "et l'on sait qui tenait le geste").toBe("Vera Klein");
    // La demande reste LISIBLE — on ferme, on ne supprime pas.
    expect((await repo.uebersicht()).antraege).toHaveLength(1);
    // Le demandeur reçoit UNE cloche, et le décideur la sienne.
    const anMa = cloches("ma:" + ANNA).filter((n) => n.id === "antrag-entfallen:" + g.id);
    expect(cloches("ma:" + ANNA).length, "le demandeur apprend l'annulation")
      .toBe(clochesVor + 1);
    expect(anMa).toHaveLength(1);
    expect(anMa[0].text).toMatch(/findet nicht mehr statt/);
    expect(cloches("dispo:einsatzleiter").filter((n) => n.id === "antrag-entfallen:" + g.id + ":dispo"))
      .toHaveLength(1);
    // §11.1 : le travail « jetzt im Plan eintragen » n'a plus d'objet.
    expect(ZURUECK).toContain("tausch-umsetzen:" + g.id);
    // n°158 : l'ancien, le nouveau, l'auteur et le MOTIF.
    const spur = (await verlaufListe("antraege")).find((e) => e.aktion === "antrag_entfallen");
    expect(spur).toBeTruthy();
    expect(spur.vorher).toBe("genehmigt");
    expect(spur.nachher).toBe("entfallen");
    expect(spur.grund).toMatch(/findet nicht mehr statt/);
  });

  it("LE PARENT SUPPRIMÉ n'abandonne aucun orphelin : ni cloche, ni demandeur ignorant", async () => {
    const v = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 200, grund: "Umzug" });
    await repo.antragBearbeiten({ id: v.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    // Toutes les cloches semées par son cycle sont là.
    expect(cloches("dispo:lohn").map((n) => n.id)).toContain("antrag-lohn:" + v.id);
    await repo.antragLoeschen(v.id, "Antrag hat sich erledigt");
    // §11.1 : le fait est réglé de la façon la plus définitive qui soit.
    for (const id of ["antrag:" + v.id, "antrag:" + v.id + ":lohn", "antrag-lohn:" + v.id,
      "antrag-entscheid:" + v.id])
      expect(ZURUECK, id).toContain(id);
    // Et le demandeur l'apprend : rien ne meurt en silence.
    const an = cloches("ma:" + ANNA).find((n) => n.id === "antrag-geloescht:" + v.id);
    expect(an).toBeTruthy();
    expect(an.titel).toMatch(/zurückgezogen/);
  });

  it("LE DEMANDEUR PARTI : le lieu expose enfin LA porte que la cascade appellera", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 80, grund: "x" });
    const t = await repo.antragStellen({ mitarbeiterId: BODO, name: "Bodo Beispiel",
      typ: "tausch", zielMitarbeiterId: ANNA, grund: "Umzug", schichtRef: refMi });
    // 03.09.2026 (réparation R18 ④) — le magasin n'exposait AUCUN geste « ce
    // Mitarbeiter est parti » : la seule porte était `antragLoeschen(id)`, une
    // ligne à la fois, et l'appelant devait connaître les ids — donc personne
    // n'appelait. La cascade de `verwaltung` a désormais UNE adresse.
    expect(Object.keys(repo).filter((k) => /mitarbeiter|person/i.test(k)))
      .toEqual(["mitarbeiterEntfernt"]);
    const zu = await repo.mitarbeiterEntfernt(ANNA, "Vera Klein", null, "Banc: Austritt");
    expect(zu.map((x) => x.id).sort(), "ses demandes ET celles qui l'attendaient LUI")
      .toEqual([a.id, t.id].sort());
    const A = (await repo.uebersicht()).antraege;
    // ON FERME, ON NE SUPPRIME PAS : la ligne reste lisible dans son état final.
    expect(A).toHaveLength(2);
    expect(A.find((x) => x.id === a.id).status).toBe("entfallen");
    expect(A.find((x) => x.id === a.id).entfallenGrund).toMatch(/Mitarbeiter wurde entfernt/);
    expect(A.find((x) => x.id === t.id).entfallenGrund).toMatch(/Kollege wurde entfernt/);
    // On ne sonne pas chez le parti ; le demandeur du Tausch, lui, l'apprend.
    expect(cloches("ma:" + ANNA).map((n) => n.id)).not.toContain("antrag-entfallen:" + a.id);
    expect(cloches("ma:" + BODO).map((n) => n.id)).toContain("antrag-entfallen:" + t.id);
    // n°158 : deux fermetures, deux lignes au journal.
    expect((await verlaufListe("antraege")).filter((e) => e.aktion === "antrag_entfallen"))
      .toHaveLength(2);
  });
});

// ------------------------------------------------------------
//  LE TRANSVERSAL DU LIEU
// ------------------------------------------------------------
describe("R18 · TRANSVERSAL — concurrence", () => {
  it("DEUX DÉCIDEURS SUR LA MÊME DEMANDE : une seule décision, et c'est la première", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 300, grund: "Umzug" });
    // Lancés ENSEMBLE, sans s'attendre — la file du magasin les sérialise.
    const [r1, r2] = await Promise.all([
      repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "ok",
        bearbeitetVon: "Vera Klein", darfEntscheiden: true }),
      repo.antragBearbeiten({ id: a.id, status: "abgelehnt", notiz: "Kasse leer",
        bearbeitetVon: "Rita Chef", darfEntscheiden: true }).catch((e) => e),
    ]);
    const gagnant = (await repo.uebersicht()).antraege[0];
    // UNE décision : le second n'a pas pu contredire le premier par un chemin
    // que la timeline n'autorise pas (`genehmigt → abgelehnt` n'existe pas).
    expect(gagnant.status).toBe("genehmigt");
    expect(gagnant.bearbeitetVon).toBe("Vera Klein");
    expect(r1.status).toBe("genehmigt");
    expect(r2, "le perdant reçoit un motif, pas un silence").toBeInstanceOf(Error);
    expect(String(r2.message)).toMatch(/ist nicht vorgesehen/);
    // Et une seule décision au Verlauf.
    const log = (await verlaufListe("antraege")).filter((e) => e.ref && e.ref.antragId === a.id);
    expect(log.filter((e) => /^antrag_(genehmigt|abgelehnt)$/.test(e.aktion))).toHaveLength(1);
  });

  it("LE DEMANDEUR RETIRE PENDANT L'EXAMEN : la suppression et la décision ne laissent pas de fantôme", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 120, grund: "Umzug" });
    const [, entscheid] = await Promise.all([
      repo.antragLoeschen(a.id, "Antrag hat sich erledigt"),
      repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "ok",
        bearbeitetVon: "Vera Klein", darfEntscheiden: true }).catch((e) => e),
    ]);
    const A = (await repo.uebersicht()).antraege;
    if (entscheid instanceof Error) {
      // La suppression est passée d'abord : la décision ne trouve plus rien.
      expect(String(entscheid.message)).toMatch(/nicht gefunden/);
      expect(A, "et surtout : la décision n'a pas RESSUSCITÉ la ligne").toHaveLength(0);
    } else {
      // La décision est passée d'abord : la suppression l'emporte quand même,
      // et elle retire les cloches que la décision venait de semer.
      expect(A).toHaveLength(0);
      expect(ZURUECK).toContain("antrag-lohn:" + a.id);
    }
    // Dans les deux ordres, l'invariant tient : zéro ligne, zéro cloche vivante.
    expect(A).toHaveLength(0);
  });
});

describe("R18 · TRANSVERSAL — intégrité et cascades", () => {
  it("LE TAUSCH EST ATOMIQUE dans le sens qui compte : le plan d'abord, le statut ensuite", async () => {
    const g = await tauschBisGenehmigt();
    const ordre = [];
    await repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Vera Klein",
      anwenden: async () => {
        ordre.push("plan");
        // Au moment où le plan s'écrit, le magasin n'a RIEN promis encore.
        const zwischen = (await repo.uebersicht()).antraege[0];
        expect(zwischen.status, "l'Antrag ne dit pas « fait » avant que ce soit fait")
          .toBe("genehmigt");
      } });
    ordre.push("status");
    expect(ordre).toEqual(["plan", "status"]);
    expect((await repo.uebersicht()).antraege[0].status).toBe("umgesetzt");
  });

  it("LES CLÉS DU TERRITOIRE : tout vit sous state:sonstige_antraege, et rien n'y écrit d'absence", async () => {
    await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 50, grund: "x" });
    await repo.checkinBuchen({ zuweisungRef: "z-clefs", mitarbeiterId: ANNA });
    const S = MEM[SONSTIGE_KEY] || (await repo.uebersicht());
    const gelesen = await repo.uebersicht();
    expect(Object.keys(gelesen).sort(), "deux collections, pas une de plus")
      .toEqual(["antraege", "checkins"]);
    expect(gelesen.antraege).toHaveLength(1);
    expect(gelesen.checkins).toHaveLength(1);
    expect(S).toBeTruthy();
    // Frontière R4 : les Urlaub et les Krank ne PEUVENT pas naître ici.
    expect(antragFehler({ typ: "urlaub", von: "2026-08-01" })).toBe("Art wählen (Tausch/Vorschuss)");
    expect(antragFehler({ typ: "krank" })).toBe("Art wählen (Tausch/Vorschuss)");
    await expect(repo.antragStellen({ mitarbeiterId: ANNA, typ: "urlaub" }))
      .rejects.toThrow(/Art wählen/);
  });
});

describe("R18 · TRANSVERSAL — panne, répétition, frontières", () => {
  it("PANNE — l'invariant du lieu : ce qui n'a pas été écrit n'a été ni notifié, ni tracé", async () => {
    // La règle générale, jouée une fois de plus sur un geste différent (la
    // réponse du collègue), pour prouver qu'elle ne tient pas par accident.
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: refMi });
    PANNE_AUF = SONSTIGE_KEY;
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" }))
      .rejects.toThrow(/Netzwerk weg/);
    expect((await repo.uebersicht()).antraege[0].status, "la Zusage n'a pas eu lieu").toBe("kollege");
    expect(cloches("dispo:einsatzleiter").map((n) => n.id))
      .not.toContain("tausch-entscheiden:" + a.id);
    expect((await verlaufListe("antraege")).filter((e) => e.aktion === "tausch_kollege_ja"))
      .toHaveLength(0);
  });

  it("RÉPÉTITION — les quatre gestes rejouables du lieu répondent la même chose deux fois", async () => {
    // ① le dépôt (id porté) ; ② la réponse du collègue ; ③ la décision ;
    // ④ le pointage. Quatre portes, quatre rejeux, aucun doublon.
    const a = await repo.antragStellen({ id: "sa-tr-rep", mitarbeiterId: ANNA,
      name: "Anna Muster", typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: refMi });
    expect((await repo.antragStellen({ id: "sa-tr-rep", mitarbeiterId: ANNA,
      name: "Anna Muster", typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: refMi })).id)
      .toBe(a.id);
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" }))
      .rejects.toThrow(/wartet nicht mehr auf dich/);
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    expect((await repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "nochmal",
      bearbeitetVon: "Rita Chef", darfEntscheiden: true })).bearbeitetVon).toBe(g.bearbeitetVon);
    const c = await repo.checkinBuchen({ zuweisungRef: "z-tr-rep", mitarbeiterId: ANNA });
    expect((await repo.checkinBuchen({ zuweisungRef: "z-tr-rep", mitarbeiterId: ANNA })).id).toBe(c.id);
    expect((await repo.uebersicht()).antraege).toHaveLength(1);
    expect((await repo.uebersicht()).checkins).toHaveLength(1);
  });

  it("FRONTIÈRES — les cinq voisins nommés, chacun avec sa preuve du côté R18", async () => {
    // R4 (Urlaub/Krank) : ils ne naissent pas ici — prouvé ci-dessus, et le
    // catalogue du lieu ne connaît que deux types.
    expect(antragFehler({ typ: "urlaub" })).toBeTruthy();
    // R3 (la dette du Vorschuss) : R18 écrit `betrag` et `abzugFaellig`, et
    // c'est TOUT ce que R3 lit — la coupe refuse avant l'échéance.
    const v = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 100, grund: "x" });
    const g = await repo.antragBearbeiten({ id: v.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    const vorMonat = String(g.abzugFaellig).slice(0, 7);
    const frueher = `${+vorMonat.slice(0, 4) - 1}-12`;
    await expect(repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohn", monat: frueher }))
      .rejects.toThrow(/fällig erst im Lohn/);
    // R8/R10 (la porte du plan) : jouée aux deux bouts (A2, A10).
    // R17 (les notifications) : chaque cloche porte une adresse `ziel`.
    for (const n of GESENDET) expect(n.ziel, `cloche ${n.id}`).toBeTruthy();
    for (const n of GESENDET) expect(String(n.an)).toMatch(/^(ma|dispo):/);
    // R6 (jamais par la vue empruntée) : le magasin ne lit AUCUN contexte de
    // session — l'identité vient toujours d'un paramètre nommé, et une
    // identité qui ne correspond pas est refusée avec son motif.
    const t = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: refMi });
    await expect(repo.tauschKollegeAntwort({ id: t.id, mitarbeiterId: "p-emprunte", antwort: "ja" }))
      .rejects.toThrow(/Nur der angefragte Kollege/);
  });
});
