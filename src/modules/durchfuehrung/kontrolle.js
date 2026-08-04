// ============================================================
//  Bloc 7 (mission 48) — LE CYCLE DE CONTRÔLE DE LA PRÉSENCE RÉELLE.
//
//  « Le planning ne doit pas être automatiquement considéré comme la
//    réalité. » Le comparatif Plan ⇄ Réalité existe (praesenzVergleich,
//  modules/ln/klaerung.js) ; ICI vit ce qui manquait :
//   · le STATUT de contrôle par Schicht (les six états suggérés) ;
//   · la décision de l'Einsatzleiter — « valider la situation finale ;
//     clôturer le contrôle » — stockée, horodatée, tracée.
//
//  Magasin : state:elkontrolle = { `${tag}|${bi}|${d}`:
//    { status: 'bestaetigt'|'abgeschlossen', wer, ts, bemerkung } }
//  Clés pipe `tag|bi|d` — la cascade Baustelle les réindexe comme
//  state:ln (remapMap), une entrée ne glisse jamais vers un autre Kasten.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";

export const KONTROLLE_KEY = "state:elkontrolle";
export const KONTROLLE_QK = ["elkontrolle"];
export const kontrollKey = (tag, bi, d) => `${tag}|${bi}|${d}`;

// Les six états suggérés par la mission — dérivés des faits, jamais saisis
// à la main (sauf les deux derniers, qui SONT la décision de l'Einsatzleiter).
export const KONTROLL_STATUS = [
  "noch nicht gemeldet",
  "vom SAKRA gemeldet",
  "Abweichung gemeldet",
  "in Klärung",
  "vom Einsatzleiter bestätigt",
  "abgeschlossen",
];

/** Écart d'une personne entre plan et réalité (fonde « Abweichung gemeldet »). */
const hatAbweichung = (p) =>
  !!(p.nichtDurchgefuehrt || p.anwesend === "abwesend" || p.ersatz
    || (p.real && ((p.real.von && p.real.von !== p.geplant.von)
      || (p.real.bis && p.real.bis !== p.geplant.bis))));

/** Le statut de contrôle d'UN groupe (Kasten-jour) de praesenzVergleich.
 *  `klaerungen` : les Klärungen de CE ref ; `elk` : l'entrée state:elkontrolle. */
export function kontrollStatus(gruppe, { klaerungen = [], elk = null } = {}) {
  if (elk && elk.status === "abgeschlossen") return "abgeschlossen";
  if (elk && elk.status === "bestaetigt") return "vom Einsatzleiter bestätigt";
  if ((klaerungen || []).some((k) => k.status !== "abgeschlossen")) return "in Klärung";
  const personen = (gruppe && gruppe.personen) || [];
  const gemeldet = personen.some((p) => p.anwesend || p.real);
  if (gemeldet && personen.some(hatAbweichung)) return "Abweichung gemeldet";
  if (gemeldet) return "vom SAKRA gemeldet";
  return "noch nicht gemeldet";
}

const _roh = {
  async liste(tag = null) {
    const S = await sGet(KONTROLLE_KEY, {});
    if (!tag) return S || {};
    const out = {};
    for (const [k, v] of Object.entries(S || {})) if (k.startsWith(tag + "|")) out[k] = v;
    return out;
  },

  /** La décision de l'Einsatzleiter : 'bestaetigt' (situation finale validée),
   *  'abgeschlossen' (contrôle clôturé) ou 'offen' (retirer la décision).
   *  Tracée au Verlauf central : ancien→nouveau, acteur+rôle, date+heure, motif. */
  async setzen({ tag, bi, d, status, wer, bemerkung, baustelle }) {
    if (!tag || bi == null || d == null) throw new Error("Schicht unvollständig");
    if (!["bestaetigt", "abgeschlossen", "offen"].includes(status))
      throw new Error("Unbekannter Kontroll-Status");
    const S = await sGet(KONTROLLE_KEY, {});
    const k = kontrollKey(tag, bi, d);
    const alt = (S || {})[k] || null;
    const neu = { ...(S || {}) };
    const ts = new Date().toISOString();
    if (status === "offen") delete neu[k];
    else neu[k] = { status, wer: clean(wer) || null, ts, bemerkung: clean(bemerkung) || null };
    await sSet(KONTROLLE_KEY, neu);
    try {
      await logEreignis({
        domaene: "durchfuehrung", aktion: "kontrolle_" + status,
        akteur: wer || null,
        vorher: (alt && alt.status) || "offen", nachher: status,
        grund: clean(bemerkung) || null,
        ref: { tag, bi, d, baustelle: clean(baustelle) || null },
      });
    } catch (e) { console.warn("[kontrolle] Verlauf", e); }
    try { queryClient.invalidateQueries({ queryKey: KONTROLLE_QK }); } catch { /* hors React */ }
    return status === "offen" ? null : neu[k];
  },
};

export const kontrolleRepository = seriellesRepository(KONTROLLE_KEY, _roh, { nurLesen: ["liste"] });
