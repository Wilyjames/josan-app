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
import { torWache } from "../../lib/torwache.js";
import { clean, euro } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { ENTSCHEIDUNG_STATUS, entscheidungFehler, wirkungBewerten,
  wirtschaftRegelnMitStandard } from "./wirtschaft.js";

// n°60 — les alarmes de rentabilité ouvrent `view: "rentab"`, le premier écran
// du Statistiker (« Rentabilität je Baustelle » ouvre sa fiche de poste), et
// ne partaient qu'à la Geschäftsführung. La GF tranche, le Statistiker
// instruit : les deux doivent l'apprendre.
export const STATISTIK_ALARM_EMPFAENGER = ["statistiker", "chefin"];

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
  /** @rueckweg korrigieren — une proposition se corrige. */
  async vorschlagen(daten, akteur) {
    const fehler = entscheidungFehler(daten);
    if (fehler) throw new Error(fehler);
    const alt = await _entscheidungen.liste();
    // 23.09.2026 (Gate Sweep ⑦) — LA MÊME PROPOSITION DÉPOSÉE DEUX FOIS. Le
    // formulaire du Cockpit (WirtschaftCockpit, « Vorschlagen ») reste ouvert le
    // temps de l'écriture : un second clic posait une seconde carte
    // identique, sonnait une seconde fois « Entscheidung nötig » chez le
    // responsable, et la doctrine §K (« une proposition ne disparaît JAMAIS »)
    // interdisait ensuite d'effacer le double — il fallait le REFUSER, motif
    // compris, pour une faute de doigt. Une proposition encore
    // « Vorgeschlagen » qui dit déjà la même chose, sur la même Baustelle et
    // au même responsable, EST celle-là : on la rend. Dès qu'un humain l'a
    // regardée (« In Prüfung » et au-delà), reproposer la même mesure est un
    // acte neuf et fait une carte neuve.
    const schon = alt.find((x) => x.status === "Vorgeschlagen"
      && x.baustelle === clean(daten.baustelle) && x.problem === clean(daten.problem)
      && x.massnahme === clean(daten.massnahme) && x.verantwortlich === clean(daten.verantwortlich));
    if (schon) return schon;
    const e = { id: rid(), baustelle: clean(daten.baustelle),
      problem: clean(daten.problem), massnahme: clean(daten.massnahme),
      verantwortlich: clean(daten.verantwortlich),
      bereich: clean(daten.bereich) || "sonstiges",
      kostenAktuell: +daten.kostenAktuell || 0,
      potenzialKosten: +daten.potenzialKosten || 0,
      potenzialErloes: +daten.potenzialErloes || 0,
      frist: daten.frist || "", vertrauen: clean(daten.vertrauen) || "mittel",
      status: "Vorgeschlagen", erreicht: null, wirkung: null,
      verlauf: [{ status: "Vorgeschlagen", ts: new Date().toISOString(), von: akteur || null }],
      ts: new Date().toISOString() };
    await sSet(ENTSCHEIDUNG_KEY, { entscheidungen: [...alt, e] });
    await logEreignis({ domaene: "statistik", aktion: "entscheidung_vorgeschlagen", akteur,
      ref: e.id, details: { baustelle: e.baustelle, massnahme: e.massnahme,
        potenzial: e.potenzialKosten + e.potenzialErloes } });
    invalidiere();
    // §Q — la cloche va au domaine que la décision concerne.
    const BEREICH_DROLE = { kraftstoff: "kraftstoff", fuhrpark: "fuhrpark",
      unterkunft: "verwaltung", lohn: "chefin" };
    await melde({ an: "dispo:" + (daten.verantwortlichDrole
        || BEREICH_DROLE[clean(daten.bereich)] || "einsatzleiter"),
      typ: "statistik_entscheidung", prioritaet: "wichtig",
      titel: `Entscheidung nötig: ${e.baustelle}`,
      text: `${e.problem} — Vorschlag: ${e.massnahme}`
        + (e.potenzialKosten || e.potenzialErloes
          ? ` (Potenzial ${euro((e.potenzialKosten + e.potenzialErloes).toFixed(0))}/Monat)` : ""),
      ziel: { view: "rentab" } });
    return e;
  },

  /** §K — chaque pas du cycle est tracé : qui, quand, pourquoi. */
  async statusSetzen(id, status, akteur, notiz) {
    if (!ENTSCHEIDUNG_STATUS.includes(status)) throw new Error("Unbekannter Status.");
    // §K : « Wirkung bestätigt » / « Ohne Wirkung » sont le résultat d'une
    // MESURE (wirkungErfassen), jamais d'un clic de statut.
    if (status === "Wirkung bestätigt" || status === "Ohne Wirkung")
      throw new Error("Die Wirkung wird GEMESSEN (erreichter Betrag erfassen) — nicht per Status gesetzt.");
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

  /** 04.09.2026, ronde 7 (ronde-6-offen, rang 4) — LA FAUTE DE FRAPPE D'UNE
   *  PROPOSITION SE CORRIGE, ET SEULEMENT TANT QU'ELLE EST UNE PROPOSITION.
   *
   *  LA DOCTRINE CITÉE, ET CE QU'ELLE DIT EXACTEMENT (entscheidungen.js:5-6) :
   *  « Une proposition ne disparaît JAMAIS après validation (§K) : elle se
   *  suit jusqu'au résultat. » Elle interdit l'EFFACEMENT et la fuite hors du
   *  cycle — cette porte ne supprime rien, ne change aucun statut et
   *  n'efface aucune ligne de `verlauf`. Elle ne dit rien, en revanche, d'un
   *  `massnahme` mal frappé : aujourd'hui, une mesure saisie « Untekunft
   *  wechseln » pour « Unterkunft wechseln » se traîne jusqu'au résultat
   *  mesuré, et la seule sortie est de la refuser pour en reproposer une —
   *  ce qui abîme la chose même que la doctrine protège (la suite).
   *
   *  LA BORNE : `status === "Vorgeschlagen"` UNIQUEMENT. Dès qu'un humain a
   *  regardé la proposition (« In Prüfung » et au-delà), le texte sur lequel
   *  il s'est prononcé ne bouge plus — sinon la trace dirait qu'il a validé
   *  une phrase qu'il n'a pas lue. Motif obligatoire, vorher/nachher chiffré
   *  au Verlauf, et un pas de plus dans le `verlauf` de la carte : la
   *  correction se VOIT là où la décision se lit. */
  async korrigieren({ id, felder, grund, akteur }) {
    if (!clean(grund))
      throw new Error("Korrektur eines Vorschlags braucht einen Grund — er bleibt im Verlauf.");
    const alt = await _entscheidungen.liste();
    const e = alt.find((x) => x.id === id);
    if (!e) throw new Error("Entscheidung nicht gefunden.");
    if (e.status !== "Vorgeschlagen")
      throw new Error("Nur ein noch nicht geprüfter Vorschlag lässt sich korrigieren — "
        + "danach bleibt der Text stehen, über den entschieden wurde (Status: " + e.status + ").");
    const f = felder || {};
    // On ne corrige QUE ce qui a été saisi à la main. Ni le statut, ni le
    // verlauf, ni l'id, ni la Baustelle (changer de chantier n'est pas une
    // correction : c'est une autre décision).
    // 15.10.2026 · D1 — « NICHTS ZU KORRIGIEREN » NE REGARDAIT QUE LE NOMBRE
    // DE CHAMPS SAISIS, JAMAIS LEUR VALEUR. Le formulaire renvoie tous ses
    // champs : reposer la même correction passait donc la garde, réécrivait
    // la pièce, ajoutait une ligne de `verlauf` « Korrektur: <motif> » et
    // sonnait une seconde fois chez le statisticien (avis sans `id`, qui
    // s'empile). Un champ dont la valeur est DÉJÀ celle de la pièce n'est pas
    // une correction. Le refus, lui, ne change pas de mot : c'est la MÊME
    // garde, qui compte enfin ce qu'elle prétendait compter.
    const patch = {};
    for (const k of ["problem", "massnahme", "verantwortlich", "bereich", "frist", "vertrauen"])
      if (f[k] != null && clean(f[k]) !== clean(e[k])) patch[k] = clean(f[k]);
    for (const k of ["kostenAktuell", "potenzialKosten", "potenzialErloes"])
      if (f[k] != null && String(f[k]).trim() !== "" && +f[k] !== +(e[k] || 0)) patch[k] = +f[k];
    if (!Object.keys(patch).length) throw new Error("Nichts zu korrigieren.");
    const kandidat = { ...e, ...patch };
    // La MÊME porte de validation que la proposition : une correction ne peut
    // pas faire entrer ce que la saisie refuse (règle 14, responsable requis).
    const fehler = entscheidungFehler(kandidat);
    if (fehler) throw new Error(fehler);
    const neu = { ...kandidat,
      korrigiertAm: new Date().toISOString(), korrigiertVon: akteur || null,
      verlauf: [...(e.verlauf || []), { status: "Vorgeschlagen", ts: new Date().toISOString(),
        von: akteur || null, notiz: "Korrektur: " + clean(grund) }] };
    await sSet(ENTSCHEIDUNG_KEY, { entscheidungen: alt.map((x) => (x.id === id ? neu : x)) });
    const zeile = (x) => `${x.massnahme} · ${x.verantwortlich} · `
      + euro((+x.potenzialKosten || 0) + (+x.potenzialErloes || 0));
    await logEreignis({ domaene: "statistik", aktion: "entscheidung_korrigiert", akteur,
      ref: id, grund: clean(grund), vorher: zeile(e), nachher: zeile(neu),
      details: { felder: Object.keys(patch), baustelle: neu.baustelle } });
    invalidiere();
    // Le responsable a reçu la proposition telle qu'elle était : il apprend
    // qu'elle a changé avant qu'il ne se prononce.
    await melde({ an: "dispo:statistiker", typ: "statistik_entscheidung", prioritaet: "info",
      titel: `Vorschlag korrigiert: ${neu.baustelle}`,
      text: `${neu.massnahme} — ${clean(grund)}`, ziel: { view: "rentab" } });
    return neu;
  },

  /** §K — la mesure du résultat : obtenu contre prévu, jugé par la règle
   *  (≥60 % du prévu = Wirkung bestätigt). Le chiffre ne se maquille pas. */
  /** @rueckweg korrigieren — un effet mesuré se corrige. */
  async wirkungErfassen(id, erreicht, akteur, notiz, { erreichtKosten = null, erreichtErloes = null } = {}) {
    // Un OK sur un champ vide n'est pas un zéro mesuré — il ne clôt rien.
    if (erreicht == null || String(erreicht).trim() === "" || !isFinite(+erreicht) || +erreicht < 0)
      throw new Error("Erreichter Betrag: Zahl ≥ 0 — leer ist keine Messung.");
    const alt = await _entscheidungen.liste();
    const e = alt.find((x) => x.id === id);
    if (!e) throw new Error("Entscheidung nicht gefunden.");
    const w = wirkungBewerten({ geplant: (+e.potenzialKosten || 0) + (+e.potenzialErloes || 0),
      erreicht: +erreicht });
    const neu = { ...e, erreicht: +erreicht,
      // §K : économie et recette obtenues restent DEUX chiffres quand
      // l'écran les fournit — comme le prévu.
      erreichtKosten: erreichtKosten != null ? +erreichtKosten : null,
      erreichtErloes: erreichtErloes != null ? +erreichtErloes : null,
      wirkung: w, status: w.urteil,
      verlauf: [...(e.verlauf || []), { status: w.urteil, ts: new Date().toISOString(),
        von: akteur || null, notiz: clean(notiz) || null }] };
    await sSet(ENTSCHEIDUNG_KEY, { entscheidungen: alt.map((x) => (x.id === id ? neu : x)) });
    // 04.09.2026 — la MESURE peut désormais être RECTIFIÉE à l'écran
    // (`Messung korrigieren`). Une rectification sans état d'avant serait un
    // chiffre qui remplace un chiffre : le journal porte les deux, plus le
    // motif que l'écran exige de la correction (garde n°158).
    await logEreignis({ domaene: "statistik", aktion: "entscheidung_wirkung", akteur,
      ref: id, grund: clean(notiz) || null,
      vorher: e.erreicht != null ? `${euro(e.erreicht)} · ${e.status}` : null,
      nachher: `${euro(+erreicht)} · ${w.urteil}`,
      details: { geplant: (+e.potenzialKosten || 0) + (+e.potenzialErloes || 0),
        erreicht: +erreicht, urteil: w.urteil, quote: w.quote,
        korrektur: e.erreicht != null } });
    invalidiere();
    return neu;
  },
};
export const entscheidungRepository =
  seriellesRepository(ENTSCHEIDUNG_KEY, _entscheidungen, { nurLesen: ["liste"],
  // 17.09.2026 — domaine `entscheidung` : « Entscheidungen umsetzen »,
  // celui que le Wirtschafts-Cockpit demande deja.
  // 23.09.2026 (bloc BE, fiches statistiker-entscheidung-vorschlagen et
  // -korrigieren) : proposer et corriger SA proposition ont leur domaine
  // (« entscheidung_vorschlag », roles.js) ; trancher (statusSetzen) et
  // mesurer (wirkungErfassen) restent sous « entscheidung ».
  wache: torWache("entscheidung", {
    je: { vorschlagen: "entscheidung_vorschlag", korrigieren: "entscheidung_vorschlag" },
  }),
});

// ------------------------------------------------------------
//  §H/§B.9 — les seuils économiques, réglés dans l'app.
// ------------------------------------------------------------
const _regeln = {
  async lesen() { return wirtschaftRegelnMitStandard(await sGet(WIRTSCHAFT_REGELN_KEY, null)); },

  async setzen(patch, akteur) {
    const p = patch || {};
    if (p.margeGruen != null && !(+p.margeGruen > 0)) throw new Error("Marge Grün: positive Zahl.");
    if (p.margeOrange != null && !(+p.margeOrange >= 0)) throw new Error("Marge Orange: Zahl ≥ 0.");
    if (p.qualitaetMin != null && !(+p.qualitaetMin >= 0 && +p.qualitaetMin <= 100))
      throw new Error("Qualitäts-Schwelle: 0–100 %.");
    if (p.verwaltungMethode != null
      && !["keine", "prozent_erloes", "je_schicht", "je_monat"].includes(p.verwaltungMethode))
      throw new Error("Unbekannte Verwaltungs-Methode.");
    const alt = await _regeln.lesen();
    const neu = wirtschaftRegelnMitStandard({ ...alt, ...p });
    // L'échelle se juge sur le RÉSULTAT fusionné — patcher un seul seuil
    // ne doit pas pouvoir inverser l'échelle en douce.
    if (+neu.margeOrange >= +neu.margeGruen)
      throw new Error("Orange-Schwelle muss unter der Grün-Schwelle liegen.");
    await sSet(WIRTSCHAFT_REGELN_KEY, neu);
    await logEreignis({ domaene: "statistik", aktion: "wirtschaftregeln_geaendert", akteur,
      vorher: JSON.stringify(alt), nachher: JSON.stringify(neu),
      details: { felder: Object.keys(p) } });
    invalidiere();
    return neu;
  },

  /** 04.09.2026, ronde 7 (ronde-6-offen, rang 2) — LE RETOUR AU STANDARD DE
   *  LA MAISON. Les seuils §H se règlent depuis le cockpit depuis le premier
   *  jour ; RIEN ne les ramenait à `WIRTSCHAFT_REGELN_STANDARD`. Un seuil
   *  Grün poussé à 35 % un soir de tension repeignait TOUTES les Baustellen
   *  en rouge, et pour revenir il fallait se souvenir des quatre valeurs
   *  d'origine — que l'écran n'affiche nulle part. Une décision dont on ne
   *  connaît plus l'état d'avant n'est pas révisable : elle est définitive.
   *
   *  MOTIF OBLIGATOIRE (les seuils décident quel chantier est « rouge », donc
   *  lequel exige une décision : règle 13), état d'avant ET d'après au
   *  Verlauf, cloche à la Geschäftsführung et au Statistiker — les deux qui
   *  lisent ces couleurs. On efface la clé au lieu d'y recopier le standard :
   *  ainsi le jour où la maison change son standard, les réglages « revenus
   *  au standard » suivent, au lieu de figer la valeur d'un ancien jour. */
  async zuruecksetzen({ akteur, grund }) {
    if (!clean(grund))
      throw new Error("Zurücksetzen der Wirtschafts-Regeln braucht einen Grund — er bleibt im Verlauf.");
    const alt = await _regeln.lesen();
    const roh = await sGet(WIRTSCHAFT_REGELN_KEY, null);
    if (!roh || !Object.keys(roh).length)
      throw new Error("Die Regeln stehen bereits auf dem Haus-Standard.");
    await sSet(WIRTSCHAFT_REGELN_KEY, {});
    const neu = wirtschaftRegelnMitStandard(null);
    await logEreignis({ domaene: "statistik", aktion: "wirtschaftregeln_zurueckgesetzt", akteur,
      grund: clean(grund), vorher: JSON.stringify(alt), nachher: JSON.stringify(neu),
      details: { felder: Object.keys(roh) } });
    invalidiere();
    for (const an of STATISTIK_ALARM_EMPFAENGER) {
      await melde({ an: "dispo:" + an, typ: "statistik_regeln", prioritaet: "info",
        titel: "Wirtschafts-Regeln auf Standard zurückgesetzt",
        text: `Grün ab ${neu.margeGruen} % · Orange ab ${neu.margeOrange} % — ${clean(grund)}`,
        ziel: { view: "rentab" } });
    }
    return neu;
  },
};
export const wirtschaftRegelnRepository =
  seriellesRepository(WIRTSCHAFT_REGELN_KEY, _regeln, { nurLesen: ["lesen"],
  // 17.09.2026 — les regles de rentabilite sont du meme metier que la
  // Kosten-Zuordnung : domaine `kosten`.
  wache: torWache("kosten"),
});
