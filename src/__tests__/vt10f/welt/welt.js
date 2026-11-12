// ============================================================
//  VT10F · LE MONDE — `weltBauen()`
//
//  CONTRAT.md §2 : 6 Mitarbeiter (T01…T06, 13 codes de fonction) · 4
//  Baustellen (52 000 € d'Erlös) · 3 Fahrzeuge · 2 Unterkünfte · Material ·
//  Dokumente · Lohnsätze · 15 profils.
//
//  À BLANC. Ce module ne touche NI la base, NI le réseau, NI un navigateur :
//  il bâtit le monde dans `MEM` (src/lib/storage.js), en mode démo local
//  (`setDemo(true)` + `setGlobalDemo(false)`), et il n'écrit QUE par les
//  PORTES de la maison — jamais un `sSet` direct sur une clef métier.
//
//  LES SEULES ÉCRITURES DIRECTES, ET POURQUOI ELLES LE SONT — ce sont les
//  DEUX exceptions NOMMÉES de VT-LNS, reprises telles quelles (§1 du contrat) :
//   · `state:finanzen` — la Rechnung n'a PAS de repository dans la maison :
//     `statistik/repository.js` le dit mot pour mot au-dessus de
//     `rechnungZeitraumSetzen` (« Cette porte ne DÉTIENT pas la donnée … elle
//     en est la GARDE et le JOURNAL »). On appelle donc la GARDE, puis on
//     écrit ce qu'elle rend — exactement le geste de l'écran.
//   · `state:nachweis` — le Vormonat AZK saisi à la main vit dans le sidecar
//     de l'écran Nachweis (`NachweisTab.jsx`, `NACHWEIS_KEY`).
//  Aucune troisième. `kalender.js` en nomme une de plus, `state:ist`, qui est
//  la troisième de VT-LNS et vit du même côté (l'écran de la Durchführung).
//
//  CE QUE `weltBauen()` POSE : le STOCK (Stammdaten, dossiers, véhicules,
//  logements, inventaire, positions de coût saisies, Rechnungen de B01…B03).
//  CE QU'IL NE POSE PAS : le MOUVEMENT — Schichten, Bestätigungen, Ist,
//  Anträge, sorties de matériel, chaînes de carburant, événements de parc et
//  la Rechnung de B04. Tout cela a une DATE, donc c'est le calendrier qui le
//  joue (`kalender.js#kalenderSpielen(bis)`), et un monde arrêté au 03.10 ne
//  contient pas ce qui s'est passé le 05.
//
//  IDEMPOTENT : `weltBauen()` vide MEM avant de commencer. Deux appels
//  successifs rendent le même monde et les mêmes `ids`.
// ============================================================
import { readFileSync } from "node:fs";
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
import { unterkunftRepository } from "../../../modules/unterkunft/repository.js";
import { materialRepository } from "../../../modules/material/repository.js";

export const DATENSATZ = JSON.parse(
  readFileSync(new URL("./datensatz.json", import.meta.url), "utf8"));
/** Le calendrier des 14 jours (24.09 → 07.10.2026) — il vit DANS le sol (`datensatz.json`) pour
 *  qu'un seul fichier porte le monde, et il s'exporte ici pour que `welt.js`
 *  reste l'unique porte d'entrée d'un banc (voir WELT-API.md). */
export const KALENDER = DATENSATZ.kalender;
/** Les cinq phases du temps métier (§2). */
export const PHASEN = DATENSATZ.phasen;
/** La date de FIN d'une phase — l'argument de `kalenderSpielen`. */
export const phaseBis = (id) => (PHASEN.find((p) => p.id === id) || {}).bis || DATENSATZ.periode.bis;

/** Le sidecar où l'écran Nachweis range le Vormonat AZK saisi à la main. */
export const NACHWEIS_KEY = "state:nachweis";
/** Le magasin de la coquille où vivent les Rechnungen (lib/geld.js#normFin). */
export const FINANZ_KEY = "state:finanzen";

/** Les acteurs du monde — un geste porte toujours un nom, jamais un rôle
 *  (n°159). Les QUINZE profils du contrat §3 sont ici, et chaque porte reçoit
 *  le sien avant d'être poussée. `AKTEURE.<clef>` = le profil du contrat ;
 *  `AKTEURE.ma.t01` = le Mitarbeiter lui-même (drole « mitarbeiter »). */
export const AKTEURE = Object.freeze(Object.fromEntries([
  ...DATENSATZ.profile
    .filter((p) => p.drole !== "mitarbeiter")
    .map((p) => [p.id, { name: p.name, drole: p.drole, email: p.email }]),
  // Le quinzième profil : le Mitarbeiter/Sakra. Il agit sous SON nom.
  ["sakra", (() => {
    const p = DATENSATZ.profile.find((x) => x.drole === "mitarbeiter");
    return { name: p.name, drole: "mitarbeiter", email: p.email, maId: p.maId };
  })()],
  ["ma", Object.fromEntries(DATENSATZ.mitarbeiter.map((m) =>
    [m.id, { name: m.name, drole: "mitarbeiter", maId: m.id }]))],
]));

/** Pousser une porte SOUS UN NOM : l'acteur du journal est posé avant, retiré
 *  après — deux portes voisines ne se marchent jamais dessus. */
export async function alsAkteur(akteur, fn) {
  setVerlaufAkteur({ name: akteur.name, drole: akteur.drole });
  try { return await fn(); }
  finally { setVerlaufAkteur(null); }
}

/** La Baustelle par sa clef courte — « B01 » comme « VT10F-B01 », et le nom
 *  complet marche aussi : un banc voisin ne doit pas avoir à deviner. */
export const baustelleVon = (key) => {
  const k = String(key || "").trim();
  const K = k.toUpperCase();
  return DATENSATZ.baustellen.find((b) =>
    b.key === k || b.key.toUpperCase() === K
    || b.name === k || b.name.toUpperCase() === K
    || b.anr === k) || null;
};
/** Le nom complet tel qu'il s'écrit dans le titre du Kasten et donc dans
 *  `einsatz.baustelle` — l'unique identité que la Statistik agrège. */
export const baustelleName = (key) => (baustelleVon(key) || {}).name || key;
/** Le Mitarbeiter du DATENSATZ par son id court, son code test ou son nom. */
export const maVon = (id) => {
  const k = String(id || "").trim();
  const K = k.toLowerCase();
  return DATENSATZ.mitarbeiter.find((m) =>
    m.id === k || m.id === K || m.name === k || m.testRolle === k
    || String(m.testRolle).toLowerCase() === K) || null;
};

/** Les Stammdaten complètes du monde — l'objet que `normSd` normalise et que
 *  toutes les portes de paie relisent. */
export function stammdatenBauen() {
  const loehne = {};
  for (const m of DATENSATZ.mitarbeiter) {
    const rec = { std: m.grundlohn };
    if (m.zusaetze && Object.keys(m.zusaetze).length) rec.zusaetze = { ...m.zusaetze };
    for (const [fn, satz] of Object.entries(m.saetze || {})) rec[fn] = satz;
    loehne[m.id] = rec;
  }
  return {
    mitarbeiter: DATENSATZ.mitarbeiter.map((m) => ({
      id: m.id, name: m.name, personalnr: m.personalnr,
      vertrag: m.vertrag, steuerklasse: m.steuerklasse,
      sprache: m.sprache, funktionen: [...m.funktionen],
    })),
    kunden: [...new Set(DATENSATZ.baustellen.map((b) => b.kunde))],
    loehne,
    funktionsZusaetze: { ...DATENSATZ.funktionsZusaetze },
    zuschlaege: {
      regeln: DATENSATZ.zuschlaege.regeln.map((r) => ({ ...r })),
      feiertage: [...DATENSATZ.zuschlaege.feiertage],
    },
    vma: { ...DATENSATZ.vma },
    nachweisSaetze: { ...DATENSATZ.nachweisSaetze },
    baustellenAdr: Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.name, b.adresse])),
    // Le régime documentaire de la décision 13 : un dossier incomplet BLOQUE
    // la Freigabe. Le monde le pose EXPRÈS — et charge donc tous les Pflicht.
    dokumentRegel: DATENSATZ.regeln.dokumentRegel,
  };
}

/** Les Stammdaten telles que la paie les lit (normalisées une fois). */
export async function stammdatenLesenNorm() {
  const [sd, ls] = await Promise.all([sGet("app:stammdaten", null), sGet("state:lohnsaetze", null)]);
  return normSd({ ...(sd || {}), ...(ls || {}) });
}

// ------------------------------------------------------------
//  LE MONDE
// ------------------------------------------------------------
export async function weltBauen() {
  // ① la page neuve — MEM vide, démo locale, cloches remises à zéro.
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
  if (_resetDemo) _resetDemo();
  lohnsaetzeVergessen();
  setBestaetigungsTor(null);

  const ids = {
    mitarbeiter: {}, baustellen: {}, profile: {},
    dokumente: [], fahrzeuge: {}, unterkuenfte: {}, artikel: {},
    kosten: [], eigeneKosten: [], rechnungen: [],
  };
  for (const m of DATENSATZ.mitarbeiter) ids.mitarbeiter[m.id] = m.id;
  for (const b of DATENSATZ.baustellen) ids.baustellen[b.key] = b.name;
  for (const p of DATENSATZ.profile) ids.profile[p.id] = p.drole;

  // ② les Stammdaten — PAR LA PORTE de la paie (`stammdatenSchreiben`), qui
  //    range les trois champs d'argent dans `state:lohnsaetze` (n°370) et le
  //    reste dans `app:stammdaten`. Le rôle décide : `master` a les deux.
  await alsAkteur(AKTEURE.master, async () => {
    await stammdatenSchreiben(stammdatenBauen(), {
      schreiben: async (k, v) => { await sSet(k, v); return true; },
      drole: "master",
    });
  });

  // ③ le régime documentaire de la décision 13 : TOUS les documents Pflicht.
  //    On ne devine aucun catalogue — on demande à la maison le sien
  //    (`standardTypenSicherstellen`), on rend chaque type OBLIGATOIRE par sa
  //    porte, puis on dépose la pièce de chaque homme, contrôlée. UNE pièce
  //    fait exception : le premier Pflichtdokument de T06 expire le 30.09,
  //    au milieu de la fenêtre — c'est la graine de la chaîne C2 (§4).
  const D = DATENSATZ.dokumente;
  await alsAkteur(AKTEURE.verwaltung, async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    const uebersicht = await verwaltungRepository.uebersicht();
    for (const typ of uebersicht.dokumentTypen || []) {
      if (!typ.pflicht) await verwaltungRepository.dokumentTypPflichtUmschalten(typ.id, AKTEURE.verwaltung.name);
    }
    const nachPflicht = await verwaltungRepository.uebersicht();
    const typen = nachPflicht.dokumentTypen || [];
    for (const m of DATENSATZ.mitarbeiter) {
      for (let i = 0; i < typen.length; i++) {
        const typ = typen[i];
        const laeuftAb = D.ablaufend && D.ablaufend.maId === m.id && D.ablaufend.typIndex === i;
        const dok = await verwaltungRepository.dokumentSpeichern({
          mitarbeiterId: m.id, typId: typ.id,
          ausgestelltAm: D.ausgestelltAm,
          ablaufAm: laeuftAb ? D.ablaufend.ablaufAm : D.ablaufAm,
          fname: `${m.personalnr}-${typ.name}.pdf`,
          pruefung: { status: "geprueft", wer: AKTEURE.verwaltung.name },
        });
        ids.dokumente.push(dok.id);
      }
      // ④ le compte de congés — la porte de la Verwaltung, avec son auteur.
      await verwaltungRepository.urlaubSpeichern(m.id, { ...m.urlaubKonto }, AKTEURE.verwaltung.name);
    }
  });

  // ⑤ les TROIS Fahrzeuge — la porte du Fuhrpark, sous SON rôle : `speichern`
  //    juge le droit AVANT le magasin (S45), et c'est ce droit-là qu'on exerce.
  await alsAkteur(AKTEURE.fuhrpark, async () => {
    for (const f of DATENSATZ.fahrzeuge) {
      const fz = await fuhrparkRepository.speichern({ ...f, rolle: "fuhrpark" });
      ids.fahrzeuge[f.id] = fz.id;
    }
    for (const z of DATENSATZ.fahrzeugZuordnung || []) {
      const ma = maVon(z.maId);
      // Le VERROU du module (décision le propriétaire 07.08, JOSAN-P1-033) : sans
      // permis contrôlé, `zuordnen` refuse — et c'est bien ce qu'on veut.
      // Le monde le pose donc par la porte, comme le ferait le Fuhrpark.
      await fuhrparkRepository.fuehrerscheinSetzen(ma.id, {
        nummer: `FS-VT10F-${ma.id.toUpperCase()}`, klasse: z.klasse || "B",
        gueltigBis: "2029-12-31", geprueftVon: AKTEURE.fuhrpark.name, rolle: "fuhrpark",
      });
      await fuhrparkRepository.zuordnen({
        fahrzeugId: ids.fahrzeuge[z.fahrzeugId], mitarbeiterId: ma.id,
        mitarbeiterName: ma.name, akteur: AKTEURE.fuhrpark.name, rolle: "fuhrpark",
      });
    }
  });

  // ⑥ les DEUX Unterkünfte — la porte du profil Unterkunft (décision du 08.08 :
  //    « le unterkunft doit etre un profil a part »). Chacune NOMME sa
  //    Baustelle : son loyer mensuel descendra en DIRECT (règle du plus précis,
  //    `sammler.js#kostenAusUnterkunft`), sans Zuordnung ni Leerstand.
  await alsAkteur(AKTEURE.unterkunft, async () => {
    for (const u of DATENSATZ.unterkuenfte) {
      const neu = await unterkunftRepository.anlegen({
        name: u.name, adresse: u.adresse, baustelle: baustelleName(u.baustelle),
        plaetze: u.plaetze, kostenMonat: u.kostenMonat,
        vertragsBeginn: u.vertragsBeginn, typ: u.typ, kontakt: u.kontakt,
      }, AKTEURE.unterkunft.name);
      ids.unterkuenfte[u.id] = neu.id;
    }
  });

  // ⑦ l'INVENTAIRE du Material — la porte de la Materialwirtschaft. Les
  //    mouvements (Ausgabe / Rückgabe / defekt) ont une DATE : ils sont au
  //    calendrier, pas ici.
  await alsAkteur(AKTEURE.material, async () => {
    for (const a of DATENSATZ.material.artikel) {
      const art = await materialRepository.inventarSpeichern({ rolle: "material", ...a });
      ids.artikel[a.id] = art.id;
    }
  });

  // ⑧ les Kosten SAISIES — chacune par la porte de SON domaine.
  //    Verwaltung : sa propre porte (`kostenSpeichern`, catégorie
  //    « psa_kleidung » — la PSA est SA catégorie, KOSTEN_KATEGORIEN).
  //    Statistiker : ses « Eigene Kosten » (« les coûts qui ne proviennent pas
  //    d'un autre département »). Les cinq autres familles remontent de leurs
  //    modules : Lohn (les Schichten), Kraftstoff, Material, Unterkunft,
  //    Fuhrpark.
  await alsAkteur(AKTEURE.verwaltung, async () => {
    for (const k of DATENSATZ.kosten.filter((x) => x.quelle === "verwaltung")) {
      const pos = await verwaltungRepository.kostenSpeichern({
        kategorie: k.kategorie, bezeichnung: k.bezeichnung, betrag: k.betrag,
        datum: k.datum, baustelle: baustelleName(k.baustelle),
        verteilungsregel: "direkt", erstelltRolle: "verwaltung",
      });
      ids.kosten.push(pos.id);
    }
  });
  await alsAkteur(AKTEURE.statistiker, async () => {
    for (const k of DATENSATZ.kosten.filter((x) => x.quelle === "statistik")) {
      const pos = await statistikRepository.eigeneKostenSpeichern({
        kategorie: k.kategorie, bezeichnung: k.bezeichnung, betrag: k.betrag,
        datum: k.datum, baustelle: baustelleName(k.baustelle),
        wirkung: "direkt", rhythmus: "einmalig",
        akteur: AKTEURE.statistiker.name, drole: "statistiker",
      });
      ids.eigeneKosten.push(pos.id);
    }
  });

  // ⑨ les Rechnungen des chantiers de la phase P1 — la chaîne LN → Rechnung →
  //    Leistungszeitraum. Le Leistungszeitraum passe par la GARDE du
  //    Statistiker (droit, mois clos, journal) ; ce qu'elle rend est ce qui
  //    s'écrit. B04 n'en a PAS : elle reste UNVOLLSTÄNDIG jusqu'à la phase P5,
  //    où le calendrier la lui pose (contrat §2).
  await rechnungenSchreiben(DATENSATZ.baustellen.filter((b) => b.rechnung.phase === "P1"));
  for (const b of DATENSATZ.baustellen) if (b.rechnung.phase === "P1") ids.rechnungen.push(b.rechnung.nr);

  // ⑩ la Konfig du Lohn — par sa porte. `nurBestaetigt` BRANCHE la règle verte
  //    du module ; la porte de `lib/woche.js` reste, elle, gouvernée par
  //    `setBestaetigungsTor`, que le calendrier pose après avoir confirmé.
  await alsAkteur(AKTEURE.lohn, async () => {
    await lohnRepository.konfigSetzen({
      rundung: DATENSATZ.regeln.arrondi_lohnkonfig,
      nurBestaetigt: !!DATENSATZ.regeln.nurBestaetigt,
      ausfallBezahltZuschlaege: false,
    });
  });

  // ⑪ le Vormonat AZK de septembre — le sidecar de l'écran Nachweis.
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
//  LA RECHNUNG — la GARDE d'abord, l'écriture ensuite
// ------------------------------------------------------------
/** Ajoute les Rechnungen de `baustellen` au magasin de la coquille, APRÈS
 *  avoir fait passer chaque Leistungszeitraum par la GARDE du Statistiker
 *  (droit, mois clos, journal). Ce qui existe déjà n'est jamais dédoublé :
 *  la fonction est idempotente sur le numéro de facture.
 *  C'est la PREMIÈRE des deux écritures directes nommées en tête de fichier. */
export async function rechnungenSchreiben(baustellen) {
  if (!baustellen || !baustellen.length) return [];
  const fin = (await sGet(FINANZ_KEY, null)) || {};
  const rechnungen = [...(fin.rechnungen || [])];
  const regZeit = { ...(fin.regZeit || {}) };
  const neu = [];
  await alsAkteur(AKTEURE.statistiker, async () => {
    for (const b of baustellen) {
      const r = b.rechnung;
      if (rechnungen.some((x) => x.nr === r.nr)) continue;
      regZeit[r.nr] = await statistikRepository.rechnungZeitraumSetzen({
        nr: r.nr, von: r.von, bis: r.bis,
        akteur: AKTEURE.statistiker.name, drole: "statistiker", akzeptiert: true,
      });
      rechnungen.push({
        id: `re-${b.key}`, nr: r.nr, anr: b.anr, baustelle: b.name,
        von: r.von, bis: r.bis, betrag: b.erloes, bezahlt: !!r.bezahlt,
        datum: r.gestelltAm || r.bis, kunde: b.kunde,
      });
      neu.push(r.nr);
    }
  });
  await sSet(FINANZ_KEY, {
    ...fin, rechnungen, ausgaben: fin.ausgaben || [], margeZiel: fin.margeZiel ?? 20,
    matpreise: fin.matpreise || {}, kostenmodell: fin.kostenmodell || [],
    reglinks: fin.reglinks || {}, regZeit,
  });
  return neu;
}
