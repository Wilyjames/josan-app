// ============================================================
//  S50 — « 5 Uhr im Transporter : der Stepper und die genaue Adresse »
//  05.09.2026, CORRECTEUR. Banc posé À CÔTÉ d'un ROUGE D'INSTRUMENT.
//
//  CE QUI EST TOMBÉ (rendu S50 du 04.09) : la sonde d'écran a ouvert
//  l'entrée « Kraftstoff » de l'onglet Anträge (`button.kf-entry`) et a lu
//  les cinq étapes du Stepper sur l'écran qui répondait. Or `kf-entry`
//  ouvre `KraftstoffBereich`, qui s'ouvre sur son PREMIER volet — l'aperçu
//  « Meine Anfragen » (solde + liste). Le Stepper vit derrière le SECOND
//  volet, « + Neue Anfrage ». Le clic d'entrée n'a jamais été joué : les
//  cinq lectures ont porté sur le même aperçu, et le « sélecteur Fahrzeug »
//  de l'étape ④ était en réalité le sélecteur de LANGUE de l'entête.
//  L'app n'a rien fait de faux — l'instrument s'est trompé de porte.
//
//  CE QUE CE BANC TIENT : la FORME D'ÉCRAN dont l'instrument dépend, pour
//  qu'un déplacement futur de la porte casse ici, en machine, et pas dans
//  un rendu de terrain. Il ne remplace pas la mesure à l'écran (un banc
//  n'est pas un navigateur) : il en verrouille les repères.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { schrittFehler, ersteOffeneStufe } from "../logic.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const lis = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), "utf8");
const BEREICH = lis("../components/KraftstoffBereich.jsx");
const STEPPER = lis("../components/KraftstoffAnfrage.jsx");

const HILDESHEIM = "Lindenweg 7, 31135 Hildesheim";
const HANNOVER = "Bahnhofstraße 12, 30159 Hannover";

describe("S50 · la porte du Stepper — ce que l'instrument doit trouver", () => {
  it("① l'entrée Kraftstoff a DEUX volets, et le Stepper est le SECOND", () => {
    // La racine que la sonde cible, et le groupe de segments.
    expect(BEREICH, "la racine porte .kf-bereich").toContain('className="kf-bereich"');
    expect(BEREICH, "les deux volets vivent dans un .seg2").toContain('className="seg2 wide no-print"');
    // L'ORDRE est ce dont dépend un ciblage par index (la langue de l'employé
    // change le texte — P-R01-VOLLZEIT lit « + Yeni talep »).
    const liste = BEREICH.indexOf('setSeg("liste")');
    const neu = BEREICH.indexOf('setSeg("neu")');
    expect(liste, "le volet « Meine Anfragen » existe").toBeGreaterThan(-1);
    expect(neu, "le volet « Neue Anfrage » existe").toBeGreaterThan(-1);
    expect(neu, "ordre fixe [liste, neu] : le Stepper est le bouton d'index 1").toBeGreaterThan(liste);
  });

  it("② le premier volet affiché est l'APERÇU — d'où le rouge d'instrument du 04.09", () => {
    expect(BEREICH, "l'état initial du segment est « liste »").toMatch(/useState\("liste"\)/);
    expect(BEREICH, "et « liste » rend MeineAnfragen, pas le Stepper")
      .toMatch(/seg === "liste" \|\| nurLesen[\s\S]{0,40}<MeineAnfragen/);
    expect(BEREICH, "le Stepper n'est monté que dans l'autre branche").toContain("<KraftstoffAnfrage");
  });

  it("③ la vue empruntée (nurLesen) rend le volet inerte — un instrument doit le lire, pas le forcer", () => {
    expect(BEREICH, "le bouton du Stepper porte disabled={nurLesen}").toContain("disabled={nurLesen}");
    expect(BEREICH, "et le mot du verrou vient de l'autorité unique").toContain("MA_ANSICHT_SPERRWORT");
  });

  it("④ la tête du Stepper porte CINQ pastilles — le repère qui sépare l'aperçu du Stepper", () => {
    expect(STEPPER).toContain('const SCHRITTE = ["Schicht", "Start", "Umwege", "Fahrzeug", "Senden"];');
    expect(STEPPER, "chaque étape est une .kfs-dot, l'active porte « on »").toMatch(/"kfs-dot" \+ \(n === schritt \? " on"/);
    expect(STEPPER, "la tête est .kfs-head").toContain('className="kfs-head no-print"');
  });

  it("⑤ le choix du véhicule (étape ④) est une LISTE de boutons, jamais un <select>", () => {
    // Le rendu du 04.09 a lu `querySelectorAll("select")` : il n'y a pas de
    // <select> dans le Stepper — il a donc lu le sélecteur de langue.
    const etape4 = STEPPER.slice(STEPPER.indexOf("{schritt === 4 &&"), STEPPER.indexOf("{schritt === 5 &&"));
    expect(etape4.length, "l'étape ④ existe et est isolable").toBeGreaterThan(200);
    expect(etape4, "aucun <select> dans le choix du véhicule").not.toMatch(/<select/);
    expect(etape4, "les véhicules sont des button.kfs-schicht dans une .kfs-list").toMatch(/className=\{"kfs-schicht"/);
    expect(etape4).toContain('className="kfs-list"');
  });

  it("⑥ étape ② — Straße + Ort exigés au DÉPART comme à l'ARRIVÉE (n°76), joué", () => {
    // « Lindenweg » sans ville : refusé, et le refus NOMME le champ.
    const refusStart = schrittFehler(2, { startAdresse: "Lindenweg" });
    expect(refusStart, "le départ sans Ort est refusé").toBeTruthy();
    expect(refusStart, "et le refus nomme le champ").toMatch(/Startadresse/);
    // Départ complet, arrivée vide : refusé aussi — la porte tient des deux côtés.
    expect(schrittFehler(2, { startAdresse: HILDESHEIM }), "l'arrivée manquante est refusée").toMatch(/Ziel-Adresse/);
    expect(schrittFehler(2, { startAdresse: HILDESHEIM, zielAdresse: "Bahnhofstraße" }),
      "l'arrivée sans Ort est refusée").toMatch(/Ziel-Adresse/);
    // Les deux adresses du terrain S50, complètes : la porte s'ouvre.
    expect(schrittFehler(2, { startAdresse: HILDESHEIM, zielAdresse: HANNOVER })).toBe(null);
  });

  it("⑦ un brouillon complet rouvre à l'étape ⑤, un brouillon nu à l'étape ①", () => {
    // Ce que l'instrument doit attendre en entrant : sans brouillon, étape 1.
    expect(ersteOffeneStufe({})).toBe(1);
    expect(ersteOffeneStufe({
      schichtId: "P-KETTE-S50-SCHICHT", startAdresse: HILDESHEIM, zielAdresse: HANNOVER,
      umwege: [], fahrzeugTyp: "auto",
    })).toBe(5);
  });
});

// ============================================================
//  LE BORD ① DE S50 — « Le pouce glisse, il valide une seconde fois à
//  05:07:03 : UNE SEULE demande, KA-2026-0413. »
//
//  CE QUI ÉTAIT CASSÉ (trouvé en lisant le code que le rouge nommait) : la
//  porte d'idempotence existe dans le magasin depuis longtemps
//  (`repository.js` l.359-362, « même clientRequestId → rien de
//  ré-appliqué ») — mais la façade frappait une clef NEUVE à chaque appel et
//  le Stepper ne lui en présentait aucune. La porte était donc morte vue de
//  l'écran : deux envois du même brouillon = deux KA-*, deux notifications
//  au Kraftstoff-Manager, deux lignes au Verlauf. Le seul garde-fou était
//  `disabled={busy}` — qui ne survit ni à un F5, ni à un retour de réseau.
// ============================================================
const KOWALSKI = { id: "p-ma-kowalski-kette", name: "P-KETTE-S50 Kowalski" };
const DEMANDE = {
  maId: KOWALSKI.id, name: KOWALSKI.name,
  startAdresse: HILDESHEIM, zielAdresse: HANNOVER, betragVorschlag: 120,
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "P-KETTE-S50", rolle: "Mitarbeiter" });
});

const einreichungen = async () =>
  (await verlaufListe("kraftstoff")).filter((e) => e.aktion === "anfrage_eingereicht");

describe("S50 bord ① · le pouce qui glisse — une seule demande", () => {
  it("① deux envois du MÊME brouillon rendent la MÊME demande — pas deux", async () => {
    const clef = "p-kette-s50-entwurf-1";
    const un = await kraftstoffRepository.einreichen({ ...DEMANDE, clientRequestId: clef });
    const deux = await kraftstoffRepository.einreichen({ ...DEMANDE, clientRequestId: clef });
    expect(deux.id, "le second envoi rend la demande DÉJÀ déposée").toBe(un.id);
    const u = await kraftstoffRepository.uebersicht(KOWALSKI.id);
    expect(u.anfragen.filter((a) => a.clientRequestId === clef).length,
      "une seule demande pour un seul plein").toBe(1);
  });

  it("② et le second envoi n'écrit RIEN : une ligne au Verlauf, pas deux", async () => {
    const clef = "p-kette-s50-entwurf-2";
    await kraftstoffRepository.einreichen({ ...DEMANDE, clientRequestId: clef });
    const apresUn = (await einreichungen()).length;
    await kraftstoffRepository.einreichen({ ...DEMANDE, clientRequestId: clef });
    expect((await einreichungen()).length,
      "un rejeu ne rouvre pas le dossier d'argent").toBe(apresUn);
  });

  it("③ deux brouillons DIFFÉRENTS restent deux demandes — la porte ne colle pas ce qui est distinct", async () => {
    const a = await kraftstoffRepository.einreichen({ ...DEMANDE, clientRequestId: "p-kette-s50-a" });
    const b = await kraftstoffRepository.einreichen({ ...DEMANDE, clientRequestId: "p-kette-s50-b" });
    expect(b.id).not.toBe(a.id);
  });

  it("④ sans clef d'appelant, la façade en frappe une — le comportement d'avant est intact", async () => {
    const a = await kraftstoffRepository.einreichen({ ...DEMANDE });
    const b = await kraftstoffRepository.einreichen({ ...DEMANDE });
    expect(a.clientRequestId, "une clef est toujours posée sur la demande").toBeTruthy();
    expect(b.clientRequestId).not.toBe(a.clientRequestId);
    expect(b.id).not.toBe(a.id);
  });

  it("⑤ la clef vient du BROUILLON (donc de localStorage) — elle survit au F5, bord ④", () => {
    expect(STEPPER, "le brouillon porte le champ").toContain("clientRequestId: null,");
    expect(STEPPER, "et il est toujours garni à la lecture du brouillon")
      .toMatch(/const mitClientRequestId = \(e\) => \(e\.clientRequestId \? e : \{ \.\.\.e, clientRequestId: uid\(\) \}\);/);
    expect(STEPPER, "ladeEntwurf garnit le brouillon relu après F5")
      .toMatch(/return mitClientRequestId\(\{ \.\.\.LEERER_ENTWURF, \.\.\.JSON\.parse\(raw\) \}\);/);
    expect(STEPPER, "et l'envoi la présente à la porte")
      .toContain("clientRequestId: entwurf.clientRequestId,");
    expect(STEPPER, "après un envoi réussi, le brouillon suivant reçoit la SIENNE")
      .toMatch(/setEntwurf\(mitClientRequestId\(\{ \.\.\.LEERER_ENTWURF/);
  });

  it("⑤bis un appelant qui passe la clef à undefined repart AVEC une clef, jamais sans", async () => {
    // Avant le 05.09 : `{ clientRequestId: uid(), ...anfrage }` — le spread
    // écrasait la clef fraîche par l'undefined de l'appelant, et la demande
    // s'enregistrait SANS clef. Un rejeu de cette demande-là ne pouvait plus
    // jamais être reconnu : la porte d'idempotence n'avait rien à comparer.
    const a = await kraftstoffRepository.einreichen({ ...DEMANDE, clientRequestId: undefined });
    expect(a.clientRequestId, "la demande enregistrée porte toujours sa clef").toBeTruthy();
  });

  it("⑥ la façade ne peut plus effacer la clef de l'appelant avec un undefined", () => {
    const REPO = lis("../repository.js");
    expect(REPO).toContain("const voll = { ...anfrage, clientRequestId: anfrage.clientRequestId || uid() };");
  });
});
