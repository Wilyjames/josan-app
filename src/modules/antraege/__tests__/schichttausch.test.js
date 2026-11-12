// ============================================================
//  11.08 · LE SCHICHTTAUSCH — « ET LE SCHICHTAUSTAUSCH, AS-TU TESTÉ ? »
//
//  le propriétaire, en trois questions : « comment l'application gère cela ? lorsque
//  c'est accepté, est-ce que ça se change automatiquement dans le tableau ?
//  ou ça émet le Vorschlag et l'Einsatzleiter bestätigt ? »
//
//  La réponse mesurée dans le code était : **ni l'un ni l'autre.** Approuver
//  un Tausch changeait un statut, prévenait le demandeur, et s'arrêtait là.
//  Trois trous, dans la même fonction :
//
//    ① aucune Schicht n'était nommée — `schichtRef` existait dans le modèle
//       et la validation l'acceptait, mais le formulaire ne le remplissait
//       jamais. Impossible de savoir quelle case toucher.
//    ② le collègue visé n'apprenait RIEN — `zielMitarbeiterId` était stocké
//       et affiché à la Disposition, jamais notifié à l'intéressé. On
//       échangeait sa Schicht sans le lui dire.
//    ③ l'accord ne menait nulle part — pas d'écriture, pas de Vorschlag, pas
//       même une cloche. Dix lignes plus bas, dans la MÊME fonction, le
//       Vorschuss accordé sonnait chez le Lohn avec son lien.
//
//  Et S-016 (« les deux confirmations ») portait `—` au journal : jamais joué.
//
//  Décisions de le propriétaire, 11.08 : le collègue accepte D'ABORD ; l'accord
//  produit un VORSCHLAG que l'Einsatzleitung confirme ; le Mitarbeiter
//  désigne SA Schicht.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";

// Ce qui compte ici, c'est ce que le dépôt ÉMET — pas où le magasin des
// notifications le range. `melde()` est volontairement « best-effort, jamais
// bloquant » (il avale ses erreurs) : lire le magasin ne prouverait donc rien
// sur l'intention. On observe l'envoi lui-même.
const GESENDET = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
import { antragTimeline, tauschKollegeFehler, tauschUmsetzbarFehler,
  antragUebergangFehler } from "../timeline.js";

const KEY = "state:sonstige_antraege";
const REF = { weekTag: "10.08-16.08.26", block: 0, tag: 2, pi: 1,
  datum: "2026-08-12", baustelle: "FINALTEST-BAU-001", label: "Mi 12.08 · BAU-001" };

const stellen = (over = {}) => repo.antragStellen({
  mitarbeiterId: "m1", name: "Anna Muster", typ: "tausch",
  zielMitarbeiterId: "m2", schichtRef: REF, grund: "Arzttermin", ...over });

beforeEach(() => { setDemo(true); GESENDET.length = 0; for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("① le collègue doit accepter d'abord", () => {
  it("un Tausch qui nomme un collègue attend CHEZ LUI, pas à la Disposition", async () => {
    const a = await stellen();
    expect(a.status).toBe("kollege");
  });

  // 06.09.2026 · DÉCISION 37 (S29) — « Le dépôt exige Grund ET Schicht ; les
  // deux <select> refusent le vide. » Le « — egal — » ne part plus en
  // décision : il ne part plus du tout. Ce que ce test mesure désormais, c'est
  // que le refus tombe À LA PORTE et n'écrit rien.
  it("un « — egal — » ne se dépose plus : sans collègue nommé, rien n'entre", async () => {
    await expect(stellen({ zielMitarbeiterId: null }))
      .rejects.toThrow(/Ohne benannten Kollegen/);
    const S = MEM[KEY] || { antraege: [] };
    expect(S.antraege || []).toHaveLength(0);
  });

  it("le collègue nommé reçoit sa demande — le trou n°② , reproduit", async () => {
    await stellen();
    const n = GESENDET;
    const an = n.filter((x) => x.an === "ma:m2");
    expect(an.length, "personne ne prévenait le collègue").toBe(1);
    expect(an[0].titel).toContain("Zusage");
    expect(an[0].text).toContain("Anna Muster");
  });

  it("l'Einsatzleitung ne peut PAS accorder tant qu'il n'a pas répondu", async () => {
    const a = await stellen();
    await expect(repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "EL", darfEntscheiden: true }))
      .rejects.toThrow(/noch nicht zugestimmt/);
  });

  it("seul le collègue NOMMÉ peut répondre", async () => {
    const a = await stellen();
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "m9", antwort: "ja" }))
      .rejects.toThrow(/Nur der angefragte Kollege/);
  });

  it("un refus exige son motif — décision du 09.08", async () => {
    const a = await stellen();
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "m2", antwort: "nein" }))
      .rejects.toThrow(/braucht einen Grund/);
  });

  it("son accord rend la main à l'Einsatzleitung, et la fait sonner", async () => {
    const a = await stellen();
    const b = await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "m2", antwort: "ja" });
    expect(b.status).toBe("beantragt");
    expect(b.kollegeAntwort).toBe("ja");
    const el = GESENDET.filter((x) => x.an === "dispo:einsatzleiter");
    expect(el.some((x) => /beide sind einverstanden/.test(x.titel))).toBe(true);
  });

  it("son refus ferme l'Antrag, motif compris", async () => {
    const a = await stellen();
    const b = await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "m2",
      antwort: "nein", grund: "Ich bin an dem Tag selbst eingeplant" });
    expect(b.status).toBe("abgelehnt");
    expect(b.kollegeGrund).toContain("eingeplant");
  });

  it("et un refus du collègue ne se contourne pas par la porte de derrière", async () => {
    const a = await stellen();
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "m2", antwort: "nein", grund: "nein danke" });
    const S = MEM[KEY];
    const nach = S.antraege.find((x) => x.id === a.id);
    expect(tauschKollegeFehler(nach, "genehmigt")).toMatch(/abgelehnt/);
  });
});

describe("② l'accord produit un VORSCHLAG — il ne touche pas le plan", () => {
  const bisGenehmigt = async () => {
    const a = await stellen();
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "m2", antwort: "ja" });
    return repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "EL", darfEntscheiden: true });
  };

  it("l'Einsatzleitung est appelée à l'inscrire — le trou n°③, comblé", async () => {
    const g = await bisGenehmigt();
    expect(g.status).toBe("genehmigt");
    const el = GESENDET
      .filter((x) => x.an === "dispo:einsatzleiter" && /im Plan eintragen/.test(x.titel));
    expect(el.length, "l'accord ne sonnait nulle part").toBe(1);
    // …et la cloche ouvre LA case, pas l'écran des Anträge.
    expect(el[0].ziel).toEqual({ view: "plan", weekTag: REF.weekTag, bi: REF.block, tag: REF.tag });
  });

  it("le statut reste « genehmigt » : rien n'est écrit dans le dos de personne", async () => {
    const g = await bisGenehmigt();
    expect(g.status).not.toBe("umgesetzt");
    expect(g.umgesetztAm).toBeUndefined();
  });

  it("la confirmation écrit le plan, PUIS marque l'Antrag", async () => {
    const g = await bisGenehmigt();
    const geschrieben = [];
    const u = await repo.tauschUmsetzen({ id: g.id, umgesetztVon: "EL",
      anwenden: async (a) => { geschrieben.push(a.schichtRef); } });
    expect(geschrieben, "le plan doit être écrit").toHaveLength(1);
    expect(geschrieben[0].weekTag).toBe(REF.weekTag);
    expect(u.status).toBe("umgesetzt");
    expect(u.umgesetztVon).toBe("EL");
  });

  it("si l'écriture du plan échoue, l'Antrag NE se marque pas fait", async () => {
    const g = await bisGenehmigt();
    await expect(repo.tauschUmsetzen({ id: g.id, umgesetztVon: "EL",
      anwenden: async () => { throw new Error("Woche gesperrt"); } }))
      .rejects.toThrow(/Woche gesperrt/);
    const nach = MEM[KEY].antraege.find((x) => x.id === g.id);
    expect(nach.status, "un Antrag « fait » sur un plan inchangé serait un mensonge")
      .toBe("genehmigt");
  });

  it("les DEUX concernés apprennent que leur semaine a changé", async () => {
    const g = await bisGenehmigt();
    await repo.tauschUmsetzen({ id: g.id, umgesetztVon: "EL", anwenden: async () => {} });
    const n = GESENDET;
    for (const ma of ["ma:m1", "ma:m2"])
      expect(n.some((x) => x.an === ma && /eingetragen/.test(x.titel)), ma).toBe(true);
  });

  it("on n'inscrit pas un Tausch qui n'a pas été accordé", async () => {
    const a = await stellen();
    await expect(repo.tauschUmsetzen({ id: a.id, umgesetztVon: "EL" }))
      .rejects.toThrow(/erst genehmigen/);
  });
});

describe("③ sans Schicht nommée, l'échange n'est pas inscriptible", () => {
  it("le défaut n°① est nommé au lieu de laisser un bouton mort", () => {
    const fehler = tauschUmsetzbarFehler({ typ: "tausch", status: "genehmigt",
      zielMitarbeiterId: "m2", schichtRef: null });
    expect(fehler).toMatch(/Ohne benannte Schicht/);
  });

  it("ni sans collègue nommé", () => {
    expect(tauschUmsetzbarFehler({ typ: "tausch", status: "genehmigt", schichtRef: REF }))
      .toMatch(/Ohne benannten Kollegen/);
  });
});

describe("④ la timeline dit la vérité à chacun", () => {
  it("un Tausch finit « Im Plan getauscht », pas « Umgesetzt » (la coupe du Vorschuss)", () => {
    const t = antragTimeline({ typ: "tausch", status: "genehmigt", zielMitarbeiterId: "m2" });
    const worte = t.map((x) => x.schritt);
    expect(worte).toContain("umgesetzt");
    expect(worte, "abgezogen appartient au Vorschuss").not.toContain("abgezogen");
  });

  it("l'étape du collègue n'apparaît que si un collègue est nommé", () => {
    const mit = antragTimeline({ typ: "tausch", status: "kollege", zielMitarbeiterId: "m2" });
    expect(mit.map((x) => x.schritt)).toContain("kollege");
    const ohne = antragTimeline({ typ: "tausch", status: "beantragt" });
    expect(ohne.map((x) => x.schritt), "personne à attendre").not.toContain("kollege");
  });

  it("le Vorschuss garde sa timeline d'avant — aucune régression", () => {
    const v = antragTimeline({ typ: "vorschuss", status: "genehmigt" });
    const w = v.map((x) => x.schritt);
    expect(w).toContain("abgezogen");
    expect(w).not.toContain("umgesetzt");
    expect(w).not.toContain("kollege");
  });

  it("les nouveaux pas sont déclarés dans LA machine, pas dans une seconde", () => {
    expect(antragUebergangFehler("kollege", "genehmigt", { darfEntscheiden: true })).toBeNull();
    expect(antragUebergangFehler("genehmigt", "umgesetzt")).toBeNull();
    expect(antragUebergangFehler("umgesetzt", "genehmigt", { darfEntscheiden: true }))
      .toMatch(/nicht vorgesehen/);
  });
});
