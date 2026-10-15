// ============================================================
//  LAUF 4 · D1 — « PARMI LES AVIS SANS IDENTITÉ, COMBIEN DE PORTES PEUVENT
//  REJOUER ? » — LA RÉPONSE, MESURÉE PORTE PAR PORTE.
//
//  LA QUESTION N'EST PAS LE NOMBRE D'APPELS. Un avis sans `id` ne devient un
//  doublon que si sa porte peut être REFAITE sur les MÊMES FAITS. Le dépôt
//  (`modules/notifications/repository.js`, « RÉÉMETTRE À L'IDENTIQUE N'EST
//  PAS ÉMETTRE ») rend l'entrée d'origine quand l'id ET le contenu ne
//  bougent pas, remplace la ligne quand le contenu change, et EMPILE quand
//  il n'y a pas d'id. Partout où la porte se garde elle-même — et la maison
//  s'est donné cette garde sur une vingtaine de portes les 17 et 23.09.2026,
//  « Gate Sweep ⑦ » — l'identité ne préviendrait AUCUN doublon.
//
//  CE QUE CE BANC MESURE : le même geste, deux fois, aux portes réelles, sur
//  le magasin en mémoire. Jamais une lecture de code à la place d'un appel.
//
//  CHAQUE PORTE QUI REJOUE EST MESURÉE À CÔTÉ DE SA JUMELLE GARDÉE, dans le
//  même module. C'est le TÉMOIN CONTRAIRE : si la jumelle rougit elle aussi,
//  c'est la MESURE qui est fausse, pas le code — la leçon du 13.10, quand un
//  `list("ma:" + id)` au lieu d'un `list({art:"ma", id})` avait rendu le
//  témoin rouge avec le défaut.
//
//  LA RÈGLE DE CE BANC A ÉTÉ RESSERRÉE LE 15.10.2026, sur un cas nommé par
//  une seconde fenêtre D1 : `kraftstoff#belegErgaenzen` (bloc ⑧). Lire la
//  garde ne suffit pas — il faut demander si LE SUCCÈS DE LA PORTE DÉPLACE CE
//  QUE LA GARDE SURVEILLE. Une porte peut être RAPPELÉE sans rien écrire, et
//  sonner quand même. C'est la formulation juste, et elle est plus étroite
//  que « la porte peut rejouer ».
//
//  ET LE REMÈDE N'EST PAS PARTOUT UN ID. Là où la garde ⑦ manque, poser un
//  id ferait TAIRE la cloche sans empêcher la seconde écriture : la pièce
//  double resterait, silencieuse. Chaque porte dit donc ici ce qui la
//  soigne, et la table de l'instrument porte le même mot (`heilung`).
//
//  L'INSTRUMENT : `scripts/v10/lauf4/avis-ohne-id.mjs` — il lit l'ARBRE DE
//  SYNTAXE (deux pièges mesurés : le raccourci `{…, id}` est une clef, la
//  variable `id` dans `an: "ma:" + id` n'en est pas une), classe chaque site
//  par PORTE (un numéro de ligne se décale à chaque train, une porte non) et
//  REFUSE de deviner : un site non classé sort 1. La liste vit LÀ, et ce
//  banc l'IMPORTE — doctrine S-072, une liste par fait.
//
//  16.10.2026 · CE BANC EST DANS LA FAMILLE `rolle`/`drole` — voir
//  `d1-30-le-refus-qui-arrive-apres-le-clic.test.js` et le balayage de
//  `TABLEAU/D1.md` ㉛. Son acteur porte `rolle:` et PAS `drole:`, et
//  `torWache` ne lit que `drole` : sans lui, « hors session : rien a juger »,
//  la garde se TAIT (clause 250 ⑥). Ce que ce banc mesure est donc vrai et
//  PLUS ETROIT que son titre ne le laisse croire : il montre qu'aucun MOTIF
//  de refus ne revient, pas qu'aucun REFUS n'est possible — un profil sans
//  droit d'ecrire ce domaine ferait LEVER la meme porte.
//  > UN BANC QUI POSE UN ACTEUR DANS LE CHAMP QUE LA GARDE NE LIT PAS NE
//  > MESURE PAS UNE PORTE GARDEE : IL MESURE LA MEME PORTE SANS SA GARDE,
//  > ET IL PASSE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { fahrgemeinschaftenRepository } from "../../modules/fahrgemeinschaft/repository.js";
import { klaerungRepository } from "../../modules/ln/klaerung.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { lohnKlaerungRepository } from "../../modules/lohn/klaerung.js";
import { entscheidungRepository } from "../../modules/statistik/entscheidungen.js";
import { unterkunftRepository, unterkunftZuordnungRepository,
  unterkunftVertragRepository, unterkunftProblemMelden } from "../../modules/unterkunft/repository.js";
import { schichtZuweisungId } from "../../modules/notifications/ereignisse.js";
import { messen, ohneIdentitaet, klassieren, TABELLE, HEILUNGEN }
  from "../../../scripts/v10/lauf4/avis-ohne-id.mjs";

const AKTEUR = "P-D1-AVIS";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Master" });
});

/** Les avis d'un type, chez un destinataire. `list` prend un DESCRIPTEUR —
 *  jamais la chaîne `"ma:<id>"`, qui rend la graine de démo et zéro avis
 *  réel (leçon du 13.10, inscrite en tête de ce fichier). */
async function glocken(wer, typ) {
  const l = await notificationsRepository.list(wer);
  return l.filter((n) => n && n.typ === typ);
}
const MA = (id) => ({ art: "ma", id });
const DISPO = (drole) => ({ art: "dispo", drole });

// ------------------------------------------------------------
//  ① FAHRGEMEINSCHAFT — `aendern` n'a pas la garde que ses voisines ont.
//  Les quatre avis de `meldeTeilnehmer` partent au conducteur, à CHAQUE
//  passager, au bureau et au Fuhrpark : un rejeu se multiplie par l'équipage.
// ------------------------------------------------------------
const EQUIPAGE = {
  datum: "2026-10-19", baustelle: "Worms Hbf", plaetze: 4,
  fahrer: { maId: "ma-anna", name: "Anna" },
  mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }, { maId: "ma-cem", name: "Cem" }],
};

describe("① Fahrgemeinschaft · `aendern` — le même changement, deux fois", () => {
  it("TÉMOIN GARDÉ : `bestaetigen` rejoué REFUSE, nommément, et ne sonne pas deux fois", async () => {
    await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE }, "EL");
    // Le second appel ne « confirme » pas une seconde fois : il tombe sur la
    // garde de collision (`pruefeKollision`) — un refus NOMMÉ, qui est la
    // forme la plus forte de la garde ⑦. Mesuré, pas supposé : le premier
    // essai de ce banc lisait ce refus comme un rouge de la mesure.
    await expect(fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE }, "EL"))
      .rejects.toThrow("Schon in einer bestätigten Fahrgemeinschaft");
    expect(await glocken(MA("ma-anna"), "fahrgemeinschaft_bestaetigt")).toHaveLength(1);
  });

  it("le MÊME patch deux fois ne sonne qu'UNE fois chez le conducteur", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE }, "EL");
    const patch = { plaetze: 5 };
    await fahrgemeinschaftenRepository.aendern(fg.id, patch, "EL");
    await fahrgemeinschaftenRepository.aendern(fg.id, patch, "EL");
    expect(await glocken(MA("ma-anna"), "fahrgemeinschaft_geaendert")).toHaveLength(1);
  });

  it("ni chez les passagers : le rejeu ne se multiplie pas par l'équipage", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE }, "EL");
    const patch = { plaetze: 5 };
    await fahrgemeinschaftenRepository.aendern(fg.id, patch, "EL");
    await fahrgemeinschaftenRepository.aendern(fg.id, patch, "EL");
    expect(await glocken(MA("ma-bernd"), "fahrgemeinschaft_geaendert")).toHaveLength(1);
    expect(await glocken(MA("ma-cem"), "fahrgemeinschaft_geaendert")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ② LN · `antworten` — la jumelle de Lohn refuse, celle de LN non.
// ------------------------------------------------------------
const REF = { weekTag: "2026-W43", bi: 0, tag: 1 };

describe("② LN-Klärung · `antworten` — la même réponse, deux fois", () => {
  it("TÉMOIN GARDÉ : la même QUESTION deux fois ne sonne qu'une fois (⑦ du 17.09)", async () => {
    await klaerungRepository.fragen({ ref: REF, baustelle: "B-43", frage: "Welche Stunden?" }, "LNB");
    await klaerungRepository.fragen({ ref: REF, baustelle: "B-43", frage: "Welche Stunden?" }, "LNB");
    expect(await glocken(DISPO("einsatzleiter"), "ln_klaerung")).toHaveLength(1);
  });

  it("la même réponse deux fois ne sonne qu'UNE fois au LN-Management", async () => {
    const k = await klaerungRepository.fragen(
      { ref: REF, baustelle: "B-43", frage: "Welche Stunden?" }, "LNB");
    await klaerungRepository.antworten(k.id, "Acht Stunden.", "EL");
    await klaerungRepository.antworten(k.id, "Acht Stunden.", "EL");
    expect(await glocken(DISPO("lnb"), "ln_klaerung")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ③ LOHN · `fragen` — l'inverse exact de LN : ici la question rejoue, et
//  c'est la réponse qui est gardée.
// ------------------------------------------------------------
async function lohnFall() {
  return lohnKlaerungRepository.anlegen(
    { name: "Dorian Hellmann", monat: "2026-09", schicht: "B-43|0|1",
      grund: "Stunden unklar" }, AKTEUR);
}

describe("③ Lohn-Klärung · `fragen` — la même question, deux fois", () => {
  it("TÉMOIN GARDÉ : `antworten` refuse le second appel, nommément", async () => {
    const f = await lohnFall();
    await lohnKlaerungRepository.fragen(f.id, "Welche Stunden?", AKTEUR);
    await lohnKlaerungRepository.antworten(f.id, "Acht.", "EL");
    await expect(lohnKlaerungRepository.antworten(f.id, "Acht.", "EL"))
      .rejects.toThrow("Keine offene Frage zu diesem Fall");
    expect(await glocken(DISPO("lohn"), "lohn_klaerung")).toHaveLength(1);
  });

  it("la même question deux fois ne sonne qu'UNE fois chez l'Einsatzleitung", async () => {
    const f = await lohnFall();
    await lohnKlaerungRepository.fragen(f.id, "Welche Stunden?", AKTEUR);
    await lohnKlaerungRepository.fragen(f.id, "Welche Stunden?", AKTEUR);
    expect(await glocken(DISPO("einsatzleiter"), "lohn_klaerung")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ④ STATISTIK · `korrigieren` — « Nichts zu korrigieren » ne regarde que
//  le nombre de champs saisis, jamais leur VALEUR.
// ------------------------------------------------------------
const VORSCHLAG = { baustelle: "B-STAT", problem: "Zu viel Leerfahrt",
  massnahme: "Touren bündeln", verantwortlich: "Einsatzleitung" };

describe("④ Statistik · `korrigieren` — la même correction, deux fois", () => {
  it("TÉMOIN GARDÉ : la même proposition deux fois ne sonne qu'une fois (⑦ du 23.09)", async () => {
    await entscheidungRepository.vorschlagen(VORSCHLAG, AKTEUR);
    await entscheidungRepository.vorschlagen(VORSCHLAG, AKTEUR);
    // §Q : la cloche de la PROPOSITION va au domaine concerné — ici
    // `einsatzleiter`, le repli quand aucun `verantwortlichDrole` n'est donné.
    // Celle de la CORRECTION, elle, va au statisticien : deux destinataires,
    // deux lectures. Le premier essai de ce banc lisait la mauvaise boîte et
    // comptait zéro.
    expect(await glocken(DISPO("einsatzleiter"), "statistik_entscheidung")).toHaveLength(1);
  });

  it("la même correction deux fois est REFUSÉE du même mot, et ne sonne qu'UNE fois", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG, AKTEUR);
    const avant = (await glocken(DISPO("statistiker"), "statistik_entscheidung")).length;
    const felder = { massnahme: "Touren bündeln und Rückfahrt teilen" };
    await entscheidungRepository.korrigieren({ id: e.id, felder, grund: "Tippfehler", akteur: AKTEUR });
    // La garde existait DÉJÀ, avec ce mot-là : elle ne comptait que le nombre
    // de champs saisis. Elle compte maintenant ce qu'elle prétendait compter —
    // on ne lui en a pas ajouté une seconde, et le refus reste le même.
    await expect(entscheidungRepository.korrigieren(
      { id: e.id, felder, grund: "Tippfehler", akteur: AKTEUR }))
      .rejects.toThrow("Nichts zu korrigieren.");
    const apres = (await glocken(DISPO("statistiker"), "statistik_entscheidung")).length;
    expect(apres - avant).toBe(1);
  });

  it("une correction RÉELLE passe toujours, et sonne", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG, AKTEUR);
    const avant = (await glocken(DISPO("statistiker"), "statistik_entscheidung")).length;
    await entscheidungRepository.korrigieren({ id: e.id, felder: { massnahme: "A" },
      grund: "Tippfehler", akteur: AKTEUR });
    const neu = await entscheidungRepository.korrigieren({ id: e.id, felder: { massnahme: "B" },
      grund: "Zweite Fassung", akteur: AKTEUR });
    expect(neu.massnahme).toBe("B");
    const apres = (await glocken(DISPO("statistiker"), "statistik_entscheidung")).length;
    expect(apres - avant).toBe(2);
  });
});

// ------------------------------------------------------------
//  ⑤ UNTERKUNFT — trois portes du même module, trois comportements.
// ------------------------------------------------------------
async function haus() {
  return unterkunftRepository.anlegen(
    { name: "D1-Haus", adresse: "Teststr. 9", plaetze: 6, kostenMonat: 900 }, AKTEUR);
}
const ZUORDNUNG = (unterkunftId) => ({ unterkunftId, baustelle: "B-UK",
  von: "2026-10-01", bis: "", geplant: 2 });

describe("⑤ Unterkunft · `anlegen`, `beenden`, `unterkunftProblemMelden`", () => {
  it("TÉMOIN GARDÉ : `wiederOeffnen` sur un non-geste ne sonne pas", async () => {
    const u = await haus();
    const z = await unterkunftZuordnungRepository.anlegen(ZUORDNUNG(u.id), AKTEUR);
    const avant = (await glocken(DISPO("unterkunft"), "unterkunft_zuordnung_wieder_geoeffnet")).length;
    await unterkunftZuordnungRepository.wiederOeffnen(z.id, "Grund", AKTEUR);
    const apres = (await glocken(DISPO("unterkunft"), "unterkunft_zuordnung_wieder_geoeffnet")).length;
    expect(apres).toBe(avant);                  // la Zuordnung n'était pas terminée
  });

  it("la même Zuordnung posée deux fois ne fabrique pas DEUX pièces", async () => {
    const u = await haus();
    await unterkunftZuordnungRepository.anlegen(ZUORDNUNG(u.id), AKTEUR);
    await unterkunftZuordnungRepository.anlegen(ZUORDNUNG(u.id), AKTEUR);
    const liste = (await unterkunftZuordnungRepository.liste())
      .filter((z) => z.unterkunftId === u.id && z.baustelle === "B-UK");
    expect(liste).toHaveLength(1);
    expect(await glocken(DISPO("unterkunft"), "unterkunft_zuordnung_geaendert")).toHaveLength(1);
  });

  it("le même contrat terminé deux fois au même terme ne sonne qu'UNE fois", async () => {
    const u = await haus();
    const v = await unterkunftVertragRepository.anlegen(
      { unterkunftId: u.id, partner: "Vermieter GmbH", von: "2026-01-01", betrag: 900 }, AKTEUR);
    await unterkunftVertragRepository.beenden(v.id, "2026-10-31", AKTEUR, "Auszug");
    await unterkunftVertragRepository.beenden(v.id, "2026-10-31", AKTEUR, "Auszug");
    expect(await glocken(DISPO("unterkunft"), "unterkunft_vertrag_beendet")).toHaveLength(1);
  });

  it("le même problème signalé deux fois ne sonne qu'UNE fois, chez les trois rôles", async () => {
    const u = await haus();
    const text = "Heizung im Erdgeschoss kalt";
    await unterkunftProblemMelden({ unterkunftId: u.id, text }, AKTEUR);
    await unterkunftProblemMelden({ unterkunftId: u.id, text }, AKTEUR);
    for (const drole of ["unterkunft", "verwaltung", "einsatzleiter"])
      expect(await glocken(DISPO(drole), "unterkunft_problem")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ⑧ KRAFTSTOFF · `belegErgaenzen` — LA PORTE QU'ON PEUT RAPPELER
//  SANS QU'ELLE ÉCRIVE RIEN.
//
//  LA RÈGLE DE CE BANC ÉTAIT TROP LARGE, et c'est une seconde fenêtre D1 qui
//  l'a montrée sur un cas nommé. Je classais une porte « gardée » dès qu'une
//  garde de transition refusait le second appel. Mais la garde d'ici
//  (`alt.status !== "eingereicht" → refus`) porte sur un statut que le SUCCÈS
//  DE LA PORTE NE CHANGE PAS : un Beleg complété reste « eingereicht ». Le
//  second appel passe donc la garde, n'écrit RIEN de nouveau — `dateien` est
//  un `new Set`, le même fichier n'y entre pas deux fois ; sans `belegBetrag`
//  la somme ne bouge pas ; `delta` vaut 0, donc aucune Bewegung — et la
//  cloche repart quand même, sans `id`, donc elle S'EMPILE.
//
//  LA FORMULATION JUSTE, PLUS ÉTROITE, celle que ce banc suit désormais :
//  un avis empile si sa porte peut être RAPPELÉE — pas seulement si elle peut
//  RÉÉCRIRE. Lire la garde ne suffit pas : il faut demander si le succès de
//  la porte déplace ce que la garde surveille.
// ------------------------------------------------------------
const ANFRAGE = {
  maId: "P-D1-AVIS-MA", name: "Timon Ruf", maName: "Timon Ruf",
  besonderheit: true, besonderheitGrund: "Sonderfahrt",
  startAdresse: "Bahnhofstr. 5, Speyer", zielAdresse: "Hauptstr. 12, Mannheim",
  kmBerechnet: 42.4, betragVorschlag: 61.63, fahrzeugId: "DA-AB 1100",
};

/** Une Anfrage acceptée, versée, avec son Tankbeleg DÉPOSÉ (« eingereicht »). */
async function belegEingereicht() {
  const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 55,
    notiz: "Nur Hinfahrt bezahlt", bearbeiter: "Kraftstoff-Manager" });
  const S = MEM[FUELREQ_KEY];
  const tx = S.transaktionen.find((t) => t.anfrageId === a.id);
  await kraftstoffRepository.belegEinreichen({ maId: ANFRAGE.maId,
    transaktionId: tx.id, dateiId: "d-1", belegBetrag: 48.9 });
  const beleg = MEM[FUELREQ_KEY].belege.find((b) => b.transaktionId === tx.id);
  return { tx, beleg };
}

describe("⑧ Kraftstoff · le même fichier redéposé", () => {
  it("TÉMOIN GARDÉ : `belegEinreichen` refuse le second dépôt, nommément", async () => {
    const { tx } = await belegEingereicht();
    await expect(kraftstoffRepository.belegEinreichen({ maId: ANFRAGE.maId,
      transaktionId: tx.id, dateiId: "d-1", belegBetrag: 48.9 }))
      .rejects.toThrow("Tankbeleg bereits eingereicht");
  });

  it("le même fichier redéposé n'écrit rien — et ne sonne donc qu'UNE fois", async () => {
    const { tx } = await belegEingereicht();
    const arg = { transaktionId: tx.id, dateiId: "d-2" };
    await kraftstoffRepository.belegErgaenzen({ ...arg }, "Mitarbeiter");
    const apres1 = JSON.stringify(MEM[FUELREQ_KEY]);
    await kraftstoffRepository.belegErgaenzen({ ...arg }, "Mitarbeiter");
    // ① le monde est IDENTIQUE : c'est bien un non-geste, pas un acte.
    expect(JSON.stringify(MEM[FUELREQ_KEY])).toBe(apres1);
    // ② donc le gestionnaire n'est dérangé qu'une fois.
    expect(await glocken(DISPO("kraftstoff"), "tankbeleg_ergaenzt")).toHaveLength(1);
  });

  it("un VRAI complément passe toujours, et sonne", async () => {
    const { tx } = await belegEingereicht();
    await kraftstoffRepository.belegErgaenzen(
      { transaktionId: tx.id, dateiId: "d-2" }, "Mitarbeiter");
    const r = await kraftstoffRepository.belegErgaenzen(
      { transaktionId: tx.id, dateiId: "d-3", belegBetrag: 4.1 }, "Mitarbeiter");
    expect(r.beleg.dateien).toContain("d-3");
    expect(r.beleg.belegBetrag).toBe(53);
    expect(await glocken(DISPO("kraftstoff"), "tankbeleg_ergaenzt")).toHaveLength(2);
  });
});

// ------------------------------------------------------------
//  ⑥ LES DEUX PORTES QUI NE MONTENT PAS DANS UN BANC — lues À LA SOURCE,
//  et la lecture est ANNONCÉE (même règle que le banc de la ronde 7).
// ------------------------------------------------------------
/** La racine se prend sur CE fichier, jamais sur le dossier d'ou l'on a lance
 *  le banc (`process.cwd()`) : c'est l'idiome de la maison
 *  (`new URL(..., import.meta.url)`), et il tient quel que soit l'appelant. */
const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));
const lis = (rel) => fs.readFileSync(new URL("../../" + rel, import.meta.url), "utf8");

describe("⑥ App.jsx et le crochet LN — la cause, lue à la source", () => {
  it("App.jsx · le message groupé ne peut PAS dériver d'id : le ciblage est incomplet", () => {
    // `schichtZuweisungId` rend null sans bloc ni jour — c'est sa promesse
    // écrite (« une cloche de semaine entière garde son identifiant libre »).
    expect(schichtZuweisungId("ma-anna", { wi: 0, weekTag: "2026-W43" })).toBeNull();
    expect(schichtZuweisungId("ma-anna",
      { wi: 0, weekTag: "2026-W43", block: 0, tag: 1 })).toBeTruthy();
    // Et le site, lui, passe exactement ce ciblage-là.
    const app = lis("legacy/App.jsx");
    const i = app.indexOf("melde({...schichtZuweisungNotif(mm.id,");
    expect(i, "le message groupé de la simulation").toBeGreaterThan(0);
    const bloc = app.slice(i, i + 220);
    expect(bloc).toMatch(/\{wi,\s*weekTag:week\.tag\}/);
    expect(bloc).not.toMatch(/block:/);
  });

  it("LN · la porte DIT qu'elle n'a rien eu à faire — mesuré à la porte", async () => {
    const KEY = "2026-W43|0|1";
    const r1 = await lnManagementRepository.akzeptieren(
      { key: KEY, rec: { wer: "Sakra GmbH" }, akteur: "LNB", baustelle: "B-43" });
    expect(r1.schonSo).toBeFalsy();
    expect(r1.rec.st).toBe("geprueft");
    const r2 = await lnManagementRepository.akzeptieren(
      { key: KEY, rec: { wer: "Sakra GmbH" }, akteur: "LNB", baustelle: "B-43" });
    // Le second appel n'écrit RIEN — c'est sa garde `schonSo`, inchangée — et
    // il le dit désormais, pour que l'écran ne sonne pas d'un acte qui n'a pas
    // eu lieu. Le drapeau est ADDITIF : la pièce rendue est la même.
    expect(r2.schonSo).toBe(true);
    expect(r2.rec.pruefTs).toBe(r1.rec.pruefTs);
  });

  it("LN · et l'écran ne sonne plus hors de cette garde", () => {
    const hooks = lis("modules/ln/hooks.js");
    const appels = hooks.split("\n").map((l) => l.trim())
      .filter((l) => /notifySakra\(e,/.test(l));
    expect(appels).toHaveLength(2);
    for (const a of appels) expect(a).toMatch(/^if \(!r\.schonSo\) await notifySakra\(e, true\);/);
    // `notifySakra(e, false)` n'a aucun appelant : l'avis `ln_abgelehnt` de
    // cette porte est MORT aujourd'hui. On le nomme, on ne le supprime pas —
    // retirer du code vivant n'est pas le travail de ce lot.
    expect(hooks).not.toMatch(/notifySakra\([^)]*,\s*false/);
  });
});

// ------------------------------------------------------------
//  ⑦ L'INSTRUMENT ET CE BANC DISENT LA MÊME CHOSE — une liste par fait.
// ------------------------------------------------------------
describe("⑦ L'instrument classe tout, et nomme un remède à chaque rejeu", () => {
  const r = klassieren(ohneIdentitaet(messen(WURZEL)));

  it("aucun site d'avis sans identité n'échappe à la table", () => {
    expect(r.unbekannt).toEqual([]);
  });

  it("chaque rejeu porte un remède, et le remède est l'un des trois nommés", () => {
    const sansRemede = r.klassiert.filter((k) => k.klasse === "R" && !k.heilung);
    expect(sansRemede).toEqual([]);
    for (const k of r.klassiert.filter((x) => x.klasse === "R"))
      expect(Object.keys(HEILUNGEN)).toContain(k.heilung);
  });

  it("les huit portes corrigées sont dans la table, et n'y sont plus R", () => {
    // Les huit que ce banc mesure porte par porte, et dont la garde a été
    // POSÉE le 15.10.2026. Chacune a sa clause plus haut : la table et le banc
    // disent la même chose, ou l'un des deux ment.
    const korrigiert = [
      "modules/fahrgemeinschaft/repository.js::meldeTeilnehmer",
      "modules/ln/hooks.js::notifySakra",
      "modules/ln/klaerung.js::antworten",
      "modules/lohn/klaerung.js::fragen",
      "modules/statistik/entscheidungen.js::korrigieren",
      "modules/unterkunft/repository.js::anlegen",
      "modules/unterkunft/repository.js::beenden",
      "modules/unterkunft/repository.js::unterkunftProblemMelden",
    ];
    for (const k of korrigiert) {
      const ligne = TABELLE.find((t) => t.datei + "::" + t.porte === k);
      expect(ligne, k).toBeTruthy();
      expect(ligne.klasse, k).toBe("N");
      expect(ligne.motif, k).toMatch(/15\.10\.2026/);
      expect(r.portenR.has(k), k).toBe(false);
    }
  });

  it("le SEUL rejeu qui reste est celui qui attend le jeton App.jsx", () => {
    // Il ne se corrige pas hors d'App.jsx : son remède est un ciblage complet
    // (bloc ET jour) dans le `ziel` du message groupé, donc une pose DANS le
    // fichier que le jeton protège. Tant qu'il n'est pas rendu, ce rouge a un
    // propriétaire NOMMÉ — et ce banc interdit qu'on l'oublie.
    expect([...r.portenR]).toEqual(["legacy/App.jsx::PlanEdit"]);
    expect(r.klassiert.find((k) => k.klasse === "R").heilung).toBe("id");
  });

  it("l'instrument ne présente JAMAIS un total comme complet", () => {
    // Le piège du chiffre : trois fenêtres ont obtenu 39, 48 et 72, tous
    // faux, parce qu'un total d'« avis sans id » mélange des choses qu'il
    // faut séparer. L'instrument compte les charges NON littérales et les
    // range en trois, dont une qu'il refuse de juger. Ce qui se cite, ce sont
    // les PORTES rejouables, mesurées une à une — pas un total.
    const v = ohneIdentitaet(messen(WURZEL)).variablen;
    expect(Array.isArray(v)).toBe(true);
    expect(v.length).toBeGreaterThan(0);
    const arts = new Set(v.map((x) => x.art));
    for (const a of arts) expect(["relais", "derive", "variable", "autre"]).toContain(a);
    // Le RELAIS n'est pas un site d'émission : c'est la plomberie du module
    // (`async function melde(n) { … sende(n) }`). Son vrai site est l'appelant.
    expect(v.some((x) => x.art === "relais")).toBe(true);
    // Et il reste des charges que CET instrument ne peut pas juger : il les
    // nomme au lieu de les compter comme gardées.
    expect(v.some((x) => x.art === "variable")).toBe(true);
  });

  it("la table ne garde aucune ligne sans site : elle ne parle pas d'un code disparu", () => {
    expect(r.ungenutzt.map((t) => t.datei + "::" + t.porte)).toEqual([]);
    expect(TABELLE.length).toBeGreaterThan(0);
  });
});
