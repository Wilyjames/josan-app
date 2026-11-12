// ============================================================
//  VT-LNS · LE MONDE — `weltBauen()`
//
//  Cahier allégé (docs/AUTOPILOT/VT-LNS/CAHIER.md, le propriétaire, 05.09.2026),
//  §2 (3 Mitarbeiter · 13 Funktionen), §3 (3 Baustellen · 41.000 € d'Erlös),
//  §7 (AZK Vormonat), §9 (Abzüge), §14 (6.100 € de Kosten).
//
//  À BLANC. Ce module ne touche NI la base, NI le réseau, NI un navigateur :
//  il bâtit le monde dans `MEM` (src/lib/storage.js), en mode démo local
//  (`setDemo(true)` + `setGlobalDemo(false)`), et il n'écrit QUE par les
//  PORTES de la maison — jamais un `sSet` direct sur une clef métier.
//
//  LES SEULES ÉCRITURES DIRECTES, ET POURQUOI ELLES LE SONT :
//   · `state:finanzen` — la Rechnung n'a PAS de repository dans la maison :
//     `statistik/repository.js` le dit mot pour mot au-dessus de
//     `rechnungZeitraumSetzen` (« Cette porte ne DÉTIENT pas la donnée (elle
//     appartient à `state:finanzen`, écrit par l'écran) : elle en est la GARDE
//     et le JOURNAL »). On appelle donc la GARDE, puis on écrit ce qu'elle
//     rend — exactement le geste de l'écran.
//   · `state:nachweis` — le Vormonat AZK saisi à la main vit dans le sidecar
//     du Nachweis (`NachweisTab.jsx`, `NACHWEIS_KEY`), écrit par l'écran ;
//     `azkMerkSchreiben` (nachweis.js) est la logique PURE qui décide de
//     l'entrée, on la traverse et on dépose son résultat.
//  Les deux sont NOMMÉES ici pour que personne n'en ajoute une troisième en
//  silence.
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

export const DATENSATZ = JSON.parse(
  readFileSync(new URL("../../../../docs/AUTOPILOT/VT-LNS/DATENSATZ.json", import.meta.url), "utf8"));
export const KALENDER = JSON.parse(
  readFileSync(new URL("../../../../docs/AUTOPILOT/VT-LNS/KALENDER.json", import.meta.url), "utf8"));

/** Le sidecar où l'écran Nachweis range le Vormonat AZK saisi à la main. */
export const NACHWEIS_KEY = "state:nachweis";
/** Le magasin de la coquille où vivent les Rechnungen (lib/geld.js#normFin). */
export const FINANZ_KEY = "state:finanzen";

/** Les acteurs du monde — un geste porte toujours un nom, jamais un rôle
 *  (n°159). Chaque porte reçoit le sien avant d'être poussée. */
export const AKTEURE = {
  master: { name: "le propriétaire", drole: "master" },
  lohn: { name: "Lohn · Sabine Krug", drole: "lohn" },
  verwaltung: { name: "Verwaltung · Petra Sommer", drole: "verwaltung" },
  statistiker: { name: "Statistik · Jonas Reuter", drole: "statistiker" },
  einsatzleiter: { name: "Einsatzleitung · Marek Wolf", drole: "einsatzleiter" },
};

/** Pousser une porte SOUS UN NOM : l'acteur du journal est posé avant, retiré
 *  après — deux portes voisines ne se marchent jamais dessus. */
export async function alsAkteur(akteur, fn) {
  setVerlaufAkteur({ name: akteur.name, drole: akteur.drole });
  try { return await fn(); }
  finally { setVerlaufAkteur(null); }
}

/** La Baustelle par sa clef courte (« NW-B01 » → la fiche du DATENSATZ). */
export const baustelleVon = (key) =>
  DATENSATZ.baustellen.find((b) => b.key === key) || null;
/** Le nom complet tel qu'il s'écrit dans le titre du Kasten et donc dans
 *  `einsatz.baustelle` — l'unique identité que la Statistik agrège. */
export const baustelleName = (key) => (baustelleVon(key) || {}).name || key;
/** Le Mitarbeiter du DATENSATZ par son id court. */
export const maVon = (id) => DATENSATZ.mitarbeiter.find((m) => m.id === id) || null;

/** Les Stammdaten complètes du monde — l'objet que `normSd` normalise et que
 *  toutes les portes de paie relisent. */
export function stammdatenBauen() {
  const loehne = {};
  for (const m of DATENSATZ.mitarbeiter) {
    const rec = { std: m.grundlohn };
    if (m.zusaetze && Object.keys(m.zusaetze).length) rec.zusaetze = { ...m.zusaetze };
    // Un taux EXPLICITE par fonction (`l["400 ATWS B"]`) prime sur
    // « Grundlohn + Funktionszusatz » — c'est `rateFor` qui le dit. Le monde
    // s'en sert pour UN cas et un seul : l'anomalie du cahier §10 (NW03).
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
    dokumentRegel: "auch_fehlend",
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

  const ids = { mitarbeiter: {}, baustellen: {}, dokumente: [], kosten: [], eigeneKosten: [], rechnungen: [] };
  for (const m of DATENSATZ.mitarbeiter) ids.mitarbeiter[m.id] = m.id;
  for (const b of DATENSATZ.baustellen) ids.baustellen[b.key] = b.name;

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
  //    porte, puis on dépose la pièce de chaque homme, contrôlée.
  await alsAkteur(AKTEURE.verwaltung, async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    const uebersicht = await verwaltungRepository.uebersicht();
    for (const typ of uebersicht.dokumentTypen || []) {
      if (!typ.pflicht) await verwaltungRepository.dokumentTypPflichtUmschalten(typ.id, AKTEURE.verwaltung.name);
    }
    const nachPflicht = await verwaltungRepository.uebersicht();
    for (const m of DATENSATZ.mitarbeiter) {
      for (const typ of nachPflicht.dokumentTypen || []) {
        const dok = await verwaltungRepository.dokumentSpeichern({
          mitarbeiterId: m.id, typId: typ.id,
          ausgestelltAm: "2026-01-15", ablaufAm: "2027-12-31",
          fname: `${m.personalnr}-${typ.name}.pdf`,
          pruefung: { status: "geprueft", wer: AKTEURE.verwaltung.name },
        });
        ids.dokumente.push(dok.id);
      }
      // ④ le compte de congés — la porte de la Verwaltung, avec son auteur.
      await verwaltungRepository.urlaubSpeichern(m.id, { ...m.urlaubKonto }, AKTEURE.verwaltung.name);
    }
  });

  // ⑤ les Kosten du cahier §14 — chacune par la porte de SON domaine.
  //    Unterkunft : la porte des Kosten de la Verwaltung (« unterkunft » EST
  //    l'une de ses catégories), `verteilungsregel: "direkt"`.
  //    Material et « Autres » : les Eigene Kosten du Statistiker (§16 : « les
  //    coûts qui ne proviennent pas d'un autre département »).
  //    Kraftstoff : son propre module — il entre par le calendrier, avec les
  //    Anfragen libérées (`kalenderSpielen`).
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
        kategorie: k.eigenKategorie, bezeichnung: k.bezeichnung, betrag: k.betrag,
        datum: k.datum, baustelle: baustelleName(k.baustelle),
        wirkung: "direkt", rhythmus: "einmalig",
        akteur: AKTEURE.statistiker.name, drole: "statistiker",
      });
      ids.eigeneKosten.push(pos.id);
    }
  });

  // ⑥ les Rechnungen — la chaîne LN → Rechnung → Leistungszeitraum. Le
  //    Leistungszeitraum passe par la GARDE du Statistiker (droit, mois clos,
  //    journal) ; ce qu'elle rend est ce qui s'écrit.
  const rechnungen = [];
  const regZeit = {};
  await alsAkteur(AKTEURE.statistiker, async () => {
    for (const b of DATENSATZ.baustellen) {
      const r = b.rechnung;
      const zeit = await statistikRepository.rechnungZeitraumSetzen({
        nr: r.nr, von: r.von, bis: r.bis,
        akteur: AKTEURE.statistiker.name, drole: "statistiker", akzeptiert: true,
      });
      regZeit[r.nr] = zeit;
      rechnungen.push({
        id: `re-${b.key}`, nr: r.nr, anr: b.anr, baustelle: b.name,
        von: r.von, bis: r.bis, betrag: b.erloes, bezahlt: !!r.bezahlt,
        datum: r.bis, kunde: b.kunde,
      });
      ids.rechnungen.push(r.nr);
    }
  });
  await sSet(FINANZ_KEY, { rechnungen, ausgaben: [], margeZiel: 20, matpreise: {},
    kostenmodell: [], reglinks: {}, regZeit });

  // ⑦ la Konfig du Lohn — par sa porte. `nurBestaetigt` BRANCHE la règle
  //    verte du module ; la porte de `lib/woche.js` reste, elle, gouvernée par
  //    `setBestaetigungsTor`, que le calendrier pose après avoir confirmé.
  await alsAkteur(AKTEURE.lohn, async () => {
    await lohnRepository.konfigSetzen({
      rundung: DATENSATZ.regeln.arrondi_lohnkonfig,
      nurBestaetigt: !!DATENSATZ.regeln.nurBestaetigt,
      ausfallBezahltZuschlaege: false,
    });
  });

  // ⑧ le Vormonat AZK de septembre (§7) — le sidecar de l'écran Nachweis.
  const merk = {};
  for (const m of DATENSATZ.mitarbeiter) {
    for (const [monat, wert] of Object.entries(m.azkVormonat || {})) {
      merk[`${m.id}|${monat}`] = {
        azkVormonat: wert, autor: AKTEURE.lohn.name,
        datum: `${monat}-01`, grund: "AZK Vormonat — Übernahme aus dem Altsystem",
      };
    }
  }
  await sSet(NACHWEIS_KEY, merk);

  return { ids, akteure: AKTEURE, datensatz: DATENSATZ, kalender: KALENDER };
}
