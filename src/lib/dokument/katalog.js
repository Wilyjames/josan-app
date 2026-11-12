// ============================================================
//  K2 · 01.10.2026, LE CATALOGUE DES EXIGENCES, VERSIONNÉ.
//  (Concept Datencenter v3 §8 et §9 ; mission K2, livrable ②.)
//
//  CE QU'IL EST, MOT POUR MOT DE LA MISSION : « Il ne s'invente pas : il part
//  de ce que la maison a déjà […] et il devient versionné, avec sa SOURCE, son
//  AUTORITÉ et ses DATES D'EFFET. Aucune obligation nouvelle n'est inventée. »
//
//  ============================================================
//  CE QUE LA MAISON A DÉJÀ, ET RIEN D'AUTRE. Trois familles, chacune lue dans
//  le fichier qui la décide aujourd'hui :
//
//   · `dokument`, les types `pflicht` et `voraussetzungFuerFunktionen` de la
//     Verwaltung (`modules/verwaltung/logic.js`, `istVoraussetzung`), sous le
//     régime `dokumentRegel` que les réglages portent. Autorité : celle que
//     la file de décision nomme déjà pour ces pièces (`ma_nicht_planbar`).
//   · `fahrzeug`, le TÜV d'un véhicule, que `fahrzeugNutzungssperre`
//     (`modules/fuhrpark/logic.js`) refuse dès qu'il est échu. Autorité : le
//     profil Fuhrpark, dont la matrice décrit déjà « TÜV & Wartung ».
//   · `leistungsnachweis`, un LN par Schicht, l'attente que le Postfach de
//     la clause 266 tire du plan (`modules/ln/postfach.js`). Autorité : celle
//     que la file nomme pour `ln_fehlt`. Son caractère BLOQUANT n'est décidé
//     nulle part (§15 ⑤, décision de le propriétaire) : il sort `null`, avec son
//     motif, et jamais `false` par commodité.
//
//  Les seuils de prévenance (J-30, J-7, `WARNUNG_STANDARD` ou le réglage)
//  ne sont pas des exigences : ce sont des HORIZONS. Ils voyagent avec le
//  catalogue, à part, pour que personne ne les compte comme une obligation.
//
//  Les exigences du concept DB (R1 à R17) n'entrent PAS : le propriétaire ne les a
//  pas arrêtées. Le jour où il le fera, elles entreront ici comme une famille
//  de plus, avec leur source, et la version du catalogue changera d'elle-même.
//
//  ============================================================
//  LA VERSION SE CALCULE, ELLE NE SE DÉCLARE PAS. Le domaine ne porte aucune
//  date ni numéro de règle (S1 l'a mesuré : « une version inventée ferait
//  croire à un texte daté »). La version d'une exigence est donc l'EMPREINTE
//  de ce qui la définit (le type, ses fonctions, le régime, la règle de
//  blocage) : une modification du type dans la Verwaltung change l'empreinte,
//  et rien d'autre ne la change. La version du catalogue est l'empreinte de
//  ses exigences. Pas d'horloge, pas de hasard : deux lectures du même monde
//  rendent la même version.
//
//  LES DATES D'EFFET SE DISENT EN DEUX MOTS, JAMAIS UN. `gilt` (von, bis)
//  quand la source le dit, elle ne le dit pas aujourd'hui, et `giltGrund`
//  le nomme. `beobachtetAb` quand le magasin du catalogue (porte
//  `katalogBeobachten`) a vu cette version pour la première fois : c'est une
//  OBSERVATION, pas une entrée en vigueur, et la confondre ferait dire à un
//  auditeur que la règle valait depuis le jour où quelqu'un a ouvert l'écran.
//
//  UNE DÉCISION GARDE LES VERSIONS QU'ELLE A CONSULTÉES (§9). `regelStand`
//  rend la liste exacte (code, empreinte) qu'un résultat a lue ; le paquet de
//  preuves et la file la gardent avec eux. Changer le catalogue demain ne
//  réécrit pas ce qu'une décision d'hier a lu.
//
//  Logique pure : aucune I/O, aucune horloge, aucun React.
// ============================================================
import { normAnforderung, REGIME } from "./deckung.js";
import { kanonisch } from "./nachweisPaket.js";
import { regelVon } from "../entscheidungen.js";
import { funktionsSchluessel, WARNUNG_STANDARD } from "../../modules/verwaltung/logic.js"; import { istPflichtAusnahmeTyp, PFLICHT_AUSNAHME } from "../../modules/verwaltung/pflichtAusnahme.js";   // Hotfix Sperre 10.11.2026

export const KATALOG_MODELL_VERSION = 1;

export const KATALOG_FAMILIE = Object.freeze({
  DOKUMENT: "dokument",
  FAHRZEUG: "fahrzeug",
  LEISTUNGSNACHWEIS: "leistungsnachweis",
});

/** Les motifs, quand un champ ne peut pas être rempli sans mentir. */
export const KATALOG_GRUND = Object.freeze({
  QUELLE_OHNE_DATUM: "quelle_ohne_datum",
  AUTORITAET_OFFEN: "autoritaet_offen",
  BLOCKIEREND_OFFEN: "blockierend_offen",
  QUELLE_STUMM: "quelle_stumm",
});

const txt = (v) => String(v == null ? "" : v).trim();

/** L'empreinte d'une valeur : FNV-1a sur 64 bits (deux moitiés de 32), sur
 *  le JSON canonique. Elle n'a pas besoin d'être cryptographique : elle doit
 *  être STABLE et changer quand la définition change. Pure et synchrone. */
export function fingerabdruck(wert) {
  const s = kanonisch(wert);
  let h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x01000193 + 2) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

const besitzerVon = (regel) => {
  const r = regelVon(regel);
  return r && r.besitzer ? txt(r.besitzer) : null;
};

/** Une exigence du catalogue : la forme du moteur (`normAnforderung`), plus
 *  ce que le catalogue sait d'elle. Sa version est l'empreinte de sa
 *  DÉFINITION, jamais de son libellé seul. */
function exigence(roh) {
  //  BUGS-947/JOSAN-V2-L14 — QUATRE CHAMPS QUI FONT LA REGLE MANQUAIENT A SON
  //  EMPREINTE : `gilt` (de quand a quand elle s'applique), `autoritaet` (qui
  //  en repond), `kategorie` (ou vit la preuve, donc qui a le droit de la
  //  voir) et `quelle` (d'ou l'obligation vient). Une periode de validite
  //  deplacee, une autorite transferee : meme empreinte, donc un dossier
  //  d'hier se relisait avec la regle d'aujourd'hui sans que rien ne le dise.
  //  Les valeurs NORMALISEES sont hachees, jamais les brutes : sinon
  //  « 2026-1-1 » et « 2026-01-01 » feraient deux regles.
  const norm = normAnforderung(roh);
  const definition = {
    familie: roh.familie, code: roh.code, typ: roh.typ || null,
    funktionen: roh.funktionen == null ? null : funktionsSchluessel(roh.funktionen).sort(),
    regime: roh.regime || null, blockierend: roh.blockierend === true ? true : roh.blockierend === false ? false : null,
    zielArt: roh.zielArt, faellig: roh.faellig || "vorher",
    gilt: norm ? norm.gilt : null,
    autoritaet: norm ? norm.autoritaet : null,
    kategorie: norm ? norm.kategorie : null,
    quelle: norm ? norm.quelle : null, ...(norm && norm.ausser ? { ausser: [...norm.ausser].sort() } : {}),   // Hotfix Sperre 10.11.2026 : l'exemption (Helfer, BAE, SAS) FAIT la règle — elle entre dans son empreinte, pour ces types seulement
  };
  const regelVersion = fingerabdruck(definition);
  const a = normAnforderung({ ...roh, regelVersion });
  return Object.freeze({
    ...a,
    familie: roh.familie,
    zielArt: roh.zielArt,
    faellig: roh.faellig || "vorher",
    // `normAnforderung` ramène un blocage inconnu à `false` (le moteur ne
    // bloque que sur un oui). Le catalogue, lui, garde les TROIS états.
    blockierendEntschieden: definition.blockierend !== null,
    blockierendGrund: definition.blockierend === null ? KATALOG_GRUND.BLOCKIEREND_OFFEN : null,
    autoritaetGrund: a.autoritaet ? null : KATALOG_GRUND.AUTORITAET_OFFEN,
    giltGrund: a.gilt.von || a.gilt.bis ? null : KATALOG_GRUND.QUELLE_OHNE_DATUM,
  });
}

/**
 *  LE CATALOGUE D'AUJOURD'HUI, LU DE LA MAISON.
 *
 *    katalogAusHaus({ dokumentTypen, einstellungen })
 *
 *  `dokumentTypen` : la liste de la Verwaltung, ou `null` quand elle n'a pas
 *  été lue, alors la famille `dokument` est ABSENTE et `fehlendeQuellen` le
 *  dit : un catalogue sans ses types n'est pas un catalogue « sans exigence ».
 *  `einstellungen` : celles de la Verwaltung (régime, seuils), lues par
 *  l'appelant chez elle.
 *
 *  Rend `{ modellVersion, version, anforderungen, vorwarnung, fehlendeQuellen }`.
 */
export function katalogAusHaus({ dokumentTypen = null, einstellungen = null } = {}) {
  const fehlendeQuellen = [];
  const anforderungen = [];
  const regime = einstellungen && Object.values(REGIME).includes(einstellungen.dokumentRegel)
    ? einstellungen.dokumentRegel : REGIME.NUR_ABGELAUFEN;

  // ① LES PIÈCES D'UNE PERSONNE.
  if (!Array.isArray(dokumentTypen)) fehlendeQuellen.push("dokumentTypen");
  else {
    const autoritaet = besitzerVon("ma_nicht_planbar");
    for (const t of dokumentTypen) {
      if (!t || typeof t !== "object") continue;
      const fuer = Array.isArray(t.voraussetzungFuerFunktionen) ? t.voraussetzungFuerFunktionen : [];
      const pflicht = t.pflicht === true;
      if (!pflicht && !fuer.length) continue;
      const id = txt(t.id) || txt(t.name);
      anforderungen.push(exigence({
        familie: KATALOG_FAMILIE.DOKUMENT, zielArt: "person",
        code: id, typ: id, kategorie: "ma_dokument", bezeichnung: txt(t.name) || null,
        quelle: pflicht ? "src/modules/verwaltung/logic.js#dokumentTyp.pflicht"
          : "src/modules/verwaltung/logic.js#dokumentTyp.voraussetzungFuerFunktionen",
        autoritaet,
        // La source ne date pas ses types : `gilt` reste vide, et le motif le
        // dit. Un champ `wirksamVon` / `wirksamBis` posé un jour dans le type
        // sera LU, pas inventé.
        gilt: { von: t.wirksamVon || null, bis: t.wirksamBis || null },
        funktionen: pflicht ? [] : fuer, ...(istPflichtAusnahmeTyp(t) ? { ausser: [...PFLICHT_AUSNAHME.funktionen] } : {}),   // Hotfix Sperre 10.11.2026 : Bahnarzt / Psycho ne ferment pas Helfer, BAE, SAS
        regime,
        // Une pièce périmée, refusée ou non contrôlée ferme toujours ; une pièce
        // absente seulement sous `auch_fehlend`, le moteur lit le régime.
        blockierend: true,
      }));
    }
  }

  // ② LE TÜV D'UN VÉHICULE. La règle existe sans liste à lire : elle est
  //    écrite dans le code, et c'est elle que le catalogue cite.
  anforderungen.push(exigence({
    familie: KATALOG_FAMILIE.FAHRZEUG, zielArt: "fahrzeug",
    code: "fahrzeug.tuev", typ: "tuev", kategorie: "fahrzeug", bezeichnung: "TÜV",
    quelle: "src/modules/fuhrpark/logic.js#fahrzeugNutzungssperre",
    autoritaet: "fuhrpark",
    gilt: { von: null, bis: null },
    funktionen: null,
    regime: REGIME.NUR_ABGELAUFEN,   // seul un TÜV ÉCHU refuse le véhicule
    blockierend: true,
  }));

  // ③ UN LN PAR SCHICHT. Le blocage n'est décidé par personne : `null`.
  anforderungen.push(exigence({
    familie: KATALOG_FAMILIE.LEISTUNGSNACHWEIS, zielArt: "schicht",
    code: "ln.je_schicht", typ: "ln", kategorie: "ln", bezeichnung: "Leistungsnachweis je Schicht",
    quelle: "src/modules/ln/postfach.js#attentenAusPlan",
    autoritaet: besitzerVon("ln_fehlt"),
    gilt: { von: null, bis: null },
    funktionen: null,
    regime: REGIME.NUR_ABGELAUFEN,
    blockierend: null,
    faellig: "nachher",
  }));

  const tage = einstellungen && Array.isArray(einstellungen.warnungTage) && einstellungen.warnungTage.length
    ? einstellungen.warnungTage.map(Number).filter((n) => Number.isFinite(n) && n >= 0) : WARNUNG_STANDARD.slice();
  const vorwarnung = {
    tage: tage.slice().sort((a, b) => b - a),
    quelle: einstellungen && Array.isArray(einstellungen.warnungTage) && einstellungen.warnungTage.length
      ? "einstellungen.warnungTage" : "src/modules/verwaltung/logic.js#WARNUNG_STANDARD",
  };

  const sortiert = anforderungen.slice().sort((a, b) => (a.code < b.code ? -1 : a.code > b.code ? 1 : 0));
  const version = fingerabdruck({
    modell: KATALOG_MODELL_VERSION,
    anforderungen: sortiert.map((a) => [a.code, a.regelVersion]),
    vorwarnung: vorwarnung.tage,
    fehlend: fehlendeQuellen,
  });
  return Object.freeze({
    modellVersion: KATALOG_MODELL_VERSION,
    version,
    anforderungen: Object.freeze(sortiert),
    vorwarnung: Object.freeze(vorwarnung),
    fehlendeQuellen: Object.freeze(fehlendeQuellen),
  });
}

/** Les exigences d'une famille, ou celles qui visent une nature d'objet. */
export const anforderungenFuer = (katalog, { familie = null, zielArt = null } = {}) =>
  (katalog && Array.isArray(katalog.anforderungen) ? katalog.anforderungen : [])
    .filter((a) => (!familie || a.familie === familie) && (!zielArt || a.zielArt === zielArt));

/** CE QU'UNE DÉCISION A LU : les exigences consultées et leur empreinte, avec
 *  la version du catalogue. C'est ce qu'un paquet de preuves garde. */
export function regelStand(katalog, ergebnisse = null) {
  if (!katalog) return null;
  const gelesen = Array.isArray(ergebnisse)
    ? new Set(ergebnisse.map((r) => r && r.anforderung && r.anforderung.code).filter(Boolean)) : null;
  return {
    katalogVersion: katalog.version,
    regeln: katalog.anforderungen
      .filter((a) => !gelesen || gelesen.has(a.code))
      .map((a) => ({ code: a.code, regelVersion: a.regelVersion, quelle: a.quelle, autoritaet: a.autoritaet })),
  };
}

// ------------------------------------------------------------
//  L'HISTOIRE DU CATALOGUE (pure ; le magasin vit dans le Datencenter).
// ------------------------------------------------------------

/** Une ligne d'histoire : ce que le catalogue était, et quand on l'a VU. */
const zeile = (katalog, am) => ({
  version: katalog.version,
  beobachtetAb: am,
  beobachtetBis: null,
  anforderungen: katalog.anforderungen.map((a) => ({
    code: a.code, familie: a.familie, regelVersion: a.regelVersion, quelle: a.quelle,
    autoritaet: a.autoritaet, blockierend: a.blockierendEntschieden ? a.blockierend : null,
    regime: a.regime, funktionen: a.funktionen, gilt: a.gilt,
  })),
  vorwarnung: katalog.vorwarnung,
  fehlendeQuellen: katalog.fehlendeQuellen.slice(),
});

/**
 *  ÉCRIRE LA SUITE, JAMAIS RÉÉCRIRE. Rend `{ historie, geaendert, zeile }`.
 *  La même version vue deux fois ne change rien (un rejeu ne fabrique pas de
 *  ligne) ; une version neuve CLÔT la précédente à l'instant de l'observation
 *  et s'ajoute. Une ligne passée ne se modifie jamais.
 *
 *  Un catalogue LU PARTIELLEMENT (`fehlendeQuellen` non vide) ne s'écrit
 *  pas : il dirait qu'une famille a disparu le jour où une source ne répondait
 *  pas, et une décision relue plus tard croirait la règle abrogée.
 */
export function katalogFortschreiben(historie, katalog, { am = null } = {}) {
  const alt = Array.isArray(historie) ? historie.filter((z) => z && txt(z.version)) : [];
  if (!katalog || !txt(katalog.version)) return { historie: alt, geaendert: false, zeile: null, grund: "ohne_katalog" };
  if (katalog.fehlendeQuellen && katalog.fehlendeQuellen.length) {
    return { historie: alt, geaendert: false, zeile: null, grund: "katalog_unvollstaendig" };
  }
  if (!txt(am)) return { historie: alt, geaendert: false, zeile: null, grund: "ohne_zeitpunkt" };
  const letzte = alt.length ? alt[alt.length - 1] : null;
  if (letzte && letzte.version === katalog.version) return { historie: alt, geaendert: false, zeile: letzte, grund: null };
  const neu = alt.map((z, i) => (i === alt.length - 1 ? { ...z, beobachtetBis: txt(z.beobachtetBis) || am } : z));
  const z = zeile(katalog, am);
  return { historie: [...neu, z], geaendert: true, zeile: z, grund: null };
}

/**
 *  LE CATALOGUE TEL QU'ON LE CONNAISSAIT À UN INSTANT. Rend la ligne dont la
 *  fenêtre d'observation contient l'instant, ou `null`, et `null` veut dire
 *  « on ne sait pas » : avant la première observation, le magasin ne peut
 *  rien affirmer de la règle qui valait.
 */
export function katalogAm(historie, zeitpunkt) {
  const t = new Date(zeitpunkt).getTime();
  if (!Array.isArray(historie) || Number.isNaN(t)) return null;
  for (const z of historie) {
    if (!z) continue;
    const ab = new Date(z.beobachtetAb).getTime();
    const bis = z.beobachtetBis ? new Date(z.beobachtetBis).getTime() : Infinity;
    if (!Number.isNaN(ab) && ab <= t && t < bis) return z;
  }
  return null;
}
