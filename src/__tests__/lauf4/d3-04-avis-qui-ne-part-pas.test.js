// ============================================================
//  LAUF 4 · LOT D3 · LA FAMILLE « D-AVIS-QUI-NE-PART-PAS » — TROIS PORTES,
//  TROIS VERDICTS DIFFÉRENTS.
//
//  D'OÙ ELLE VIENT. `BEFUNDE-M4-PART-D-APP.jsonl` : trois lignes au nom de
//  D3, toutes du même motif de banc — « aucun avis n'est parti »
//  (`FAIL-BANC-K12-POUR-M4.json`, contrôle NOTIFICATION) :
//    · `koordinationRepository.todoSpeichern`     (4 gestes)
//    · `unterkunftRepository.tagSetzen`           (1 geste)
//    · `verwaltungRepository.urlaubStornieren`    (1 geste)
//
//  La question de la coordinatrice se pose porte par porte — « rien ne
//  passe, ou ça passe ? » — et sa fenêtre de contre-épreuve en ajoute deux :
//  ① qui, dans la VRAIE app, appelle la porte de cette façon (si personne,
//  le défaut est dans l'instrument) ; ② ce qui passe est-il AUTORISÉ à
//  passer. Jouées, les trois portes ne répondent pas la même chose.
//
//  ─────────────────────────────────────────────────────────────
//  ① `todoSpeichern` — PAS UN DÉFAUT. La cloche part au premier appel.
//     Mesuré ici : `quelle: "zugewiesen"` + `besitzerRolle` donnent un avis
//     `aufgabe_zugewiesen` à `dispo:einsatzleiter`, et le REJEU du même
//     `clientRequestId` n'en ajoute pas un second (Gate Sweep ⑦, le
//     court-circuit d'idempotence). Le banc de M4 ne jouait pas un premier
//     appel : il relisait une cloche déjà remplacée.
//
//  ② `tagSetzen` — PAS UN DÉFAUT DE LA PORTE : L'INSTRUMENT NOMME UNE
//     MAISON QUI N'EXISTE PAS. Le geste de `kontrollen.mjs` passe
//     `unterkunftId: "vt2609-uk-02"` — la CLÉ du jeu de données. Or le monde
//     du banc rebâtit chaque maison par la porte `anlegen`, qui lui donne un
//     id NEUF, et ne garde la clé que dans une table de correspondance
//     (`src/__tests__/vt2609/welt/welt.js:265`, `ids.unterkuenfte[u.id] =
//     neu.id`). Aucune maison du monde ne porte donc « vt2609-uk-02 », et
//     aucun appelant de `scripts/v10/lauf4/banc/aufrufer.mjs` ne résout la
//     clé pour cette porte (il le fait pour `unterkunftZahlungRepository.
//     erfassen`, l.1384-1392, en retrouvant la maison par son NOM).
//     Conséquence mesurée : la branche cible de `tagSetzen` ne s'ouvre
//     jamais, aucune Belegung ne naît, et la fabrique partagée
//     `meldeBelegungOhneKonto` n'a rien à annoncer. Avec le VRAI id, les
//     trois cloches partent — c'est le témoin contraire de ce banc.
//
//     CE QUE LA PORTE FAIT QUAND MÊME, et qui n'est PAS autorisé à passer
//     (question ② de la contre-épreuve) : elle écrit au journal
//     `aktion: "tag_gesetzt"` avec `schritte: []` pour une maison
//     introuvable. La ligne DIT qu'un jour a été posé là où RIEN ne l'a
//     été. Ses deux voisines du même fichier refusent déjà ce cas —
//     `zahlungErfassen` et `unterkunftProblemMelden` : « Unterkunft nicht
//     gefunden. » C'est le seul correctif que cette porte reçoit ici, et il
//     ne touche pas la VRAIE appelante (`src/legacy/App.jsx:10797`, un
//     `<select>` qui ne propose que des maisons chargées, et `""` pour
//     l'Auszug — que ce banc garde sous mesure).
//
//  ③ `urlaubStornieren` — DÉFAUT RÉEL, ET IL EST INVERSÉ. La porte a DEUX
//     chemins. Le chemin DÉGÉNÉRÉ (aucune entrée au registre, une demande
//     de libération encore ouverte : un congé de week-end, ou un décompte
//     tombé sur un 401) sonne chez l'homme — `verwaltung/repository.js`,
//     commentaire « Gate Sweep ⑩ : L'HOMME DOIT L'APPRENDRE. Son conge est
//     annule : il retourne dans ses Schichten ». Le chemin NOMINAL — le
//     congé était VRAIMENT décompté, les jours reviennent au compte,
//     l'entrée quitte le registre, l'homme retourne dans ses Schichten —
//     trace (`spure`) et NE SONNE PAS. Celui qui a le moins à apprendre est
//     prévenu ; celui qui a le plus à apprendre ne l'est pas.
//
//  MÉTHODE. Les portes sont JOUÉES sur le magasin en mémoire (MEM/DEMO) et
//  les cloches relues dans le vrai dépôt de démo — c'est lui qui porte la
//  règle 19 (« réémettre à l'identique n'est pas émettre », armée par l'id).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { neueMeldungen as bancNeueMeldungen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { join } from "node:path";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const NOTIF = await import("../../modules/notifications/repository.js");
const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
const { koordinationRepository } = await import("../../modules/koordination/repository.js");
const { RACINE } = await import("../../../scripts/v10/lauf4/geste-schema.mjs");
const { FAKTEN } = await import("../../../scripts/v10/lauf4/kontrollen.mjs");

const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const zeile = (p, n) => lies(p).split("\n")[n - 1];

/** La CLÉ du jeu de données que l'instrument passe comme un id de maison. */
const SCHLUESSEL = "vt2609-uk-02";

const glocken = async (typen) => NOTIF.notificationsRepository.meldungenVomTyp(typen);

async function haus(name = "D3 Haus Nord") {
  return unterkunftRepository.anlegen({
    name, adresse: "Rosenstraße 14", plaetze: 4, kostenMonat: 1200,
    betten: ["B1", "B2", "B3", "B4"],
  }, "Wilfrid");
}

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  // La liste des avis de la DÉMO vit dans une variable de module, PAS dans
  // `S.MEM` : vider le magasin ne la vide pas. Sans ce retrait, les cloches
  // d'une clause fuient dans la suivante et tous les comptes sont faux.
  const alle = await glocken([]);
  await NOTIF.notificationsRepository.zurueckziehenAlle(alle.map((n) => n.id));
  expect(await glocken([])).toHaveLength(0);
  setVerlaufAkteur({ name: "Marek Wolf", rolle: "einsatzleiter" });
});

// ------------------------------------------------------------
//  ① `koordinationRepository.todoSpeichern` — PAS UN DÉFAUT
// ------------------------------------------------------------
describe("① todoSpeichern : la cloche part au PREMIER appel", () => {
  const GESTE = {
    clientRequestId: "r-vt2609-aufg-einsatzleiter-01", besitzerRolle: "einsatzleiter",
    besitzerName: null, titel: "Keine kritische Schicht unbestätigt",
    beschreibung: "Ziel vom 26.11.", prioritaet: "wichtig",
    deadline: "2026-12-01T00:00:00.000Z", mitwirkende: [], dateien: [],
    quelle: "zugewiesen", zugewiesenVon: "teamleiter",
  };

  it("le premier appel sonne chez le propriétaire désigné", async () => {
    await koordinationRepository.todoSpeichern({ ...GESTE });
    const g = await glocken(["aufgabe_zugewiesen"]);
    expect(g).toHaveLength(1);
    expect(g[0].an).toBe("dispo:einsatzleiter");
  });

  it("le REJEU du même clientRequestId n'ajoute PAS un second avis", async () => {
    const a = await koordinationRepository.todoSpeichern({ ...GESTE });
    const b = await koordinationRepository.todoSpeichern({ ...GESTE });
    expect(b.id).toBe(a.id);
    expect(await glocken(["aufgabe_zugewiesen"])).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ② `unterkunftRepository.tagSetzen` — L'INSTRUMENT, PAS LA PORTE
// ------------------------------------------------------------
describe("② tagSetzen : l'id du geste n'est pas un id de maison", () => {
  it("le geste de l'instrument passe bien la CLÉ du jeu de données", () => {
    expect(FAKTEN["unterkunftRepository.tagSetzen"].eingabe.unterkunftId).toBe(SCHLUESSEL);
  });

  it("LES DEUX LIGNES DE PREUVE : le monde rebâtit la maison avec un id NEUF", () => {
    // ① le monde du banc pose chaque maison par la porte `anlegen` et ne
    //    garde la clé que dans une table de correspondance : la clé du cahier
    //    ne désigne RIEN au monde.
    expect(zeile("src/__tests__/vt2609/welt/welt.js", 265))
      .toContain("ids.unterkuenfte[u.id] = neu.id");
    // ② le banc RÉSOUT désormais la maison avant d'appeler — l'adaptateur
    //    posé au train 81 (socle `c925412a2`) est arrivé à la même lecture,
    //    dans ses mots : « Les six gestes nomment la maison par la clef du
    //    cahier, qui ne désigne rien au monde : la porte sortait l'homme de
    //    partout, VERS RIEN, et sans lever ». C'est la confirmation du
    //    verdict de ce banc par une main qui ne l'avait pas lu, et c'est
    //    dans l'INSTRUMENT qu'elle a été posée.
    const auf = lies("scripts/v10/lauf4/banc/aufrufer.mjs");
    expect(auf).toContain('"unterkunftRepository.tagSetzen": async (eingabe, ctx) =>');
    expect(auf).toContain("qui ne désigne rien au monde");
    expect(auf).toMatch(/hausDes\(\{ unterkunftId: e\.unterkunftId \}, "Unterkunft"\)/);
  });

  it("joué avec la CLÉ, la porte REFUSE par son nom — et rien ne sonne", async () => {
    // AVANT la correction : la porte rendait `[]` en silence, écrivait quand
    // même « tag_gesetzt » au journal, et c'est CE silence que le banc du
    // Vollunternehmenstest lisait « aucun avis n'est parti ».
    await haus();
    await expect(unterkunftRepository.tagSetzen(
      { maId: null, name: "Tobias Reim", datum: "2026-11-27", unterkunftId: SCHLUESSEL },
      "Einsatzleitung")).rejects.toThrow("Unterkunft nicht gefunden.");
    expect(await glocken(["unterkunft_belegung_ohne_konto"])).toHaveLength(0);
  });

  it("LE TÉMOIN CONTRAIRE : avec le VRAI id, les trois cloches partent", async () => {
    const u = await haus();
    const schritte = await unterkunftRepository.tagSetzen(
      { maId: null, name: "Tobias Reim", datum: "2026-11-27", unterkunftId: u.id },
      "Einsatzleitung");
    expect(schritte).toEqual([{ aktion: "tag_gesetzt", haus: u.name }]);
    const g = await glocken(["unterkunft_belegung_ohne_konto"]);
    expect(g.map((n) => n.an).sort()).toEqual([
      "dispo:einsatzleiter", "dispo:unterkunft", "dispo:verwaltung",
    ]);
  });

  it("un homme QUI A UN COMPTE ne fait sonner personne — la porte n'est pas bavarde", async () => {
    const u = await haus();
    await unterkunftRepository.tagSetzen(
      { maId: "m10", name: "Tobias Reim", datum: "2026-11-27", unterkunftId: u.id },
      "Einsatzleitung");
    expect(await glocken(["unterkunft_belegung_ohne_konto"])).toHaveLength(0);
  });

  it("LE DÉFAUT DE LA PORTE : une maison introuvable n'écrit plus « tag_gesetzt »", async () => {
    await haus();
    await expect(unterkunftRepository.tagSetzen(
      { maId: null, name: "Tobias Reim", datum: "2026-11-27", unterkunftId: SCHLUESSEL },
      "Einsatzleitung")).rejects.toThrow("Unterkunft nicht gefunden.");
    const lignes = (await verlaufListe("unterkunft")) || [];
    expect(lignes.filter((l) => l.aktion === "tag_gesetzt")).toEqual([]);
  });

  it("l'AUSZUG du jour reste possible : sans maison, le jour se RETIRE", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { maId: "m10", name: "Tobias Reim", von: "2026-11-26", bis: "2026-11-28" },
      "Einsatzleitung");
    const schritte = await unterkunftRepository.tagSetzen(
      { maId: "m10", name: "Tobias Reim", datum: "2026-11-27", unterkunftId: null },
      "Einsatzleitung");
    expect(schritte.map((s) => s.aktion)).toEqual(["umgezogen"]);
  });

  it("la porte EXIGE toujours la date, et c'est son seul autre refus", async () => {
    await expect(unterkunftRepository.tagSetzen(
      { maId: null, name: "Tobias Reim", datum: "", unterkunftId: null }, "Einsatzleitung"))
      .rejects.toThrow("Datum ist Pflicht.");
  });
});

// ------------------------------------------------------------
//  ③ `verwaltungRepository.urlaubStornieren` — LE DÉFAUT INVERSÉ
// ------------------------------------------------------------
describe("③ urlaubStornieren : le chemin NOMINAL ne prévenait pas l'homme", () => {
  const MA = "m15";
  const ANTRAG = "vt2609-urlaub-m15-2026-11-30";
  const GRUND = "Urlaub auf den falschen Antrag verbucht";

  const storno = () => verwaltungRepository.urlaubStornieren(
    { maId: MA, antragId: ANTRAG, akteur: "Bettina Rau", grund: GRUND });

  async function verbucht() {
    const r = await verwaltungRepository.urlaubVerbuchen(
      { maId: MA, antragId: ANTRAG, von: "2026-12-07", bis: "2026-12-09", akteur: "Bettina Rau" });
    expect(r.tage).toBeGreaterThan(0);
    return r;
  }

  it("le congé décompté est bien au registre avant le storno", async () => {
    const r = await verbucht();
    expect(r.konto.gebuchteAntraege[ANTRAG]).toBeTruthy();
  });

  it("LE DÉFAUT : le storno d'un congé DÉCOMPTÉ sonne chez l'homme", async () => {
    await verbucht();
    const r = await storno();
    expect(r.tage).toBeGreaterThan(0);
    const g = await glocken(["urlaub_storniert"]);
    expect(g).toHaveLength(1);
    expect(g[0].an).toBe("ma:" + MA);
  });

  it("l'avis porte l'id DÉTERMINISTE de l'Antrag — rejouer remplace", async () => {
    await verbucht();
    await storno();
    const g = await glocken(["urlaub_storniert"]);
    expect(g[0].id).toBe(`urlaub-storno:${ANTRAG}`);
    expect(g[0].text).toContain(GRUND);
  });

  it("LE TÉMOIN CONTRAIRE : le chemin DÉGÉNÉRÉ sonnait déjà, lui", async () => {
    // Aucune entrée au registre, mais une demande de libération ouverte :
    // c'est le cas du congé de week-end, ou du décompte tombé sur un 401.
    const S0 = await S.sGet("state:verwaltung", null);
    await S.sSet("state:verwaltung", {
      ...(S0 || {}),
      urlaubFreigaben: { [ANTRAG]: { status: "offen", von: "2026-12-05", bis: "2026-12-06" } },
    });
    const r = await storno();
    expect(r.tage).toBe(0);
    const g = await glocken(["urlaub_storniert"]);
    expect(g).toHaveLength(1);
    expect(g[0].an).toBe("ma:" + MA);
  });

  it("deux storni DU MÊME Antrag ne laissent qu'UN avis (règle 19)", async () => {
    await verbucht();
    await storno();
    const zweite = await storno();
    expect(zweite.schon).toBe(true);
    expect(await glocken(["urlaub_storniert"])).toHaveLength(1);
  });

  it("le motif reste OBLIGATOIRE : sans lui, rien ne part", async () => {
    await verbucht();
    await expect(verwaltungRepository.urlaubStornieren(
      { maId: MA, antragId: ANTRAG, akteur: "Bettina Rau", grund: "  " }))
      .rejects.toThrow("Grund ist Pflicht");
    expect(await glocken(["urlaub_storniert"])).toHaveLength(0);
  });

  it("la trace du compteur reste, en plus de l'avis (n°210)", async () => {
    await verbucht();
    await storno();
    const lignes = (await verlaufListe("verwaltung")) || [];
    expect(lignes.some((l) => l.aktion === "urlaub_storniert")).toBe(true);
  });
});

// ------------------------------------------------------------
//  ④ LA FORME ⑦ DE FAUSSE ACCUSATION NE S'APPLIQUE PAS ICI — MESURÉ AVEC LE
//     CODE DU CONTRÔLE LUI-MÊME.
//
//  La coordination a relayé une septième forme, mesurée par D2 : **le
//  contrôle compte les avis par IDENTIFIANT NEUF, et un avis remplacé garde
//  son identifiant.** `scripts/v10/lauf4/banc/sandkasten.mjs:152-155` :
//
//      const alt = new Set((vor.meldungen || []).map((n) => n && n.id));
//      return (nach.meldungen || []).filter((n) => n && !alt.has(n.id));
//
//  Une porte qui REMPLACE sa cloche sur la même clef — ce que la maison fait
//  exprès, pour qu'un avis ne survive pas au fait qu'il annonce — ne fait
//  donc rien entrer dans ce filtre, et le contrôle conclut « aucun avis n'est
//  parti ». Satisfaire un tel contrôle serait un RECUL de l'app : il faudrait
//  une seconde cloche par mois et par destinataire, et deux avis qui se
//  contredisent dans la même boîte.
//
//  CE BANC MESURE SI LE PIÈGE S'APPLIQUE À `urlaubStornieren`, et la réponse
//  est NON, deux fois :
//    · l'identifiant `urlaub-storno:<antragId>` n'est porté par AUCUN avis
//      antérieur — il n'existe qu'à la fabrique de ce fichier ; le seul autre
//      identifiant de la maison bâti sur un `antragId` est
//      `einsatz-freigabe:<antragId>`, un autre préfixe ;
//    · joué avec le filtre du banc RECOPIÉ ICI MOT POUR MOT, l'avis est VU.
//
//  Et le critère que la coordination donne elle-même pour trancher est
//  satisfait : « si elle émet vraiment sans rien, c'est un vrai défaut ».
//  AVANT le correctif, le chemin nominal n'émettait RIEN DU TOUT — ce sont
//  les quatre clauses rouges de la section ③, mesurées à zéro cloche. Ce
//  n'était pas une cloche remplacée et invisible : c'était l'absence.
// ------------------------------------------------------------
describe("④ la forme ⑦ (l'avis remplacé que le contrôle ne voit pas)", () => {
  const MA = "m15";
  const ANTRAG = "vt2609-urlaub-m15-2026-11-30";

  /* 15.10.2026 · RÉ-MESURÉ SUR L'ARBRE FUSIONNÉ (socle `8a7c0a57e`).
   *  Cette section RECOPIAIT le filtre du banc et prouvait la copie par deux
   *  citations littérales. Le filtre a changé depuis — et il a changé DANS LE
   *  SENS de cette section : il ne compare plus des ids dans un `Set`, il tient
   *  une `Map` et REND l'avis dont le contenu a bougé sous le même id, marqué
   *  `wieder: true`. Mes deux citations sont donc tombées, et elles avaient
   *  raison de tomber.
   *
   *  LA RÉPARATION N'EST PAS UNE CITATION NEUVE : le filtre n'est plus recopié,
   *  il est IMPORTÉ. Un motif se capture, il ne se recopie pas — une copie
   *  vieillit en silence, un import ne peut pas mentir. */
  const neueMeldungen = (vor, nach) => bancNeueMeldungen({ meldungen: vor }, { meldungen: nach });

  it("le filtre du banc n'est plus recopié mais IMPORTÉ, et il voit désormais l'avis REMPLACÉ", () => {
    const avant = [{ id: "urlaub-storno:x", typ: "urlaub_storniert", titel: "Urlaub storniert", text: "A" }];
    // même id, même contenu : invisible — c'est ce qui faisait la forme ⑦.
    expect(neueMeldungen(avant, [{ ...avant[0] }])).toEqual([]);
    // même id, contenu CHANGÉ : vu, et nommé « wieder ».
    const bouge = neueMeldungen(avant, [{ ...avant[0], text: "B" }]);
    expect(bouge).toHaveLength(1);
    expect([bouge[0].id, bouge[0].wieder]).toEqual(["urlaub-storno:x", true]);
    // un id neuf reste vu, comme avant.
    expect(neueMeldungen(avant, [...avant, { id: "autre", typ: "x" }]).map((n) => n.id)).toEqual(["autre"]);
  });

  it("l'identifiant de cet avis n'est porté par AUCUN avis antérieur de la maison", () => {
    const vw = lies("src/modules/verwaltung/repository.js");
    // une seule source pour ce préfixe : la fabrique de ce fichier.
    expect((vw.match(/urlaub-storno:/g) || [])).toHaveLength(1);
    // et l'autre identifiant bâti sur un antragId porte un AUTRE préfixe.
    expect(vw).toContain("einsatz-freigabe:${antragId}");
  });

  it("JOUÉ AVEC LE FILTRE DU BANC : l'avis est VU — la forme ⑦ ne s'applique pas", async () => {
    await verwaltungRepository.urlaubVerbuchen({ maId: MA, antragId: ANTRAG,
      von: "2026-12-07", bis: "2026-12-09", akteur: "Bettina Rau" });
    const vor = await glocken([]);
    await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: ANTRAG,
      akteur: "Bettina Rau", grund: "Urlaub auf den falschen Antrag verbucht" });
    const nach = await glocken([]);
    const neuf = neueMeldungen(vor, nach);
    expect(neuf.map((n) => n.typ)).toContain("urlaub_storniert");
    expect(neuf.find((n) => n.typ === "urlaub_storniert").id)
      .toBe(`urlaub-storno:${ANTRAG}`);
  });

  it("et le décompte qui précède ne pose AUCUNE cloche : la boîte est vide avant", async () => {
    // C'est ce qui rend le filtre du banc innocent ici : il n'y a rien à
    // remplacer. S'il y avait eu un avis sous ce même id, le piège mordrait.
    await verwaltungRepository.urlaubVerbuchen({ maId: MA, antragId: ANTRAG,
      von: "2026-12-07", bis: "2026-12-09", akteur: "Bettina Rau" });
    expect(await glocken([])).toHaveLength(0);
  });
});

// ============================================================
//  ⑥ 15.10.2026 — LA CITATION QUI DÉRIVE, CORRIGÉE CHEZ MOI.
//
//  La coordination m'a reprise sur un chiffre que je lui avais répété sans
//  ouvrir le fichier : `meldungUnveraendert` « notifications/repository.js
//  ~l.295 ». La 295 est VIDE. Vérifié ici à la source : la déclaration est à
//  la 319, `NICHT_VERGLEICHEN` à la 318, et elle est employée aux 280, 820,
//  899. C'est la PREMIÈRE forme de fausse accusation — une citation qu'on se
//  passe de main en main sans l'ouvrir — appliquée à moi-même.
//
//  ET MON PREMIER COMPTE ÉTAIT FAUX AUSSI, par la faute exacte que la
//  coordination venait de nommer : « un comptage au TEXTE sur une structure
//  bâtie en morceaux rend un paragraphe, pas une population ». J'avais
//  annoncé QUATRE porteurs du `l.295` en comptant avec une expression
//  régulière LIGNE À LIGNE — qui ne voit pas une citation coupée par le
//  retour à la ligne du commentaire. `kraftstoff/logic.js:641-642` écrit
//  « (notifications/repository.js » puis « l.295) » : invisible à ce
//  comptage. Recompté sur le TEXTE RECOUSU (la clause ③ ci-dessous le fait,
//  et c'est elle qui tient le chiffre) : SEPT citations numérotées de
//  `notifications/repository.js` dans `src/`, là où mon comptage ligne à
//  ligne en voyait six. QUATRE portent le `l.295` périmé, DEUX sont à moi
//  (corrigées), et la septième a dérivé sur d'autres lignes :
//
//   · `unterkunft/logic.js:1493`            — à moi, CORRIGÉ (295→319,
//     883→907, 869→893, 889→914), les quatre voisins de la même phrase
//     ayant dérivé ensemble ;
//   · `unterkunft/components/UnterkunftUebersicht.jsx:441-442` — à moi,
//     CORRIGÉ (869→893, 889→914). Celui-là, je ne l'avais même pas vu au
//     premier passage : c'est le comptage recousu qui l'a trouvé. Son
//     troisième chiffre, « 60 jours par défaut, l.297 », est JUSTE — il
//     désigne sa propre ligne 297, vérifié avant de n'y pas toucher ;
//   · `kraftstoff/logic.js:641-642` et `:689`, `abwesenheit/logic.js:328`,
//     `notifications/__tests__/n453…:13` — les quatre porteurs du `l.295`,
//     pas à moi : constat ;
//   · `verlauf/__tests__/aktionen-balayage.js:34` — la septième, dérivée
//     ailleurs : elle donne `markUngelesen` / `quittungZuruecknehmen` aux
//     l.541/l.552 quand la source les met aux **570** et **581**. Pas à
//     moi : constat.
//
//  CE BANC TIENT LE RÉSULTAT : si un de mes quatre numéros bouge, ou si un
//  fichier de MON domaine se remet à citer un numéro périmé, c'est ici que
//  je l'apprends — et la citation ne repart pas fausse.
// ============================================================
describe("⑥ la citation de `meldungUnveraendert` est celle de la source", () => {
  const NOTIF = lies("src/modules/notifications/repository.js").split("\n");
  const UKL = lies("src/modules/unterkunft/logic.js").split("\n");
  const ligne = (n) => NOTIF[n - 1];

  it("la déclaration est à la 319, et la 295 est vide", () => {
    expect(ligne(319)).toContain("export function meldungUnveraendert(alt, neu)");
    expect(ligne(318)).toContain("const NICHT_VERGLEICHEN");
    expect((ligne(295) || "").trim(), "la 295 ne porte rien").toBe("");
  });

  it("et les trois chiffres voisins disent ce que mon commentaire affirme", () => {
    expect(ligne(907), "sendeAlle réécrit state:notifv2").toContain("await sSet(KV_NOTIF_V2_KEY, await kuerzen(aktuell))");
    expect(ligne(893), "l'entrée repart avec un created_at neuf").toContain("created_at: new Date().toISOString()");
    expect(ligne(914), "et une ligne part au Verlauf").toContain('aktion: "notifications_gesendet"');
  });

  it("mon fichier porte ces quatre chiffres, et plus le périmé", () => {
    const bloc = UKL.slice(1492, 1496).join("\n");
    expect(bloc).toContain("notifications/repository.js l.319");
    expect(bloc).toContain("(l.907)");
    expect(bloc).toContain("(l.893)");
    expect(bloc).toContain("(l.914)");
    expect(bloc, "le chiffre périmé a disparu de chez moi").not.toContain("l.295");
  });

  // ③ LE COMPTAGE RECOUSU — la leçon de la coordination, exécutable.
  //    Les commentaires de la maison coupent leurs citations au retour à la
  //    ligne. Un comptage ligne à ligne rend donc un PARAGRAPHE, pas une
  //    population : c'est ainsi que j'ai annoncé quatre porteurs là où il y
  //    en a cinq. On recoud le texte avant de compter, et on compare les
  //    deux comptes — l'écart EST la preuve de la faute.
  const sources = () => {
    const out = [];
    const marche = (dir) => {
      for (const e of readdirSync(join(RACINE, dir), { withFileTypes: true })) {
        const rel = `${dir}/${e.name}`;
        if (e.isDirectory()) marche(rel);
        else if (/\.jsx?$/.test(e.name)) out.push(rel);
      }
    };
    marche("src");
    return out;
  };
  const MIEN = /^src\/modules\/(unterkunft|verwaltung|material|fuhrpark|koordination)\//;
  const CITATION = /notifications\/repository\.js\s*(?:\/\/\s*)?l\.(\d+)/g;
  const recoudre = (s) => s.replace(/\n\s*\/\/\s*/g, " ").replace(/[ \t]+/g, " ");

  it("③ recousu, il y a SEPT citations numérotées — ligne à ligne on en voyait six", () => {
    let recous = 0, parLigne = 0;
    for (const f of sources()) {
      const brut = lies(f);
      if (f.includes("d3-04-avis-qui-ne-part-pas")) continue;   // ce banc parle d'eux
      recous += [...recoudre(brut).matchAll(CITATION)].length;
      for (const l of brut.split("\n")) parLigne += [...l.matchAll(CITATION)].length;
    }
    expect(recous, "la population, mesurée sur le texte recousu").toBe(7);
    expect(parLigne, "et ce que voyait mon comptage ligne à ligne").toBe(6);
    // L'écart, c'est `kraftstoff/logic.js:641-642`, coupée en deux.
    expect(recous - parLigne).toBe(1);
  });

  it("④ et dans MON domaine, plus aucun numéro périmé", () => {
    const miens = [];
    for (const f of sources()) {
      if (!MIEN.test(f)) continue;
      for (const m of recoudre(lies(f)).matchAll(CITATION)) miens.push([f, +m[1]]);
    }
    // Deux sites, les deux corrigés, et chaque numéro dit ce qu'il prétend.
    // (Un seul numéro par site porte le préfixe du fichier ; ses voisins de
    //  la même phrase sont nus — la clause ② ci-dessus les tient.)
    expect(miens.length, "deux citations numérotées chez moi").toBe(2);
    const JUSTES = { 319: "export function meldungUnveraendert(alt, neu)",
      893: "created_at: new Date().toISOString()",
      907: "await sSet(KV_NOTIF_V2_KEY, await kuerzen(aktuell))",
      914: 'aktion: "notifications_gesendet"' };
    for (const [f, n] of miens) {
      expect(JUSTES[n], `${f} cite la ligne ${n} — périmée ?`).toBeTruthy();
      expect(NOTIF[n - 1]).toContain(JUSTES[n]);
    }
  });
});
