// ============================================================
//  n°205 — ON LUI POSAIT UNE QUESTION QUI N'AVAIT NULLE PART OÙ ALLER.
//
//  JOUÉ PAR LE CHEMIN RÉEL en production le 17.08.2026 (P2), dans la vue de
//  `T4-MA-STORNO` : sa cloche portait « Stellungnahme erbeten — bitte kurz
//  schildern, was passiert ist », j'ai cliqué SON PROPRE bouton `Öffnen`, et
//  j'ai atterri sur l'onglet `Anträge` : huit types de demandes, « Noch keine
//  Anträge », et le mot « Stellungnahme » absent de l'écran d'arrivée.
//
//  FAMILLE (iii) — LE DÉCLENCHEUR MANQUANT, côté ARRIVÉE. La demande partait
//  bien ; sa destination n'avait jamais été construite. `ziel: {tab:"antr"}`
//  désigne un ONGLET, pas un formulaire.
//
//  ET LE ROUTEUR NE POUVAIT PAS FAIRE MIEUX, MÊME BIEN VISÉ : il ne savait
//  lire que `ziel.bereich` (un PANNEAU : kraftstoff, ln, tausch, vorschuss,
//  checkin). Or la moitié des demandes du Mitarbeiter — Urlaub, Krankmeldung,
//  Gespräch, Vorschuss — sont des MODALS. Un `ziel` visant un modal tombait
//  dans le vide, silencieusement.
//
//  CE QUE LE WORTLAUT INTERDIT, et qui a décidé la forme du correctif
//  (n°32) : « L'écran Stellungnahme reste côté Dispo. » Pas d'écran de
//  notation côté salarié — ce serait aussi charger le magasin des notes dans
//  SON navigateur (§3.4). Sa réponse passe donc par le canal qu'il possède
//  DÉJÀ : le formulaire « Gespräch », qui remonte à la Disposition.
//
//  CE QUI N'EST PAS CORRIGÉ, ET C'EST ÉCRIT : le DÉLAI. Le Wortlaut n'en
//  prescrit aucun, et dans cette app un délai finit par nourrir une quote,
//  donc une note. En poser un de ma propre initiative créerait une sanction
//  que personne n'a décidée — exactement ce que le n°203 vient d'interdire.
//  RÉSERVE écrite, pas PASS.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const meldungen = new Map();
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); return m; },
    async zurueckziehen(id) { meldungen.delete(id); return { id }; },
  },
}));
const MEM = new Map();
vi.mock("../../../lib/storage.js", () => ({
  DEMO: false,
  sGet: async (k, d) => (MEM.has(k) ? MEM.get(k) : d),
  sSet: async (k, v) => { MEM.set(k, v); return v; },
  seriellesRepository: (_key, roh) => roh,
  // 31.10.2026 (FEHLER 130) : lib/verlauf.js meldet beim Import die eventlog-Tür am KERN an
  // (U1 c52, zeilenTuerSetzen). Ohne sie im Mock fällt die Datei beim Import (« no tests »).
  zeilenTuerSetzen: () => {},
}));

const { notationRepository } = await import("../repository.js");

const BITTE = (st, ma) => "stellungnahme:" + st + ":" + ma;
const affaire = async (verursacher = ["m1"]) =>
  notationRepository.stellungnahmeSpeichern({
    baustelle: "Baustelle Nord", betreff: "Vorfall", verursacher, erstelltVon: "gf" });

beforeEach(() => { MEM.clear(); meldungen.clear(); });

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la demande nomme une destination, pas un onglet.
// ---------------------------------------------------------------
describe("n205 · UNIT — la demande porte une destination", () => {
  it("la demande vise un FORMULAIRE, pas seulement un onglet", async () => {
    const s = await affaire();
    const n = meldungen.get(BITTE(s.id, "m1"));
    expect(n, "la demande doit exister").toBeTruthy();
    expect(n.ziel.tab, "l'onglet reste le point d'entrée").toBe("antr");
    expect(n.ziel.modal || n.ziel.bereich,
      "sans destination, « Öffnen » retombe sur une liste de boutons").toBeTruthy();
  });

  it("elle dit ce qu'il doit faire, et où son texte arrive", async () => {
    const s = await affaire();
    const n = meldungen.get(BITTE(s.id, "m1"));
    expect(n.text).toMatch(/schildere?/i);
    expect(n.text, "une question sans destinataire nommé reste une impasse")
      .toMatch(/Disposition/);
  });

  it("elle porte toujours de quoi reconnaître l'affaire", async () => {
    const s = await affaire();
    const n = meldungen.get(BITTE(s.id, "m1"));
    expect(n.text).toContain("Vorfall");
    expect(n.text).toContain("Baustelle Nord");
  });

  // §3.4 / Wortlaut n°32 : il apprend l'affaire, JAMAIS le chiffre.
  it("elle ne laisse fuir aucune note", async () => {
    const s = await affaire();
    const n = meldungen.get(BITTE(s.id, "m1"));
    expect(JSON.stringify(n)).not.toMatch(/\bnote\b|zuverlaessig|bewertung|objektiv/i);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la destination nommée EXISTE en aval.
//  C'est très exactement ce qui manquait : personne ne vérifiait que le
//  `ziel` émis ici correspondait à quelque chose que l'app sait ouvrir.
//    module   -> consommateur : le routeur sait lire ce que j'émets
//    appelant -> module       : le modal demandé existe vraiment
//  L'aval est le monolithe `App.jsx` : trop gros pour s'importer, on le lit
//  donc en SOURCE — commentaires retirés, et par STRUCTURE (des regex sur
//  des identifiants), jamais par distance de caractères.
// ---------------------------------------------------------------
describe("n205 · KETTE — la destination existe vraiment en aval", () => {
  const nu = (() => {
    const src = readFileSync("src/legacy/App.jsx", "utf8");
    // commentaires retirés : un banc qui casse quand on documente apprend
    // à ne plus documenter.
    return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  })();

  it("le routeur de notifications sait lire un `ziel.modal`", () => {
    expect(nu, "sans cela, « Öffnen » tombe dans le vide sans erreur")
      .toMatch(/z\s*\.\s*modal/);
  });

  it("l'écran des demandes OUVRE le modal qu'on lui signale", () => {
    expect(nu).toMatch(/oeffne\s*\.\s*modal/);
    expect(nu).toMatch(/setModal\s*\(\s*oeffne\s*\.\s*modal\s*\)/);
  });

  it("le modal que la demande réclame existe dans l'app du Mitarbeiter", async () => {
    const s = await affaire();
    const ziel = meldungen.get(BITTE(s.id, "m1")).ziel;
    const nom = ziel.modal;
    expect(nom, "ce test ne vaut que pour une destination de type modal").toBeTruthy();
    // il doit être ouvrable quelque part dans l'app — sinon on route vers un
    // nom que personne ne connaît, ce qui est le défaut sous un autre visage.
    expect(nu, `aucun setModal("${nom}") dans l'app`)
      .toMatch(new RegExp('setModal\\(\\s*"' + nom + '"\\s*\\)'));
  });

  it("l'ancien routage par `bereich` continue de fonctionner", () => {
    expect(nu, "corriger une route ne doit pas en casser une autre")
      .toMatch(/z\s*\.\s*bereich/);
    expect(nu).toMatch(/setBereich\s*\(\s*oeffne\s*\.\s*bereich\s*\)/);
  });

  // Le retrait du n°204 doit continuer de valoir : la demande revient
  // ENTIÈRE — destination comprise — quand une décision est reprise.
  it("après un retrait de décision, la demande revient AVEC sa destination", async () => {
    const s = await affaire();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Warnweste", entschiedenVon: "gf" });
    expect(meldungen.has(BITTE(s.id, "m1"))).toBe(false);
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "offen", entschiedenVon: "gf" });
    const n = meldungen.get(BITTE(s.id, "m1"));
    expect(n, "le n°204 rend la demande").toBeTruthy();
    expect(n.ziel.modal, "et elle ne doit pas revenir amputée de son adresse").toBeTruthy();
  });
});
