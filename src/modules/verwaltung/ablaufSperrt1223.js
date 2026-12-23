// ============================================================
//  23.12.2026 — OHNE SPERRE KEIN BLOCKIEREN : la cloche « abgelaufen » ne dit « nicht mehr planbar » que si la porte du
//  plan (maPlanbar) ferme vraiment la personne à cause de CE document. Sinon : un rappel. Miroir serveur :
//  dokument_ablauf_sperrt(uuid) (20261223152100). PUR, rien n'est lu ni écrit.
// ============================================================
import { maPlanbar } from "./logic.js";
import { mitStandardFunktion } from "../../lib/funktionen.js";

export const ERNEUERN_MA = "Bitte lade das neue Dokument in deiner Personalakte hoch.";
export const NICHT_PLANBAR = "nicht mehr planbar";
export const NUR_ERINNERUNG = "Erinnerung, kein Sperrgrund";

/** @returns (d) => vrai si le document échu `d` ({ id, mitarbeiterId }) ferme son porteur ce jour-là. */
export function ablaufSperrtFrage(S, mitarbeiter, now) {
  const jeMa = new Map();
  return (d) => {
    const ma = String((d && d.mitarbeiterId) || ""); if (!ma || d.maFehlt) return false;   // fiche disparue : personne à planifier
    if (!jeMa.has(ma)) {
      const m = (mitarbeiter || []).find((x) => x && String(x.id) === ma), eigene = S.maFunktionen && S.maFunktionen[ma];
      const fn = mitStandardFunktion(Array.isArray(eigene) && eigene.length ? eigene : (m && m.funktionen) || []);
      const p = maPlanbar((S.maDokumente || []).filter((x) => x && !x.deletedAt && String(x.mitarbeiterId) === ma), S.dokumentTypen || [], fn, now, null, { maId: ma });
      jeMa.set(ma, new Set(((p && p.gruende) || []).map((g) => g.dokumentId).filter(Boolean)));
    }
    return jeMa.get(ma).has(d.id);
  };
}
