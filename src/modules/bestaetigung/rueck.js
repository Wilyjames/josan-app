// ============================================================
//  « Wer hat nicht bestätigt » + Rückmeldung WhatsApp — logique pure
//  (PLAN-V2 §2.8/§5/§7 P2, cahier §3 + §19). Testable sans React.
//
//  Deux domaines :
//   1. Zeilen du board Einsatzplaner : par MA, les Schichten encore
//      sans réponse (offen/pendeln) ou à re-confirmer (geändert),
//      ancienneté de la demande (state:wa = envoi du plan), deadline
//      (24 h config), stufe de relance escaladante (1→2→3 Teamleiter).
//   2. Retour WhatsApp erfasst par l'Einsatzplaner → file de validation
//      Einsatzleiter. Règle (Wortlaut 18.07) : LAST-WRITE-WINS par
//      horodatage — « si l'Einsatzplaner dit qu'il a bestätigt via
//      WhatsApp ça écrase toute décision antérieure ; s'il dit ensuite
//      via l'app ça écrase ; et le Mitarbeiter peut TOUJOURS revenir
//      dessus ». L'horodatage effectif d'un retour WhatsApp = empfangen_am
//      (l'instant où le MA l'a réellement dite). On n'écrase que si ce
//      retour est ≥ récent que la décision déjà enregistrée (une décision
//      app strictement plus récente reste gagnante). AUCUN blocage, aucun
//      planungs_fall décisionnel.
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js"; import { betriebswertFolgen } from "../../lib/betriebswerte1225.js"; import { berlinTag, dayDate, isoDay } from "../../lib/dates.js"; import { gleicherName, namensSchluessel } from "../../lib/format.js";
import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";
import { sKey, wKey, fingerprint, schichtEnde } from "./logic.js";
import { BESTAETIGUNG_QUELLEN } from "./versionierung.js"; import { gruppenSchluessel, gehoertPerson } from "./rueckMaId.js";   // n°149 : la ligne est l'homme (A22, AUS)

/** Deadline Bestätigung (PLAN-V2 : 24 h, app_config côté serveur). */
export let BESTAETIGUNG_FRIST_H = 24; betriebswertFolgen("deadline_bestaetigung_h", (h) => { BESTAETIGUNG_FRIST_H = h; });   // REGLER-100 : réglable (app_config) ; qui l'importe suit la valeur

// ------------------------------------------------------------
//  1) Board « Wer hat nicht bestätigt »
// ------------------------------------------------------------
/** Stufe d'escalade (PLAN-V2 §5) : 1 = demande initiale, 2 = relancé
 *  (Einsatzplaner), 3 = escalade Teamleiter (≥ 2 relances). */
export const stufeFuer = (erinnert) => Math.min(3, 1 + (erinnert || []).length);

/** Zeilen du board : un MA par ligne, seulement s'il reste des Schichten
 *  en attente (offen / pendeln / geändert). Trié : überfällig d'abord,
 *  puis nombre d'attentes décroissant, puis nom. */
export function unbestaetigteZeilen(week, statusMap, { waState = {}, erinnerungen = {}, jetzt = new Date(), nichtAntreten = null } = {}) {   // 24.12 : wer abwesend oder ausgetreten ist, schuldet keine Antwort (trittAn1224.js)
  if (!week || !statusMap) return [];
  const proName = new Map();
  for (const e of weekEinsaetze(week)) {
    // `unbestaetigt` : la porte de confirmation met une Schicht non confirmee
    // a zaehlt:false. Filtrer sur zaehlt SEUL videait donc ce board exactement
    // quand il devait etre plein — le mecanisme rendait invisible la population
    // pour laquelle il existe.
    if ((!e.wirk.zaehlt && !e.unbestaetigt) || istKeinName(e.name)) continue; // W3 : « Kein Bestellung » est une remarque, pas un salarié à relancer
    const eintrag = statusMap.get(e.id) || { st: "offen" };
    const st = eintrag.st;
    if (nichtAntreten && st !== "abgelehnt" && nichtAntreten(e)) continue;
    // « Le board des non confirmés indexe par nom BRUT : un homme fait deux
    // lignes et prend deux crans de relance » (02.09.2026, agents). n°321 :
    // tout le reste du module COMPARE les noms (`gleicherName`) ou les indexe
    // par `namensSchluessel` (`wKey`) ; ce Map-ci s'en servait comme CLÉ, et
    // un Map ne pardonne pas une casse. Depuis le n°345 / Wortlaut 169
    // (décision du 26.08) « Hans Müller » et « hans müller » sont le MÊME
    // homme, PARTOUT : deux cellules faisaient deux lignes — deux salariés
    // silencieux pour la Disposition, comptés deux fois au badge du header —
    // et la relance groupée retombait deux fois sur la MÊME clé de semaine,
    // faisant sauter l'escalade de 1 à 3 (Teamleiter) d'un seul clic. On
    // indexe par la clé du n°345 ; le nom AFFICHÉ reste celui de la première
    // cellule vue — on normalise ce qui sert à retrouver, jamais ce qui se
    // montre.
    const nk = gruppenSchluessel(e);   // n°149 : AUS = namensSchluessel(e.name), mot pour mot
    if (!proName.has(nk))
      proName.set(nk, { name: e.name, ...(nk.startsWith("id:") ? { maId: e.maId } : {}), offen: [], pendeln: [], geaendert: [], abgelehnt: [],
        abgelehntEntschieden: [], gesamt: 0 });
    const z = proName.get(nk);
    z.gesamt++;
    // 12.10.2026 — Proprietaire : « la proposition traitée par l'Einsatzleiter ne
    // doit pas paraître comme si elle était non traitée ». Un refus que
    // l'Einsatzleitung a ELLE-MÊME inscrit (`stellvertretend`, posé par
    // `wendeRueckAn` et par `antwort` en procuration) est une décision prise :
    // il quitte la liste à traiter et se lit dans « Entschieden ». Le refus
    // donné par le Mitarbeiter dans l'app reste ici (S-002) : personne ne
    // l'a encore traité.
    if (st === "abgelehnt" && eintrag.stellvertretend) { z.abgelehntEntschieden.push(e); continue; }
    if (z[st]) z[st].push(e);
  }
  const zeilen = [];
  for (const z of proName.values()) {
    const wartend = z.offen.length + z.pendeln.length + z.geaendert.length;
    // Test final 09.08 · S-002. « rot définitif » n'existe pas : un REFUS est
    // le cas le plus urgent du board, pas un dossier clos. `relanceStufe` le
    // place d'emblée au niveau `ersatz` — quelqu'un doit être remplacé. En le
    // sortant de la liste, ce filtre rendait inatteignables la puce
    // « n abgelehnt » ET la proposition de remplaçants : du code écrit,
    // testé, et sans aucun chemin pour l'atteindre. Pire, le vide qu'il
    // laissait affichait « Alle eingeplanten Mitarbeiter haben ihre Woche
    // bestätigt » — faux, et l'Einsatzleitung agit là-dessus.
    if (!wartend && !z.abgelehnt.length) continue; // tout répondu ET rien refusé
    const k = wKey(week.tag, z.name);
    const gesendetAm = waState[k] || null;           // envoi du plan (state:wa, v1)
    const erinnert = erinnerungen[k] || [];
    const gesendetMs = gesendetAm ? new Date(gesendetAm).getTime() : NaN;   // audit 11.11 (M3) : un tampon illisible ne lève plus (toISOString d'une date invalide blanchissait la Dispo)
    const deadline = Number.isFinite(gesendetMs) ? new Date(gesendetMs + BESTAETIGUNG_FRIST_H * 3600000).toISOString()
      : null;
    zeilen.push({
      ...z, wartend, gesendetAm, deadline,
      ueberfaellig: !!(deadline && jetzt.toISOString() > deadline),
      erinnerungen: erinnert, stufe: stufeFuer(erinnert),
    });
  }
  return zeilen.sort((a, b) =>
    (b.ueberfaellig - a.ueberfaellig) || (b.wartend - a.wartend) || a.name.localeCompare(b.name));
}

/**
 * 24.12.2026 — Welche offenen Planungs-Fälle verlangen noch etwas ? Die Liste zeigt weiter alle ; gezählt wird nicht mehr :
 *  · ein Fall, dessen Tag vorbei ist (« Ersatz prüfen » hat keinen Sinn mehr) ;
 *  · ein Fall, dessen Person nicht mehr auf dem Platz steht (ersetzt, oder die Schicht ist storniert) ;
 *  · ein Fall, dessen abgelehnte Schicht schon in der Zeile der Person steht (sonst zählt dieselbe Schicht zweimal).
 * Ein Fall ohne lesbaren Tag oder ohne Schicht zählt wie bisher.
 */
export function faelleZuTun(week, faelle, zeilen = [], jetzt = new Date()) {
  const liste = (faelle || []).filter(Boolean);
  if (!week || !liste.length) return liste;
  const heute = berlinTag(jetzt), plan = weekEinsaetze(week);
  const schonGezaehlt = new Set((zeilen || []).flatMap((z) => (z.abgelehnt || []).map((e) => `${namensSchluessel(e.name)}#${sKey(e)}`)));
  return liste.filter((f) => {
    if (f.tag && f.tag !== week.tag) return true;
    const t = Number.isInteger(f.day) ? dayDate(week.monday, f.day) : null;
    if (t && isoDay(t) < heute) return false;
    if (!f.schichtKey || !f.name) return true;
    if (schonGezaehlt.has(`${namensSchluessel(f.name)}#${f.schichtKey}`)) return false;
    return plan.some((e) => sKey(e) === f.schichtKey && gleicherName(e.name, f.name) && (e.wirk.zaehlt || e.unbestaetigt));
  });
}

/** « vor 5 min / vor 3 h / vor 2 T » — ancienneté compacte (Dispo). */
export function vorZeit(iso, jetzt = new Date()) {
  if (!iso) return "";
  const min = Math.max(0, Math.round((jetzt - new Date(iso)) / 60000)); if (!Number.isFinite(min)) return "";   // M3 : pas de « vor NaN T »
  if (min < 60) return "vor " + min + " min";
  const h = Math.round(min / 60);
  if (h < 48) return "vor " + h + " h";
  return "vor " + Math.round(h / 24) + " T";
}

// ------------------------------------------------------------
//  2) Rückmeldung WhatsApp (erfasst → validiert/verworfen)
// ------------------------------------------------------------
/** Nouveau retour WhatsApp erfasst par l'Einsatzplaner (st:'offen' —
 *  n'applique RIEN tant que l'Einsatzleiter n'a pas validé, cahier §19). */
export function neueRueckmeldung({ tag, name, maId = null, umfang, schichtKey = null, antwort, grund = null,
  quelle = "whatsapp", erfasstVon = "", empfangenAm = null, jetzt = new Date() }) {
  const ts = jetzt.toISOString();
  return {
    id: "wr-" + jetzt.getTime() + "-" + Math.random().toString(36).slice(2, 8),
    tag, name, ...(maId ? { maId } : {}),
    umfang: umfang === "schicht" ? "schicht" : "woche",
    schichtKey: umfang === "schicht" ? schichtKey : null,
    antwort: antwort === "abgelehnt" ? "abgelehnt" : "bestaetigt",
    grund: grund || null,
    // §3.4 « Quelle wird erfasst » : le canal était écrit en dur (whatsapp)
    // au moment d'APPLIQUER — donc un accord pris au téléphone se relisait,
    // six mois plus tard, comme un message WhatsApp qui n'a jamais existé.
    quelle: BESTAETIGUNG_QUELLEN.includes(quelle) ? quelle : "whatsapp",
    empfangen_am: empfangenAm || ts, // réception WhatsApp (référence de la règle de priorité)
    erfasst_von: erfasstVon || "", erfasst_am: ts,
    st: "offen", // offen → validiert | verworfen (décision Einsatzleiter, horodatée)
  };
}

/** §3.4 — le retour couvre-t-il une Schicht DÉJÀ TERMINÉE ? C'est alors une
 *  inscription rétroactive : le Mitarbeiter ne peut plus répondre lui-même,
 *  c'est quelqu'un d'autre qui écrit à sa place — motif et source obligatoires.
 *  Sur une Schicht à venir, rien ne change : personne n'écrit à sa place. */
export function istRueckwirkend(week, rueck, jetzt = new Date()) {
  if (!week || !rueck) return false;
  return gedeckteEinsaetze(week, rueck).some((e) => {
    const en = schichtEnde(e, week.monday);
    return !!en && jetzt > en;
  });
}

/** Einsätze zählenden couverts par le retour (semaine entière ou UNE Schicht). */
export const gedeckteEinsaetze = (week, rueck) =>
  // n°321 : le nom du retour WhatsApp est SAISI par l'Einsatzplaner ; celui de
  // la Schicht vient de la cellule. Ne pas les rapprocher, c'est perdre une
  // confirmation que le Mitarbeiter a bel et bien donnée.
  weekEinsaetze(week).filter((e) => (e.wirk.zaehlt || e.unbestaetigt) && gehoertPerson(e, rueck) &&
    (rueck.umfang === "woche" || sKey(e) === rueck.schichtKey));

/** Applique le retour validé sur les entrées tri-état — LAST-WRITE-WINS.
 *  L'horodatage effectif du retour = rueck.empfangen_am (moment où le MA a
 *  décidé). On n'écrase une entrée existante que si elle n'est PAS strictement
 *  plus récente (→ une décision app postérieure reste gagnante ; le MA peut
 *  toujours re-changer ensuite, sa nouvelle décision étant encore plus récente).
 *  anwendungen = [{schichtKey, snap}] à la version COURANTE du plan
 *  (règle verte : un bestätigt WhatsApp vaut aussi à la version courante). */
export function wendeRueckAn(schichten, rueck, anwendungen) {
  const ts = rueck.empfangen_am || new Date().toISOString();
  const neu = { ...schichten };
  const angewendet = [];
  const uebersprungen = [];
  for (const a of anwendungen || []) {
    const alt = neu[a.schichtKey];
    // LWW : ne pas écraser une décision déjà enregistrée STRICTEMENT plus récente.
    if (alt && String(alt.ts || "") > String(ts)) { uebersprungen.push(a.schichtKey); continue; }
    const eintrag = { st: rueck.antwort, ts, quelle: rueck.quelle || "whatsapp" };
    if (rueck.antwort === "bestaetigt") { eintrag.v = fingerprint(a.snap); eintrag.snap = a.snap; }
    // ------------------------------------------------------------
    //  05.09.2026 · S02 — LA MAISON EXIGEAIT LE MOTIF, PUIS LE JETAIT.
    //
    //  Mesuré au scénario S02 (« Das Tor der Bestätigung, Vollmacht §3.4 ») :
    //  Nadine confirme au téléphone POUR Piotr, motif « telefonisch bestätigt,
    //  Akku leer », canal `telefon`. `rueckwirkendFehler` REFUSE la saisie et
    //  la validation sans ce motif et sans ce canal (repository.js `erfassen`
    //  et `validieren`) — puis l'entrée écrite dans `state:conf2` n'en gardait
    //  AUCUN : le motif ne survivait qu'à un REFUS (`antwort === "abgelehnt"`),
    //  et ni `stellvertretend` ni `erfasst_von` n'étaient posés.
    //
    //  CONSÉQUENCE, à deux écrans : la Personalakte (`bestaetigungenAkte.js`,
    //  qui lit précisément `stellvertretend`, `erfasst_von`, `grund`) affichait
    //  « wer hat bestätigt : le Mitarbeiter » pour une signature qu'il n'a
    //  jamais donnée, et son compteur « Stellvertretend bestätigt » restait à
    //  0 ; la carte de la Schicht n'avait rien à montrer. L'écran de la
    //  procuration était construit et ne pouvait rien apprendre — le seul
    //  chemin qui l'alimente, celui du Board, est justement celui qui perdait
    //  les trois champs.
    //
    //  L'AUTRE PORTE LES ÉCRIT DÉJÀ : `kv.antwort` pose `stellvertretend`,
    //  `erfasst_von` et `grund`. Deux chemins pour un même fait, un seul qui
    //  s'en souvenait.
    //
    //  Un retour transcrit EST une procuration par construction : quelqu'un
    //  d'autre écrit ce que le Mitarbeiter a dit ailleurs (`neueRueckmeldung`
    //  n'existe que pour ça, et le hint de la Personalakte le dit mot pour
    //  mot). Le nom peut manquer — l'écran replie alors sur « Einsatzplanung » ;
    //  ce qui ne doit jamais manquer, c'est le FAIT que la signature n'est pas
    //  celle de l'homme.
    // ------------------------------------------------------------
    if (rueck.grund) eintrag.grund = rueck.grund;
    eintrag.stellvertretend = true;
    eintrag.erfasst_von = rueck.erfasst_von || "";
    // 12.10.2026 — la marque du retour qui a écrit l'entrée : le chemin retour
    // (`nimmRueckZurueck`) ne reprend que ce que CE retour a posé.
    if (rueck.id) eintrag.rueck_id = rueck.id;
    // PR-gf-c-14 (11.11.2026) : l'entrée d'AVANT voyage dans `davor` — rejouée après une collision, la
    // validation retrouve sa propre entrée (même rueck_id) et en reprend le vrai « avant », pas elle-même.
    const davor = alt && rueck.id && alt.rueck_id === rueck.id ? (alt.davor || null) : (alt || null);
    if (davor) { const flach = { ...davor }; delete flach.davor; eintrag.davor = flach; }
    neu[a.schichtKey] = eintrag;
    angewendet.push(a.schichtKey);
  }
  return { schichten: neu, angewendet, uebersprungen };
}

// ------------------------------------------------------------
//  12.10.2026 — Proprietaire : « le chemin retour doit pouvoir se faire ».
//  Une décision de l'Einsatzleitung se reprend : chaque Schicht qu'elle a
//  écrite retrouve l'entrée d'AVANT (`rueck.vorher`, gardé à la validation),
//  ou redevient « offen » si elle n'en avait pas. Une Schicht sur laquelle
//  quelqu'un a répondu depuis (l'entrée ne porte plus `rueck_id`) n'est pas
//  touchée : la dernière décision reste la dernière.
// ------------------------------------------------------------
/** Une décision validée se reprend si son état d'avant a été gardé. */
export const zuruecknehmbar = (r) =>
  !!(r && r.st === "validiert" && r.vorher && (r.angewendet || []).length);

export function nimmRueckZurueck(schichten, rueck) {
  const neu = { ...(schichten || {}) };
  const vorher = (rueck && rueck.vorher) || {};
  const wiederhergestellt = [];
  const uebersprungen = [];
  for (const k of (rueck && rueck.angewendet) || []) {
    const jetzt = neu[k];
    if (!jetzt || jetzt.rueck_id !== rueck.id) { uebersprungen.push(k); continue; }
    if (vorher[k]) neu[k] = vorher[k];
    else delete neu[k];
    wiederhergestellt.push(k);
  }
  return { schichten: neu, wiederhergestellt, uebersprungen };
}
