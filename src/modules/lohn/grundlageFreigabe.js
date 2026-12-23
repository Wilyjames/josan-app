// ============================================================
//  A6 · 23.12.2026 (décision COORD4) — LOHN-GRUNDLAGE DIT QUI N'EST PAS ENCORE FREIGEGEBEN.
//
//  Ce fichier sort TOUTES les personnes du mois, et cela ne change pas. Il ne disait pas lesquelles n'ont pas de
//  Lohn-Freigabe : le DATEV du Lohn-Monat, lui, le dit depuis la décision 1. Ici : la question avant (CSV et DATEV) et, dans la
//  CSV seulement, une dernière colonne « Freigegeben ». Aucun montant, aucune ligne ne change ; le DATEV reste à l'octet.
//  La Freigabe est lue par la même porte et la même identité que l'écran Lohn-Monat.
// ============================================================
import { tt } from "../../i18n.js";
import { istFreigegeben, lohnRepository } from "./repository.js";
import { lohnZeileFreigabeId } from "./lohnGruppeMaId.js";

export const FREIGEGEBEN_SPALTE = "Freigegeben";

/** Pur. `liste` null = la lecture est tombée : « unbekannt », jamais « nein ». */
export function freigabeStand(rows, mk, sd, liste) {
  const zeilen = Object.values(rows || {}), frei = (v) => istFreigegeben(liste, mk, lohnZeileFreigabeId(sd, v.nom, v), v);
  return { gelesen: !!liste, gesamt: zeilen.length,
    offen: liste ? zeilen.filter((v) => !frei(v)).map((v) => v.nom).sort((a, b) => a.localeCompare(b)) : [],
    wort: (v) => (liste ? (frei(v) ? "ja" : "nein") : "unbekannt") };
}

export async function grundlageFreigabe(rows, mk, sd) {
  const aus = { gefallen: null }; let liste = null;
  try { const l = await lohnRepository.freigaben(aus); liste = aus.gefallen ? null : l; } catch { /* nicht lesbar : bleibt null */ }
  return freigabeStand(rows, mk, sd, liste);
}

/** Der Satz vor dem Export, oder `null`, wenn alle freigegeben sind. */
export function grundlageFrage(st, titel) {
  if (st.gelesen && !st.offen.length) return null;
  return { titel, gefahr: false, okLabel: tt("Datei jetzt erstellen"),
    text: st.gelesen
      ? tt(st.offen.length === 1 ? "1 Person ist noch nicht freigegeben. Sie steht trotzdem in der Datei." : "{n} Personen sind noch nicht freigegeben. Sie stehen trotzdem in der Datei.").replace("{n}", String(st.offen.length))
      : tt("Die Lohn-Freigaben konnten nicht gelesen werden. Die Datei enthält alle Personen, ob freigegeben oder nicht."),
    ...(st.offen.length ? { details: `${st.offen.length} / ${st.gesamt} — ${st.offen.join(", ")}` } : {}) };
}

/** → der Stand, oder `null`, wenn der Mensch abbricht. */
export async function grundlageFragen(rows, mk, sd, titel, frage) {
  const st = await grundlageFreigabe(rows, mk, sd), f = grundlageFrage(st, titel);
  return !f || (await frage(f)) ? st : null;
}
