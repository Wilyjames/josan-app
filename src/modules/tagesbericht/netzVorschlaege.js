// ============================================================
//  TAGESBERICHT · NETZ — LES PROPOSITIONS DU RÉSEAU, CÔTÉ CLIENT (GO de M3, bus n24s, 29.11 ; clé tagesbericht:netz).
//  Serveur : 20261128900300_netz_vorschlaege.sql (lesen : Leitung et Büro ; entscheiden : Leitung seule).
//
//  RIEN NE DÉMARRE SEUL (condition e de M3) : une proposition reste une proposition jusqu'au clic de la GF.
//   · « Annehmen » d'un DÉPART : le départ EXISTANT de l'Ablauf (ablaufGesten.starten — la copie figée du modèle,
//     l'étape 1, sa tâche), PUIS la décision « angenommen ». Départ refusé ⇒ la proposition reste ouverte.
//   · « Annehmen » d'un « melden » / « beenden » : la décision seule ; le dossier n'est PAS touché — l'étape se
//     fait dans « Laufende Abläufe » ou par la fonction elle-même (l'écran le dit).
//   · « Verwerfen » : la décision « verworfen ».
//  L'Anlass donné au départ : la clé de l'Anlass de la proposition quand elle tient en 40 signes, sinon l'id d'OBJET
//  seul — le moteur reconnaît ainsi le dossier ouvert (convention D2, src/lib/zwilling/netzLauf.js `laeuft`).
//  P5 : aucun lien, aucune vue ouverte d'ici ; la paie n'apparaît jamais (un lien de paie a stufe 0 et ne produit
//  aucune proposition). Aucun nom de personne.
// ============================================================
import { DEMO } from "../../lib/storage.js"; import { berlinTag, berlinTagPlus, berlinInstant } from "../../lib/dates.js";
import { fehlerAus, istFehler } from "./repository.js";
import { kennungAus } from "./ablauf.js";
import { DRAHT_VORSCHLAEGE, DRAHT_QE_1202, DRAHT_QE_SCHALTER, T2_SCHALTER, DRAHT_T45_1204, DRAHT_T45_SCHALTER } from "../../lib/zwilling/drahtVorschlaege.js"; import { schalterAn } from "../../lib/schalterKarte.js";   // M9 (02.12) : liens QE derrière netz:draht_qe_1202 (hier : DRAHT_VORSCHLAEGE seul) ; M10 (04.12) : + T2_SCHALTER (lot T2), + DRAHT_T45_* (lots T4b + T5)
import { gleichlaufSignalWegAn, mitGleichlaufSignalWeg } from "./zwillingGleichlaufSignalWeg.js";
import { t15Schalter, t15Draht, t15FristText, T15_FAKT } from "../../lib/zwilling/drahtT15.js";   // M10-A16b (04.12) intégration 6, lot T15 : le lien S103 (hier : —)   // M10 (04.12) lot G3 (hier : sans)
import { t15bisSchalter, t15bisDraht } from "../../lib/zwilling/drahtT15bis.js";
import { lnOffenbachSchalter, lnOffenbachDraht } from "../../lib/zwilling/drahtLnOffenbach1208.js"; import { nkVerwSchalter, nkVerwDraht } from "../../lib/zwilling/drahtNkVerw1214.js"; import { resPsaSchalter, resPsaDraht } from "../../lib/zwilling/drahtResPsa1214.js"; /* AUTO-RES (14.12) : le texte de S112 sous zwilling:autopilot_1214 + autopilot:res_1214 (hier : —) */   // M3-LN (08.12) : les textes de R39 + S109 sous ln:offenbach_signal_1208 (hier : —)   // M40-P8 (06.12) lot T15-bis : les textes de S104–S108 sous netz:signale_server_plan_1204 (hier : —)
import { regelVon } from "../../lib/entscheidungen.js";
import { AUFGABEN_KETTE_TEXT } from "../ketten/aufgabenKetteText.js";   // M40-P8 (06.12) netz-libelles-alt ③ : le titre d'une chaîne (déjà importé par zwillingKetteFusion.js)   // M40-P8 (06.12) netz-libelles-alt ② : le texte d'une règle (le titre de la décision que l'app montre déjà) ; déjà importé par vorrat.js, aucun cycle
import { zwillingSchrittEndeAn, mitSchrittEnde } from "./zwillingSchrittEnde.js"; import { jumeauAn, jumeauVerlauf } from "../../lib/zwilling/katalogTor.js"; import { ohneAlteAblaeufe } from "../../lib/altWeg1217.js"; import { vorabRpc, REGEL } from "../../lib/refusVorab1218.js";   // ADAPT-JUMEAU-2 lot 5   // M10 (04.12) lot T1 (hier : sans)   // C8 K8 (import replié ici : une ligne de plus décalait les lignes citées par D2 → catalogue changé)

export const NETZ_SCHALTER = "tagesbericht:netz";
export const NETZ_GELESEN_NICHT = "Vorschläge des Netzes konnten nicht geladen werden.";
const ENTSCHIEDEN_NICHT = "Entscheidung nicht gespeichert — bitte erneut versuchen.";
export const NETZ_DEMO_TEXT = "Vorschläge des Netzes sind in der Demo nicht verfügbar.";
const KENNUNG_MAX = 40;
const txt = (v) => (v == null ? "" : String(v).trim());

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancNetzClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: NETZ_DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) return fehlerAus(error, generisch);
  return data;
}

// M9 (02.12) netz-echt-anwenden : le texte du réseau en réel et automatique (décision écrite du 02.12) ; F2 (M3) : automatique pour les seuls éléments classés « frei », le reste proposé (hier : sans)
export const NETZ_ECHT_TEXT_LEITUNG = "Das Netz läuft im Echtbetrieb: Als „frei“ eingestufte Abläufe und Schritte laufen automatisch. Neue, noch nicht eingestufte Elemente schlägt das Netz nur vor; geschützte Entscheidungen (Personen, Lohn, Geld, Kunde, Unterschrift) bleiben bei Ihnen.";
// M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe » (20261202000520) — tout automatique, la paie seulement proposée (hier : sans)
export const NETZ_ECHT_ALLES_TEXT_LEITUNG = "Das Netz läuft im Echtbetrieb: Alle eingestuften Abläufe laufen automatisch. Neue oder geänderte Abläufe fragen vorher, bis sie eingestuft sind. Lohn schlägt das Netz nur vor; darüber entscheiden Sie.";   // M9 (02.12) 000530 (M3, règle A) : le non classé reste ≤ 1 — « eingestuft » automatique, neu / geändert demande (hier : « Alle Abläufe und Schritte laufen automatisch, auch neue. Nur Lohn-Abläufe schlägt das Netz vor; … »)
export const NETZ_ECHT_ALLES_TEXT_BUERO = "Das Netz läuft im Echtbetrieb: Alle eingestuften Abläufe laufen automatisch. Neue oder geänderte Abläufe fragen vorher, bis sie eingestuft sind. Lohn schlägt das Netz nur vor; darüber entscheidet die Geschäftsführung.";   // M9 (02.12) 000530 (M3, règle A) : même modèle, fin « entscheidet die Geschäftsführung » gardée (hier : « … auch neue. Nur Lohn-Abläufe … »)
export const NETZ_ECHT_TEXT_BUERO = "Das Netz läuft im Echtbetrieb: Als „frei“ eingestufte Abläufe und Schritte laufen automatisch. Neue, noch nicht eingestufte Elemente schlägt das Netz nur vor; geschützte Entscheidungen (Personen, Lohn, Geld, Kunde, Unterschrift) bleiben bei der Geschäftsführung.";

export const netzRepository = Object.freeze({
  /** Les propositions ouvertes (Leitung et Büro). → [Vorschlag] | { fehler, code } */
  lesen() { return aufruf(NETZ_GELESEN_NICHT, (s) => s.rpc("tagesbericht_netz_vorschlaege_lesen", {})).then((d) => ohneAlteAblaeufe(d)); },   // C8 K8 (hotfix:alt_weg_1217) : les anciens Modelle v1 ne sont plus proposés ; AUS : la même liste
  /** La décision de la GF (Leitung seule ; « angenommen » ne démarre rien par lui-même). → { id, stand } */
  entscheiden({ id, stand } = {}) {
    return aufruf(ENTSCHIEDEN_NICHT, (s) => s.rpc("tagesbericht_netz_vorschlag_entscheiden", { p_id: id || null, p_stand: stand || null }));
  },
  /** « Netz-Stand » (20261129900700, Leitung seule) : dernier passage, motif, compteurs (nombres). → Stand | { fehler, code } */
  /** M9 (02.12) netz-echt-anwenden : { echt, automatisch } (20261202000500, clé netz:echt_anwenden_1202) (hier : sans) */
  echtStatus() { return aufruf(NETZ_GELESEN_NICHT, (s) => s.rpc("netz_echt_status", {})); },
  stand() { return aufruf(STAND_NICHT, (s) => s.rpc("tagesbericht_netz_stand", {})); },   leitstand({ stichtag = null } = {}) { return aufruf("Leitstand des Netzes nicht lesbar.", (s) => s.rpc("netz_leitstand", { p_stichtag: stichtag || null })); },   // M9 (01.12) : le poste de pilotage (20261201002000, clé client zwilling:leitstand_1201 ; hier : sans)
});

// ------------------------------------------------------------
//  « Netz-Stand » (M3 axma / t28p) : d'un coup d'œil, le moteur tourne-t-il ? Des nombres et un motif, rien d'autre.
// ------------------------------------------------------------
const STAND_NICHT = "Stand des Netzes nicht lesbar.";
const GRUND_TEXT = Object.freeze({
  gelaufen: "Lauf geschrieben", aufgerufen: "Funktion aufgerufen, Antwort ausstehend", nichts: "nichts Neues seit dem letzten Lauf",
  url_fehlt: "Adresse der Funktion fehlt", pg_net_fehlt: "Netzwerk-Erweiterung fehlt", schluessel_fehlt: "Schlüssel fehlt",
  geheimnis_fehlt: "Schlüssel fehlt",
});
const ZAEHLER_TEXT = Object.freeze([["neu", "neu"], ["schon_da", "schon da"], ["ungueltig", "ungültig"], ["abgewiesen", "abgewiesen"],
  ["fakten", "Fakten"], ["links", "Verknüpfungen"]]);
const zeitDe = (iso) => {
  const d = new Date(txt(iso));
  if (!txt(iso) || Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d);
  } catch { return ""; }
};
/** Le bloc « Netz-Stand », en allemand : { lauf, grund, zahlen } | null (rien de lisible : rien n'est montré). */
export function standText(st) {
  if (!st || typeof st !== "object" || Array.isArray(st) || st.fehler) return null;
  const z = st.zaehler && typeof st.zaehler === "object" ? st.zaehler : {};
  const zahl = (n) => (typeof n === "number" && Number.isFinite(n) ? n : null);
  const zahlen = [["offen", "offen"], ...ZAEHLER_TEXT].map(([k, t]) => [t, zahl(k === "offen" ? st.offen : z[k])])
    .filter(([, n]) => n !== null).map(([t, n]) => `${t} ${n}`).join(" · ");
  const g = /^[a-z_]{1,40}$/.test(txt(st.letzter_grund)) ? txt(st.letzter_grund) : "";
  return Object.freeze({ lauf: zeitDe(st.letzter_lauf) || "noch keiner", grund: g ? GRUND_TEXT[g] || g.replace(/_/g, " ") : "", zahlen });
}

// ------------------------------------------------------------
//  Lecture pure d'une proposition
// ------------------------------------------------------------
const QUELLE_TEXT = Object.freeze({
  glocke: "Meldung", kalender: "Kalender", ereignis: "Ereignis", schritt: "Schritt eines Ablaufs",
  ende: "Ende eines Ablaufs", regel: "Regel", frist: "Frist", kette: "Kette",
});
const KALENDER_TEXT = Object.freeze({ woechentlich: "Woche", monatlich: "Monat", quartal: "Quartal", halbjaehrlich: "Halbjahr", jaehrlich: "Jahr" });
const DRAHT = new Map(DRAHT_VORSCHLAEGE.map((d) => [d.id, d]));
/** Les faits D2 en mots (les autres types : le nom technique, « _ » en espace), PAR GROUPE de fonction D2 : le type est
 *  « <groupe>:<fait> ». Écrit par groupe et non en chaînes « plan:… » : le relevé scripts/echtzeit-karte.mjs prend toute
 *  chaîne « plan:… », « state:… » d'un fichier lecteur pour une clé app_state (w2-datenschicht) — le groupe « plan »
 *  des faits D2 n'en est pas une. */
const EREIGNIS_TEXT = Object.freeze(Object.fromEntries(Object.entries({
  fuhrpark: { wartung_faellig: "Wartung fällig", versicherung_faellig: "Versicherung läuft ab", bussgeld: "Bußgeld", tuev_faellig: "HU/TÜV fällig", rueckgabe_mangel: "Rückgabe mit Mangel", adac_faellig: "ADAC-Schutz läuft ab" },   // M10 T5a (04.12) : adac_faellig (le fait n'existe que clé AN)
  rechnung: { ausgang_ueberfaellig: "Rechnung überfällig", storno: "Rechnung storniert", bezahlt: "Rechnung bezahlt", eingang: "Rechnung eingegangen" },   // M40-P8 (06.12) netz-libelles-alt ④ : + eingang (S45 ; texte neuf, sur le modèle du groupe)
  verwaltung: { austritt: "Austritt" },
  projektierung: { geprueft: "Plan geprüft" },
  plan: { baustelle_abgeschlossen: "Baustelle abgeschlossen",
    fahrt_nach_planaenderung: "Fahrt nach Planänderung",
    schicht_problem: "Schicht mit Problem-Status", fahrzeug_bedarf: "Fahrzeug benötigt", unterkunft_fehlt: "Unterkunft fehlt", material_nicht_bereit: "Material nicht bereit" },   // M40-P8 (06.12) netz-libelles ② : S104, S105, S106, S108 — hier : l'id brut du fait dans le titre du lien (« plan:schicht problem »)   // M40-P8 (06.12) netz-libelles ① : S107 (lot T15-bis, fait sous netz:signale_server_plan_1204 seulement) — hier : « planaenderung » sans umlaut
  material: { miete_ende: "Mietmaterial: Rückgabe fällig", bestand_niedrig: "Mindestbestand unterschritten" },
  antrag: { auslagen: "Auslagen beantragt" },   // M40-P8 (06.12) netz-libelles-alt ④ : S11 (texte neuf ; hier : « antrag:auslagen » dans la source du lien)
  fuehrerschein: { laeuft_ab: "Führerschein läuft ab" },   // M40-P8 (06.12) netz-libelles-alt ④ : S103 (le nom du signal dans signalRegler.js REGLER_NAME ; sous sa clé, la proposition garde « Führerschein gültig bis … »)   // M10 T4b/T5b (04.12) : le groupe material (ses faits n'existent que clé AN)
}).flatMap(([gruppe, faelle]) => Object.entries(faelle).map(([fall, text]) => [`${gruppe}:${fall}`, text]))));
/** La condition écrite pour la GF, sans les notes internes du lien (« (D2, M3 28.11 ; Schalter …) »). */
export function wennText(roh) {
  return txt(roh).replace(/\s*\((?=[^)]*(?:\bM3\b|Schalter|\bD\d\b))[^)]*\)/g, "").trim();
}

/** M40-P8 (06.12) netz-libelles-alt ② : le texte d'une règle (« regel:<code> ») d'après entscheidungen.js ; inconnue : "" (le repli d'hier). */
/** M40-P8 (06.12) netz-libelles-alt ③ : le titre d'une chaîne (« kette:<code> ») — celui que l'app montre déjà (AUFGABEN_KETTE_TEXT,
 *  même règle que ketteName du jumeau), sinon le code lisible. */
function ketteText(code) { const t = AUFGABEN_KETTE_TEXT[txt(code)]; return t && typeof t.titel === "string" && t.titel.trim() ? t.titel.trim() : lesbar(code); }
function regelText(code) { try { const r = regelVon(code); return r && typeof r.text === "string" ? r.text.trim() : ""; } catch { return ""; } }
/** Le type du fait (« arbeitsunfall », « rechnung:storno », « neue_baustelle#2 »…) : la source sans sa sorte. */
function faktTyp(v) { const q = txt(v && v.quelle); const i = q.indexOf(":"); return i < 0 ? "" : q.slice(i + 1); }
export { EREIGNIS_TEXT };   // M40-V6B (05.12, D33) : lu par SignalKanalKarte (libellés des signaux « ereignis:* ») ; la table, à l'octet
/** L'id d'objet de la proposition (l'Anlass sans le type du fait), ou l'Anlass entier s'il n'en a pas. */
export function objektVon(v) {
  const a = txt(v && v.anlass); const t = faktTyp(v);
  return t && a.startsWith(`${t}:`) && a.length > t.length + 1 ? a.slice(t.length + 1) : a;
}
/** L'Anlass donné au départ existant (voir l'en-tête) : la clé reste reconnaissable par le moteur. */
export function startAnlass(v) {
  const a = txt(v && v.anlass);
  return kennungAus(a).length < KENNUNG_MAX ? a : objektVon(v);
}

/** HU/TÜV (20261129900200, M3 t27p) : l'objet « <id du véhicule>.<AAAAMMJJ> » se lit « Fahrzeug <id> » et
 *  « HU/TÜV fällig am TT.MM.JJJJ » — le véhicule par son id d'app SEULEMENT (ni plaque, ni nom), le jour tiré de l'objet.
 *  Un objet d'une autre forme (ou un jour illisible) : le texte général. → { anlass, ereignis } | null */
export function tuevText(objekt) {
  const m = /^([A-Za-z0-9_.-]{1,71})\.(\d{4})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.exec(txt(objekt));
  return m ? Object.freeze({ anlass: `Fahrzeug ${m[1]}`, ereignis: `HU/TÜV fällig am ${m[4]}.${m[3]}.${m[2]}` }) : null;
}

// ------------------------------------------------------------
//  VAGUE 4 · G2 ③ (30.11.2026) — LA CARTE SE LIT EN ALLEMAND, SANS ID BRUT.
//  Capture de la propriétaire (vue Leitung) : des Anlass bruts (« tankbeleg-eingereicht:<uuid> »,
//  « bestaetigung-ep:<semaine>:<plan>:<n> ») et des noms techniques (type de Glocke, id d'Ablauf). Désormais :
//   · « Anlass » dit la NATURE de l'objet (Tankbeleg, Wochenplan, Fahrzeug, Rechnung…), avec ce qui se tire sans
//     risque de l'objet (une semaine du plan, une période du calendrier) ; l'Anlass brut reste dans `anlassRoh`
//     (l'écran le met en `title` et `data-anlass`, jamais en clair) ;
//   · « Quelle » nomme le fait en mots : les faits D2 (EREIGNIS_TEXT), le calendrier (KALENDER_TEXT), les Meldungen
//     du réseau (GLOCKE_TEXT ci-dessous : chaque type « glocke:* » du catalogue DRAHT_VORSCHLAEGE), le pas ou la fin
//     d'un Ablauf (le nom du modèle) ;
//   · l'Ablauf se nomme par son modèle (la table des Abläufe) ; sans modèle lu, par son id rendu lisible.
//  `startAnlass` / `objektVon` (la clé que le moteur reconnaît) ne changent pas. Aucun nom de personne, aucune paie.
// ------------------------------------------------------------
const g = (objekt, faelle) => Object.entries(faelle).map(([typ, ereignis]) => [typ, Object.freeze({ ereignis, objekt })]);
/** Les types de Glocke que le réseau lit (catalogue DRAHT_VORSCHLAEGE, sources « glocke:* ») : { ereignis, objekt }. */
export const GLOCKE_TEXT = Object.freeze(Object.fromEntries([
  ...g("Antrag", { antrag_neu: "Neuer Antrag", urlaub_storniert: "Urlaub storniert" }),
  ...g("Arbeitsunfall", { arbeitsunfall: "Arbeitsunfall gemeldet" }),
  ...g("Krankmeldung", { au_eingegangen: "AU-Bescheinigung eingegangen", krank_aus_durchfuehrung: "Krank aus der Durchführung gemeldet" }),
  ...g("Baustelle", { bautagebuch_behinderung: "Behinderung im Bautagebuch", machbarkeit_angenommen: "Machbarkeit angenommen" }),
  ...g("Wochenplan", { bestaetigung_offen: "Bestätigung offen" }),
  ...g("Dokument", { dokument_angefordert: "Dokument angefordert", dokument_freigegeben: "Dokument freigegeben" }),
  ...g("Einsatz", { einsatz_freigabe_angefordert: "Einsatz-Freigabe angefordert" }),
  ...g("Fahrgemeinschaft", { fahrgemeinschaft_empfang: "Fahrgemeinschaft: Empfang bestätigt", fahrgemeinschaft_fahrer_ausgefallen: "Fahrgemeinschaft: Fahrer ausgefallen",
    fahrgemeinschaft_fahrer_fehlt: "Fahrgemeinschaft: Fahrer fehlt", fahrgemeinschaft_fahrzeug_problem: "Fahrgemeinschaft: Problem mit dem Fahrzeug",
    fahrgemeinschaft_storno: "Fahrgemeinschaft storniert" }),
  ...g("Fahrzeug", { fahrzeug_entzogen: "Fahrzeug entzogen", fz_anfrage: "Fahrzeug angefragt", fz_ohne_uebergabe: "Fahrzeug ohne Übergabe",
    fz_panne: "Panne, Schaden oder Unfall", fz_protokoll: "Übergabe-Protokoll" }),
  ...g("Kraftstoff", { kraftstoff_anfrage_abgelehnt: "Kraftstoff-Anfrage abgelehnt", kraftstoff_rueckzahlung: "Kraftstoff-Rückzahlung",
    kraftstoff_ueber_schaetzung: "Kraftstoff über der Schätzung" }),
  ...g("Leistungsnachweis", { ln_abgelehnt: "Leistungsnachweis abgelehnt", ln_akzeptiert: "Leistungsnachweis akzeptiert", ln_angefordert: "Leistungsnachweis angefordert",
    ln_eingereicht: "Leistungsnachweis eingereicht", ln_klaerung: "Leistungsnachweis in Klärung", ln_unterschrift_angefordert: "Unterschrift zum Leistungsnachweis angefordert" }),
  ...g("Schicht", { ma_absage: "Absage zu einer Schicht", ma_notfall: "Notfall gemeldet", ma_problem: "Problem gemeldet", schicht_nicht_durchgefuehrt: "Schicht nicht durchgeführt" }),
  ...g("Material", { material_ausgegeben: "Material ausgegeben", material_mitgenommen: "Material mitgenommen",
    material_nicht_erhalten_zurueckgezogen: "„Material nicht erhalten“ zurückgezogen", material_rueckgabe_faellig: "Material-Rückgabe fällig",
    material_rueckgabe_pruefung: "Material-Rückgabe zu prüfen", material_uebergabe_fehlgeschlagen: "Material-Übergabe fehlgeschlagen",
    material_verlust_ma: "Materialverlust gemeldet", verlust_nachtraeglich: "Verlust nachträglich gemeldet" }),
  ...g("Nachtrag", { nachtrag_abrechenbar: "Nachtrag abrechenbar", nachtrag_eingereicht: "Nachtrag eingereicht", nachtrag_entschieden: "Nachtrag entschieden" }),
  ...g("Nichtkonformität", { nichtkonformitaet: "Nichtkonformität", nichtkonformitaet_qm_neu: "Neue Nichtkonformität (QM)" }),
  ...g("Projektierung", { projektierung_erinnerung: "Erinnerung zur Projektierung" }),
  ...g("Qualität", { qm_freigabe: "QM-Freigabe", qm_nachfass: "QM-Nachfassung" }),
  ...g("Rechnung", { rechnung_zugeordnet: "Rechnung zugeordnet", rechnung_zuordnung_vorschlag: "Vorschlag zur Rechnungszuordnung" }),
  ...g("Schulung", { schulung_angekuendigt: "Schulung angekündigt", unterweisung_faellig: "Unterweisung fällig" }),
  ...g("Tankbeleg", { tankbeleg_doppelt: "Tankbeleg doppelt", tankbeleg_eingereicht: "Tankbeleg eingereicht", tankbeleg_mahnung: "Tankbeleg-Mahnung",
    tankbeleg_verloren_gemeldet: "Tankbeleg als verloren gemeldet" }),
  ...g("Schichttausch", { tausch_kollege: "Schichttausch angefragt", tausch_umgesetzt: "Schichttausch umgesetzt", tausch_zurueckgezogen: "Schichttausch zurückgezogen" }),
  ...g("Unterkunft", { unterkunft_kaution: "Unterkunft: Kaution", unterkunft_kuendigungsfrist: "Unterkunft: Kündigungsfrist", unterkunft_leerstand_warnung: "Unterkunft: Leerstand",
    unterkunft_problem: "Unterkunft: Problem gemeldet", unterkunft_problem_erledigt: "Unterkunft: Problem erledigt", unterkunft_problem_status: "Unterkunft: Stand des Problems",
    unterkunft_vertrag_ablauf: "Unterkunft: Vertrag läuft ab", unterkunft_zahlung_ueberfaellig: "Unterkunft: Zahlung überfällig", unterkunft_zugewiesen: "Unterkunft zugewiesen" }),
]));
/** La nature de l'objet d'un fait D2, par groupe (« <groupe>:<fait> »). */
const EREIGNIS_OBJEKT = Object.freeze({ fuhrpark: "Fahrzeug", rechnung: "Rechnung", verwaltung: "Austritt", projektierung: "Projektierung", plan: "Baustelle", antrag: "Antrag", material: "Material" });   // M10 (04.12) : + material
const EREIGNIS_OBJEKT_FALL = Object.freeze({ "fuhrpark:rueckgabe_mangel": "Rückgabe-Protokoll", "material:miete_ende": "Mietmaterial", "material:bestand_niedrig": "Artikel",
  // M40-P8 (06.12) netz-libelles ③ : les faits T15-bis (sous netz:signale_server_plan_1204 seulement), la nature de leur OBJET — hier : « Baustelle »
  // pour les cinq (le groupe). Écrit par groupe, sans chaîne « plan:… » (relevé scripts/echtzeit-karte.mjs, voir EREIGNIS_TEXT).
  ...Object.fromEntries(Object.entries({ schicht_problem: "Schicht", fahrzeug_bedarf: "Fahrzeugbedarf", unterkunft_fehlt: "Unterkunft",
    fahrt_nach_planaenderung: "Fahrgemeinschaft", material_nicht_bereit: "Materialmeldung" }).map(([fall, text]) => [["plan", fall].join(":"), text])) });   // M10 (04.12) : + les deux faits material
const MONAT = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/** Une période du calendrier (netzLauf.js `kalenderFaellig` : « 2026-W49 », « 2026-12 », « 2026-Q4 », « 2026-H2 », « 2026 ») en mots. */
export function kalenderZeitraum(objekt) {
  const o = txt(objekt); let m;
  if ((m = /^(\d{4})-W(\d{2})$/.exec(o))) return `KW ${Number(m[2])}/${m[1]}`;
  if ((m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(o))) return `${MONAT[Number(m[2]) - 1]} ${m[1]}`;
  if ((m = /^(\d{4})-Q([1-4])$/.exec(o))) return `${m[2]}. Quartal ${m[1]}`;
  if ((m = /^(\d{4})-H([12])$/.exec(o))) return `${m[2]}. Halbjahr ${m[1]}`;
  if (/^\d{4}$/.test(o)) return `Jahr ${o}`;
  return "";
}
/** Une semaine du Wochenplan (« 30.11-06.12.26 ») tirée de l'objet, en mots ; "" sinon. */
function wochenText(objekt) {
  const m = /(?:^|[:_])(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})(?=$|[:_])/.exec(txt(objekt));
  return m ? `Woche ${m[1]}.${m[2]}.–${m[3]}.${m[4]}.20${m[5]}` : "";
}
/** Un id technique rendu lisible (dernier recours : modèle non lu, type inconnu) : « _ » en espace, initiale majuscule. */
const lesbar = (id) => { const t = txt(id).replace(/[_#]+/g, " ").replace(/\s+/g, " ").trim(); return t ? t.charAt(0).toUpperCase() + t.slice(1) : ""; };
/** Le nom d'un Ablauf : celui du modèle (la table des Abläufe), sinon son id rendu lisible. */
function ablaufName(id, modelle) {
  const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === txt(id)) || null;
  return (m && txt(m.name)) || lesbar(id);
}

/** Ce que l'écran dit d'une proposition : { titel, anlass, anlassRoh, quelle, wenn, art } — des textes, jamais un lien ;
 *  `anlassRoh` (l'Anlass brut) ne se montre jamais en clair (attribut seulement). */
export function vorschlagText(v, { modelle = [], funktionen = [] } = {}) {
  const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === txt(v && v.ablauf_id)) || null;
  const name = ablaufName(v && v.ablauf_id, modelle);
  const tun = txt(v && v.tun);
  let titel;
  if (tun === "starten") titel = `Ablauf starten: ${name}`;
  else if (tun === "melden") {
    const s = m && Array.isArray(m.schritte) ? m.schritte.find((x) => x && Number(x.nr) === Number(v.nr)) : null;
    const fn = s ? ((Array.isArray(funktionen) ? funktionen : []).find((f) => f && f.id === s.funktion_id) || {}).name || lesbar(s.funktion_id) : "";
    titel = `Schritt ${Number(v.nr) || "?"} erledigt melden: ${name}${s && txt(s.titel) ? ` — ${txt(s.titel)}` : ""}${fn ? ` (${fn})` : ""}`;
  } else if (tun === "beenden") titel = `Ablauf beenden: ${name}`;
  else titel = name;
  const q = txt(v && v.quelle); const sorte = q.split(":")[0];
  const typ = faktTyp(v);
  const objekt = objektVon(v);
  const tuev = sorte === "ereignis" && typ === "fuhrpark:tuev_faellig" ? tuevText(objekt) : sorte === "ereignis" ? (fristText(typ, objekt) || (typ === T15_FAKT && t15Draht("S103", netzT15Schalter()) ? t15FristText(typ, objekt) : null)) : null;   // M10-A16b lot T15 : le permis lit son jour, clé AN seulement (hier : fristText seul)   // M10 (04.12) : ADAC et Miete lisent aussi leur jour (hier : TÜV seul)
  const gl = sorte === "glocke" ? GLOCKE_TEXT[typ] || null : null;
  let ereignis; let art;
  if (sorte === "kalender") { ereignis = KALENDER_TEXT[typ] || lesbar(typ); art = kalenderZeitraum(objekt) || "Zeitraum"; }
  else if (sorte === "ereignis") {
    ereignis = tuev ? tuev.ereignis : EREIGNIS_TEXT[typ] || lesbar(typ.split(":").pop());
    art = EREIGNIS_OBJEKT_FALL[typ] || EREIGNIS_OBJEKT[typ.split(":")[0]] || "Vorgang";
  } else if (sorte === "glocke") { ereignis = gl ? gl.ereignis : lesbar(typ); art = gl ? gl.objekt : "Meldung"; }
  else if (sorte === "schritt") { const [a, nr] = typ.split("#"); ereignis = `Schritt ${Number(nr) || "?"} von ${ablaufName(a, modelle)}`; art = "laufender Vorgang"; }
  else if (sorte === "ende") { ereignis = ablaufName(typ, modelle); art = "abgeschlossener Vorgang"; }
  else if (sorte === "regel") { ereignis = regelText(typ) || lesbar(typ); art = "Vorgang"; }   // M40-P8 netz-libelles-alt ② (hier : lesbar(typ))
  else if (sorte === "kette") { ereignis = ketteText(typ); art = "Vorgang"; }   // M40-P8 netz-libelles-alt ③ (hier : lesbar(typ))
  else { ereignis = lesbar(typ); art = "Vorgang"; }
  const woche = sorte === "glocke" ? wochenText(objekt) : "";
  const quelle = `${QUELLE_TEXT[sorte] || lesbar(sorte) || "Quelle"}${ereignis ? ` · ${ereignis}` : ""}`;
  const d = DRAHT.get(txt(v && v.draht_id)) || (netzDrahtQeAn() ? DRAHT_QE.get(txt(v && v.draht_id)) : undefined) || drahtT45(txt(v && v.draht_id)) || t15Draht(txt(v && v.draht_id), netzT15Schalter()) || t15bisDraht(txt(v && v.draht_id), netzT15bisSchalter()) || lnOffenbachDraht(txt(v && v.draht_id), netzLnOffenbachSchalter()) || nkVerwDraht(txt(v && v.draht_id), nkVerwSchalter((k) => schalterAn(k) === true)) || resPsaDraht(txt(v && v.draht_id), netzResPsaSchalter());   // M3-LN (08.12) : R39 + S109 seulement sous leur clé   // M40-P8 (06.12) lot T15-bis : S104–S108 seulement sous leur clé (hier : —)   // M10-A16b lot T15 : S103 seulement sous sa clé (hier : sans)   // M9 (02.12) : un lien QE seulement clé AN (hier : DRAHT seul) ; M10 (04.12) : S100–S102 seulement sous leur clé
  return Object.freeze({ titel, anlass: woche ? `${art}, ${woche}` : art, anlassRoh: txt(v && v.anlass), quelle, wenn: d ? wennText(d.wenn) : "", art: tun,
    vorlageFehlt: tun === "starten" && (!m || !!m.archiviert || !!m.archiviert_am) });
}

const refus = (code, text) => ({ refus: { code, text } });

/**
 * La GF accepte. → { angenommen: true, gestartet?: kette } | { refus } | { fehler }
 * Départ : le geste existant d'abord ; refusé ou en erreur, la proposition reste « offen » (rien n'est décidé).
 */
// M9 (02.12) netz-cockpit-1202 r3 (ancien défaut, M3) : idempotence côté client par la clé de la proposition — un départ
// réussi dont la décision n'a pas été écrite n'est JAMAIS relancé ; un nouveau clic ne fait que reporter la décision
// (« Gestartet – Entscheidung wird nachgetragen »). Mémoire de la page seule (hier : un nouveau clic relançait gesten.starten).
// r3c (M3) : la protection SURVIT à un rechargement — le navigateur garde (localStorage, chaque lecture et écriture sous
// try/catch) l'id de la proposition et l'id du dossier ouvert, rien d'autre (ni nom, ni texte), 14 jours au plus. Le dossier
// démarré ne porte PAS l'id de la proposition (gesten.starten n'écrit que l'anlass et la copie du modèle) : un rapprochement
// par les données déjà lues serait une devinette — limite acceptée (M3) : sans stockage du navigateur (privé, bloqué) ou sur
// un autre appareil, la protection reste celle de la page.
const NACHTRAGEN = new Map();   // id de la proposition → le départ déjà fait
export const NACHTRAGEN_SPEICHER = "josan.netz.nachtragen";
const NACHTRAGEN_TAGE = 14;
const speicher = () => { try { return globalThis.localStorage || (globalThis.window && globalThis.window.localStorage) || null; } catch { return null; } };
function nachtragenLesen() {
  try {
    const o = JSON.parse((speicher() && speicher().getItem(NACHTRAGEN_SPEICHER)) || "{}");
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch { return {}; }
}
function nachtragenSchreiben(o) {
  const grenze = Date.now() - NACHTRAGEN_TAGE * 86400000;
  const rein = {};
  for (const [k, v] of Object.entries(o || {})) if (v && typeof v === "object" && Number(v.am) >= grenze) rein[k] = { kette: txt(v.kette), am: Number(v.am) };
  try {
    const sp = speicher();
    if (!sp) return;
    if (Object.keys(rein).length) sp.setItem(NACHTRAGEN_SPEICHER, JSON.stringify(rein));
    else if (typeof sp.removeItem === "function") sp.removeItem(NACHTRAGEN_SPEICHER);
  } catch { /* sans stockage : la page seule */ }
}
function gespeichert(id) {
  const v = nachtragenLesen()[id];
  return v && typeof v === "object" && Number(v.am) >= Date.now() - NACHTRAGEN_TAGE * 86400000 ? v : null;
}
export const NACHTRAGEN_TEXT = "Gestartet – Entscheidung wird nachgetragen";
export const NACHTRAGEN_KNOPF = "Nachtragen";   // r3c (P1) : court — « Entscheidung nachtragen » débordait du bouton à 320 px
/** Le départ de cette proposition a-t-il réussi sans que la décision soit écrite ? (cette page, ou le navigateur) */
export function gestartetOhneEntscheidung(id) { const k = txt(id); return !!k && (NACHTRAGEN.has(k) || !!gespeichert(k)); }
/** Bancs : vider la mémoire (page et navigateur ; `nurSeite` : la page seule, comme un rechargement). */
export function _bancNachtragenLeeren({ nurSeite = false } = {}) { NACHTRAGEN.clear(); if (!nurSeite) nachtragenSchreiben({}); }

export async function annehmen({ vorschlag, modelle = [], funktionen = [], ich = {}, gesten, repo = netzRepository } = {}) {
  const v = vorschlag || {};
  if (!txt(v.id)) return refus("unbekannt", "Vorschlag unbekannt.");
  let gestartet = null;
  if (v.tun === "starten" && gestartetOhneEntscheidung(v.id)) {   // r3 : déjà démarré — seulement la décision (r3c : aussi après un rechargement)
    const g = gespeichert(txt(v.id));
    gestartet = NACHTRAGEN.get(txt(v.id)) || { id: g ? g.kette : "" };
  } else if (v.tun === "starten") {
    const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === txt(v.ablauf_id)) || null;
    if (!m || m.archiviert || m.archiviert_am) return refus("vorlage_fehlt", "Die Vorlage dieses Ablaufs fehlt oder ist archiviert — der Vorschlag bleibt offen.");
    if (!gesten || typeof gesten.starten !== "function") return { fehler: "Ablauf nicht gestartet." };
    const r = await gesten.starten({ modell: m, funktionen, anlass: startAnlass(v), ich });
    if (!r || r.refus || istFehler(r)) return r || { fehler: "Ablauf nicht gestartet." };
    gestartet = r.kette || r;
  }
  let e;
  try { e = await repo.entscheiden({ id: v.id, stand: "angenommen" }); } catch { e = { fehler: "Entscheidung nicht gespeichert — bitte erneut versuchen.", code: null }; }
  if (istFehler(e)) {
    if (gestartet) {   // r3 ; r3c : aussi dans le navigateur
      NACHTRAGEN.set(txt(v.id), gestartet);
      nachtragenSchreiben({ ...nachtragenLesen(), [txt(v.id)]: { kette: txt(gestartet && gestartet.id), am: Date.now() } });
    }
    return gestartet ? { ...e, gestartet, nachtragen: true } : e;
  }
  NACHTRAGEN.delete(txt(v.id));
  if (gespeichert(txt(v.id))) { const o = nachtragenLesen(); delete o[txt(v.id)]; nachtragenSchreiben(o); }
  return { angenommen: true, ...(gestartet ? { gestartet } : {}) };
}

/** La GF écarte. → { verworfen: true } | { fehler } */
export async function verwerfen({ vorschlag, repo = netzRepository } = {}) {
  const v = vorschlag || {};
  if (!txt(v.id)) return refus("unbekannt", "Vorschlag unbekannt.");
  const e = await repo.entscheiden({ id: v.id, stand: "verworfen" });
  return istFehler(e) ? e : { verworfen: true };
}

/** Péremption, temps 1 (M3 tnpa, 29.11) : AUCUN verworfen automatique — l'écran range seulement à part les propositions
 *  ouvertes depuis NETZ_ALT_TAGE jours CALENDAIRES DE BERLIN ou plus (M9, 29.11 : jour de Berlin de erstellt_am <=
 *  berlinTagPlus(heute, −14) ; les tranches de 14 × 24 h se trompaient de jour entre minuit et 01:00/02:00 et d'une heure
 *  aux nuits de bascule). Une date illisible reste dans « frisch » (rien ne disparaît) ; une horloge illisible ne
 *  vieillit rien. « alt » est trié par date, la plus ancienne d'abord (puis par id) ;
 *  « frisch » garde l'ordre reçu du serveur. → { frisch: object[], alt: object[] } */
export const NETZ_ALT_TAGE = 14;
/** Le jour de Berlin (« AAAA-MM-JJ ») d'un horodatage du serveur, "" s'il est illisible — aussi le jour écrit après
 *  « seit ». `berlinTag` reçoit une Date : un nombre lui donnerait "". */
export function erstelltTag(iso) {
  const t = Date.parse(txt(iso));
  return Number.isFinite(t) ? berlinTag(new Date(t)) : "";
}
export function nachAlter(liste, jetzt = Date.now()) {
  const grenze = berlinTagPlus(berlinTag(new Date(Number(jetzt))), -NETZ_ALT_TAGE);   // "" : horloge illisible
  const frisch = []; const alt = [];
  for (const v of Array.isArray(liste) ? liste : []) {
    const tag = erstelltTag(v && v.erstellt_am);
    (grenze && tag && tag <= grenze ? alt : frisch).push(v);
  }
  const zeit = (v) => Date.parse(txt(v.erstellt_am));
  alt.sort((a, b) => zeit(a) - zeit(b) || (txt(a.id) < txt(b.id) ? -1 : txt(a.id) > txt(b.id) ? 1 : 0));
  return { frisch, alt };
}
/** L'instant (ms) où la prochaine proposition « frisch » passe dans « alt » : minuit de Berlin du jour erstellt
 *  + NETZ_ALT_TAGE (jamais « + 14 × 24 h »). `null` : rien ne vieillira (aucune date lisible). */
export function naechsterAltWechsel(liste, jetzt = Date.now()) {
  let naechst = null;
  for (const v of nachAlter(liste, jetzt).frisch) {
    const [j, m, t] = berlinTagPlus(erstelltTag(v && v.erstellt_am), NETZ_ALT_TAGE).split("-").map(Number);
    const d = j ? berlinInstant(j, m, t) : null;
    if (d && (naechst === null || d.getTime() < naechst)) naechst = d.getTime();
  }
  return naechst;
}

// ------------------------------------------------------------
//  VERBINDUNGEN (M9, 30.11) — les décisions de la GF sur les liens proposés (20261128900200 ; Netz 1b), DANS cette page.
//  Le même client que les propositions (`aufruf` : client de la maison, banc, démo). Lecture : Leitung et Büro ; décision :
//  la Leitung seule — LE SERVEUR est la garde (42501), l'écran ne fait que cacher. Niveau 0 ou 1, jamais plus : la RPC le
//  refuse (22023) et `verbindungenRepository.entscheiden` refuse avant même d'appeler. La vue pure : ../netzVerbindungen.js.
// ------------------------------------------------------------
const VERBINDUNGEN_GELESEN_NICHT = "Verbindungen konnten nicht geladen werden.";
const VERBINDUNG_NICHT = "Entscheidung nicht gespeichert — bitte erneut versuchen.";
export const verbindungenRepository = Object.freeze({
  /** Les décisions enregistrées. → [{ draht_id, entscheidung, stufe, version, geaendert_am }] | { fehler, code } */
  lesen() { return aufruf(VERBINDUNGEN_GELESEN_NICHT, (s) => s.rpc("tagesbericht_draehte_lesen", {})); },
  /** La décision de la GF. `args` : ceux de verbindungArgs (../netzVerbindungen.js). → la ligne | { fehler, code } */
  entscheiden(args = {}) {
    const a = args || {};
    if (!/^[A-Z][0-9]{2,3}$/.test(txt(a.p_draht_id)) || !["ja", "nein", "offen"].includes(a.p_entscheidung)
      || ![0, 1].includes(a.p_stufe) || !(a.p_version === null || (Number.isInteger(a.p_version) && a.p_version >= 1))) {
      return Promise.resolve({ fehler: "Angabe ungültig — bitte neu laden.", code: "22023" });   // jamais au-dessus de 1
    }
    return aufruf(VERBINDUNG_NICHT, (s) => s.rpc("tagesbericht_draht_entscheiden",
      { p_draht_id: a.p_draht_id, p_entscheidung: a.p_entscheidung, p_stufe: a.p_stufe, p_version: a.p_version }));
  },
});
/** La source d'un lien (« glocke:ma_absage », « kalender:monatlich », « ereignis:rechnung:storno »…) en mots, avec les
 *  mêmes tables que les propositions. « ende: » et « schritt: » : la vue y met le nom de l'Ablauf. → texte */
export function drahtQuelleText(von) {
  const q = txt(von); const i = q.indexOf(":");
  const sorte = i < 0 ? q : q.slice(0, i); const typ = i < 0 ? "" : q.slice(i + 1);
  if (sorte === "kalender") return `${QUELLE_TEXT.kalender} · ${KALENDER_TEXT[typ] || typ}`;
  // M40-P8 (06.12) netz-libelles-alt ① : une Meldung dit le texte de GLOCKE_TEXT, celui que la proposition montre déjà (hier : le type brut)
  if (sorte === "glocke" && GLOCKE_TEXT[typ]) return `${QUELLE_TEXT.glocke} · ${GLOCKE_TEXT[typ].ereignis}`;
  if (sorte === "regel" && regelText(typ)) return `${QUELLE_TEXT.regel} · ${regelText(typ)}`;   // M40-P8 netz-libelles-alt ② (hier : le code brut)
  if (sorte === "kette" && typ) return `${QUELLE_TEXT.kette} · ${ketteText(typ)}`;   // M40-P8 netz-libelles-alt ③ (hier : le code brut)
  return `${QUELLE_TEXT[sorte] || sorte} · ${EREIGNIS_TEXT[typ] || typ.replace(/_/g, " ")}`;
}

// ------------------------------------------------------------
//  STEUERUNG (M9, 01.12 ; concept §8 ; serveur 20261201003000 / 20261201003100) — la centrale de réglages, DANS cette page,
//  Leitung seule, clé client zwilling:steuerung_1201. Le même client (`aufruf`). Le serveur est la garde (42501 / 55000).
// ------------------------------------------------------------
const STEUERUNG_NICHT = "Die Steuerung konnte nicht geladen werden.";
const STEUERUNG_GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
export const steuerungRepository = Object.freeze({
  /** Le verlauf des `tage` derniers jours (ids, dates, nombres), pour le jumeau. */
  verlauf(tage = 28) {
    const r0 = aufruf(STEUERUNG_NICHT, (s) => vorabRpc("netz_zwilling_verlauf", REGEL.LEITUNG, () => s.rpc("netz_zwilling_verlauf", { p_tage: tage })));
    const r = zwillingSchrittEndeAn() ? r0.then((v) => mitSchrittEnde(v, () => aufruf(STEUERUNG_NICHT, (s) => s.rpc("netz_schritt_ende_lesen", {})))) : r0;   // M10 (04.12) lot T1 : clé zwilling:schritt_ende_1204 AN — les conditions de fin jointes au verlauf ; AUS : la même promesse (hier : const r = aufruf(…))
    const r1 = gleichlaufSignalWegAn() ? r.then(mitGleichlaufSignalWeg) : r;
    return jumeauAn() ? r1.then((v) => jumeauVerlauf(v)) : r1;   // ADAPT-JUMEAU-2 lot 5 : clé concept:jumeau_ablaeufe_1216 AN — la borne nr des Abläufe du catalogue (verlauf.nr_max) ; AUS : la même promesse   // M10 (04.12) lot G3 : clé zwilling:gleichlauf_signal_weg_1204 AN — le verlauf marqué pour le jumeau ; AUS : la même promesse qu'hier (hier : return aufruf(…))
  },
  /** L'historique des versions. → { version, liste } */
  versionen() { return aufruf(STEUERUNG_NICHT, (s) => s.rpc("netz_steuerung_versionen", {})); },
  /** Annonce une simulation faite (le résumé chiffré). → { simulation_id, gueltig_bis } */
  simulationMelden({ werte, stufen, version, ergebnis } = {}) {
    return aufruf(STEUERUNG_GESPEICHERT_NICHT, (s) => s.rpc("netz_steuerung_simulation_melden",
      { p_werte: werte || {}, p_stufen: stufen || [], p_version: version ?? null, p_ergebnis: ergebnis || {} }));
  },
  /** Übernehmen : seulement avec la simulation annoncée du même brouillon (le serveur revérifie : 55000). */
  anwenden({ werte, stufen, grund, version, simulation } = {}) {
    if (!simulation) return Promise.resolve({ fehler: "Ohne aktuelle Simulation keine Übernahme", code: "55000" });
    return aufruf(STEUERUNG_GESPEICHERT_NICHT, (s) => s.rpc("netz_steuerung_anwenden",
      { p_werte: werte || {}, p_stufen: stufen || [], p_grund: grund || null, p_version: version ?? null, p_simulation: simulation }));
  },
  /** Zurücksetzen auf eine frühere Version (als NEUE Version ; Grund Pflicht). */
  zurueck({ version, grund, simulation } = {}) {
    return aufruf(STEUERUNG_GESPEICHERT_NICHT, (s) => s.rpc("netz_steuerung_zurueck", simulation   // M9 (01.12) netz-steuerung-4 (3) : un retour qui remonte, avec sa simulation (hier : version, grund seuls)
      ? { p_version: version ?? null, p_grund: grund || null, p_simulation: simulation } : { p_version: version ?? null, p_grund: grund || null }));
  },
  /** M9 (02.12) netz-cockpit-1202 r2 : « Automatik fortsetzen » — l'instantané exact de la décision de la propriétaire, une version
   *  neuve (20261202000800, clé netz:echt_fortsetzen_1202 ; aucun paramètre). → { schon_aktiv, version, entscheidung } (hier : sans) */
  fortsetzen() { return aufruf(STEUERUNG_GESPEICHERT_NICHT, (s) => s.rpc("netz_echt_fortsetzen", {})); },
});

// ------------------------------------------------------------
//  M9 (02.12) netz-schutz-erweitert · « AUTOMATISCH OHNE SCHUTZ » (hier : aucun) — la clé CLIENT `netz:schutz_liste_1202`
//  (absente = AUS), lue par `schalterAn`. AN : un bloc replié sous la « Steuerung des Netzes » liste, à l'ouverture
//  seulement, les éléments qui tournent à Stufe 2/3 SANS garde-fou (serveur netz_schutz_liste, 20261202000480 ; même garde
//  que la Steuerung : 42501 / 55000). AUS : l'écran d'hier, octet pour octet, aucun appel. Fiche : docs/schalter/netz-schutz-erweitert-1202.md.
// ------------------------------------------------------------
export const SCHUTZ_LISTE_SCHALTER = "netz:schutz_liste_1202";
/** Vrai seulement si la carte dit « an » pour `netz:schutz_liste_1202` ; toute erreur = AUS. */
export function netzSchutzListeAn() {
  try { return schalterAn(SCHUTZ_LISTE_SCHALTER) === true; } catch { return false; }
}
const SCHUTZ_LISTE_NICHT = "Die Liste ohne Schutz konnte nicht geladen werden.";
export const schutzListeRepository = Object.freeze({
  /** Les éléments sans garde-fou à Stufe ≥ 2 (ids, niveaux ; aucun uuid). → { stufen_an, anzahl, liste } */
  lesen() { return aufruf(SCHUTZ_LISTE_NICHT, (s) => s.rpc("netz_schutz_liste", {})); },
});
//  M9 (02.12) netz-schutz-erweitert · « EINSTUFUNG » (même clé client) : la lecture des éléments non classés et l'écriture
//  versionnée d'UNE catégorie (serveur netz_schutz_einstufung / netz_schutz_einstufen, 20261202000480). « frei » exige
//  bestaetigt = true (la confirmation écrite de l'écran). (hier : —)
const EINSTUFUNG_NICHT = "Die Einstufung konnte nicht geladen werden.";
const EINSTUFEN_NICHT = "Die Einstufung konnte nicht gespeichert werden.";
export const einstufungRepository = Object.freeze({
  /** → { an, anzahl_offen, offen: [{ art, element, version, schutz_jetzt }], klassen } */
  lesen() { return aufruf(EINSTUFUNG_NICHT, (s) => s.rpc("netz_schutz_einstufung", {})); },
  /** → { art, element, kategorie, version, schutz_jetzt } */
  einstufen({ art, element, kategorie, version, bestaetigt = false, grund = null } = {}) {
    return aufruf(EINSTUFEN_NICHT, (s) => s.rpc("netz_schutz_einstufen", { p_art: art || null, p_element: element || null, p_kategorie: kategorie || null,
      p_version: Number.isInteger(version) ? version : null, p_bestaetigt: bestaetigt === true, p_grund: grund || null }));
  },
});

/** M9 (02.12) netz-vorschlaege-folgen : ce que le réseau a fait LUI-MÊME aujourd'hui (des nombres) — clé
 *  netz:vorschlaege_folgen_1202 (sinon 55000), Leitung seule. → { motor_heute, vorschlaege_heute, laeuft } | { fehler } */
const AUTOMATIK_NICHT = "Was das Netz heute selbst erledigt hat, konnte nicht geladen werden.";
export const automatikRepository = Object.freeze({
  heute() { return aufruf(AUTOMATIK_NICHT, (s) => vorabRpc("netz_automatik_heute", REGEL.AUTOMATIK_HEUTE, () => s.rpc("netz_automatik_heute", {}))); },
});

/** M9 (03.12) zwilling-messung : les mesures des 30 derniers jours (des nombres) — clé zwilling:messung_1203 (sinon 55000),
 *  Leitung seule. → { tage, von, bis, gesamt, schritte, funktionen, engpaesse, auto_geschlossen, auto_gruende } | { fehler } */
const MESSUNG_NICHT = "Die Messung konnte nicht geladen werden.";
export const messungRepository = Object.freeze({
  lesen(tage = 30) { return aufruf(MESSUNG_NICHT, (s) => s.rpc("netz_messung", { p_tage: tage })); },
});

// ------------------------------------------------------------
//  M9 (01.12) netz-leitung-entscheid : ENTSCHEIDUNGEN DES MOTORS (serveur 20261201004200, clé netz:leitung_entscheid_1201 ;
//  écran components/NetzLeitung.jsx, clé client netz:leitung_bildschirm_1201) (hier : sans). Deux portes SEULEMENT : la
//  lecture pseudonymisée et la décision d'UN geste par son jeton. Aucun réglage, aucun passage en réel d'ici.
// ------------------------------------------------------------
const LEITUNG_NICHT = "Die Entscheidungen des Motors konnten nicht geladen werden.";
export const LEITUNG_WAHL = Object.freeze(["ja", "nein", "nicht_mehr_verfolgen"]);
export const leitungRepository = Object.freeze({
  /** Propositions ouvertes, étapes à fermeture refusée, compteurs, dernières décisions (aucun uuid). */
  lesen() { return aufruf(LEITUNG_NICHT, (s) => s.rpc("netz_leitung_lesen", {})); },
  /** UNE décision de la Leitung, sur UN geste désigné par son jeton. → { ref, zustand, vorgang?, grund? } */
  entscheiden({ ref, wahl } = {}) {
    if (!LEITUNG_WAHL.includes(wahl) || !/^pt_[0-9a-f]{12}$/.test(txt(ref))) return Promise.resolve({ fehler: "Entscheidung ungültig", code: "22023" });
    return aufruf(STEUERUNG_GESPEICHERT_NICHT, (s) => s.rpc("netz_leitung_entscheiden", { p_ref: ref, p_wahl: wahl }));
  },
});

// ------------------------------------------------------------
//  M9 (02.12) · LIENS QE (hier : aucun) — la clé CLIENT `netz:draht_qe_1202` (absente = AUS), lue par `schalterAn`.
//  AUS : catalogue, écran « Verbindungen » et textes des propositions d'hier, octet pour octet. Fiche : docs/schalter/netz-draht-qe-1202.md.
// ------------------------------------------------------------
const DRAHT_QE = new Map(DRAHT_QE_1202.map((d) => [d.id, d]));
/** Vrai seulement si la carte dit « an » pour `netz:draht_qe_1202` ; toute erreur = AUS. */
export function netzDrahtQeAn() {
  try { return schalterAn(DRAHT_QE_SCHALTER) === true; } catch { return false; }
}

// M10 (04.12) lot T2 — la clé `netz:kette_start_d2_1204` (absente = AUS), la même que celle du serveur (20261204200210) :
// AN, « Was wäre » propose aussi le départ d'une Kette aufnahme / erneuerung_nachweis (S12, S17). AUS : la liste d'hier.
/** Vrai seulement si la carte dit « an » pour `netz:kette_start_d2_1204` ; toute erreur = AUS. */
export function netzKetteStartAn() {
  try { return schalterAn(T2_SCHALTER.ketteStart) === true; } catch { return false; }
}

// ------------------------------------------------------------
//  M10 lots T4b + T5 (04.12) · LES LIENS S100–S102 (hier : aucun), chacun sous SA clé serveur, lue ici par `schalterAn`
//  (la même carte read_from que le serveur). AUS : catalogue, écran « Verbindungen » et textes d'hier, octet pour octet.
// ------------------------------------------------------------
const DRAHT_T45 = new Map(DRAHT_T45_1204.map((d) => [d.id, d]));
/** { <clé>: true|false } pour les trois clés des liens S100–S102 ; toute erreur = AUS. */
export function netzT45Schalter() {
  return Object.fromEntries(Object.values(DRAHT_T45_SCHALTER).map((k) => { try { return [k, schalterAn(k) === true]; } catch { return [k, false]; } }));
}
/** M10-A16b (04.12) intégration 6, lot T15 : { "fuhrpark:fuehrerschein_d2_1204": true|false } lu par `schalterAn` (la même carte
 *  read_from que le serveur) ; toute erreur = AUS (hier : —). */
export function netzT15Schalter() {
  return t15Schalter((k) => schalterAn(k) === true);
}
/** M40-P8 (06.12) lot T15-bis : true|false pour netz:signale_server_plan_1204, lu par `schalterAn` (la même carte read_from
 *  que le serveur) ; toute erreur = AUS (hier : —). */
export function netzT15bisSchalter() {
  return t15bisSchalter((k) => schalterAn(k) === true);
}
/** M3-LN (08.12) : true|false pour ln:offenbach_signal_1208, lu par `schalterAn` ; toute erreur = AUS (hier : —). */
export function netzLnOffenbachSchalter() {
  return lnOffenbachSchalter((k) => schalterAn(k) === true);
} /** AUTO-RES (14.12) : true|false pour zwilling:autopilot_1214 + autopilot:res_1214 (S112), lu par `schalterAn` ; toute erreur = AUS (hier : —). */ export function netzResPsaSchalter() { return resPsaSchalter((k) => schalterAn(k) === true); }
function drahtT45(id) {
  if (!DRAHT_T45.has(id)) return undefined;
  return netzT45Schalter()[DRAHT_T45_SCHALTER[id]] === true ? DRAHT_T45.get(id) : undefined;
}
/** ADAC (fuhrpark:adac_faellig) et Miete (material:miete_ende), objet « <id>.<AAAAMMJJ> » : le jour tiré de l'objet, comme
 *  tuevText (l'id d'app SEULEMENT, jamais une plaque, un nom ou un montant). Autre fait ou autre forme : null. */
export function fristText(typ, objekt) {
  const art = typ === "fuhrpark:adac_faellig" ? ["Fahrzeug", "ADAC-Schutz endet am"] : typ === "material:miete_ende" ? ["Mietmaterial", "Rückgabe an den Vermieter geplant am"] : null;
  if (!art) return null;
  const m = /^([A-Za-z0-9_.-]{1,71})\.(\d{4})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.exec(txt(objekt));
  return m ? Object.freeze({ anlass: `${art[0]} ${m[1]}`, ereignis: `${art[1]} ${m[4]}.${m[3]}.${m[2]}` }) : null;
}
