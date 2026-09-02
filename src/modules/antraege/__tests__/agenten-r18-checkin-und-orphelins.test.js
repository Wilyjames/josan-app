// ============================================================
//  R18 · ANTRÄGE ET ÉCHANGES — LE POINTAGE, LA TRACE, LES ORPHELINS.
//  MESURE DU 02.09.2026.
//
//  CE QUI A FAIT NAÎTRE CES TESTS : trois rubriques du dossier R18 que la
//  batterie du module ne joue nulle part —
//    A6  « la répétition : la double soumission (UNE demande) » ;
//    A13 « la trace : qui a demandé, qui a décidé » ;
//    A10 « orphelins et cascades : la Schicht annulée PENDANT l'examen du
//         Tausch ; le demandeur parti » ;
//    A4  « rien ne meurt en silence (la famille du n°220) ».
//
//  Le check-in vit dans ce module (repository.js, `checkinBuchen`) et le
//  code dit lui-même ce qu'il pèse : « un check-in écrit une PRÉSENCE, et
//  la présence est die Grundlage der LN-Prüfung (n°95) : elle entre dans
//  la chaîne qui finit en euros » (repository.js l.~435). C'est donc un
//  geste d'argent, mesuré comme tel.
//
//  CE QUI EST MESURÉ ICI : le magasin réel, joué deux fois, puis le
//  Verlauf central et les cloches — jamais l'écran. Chaque `it.fails`
//  PASSE aujourd'hui parce que son assertion échoue ; il rougira le jour
//  où la règle sera tenue, et ce jour-là il se retourne en `it(...)`.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { schonEingecheckt } from "../logic.js";

const GESENDET = [];
const ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const { notationRepository } = await import("../../notation/repository.js");

const QUELLE = readFileSync(fileURLToPath(new URL("../repository.js", import.meta.url)), "utf8");
/** Le corps d'une méthode du magasin, de sa signature à la suivante. */
const bloc = (von, bis) => QUELLE.slice(QUELLE.indexOf(von), QUELLE.indexOf(bis));

beforeEach(() => {
  setDemo(true); GESENDET.length = 0; ZURUECK.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
});

// ------------------------------------------------------------
//  A6 — LE POINTAGE JOUÉ DEUX FOIS.
//
//  `schonEingecheckt(checkins, ref)` existe dans logic.js (l.237) et
//  répond exactement à la question « a-t-on déjà pointé pour cette
//  Zuweisung ? ». `checkinBuchen` (repository.js l.433-457) ne l'appelle
//  jamais : il relit le magasin, construit un `neu` avec un `uid()` frais
//  et l'ajoute. Un double clic sur « 📍 Ich bin vor Ort », ou un rejeu de
//  la file hors-ligne, écrit DEUX présences pour la même Schicht.
//
//  La chaîne aval double avec elles : `notationRepository
//  .puenktlichkeitBuchen` est appelé une fois par présence, donc la note
//  objective du Mitarbeiter reçoit deux fois le même delta pour un seul
//  pointage. C'est la leçon de S050, écrite six lignes plus haut dans le
//  même fichier pour un autre geste : « le bouton peut se cacher, le
//  magasin doit refuser ».
// ------------------------------------------------------------
describe("R18 · A6 — deux fois le même pointage", () => {
  const start = () => new Date(Date.now() + 5 * 60000).toISOString();

  it.fails("deux pointages sur la MÊME Zuweisung n'en laissent qu'un au magasin", async () => {
    await repo.checkinBuchen({ zuweisungRef: "z-doppelt", mitarbeiterId: "m1", startIso: start() });
    await repo.checkinBuchen({ zuweisungRef: "z-doppelt", mitarbeiterId: "m1", startIso: start() });
    const { checkins } = await repo.uebersicht();
    expect(checkins.filter((c) => c.zuweisungRef === "z-doppelt")).toHaveLength(1);
  });

  it.fails("…et la note ne reçoit pas deux fois le delta d'un seul pointage", async () => {
    await repo.checkinBuchen({ zuweisungRef: "z-doppelt", mitarbeiterId: "m1", startIso: start() });
    await repo.checkinBuchen({ zuweisungRef: "z-doppelt", mitarbeiterId: "m1", startIso: start() });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse.filter((e) =>
      e.mitarbeiterId === "m1" && e.quelle === "puenktlichkeit")).toHaveLength(1);
  });

  it.fails("la garde qui existe déjà est celle que le magasin consulte", () => {
    // `schonEingecheckt` est la seule autorité du module sur la question.
    // Si elle n'est pas nommée dans `checkinBuchen`, la règle vit ailleurs
    // que là où l'écriture se fait.
    expect(bloc("async checkinBuchen", "const _sonstigeAntraegeRepositoryRoh")).toMatch(/schonEingecheckt/);
  });

  // Ce qui suit N'EST PAS un défaut : la fonction pure fait son travail.
  // C'est la mesure qui prouve que le trou est bien dans le magasin, et
  // pas dans la règle.
  it("la règle pure, elle, sait répondre — le trou n'est pas là", () => {
    expect(schonEingecheckt([{ zuweisungRef: "z-doppelt" }], "z-doppelt")).toBe(true);
    expect(schonEingecheckt([{ zuweisungRef: "z-andere" }], "z-doppelt")).toBe(false);
    expect(schonEingecheckt(null, "z-doppelt")).toBe(false);
  });
});

// ------------------------------------------------------------
//  A13 — LA TRACE : UNE ÉCRITURE SILENCIEUSE.
//
//  Tous les gestes du magasin passent par `spure()` : `antragStellen`,
//  `tauschKollegeAntwort`, `antragBearbeiten`, `tauschUmsetzen`,
//  `vorschussAbziehen`, `antragLoeschen`. `checkinBuchen` — le seul qui
//  écrive une PRÉSENCE, c'est-à-dire « die Grundlage der LN-Prüfung » —
//  n'écrit rien au Verlauf central. Qui a pointé, quand, sur quelle
//  Schicht, avec quel retard : la note en garde le delta, le Verlauf ne
//  garde rien. Un pointage effacé ou dupliqué ne laisse donc aucun
//  ancien→nouveau à relire.
// ------------------------------------------------------------
describe("R18 · A13 — le pointage et le Verlauf", () => {
  it.fails("un pointage laisse sa trace au Verlauf, comme tout geste du magasin", async () => {
    await repo.checkinBuchen({ zuweisungRef: "z-spur", mitarbeiterId: "m1",
      startIso: new Date().toISOString(), baustelle: "BÜP" });
    const v = await verlaufListe("antraege");
    expect(v.some((x) => /check|einchecken|vor_ort/i.test(String(x.aktion || "")))).toBe(true);
  });

  it.fails("le geste qui écrit une présence appelle la trace, comme ses six voisins", () => {
    expect(bloc("async checkinBuchen", "const _sonstigeAntraegeRepositoryRoh")).toMatch(/spure\(/);
  });

  // Mesure de contrôle : les six autres gestes, eux, tracent bien. Elle
  // prouve que l'absence ci-dessus est une exception, pas la règle du
  // module.
  it("les gestes des Anträge, eux, tracent tous", () => {
    const paires = [
      ["async antragStellen", "async tauschKollegeAntwort"],
      ["async tauschKollegeAntwort", "async antragBearbeiten"],
      ["async antragBearbeiten", "async tauschUmsetzen"],
      ["async tauschUmsetzen", "async vorschussAbziehen"],
      ["async vorschussAbziehen", "async antragLoeschen"],
      ["async antragLoeschen", "async checkinBuchen"],
    ];
    for (const [von, bis] of paires) expect(bloc(von, bis), von).toMatch(/spure\(/);
  });
});

// ------------------------------------------------------------
//  A4/A10 — LA DEMANDE SUPPRIMÉE, ET SES CLOCHES QUI SURVIVENT.
//
//  `antragLoeschen` (repository.js l.419-428) retire la ligne et écrit sa
//  trace. Il ne retire AUCUNE des notifications que le dépôt a semées :
//  `antrag:<id>` chez la Verwaltung, `antrag:<id>:lohn` chez le Lohn,
//  `tausch-anfrage:<id>` chez le collègue nommé, et plus loin dans le
//  cycle `antrag-lohn:<id>` et `tausch-umsetzen:<id>`.
//  Le module SAIT faire : `tauschUmsetzen` (l.307) et `vorschussAbziehen`
//  (l.413) appellent `notificationsRepository.zurueckziehen` dès que leur
//  fait est réglé, en citant §11.1 : « le fait est réglé — la laisser
//  sonner ferait chercher un travail déjà fait ». Une demande supprimée
//  est un fait réglé de la façon la plus définitive qui soit, et ses
//  cloches restent. Le collègue nommé continue de recevoir « deine Zusage
//  fehlt » pour un Antrag qui n'existe plus ; le clic ouvre un écran vide.
// ------------------------------------------------------------
describe("R18 · A10 — l'orphelin qui survit à son parent", () => {
  const tausch = () => repo.antragStellen({ mitarbeiterId: "m1", name: "Anna Muster",
    typ: "tausch", zielMitarbeiterId: "m2", grund: "Arzttermin" });

  it("le dépôt sème bien les cloches — c'est la mesure d'entrée", async () => {
    const a = await tausch();
    expect(GESENDET.map((n) => n.id)).toContain("antrag:" + a.id);
    expect(GESENDET.map((n) => n.id)).toContain("tausch-anfrage:" + a.id);
  });

  it.fails("supprimer la demande retire la cloche du décideur", async () => {
    const a = await tausch();
    await repo.antragLoeschen(a.id);
    expect(ZURUECK).toContain("antrag:" + a.id);
  });

  it.fails("…et celle du collègue à qui l'on demandait sa Zusage", async () => {
    const a = await tausch();
    await repo.antragLoeschen(a.id);
    expect(ZURUECK).toContain("tausch-anfrage:" + a.id);
  });

  it.fails("le demandeur apprend que sa demande a disparu — rien ne meurt en silence", async () => {
    const a = await tausch();
    GESENDET.length = 0;
    await repo.antragLoeschen(a.id);
    expect(GESENDET.filter((n) => n.an === "ma:m1")).not.toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  A10 — LA SCHICHT ANNULÉE PENDANT L'EXAMEN DU TAUSCH.
//
//  La décision n°245 a posé la porte au magasin : `schichtTorFehler` —
//  « cette Schicht a-t-elle encore lieu ? ». Le magasin la consulte à
//  DEUX endroits : `antragStellen` et `checkinBuchen`. Entre le dépôt et
//  l'inscription au plan, il se passe des jours : le collègue répond,
//  l'Einsatzleitung examine, puis accorde, puis clique « im Plan
//  eintragen ». Si la Schicht est stornierte dans cet intervalle — le cas
//  nommé mot pour mot par le dossier R18 (A10) — rien ne le relit :
//  `antragBearbeiten` ne consulte pas la porte, `tauschUmsetzbarFehler`
//  (timeline.js l.105-114) ne juge que la FORME de la référence
//  (`weekTag`, `block`, `tag`, `zielMitarbeiterId`), et `tauschUmsetzen`
//  applique `anwenden` sans autre question. L'échange s'écrit alors sur
//  un jour que personne ne travaille — exactement le Wortlaut du 06.08 :
//  « tout ce qui concerne le schicht doit etre storniert ou geloscht dans
//  toute l application ».
// ------------------------------------------------------------
describe("R18 · A10 — la porte de la Schicht, relue au bout du circuit", () => {
  it("le dépôt, lui, consulte bien la porte — la décision n°245 y est tenue", () => {
    expect(bloc("async antragStellen", "async tauschKollegeAntwort"))
      .toMatch(/schichtTorFehler/);
    expect(bloc("async checkinBuchen", "const _sonstigeAntraegeRepositoryRoh")).toMatch(/schichtTorFehler/);
  });

  it.fails("l'inscription au plan relit la porte avant d'écrire", () => {
    expect(bloc("async tauschUmsetzen", "async vorschussAbziehen"))
      .toMatch(/schichtTorFehler/);
  });

  it.fails("la décision aussi — on n'accorde pas un échange sur une Schicht annulée", () => {
    expect(bloc("async antragBearbeiten", "async tauschUmsetzen"))
      .toMatch(/schichtTorFehler/);
  });
});
