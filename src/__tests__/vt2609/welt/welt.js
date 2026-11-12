// ============================================================
//  VT2609 · LE MONDE — `weltBauen()` — le cahier V10 complet sur 14 jours
//
//  docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md : 15 Mitarbeiter (M01…M15,
//  six langues, cinq fonctions chacun), 7 Baustellen (189 300 € d'Erlös),
//  8 Fahrzeuge, 4 Unterkünfte, 8 articles de Material, les sept sources de
//  Kosten, 15 profils. Le sol est GÉNÉRÉ (generieren.mjs → datensatz.json) ;
//  ce module le bâtit dans MEM par les PORTES de la maison, exactement comme
//  welt.js de VT10F, dont il reprend la règle : jamais un `sSet` direct sur
//  une clef métier, hors les deux exceptions nommées de VT-LNS
//  (`state:finanzen` via la GARDE du Statistiker, `state:nachweis` pour le
//  Vormonat AZK) et la troisième de VT10F (`state:ist`, dans kalender.js).
//
//  CE QUE `weltBauen()` POSE : le STOCK — Stammdaten, dossiers Pflicht,
//  congés, véhicules et permis, logements et leurs répartitions par
//  Baustelle, inventaire, Kosten saisies (Verwaltung, Statistiker en direct
//  et en « aufteilen »), les Rechnungen de l'acte 1, la Konfig du Lohn, le
//  Vormonat AZK.
//  CE QU'IL NE POSE PAS : le MOUVEMENT — Schichten, Bestätigungen, Ist,
//  absences, Büro, sorties de Material et ce qu'il en advient, chaînes de
//  carburant, Vorschüsse, Kfz-Kosten et leur affectation, les Rechnungen
//  de l'acte 3 (B03 Nachtrag, B05 d'abord absente, B07 après le storno
//  refusé). Tout cela a une DATE : kalender.js le joue.
//
//  IDEMPOTENT : deux appels rendent le même monde.
// ============================================================
import { vi } from "vitest";
import { DATENSATZ as SOL_ENTFALTEN } from "./entfalten.js";
import { MEM, sGet, sSet, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { stammdatenSchreiben, lohnsaetzeVergessen } from "../../../lib/lohnsaetze.js";
import { normSd } from "../../../lib/lohn.js";
import { setBestaetigungsTor } from "../../../lib/woche.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { lohnRepository } from "../../../modules/lohn/repository.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { unterkunftRepository, unterkunftZuordnungRepository } from "../../../modules/unterkunft/repository.js";
import { materialRepository } from "../../../modules/material/repository.js";

// 11.10.2026 · LAUF 4 — UN SEUL SOL EN MÉMOIRE. Depuis le 08.10, `entfalten.js` lisait
// datensatz.json de son côté (pour les sondes hors vitest), et ce module du sien : deux objets pour
// un fichier. La dérivation « ausgleich » remet à zéro les Ausgleich et les deltas dans le
// calendrier de CE module, puis rejoue le monde par `kalenderEntfalten`, qui lisait L'AUTRE : elle
// mesurait le monde déjà résolu, trouvait des écarts nuls et ne refermait plus aucune cellule. Les
// cinq commandes de WELT.md ne re-dérivaient plus l'oracle depuis ce jour-là (mesuré le 11.10 sur
// origin/v2-socle). Ce module prend donc le sol que `entfalten.js` a lu : un fichier, un objet.
export const DATENSATZ = SOL_ENTFALTEN;
/** Le jour par jour des 14 jours — dans le sol, exporté d'ici. */
export const KALENDER = DATENSATZ.kalender;
/** Les trois actes du cahier (BB) — le temps métier. */
export const PHASEN = DATENSATZ.phasen;
export const phaseBis = (id) => (PHASEN.find((p) => p.id === id) || {}).bis || DATENSATZ.periode.bis;
/** Les trois Leistungsabschnitte des LN (AE). */
export const ABSCHNITTE = DATENSATZ.abschnitte;

export const NACHWEIS_KEY = "state:nachweis";
export const FINANZ_KEY = "state:finanzen";

/** Les acteurs — les quinze profils du cahier et les quinze hommes. */
export const AKTEURE = Object.freeze(Object.fromEntries([
  ...DATENSATZ.profile
    .filter((p) => p.drole !== "mitarbeiter")
    .map((p) => [p.id, { name: p.name, drole: p.drole, email: p.email }]),
  ["sakra", (() => {
    const p = DATENSATZ.profile.find((x) => x.drole === "mitarbeiter");
    return { name: p.name, drole: "mitarbeiter", email: p.email, maId: p.maId };
  })()],
  ["ma", Object.fromEntries(DATENSATZ.mitarbeiter.map((m) =>
    [m.id, { name: m.name, drole: "mitarbeiter", maId: m.id }]))],
]));

export async function alsAkteur(akteur, fn) {
  setVerlaufAkteur({ name: akteur.name, drole: akteur.drole });
  try { return await fn(); }
  finally { setVerlaufAkteur(null); }
}

export const baustelleVon = (key) => {
  const k = String(key || "").trim();
  const K = k.toUpperCase();
  return DATENSATZ.baustellen.find((b) =>
    b.key === k || b.key.toUpperCase() === K
    || b.name === k || b.name.toUpperCase() === K
    || b.anr === k) || null;
};
export const baustelleName = (key) => (baustelleVon(key) || {}).name || key;
/** 31.10.2026 · K1-M16-BAU — les hommes que la fenêtre EMBAUCHE (`woche3.einstellung.mitarbeiter`,
 *  M16) : hors des quinze du J0, donc hors de `mitarbeiter` et de tout ce que le sol bâtit, mais un
 *  nom et un compte du monde. Leur fiche, c'est le geste d'embauche qui la pose dans le monde joué. */
export const EINGESTELLT = Object.freeze([(DATENSATZ.woche3 && DATENSATZ.woche3.einstellung || {}).mitarbeiter].filter(Boolean));
export const maVon = (id) => {
  const k = String(id || "").trim();
  const K = k.toLowerCase();
  const passt = (m) => m.id === k || m.id === K || m.name === k || m.testRolle === k
    || String(m.testRolle).toLowerCase() === K;
  return DATENSATZ.mitarbeiter.find(passt) || EINGESTELLT.find(passt) || null;
};
/** Le taux effectif d'un homme sur une fonction — la lecture du DATENSATZ, pas du moteur. */
export const satzVon = (maId, funktion) => {
  const m = maVon(maId);
  const code = String(funktion || "").split(" ")[0];
  const zusatz = m.zusaetze && m.zusaetze[code] != null ? +m.zusaetze[code] : (+DATENSATZ.funktionsZusaetze[code] || 0);
  return Math.round((m.grundlohn + zusatz) * 100) / 100;
};

export function stammdatenBauen() {
  const loehne = {};
  for (const m of DATENSATZ.mitarbeiter) {
    const rec = { std: m.grundlohn };
    // Le barème INDIVIDUEL par code (Bloc 11, l'exemple de Lili) : M09 et M13 y gagnent un second taux.
    if (m.zusaetze && Object.keys(m.zusaetze).length) rec.zusaetze = { ...m.zusaetze };
    loehne[m.id] = rec;
  }
  return {
    mitarbeiter: DATENSATZ.mitarbeiter.map((m) => ({
      id: m.id, name: m.name, personalnr: m.personalnr,
      vertrag: m.vertrag, steuerklasse: m.steuerklasse,
      sprache: m.sprache, funktionen: [...m.funktionen],
      // 11.09.2026 (campagne VT2609) — LE POINT DE DÉPART S'APPELLE `start`.
      //  Le monde écrivait `adresse` et `startpunkt` ; l'application, elle, ne
      //  lit QUE `m.start` : la colonne « Startpunkt » des Stammdaten y écrit
      //  (App.jsx), et c'est ce champ que lisent la matrice des trajets, le
      //  covoiturage (`startpunktVon`) et l'étape « Von wo startest du » de
      //  la demande de carburant. Résultat mesuré à l'écran sur six comptes :
      //  l'adresse de départ arrivait toujours vide, jamais préremplie. Ce
      //  n'était pas un défaut de l'application, c'était le nom du champ.
      start: m.startpunkt, adresse: m.startpunkt, startpunkt: m.startpunkt,
    })).concat(
      // 11.10.2026 · LAUF 4 : les 105 autres fiches du staging, ANONYMES (sol : stagingPersonen).
      // Pas de Stundenlohn (le staging n'en porte que dix-huit) : rien ne les paie.
      ((DATENSATZ.stagingPersonen && DATENSATZ.stagingPersonen.personen) || []).map((p) => ({
        id: p.id, name: p.name, personalnr: p.personalnr, funktionen: [...p.funktionen],
        ...(p.elbaId ? { elbaId: p.elbaId } : {}),
      }))),
    kunden: [...new Set(DATENSATZ.baustellen.map((b) => b.kunde))],
    loehne,
    funktionsZusaetze: { ...DATENSATZ.funktionsZusaetze }, zuschlagBasisAb: "2099-01-01", lnAbgleichAb: "aus",   // 04.11.2026 · LN-ABGLEICH : ce monde est calibré (oracle dérivé, cahier au centime) sur la base d'AVANT — Satz avec Funktionszusatz ; il garde ce réglage, comme une maison qui n'a pas encore basculé (lib/lohn.js#zuschlagBasisAm)
    zuschlaege: {
      regeln: DATENSATZ.zuschlaege.regeln.map((r) => ({ ...r })),
      feiertage: [...DATENSATZ.zuschlaege.feiertage],
    },
    vma: { ...DATENSATZ.vma },
    nachweisSaetze: { ...DATENSATZ.nachweisSaetze },
    baustellenAdr: Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.name, b.adresse])),
    dokumentRegel: DATENSATZ.regeln.dokumentRegel,
  };
}

/** Les Stammdaten BRUTES du magasin (sans normalisation) : la variante de K7 y ajoute une fiche. */
export async function stammdatenLesenRoh() {
  const [sd, ls] = await Promise.all([sGet("app:stammdaten", null), sGet("state:lohnsaetze", null)]);
  return { ...(sd || {}), ...(ls || {}) };
}

export async function stammdatenLesenNorm() {
  const [sd, ls] = await Promise.all([sGet("app:stammdaten", null), sGet("state:lohnsaetze", null)]);
  return normSd({ ...(sd || {}), ...(ls || {}) });
}

// ------------------------------------------------------------
//  LE JOUR DU MONDE (J0) — et pourquoi la pose du SOL s'y attache
// ------------------------------------------------------------
//  31.10.2026 · train r363.4s — WELT ÄLTER ALS REP.1 (`cf332e112`, décision
//  de l'Inhaber « REP.1 an beiden Zuordnungstüren », mergée dans le train) :
//  le SOL de VT2609 a été semé quand la porte de la Zuordnung ne demandait
//  pas encore le TÜV. Deux de ses huit véhicules portent un TÜV qui expire
//  DANS la fenêtre, et ce n'est pas un oubli, c'est du contenu :
//    · `vt2609-fz-04` SB-VT 2604, `tuevBis 2026-12-03`, `tuevAblauf: true`
//      → chaîne T10 ⑤ du Drehbuch, ancre `fuhrpark-tuev` (le Kraftstoff
//        REFUSE la demande nr 29 en nommant le TÜV) ;
//    · `vt2609-fz-07` KL-VT 2607, `tuevBis 2026-12-07`, `nachuntersuchung:
//      true` → chaîne T10 ⑥, ancre `fuhrpark-nachuntersuchung` ;
//    · `drehbuch.mjs#tuevHaelt` filtre les trajets sur ces deux dates.
//  Les repousser casserait deux chaînes nommées et deux ancres. On ne touche
//  donc NI la serrure (elle est juste, et entière), NI les dates du SOL.
//
//  CE QUI ÉTAIT FAUX, c'est que `weltBauen()` posait son stock contre
//  l'horloge AMBIANTE. `beforeAll` la met une fois sur J0, puis kalender.js
//  la pousse jusqu'au 16.12 et dans la semaine du nouvel Auftrag ; tout
//  REBÂTI après ce point (les mondes « rejoué au 30.11 / 05.12 / 09.12 »,
//  et « weltBauen() est idempotent ») posait le stock un jour où le TÜV de
//  `fz-04` est VRAIMENT périmé. L'étape ⑤ jetait, la pose s'arrêtait AVANT
//  l'étape ⑥, et c'est pourquoi on lisait `belegungen: 0` au lieu de `10` :
//  ce sont les belegungen des UNTERKÜNFTE, pas des véhicules. Sur la base
//  `0f1b13f0c` la serrure n'existait pas, donc rebâtir à n'importe quelle
//  heure passait.
//
//  Le stock est daté : permis `gueltigBis`, documents `ablaufAm`, Kosten,
//  Rechnungen — tout porte sa date en clair. La seule chose qui lisait un
//  « maintenant » À TRAVERS UNE PORTE DE PRODUCTION était la serrure du TÜV.
//  C'est donc l'étape ⑤ — et elle seule — qui s'attache au JOUR DU MONDE,
//  puis rend l'horloge. Un « aujourd'hui » réel ne peut plus y entrer.
//
//  POURQUOI PAS TOUTE LA POSE : mesuré, pas supposé. Attacher les neuf
//  étapes déplace `urlaubKonto.zugeordnetAm` (l. 284, `urlaubSpeichern`
//  horodate l'attribution) de « 2026-12-16 » à « 2026-09-23 », et l'oracle
//  porte le premier (`winterGesten["2027-01-04"].urlaub`) : ce champ est un
//  FAIT D'AUDIT que l'oracle observe à bon droit — le jour où la Verwaltung
//  a attribué —, pas une dépendance à réparer ici. L'oracle ne s'ajuste
//  pas ; c'est la portée de l'attache qui se règle sur lui. Résultat : pas
//  un octet de l'oracle ne bouge, et l'étape ⑤ devient indépendante de
//  l'heure. (Le piège de fuseau de ce même champ est déjà noté dans
//  messung.js, au-dessus de `urlaubOhneInstant`.)
//
/** J0 — le jour où le SOL est semé : « semis de septembre », stand
 *  « J0 · 2026-09-23 » de docs/AUTOPILOT/VT2609/WELT-D0-DUMP.json
 *  (generieren.mjs l'exige mot pour mot, l. 322). Jamais `new Date()`. */
export const WELT_J0 = "2026-09-23";

/** L'instant de la pose : minuit LOCAL du J0 — exactement ce que pose
 *  `vi.useFakeTimers({ now: new Date(2026, 8, 23) })` des bancs. On construit
 *  la date par ses TROIS NOMBRES (pas par `Date.parse` d'un ISO, qui serait
 *  lu en UTC) ; `berlinTag` reste le seul chemin vers un jour calendaire. */
function j0Uhr() {
  const [j, m, t] = WELT_J0.split("-").map(Number);
  return new Date(j, m - 1, t);
}

/** Pose `fn` au JOUR DU MONDE, puis rend l'horloge telle qu'elle était.
 *  Hors banc (scripts .mjs sans faux timers) on les installe le temps de la
 *  pose et on les retire : le monde est le même des deux côtés. */
async function amWelttag(fn) {
  const falsch = vi.isFakeTimers();
  const vorher = falsch ? new Date() : null;
  if (falsch) vi.setSystemTime(j0Uhr());
  else vi.useFakeTimers({ now: j0Uhr(), toFake: ["Date"] });
  try {
    return await fn();
  } finally {
    if (falsch) vi.setSystemTime(vorher);
    else vi.useRealTimers();
  }
}

// ------------------------------------------------------------
//  LE MONDE
// ------------------------------------------------------------
export async function weltBauen() {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
  if (_resetDemo) _resetDemo();
  lohnsaetzeVergessen();
  setBestaetigungsTor(null);
  // 11.10.2026 · LAUF 4 : les taux à date d'effet sont un état de MODULE (lib/lohn.js#setLohnSdAm),
  // que vider MEM ne vide pas. Un banc qui en pose (la variante `satzDatiert` de l'oracle) les
  // laisserait au monde suivant, qui paierait M03 et M08 au taux d'un autre monde. Relire le magasin
  // vide les remet à rien : même geste que l'app au démarrage.
  await lohnRepository.konditionen();

  const ids = {
    mitarbeiter: {}, baustellen: {}, profile: {},
    dokumente: [], fahrzeuge: {}, unterkuenfte: {}, unterkunftZuordnungen: [], artikel: {},
    kosten: [], eigeneKosten: [], rechnungen: [],
  };
  for (const m of DATENSATZ.mitarbeiter) ids.mitarbeiter[m.id] = m.id;
  for (const b of DATENSATZ.baustellen) ids.baustellen[b.key] = b.name;
  for (const p of DATENSATZ.profile) ids.profile[p.id] = p.drole;

  // ② les Stammdaten des quinze — par la porte de la paie.
  await alsAkteur(AKTEURE.master, async () => {
    await stammdatenSchreiben(stammdatenBauen(), {
      schreiben: async (k, v) => { await sSet(k, v); return true; },
      drole: "master",
    });
  });

  // ③ le régime documentaire (décision 13) : tous les types Pflicht, une pièce
  //    contrôlée par homme et par type ; les pièces qui expirent EXPRÈS sont
  //    nommées dans le sol (M06 le 30.09 — la graine de la chaîne C2 et de la
  //    Klärung « Dokument » —, M12 le 04.10, pour le seuil J-7 dans la fenêtre).
  const D = DATENSATZ.dokumente;
  await alsAkteur(AKTEURE.verwaltung, async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    const uebersicht = await verwaltungRepository.uebersicht();
    for (const typ of uebersicht.dokumentTypen || []) {
      if (!typ.pflicht) await verwaltungRepository.dokumentTypPflichtUmschalten(typ.id, AKTEURE.verwaltung.name);
    }
    const typen = (await verwaltungRepository.uebersicht()).dokumentTypen || [];
    for (const m of DATENSATZ.mitarbeiter) {
      for (let i = 0; i < typen.length; i++) {
        const typ = typen[i];
        const ablauf = (D.ablaufend || []).find((a) => a.maId === m.id && a.typIndex === i);
        const dok = await verwaltungRepository.dokumentSpeichern({
          mitarbeiterId: m.id, typId: typ.id,
          ausgestelltAm: D.ausgestelltAm,
          ablaufAm: ablauf ? ablauf.ablaufAm : D.ablaufAm,
          fname: `${m.personalnr}-${typ.name}.pdf`,
          pruefung: { status: "geprueft", wer: AKTEURE.verwaltung.name },
        });
        ids.dokumente.push(dok.id);
      }
      await verwaltungRepository.urlaubSpeichern(m.id, { ...m.urlaubKonto }, AKTEURE.verwaltung.name);
    }
    // 12.10.2026 · LAUF 4 — LES SEPT PIÈCES QUI EXPIRENT CHEZ LES FICHES ÉTRANGÈRES (sol :
    // stagingPersonen.dokumentEcheancen, mesurées au staging). Elles seules : les 105 fiches
    // anonymes n'ont pas d'autre dossier, et le staging n'en porte pas d'autre qui expire dans la
    // fenêtre (`autres_pieces_dans_la_fenetre: 0`). Sans elles, le banc ne verrait pas les sept avis
    // `dokument_ablauf` que l'écran montrera, et la phase F les lirait comme des défauts.
    const typNachName = new Map(typen.map((t) => [t.name, t]));
    for (const e of (DATENSATZ.stagingPersonen && DATENSATZ.stagingPersonen.dokumentEcheancen) || []) {
      const typ = typNachName.get(e.type_piece);
      if (!typ) throw new Error(`le catalogue des types ne porte pas « ${e.type_piece} » (échéance ${e.fiche}) : `
        + `types lus : ${typen.map((t) => t.name).join(" | ")}`);
      const dok = await verwaltungRepository.dokumentSpeichern({
        mitarbeiterId: e.maId, typId: typ.id, ausgestelltAm: D.ausgestelltAm, ablaufAm: e.echeance,
        fname: `${e.fiche}-${typ.name}.pdf`, pruefung: { status: "geprueft", wer: AKTEURE.verwaltung.name },
      });
      ids.dokumente.push(dok.id);
    }
  });

  // ⑤ les HUIT Fahrzeuge, les permis des huit conducteurs, les Zuordnungen.
  //  AU JOUR DU MONDE (voir le bloc J0 plus haut) : `zuordnen` refuse un
  //  véhicule dont le TÜV est périmé LE JOUR DE LA POSE (REP.1, serrure
  //  entière), et deux des huit expirent dans la fenêtre — exprès, le
  //  Drehbuch s'appuie dessus. Sans l'attache, tout rebâti après le 03.12
  //  jetait ici et la pose s'arrêtait avant l'étape ⑥.
  await amWelttag(() => alsAkteur(AKTEURE.fuhrpark, async () => {
    for (const f of DATENSATZ.fahrzeuge) {
      const fz = await fuhrparkRepository.speichern({ ...f, rolle: "fuhrpark" });
      ids.fahrzeuge[f.id] = fz.id;
    }
    for (const z of DATENSATZ.fahrzeugZuordnung || []) {
      const ma = maVon(z.maId);
      await fuhrparkRepository.fuehrerscheinSetzen(ma.id, {
        nummer: `FS-VT2609-${ma.testRolle}`, klasse: "B",
        gueltigBis: "2029-12-31", geprueftVon: AKTEURE.fuhrpark.name, rolle: "fuhrpark",
      });
      await fuhrparkRepository.zuordnen({
        fahrzeugId: ids.fahrzeuge[z.fahrzeugId], mitarbeiterId: ma.id,
        mitarbeiterName: ma.name, akteur: AKTEURE.fuhrpark.name, rolle: "fuhrpark",
      });
    }
  }));

  // ⑥ les QUATRE Unterkünfte et leur répartition par Baustelle (§5 O et la
  //    matrice §5 I) : chaque logement nomme ses chantiers et leur part en
  //    pourcentage — `aufteilungJeBaustelle` en fait des positions par mois.
  await alsAkteur(AKTEURE.unterkunft, async () => {
    for (const u of DATENSATZ.unterkuenfte) {
      const hauptBaustelle = Object.entries(u.aufteilung).sort((a, b) => b[1] - a[1])[0][0];
      const neu = await unterkunftRepository.anlegen({
        name: u.name, adresse: u.adresse, baustelle: baustelleName(hauptBaustelle),
        plaetze: u.plaetze, kostenMonat: u.kostenMonat,
        vertragsBeginn: "2026-11-01", typ: u.typ, kontakt: u.kontakt,
      }, AKTEURE.unterkunft.name);
      ids.unterkuenfte[u.id] = neu.id;
      // Le moteur des coûts (sammler.js → aufteilungJeBaustelle, méthode
      // « personen ») répartit le loyer par TÊTES prévues, et impute tout le
      // loyer dès que les têtes couvrent la capacité (nuits-places, AUDIT G05).
      // Les effectifs du sol sont dans le rapport EXACT des parts du cahier
      // (11 : 5 = 68,75 % : 31,25 %) et dépassent la capacité : aucun Leerstand.
      // (Les parts manuelles `anteilProzent` exigent 100 % à CHAQUE écriture —
      // Q24 — ce qu'une création une par une ne peut pas satisfaire.)
      for (const [bs, koepfe] of Object.entries(u.koepfe)) {
        const z = await unterkunftZuordnungRepository.anlegen({
          unterkunftId: neu.id, baustelle: baustelleName(bs),
          von: "2026-11-01", bis: "2026-12-31", geplant: koepfe,
        }, AKTEURE.unterkunft.name);
        ids.unterkunftZuordnungen.push(z.id);
      }
      // 11.09.2026, ordre de le propriétaire (« les logements, il faut que ça marche »)
      //  — DES LITS OCCUPÉS, PAS SEULEMENT DES LOYERS RÉPARTIS. Le sol posait les
      //  quatre logements et leurs parts par chantier, mais aucun homme n'y
      //  dormait : la campagne n'a pu jouer ni un séjour, ni un conflit de lit,
      //  ni un départ, ni le point de départ « Unterkunft » des covoiturages
      //  (« 0 sur 8 Belegungen partout », mesuré le 11.09). Les hommes de chaque
      //  chantier dorment désormais dans le logement de sa ville, du premier au
      //  dernier jour du cahier (M15 jusqu'à son Austritt du 05.10). La
      //  répartition du loyer ne change pas : `aufteilungJeBaustelle` lit les
      //  Zuordnungen quand il y en a, jamais les Belegungen (§13). L'oracle est
      //  donc intact, et le covoiturage part de la porte du logement.
      const BEWOHNER = { "vt2609-uk-01": ["m06", "m09", "m10"], "vt2609-uk-02": ["m08", "m11"],
        "vt2609-uk-03": ["m12", "m13"], "vt2609-uk-04": ["m07", "m14", "m15"] };
      // 11.10.2026 · LAUF 4 : le séjour finit avec le CHANTIER (le 09.12), et non avec la fenêtre.
      // Les deux coïncidaient sur quatorze jours ; sur vingt et un, `periode.bis` aurait gardé
      // chaque lit une semaine de trop, et l'Auszug de la troisième semaine n'aurait rien eu à clore.
      for (const maId of BEWOHNER[u.id] || []) {
        const ma = maVon(maId);
        await unterkunftRepository.belegen(neu.id, {
          maId: ma.id, name: ma.name, von: DATENSATZ.periode.von,
          bis: ma.austritt || DATENSATZ.baustellenEnde, bett: `${ma.testRolle}`,
        }, AKTEURE.unterkunft.name);
      }
    }
  });

  // ⑦ l'inventaire — huit articles, les mouvements sont au calendrier.
  await alsAkteur(AKTEURE.material, async () => {
    for (const a of DATENSATZ.material.artikel) {
      // r35 M1 : le monde est un inventaire EXISTANT (vt2609-art-signal partage
      // M-SIGNAL avec std-el6-signal — c'est la collision mesurée sur Staging) :
      // il se reprend tel quel, `altbestand`, sans rien renommer.
      const art = await materialRepository.inventarSpeichern({ rolle: "material", ...a }, { altbestand: true });
      ids.artikel[a.id] = art.id;
    }
  });

  // ⑧ les Kosten SAISIES : la Verwaltung (7 290 €) par sa porte, le
  //    Statistiker (6 280 €) par la sienne — en direct pour la Fremdleistung,
  //    en « aufteilen » à quatre décimales pour les huit positions d'Umlage.
  await alsAkteur(AKTEURE.verwaltung, async () => {
    for (const k of DATENSATZ.kosten.filter((x) => x.quelle === "verwaltung")) {
      const pos = await verwaltungRepository.kostenSpeichern({
        kategorie: k.kategorie, kategorieFrei: k.kategorieFrei || null,
        bezeichnung: k.bezeichnung, betrag: k.betrag,
        datum: k.datum, baustelle: baustelleName(k.baustelle),
        verteilungsregel: "direkt", erstelltRolle: "verwaltung",
      });
      ids.kosten.push(pos.id);
    }
  });
  await alsAkteur(AKTEURE.statistiker, async () => {
    for (const k of DATENSATZ.kosten.filter((x) => x.quelle === "statistik")) {
      const pos = await statistikRepository.eigeneKostenSpeichern({
        kategorie: k.kategorie, kategorieFrei: k.kategorieFrei || null,
        bezeichnung: k.bezeichnung, betrag: k.betrag, datum: k.datum,
        baustelle: k.wirkung === "aufteilen" ? null : baustelleName(k.baustelle),
        wirkung: k.wirkung, verteilungsregel: k.wirkung, rhythmus: "einmalig",
        aufteilung: k.wirkung === "aufteilen"
          ? k.aufteilung.map((a) => ({ baustelle: baustelleName(a.baustelle), prozent: a.prozent })) : null,
        akteur: AKTEURE.statistiker.name, drole: "statistiker",
      });
      ids.eigeneKosten.push(pos.id);
    }
  });

  // ⑨ les Rechnungen de l'acte 1 — par la GARDE du Statistiker, puis le magasin.
  await rechnungenSchreiben(DATENSATZ.rechnungen.filter((r) => r.phase === "A1"));
  for (const r of DATENSATZ.rechnungen) if (r.phase === "A1") ids.rechnungen.push(r.nr);

  // ⑨ bis · LE REGISTRE DU RECHNUNGSAUSGANG (11.09.2026, campagne VT2609).
  //  L'écran « Leistungsnachweise · Rechnungen » ne propose AUCUNE facture à
  //  rattacher tant que le registre n'est pas chargé : la Rechnungs-Nr se
  //  reprend toujours du registre, jamais à la main (Wortlaut §90). Ce
  //  registre vient de la comptabilité, par un import Excel que le profil LNB
  //  n'a pas le droit de faire : c'est un STOCK du J0, pas un geste de la
  //  campagne. Sans lui, les trois Rechnungen de l'acte 3 étaient
  //  structurellement injouables (mesuré à l'écran le 11.09).
  //  Les HUIT lignes du monde y sont, celles de l'acte 3 comprises : la
  //  comptabilité les a émises, le LNB les rattachera à leur jour.
  await rechnungsregisterSchreiben(DATENSATZ.rechnungen);

  // ⑩ la Konfig du Lohn.
  await alsAkteur(AKTEURE.lohn, async () => {
    await lohnRepository.konfigSetzen({
      rundung: DATENSATZ.regeln.arrondi_lohnkonfig,
      nurBestaetigt: !!DATENSATZ.regeln.nurBestaetigt,
      ausfallBezahltZuschlaege: false,
    });
  });

  // ⑪ le Vormonat AZK de septembre.
  const merk = {};
  for (const m of DATENSATZ.mitarbeiter) {
    for (const [monat, wert] of Object.entries(m.azkVormonat || {})) {
      if (!wert) continue;
      merk[`${m.id}|${monat}`] = {
        azkVormonat: wert, autor: AKTEURE.lohn.name,
        datum: `${monat}-01`, grund: "AZK Vormonat — Übernahme aus dem Altsystem",
      };
    }
  }
  await sSet(NACHWEIS_KEY, merk);

  return { ids, akteure: AKTEURE, datensatz: DATENSATZ, kalender: KALENDER, phasen: PHASEN };
}

// ------------------------------------------------------------
//  LES RECHNUNGEN — la GARDE d'abord, l'écriture ensuite (VT-LNS, VT10F)
// ------------------------------------------------------------
export async function rechnungenSchreiben(rechnungen) {
  if (!rechnungen || !rechnungen.length) return [];
  const fin = (await sGet(FINANZ_KEY, null)) || {};
  const liste = [...(fin.rechnungen || [])];
  const regZeit = { ...(fin.regZeit || {}) };
  const neu = [];
  await alsAkteur(AKTEURE.statistiker, async () => {
    for (const r of rechnungen) {
      if (liste.some((x) => x.nr === r.nr)) continue;
      const b = baustelleVon(r.baustelle);
      regZeit[r.nr] = await statistikRepository.rechnungZeitraumSetzen({
        nr: r.nr, von: r.von, bis: r.bis,
        akteur: AKTEURE.statistiker.name, drole: "statistiker", akzeptiert: true,
      });
      liste.push({
        id: `re-${r.nr}`, nr: r.nr, anr: b.anr, baustelle: b.name,
        von: r.von, bis: r.bis, betrag: r.betrag, bezahlt: !!r.bezahlt,
        datum: r.gestelltAm || r.bis, kunde: b.kunde,
        nachtrag: r.nachtrag || null,
      });
      neu.push(r.nr);
    }
  });
  await sSet(FINANZ_KEY, {
    ...fin, rechnungen: liste, ausgaben: fin.ausgaben || [], margeZiel: fin.margeZiel ?? 20,
    matpreise: fin.matpreise || {}, kostenmodell: fin.kostenmodell || [],
    reglinks: fin.reglinks || {}, regZeit,
  });
  return neu;
}

/** Le registre du Rechnungsausgang (`state:rechnreg`) : ce que la comptabilité
 *  a importé. Une ligne par facture du monde, avec son Leistungszeitraum ;
 *  `stand` doit être renseigné, sinon l'écran se dit « pas de registre ». */
export async function rechnungsregisterSchreiben(rechnungen) {
  const rows = (rechnungen || []).map((r) => {
    const b = baustelleVon(r.baustelle);
    return {
      nr: r.nr, kunde: b.kunde, anr: b.anr,
      eingNetto: r.betrag, brutto: Math.round(r.betrag * 1.19 * 100) / 100,
      status: "", datum: r.gestelltAm || r.bis, von: r.von, bis: r.bis,
      bezahlt: !!r.bezahlt,
    };
  });
  await sSet("state:rechnreg", { stand: DATENSATZ.periode.von, rows });
  return rows.length;
}
