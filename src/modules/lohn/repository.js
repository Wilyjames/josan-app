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
import { LOHN_KONFIG_DEF, normLohnKonfig } from "./logic.js";
import { LOHN_KLAERUNG_KEY, LOHN_KLAERUNG_QK } from "./klaerung.js";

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

const _lohnRepositoryRoh = {
  async konfig() { return anwenden(await kv.konfig()); },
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
