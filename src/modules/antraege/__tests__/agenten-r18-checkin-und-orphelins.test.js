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
//  la chaîne qui finit en euros » (repository.js l.~499). C'est donc un
//  geste d'argent, mesuré comme tel.
//
//  CE QUI EST MESURÉ ICI : le magasin réel, joué deux fois, puis le
//  Verlauf central et les cloches — jamais l'écran.
//
//  ÉTAT AU 03.09.2026 — LES PREUVES SONT TOUTES RETOURNÉES.
//  Le 02.09 ce banc portait des `it.fails` : ils PASSAIENT parce que leur
//  assertion échouait. Il n'en reste aucun. Trois défauts ont été réparés
//  dans `repository.js` (A6 la double présence, A13 la présence sans
//  trace, A4/A10 les cloches orphelines), et un quatrième — la « porte »
//  rejouée au bout du circuit — s'est révélé SAIN : sa prémisse était
//  fausse, ses deux preuves ont été retournées en assertions inversées
//  qui épinglent la vérité mesurée, sans une ligne de code changée
//  (le détail est dans l'en-tête de ce describe-là).
//  Les en-têtes ci-dessous gardent la mesure d'origine — c'est elle qui a
//  fait naître le code — et disent, sous elle, ce qui la referme.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { schonEingecheckt } from "../logic.js";
// 02.09.2026 (A10) — ce qu'un jour annulé produit vraiment en aval du plan.
import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { tauschUmsetzbarFehler } from "../timeline.js";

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
//  A6 — LE POINTAGE JOUÉ DEUX FOIS.  [MESURÉ 02.09 · RÉPARÉ]
//
//  CE QUI A ÉTÉ MESURÉ (02.09.2026) : `schonEingecheckt(checkins, ref)`
//  existait dans logic.js et répondait exactement à la question « a-t-on
//  déjà pointé pour cette Zuweisung ? ». `checkinBuchen` ne l'appelait
//  jamais : il relisait le magasin, construisait un `neu` avec un `uid()`
//  frais et l'ajoutait. Un double clic sur « 📍 Ich bin vor Ort », ou un
//  rejeu de la file hors-ligne, écrivait DEUX présences pour la même
//  Schicht. La chaîne aval doublait avec elles : `notationRepository
//  .puenktlichkeitBuchen` est appelé une fois par présence, donc la note
//  objective du Mitarbeiter recevait deux fois le même delta pour un seul
//  pointage. C'est la leçon de S050, écrite quinze lignes plus haut dans
//  le même fichier pour un autre geste : « le bouton peut se cacher, le
//  magasin doit refuser ».
//
//  CE QUI LA REFERME : `checkinBuchen` (repository.js, l.~514) consulte
//  désormais `schonEingecheckt` (logic.js l.296) et REND le pointage déjà
//  écrit au lieu d'en ajouter un second — le rejeu est donc idempotent, et
//  la note ne reçoit qu'un delta. Les trois preuves sont retournées.
// ------------------------------------------------------------
describe("R18 · A6 — deux fois le même pointage", () => {
  const start = () => new Date(Date.now() + 5 * 60000).toISOString();

  it("deux pointages sur la MÊME Zuweisung n'en laissent qu'un au magasin", async () => {
    await repo.checkinBuchen({ zuweisungRef: "z-doppelt", mitarbeiterId: "m1", startIso: start() });
    await repo.checkinBuchen({ zuweisungRef: "z-doppelt", mitarbeiterId: "m1", startIso: start() });
    const { checkins } = await repo.uebersicht();
    expect(checkins.filter((c) => c.zuweisungRef === "z-doppelt")).toHaveLength(1);
  });

  it("…et la note ne reçoit pas deux fois le delta d'un seul pointage", async () => {
    await repo.checkinBuchen({ zuweisungRef: "z-doppelt", mitarbeiterId: "m1", startIso: start() });
    await repo.checkinBuchen({ zuweisungRef: "z-doppelt", mitarbeiterId: "m1", startIso: start() });
    // 05.09.2026 — décision n°20 de le propriétaire (S65) : le pointage PROPOSE, il ne
    // book plus. La clause tient au même endroit : un seul pointage, une seule
    // écriture — et zéro point dans la note avant l'OK humain.
    const { bewertungEreignisse, notenVorschlaege } = await notationRepository.uebersicht();
    expect(notenVorschlaege.filter((v) =>
      v.mitarbeiterId === "m1" && v.quelle === "puenktlichkeit")).toHaveLength(1);
    expect(bewertungEreignisse.filter((e) =>
      e.mitarbeiterId === "m1" && e.quelle === "puenktlichkeit")).toHaveLength(0);
  });

  it("la garde qui existe déjà est celle que le magasin consulte", () => {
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
//  A13 — LA TRACE : UNE ÉCRITURE SILENCIEUSE.  [MESURÉ 02.09 · RÉPARÉ]
//
//  CE QUI A ÉTÉ MESURÉ (02.09.2026) : tous les gestes du magasin passent
//  par `spure()` — `antragStellen`, `tauschKollegeAntwort`,
//  `antragBearbeiten`, `tauschUmsetzen`, `vorschussAbziehen`,
//  `antragLoeschen`. `checkinBuchen` — le SEUL qui écrive une PRÉSENCE,
//  c'est-à-dire « die Grundlage der LN-Prüfung » — n'écrivait rien au
//  Verlauf central. Qui a pointé, quand, sur quelle Schicht, avec quel
//  retard : la note en gardait le delta, le Verlauf ne gardait rien, donc
//  un pointage effacé ou contesté ne laissait aucun ancien→nouveau à
//  relire. Doctrine n°158 : une écriture sans logEreignis est une faute.
//
//  CE QUI LA REFERME : `checkinBuchen` (repository.js, l.~532) écrit
//  `spure({ aktion: "checkin_gebucht", akteur, ref: { checkinId,
//  zuweisungRef, baustelle }, details: { am, startIso, minuten } })` juste
//  après l'écriture du magasin. Les deux preuves sont retournées, et la
//  mesure de contrôle (« les six autres tracent tous ») reste en place :
//  c'est elle qui prouvait que l'absence était une exception.
// ------------------------------------------------------------
describe("R18 · A13 — le pointage et le Verlauf", () => {
  it("un pointage laisse sa trace au Verlauf, comme tout geste du magasin", async () => {
    await repo.checkinBuchen({ zuweisungRef: "z-spur", mitarbeiterId: "m1",
      startIso: new Date().toISOString(), baustelle: "BÜP" });
    const v = await verlaufListe("antraege");
    expect(v.some((x) => /check|einchecken|vor_ort/i.test(String(x.aktion || "")))).toBe(true);
  });

  it("le geste qui écrit une présence appelle la trace, comme ses six voisins", () => {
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
//  [MESURÉ 02.09 · RÉPARÉ — Q33, tranchée par le propriétaire : « bug franc »]
//
//  CE QUI A ÉTÉ MESURÉ (02.09.2026) : `antragLoeschen` retirait la ligne
//  et écrivait sa trace. Il ne retirait AUCUNE des notifications que le
//  dépôt avait semées :
//  `antrag:<id>` chez la Verwaltung, `antrag:<id>:lohn` chez le Lohn,
//  `tausch-anfrage:<id>` chez le collègue nommé, et plus loin dans le
//  cycle `antrag-lohn:<id>` et `tausch-umsetzen:<id>`.
//  Le module SAVAIT faire : `tauschUmsetzen` et `vorschussAbziehen`
//  appellent `notificationsRepository.zurueckziehen` dès que leur fait est
//  réglé, en citant §11.1 : « le fait est réglé — la laisser sonner ferait
//  chercher un travail déjà fait ». Une demande supprimée est un fait
//  réglé de la façon la plus définitive qui soit, et ses cloches
//  restaient : le collègue nommé continuait de recevoir « deine Zusage
//  fehlt » pour un Antrag qui n'existe plus, et son clic ouvrait un écran
//  vide. Le demandeur, lui, n'apprenait rien du tout.
//
//  CE QUI LA REFERME : `antragLoeschen` (repository.js, l.~475-491) retire
//  les NEUF cloches que le cycle a pu semer — `antrag:`, `antrag::lohn`,
//  `tausch-anfrage:`, `tausch-kollege:`, `tausch-entscheiden:`,
//  `tausch-umsetzen:`, `antrag-lohn:`, `antrag-rueckfrage:`,
//  `antrag-entscheid:` — puis prévient le demandeur (`ma:<id>`, typ
//  `antrag_geloescht`, ziel `{ tab: "antr" }`) : rien ne meurt en silence
//  (la famille du n°220). Les quatre preuves sont retournées ; la première
//  (« le dépôt sème bien les cloches ») était et reste la mesure d'entrée.
// ------------------------------------------------------------
describe("R18 · A10 — l'orphelin qui survit à son parent", () => {
  // 06.09.2026 · décision 37 — le dépôt exige Grund ET Schicht : la demande
  // témoin de ce bloc nomme donc sa case, comme l'écran la nomme.
  const tausch = () => repo.antragStellen({ mitarbeiterId: "m1", name: "Anna Muster",
    typ: "tausch", zielMitarbeiterId: "m2", grund: "Arzttermin",
    schichtRef: { weekTag: "2026-W37", block: 0, tag: 3 } });

  it("le dépôt sème bien les cloches — c'est la mesure d'entrée", async () => {
    const a = await tausch();
    expect(GESENDET.map((n) => n.id)).toContain("antrag:" + a.id);
    expect(GESENDET.map((n) => n.id)).toContain("tausch-anfrage:" + a.id);
  });

  it("supprimer la demande retire la cloche du décideur", async () => {
    const a = await tausch();
    await repo.antragLoeschen(a.id, "Antrag hat sich erledigt");
    expect(ZURUECK).toContain("antrag:" + a.id);
  });

  it("…et celle du collègue à qui l'on demandait sa Zusage", async () => {
    const a = await tausch();
    await repo.antragLoeschen(a.id, "Antrag hat sich erledigt");
    expect(ZURUECK).toContain("tausch-anfrage:" + a.id);
  });

  it("le demandeur apprend que sa demande a disparu — rien ne meurt en silence", async () => {
    const a = await tausch();
    GESENDET.length = 0;
    await repo.antragLoeschen(a.id, "Antrag hat sich erledigt");
    expect(GESENDET.filter((n) => n.an === "ma:m1")).not.toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  A10 — LA SCHICHT ANNULÉE PENDANT L'EXAMEN DU TAUSCH :
//        OÙ LA PORTE EST TENUE, ET POURQUOI PAS AU BOUT DU CIRCUIT.
//        [MESURÉ 02.09 · SAIN — scénario inexistant, code inchangé]
//
//  CE QUI A ÉTÉ MESURÉ (02.09) : la décision n°245 a posé la porte au
//  magasin — `schichtTorFehler`, « cette Schicht a-t-elle encore lieu ? ».
//  Le magasin la consulte à DEUX endroits : `antragStellen` et
//  `checkinBuchen`. Entre le dépôt et l'inscription au plan il se passe
//  des jours : le collègue répond, l'Einsatzleitung examine, accorde,
//  puis clique « im Plan eintragen ». Si la Schicht est stornierte dans
//  cet intervalle, rien ne le relit : `antragBearbeiten` ne consulte pas
//  la porte, `tauschUmsetzbarFehler` (timeline.js l.~114) ne juge que
//  la FORME de la référence (`weekTag`, `block`, `tag`,
//  `zielMitarbeiterId`), et `tauschUmsetzen` applique `anwenden` sans
//  autre question. Ce manque mécanique-là est RÉEL, et deux `it.fails` le
//  montraient ici.
//
//  CE QUI A ÉTÉ MESURÉ ENSUITE, et qui retourne ces deux tests : la
//  SORTIE FAUSSE annoncée — « le plan est faux, et la paie lit le plan »
//  — ne se produit pas. Un jour `Storniert` sort de la chaîne par son
//  propre statut, avant tout lecteur : `statusWirkung` (lohn.js l.~9) lui
//  donne `zaehlt:false, lohn:false, zuschl:false, fuel:false`,
//  `geplanteSchicht` (woche.js l.~559) le retire du plan, `computeWeek`
//  l'exclut de `schichten`/`net`/`perMA`, le Lohn filtre sur
//  `wirk.zaehlt`, l'ICS le sort en `STATUS:CANCELLED` et §508/509 le
//  dispense de tout Nachweis. Écrire `zelle.gemeldet` sur cette case ne
//  déplace ni un euro ni un LN : le n°116 « storniert = storniert
//  partout » est tenu par le statut lui-même, pas par une seconde
//  serrure au bout du circuit.
//
//  02.09.2026 — décision de le propriétaire, les 245 : chaque défaut mesuré est
//  corrigé. Celui-ci revient SANS changement de code, parce que sa
//  prémisse est fausse ; la mesure ne se perd pas pour autant. Les deux
//  `it.fails` deviennent des `it` ordinaires à l'assertion inversée, qui
//  fixent le comportement JUSTE : la porte est tenue là où l'acte entre
//  dans la chaîne de l'argent (le dépôt, le pointage), le bout du circuit
//  ne juge que la forme, et un jour annulé ne compte nulle part quoi
//  qu'on écrive dessus. Si un jour la porte est ajoutée à
//  `tauschUmsetzen`, ce n'est pas une régression — c'est cet en-tête
//  qu'il faudra rouvrir, avec la mesure qui l'aura justifié.
// ------------------------------------------------------------
describe("R18 · A10 — la porte de la Schicht : là où elle est tenue", () => {
  it("le dépôt, lui, consulte bien la porte — la décision n°245 y est tenue", () => {
    expect(bloc("async antragStellen", "async tauschKollegeAntwort"))
      .toMatch(/schichtTorFehler/);
    expect(bloc("async checkinBuchen", "const _sonstigeAntraegeRepositoryRoh")).toMatch(/schichtTorFehler/);
  });

  // 03.09.2026 — L'EN-TÊTE EST ROUVERT, comme il le demandait lui-même.
  // La vague de rejeu a nommé la ligne (repository.js `tauschUmsetzen`) : la
  // porte n°245 se rejoue au BOUT du circuit, parce que des jours passent
  // entre le dépôt et l'inscription au plan et que « storniert = storniert
  // partout » (Wortlaut du 06.08). Ce `it` fixe donc l'état NEUF : la porte
  // est tenue à l'écriture au plan, et la décision, elle, reste sans serrure
  // de Schicht (accorder n'écrit rien nulle part).
  it("le bout du circuit REJOUE la porte — la forme ET le statut du jour", () => {
    expect(bloc("async tauschUmsetzen", "async vorschussAbziehen"))
      .toMatch(/schichtTorFehler/);
    expect(bloc("async antragBearbeiten", "async tauschUmsetzen"))
      .not.toMatch(/schichtTorFehler/);
    // Ce qu'il juge, en revanche, il le juge : sans Schicht nommée ni
    // collègue nommé, l'échange ne s'écrit pas.
    expect(tauschUmsetzbarFehler({ typ: "tausch", status: "genehmigt" })).toBeTruthy();
    expect(tauschUmsetzbarFehler({ typ: "tausch", status: "genehmigt",
      schichtRef: { weekTag: "KW34", block: 0, tag: 2 } })).toBeTruthy();
    expect(tauschUmsetzbarFehler({ typ: "tausch", status: "genehmigt",
      schichtRef: { weekTag: "KW34", block: 0, tag: 2 }, zielMitarbeiterId: "m2" })).toBe(null);
  });

  it("un jour annulé ne compte nulle part — ce qu'on écrit dessus ne déplace rien", () => {
    // La même case, deux fois : une fois sans statut, une fois Storniert.
    const woche = (status) => ({
      tag: "KW34", monday: null,
      blocks: [{
        titles: ["", "", "Homburg (Saar)", "", "", "", ""],
        days: [{}, {}, { uhrzeit: "08:00-16:00", kunde: "Kunde", status }, {}, {}, {}, {}],
        pers: [{ perDay: [{}, {}, { gemeldet: "Anna Muster" }, {}, {}, {}, {}] }],
      }],
    });
    const offen = weekEinsaetze(woche(""))[0];
    const storno = weekEinsaetze(woche("Storniert"))[0];
    expect(offen.wirk.zaehlt).toBe(true);
    expect(geplanteSchicht(offen)).toBe(true);
    // …et la même écriture, sur un jour annulé, ne met personne au plan et
    // n'entre ni en heures, ni en salaire, ni en carburant.
    expect(storno.wirk.zaehlt).toBe(false);
    expect(storno.wirk.lohn).toBe(false);
    expect(storno.wirk.fuel).toBe(false);
    expect(geplanteSchicht(storno)).toBe(false);
  });
});
