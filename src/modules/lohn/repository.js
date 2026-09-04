// ============================================================
//  Repository Lohn — réglages v2 einstellbar (PLAN-V2 §7-P7, Wortlaut §24).
//
//  Sidecar state:lohnkonfig {
//    ausfallBezahltZuschlaege, nurBestaetigt, rundung, zielStundenWoche
//  }
//
//  Les CONDITIONS de calcul (Stundensätze par Funktion, Zuschlag-Sätze,
//  Pausenregeln, Feiertage) restent dans stammdaten (app = source unique) :
//  l'écran Konditionen les édite via setStammdaten — les MÊMES valeurs
//  alimentent le Lohn-Monat v1, buildGeld (Statistiker) et ce module. Ce
//  repository ne porte QUE les réglages propres au calcul automatique v2.
//
//  Backends (comme statistik/verwaltung) :
//    'kv'     → sidecar en mémoire/localStorage — mode DÉMO = banc de recette.
//    'tables' → miroir best-effort (app_config) non consommé tant que la
//               bascule tables n'est pas câblée.
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository } from "../../lib/storage.js";
import { setAusfallBezahltZuschlaege } from "../../lib/lohn.js";
// « Le témoin de la règle de paie part avant le fait » — second bord
// (02.09.2026, agents) : doctrine n°158, une écriture sans logEreignis est une
// faute. Le témoin du n°226 vivait dans UN écran ; il vit maintenant à la
// PORTE, celle que tout appelant traverse.
// 03.09.2026 — REJEU (nicht-tests-b) : `verlaufAkteur` entre ici pour que la
// PERSONNE de la session passe avant le nom de la porte (voir konfigSetzen).
import { logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { monthKey } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { tt } from "../../i18n.js";
import { LOHN_KONFIG_DEF, normLohnKonfig } from "./logic.js";
import { LOHN_KLAERUNG_KEY, LOHN_KLAERUNG_QK } from "./klaerung.js";
// 04.09.2026 — LA FREIGABE PAR SALARIÉ (S24/S40) : voir le bloc de `freigeben`.
import { lohnRolleFehler } from "./rechte.js";
import { notificationsRepository } from "../notifications/repository.js";
import { abschlussRepository } from "../abschluss/repository.js";

export const LOHN_KONFIG_KEY = "state:lohnkonfig";

export function lohnBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

// ============================================================
//  Backend KV — sidecar state:lohnkonfig
// ============================================================
const kv = {
  async konfig() {
    return normLohnKonfig(await sGet(LOHN_KONFIG_KEY, null));
  },
  async konfigSetzen(patch) {
    const alt = normLohnKonfig(await sGet(LOHN_KONFIG_KEY, null));
    const neu = normLohnKonfig({ ...alt, ...(patch || {}) });
    await sSet(LOHN_KONFIG_KEY, neu);
    return neu;
  },
};

// ============================================================
//  Backend TABLES — miroir best-effort (app_config), le KV reste le
//  modèle de lecture (comme statistik/verwaltung/kraftstoff).
// ============================================================
async function tUpsertConfig(neu) {
  try {
    const m = await import("../../supabase.js");
    const { error } = await m.supabase.from("app_config")
      .upsert({ key: "lohn_konfig", value: neu }, { onConflict: "key" });
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[lohn] tables app_config", e); }
}

// ============================================================
//  Façade
// ============================================================
/** n°233 — la case « Ausfall (bezahlt): Zuschläge einrechnen » change la PAIE,
 *  et pas seulement à l'écran du Lohn : le Nachweis, le DATEV, le bandeau de
 *  coût du plan et la Statistik calculent tous par `lohnVoll`, qui n'a pas la
 *  Konfig en main. On la lui donne ICI, à la source — même procédé que
 *  `setDurchfuehrung` pour le constat et `setPausenregel` pour la pause : à
 *  chaque lecture ET à chaque écriture, pour qu'un changement de case porte
 *  immédiatement, sans attendre un rafraîchissement (et même en démo, où le
 *  temps réel est coupé). */
const anwenden = (k) => {
  try { setAusfallBezahltZuschlaege(k && k.ausfallBezahltZuschlaege); }
  catch { /* hors app */ }
  return k;
};

// ============================================================
//  04.09.2026 — LA FREIGABE DU LOHN, PAR SALARIÉ ET PAR MOIS (S24, S40).
//
//  CE QUI ÉTAIT MESURÉ : `freigegebenVon` / `freigabeTs` n'étaient écrits que
//  par la GRAINE DE DÉMO (seedeDemoLohn, plus bas) et par la Klärung, qui parle
//  d'un CAS, pas d'un homme. Le mot « Lohn-Freigabe » vivait à l'écran (« Lohn-
//  Freigabe gesperrt », « Lohn-Freigabe wartet auf Klärung ») sans qu'aucune
//  porte ne puisse la DONNER : personne ne pouvait dire « la paie d'août de cet
//  homme est arrêtée », et donc personne ne pouvait dire non plus qu'elle ne
//  l'était pas. Le mois se fermait en bloc ou pas du tout.
//
//  CE QUE LA FREIGABE VERROUILLE. Une fois la ligne libérée, les heures et le
//  taux de CET homme sur CE mois ne se modifient plus « en passant » :
//  `freigabeSperre({monat, mitarbeiterId})` rend la phrase du refus, et les
//  portes de la paie la posent avant d'écrire. Le verrou se lève par une
//  REPRISE MOTIVÉE — jamais en silence, jamais par effacement.
//
//  LA RÈGLE DE LA MAISON, mot pour mot (Wilfrid, 04.09) :
//   · un rôle habilité — domaine « lohn » (`rechte.js`, surcharge comprise) ;
//   · un MOTIF obligatoire à la reprise ;
//   · une ligne de Verlauf avant/après avec le motif (doctrine n°158) ;
//   · la CLOCHE au Mitarbeiter — c'est SON salaire ;
//   · le VERROU DU MOIS CLOS : libérer ou reprendre après la photo du mois
//     rouvrirait les chiffres par la bande. On refuse en NOMMANT la sortie.
//
//  RIEN N'EST EFFACÉ : une Freigabe reprise garde qui l'avait donnée et quand
//  (`freigegebenVon`, `freigabeTs`), et nomme la reprise à côté.
// ============================================================
export const LOHN_FREIGABE_KEY = "state:lohnfreigabe";
export const LOHN_FREIGABE_QK = ["lohn", "freigabe"];
export const FREIGEGEBEN = "freigegeben";
export const ZURUECKGENOMMEN = "zurückgenommen";

/** La clé d'une ligne : un homme, un mois. Deux Freigaben du même homme sur
 *  deux mois sont deux faits ; deux clics sur le même mois, un seul. */
export const freigabeSchluessel = (monat, mitarbeiterId) =>
  `${clean(monat)}|${clean(mitarbeiterId)}`;

/** Lecture PURE (l'écran l'utilise sur la liste qu'il a déjà) : cet homme
 *  est-il libéré sur ce mois ? */
export const istFreigegeben = (liste, monat, mitarbeiterId) => {
  const f = (liste || {})[freigabeSchluessel(monat, mitarbeiterId)];
  return !!(f && f.status === FREIGEGEBEN);
};

const freigabeSpur = (aktion, rec, extra = {}) =>
  logEreignis({ domaene: "lohn", aktion, akteur: extra.akteur,
    ref: freigabeSchluessel(rec.monat, rec.mitarbeiterId),
    vorher: extra.vorher, nachher: rec.status, grund: extra.grund,
    details: { monat: rec.monat, mitarbeiterId: rec.mitarbeiterId, name: rec.name || null,
      ...extra.details } });

const freigabeMelde = async (n) => {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[lohn-freigabe]", e); }
};

const freigabeInvalidiere = () => {
  try { queryClient.invalidateQueries({ queryKey: LOHN_FREIGABE_QK }); }
  catch { /* hors React */ }
};

const monatZu = async (monat) => {
  if (!clean(monat)) return null;
  const zu = await abschlussRepository.istGeschlossen(clean(monat));
  return zu
    ? `${tt("Der Monat")} ${clean(monat)} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`
    : null;
};

const _lohnRepositoryRoh = {
  async konfig() { return anwenden(await kv.konfig()); },

  /** Toutes les lignes de Freigabe (objet clé → rec). */
  async freigaben() {
    const l = await sGet(LOHN_FREIGABE_KEY, {});
    return l && typeof l === "object" && !Array.isArray(l) ? l : {};
  },

  /** LE VERROU, tel que les portes de la paie le posent : la phrase du refus,
   *  ou `null` quand rien ne s'y oppose. C'est la SEULE autorité — un second
   *  test écrit ailleurs finirait par dire autre chose (`buero.js#eintragen`
   *  et `#bearbeiten` la posent avant d'écrire une heure). */
  async freigabeSperre({ monat, mitarbeiterId }) {
    const alle = await _lohnRepositoryRoh.freigaben();
    const f = alle[freigabeSchluessel(monat, mitarbeiterId)] || null;
    if (!f || f.status !== FREIGEGEBEN) return null;
    return `${tt("Der Lohn ist freigegeben")} (${clean(monat)}) — ${tt("erst Freigabe zurücknehmen (mit Grund)")}`;
  },

  /** LIBÉRER la paie d'un homme sur un mois. */
  async freigeben({ monat, mitarbeiterId, name = null, akteur, drole = null, schreibRechte = null }) {
    const rf = lohnRolleFehler("lohn", drole, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(monat)) throw new Error(tt("Monat ist Pflicht"));
    if (!clean(mitarbeiterId)) throw new Error(tt("Mitarbeiter ist Pflicht"));
    const mz = await monatZu(monat);
    if (mz) throw new Error(mz);
    const alle = await _lohnRepositoryRoh.freigaben();
    const k = freigabeSchluessel(monat, mitarbeiterId);
    const alt = alle[k] || null;
    if (alt && alt.status === FREIGEGEBEN) throw new Error(tt("Der Lohn ist bereits freigegeben"));
    const rec = {
      monat: clean(monat), mitarbeiterId: clean(mitarbeiterId),
      name: clean(name) || (alt && alt.name) || "",
      status: FREIGEGEBEN,
      freigegebenVon: clean(akteur) || tt("Lohnbuchhaltung"),
      freigabeTs: new Date().toISOString(),
      // Une reprise PASSÉE reste au dossier : la ligne raconte son histoire.
      freigabeZurueckVon: (alt && alt.freigabeZurueckVon) || null,
      freigabeZurueckTs: (alt && alt.freigabeZurueckTs) || null,
      freigabeZurueckGrund: (alt && alt.freigabeZurueckGrund) || null,
    };
    await sSet(LOHN_FREIGABE_KEY, { ...alle, [k]: rec });
    await freigabeSpur("lohn_freigegeben", rec,
      { akteur: rec.freigegebenVon, vorher: (alt && alt.status) || "offen" });
    // La cloche part au MITARBEITER : c'est son salaire qu'on arrête.
    // `id` déterministe — libérer deux fois le même mois ne sonne pas deux fois.
    await freigabeMelde({ an: "ma:" + rec.mitarbeiterId, typ: "lohn_freigabe",
      prioritaet: "wichtig", id: `lohn-freigabe:${k}`,
      titel: tt("Lohn freigegeben"), text: `${rec.monat} — ${rec.freigegebenVon}`,
      ziel: { tab: "stunden" } });
    freigabeInvalidiere();
    return rec;
  },

  /** REPRENDRE une Freigabe — motif obligatoire, le verrou tombe. */
  async freigabeZuruecknehmen({ monat, mitarbeiterId, grund, akteur, drole = null, schreibRechte = null }) {
    const rf = lohnRolleFehler("lohn", drole, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error(tt("Grund ist Pflicht"));
    const alle = await _lohnRepositoryRoh.freigaben();
    const k = freigabeSchluessel(monat, mitarbeiterId);
    const alt = alle[k] || null;
    if (!alt || alt.status !== FREIGEGEBEN) throw new Error(tt("Dieser Lohn ist nicht freigegeben"));
    const mz = await monatZu(monat);
    if (mz) throw new Error(mz);
    const rec = { ...alt, status: ZURUECKGENOMMEN,
      freigabeZurueckVon: clean(akteur) || tt("Lohnbuchhaltung"),
      freigabeZurueckTs: new Date().toISOString(),
      freigabeZurueckGrund: clean(grund) };
    await sSet(LOHN_FREIGABE_KEY, { ...alle, [k]: rec });
    await freigabeSpur("lohn_freigabe_zurueckgenommen", rec,
      { akteur: rec.freigabeZurueckVon, vorher: FREIGEGEBEN, grund: rec.freigabeZurueckGrund,
        details: { freigegebenVon: alt.freigegebenVon || null, freigabeTs: alt.freigabeTs || null } });
    await freigabeMelde({ an: "ma:" + rec.mitarbeiterId, typ: "lohn_freigabe",
      prioritaet: "wichtig", id: `lohn-freigabe-zurueck:${k}`,
      titel: tt("Lohn-Freigabe zurückgenommen"), text: `${rec.monat} — ${rec.freigabeZurueckGrund}`,
      ziel: { tab: "stunden" } });
    freigabeInvalidiere();
    return rec;
  },
  // La ligne de Verlauf part APRÈS l'écriture, jamais avant : un témoin ne
  // parle pas d'un fait qui n'a pas eu lieu (hors ligne, quota plein, 401 au
  // miroir app_config). Et elle ne défait pas une écriture déjà vraie.
  async konfigSetzen(patch, akteur) {
    const alt = await kv.konfig();
    const neu = anwenden(await kv.konfigSetzen(patch));
    if (dualSchreiben()) await tUpsertConfig(neu);
    const geaendert = Object.keys(patch || {}).filter((k) => alt[k] !== neu[k]);
    if (geaendert.length) {
      const je = (o) => JSON.stringify(Object.fromEntries(geaendert.map((k) => [k, o[k]])));
      try {
        // 03.09.2026 — REJEU (nicht-tests-b), DÉFAUT MESURÉ PUIS RÉPARÉ.
        // Rejoué par le GESTE (LohnBereich.setKonfig → hooks.js:27 →
        // cette porte, qui ne passe AUCUN `akteur`), session ouverte au nom
        // d'une personne : la ligne disait « akteur: Lohnbüro, rolle:
        // Administrator » — un SERVICE dans la colonne « qui », le rôle de la
        // personne dans l'autre. La ligne se contredisait elle-même, et le
        // n°159 (« la personne d'abord ; un rôle passé par l'appelant ne la
        // remplace pas ») est déjà écrit dans `logEreignis` : ce repli-ci le
        // COURT-CIRCUITAIT, puisqu'un texte non vide gagne avant que le
        // journal n'ait pu regarder la session.
        // RÉPARATION MINIMALE, qui ne tranche RIEN à la place de Wilfrid :
        // l'ordre seul change — la personne de la session passe devant le nom
        // de la porte, qui reste le dernier recours. Le banc voisin
        // `agenten-lohnkern-konfig-spur.test.js` (« sans acteur nommé, le
        // témoin nomme quand même la porte ») joue SANS session : il lit
        // toujours « Lohnbüro », il reste vert et n'a pas été touché.
        // Preuve : agenten-nachspiel-lohn-konfig-akteur.test.js ①②③.
        await logEreignis({ domaene: "lohn", aktion: "lohn_konfig_geaendert",
          akteur: akteur || (verlaufAkteur() || {}).name || "Lohnbüro", ref: LOHN_KONFIG_KEY,
          vorher: je(alt), nachher: je(neu), details: { regeln: geaendert } });
      } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    }
    return neu;
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const lohnRepository = seriellesRepository(LOHN_KONFIG_KEY, _lohnRepositoryRoh);

// ============================================================
//  Seed DÉMO — banc de recette. La configuration par défaut suffit
//  (Ausfall bezahlt OHNE Zuschläge = règle §2.7, calcul sur toutes les
//  heures zählenden). On matérialise la clé pour que l'écran Konditionen
//  montre des valeurs explicites en démo.
// ============================================================
export function seedeDemoLohn(jetztD = new Date()) {
  sSet(LOHN_KONFIG_KEY, { ...LOHN_KONFIG_DEF });
  // Bloc 27b (audit démo) : la LOHN-KLÄRUNG doit se VOIR dans la démo —
  // sans cas seedés, la section « Klärungen des Lohnbüros » (Durchführung)
  // et l'onglet Klärung restaient invisibles au banc de recette (n°89).
  // Trois cas = trois moments du circuit : question en route (visible chez
  // l'Einsatzleitung), réponse revenue, cas libéré (l'historique).
  const vor = (h) => new Date(jetztD.getTime() - h * 3600000).toISOString();
  const monat = monthKey(new Date(jetztD));
  sSet(LOHN_KLAERUNG_KEY, [
    { id: "lk-frage", name: "Mesut Akbas", monat, schicht: "Speyer Bf · Di",
      grund: "Ausfallschicht — Entscheidung bezahlt/unbezahlt offen",
      status: "Frage gesendet",
      frage: "Ausfall am Dienstag: bezahlt oder unbezahlt? Kunde hat erst vor Ort abgesagt.",
      frageTs: vor(3), antwort: null, antwortVon: null, antwortTs: null,
      entscheidung: null, geklaertVon: null, geklaertTs: null,
      freigegebenVon: null, freigabeTs: null,
      von: "Lohnbüro (Demo)", createdAt: vor(4) },
    { id: "lk-antwort", name: "Franck Nami", monat, schicht: "Karlsruhe Gbf · Mo",
      grund: "Schicht nicht bestätigt — zählt noch nicht",
      status: "Antwort erhalten",
      frage: "Franck war laut Sakra vor Ort — Bestätigung nachtragen?",
      frageTs: vor(30),
      antwort: "Ja, war da — WhatsApp-Rückmeldung liegt vor, wird validiert.",
      antwortVon: "Einsatzleitung (Demo)", antwortTs: vor(26),
      entscheidung: null, geklaertVon: null, geklaertTs: null,
      freigegebenVon: null, freigabeTs: null,
      von: "Lohnbüro (Demo)", createdAt: vor(31) },
    { id: "lk-frei", name: "Teddy Noumsi", monat, schicht: "Homburg · Fr",
      grund: "Nachtzuschlag strittig (Schichtende 06:10)",
      status: "für Lohn freigegeben",
      frage: "Zählt der Freitag als Nachtschicht?",
      frageTs: vor(80),
      antwort: "Ja — Schicht lief bis 06:10, Nachtanteil gilt.",
      antwortVon: "Einsatzleitung (Demo)", antwortTs: vor(78),
      entscheidung: "Nachtzuschlag wird gezahlt (Schichtende nach 06:00).",
      geklaertVon: "Lohnbüro (Demo)", geklaertTs: vor(50),
      freigegebenVon: "Lohnbüro (Demo)", freigabeTs: vor(49),
      von: "Lohnbüro (Demo)", createdAt: vor(81) },
  ]);
  try {
    queryClient.invalidateQueries({ queryKey: ["lohn"] });
    queryClient.invalidateQueries({ queryKey: LOHN_KLAERUNG_QK });
  } catch { /* hors React */ }
}
