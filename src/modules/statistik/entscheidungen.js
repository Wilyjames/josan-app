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
import { clean, euro } from "../../lib/format.js"; import { potenzialBetragFuer, geldSichtAn } from "../../lib/geldSicht.js";   // LOT J 11.11 (F1)
import { queryClient } from "../../data/queryClient.js"; import { schalterAn } from "../../data/backendFlag.js";   // ST-10 (41) : interrupteur statistik.korrektur_nur_geaendert, voir fin de fichier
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

/** §Q — le domaine d'une décision décide où sa cloche sonne. Au MODULE
 *  depuis BUGS-947 · S190-8 : `vorschlagen` le lisait chez lui, et
 *  `korrigieren` n'avait donc aucun moyen de router comme lui. */
const BEREICH_DROLE = { kraftstoff: "kraftstoff", fuhrpark: "fuhrpark",
  unterkunft: "verwaltung", lohn: "chefin" };

/** §K — LES STATUTS OÙ UN RÉSULTAT PEUT SE MESURER (BUGS-947 · S191-2).
 *  « Umsetzung » et « Umgesetzt » : la mesure a eu lieu, on la chiffre. Les
 *  deux statuts déjà mesurés restent admis parce que le §K du 04.09 veut
 *  qu'une mesure FAUSSE se rectifie — rectifier une mesure, c'est mesurer.
 *  Tout le reste (« Vorgeschlagen », « In Prüfung », « Entschieden »,
 *  « Abgelehnt ») est un effet qu'aucune action n'a pu produire. */
const WIRKUNG_MESSBAR_STATUS = ["In Umsetzung", "Umgesetzt",
  "Wirkung bestätigt", "Ohne Wirkung"];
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
        ...(geldSichtAn("potenzial") ? {} : { potenzial: e.potenzialKosten + e.potenzialErloes }) } });   // LOT J 11.11 (F1) : EIN → pas de montant dans le journal de la maison (lu par des profils sans euro)
    invalidiere();
    // §Q — la cloche va au domaine que la décision concerne.
    await melde({ an: "dispo:" + (daten.verantwortlichDrole
        || BEREICH_DROLE[clean(daten.bereich)] || "einsatzleiter"),
      typ: "statistik_entscheidung", prioritaet: "wichtig",
      titel: `Entscheidung nötig: ${e.baustelle}`,
      text: `${e.problem} — Vorschlag: ${e.massnahme}`
        + ((e.potenzialKosten || e.potenzialErloes) && potenzialBetragFuer(daten.verantwortlichDrole || BEREICH_DROLE[clean(daten.bereich)] || "einsatzleiter")   // LOT J 11.11 (F1) : geld_sicht.potenzial EIN → le montant seulement vers qui ouvre la Rentabilität
          ? ` (Potenzial ${euro((e.potenzialKosten + e.potenzialErloes).toFixed(0))}/Monat)` : ""),
      ziel: { view: "rentab" } });
    return e;
  },

  /** §K — chaque pas du cycle est tracé : qui, quand, pourquoi. */
  async statusSetzen(id, status, akteur, notiz, { clientRequestId = null } = {}) {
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
    // ============================================================
    //  BUGS-947 · UN SECOND CLIC ECRIVAIT UNE SECONDE LIGNE D'HISTOIRE.
    //
    //  Cette porte EMPILE sur `verlauf`, avec un `ts` frappe a l'ecriture :
    //  rejouee, elle pose deux pas identiques dans le cycle d'une
    //  decision, a deux horodatages. Le cout est plus bas que chez ses deux
    //  soeurs de `unterkunft` — une ligne de trace, pas un lit ni un
    //  loyer — mais la trace est ce sur quoi la maison se relit, et une
    //  decision qui dit deux fois « Entschieden » ne dit plus quand elle
    //  l'a ete.
    //
    //  LA CLEF VIT SUR LA LIGNE, parce que `verlauf` n'a pas d'autre
    //  identite : une clef deja vue rend la decision telle qu'elle est,
    //  sans erreur et sans second pas. Un geste DISTINCT qui repose le meme
    //  statut plus tard porte une clef neuve et passe — c'est bien le
    //  rejeu qu'on refuse, pas la repetition voulue.
    //
    //  ET LA PAIRE N'EST PAS COMPLETEE ICI, PARCE QU'ELLE N'A PAS DE
    //  SECONDE MOITIE A TENIR : mesure faite, AUCUN ecran n'appelle cette
    //  porte aujourd'hui (seuls des bancs le font). Le double clic nu n'a
    //  donc pas de chemin, et la moitie ecran n'aurait nulle part a vivre.
    //  La garde est posee pour l'ecran qui viendra, et le jour ou il
    //  viendra c'est la consigne entiere qui s'applique : clef frappee au
    //  niveau module, tenue dans un `ref`, effacee au succes seulement.
    // ============================================================
    const ruf = clean(clientRequestId) || null;
    const schon = ruf && (e.verlauf || []).find((x) => x && x.clientRequestId === ruf);
    if (schon || (e.status === status && !clean(notiz))) return e;   // mod-statistik 5 (11.11.2026) : le Cockpit appelle cette porte sans clé — un double tap sur « → In Prüfung » n'écrit plus deux fois le même pas
    const neu = { ...e, status,
      verlauf: [...(e.verlauf || []), { status, ts: new Date().toISOString(),
        von: akteur || null, notiz: clean(notiz) || null, clientRequestId: ruf }] };
    await sSet(ENTSCHEIDUNG_KEY, { entscheidungen: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "statistik", aktion: "entscheidung_status", akteur,
      grund: clean(notiz) || null, ref: id, vorher: e.status, nachher: status, details: { baustelle: e.baustelle, massnahme: e.massnahme } });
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
    const patch = {};
    for (const k of ["problem", "massnahme", "verantwortlich", "frist"])
      if (f[k] != null) patch[k] = clean(f[k]);
    // BUGS-947 · S190-7 — DEUX CHAMPS PERDAIENT LEUR DÉFAUT EN SE CORRIGEANT.
    // `vorschlagen` écrit `clean(bereich) || "sonstiges"` et
    // `clean(vertrauen) || "mittel"` : une proposition a TOUJOURS un domaine
    // et un degré de confiance. Ici, `f.bereich = ""` passait le test
    // `!= null` et `clean("")` rangeait la chaîne vide — la carte perdait son
    // domaine (donc le routage de sa cloche, §Q) sans que personne l'ait
    // voulu. Même repli qu'à la proposition : un seul endroit décide ce que
    // vaut « non dit ».
    if (f.bereich != null) patch.bereich = clean(f.bereich) || "sonstiges";
    if (f.vertrauen != null) patch.vertrauen = clean(f.vertrauen) || "mittel";
    for (const k of ["kostenAktuell", "potenzialKosten", "potenzialErloes"])
      if (f[k] != null && String(f[k]).trim() !== "") patch[k] = +f[k];
    if (!Object.keys(patch).length) throw new Error("Nichts zu korrigieren."); if (korrekturNurGeaendertAn()) nurGeaenderteFelder(patch, e);   // ST-10 (41), EIN seulement
    // 18.10.2026 · train 4 (famille Q20) — UNE CORRECTION QUI NE CHANGE RIEN
    // N'EST PAS UNE CORRECTION : le rejeu du même formulaire (double clic,
    // F5) réécrivait la carte avec un korrigiertAm neuf, une ligne « Korrektur »
    // de plus au verlauf et une rafale d'avis — pour des valeurs identiques
    // (mesuré par la course). La pièce se rend telle qu'elle est.
    if (Object.keys(patch).every((k) => String(patch[k] ?? "") === String(e[k] ?? "")))
      return { ...e, unveraendert: true };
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
    // ============================================================
    //  BUGS-947 · S190-8 / S191-1 — « LE RESPONSABLE APPREND » : IL
    //  N'APPRENAIT RIEN.
    //
    //  Le commentaire d'au-dessus promettait mot pour mot que le responsable
    //  qui a reçu la proposition serait prévenu de sa correction. L'avis
    //  partait au seul `dispo:statistiker` — c'est-à-dire à qui venait de
    //  corriger, et à personne d'autre. Le responsable se prononçait donc
    //  sur un texte qui avait changé sous ses yeux.
    //
    //  MÊME ROUTAGE QUE `vorschlagen` (§Q), pour que les deux avis arrivent
    //  au même endroit, et le responsable NOMMÉ en plus — l'ancien aussi
    //  quand la correction l'a changé : il a reçu une proposition qui n'est
    //  plus la sienne, et il doit savoir qu'elle lui a été retirée.
    //  Ids déterministes (règle 19) : rejouer la correction remplace l'avis.
    // ============================================================
    const text = `${neu.massnahme} — ${clean(grund)}`;
    const empfaenger = new Set(["dispo:statistiker",
      "dispo:" + (BEREICH_DROLE[clean(neu.bereich)] || "einsatzleiter")]);
    if (clean(neu.verantwortlich)) empfaenger.add(clean(neu.verantwortlich));
    if (clean(e.verantwortlich) && clean(e.verantwortlich) !== clean(neu.verantwortlich))
      empfaenger.add(clean(e.verantwortlich));
    for (const an of empfaenger)
      await melde({ an, typ: "statistik_entscheidung", prioritaet: "info",
        id: `stat-entsch-korrigiert:${id}:${an}`,
        titel: `Vorschlag korrigiert: ${neu.baustelle}`,
        text, ziel: { view: "rentab" } });
    return neu;
  },

  /** §K — la mesure du résultat : obtenu contre prévu, jugé par la règle
   *  (≥60 % du prévu = Wirkung bestätigt). Le chiffre ne se maquille pas. */
  /** @rueckweg korrigieren — un effet mesuré se corrige. */
  async wirkungErfassen(id, erreicht, akteur, notiz, { erreichtKosten = null, erreichtErloes = null, clientRequestId = null } = {}) {
    // Un OK sur un champ vide n'est pas un zéro mesuré — il ne clôt rien.
    if (erreicht == null || String(erreicht).trim() === "" || !isFinite(+erreicht) || +erreicht < 0)
      throw new Error("Erreichter Betrag: Zahl ≥ 0 — leer ist keine Messung.");
    const alt = await _entscheidungen.liste();
    const e = alt.find((x) => x.id === id);
    if (!e) throw new Error("Entscheidung nicht gefunden.");
    // 05.11.2026 (LAUF 4, lot 11, Drehbuch 11.12) — UNE MESURE ENVOYÉE DEUX
    // FOIS N'EST PAS DEUX MESURES. Deux appels en vol (sérialisés) ou un rejeu
    // ajoutaient une seconde ligne « Korrektur » au verlauf. L'envoi porte sa
    // clef (`clientRequestId`, l'idiome de la maison), rangée sur la ligne du
    // verlauf : une clef déjà vue rend la décision telle que le premier envoi
    // l'a laissée, sans rien écrire ni tracer.
    const ruf = clean(clientRequestId) || null;
    if (ruf && (e.verlauf || []).some((v) => v && v.clientRequestId === ruf)) return e;
    // ============================================================
    //  BUGS-947 · S191-2 / S191-3 — ON MESURAIT L'EFFET D'UNE MESURE QUI
    //  N'AVAIT PAS EU LIEU.
    //
    //  Rien ne regardait le statut : une proposition « Abgelehnt » (refusée,
    //  motif compris) ou encore « Vorgeschlagen » (que personne n'a même
    //  lue) recevait `status = w.urteil`, donc « Wirkung bestätigt ». La
    //  carte sortait du cycle par le haut sans qu'aucune décision n'ait été
    //  prise, et le bilan des effets comptait une économie que rien n'avait
    //  produite.
    //
    //  CE QUI RESTE OUVERT, ET C'EST LE §K DU 04.09 : une mesure FAUSSE se
    //  rectifie. Les statuts déjà mesurés (« Wirkung bestätigt », « Ohne
    //  Wirkung ») restent donc admis — c'est exactement la porte que
    //  `Messung korrigieren` ouvre. Ce qu'on refuse, c'est de mesurer ce qui
    //  n'a pas été mis en œuvre.
    //
    //  ET LES DEUX CHIFFRES DU DÉTAIL : seul le total était tenu à ≥ 0.
    //  `erreichtKosten` / `erreichtErloes` entraient avec leur signe, donc
    //  une économie NÉGATIVE pouvait s'enregistrer comme un résultat obtenu.
    // ============================================================
    if (!WIRKUNG_MESSBAR_STATUS.includes(e.status))
      throw new Error("Die Wirkung wird erst gemessen, wenn die Maßnahme umgesetzt ist "
        + `(Status: ${e.status}).`);
    for (const [feld, wort] of [["erreichtKosten", "Erreichte Kostensenkung"],
      ["erreichtErloes", "Erreichter Mehrerlös"]]) {
      const v = feld === "erreichtKosten" ? erreichtKosten : erreichtErloes;
      if (v == null || String(v).trim() === "") continue;
      if (!isFinite(+v) || +v < 0) throw new Error(`${wort}: Zahl ≥ 0.`);
    }
    const w = wirkungBewerten({ geplant: (+e.potenzialKosten || 0) + (+e.potenzialErloes || 0),
      erreicht: +erreicht });
    // BUGS-947 · S191-4 — RECTIFIER UNE MESURE SANS DIRE POURQUOI. Quand
    // `e.erreicht` existe déjà, ce geste REMPLACE un chiffre mesuré : c'est
    // la correction que le §K du 04.09 autorise, et le journal porte les
    // deux valeurs — mais `grund: null`, donc sans la raison. Seul l'écran
    // la demandait, et un écran est une politesse, pas une règle (n°203).
    if (e.erreicht != null && !clean(notiz))
      throw new Error("Eine Messung zu korrigieren braucht einen Grund — "
        + "er bleibt im Verlauf.");
    const neu = { ...e, erreicht: +erreicht,
      // §K : économie et recette obtenues restent DEUX chiffres quand
      // l'écran les fournit — comme le prévu.
      erreichtKosten: erreichtKosten != null ? +erreichtKosten : null,
      erreichtErloes: erreichtErloes != null ? +erreichtErloes : null,
      wirkung: w, status: w.urteil,
      verlauf: [...(e.verlauf || []), { status: w.urteil, ts: new Date().toISOString(),
        von: akteur || null, notiz: clean(notiz) || null, ...(ruf ? { clientRequestId: ruf } : {}) }] };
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
        erreicht: +erreicht, urteil: w.urteil, quote: w.quote, baustelle: e.baustelle, massnahme: e.massnahme,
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

// ============================================================
//  ST-10 (train 41, C2b Statistik) — interrupteur `statistik.korrektur_nur_geaendert`
//  (fiche docs/schalter/statistik-korrektur-nur-geaendert.md). Code neuf en FIN de fichier :
//  ce fichier est cité par numéro de ligne (gate-sweep, drehbuch, liens).
//  AUS (défaut) : `korrigieren` garde tous les champs envoyés, comme avant.
//  EIN (« an ») : un champ renvoyé avec la même valeur sort du patch, donc de `details.felder`
//  au Verlauf ; s'il ne reste rien, la garde « unveraendert » de `korrigieren` rend la carte telle quelle.
// ============================================================
export const KORREKTUR_NUR_GEAENDERT_SCHALTER = "statistik.korrektur_nur_geaendert";
function korrekturNurGeaendertAn() { try { return schalterAn(KORREKTUR_NUR_GEAENDERT_SCHALTER); } catch { return false; } }
function nurGeaenderteFelder(patch, e) {
  for (const k of Object.keys(patch)) if (String(patch[k] ?? "") === String(e[k] ?? "")) delete patch[k];
}
