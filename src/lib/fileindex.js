// ============================================================
//  03.09.2026, R21 (Dateien et Postfach) — L'INDEX DES FICHIERS, ET SON
//  INVARIANT.
//
//  Le dossier R21 (transversal « integrite ») pose l'invariant du lieu en
//  toutes lettres : « le fileindex et les fichiers reels d'accord — AUCUNE
//  LIGNE SANS FICHIER, AUCUN FICHIER SANS LIGNE ». Jusqu'ici aucun organe de
//  la maison ne savait le DIRE : `state:fileindex` n'a qu'un seul ecrivain
//  (`lib/files.js` `saveFile`, qui ajoute une ligne en best-effort dans un
//  `try/catch`) et AUCUN effaceur — ni la cascade de suppression d'une
//  Baustelle (`lib/baustelleCascade.js`), ni le retrait d'une photo
//  (`modules/dateien/repository.js`) n'y touchent. L'index ne peut donc que
//  grossir, et il est la SEULE porte vers les binaires a la restauration
//  (`lib/backup.js` l.189, `modules/demo/global.js` l.313) : une ligne morte
//  y fait echouer une restauration, un fichier sans ligne y est perdu.
//
//  Ce module ne DECIDE rien et n'ECRIT rien : il rapproche et il nomme, comme
//  `dubletten` le fait pour les doublons. La reparation d'un ecart appartient
//  a l'ecrivain de l'index (`lib/files.js`, hors R21) et a la cascade.
//
//  Les deux sens ne se mesurent pas avec les memes moyens :
//   · LIGNE SANS FICHIER — verifiable PARTOUT : on relit `file:<id>`.
//   · FICHIER SANS LIGNE — verifiable seulement la ou les clefs se listent
//     (magasin en memoire, sauvegarde, export). En production, il n'existe
//     pas d'API de listage — c'est precisement la raison d'etre de l'index
//     (audit 23.07). D'ou deux portes distinctes, et aucune illusion.
// ============================================================
import { sGet, sDateiMeta, istTeamModus, DEMO } from "./storage.js";   // r363.8 TEMPO-ARCH : sDateiMeta = Köpfe ohne Octets (Ende der Datei)

export const FILEINDEX_KEY = "state:fileindex";
export const DATEI_PRAEFIX = "file:";

const alsListe = (v) => (Array.isArray(v) ? v : []);
const alsId = (x) => (x && typeof x === "object" ? String(x.id || "") : String(x == null ? "" : x));

/** Les ids de l'index, nettoyes — l'index a porte des chaines ET des objets
 *  `{ id, name }` selon les epoques (cf. le banc de la sauvegarde) : les deux
 *  formes se lisent, aucune n'est perdue en silence. */
export function fileindexIds(index) {
  return alsListe(index).map(alsId).filter(Boolean);
}

/**
 * L'ABGLEICH, pur. `index` = le contenu de `state:fileindex` ;
 * `vorhandeneIds` = les ids dont le binaire `file:<id>` existe reellement.
 * Rend les deux ecarts nommes, plus les lignes en double (l'index est une
 * LISTE : rien n'empeche deux lignes pour un fichier).
 */
export function fileindexAbgleich(index = [], vorhandeneIds = []) {
  const zeilen = fileindexIds(index);
  const daten = new Set(alsListe(vorhandeneIds).map(alsId).filter(Boolean));
  const gesehen = new Set();
  const doppelt = [];
  for (const id of zeilen) {
    if (gesehen.has(id)) { if (!doppelt.includes(id)) doppelt.push(id); }
    gesehen.add(id);
  }
  const zeilenOhneDatei = [...gesehen].filter((id) => !daten.has(id));
  const dateienOhneZeile = [...daten].filter((id) => !gesehen.has(id));
  return {
    zeilen: zeilen.length, eindeutig: gesehen.size, dateien: daten.size,
    zeilenOhneDatei, dateienOhneZeile, doppelt,
    stimmt: !zeilenOhneDatei.length && !dateienOhneZeile.length && !doppelt.length,
    text: !zeilenOhneDatei.length && !dateienOhneZeile.length && !doppelt.length
      ? `${gesehen.size} Dateien, Index stimmt`
      : [zeilenOhneDatei.length ? `${zeilenOhneDatei.length} Zeile(n) ohne Datei` : "",
        dateienOhneZeile.length ? `${dateienOhneZeile.length} Datei(en) ohne Zeile` : "",
        doppelt.length ? `${doppelt.length} doppelte Zeile(n)` : ""].filter(Boolean).join(", "),
  };
}

/**
 * LE SENS VERIFIABLE PARTOUT : chaque ligne de l'index a-t-elle encore son
 * binaire ? Lit l'index, relit chaque `file:<id>`. Ne dit RIEN du sens
 * inverse (voir l'en-tete) — et ne l'invente pas.
 */
export async function fileindexZeilenPruefen() {
  const index = await sGet(FILEINDEX_KEY, []);
  const ids = fileindexIds(index);
  const paare = await Promise.all(ids.map(async (id) => {
    const f = await sGet(DATEI_PRAEFIX + id, null);
    return [id, !!(f && f.data)];
  }));
  const vorhanden = paare.filter(([, ok]) => ok).map(([id]) => id);
  return { ...fileindexAbgleich(index, vorhanden), geprueft: ids.length };
}

/**
 * A10 — « le fichier dont le module lecteur a disparu ». `gelesene` = tous
 * les fileId qu'un lecteur de l'app revendique encore (photos d'un Kasten,
 * LN, Tankbelege, antraege…). Ce qui reste est ORPHELIN : le binaire vit, il
 * pese, il part au Backup, et plus aucun ecran ne peut l'ouvrir.
 * Aucune suppression n'est faite ici : un orphelin se CONSTATE, il se purge
 * sur decision (le Speicher / le cron P8), jamais au passage d'une lecture.
 */
export function verwaisteDateien(index = [], gelesene = []) {
  const beansprucht = new Set(alsListe(gelesene).map(alsId).filter(Boolean));
  const alle = [...new Set(fileindexIds(index))];
  const verwaist = alle.filter((id) => !beansprucht.has(id));
  return { alle: alle.length, beansprucht: beansprucht.size, verwaist,
    text: verwaist.length ? `${verwaist.length} verwaiste Datei(en)` : "keine verwaisten Dateien" };
}

// ============================================================
//  r363.8 · TEMPO-ARCH (Deploy-Messung r363.7.1, 01.11.2026) — DIE DIAGNOSE
//  PRÜFT DIE DATEIEN ÜBER IHRE KÖPFE, NICHT ÜBER IHRE OCTETS.
//
//  GEMESSEN (Prod, master, warm) : Diagnose öffnen = 14,9 MB in 79 Requests,
//  `file:*`-Blobs bis 2,2 MB. Leser : `fileindexZeilenPruefen` (Datei-
//  Integrität, SystemLupe), das JEDE Datei ganz liest, nur um `data` zu sehen.
//
//  `fileindexKoepfePruefen` stellt dieselbe Frage über `sDateiMeta`
//  (RPC app_state_datei_meta, SECURITY INVOKER : dieselbe RLS wie ein GET) :
//  `groesse > 0` ⇔ `data` nicht leer — dasselbe Urteil wie `!!f.data`. Eine
//  Datei, die der Server nicht nennt (fehlt, verborgen, wartet in der
//  Schlange), liest der alte Weg einzeln — eine fehlende Datei kostet keine
//  Octets. Kann der Server keine Köpfe geben (Tür fehlt, Fehler), wird
//  NICHTS geladen : das Ergebnis sagt `ungeprueft` (kein « stimmt », keine
//  « tote Zeile »), und die volle Prüfung (`fileindexZeilenPruefen`, lädt
//  Inhalte) bleibt ein Klick. Demo und Einzelplatz : der Speicher ist im
//  Gerät — der alte Weg, unverändert.
// ============================================================
export const KOEPFE_GRUPPE = 200;   // die RPC nimmt höchstens 200 Schlüssel
export async function fileindexKoepfePruefen() {
  if (DEMO || !istTeamModus()) return { ...(await fileindexZeilenPruefen()), quelle: "inhalte" };
  const index = await sGet(FILEINDEX_KEY, []);
  const eindeutig = [...new Set(fileindexIds(index))];
  const vorhanden = [], einzeln = [];
  let bytes = 0;
  for (let i = 0; i < eindeutig.length; i += KOEPFE_GRUPPE) {
    const teil = eindeutig.slice(i, i + KOEPFE_GRUPPE);
    const meta = await sDateiMeta(teil.map((id) => DATEI_PRAEFIX + id));
    if (meta == null) {
      const a = fileindexAbgleich(index, eindeutig);
      return { ...a, dateien: null, stimmt: null, ungeprueft: true, geprueft: 0, quelle: "koepfe",
        text: "Dateien nicht geprüft — Kopf-Lesung nicht verfügbar" };
    }
    for (const id of teil) {
      const m = meta[DATEI_PRAEFIX + id];
      if (!m) einzeln.push(id);
      else if (m.groesse != null && m.groesse > 0) { vorhanden.push(id); bytes += m.groesse; }
    }
  }
  const nachgelesen = await Promise.all(einzeln.map(async (id) => {
    const f = await sGet(DATEI_PRAEFIX + id, null);
    return [id, !!(f && f.data)];
  }));
  for (const [id, ok] of nachgelesen) if (ok) vorhanden.push(id);
  return { ...fileindexAbgleich(index, vorhanden), geprueft: fileindexIds(index).length, quelle: "koepfe", bytes };
}
