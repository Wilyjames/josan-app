// ============================================================
//  n°204 — LE RETOUR NE REPRENAIT RIEN DE CE QU'IL AVAIT DIT.
//
//  MESURÉ EN PRODUCTION le 17.08.2026, AUX DEUX BOUTS ET AU MÊME INSTANT :
//    · boîte de `T4-MA-STORNO` (MITARBEITER-ANSICHT) :
//        « 2× Stellungnahme abgeschlossen », et AUCUNE demande d'explication
//    · écran Disposition, mêmes deux dossiers :
//        « STELLUNGNAHMEN (2 offen) · ⚖ 2 SCHULDFRAGE(N) ZU ENTSCHEIDEN »
//  Les deux décisions avaient été RETIRÉES. Les deux écrans se
//  contredisaient sur les deux mêmes objets.
//
//  LE TORT EST DOUBLE, et c'est ce qui le rend grave :
//    1. il gardait « l'affaire est close » — c'est faux ;
//    2. il n'était PLUS interrogé — alors que la question venait de se
//       rouvrir sur son dos.
//  Un dossier rouvert sans que l'intéressé le sache est exactement ce que
//  la décision du 08.08 voulait empêcher : on ne juge pas quelqu'un sans
//  lui avoir demandé sa version.
//
//  FAMILLE (iii) — LE DÉCLENCHEUR MANQUANT, et il manquait TROIS FOIS.
//  L'app écrit la règle elle-même : « une notification qui reste après coup
//  fait douter de toutes les autres ». Elle ne l'appliquait qu'aux chemins
//  ALLER. Les trois chemins de RETOUR étaient muets :
//    · retirer une décision  (`schuldEntscheiden`, entscheidung "offen") ;
//    · retirer quelqu'un de la liste des Verursacher ;
//    · supprimer l'affaire.
//
//  CE QUI PROTÈGE DÉSORMAIS : les deux identifiants de cloche sont dérivés
//  au MÊME endroit (`MELDUNG_BITTE` / `MELDUNG_ISSUE`). Une divergence
//  aller/retour ne peut plus naître d'une chaîne recopiée à la main — c'est
//  précisément ainsi que celle-ci était née.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// On ne simule QUE l'E/S : le magasin et le transport des messages.
// La logique du voisin (notation, notifications) reste la vraie.
const meldungen = new Map();
const journal = [];
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); journal.push(["sende", m.id]); return m; },
    async zurueckziehen(id) { meldungen.delete(id); journal.push(["zurueck", id]); return { id }; },
  },
}));
const MEM = new Map();
vi.mock("../../../lib/storage.js", () => ({
  DEMO: false,
  sGet: async (k, d) => (MEM.has(k) ? MEM.get(k) : d),
  sSet: async (k, v) => { MEM.set(k, v); return v; },
  // La file d'écriture : elle rend le dépôt tel quel. Sans elle le module
  // ne s'importe même pas — et un fichier qui tombe à l'import ne fait
  // échouer aucun test, il n'en déclare aucun.
  seriellesRepository: (_key, roh) => roh,
  // 31.10.2026 (FEHLER 130) : lib/verlauf.js meldet beim Import die eventlog-Tür am KERN an
  // (U1 c52, zeilenTuerSetzen). Ohne sie im Mock fällt die Datei beim Import (« no tests »).
  zeilenTuerSetzen: () => {},
}));

const { notationRepository } = await import("../repository.js");
const { schuldStand, zuverlaessigkeitWert } = await import("../logic.js");

const BITTE = (st, ma) => "stellungnahme:" + st + ":" + ma;
const ISSUE = (st, ma) => "stellungnahme-entschieden:" + st + ":" + ma;
const affaire = async (verursacher = ["m1"]) =>
  notationRepository.stellungnahmeSpeichern({
    baustelle: "Baustelle Nord", betreff: "Vorfall", verursacher, erstelltVon: "gf" });
const condamner = (id, ma) => notationRepository.schuldEntscheiden({
  id, mitarbeiterId: ma, entscheidung: "verschuldet",
  begruendung: "Warnweste lag im Fahrzeug", entschiedenVon: "gf" });
const reprendre = (id, ma) => notationRepository.schuldEntscheiden({
  id, mitarbeiterId: ma, entscheidung: "offen", entschiedenVon: "gf" });

beforeEach(() => { MEM.clear(); meldungen.clear(); journal.length = 0; });

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : ce que chaque acte laisse dans la boîte.
// ---------------------------------------------------------------
describe("n204 · UNIT — l'aller pose, le retour reprend", () => {
  it("créer l'affaire demande sa version à chaque personne nommée", async () => {
    const s = await affaire(["m1", "m2"]);
    expect(meldungen.has(BITTE(s.id, "m1"))).toBe(true);
    expect(meldungen.has(BITTE(s.id, "m2"))).toBe(true);
    expect(meldungen.has(ISSUE(s.id, "m1"))).toBe(false);
  });

  it("trancher ferme la demande et annonce l'issue", async () => {
    const s = await affaire();
    await condamner(s.id, "m1");
    expect(meldungen.has(BITTE(s.id, "m1")), "la demande est close").toBe(false);
    expect(meldungen.has(ISSUE(s.id, "m1")), "l'issue est annoncée").toBe(true);
  });

  // LE CŒUR DU DÉFAUT.
  it("RETIRER la décision reprend l'issue ET repose la question", async () => {
    const s = await affaire();
    await condamner(s.id, "m1");
    await reprendre(s.id, "m1");
    expect(meldungen.has(ISSUE(s.id, "m1")), "« abgeschlossen » ne doit plus rien affirmer").toBe(false);
    expect(meldungen.has(BITTE(s.id, "m1")), "la question est rouverte : on la lui repose").toBe(true);
  });

  it("acquitter puis reprendre laisse la boîte dans le même état qu'au départ", async () => {
    const s = await affaire();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "kein_verschulden", entschiedenVon: "gf" });
    await reprendre(s.id, "m1");
    expect(meldungen.has(ISSUE(s.id, "m1"))).toBe(false);
    expect(meldungen.has(BITTE(s.id, "m1"))).toBe(true);
  });

  it("retirer quelqu'un de la liste lui retire TOUT — demande comme issue", async () => {
    const s = await affaire(["m1", "m2"]);
    await condamner(s.id, "m2");
    await notationRepository.stellungnahmeSpeichern({ ...s, verursacher: ["m1"] });
    expect(meldungen.has(BITTE(s.id, "m2"))).toBe(false);
    expect(meldungen.has(ISSUE(s.id, "m2"))).toBe(false);
    expect(meldungen.has(BITTE(s.id, "m1")), "celui qui reste garde la sienne").toBe(true);
  });

  // La lacune SYMÉTRIQUE, trouvée en écrivant le balayage : être ajouté à
  // une affaire déjà ouverte, c'est être nommé sans être interrogé.
  it("ajouter quelqu'un à une affaire ouverte lui demande sa version", async () => {
    const s = await affaire(["m1"]);
    await notationRepository.stellungnahmeSpeichern({ ...s, verursacher: ["m1", "m2"] });
    expect(meldungen.has(BITTE(s.id, "m2"))).toBe(true);
    expect(meldungen.has(BITTE(s.id, "m1")), "et celui qui y était n'est pas re-sollicité en double").toBe(true);
  });

  it("supprimer l'affaire ne laisse pas « explique-toi » sur un dossier disparu", async () => {
    const s = await affaire(["m1", "m2"]);
    await notationRepository.stellungnahmeLoeschen(s.id, "Vorfall ist geklaert");
    expect(meldungen.has(BITTE(s.id, "m1"))).toBe(false);
    expect(meldungen.has(BITTE(s.id, "m2"))).toBe(false);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la boîte du salarié et la note de la Disposition
//  décrivent le MÊME fait, au même instant.
//    appelant  -> module   : le geste de la Dispo change l'état stocké
//    module    -> lecteurs : `schuldStand` et la boîte disent la même chose
// ---------------------------------------------------------------
describe("n204 · KETTE — les deux écrans ne peuvent plus se contredire", () => {
  // L'invariant, énoncé une fois : ce que la boîte affirme et ce que la
  // Disposition voit sont le même fait, lu de deux côtés.
  const coherent = (s, ma, evs) => {
    const stand = schuldStand(s, ma, evs);
    const issue = meldungen.has(ISSUE(s.id, ma));
    const bitte = meldungen.has(BITTE(s.id, ma));
    return { stand, issue, bitte, ok: (stand.status === "offen") ? (!issue && bitte) : (issue && !bitte) };
  };

  it("condamner, puis reprendre : les deux bouts restent d'accord à chaque pas", async () => {
    const s0 = await affaire();
    let { stellungnahmen, bewertungEreignisse } = await notationRepository.uebersicht();
    let c = coherent(stellungnahmen[0], "m1", bewertungEreignisse);
    expect(c.ok, "à la création : question ouverte, demande posée, aucune issue").toBe(true);

    await condamner(s0.id, "m1");
    ({ stellungnahmen, bewertungEreignisse } = await notationRepository.uebersicht());
    c = coherent(stellungnahmen[0], "m1", bewertungEreignisse);
    expect(c.ok, "après décision : issue annoncée, demande close").toBe(true);
    expect(c.stand.status).toBe("verschuldet");
    expect(zuverlaessigkeitWert(bewertungEreignisse)).toBe(95);

    await reprendre(s0.id, "m1");
    ({ stellungnahmen, bewertungEreignisse } = await notationRepository.uebersicht());
    c = coherent(stellungnahmen[0], "m1", bewertungEreignisse);
    expect(c.ok, "APRÈS RETRAIT : plus d'issue, la question est reposée").toBe(true);
    expect(c.stand.status).toBe("offen");
    expect(c.stand.bestraft, "et la note est rendue").toBe(false);
    expect(zuverlaessigkeitWert(bewertungEreignisse)).toBe(100);
  });

  it("deux personnes, une seule tranchée : la boîte de l'autre ne bouge pas", async () => {
    const s = await affaire(["m1", "m2"]);
    await condamner(s.id, "m1");
    const { stellungnahmen, bewertungEreignisse } = await notationRepository.uebersicht();
    expect(coherent(stellungnahmen[0], "m1", bewertungEreignisse).ok).toBe(true);
    expect(coherent(stellungnahmen[0], "m2", bewertungEreignisse).ok,
      "le témoin garde sa demande et n'a aucune issue").toBe(true);
    // `notationFuerMa` rend `null` pour qui n'a AUCUN événement (règle du
    // n°201 : une note vide se dit, elle ne s'invente pas) — donc c'est la
    // somme qu'on interroge ici, pas une note fabriquée.
    expect(zuverlaessigkeitWert(bewertungEreignisse.filter((e) => e.mitarbeiterId === "m2")))
      .toBe(100);
  });

  // Le vrai garde-fou du n°204 : l'aller et le retour visent le MÊME id.
  // Une chaîne recopiée à la main est exactement ce qui a produit le défaut.
  it("aller et retour portent sur le même identifiant, jamais sur deux", async () => {
    const s = await affaire();
    await condamner(s.id, "m1");
    await reprendre(s.id, "m1");
    const poses = journal.filter(([k]) => k === "sende").map(([, id]) => id);
    const repris = journal.filter(([k]) => k === "zurueck").map(([, id]) => id);
    expect(repris).toContain(ISSUE(s.id, "m1"));
    expect(poses).toContain(ISSUE(s.id, "m1"));
    // aucun message posé ne reste orphelin dans la boîte à la fin
    for (const id of new Set(poses))
      if (!meldungen.has(id))
        expect(repris, `${id} a été posé puis oublié`).toContain(id);
  });
});
