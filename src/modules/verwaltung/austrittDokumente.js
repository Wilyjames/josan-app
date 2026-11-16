// ============================================================
//  H3 · tour 5 de la relecture (06.11.2026) — LA CASCADE DU DÉPART N'EST
//  PLUS ABANDONNÉE EN SILENCE.
//  Le tour 3 avait posé `h3RegisterGeprueft()` en tête de
//  `mitarbeiterEntfernt` : quand state:verwaltung tombait, la garde JETAIT
//  avant les neuf branches de la cascade, dont aucune ne touche le registre
//  (Nachweise, Anträge, Fahrzeug, Fahrgemeinschaft, Unterkunft, Material,
//  cloches). Or App.jsx a déjà retiré la fiche des Stammdaten et n'attend la
//  cascade qu'avec un `console.warn` : l'homme partait, rien ne se faisait,
//  personne ne le voyait, et rien ne la relançait (la base, elle, la faisait).
//  Désormais SEULE la branche des Dokumente (la seule qui réécrit le
//  registre) passe son tour, comme `freigabenEntfallen` ; les autres se font.
//  Le saut s'annonce par la boîte de l'app (FrageHost, lib/frage.js), une
//  fois, en allemand, avec « Erneut versuchen » : l'archivage des Dokumente
//  du partant est rejoué SEUL, après une lecture sûre (sinon refus nommé,
//  rien n'est écrit, la boîte revient). Fichier neuf : verwaltung/
//  repository.js est cité par ligne et sa longueur est épinglée.
//  TOUR 6 (mineurs 1, 2, 5 du relecteur) : (1) la boîte s'ouvre AVANT que les
//  autres branches aient tourné : elle ne promet plus qu'elles sont
//  « erledigt », nomme aussi les Urlaubsfreigaben (`freigabenEntfallen`, l.116,
//  saute sur le même registre illisible) et ne dit plus « nichts geändert »
//  après « verbucht » ; (2) le nouvel essai passe par la FILE du registre
//  (`sSeriell` : verrou entre onglets, rejeu sur collision) et rejoue aussi
//  les Freigaben ; tout échec ramène la boîte (plus de `console.warn` muet) ;
//  (5) seules les pièces encore ACTIVES sont archivées (banc A3).
// ============================================================
import { frage } from "../../lib/frage.js";
import { sGet, sSet, sSeriell } from "../../lib/storage.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { h3RegisterGeprueft } from "./sichereLesung.js";

const VERWALTUNG_SCHLUESSEL = "state:verwaltung";   // = VERWALTUNG_KEY (./repository.js), sans cycle d'import
export const AUSTRITT_DOKUMENTE_TITEL = "Dokumente nicht archiviert";
export const AUSTRITT_DOKUMENTE_TEXT = "Der Austritt wurde verbucht, aber die Verwaltungsdaten konnten nicht sicher gelesen werden. Deshalb wurden die Dokumente des Mitarbeiters NICHT archiviert und seine offenen Urlaubsfreigaben NICHT als entfallen markiert; an den Verwaltungsdaten selbst wurde nichts geändert. Die übrigen Schritte des Austritts laufen davon unabhängig weiter. Bitte erneut versuchen, sobald die Verbindung steht.";

/** Archive les Dokumente ENCORE ACTIFS du partant et passe ses Freigaben
 *  `offen` à `entfallen`, après une lecture sûre du registre (sinon lève
 *  `verwaltungUnlesbar`, rien n'est écrit). Dans la FILE du registre
 *  (`sSeriell`) : verrou entre onglets, rejeu sur collision. Même écriture et
 *  même trace que les branches de `mitarbeiterEntfernt`. Rend le nombre de
 *  Dokumente archivés. */
export function austrittDokumenteArchivieren(mitarbeiterId, akteur) {
  return sSeriell(VERWALTUNG_SCHLUESSEL, () => austrittNachholen(mitarbeiterId, akteur));
}
async function austrittNachholen(mitarbeiterId, akteur) {
  const S = (await sGet(VERWALTUNG_SCHLUESSEL, null)) || {}; h3RegisterGeprueft();
  const docs = Array.isArray(S.maDokumente) ? S.maDokumente : [];
  const betroffen = docs.filter((d) => d && d.mitarbeiterId === mitarbeiterId && !d.deletedAt);
  const alleF = (S.urlaubFreigaben && typeof S.urlaubFreigaben === "object") ? S.urlaubFreigaben : {};
  const freigaben = Object.values(alleF).filter((f) => f && f.maId === mitarbeiterId && f.status === "offen");
  if (!betroffen.length && !freigaben.length) return 0;
  const jetzt = new Date().toISOString(); const ids = new Set(betroffen.map((d) => d.id));
  const neuF = { ...alleF };
  for (const f of freigaben) neuF[f.antragId] = { ...f, status: "entfallen", grund: "Mitarbeiter entfernt — keine Freigabe mehr möglich", entschiedenVon: akteur || null, entschiedenAm: jetzt };
  await sSet(VERWALTUNG_SCHLUESSEL, { ...S, maDokumente: docs.map((d) => (d && ids.has(d.id) ? { ...d, deletedAt: jetzt, archiviertGrund: "mitarbeiter_entfernt" } : d)),
    ...(freigaben.length ? { urlaubFreigaben: neuF } : {}) });
  for (const d of betroffen) {
    try {
      await ohneWarten(logEreignis({ domaene: "verwaltung", aktion: "dokument_archiviert", akteur: akteur || null, ref: d.id,
        vorher: d.ablaufAm || "—", nachher: null, grund: "Mitarbeiter entfernt", details: { mitarbeiterId, typId: d.typId } }));
    } catch (err) { console.warn("[verwaltung] Verlauf", err); }
  }
  for (const f of freigaben) {
    try {
      await ohneWarten(logEreignis({ domaene: "verwaltung", aktion: "einsatz_freigabe_entfallen", akteur: akteur || null,
        vorher: "offen", nachher: "entfallen", grund: "Mitarbeiter entfernt",
        ref: { antragId: f.antragId, maName: f.maName, von: f.von, bis: f.bis }, details: { mitarbeiterId, schichten: (f.schichten || []).length } }));
    } catch (err) { console.warn("[verwaltung] Verlauf", err); }
  }
  return betroffen.length;
}

/** Annonce le saut de la branche des Dokumente ; « Erneut versuchen » la
 *  rejoue seule. Ne lève jamais. */
export function austrittDokumenteMelden(mitarbeiterId, akteur, name = null) {
  try {
    frage({ titel: AUSTRITT_DOKUMENTE_TITEL, text: AUSTRITT_DOKUMENTE_TEXT,
      details: `Mitarbeiter: ${name || mitarbeiterId}`, gefahr: false, okLabel: "Erneut versuchen", abbrechenLabel: "Später" })
      .then((ja) => (ja ? austrittDokumenteArchivieren(mitarbeiterId, akteur)
        .catch((e) => { if (!(e && e.verwaltungUnlesbar)) console.warn("[verwaltung] Dokumente des entfernten Mitarbeiters:", e); austrittDokumenteMelden(mitarbeiterId, akteur, name); }) : null))   // tour 6 : TOUT échec ramène la boîte
      .catch(() => { /* la boîte fermée : rien ne repart */ });
  } catch { /* sans hôte : la question attend (lib/frage.js) */ }
}
