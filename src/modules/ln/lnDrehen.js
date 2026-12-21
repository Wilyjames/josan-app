// ============================================================
//  HF22 · 17.11.2026 (propriétaire, via M6) — LE LEISTUNGSNACHWEIS SE TOURNE.
//
//  « les PDF des Leistungsnachweise viennent souvent penchés — on doit avoir
//  un outil pour tourner le Leistungsnachweis ».
//
//  LA PORTE. Elle range la pièce tournée sous une id NEUVE, puis raccroche le
//  Nachweis (state:ln) à cette pièce. RIEN N'EST JETÉ : la pièce d'avant reste
//  au magasin sous son id, et le rec la nomme dans `fassungen` (la Fassung
//  précédente, avec l'auteur, l'heure et le tour demandé). Le statut, la
//  Prüfung, le Zeitraum, le Haken : intouchés — tourner n'est pas juger.
//
//  LE DROIT : celui de `lnHochladen` et de `dateiLoeschen` (domaine
//  « dateien » de la matrice, lib/roles.js), lu sur l'acteur de session. Ici
//  la garde NE SE TAIT PAS hors profil : un Mitarbeiter ou une session sans
//  profil ne tourne rien (`komm:alle_sehen` est un droit de LIRE, il n'entre
//  pas dans ce jugement).
//
//  LA CLÉ : `ln:drehen`, AUS par défaut. AUS = aucun bouton, et la porte
//  refuse. docs/schalter/ln-drehen.md
// ============================================================
import { sGet, sSet, seriellesRepository, dualSchreiben } from "../../lib/storage.js";
import { schalterAn } from "../../data/backendFlag.js";
import { darfSchreiben, schreibRechteAktuell, istProfil } from "../../lib/roles.js";
import { verlaufAkteur, logEreignis } from "../../lib/verlauf.js";
import { torWache } from "../../lib/torwache.js";
import { saveFile, getFile } from "../../lib/files.js";
import { uid } from "../../lib/format.js";
import { dateiDrehen, drehungText } from "../../lib/dateiDrehen.js";
import { LN_KEY, spiegleLnRec } from "./repository.js";

export const LN_DREHEN_SCHALTER = "ln:drehen";
export const LN_DREHEN_BEREICH = "dateien";
export const LN_DREHEN_AUS = "Das Drehen von Leistungsnachweisen ist nicht eingeschaltet.";
export const LN_DREHEN_KEIN_RECHT = "Keine Berechtigung: nur wer Leistungsnachweise ablegen darf, dreht sie.";
export const LN_DREHEN_UNBEKANNT = "Diese Datei gehört zu keinem Leistungsnachweis.";
export const LN_DREHEN_VERALTET = "Der Leistungsnachweis wurde inzwischen geändert — bitte neu öffnen.";

export function lnDrehenAn() { try { return schalterAn(LN_DREHEN_SCHALTER) === true; } catch { return false; } }

/** Le droit de tourner, pour l'écran ET pour la porte : un PROFIL de la
 *  Disposition qui écrit dans « dateien ». Rien d'autre. */
export function lnDrehenDarf(akteur = verlaufAkteur()) {
  const drole = akteur && akteur.drole ? String(akteur.drole).trim() : "";
  if (!drole || !istProfil(drole)) return false;
  return darfSchreiben(LN_DREHEN_BEREICH, drole, schreibRechteAktuell()) === true;
}

/** Les pièces d'un rec : `[{ fileId, fname }]` (la première d'abord). */
function recDateien(rec) {
  if (!rec) return [];
  if (Array.isArray(rec.dateien) && rec.dateien.length) return rec.dateien.filter((d) => d && d.fileId);
  return rec.fileId ? [{ fileId: rec.fileId, fname: rec.fname || "" }] : [];
}

/** À quel Nachweis cette pièce appartient-elle ? `{ key, rec }` ou `null`.
 *  Pur : `ln` est le contenu de state:ln. */
export function lnDrehZiel(ln, fileId) {
  const id = String(fileId || "").trim();
  if (!id || !ln || typeof ln !== "object") return null;
  for (const key of Object.keys(ln)) {
    const rec = ln[key];
    if (rec && typeof rec === "object" && recDateien(rec).some((d) => String(d.fileId) === id)) return { key, rec };
  }
  return null;
}
export async function lnDrehZielLesen(fileId) { return lnDrehZiel(await sGet(LN_KEY, {}), fileId); }

const _roh = {
  /** Tourne LA pièce `fileId` du Nachweis qui la porte.
   *  `schritte` : `{ [page]: degrés }` (90, 180, 270 ; sens horaire).
   *  Rend `{ ln, rec, key, dateiId, datei, vorher }`.
   *  @rueckweg lnDrehen — le tour inverse (270° défait 90°) ; la pièce d'avant reste rangée, nommée dans `rec.fassungen`. */
  async lnDrehen({ fileId, schritte, baustelle = "" } = {}) {
    if (!lnDrehenAn()) throw new Error(LN_DREHEN_AUS);
    const akteur = verlaufAkteur();
    if (!lnDrehenDarf(akteur)) throw new Error(LN_DREHEN_KEIN_RECHT);
    const alt = String(fileId || "").trim();
    const ln0 = (await sGet(LN_KEY, {})) || {};
    const ziel = lnDrehZiel(ln0, alt);
    if (!ziel) throw new Error(LN_DREHEN_UNBEKANNT);
    const quelle = await getFile(alt);
    if (!quelle || !quelle.data) throw new Error("Datei nicht gefunden");
    const { datei, liste } = await dateiDrehen(quelle, schritte);
    const neuId = "lnd-" + uid() + uid();
    await saveFile(neuId, datei);
    // Le magasin est relu APRÈS le dépôt : un autre onglet a pu juger ou
    // remplacer la pièce pendant que celle-ci se tournait.
    const ln1 = (await sGet(LN_KEY, {})) || {};
    const jetztRec = ln1[ziel.key] || null;
    if (!jetztRec || !recDateien(jetztRec).some((d) => String(d.fileId) === alt)) throw new Error(LN_DREHEN_VERALTET);
    const jetzt = new Date().toISOString();
    const wer = (akteur && akteur.name) || "LN-Management";
    const fname = (recDateien(jetztRec).find((d) => String(d.fileId) === alt) || {}).fname || "";
    const rec = {
      ...jetztRec,
      ...(String(jetztRec.fileId) === alt ? { fileId: neuId } : {}),
      ...(Array.isArray(jetztRec.dateien) && jetztRec.dateien.length
        ? { dateien: jetztRec.dateien.map((d) => (d && String(d.fileId) === alt ? { ...d, fileId: neuId } : d)) } : {}),
      fassungen: [...(Array.isArray(jetztRec.fassungen) ? jetztRec.fassungen : []),
        { fileId: alt, fname, nachfolger: neuId, gedreht: liste, von: wer, ts: jetzt }],
    };
    const ln = { ...ln1, [ziel.key]: rec };
    await sSet(LN_KEY, ln);
    if (dualSchreiben()) { try { await spiegleLnRec(ziel.key, rec); } catch (e) { console.warn("[ln-drehen] Spiegel", e); } }
    await logEreignis({ aktion: "ln_gedreht", akteur: wer, rolle: (akteur && akteur.drole) || undefined, domaene: "ln", ref: ziel.key,
      vorher: alt, nachher: neuId, dateien: [neuId],
      details: { baustelle: baustelle || jetztRec.baustelle || null, fname: fname || null, drehung: drehungText(liste), seiten: liste } });
    return { ln, rec, key: ziel.key, dateiId: neuId, datei, vorher: alt };
  },
};

// La garde de la maison (torwache.js), sous le MÊME domaine que `lnHochladen` : la matrice clé → domaine du serveur
// (state:ln : ln, dateien, tankbeleg_zuordnung) reste celle d'hier. Le jugement plus strict (profil obligatoire) est dans la porte.
export const lnDrehenRepository = seriellesRepository(LN_KEY, _roh, { wache: torWache("ln", { je: { lnDrehen: LN_DREHEN_BEREICH } }) });
export const lnDrehen = (args) => lnDrehenRepository.lnDrehen(args);
