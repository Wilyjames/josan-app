// ============================================================
//  BÜRO-STUNDEN — cahier §6 (Bloc 2.3)
//
//  « Baustelle et bureau, séparés. Deux calculs qui ne se mélangent jamais,
//    même pour la même personne. Le bureau suit ce que le Lohnmanager saisit
//    et valide, pas l'Einsatztabelle. L'application doit afficher : heures et
//    montant Baustelle ; heures et montant Büro ; total final clairement
//    ventilé. »
//
//  La source du Büro est donc une SAISIE — jamais une déduction du plan.
//  Chaque écriture passe par la trace universelle (cahier §1).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { netMinutes } from "../../lib/lohn.js";

export const BUERO_KEY = "state:buero"; // [{id, maId, datum, von, bis, stunden, notiz, akteur, ts}]
export const BUERO_QK = ["lohn", "buero"];

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const _roh = {
  async liste() {
    const l = await sGet(BUERO_KEY, []);
    return Array.isArray(l) ? l : [];
  },

  /** Saisie du Lohn-Managers. Heures : soit von/bis (net, avec Pausenregel),
   *  soit un nombre d'heures direct. */
  async eintragen({ maId, datum, von = "", bis = "", stunden = null, notiz = "", akteur }) {
    if (!maId || !datum) throw new Error("Mitarbeiter und Datum sind Pflicht.");
    const net = stunden != null && stunden !== ""
      ? Math.max(0, +stunden || 0)
      : Math.round((netMinutes(von, bis) / 60) * 100) / 100;
    if (!(net > 0)) throw new Error("Keine Stunden — von/bis oder Stundenzahl angeben.");
    const ein = { id: rid(), maId, datum, von, bis, stunden: net, notiz, akteur: akteur || "Lohnbüro", ts: new Date().toISOString() };
    const alt = await _roh.liste();
    await sSet(BUERO_KEY, [...alt, ein]);
    await logEreignis({ domaene: "lohn", aktion: "buero_erfasst", akteur: ein.akteur,
      ref: `${maId}|${datum}`, details: { stunden: net, notiz } });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return ein;
  },

  async loeschen(id, akteur) {
    const alt = await _roh.liste();
    const weg = alt.find((x) => x.id === id);
    if (!weg) return false;
    await sSet(BUERO_KEY, alt.filter((x) => x.id !== id));
    await logEreignis({ domaene: "lohn", aktion: "buero_geloescht", akteur: akteur || "Lohnbüro",
      ref: `${weg.maId}|${weg.datum}`, details: { stunden: weg.stunden } });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return true;
  },
};

export const bueroRepository = seriellesRepository(BUERO_KEY, _roh, { nurLesen: ["liste"] });

// ============================================================
//  Logique pure — la ventilation qui ne mélange JAMAIS
// ============================================================
/** Les heures/montants Büro d'un mois, par Mitarbeiter.
 *  Le taux Büro est le GRUNDLOHN individuel (std) — le Büro ne porte ni
 *  Funktionszusatz ni Zuschläge : personne n'y exerce une fonction de voie. */
export function bueroMonat(eintraege, sd, monat) {
  const je = {};
  for (const e of eintraege || []) {
    if (String(e.datum || "").slice(0, 7) !== monat) continue;
    const satz = Number(((sd && sd.loehne || {})[e.maId] || {}).std || 0);
    if (!je[e.maId]) je[e.maId] = { stunden: 0, betrag: 0, eintraege: 0 };
    je[e.maId].stunden = Math.round((je[e.maId].stunden + (+e.stunden || 0)) * 100) / 100;
    je[e.maId].betrag = Math.round((je[e.maId].betrag + (+e.stunden || 0) * satz) * 100) / 100;
    je[e.maId].eintraege++;
  }
  return je;
}

/** LA VENTILATION du cahier : Baustelle | Büro | total — trois colonnes,
 *  jamais fusionnées en amont. `baustelle`/`buero` : { stunden, betrag }. */
export function ventilation(baustelle, buero) {
  const b = { stunden: +(baustelle && baustelle.stunden) || 0, betrag: +(baustelle && baustelle.betrag) || 0 };
  const o = { stunden: +(buero && buero.stunden) || 0, betrag: +(buero && buero.betrag) || 0 };
  return {
    baustelle: b, buero: o,
    gesamt: {
      stunden: Math.round((b.stunden + o.stunden) * 100) / 100,
      betrag: Math.round((b.betrag + o.betrag) * 100) / 100,
    },
  };
}
