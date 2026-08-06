// ============================================================
//  ENTSCHEIDUNGSCENTER — Konzept 07.08 §J/§K, le stockage.
//
//  state:statistik_entscheidungen — les décisions par Baustelle, du
//  Vorschlag jusqu'à la Wirkung mesurée. Une proposition ne disparaît
//  JAMAIS après validation (§K) : elle se suit jusqu'au résultat.
//  state:statistik_wirtschaftregeln — les seuils Grün/Orange/Rot et la
//  règle Verwaltungskosten (§B.9/§H), réglés DANS l'app.
//
//  Chaque écriture : garde → écrire → Verlauf → invalider → notifier
//  les seuls concernés (le responsable + la GF pour les rouges).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { clean } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { ENTSCHEIDUNG_STATUS, entscheidungFehler, wirkungBewerten,
  wirtschaftRegelnMitStandard } from "./wirtschaft.js";

export const ENTSCHEIDUNG_KEY = "state:statistik_entscheidungen";
export const WIRTSCHAFT_REGELN_KEY = "state:statistik_wirtschaftregeln";

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const invalidiere = () => {
  try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); }
  catch { /* hors React */ }
};

async function melde(n) {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[statistik] notification", e); }
}

// ------------------------------------------------------------
//  §J/§K — les décisions.
//  { id, baustelle, problem, massnahme, verantwortlich, bereich,
//    potenzialKosten, potenzialErloes, frist, vertrauen, status,
//    erreicht, wirkung, verlauf: [{status, ts, von, notiz}] }
// ------------------------------------------------------------
const _entscheidungen = {
  async liste() {
    const s = await sGet(ENTSCHEIDUNG_KEY, {});
    return Array.isArray(s.entscheidungen) ? s.entscheidungen : [];
  },

  /** §J — proposer : problème, mesure, responsable (règle 14), potentiel. */
  async vorschlagen(daten, akteur) {
    const fehler = entscheidungFehler(daten);
    if (fehler) throw new Error(fehler);
    const e = { id: rid(), baustelle: clean(daten.baustelle),
      problem: clean(daten.problem), massnahme: clean(daten.massnahme),
      verantwortlich: clean(daten.verantwortlich),
      bereich: clean(daten.bereich) || "sonstiges",
      potenzialKosten: +daten.potenzialKosten || 0,
      potenzialErloes: +daten.potenzialErloes || 0,
      frist: daten.frist || "", vertrauen: clean(daten.vertrauen) || "mittel",
      status: "Vorgeschlagen", erreicht: null, wirkung: null,
      verlauf: [{ status: "Vorgeschlagen", ts: new Date().toISOString(), von: akteur || null }],
      ts: new Date().toISOString() };
    await sSet(ENTSCHEIDUNG_KEY, { entscheidungen: [...(await _entscheidungen.liste()), e] });
    await logEreignis({ domaene: "statistik", aktion: "entscheidung_vorgeschlagen", akteur,
      ref: e.id, details: { baustelle: e.baustelle, massnahme: e.massnahme,
        potenzial: e.potenzialKosten + e.potenzialErloes } });
    invalidiere();
    await melde({ an: "dispo:" + (daten.verantwortlichDrole || "einsatzleiter"),
      typ: "statistik_entscheidung", prioritaet: "wichtig",
      titel: `Entscheidung nötig: ${e.baustelle}`,
      text: `${e.problem} — Vorschlag: ${e.massnahme}`
        + (e.potenzialKosten || e.potenzialErloes
          ? ` (Potenzial ${(e.potenzialKosten + e.potenzialErloes).toFixed(0)} €/Monat)` : ""),
      ziel: { view: "rentab" } });
    return e;
  },

  /** §K — chaque pas du cycle est tracé : qui, quand, pourquoi. */
  async statusSetzen(id, status, akteur, notiz) {
    if (!ENTSCHEIDUNG_STATUS.includes(status)) throw new Error("Unbekannter Status.");
    if (status === "Abgelehnt" && !clean(notiz))
      throw new Error("Ablehnung braucht einen Grund — er bleibt dokumentiert.");
    const alt = await _entscheidungen.liste();
    const e = alt.find((x) => x.id === id);
    if (!e) throw new Error("Entscheidung nicht gefunden.");
    const neu = { ...e, status,
      verlauf: [...(e.verlauf || []), { status, ts: new Date().toISOString(),
        von: akteur || null, notiz: clean(notiz) || null }] };
    await sSet(ENTSCHEIDUNG_KEY, { entscheidungen: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "statistik", aktion: "entscheidung_status", akteur,
      grund: clean(notiz) || null, ref: id, vorher: e.status, nachher: status });
    invalidiere();
    return neu;
  },

  /** §K — la mesure du résultat : obtenu contre prévu, jugé par la règle
   *  (≥60 % du prévu = Wirkung bestätigt). Le chiffre ne se maquille pas. */
  async wirkungErfassen(id, erreicht, akteur, notiz) {
    if (!(+erreicht >= 0)) throw new Error("Erreichter Betrag: Zahl ≥ 0.");
    const alt = await _entscheidungen.liste();
    const e = alt.find((x) => x.id === id);
    if (!e) throw new Error("Entscheidung nicht gefunden.");
    const w = wirkungBewerten({ geplant: (+e.potenzialKosten || 0) + (+e.potenzialErloes || 0),
      erreicht: +erreicht });
    const neu = { ...e, erreicht: +erreicht, wirkung: w, status: w.urteil,
      verlauf: [...(e.verlauf || []), { status: w.urteil, ts: new Date().toISOString(),
        von: akteur || null, notiz: clean(notiz) || null }] };
    await sSet(ENTSCHEIDUNG_KEY, { entscheidungen: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "statistik", aktion: "entscheidung_wirkung", akteur,
      ref: id, details: { geplant: (+e.potenzialKosten || 0) + (+e.potenzialErloes || 0),
        erreicht: +erreicht, urteil: w.urteil, quote: w.quote } });
    invalidiere();
    return neu;
  },
};
export const entscheidungRepository =
  seriellesRepository(ENTSCHEIDUNG_KEY, _entscheidungen, { nurLesen: ["liste"] });

// ------------------------------------------------------------
//  §H/§B.9 — les seuils économiques, réglés dans l'app.
// ------------------------------------------------------------
const _regeln = {
  async lesen() { return wirtschaftRegelnMitStandard(await sGet(WIRTSCHAFT_REGELN_KEY, null)); },

  async setzen(patch, akteur) {
    const p = patch || {};
    if (p.margeGruen != null && !(+p.margeGruen > 0)) throw new Error("Marge Grün: positive Zahl.");
    if (p.margeOrange != null && !(+p.margeOrange >= 0)) throw new Error("Marge Orange: Zahl ≥ 0.");
    if (p.margeGruen != null && p.margeOrange != null && +p.margeOrange >= +p.margeGruen)
      throw new Error("Orange-Schwelle muss unter der Grün-Schwelle liegen.");
    if (p.qualitaetMin != null && !(+p.qualitaetMin >= 0 && +p.qualitaetMin <= 100))
      throw new Error("Qualitäts-Schwelle: 0–100 %.");
    if (p.verwaltungMethode != null
      && !["keine", "prozent_erloes", "je_schicht", "je_monat"].includes(p.verwaltungMethode))
      throw new Error("Unbekannte Verwaltungs-Methode.");
    const alt = await _regeln.lesen();
    const neu = wirtschaftRegelnMitStandard({ ...alt, ...p });
    await sSet(WIRTSCHAFT_REGELN_KEY, neu);
    await logEreignis({ domaene: "statistik", aktion: "wirtschaftregeln_geaendert", akteur,
      vorher: JSON.stringify(alt), nachher: JSON.stringify(neu),
      details: { felder: Object.keys(p) } });
    invalidiere();
    return neu;
  },
};
export const wirtschaftRegelnRepository =
  seriellesRepository(WIRTSCHAFT_REGELN_KEY, _regeln, { nurLesen: ["lesen"] });
