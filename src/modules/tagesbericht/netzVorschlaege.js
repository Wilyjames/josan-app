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
import { DRAHT_VORSCHLAEGE } from "../../lib/zwilling/drahtVorschlaege.js";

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

export const netzRepository = Object.freeze({
  /** Les propositions ouvertes (Leitung et Büro). → [Vorschlag] | { fehler, code } */
  lesen() { return aufruf(NETZ_GELESEN_NICHT, (s) => s.rpc("tagesbericht_netz_vorschlaege_lesen", {})); },
  /** La décision de la GF (Leitung seule ; « angenommen » ne démarre rien par lui-même). → { id, stand } */
  entscheiden({ id, stand } = {}) {
    return aufruf(ENTSCHIEDEN_NICHT, (s) => s.rpc("tagesbericht_netz_vorschlag_entscheiden", { p_id: id || null, p_stand: stand || null }));
  },
  /** « Netz-Stand » (20261129900700, Leitung seule) : dernier passage, motif, compteurs (nombres). → Stand | { fehler, code } */
  stand() { return aufruf(STAND_NICHT, (s) => s.rpc("tagesbericht_netz_stand", {})); },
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
  fuhrpark: { wartung_faellig: "Wartung fällig", versicherung_faellig: "Versicherung läuft ab", bussgeld: "Bußgeld", tuev_faellig: "HU/TÜV fällig", rueckgabe_mangel: "Rückgabe mit Mangel" },
  rechnung: { ausgang_ueberfaellig: "Rechnung überfällig", storno: "Rechnung storniert", bezahlt: "Rechnung bezahlt" },
  verwaltung: { austritt: "Austritt" },
  projektierung: { geprueft: "Plan geprüft" },
  plan: { baustelle_abgeschlossen: "Baustelle abgeschlossen" },
}).flatMap(([gruppe, faelle]) => Object.entries(faelle).map(([fall, text]) => [`${gruppe}:${fall}`, text]))));
/** La condition écrite pour la GF, sans les notes internes du lien (« (D2, M3 28.11 ; Schalter …) »). */
export function wennText(roh) {
  return txt(roh).replace(/\s*\((?=[^)]*(?:\bM3\b|Schalter|\bD\d\b))[^)]*\)/g, "").trim();
}

/** Le type du fait (« arbeitsunfall », « rechnung:storno », « neue_baustelle#2 »…) : la source sans sa sorte. */
function faktTyp(v) { const q = txt(v && v.quelle); const i = q.indexOf(":"); return i < 0 ? "" : q.slice(i + 1); }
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

/** Ce que l'écran dit d'une proposition : { titel, anlass, quelle, wenn, art } — des textes, jamais un lien. */
export function vorschlagText(v, { modelle = [], funktionen = [] } = {}) {
  const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === txt(v && v.ablauf_id)) || null;
  const name = (m && txt(m.name)) || txt(v && v.ablauf_id);
  const tun = txt(v && v.tun);
  let titel;
  if (tun === "starten") titel = `Ablauf starten: ${name}`;
  else if (tun === "melden") {
    const s = m && Array.isArray(m.schritte) ? m.schritte.find((x) => x && Number(x.nr) === Number(v.nr)) : null;
    const fn = s ? ((Array.isArray(funktionen) ? funktionen : []).find((f) => f && f.id === s.funktion_id) || {}).name || s.funktion_id : "";
    titel = `Schritt ${Number(v.nr) || "?"} erledigt melden: ${name}${s && txt(s.titel) ? ` — ${txt(s.titel)}` : ""}${fn ? ` (${fn})` : ""}`;
  } else if (tun === "beenden") titel = `Ablauf beenden: ${name}`;
  else titel = name;
  const q = txt(v && v.quelle); const sorte = q.split(":")[0];
  const typ = faktTyp(v);
  const tuev = sorte === "ereignis" && typ === "fuhrpark:tuev_faellig" ? tuevText(objektVon(v)) : null;
  const quelle = sorte === "kalender" ? `${QUELLE_TEXT.kalender} · ${KALENDER_TEXT[typ] || typ}`
    : `${QUELLE_TEXT[sorte] || sorte} · ${tuev ? tuev.ereignis : EREIGNIS_TEXT[typ] || typ.replace(/_/g, " ")}`;
  const d = DRAHT.get(txt(v && v.draht_id));
  return Object.freeze({ titel, anlass: tuev ? tuev.anlass : objektVon(v), quelle, wenn: d ? wennText(d.wenn) : "", art: tun,
    vorlageFehlt: tun === "starten" && (!m || !!m.archiviert || !!m.archiviert_am) });
}

const refus = (code, text) => ({ refus: { code, text } });

/**
 * La GF accepte. → { angenommen: true, gestartet?: kette } | { refus } | { fehler }
 * Départ : le geste existant d'abord ; refusé ou en erreur, la proposition reste « offen » (rien n'est décidé).
 */
export async function annehmen({ vorschlag, modelle = [], funktionen = [], ich = {}, gesten, repo = netzRepository } = {}) {
  const v = vorschlag || {};
  if (!txt(v.id)) return refus("unbekannt", "Vorschlag unbekannt.");
  let gestartet = null;
  if (v.tun === "starten") {
    const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === txt(v.ablauf_id)) || null;
    if (!m || m.archiviert || m.archiviert_am) return refus("vorlage_fehlt", "Die Vorlage dieses Ablaufs fehlt oder ist archiviert — der Vorschlag bleibt offen.");
    if (!gesten || typeof gesten.starten !== "function") return { fehler: "Ablauf nicht gestartet." };
    const r = await gesten.starten({ modell: m, funktionen, anlass: startAnlass(v), ich });
    if (!r || r.refus || istFehler(r)) return r || { fehler: "Ablauf nicht gestartet." };
    gestartet = r.kette || r;
  }
  const e = await repo.entscheiden({ id: v.id, stand: "angenommen" });
  if (istFehler(e)) return gestartet ? { ...e, gestartet } : e;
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
  return `${QUELLE_TEXT[sorte] || sorte} · ${EREIGNIS_TEXT[typ] || typ.replace(/_/g, " ")}`;
}
