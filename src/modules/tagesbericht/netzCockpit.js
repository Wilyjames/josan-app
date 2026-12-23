// ============================================================
//  TAGESBERICHT · NETZ — LE « COCKPIT » DES ABLÄUFE, CÔTÉ CLIENT, PUR (M9, 02.12, lot netz-cockpit-1202 ; clé client
//  netz:cockpit_1202 ; écran components/NetzCockpit.jsx). Demande de la propriétaire (relayée par M3) : l'onglet « Abläufe »
//  de la Leitung, lisible par tout le monde — une phrase d'état, de grands nombres, des cartes, deux gros boutons.
//
//  CE FICHIER NE LIT RIEN ET N'ÉCRIT RIEN : il met en mots ce que l'écran a DÉJÀ lu (les dossiers et les modèles de
//  l'onglet ; les propositions du réseau, les décisions du moteur, l'état réel/automatique, les versions de la Steuerung —
//  les mêmes lectures que les blocs d'aujourd'hui). (r2 : le seul RPC neuf, netz_echt_fortsetzen, est appelé par l'écran.)
//  Texte : allemand simple, sans jargon (ni Stufe, ni Signal, ni numéro d'étape, ni identifiant) ; toute forme d'uuid, de
//  jeton « pt_… », de « starten:… » ou de « :S31 » est retirée avant l'affichage (ohneTechnik).
//  Aucune horloge : `heute` (jour de Berlin) est donné par l'appelant.
// ============================================================
import { berlinTag, anzeigeTag } from "../../lib/dates.js";
import { vorschlagText } from "./netzVorschlaege.js"; import { wahrerSatz } from "../../lib/kohaerenz1216.js";   // C22 : FIX-COHÉRENCE 16.12 (hotfix:wahre_worte_1216) dit ici, à la source, la phrase sur la Unterschrift (NetzCockpit.jsx reste à l'octet)
import { hfTexteAn } from "../../lib/hotfixTexte1214.js"; import { chiffresReglerAn, wartenEinspruch } from "../../lib/hotfixChiffresRegler1215.js";   // hotfix 14.12 ; REPRISE 15.12 hotfix:chiffres_regler_1215 (AUS : rien)

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (x) => (Array.isArray(x) ? x : []);
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);

// M9 (02.12) r2 (L6, M3) : SEULS des motifs techniques ANCRÉS — une forme d'uuid entière, un jeton « pt_ » + 12 hex, un préfixe
// « starten:… », « :S31 » collé ; ni les « _ », ni « S12 » seul, ni un mot du métier ne sont touchés (r1 : « _ » → espace,
// \bS\d{2,}\b, pt_[0-9a-z]+)
const UUID = /\b[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}\b/gi;
const JETON = /\bpt_[0-9a-f]{12}\b/gi;
// r3 (M3) : « starten: » & co. seulement EN TÊTE du texte et suivi d'un motif technique (S31, uuid, pt_…) ; jamais dans la prose
const TECHNIK = /^\s*(?:starten|melden|beenden|funktion_folge):(?=S\d+|[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}|pt_[0-9a-f]{12})[^\s,;)]*/i;
const SIGNAL = /:S\d+\b/g;
/** M9 (02.12) : tout identifiant technique retiré d'un texte montré au Cockpit (défense en profondeur). */
export function ohneTechnik(s) {
  return txt(s).replace(TECHNIK, "").replace(UUID, "").replace(JETON, "").replace(SIGNAL, "").replace(/\bdarf_3\b/gi, "")
    .replace(/\s{2,}/g, " ").replace(/\s+([,.;:)])/g, "$1").replace(/[\s(:·,–-]+$/, "").trim();
}

/** Hotfix 14.12 (clé hotfix:texte_1214) : « Was ist das hier? » quand le stand du Netz n'est pas lisible — aucun mode affirmé. */
export const WAS_TEXT_UNBEKANNT = "Hier siehst du alle Abläufe im Betrieb – zum Beispiel Urlaubsantrag, Krankmeldung, Tankbeleg. Was das Netz tun möchte, steht unter „Wartet auf dich“.";

export const COCKPIT_TEXT = Object.freeze({
  titel: "Cockpit",
  was_titel: "Was ist das hier?",
  was_text: "Hier siehst du alle Abläufe im Betrieb – zum Beispiel Urlaubsantrag, Krankmeldung, Tankbeleg. Das Netz kümmert sich automatisch darum, dass jeder Schritt zur richtigen Person kommt und nichts liegen bleibt. Wenn es dich braucht, steht es unter „Wartet auf dich“.",   // r2 (P3) : « Lohn entscheidest immer du. » une seule fois, en bas (r1 : ici aussi)
  was_text_fragt: "Hier siehst du alle Abläufe im Betrieb – zum Beispiel Urlaubsantrag, Krankmeldung, Tankbeleg. Das Netz bringt jeden Schritt zur richtigen Person. Bevor es etwas tut, fragt es dich unter „Wartet auf dich“.",   // r2 (L1)
  was_text_test: "Hier siehst du alle Abläufe im Betrieb – zum Beispiel Urlaubsantrag, Krankmeldung, Tankbeleg. Gerade ist Testbetrieb: Das Netz schlägt nur vor und macht nichts von allein. Was es tun möchte, steht unter „Wartet auf dich“.",   // r2 (L1)
  wie_link: "Wie funktioniert das?",
  lohn: "Lohn entscheidest immer du.",
  warten_titel: "Wartet auf dich",
  warten_was: "Das Netz möchte etwas tun und fragt dich vorher.",
  laufen_titel: "Läuft gerade",
  laufen_was: "Diese Abläufe sind unterwegs. Der Balken zeigt, wie weit sie sind.",
  probleme_titel: "Probleme",
  probleme_was: "Hier hängt etwas. Ein Klick zeigt, was zu tun ist.",
  leer: "Alles erledigt 🎉",
  warten_nicht_gelesen: "Nicht gelesen — ob etwas auf dich wartet, ist gerade unbekannt.",   // N1 (13.12) : jamais « Alles erledigt » sur une lecture en panne
  laufen_leer: "Gerade läuft kein Ablauf.",
  laufen_nicht_gelesen: "Nicht gelesen — welche Abläufe laufen, ist gerade unbekannt.",
  probleme_leer: "Nichts hängt. 👍",
  ja: "Ja, machen",
  nein: "Nein",
  nein_folge: "Dann passiert nichts.",
  details: "Details",
  stufen_titel: "So entscheidet das Netz",
  laedt: "Wird geladen …",
  experten: "Expertenansicht",
  experten_zu: "Expertenansicht schließen",
  test_gesperrt: "Im Testbetrieb führt das Netz nichts selbst aus. „Ja“ geht erst wieder, wenn die Automatik läuft.",
  vorlage_fehlt: "Die Vorlage dieses Ablaufs fehlt. Bitte in der Expertenansicht prüfen.",
});

/** Les trois niveaux, en mots, avec un exemple chacun (jamais « Stufe »). */
export const STUFEN = Object.freeze([
  { key: "auto", ic: "⚡", text: "Automatisch", beispiel: "z. B. Erinnerung an offenen Urlaubsantrag" },
  { key: "fragt", ic: "🙋", text: "Fragt dich vorher", beispiel: "z. B. alles mit Lohn oder Geld" },   // r2 (L1) : « abschließen » est à 3 sous la décision (r1 : « einen Ablauf abschließen »)
  { key: "lohn", ic: "💶", text: "Nur Lohn: immer du", beispiel: "Alles mit Geld/Lohn bestätigst du selbst" },
]);
/** HOTFIX 05.12 (propriétaire ; M9, sous la clé client netz:audit_bild_1205) : la carte « So entscheidet das Netz » dit Lohn
 *  UNE seule fois. « Was ist das hier? » ne le dit pas : la ligne du bas (COCKPIT_TEXT.lohn) reste seule, la 3e colonne part,
 *  « Fragt dich vorher » prend un exemple sans Lohn. Affichage seulement : STUFEN (niveaux, clés, puce des cartes) ne change pas. */
export const STUFEN_KLAR = Object.freeze(STUFEN.filter((x) => x.key !== "lohn")
  .map((x) => (x.key === "fragt" ? Object.freeze({ ...x, beispiel: "z. B. Krankmeldung weitergeben" }) : x)));

/** La feuille « Wie funktioniert das? » : cinq points (quoi, qui, quand, automatique, chez toi). */
export const WIE_PUNKTE = Object.freeze([
  { ic: "🧭", titel: "Was", text: "Ein Ablauf ist eine feste Reihe von Schritten, z. B. beim Urlaubsantrag: prüfen, planen, vormerken." },
  { ic: "👥", titel: "Wer", text: "Jeder Schritt gehört zu einer Aufgabe im Betrieb, z. B. Personalbüro. Das Netz gibt ihn an die Person, die diese Aufgabe heute hat." },
  { ic: "⏰", titel: "Wann", text: "Jeder Schritt hat eine Frist. Ist er zu spät, erinnert das Netz oder zeigt es dir unter „Probleme“." },
  { ic: "⚡", titel: "Was automatisch geht", text: "Einfache Dinge wie Erinnerungen und Weitergaben macht das Netz allein – aber nur, wenn die Automatik läuft und der Ablauf dafür freigegeben ist." },
  { ic: "✋", titel: "Was bei dir bleibt", get text() { return wahrerSatz("Alles, was Menschen, Geld oder eine Unterschrift betrifft, fragt dich vorher."); }, },   // r3 (P3) : « Lohn entscheidest immer du. » une seule fois, en bas (r2 : ici aussi)
]);

/** La bannière : une phrase, une couleur (jetons du thème). */
export const STATUS = Object.freeze({
  auto: { farbe: "ok", ic: "🟢", satz: "Das Netz arbeitet automatisch" },
  fragt: { farbe: "warn", ic: "🟠", satz: "Das Netz arbeitet – es fragt dich vorher" },
  test: { farbe: "warn", ic: "🟠", satz: "Testbetrieb – es passiert nichts von allein" },
  pausiert: { farbe: "neutral", ic: "⏸️", satz: "Pausiert" },   // r2 (P3) : présentation emoji, même taille que 🟢 / 🟠
  unbekannt: { farbe: "neutral", ic: "⚪", satz: "Der Stand des Netzes ist gerade nicht lesbar" },
});

export const KNOPF_TEXT = Object.freeze({
  pause: { ic: "⏸️", text: "Automatik pausieren", unter: "Das Netz macht nichts mehr von allein. Alle Stufen gehen zurück auf ‚fragt vorher‘." },   // r2 (M1)
  weiter: { ic: "▶️", text: "Automatik fortsetzen", unter: "Öffnet die Einstellungen." },   // r2 (M1) : clé netz:echt_fortsetzen_1202 AUS
  weiter_an: { ic: "▶️", text: "Automatik fortsetzen", unter: "Stellt die Automatik so wieder her, wie die Chefin sie eingestellt hat; Lohn bleibt bei dir." },   // r2 (M1) : clé AN
  pruefen: { ic: "🔍", text: "Alles prüfen", unter: "Zeigt, welche Abläufe automatisch laufen dürfen." },
  experten: { ic: "🛠", text: "Expertenansicht", unter: "Zeigt alle Einstellungen und Listen wie bisher." },
});

/** Les confirmations (texte des boîtes). Le motif écrit au serveur : une phrase fixe (GRUND_MIN 3, GRUND_MAX 300). */
export const FRAGE = Object.freeze({
  pause_titel: "Automatik pausieren?",
  pause_text: "Danach macht das Netz nichts mehr von allein. Es schlägt nur noch vor. Du kannst jederzeit fortsetzen.",
  pause_ok: "Ja, pausieren",
  pause_grund: "Im Cockpit pausiert",
  pause_fehlt: "Pausieren geht hier nicht: Es gibt keine frühere Testbetrieb-Einstellung. Bitte in der Expertenansicht unter „Steuerung des Netzes“.",
  pause_simulation: "Pausieren ging nicht in einem Klick (vielleicht braucht es zuerst einen Probelauf). Die Expertenansicht ist geöffnet: „Steuerung des Netzes“.",
  pause_fertig: "Pausiert. Das Netz macht nichts mehr von allein.",
  weiter_titel: "Automatik fortsetzen?",
  weiter_text: "Fortsetzen geht nur mit einem Probelauf über die letzten vier Wochen. Den startest du in der Expertenansicht unter „Steuerung des Netzes“. Wir öffnen sie für dich.",
  weiter_ok: "Zur Steuerung",
  // r2 : clé netz:echt_fortsetzen_1202 AN — le vrai travail, en un clic (netz_echt_fortsetzen)
  weiter_an_text: "Danach arbeitet das Netz wieder automatisch – wie die Chefin es eingestellt hat (höchstens so automatisch, nie mehr). Lohn bleibt immer bei dir.",   // r3 (M3) (r2 : « genau so, wie … »)
  weiter_an_ok: "Ja, fortsetzen",
  weiter_fertig: "Fortgesetzt. Das Netz arbeitet wieder automatisch.",
  weiter_schon: "Die Automatik läuft schon.",   // r3c (M3) (r3 : « … so, wie die Chefin sie eingestellt hat »)
  weiter_fehler: "Fortsetzen ging gerade nicht (vielleicht fehlt eine Freigabe). Die Expertenansicht ist geöffnet: „Steuerung des Netzes“.",
  kein_recht: "Das geht gerade nicht: keine Berechtigung.",
  folgen_titel: "Nicht mehr verfolgen?",
  folgen_text: "Der Schritt wird geschlossen. Offene Erinnerungen dazu entfallen.",
  folgen_ok: "Ja, schließen",
  wie_ok: "Verstanden",
  schliessen: "Schließen",
});

const funktionName = (id, funktionen) => {
  const f = liste(funktionen).find((x) => istObj(x) && x.id === id);
  return f && txt(f.name) ? txt(f.name) : "";
};
const modell = (id, modelle) => liste(modelle).find((m) => istObj(m) && m.id === id) || null;
// r3 (M3) : sans modèle, un nom lisible (« _ » → espace, majuscule) ou « ein Ablauf » — jamais l'id brut
// r3c (P3) : une majuscule à CHAQUE mot (« Lohn Sonder Lauf ») (r3 : au premier seulement)
export const EIN_ABLAUF = "ein Ablauf";
export function lesbarerName(id) {
  const t = ohneTechnik(id).replace(/[_#]+/g, " ").replace(/\s+/g, " ").trim();
  return t && /[A-Za-zÄÖÜäöüß]{2}/.test(t) ? t.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : EIN_ABLAUF;
}
// r3c (P2) : le repli « ein Ablauf » sans guillemets, à l'accusatif (« Einen Ablauf weitergeben ») ; un vrai nom entre „ “
const zit = (x) => (x === EIN_ABLAUF ? "einen Ablauf" : `„${x}“`);
const gross = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const ablaufName = (id, modelle) => { const m = modell(id, modelle); return m && txt(m.name) ? txt(m.name) : lesbarerName(id); };
const schritt = (id, nr, modelle) => { const m = modell(id, modelle); return m ? liste(m.schritte).find((s) => istObj(s) && Number(s.nr) === Number(nr)) || null : null; };
const tagKurz = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(txt(iso)) ? `${txt(iso).slice(8, 10)}.${txt(iso).slice(5, 7)}.` : "");
const PALIER = Object.freeze({ 2: "die Vertretung", 3: "die Leitung", 4: "die Geschäftsführung" });

export const VERMERKT_FOLGE = "Dann wird deine Entscheidung vermerkt; den Schritt erledigt der laufende Ablauf.";

/** r2 (B1, L2, M3) : le message après « Ja » / « Nein », d'après ce que le serveur a RENDU (jamais plus que ce qui s'est passé).
 *  → { text, fehler } */
export function erfolgText(karte, wahl, r) {
  if (wahl === "nein") return { text: "Abgelehnt. Es passiert nichts.", fehler: false };
  if (karte && karte.quelle === "vorschlag") {
    if (r && r.gestartet) return { text: "Gestartet. Der Ablauf läuft.", fehler: false };
    return { text: "Vermerkt. Den Schritt erledigt der laufende Ablauf.", fehler: false };
  }
  const z = txt(r && r.zustand);
  if (z === "ausgefuehrt") return { text: "Erledigt. Danke!", fehler: false };
  if (z === "kein_empfaenger") return { text: "Nicht ausgeführt: Gerade ist niemand da, der das bekommen kann. Bitte in der Expertenansicht prüfen.", fehler: true };
  if (z === "hinfaellig") return { text: "Nicht mehr nötig – das hatte sich schon erledigt.", fehler: false };
  if (z === "wartet") return { text: "Vorgemerkt. Das Netz führt es gleich aus.", fehler: false };
  if (z === "abgelehnt") return { text: "Abgelehnt. Es passiert nichts.", fehler: false };
  return { text: "Vermerkt.", fehler: false };
}

/** r3 (M3) : après ▶, les lignes nées après la décision restent « fragt vorher » — dit en une ligne (n éléments distincts). */
export function nichtExaktText(liste_) {   // r3c (M3) : seulement les lignes à 1 (« fragt vorher ») ; une ligne à 0 ne demande rien
  const n = new Set(liste(liste_).filter((x) => istObj(x) && Number(x.stufe) === 1).map((x) => `${txt(x.art)}|${txt(x.element)}`)).size;
  if (!n) return "";
  return n === 1 ? "1 Ablauf fragt weiterhin vorher." : `${n} Abläufe fragen weiterhin vorher.`;
}
/** r3 (000520, 6e passe) : sous la décision, un élément non classé (« neu ») reste ≤ 1 jusqu'à l'Einstufung. La ligne
 *  « n neue Abläufe – bitte einstufen » (rien sous 1). `anzahl` = netz_schutz_einstufung().anzahl_offen (lue dans la lecture
 *  groupée, seulement clé Einstufung « an »). */
export function neueText(anzahl) {
  const n = Number(anzahl);
  if (!Number.isInteger(n) || n < 1) return "";
  return n === 1 ? "1 neuer Ablauf – bitte einstufen" : `${n} neue Abläufe – bitte einstufen`;
}

/** r2 (L1) : « Was ist das hier? » suit l'état (automatique, fragt, test / pausé). */
export function wasText(status) {
  if (status === "auto") return COCKPIT_TEXT.was_text;
  if (status === "fragt") return COCKPIT_TEXT.was_text_fragt;
  if (status === "unbekannt" && hfTexteAn()) return WAS_TEXT_UNBEKANNT;   // hotfix 14.12 (clé hotfix:texte_1214) : un stand illisible ne dit plus « Testbetrieb »
  return COCKPIT_TEXT.was_text_test;
}

/** Une proposition du réseau (tagesbericht_netz_vorschlaege_lesen) → une carte « Wartet auf dich ». */
export function vorschlagKarte(v, { modelle = [], funktionen = [], kontext = "" } = {}) {   // M3 (08.12) : + kontext (netz:vorschlag_eindeutig_1208 AN seulement ; AUS : jamais passé, la carte d'hier)
  const t = vorschlagText(v, { modelle, funktionen });
  const name = ablaufName(v.ablauf_id, modelle);
  const s = schritt(v.ablauf_id, v.nr, modelle);
  let satz; let jaFolge;
  if (t.art === "starten") { satz = gross(`${zit(name)} starten`); jaFolge = "Dann wird der Ablauf gestartet."; }
  // r2 (B1, M3) : « Ja » sur melden / beenden ne fait QUE passer la proposition à « angenommen » ; le dossier n'est pas touché
  else if (t.art === "melden") { satz = gross(`${zit(s && txt(s.titel) ? txt(s.titel) : name)} als erledigt vermerken`); jaFolge = VERMERKT_FOLGE; }
  else if (t.art === "beenden") { satz = gross(`${zit(name)} abschließen`); jaFolge = VERMERKT_FOLGE; }
  else { satz = gross(`${zit(name)} prüfen`); jaFolge = VERMERKT_FOLGE; }
  return Object.freeze({ key: `v:${txt(v.id)}`, quelle: "vorschlag", roh: v, ic: t.art === "starten" ? "🚀" : t.art === "beenden" ? "🏁" : "✔️",
    satz: ohneTechnik(satz), ablauf: ohneTechnik(name), anlass: ohneTechnik(t.anlass), jaFolge, neinFolge: COCKPIT_TEXT.nein_folge,
    stufe: "fragt", jaGesperrt: !!t.vorlageFehlt, gesperrtText: t.vorlageFehlt ? COCKPIT_TEXT.vorlage_fehlt : "",
    ...(ohneTechnik(kontext) ? { kontext: ohneTechnik(kontext) } : {}) });
}

/** Une proposition du moteur (netz_leitung_lesen.offen) → une carte « Wartet auf dich ». */
export function motorKarte(a, { modelle = [], funktionen = [], testmodus = false } = {}) {
  const name = ablaufName(a.ablauf_id, modelle);
  const s = schritt(a.ablauf_id, a.nr, modelle);
  const titel = s && txt(s.titel) ? txt(s.titel) : name;
  const fn = s ? funktionName(s.funktion_id, funktionen) : "";
  const wem = PALIER[a.palier] || fn || "die zuständige Stelle";
  const an = fn;   // « weitergeben » : l'étape nr est celle qui reçoit, sa fonction la porte
  let satz; let jaFolge; let ic;
  if (a.aktion === "erinnern") { ic = "🔔"; satz = `An ${zit(titel)} erinnern`; jaFolge = `Dann bekommt ${wem} eine Erinnerung.`; }
  else if (a.aktion === "weitergeben") { ic = "➡️"; satz = gross(`${zit(titel)} weitergeben`); jaFolge = `Dann wird es weitergegeben an ${an || "die nächste Stelle"}.`; }
  else if (a.aktion === "starten") { ic = "🚀"; satz = gross(`${zit(name)} starten`); jaFolge = "Dann wird der Ablauf gestartet."; }
  else if (a.aktion === "schliessen") { ic = "🏁"; satz = gross(`${zit(titel)} abschließen`); jaFolge = "Dann wird der Schritt abgeschlossen."; }
  else { ic = "✔️"; satz = gross(`${zit(titel)} prüfen`); jaFolge = "Dann führt das Netz es aus."; }
  const lohn = txt(a.schutz) === "paie";
  return Object.freeze({ key: `m:${txt(a.ref)}`, quelle: "motor", ref: a.ref, ic, satz: ohneTechnik(satz), ablauf: ohneTechnik(name), anlass: "",
    jaFolge: ohneTechnik(jaFolge), neinFolge: COCKPIT_TEXT.nein_folge, stufe: lohn ? "lohn" : "fragt",
    jaGesperrt: !!testmodus, gesperrtText: testmodus ? COCKPIT_TEXT.test_gesperrt : "" });
}

/** Un dossier en cours → une carte « Läuft gerade » (ou null : fini, interrompu). */
export function laufKarte({ kette, lage } = {}) {
  if (!istObj(kette) || kette.abgebrochen) return null;
  const z = liste(lage);
  if (!z.length) return null;
  const fertig = z.filter((x) => x && x.stand === "erledigt").length;
  if (fertig === z.length) return null;
  const jetzt = z.find((x) => x && x.stand !== "erledigt") || {};
  const m = (kette.kontext && kette.kontext.folge && kette.kontext.folge.modell) || {};
  return Object.freeze({ key: txt(kette.id), ketteId: kette.id, name: ohneTechnik(m.name) || "Ablauf",
    anlass: ohneTechnik(kette.kontext && kette.kontext.anlass), fertig, gesamt: z.length,
    bei: ohneTechnik(jetzt.funktion_name) || "—", schritt: ohneTechnik(jetzt.titel) });
}

/** Ce qui bloque : étape qui attend la Weitergabe, étape en retard, étape dont la fermeture a été refusée, lecture tombée. */
export function problemKarten({ laufend = [], leitung = null, modelle = [], heute = "", fehler = [] } = {}) {
  const raus = [];
  for (const { kette, lage } of liste(laufend)) {
    if (!istObj(kette) || kette.abgebrochen) continue;
    const name = ohneTechnik(kette.kontext && kette.kontext.folge && kette.kontext.folge.modell && kette.kontext.folge.modell.name) || "Ablauf";
    for (const z of liste(lage)) {
      if (!z) continue;
      if (z.stand === "wartet") {
        const an = ohneTechnik(z.funktion_name) || "die nächste Stelle";
        raus.push({ key: `w:${kette.id}#${z.nr}`, art: "weitergeben", ic: "⏳", ketteId: kette.id, nr: z.nr,
          satz: `${gross(name)}: „${ohneTechnik(z.titel)}“ wartet auf die Weitergabe.`, knopf: `An ${an} weitergeben` });
      } else if (z.stand === "offen" && z.aufgabe && /^\d{4}-\d{2}-\d{2}$/.test(txt(z.aufgabe.deadline)) && heute && txt(z.aufgabe.deadline) < heute) {
        raus.push({ key: `u:${kette.id}#${z.nr}`, art: "details", ic: "⏰", ketteId: kette.id,
          satz: `${gross(name)}: „${ohneTechnik(z.titel)}“ ist überfällig (seit ${anzeigeTag(txt(z.aufgabe.deadline).slice(0, 10))}).`, knopf: "Details ansehen" });
      }
    }
  }
  for (const s of liste(leitung && leitung.schritte)) {
    if (!istObj(s) || !/^pt_[0-9a-f]{12}$/.test(txt(s.aktion_ref))) continue;
    const st = schritt(s.ablauf_id, s.nr, modelle);
    const titel = st && txt(st.titel) ? txt(st.titel) : ablaufName(s.ablauf_id, modelle);
    raus.push({ key: `f:${s.aktion_ref}`, art: "nicht_mehr_verfolgen", ic: "🧱", ref: s.aktion_ref,
      satz: ohneTechnik(`${gross(ablaufName(s.ablauf_id, modelle))}: „${titel}“ hängt – das Abschließen wurde abgelehnt.`), knopf: "Nicht mehr verfolgen" });
  }
  if (liste(fehler).length) raus.push({ key: "lesen", art: "neu_laden", ic: "⚠️", satz: "Ein Teil konnte nicht geladen werden.", knopf: "Erneut laden" });
  return raus.map((p) => Object.freeze({ ...p, satz: p.art === "neu_laden" ? p.satz : ohneTechnik(p.satz) }));
}

/** M9 (02.12) netz-vorschlaege-folgen : un nombre de netz_automatik_heute() (entier ≥ 0), ou null (clé AUS : pas de lecture ;
 *  lecture en erreur ; valeur illisible) — null ne change RIEN à l'écran d'hier. */
export function automatikZahl(automatik, k) {
  if (!istObj(automatik) || typeof automatik.fehler === "string") return null;
  const n = automatik[k];
  return typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : null;
}
/** Ce que le réseau a fait LUI-MÊME aujourd'hui : gestes du moteur + propositions faites au niveau 3 (0 si rien lu). */
export function automatikErledigt(automatik) {
  return (automatikZahl(automatik, "motor_heute") || 0) + (automatikZahl(automatik, "vorschlaege_heute") || 0);
}

/** Z1 AUTO-1214 (14.12) : l'autopilote (clé maîtresse zwilling:autopilot_1214). Le serveur ne rend « autopilot: true » dans
 *  netz_automatik_heute() que sous la clé ; sans ce champ (clé AUS, lecture tombée, forme inconnue) → null : l'écran d'hier. */
export const AUTOPILOT_TEXT = Object.freeze({
  marke: "Autopilot",
  titel: "Das Netz arbeitet selbst",
  satz: "Alles läuft von allein – nur der Lohn, Projekte, neue noch nicht eingestufte Abläufe und laufende Einsprüche warten auf dich.",
  erledigt: "Heute automatisch erledigt",
  warten: "Wartet wirklich auf dich",
  einspruch: "Einspruch läuft",
  einspruchFuss: (h) => (h ? `Ohne Nein macht das Netz es nach ${h} Std. selbst.` : "Ohne Nein macht das Netz es nach Ablauf der Frist selbst."),
  grund: Object.freeze({ lohn: "Lohn – das entscheidest du selbst.", projekte: "Projekte – das entscheidest du selbst.", neu: "Noch nicht eingestuft – bitte einmal prüfen.", einspruch: "Einspruch möglich – sonst macht das Netz es selbst.", frage: "Das Netz fragt dich vorher." }),
});
export function autopilotSicht(automatik) {
  if (!istObj(automatik) || automatik.autopilot !== true || typeof automatik.fehler === "string") return null;
  const mensch = new Map(liste(automatik.mensch).filter((x) => istObj(x) && txt(x.id)).map((x) => [txt(x.id), Object.keys(AUTOPILOT_TEXT.grund).includes(txt(x.grund)) ? txt(x.grund) : "frage"]));
  return Object.freeze({ mensch, menschlich: Array.isArray(automatik.menschlich) ? new Map(automatik.menschlich.filter((x) => istObj(x) && txt(x.ablauf)).map((x) => [txt(x.ablauf), Object.keys(AUTOPILOT_TEXT.grund).includes(txt(x.grund)) ? txt(x.grund) : "frage"])) : null, automatisch: automatikZahl(automatik, "automatisch_heute") || 0, einspruch: automatikZahl(automatik, "einspruch") || 0,
    stunden: automatikZahl(automatik, "einspruch_stunden") });
}

/** « Heute erledigt » : les étapes faites aujourd'hui (jour de Berlin) + les gestes du moteur exécutés aujourd'hui. */
export function heuteErledigt({ laufend = [], leitung = null, heute = "" } = {}) {
  if (!heute) return 0;
  let n = 0;
  for (const { lage } of liste(laufend)) for (const z of liste(lage)) {
    if (z && z.stand === "erledigt" && z.aufgabe && txt(z.aufgabe.erledigtAm) && berlinTag(z.aufgabe.erledigtAm) === heute) n += 1;
  }
  for (const e of liste(leitung && leitung.entschieden)) if (istObj(e) && e.zustand === "ausgefuehrt" && txt(e.erledigt_am) && berlinTag(e.erledigt_am) === heute) n += 1;
  return n;
}

/** La version de « test » vers laquelle « Automatik pausieren » revient : la plus récente avec testmodus vrai, autre que l'actuelle. */
export function pauseZiel(versionen) {
  if (!istObj(versionen)) return null;
  const jetzt = versionen.version;
  const v = liste(versionen.liste).filter((x) => istObj(x) && Number.isInteger(x.version) && x.version !== jetzt && istObj(x.werte) && x.werte.testmodus === true)
    .sort((a, b) => b.version - a.version)[0];
  return v ? v.version : null;
}
/** La décision écrite du 02.12 a-t-elle déjà été appliquée (une version « anwenden » portée par `wer`) ? */
const entscheidungDa = (versionen) => liste(versionen && versionen.liste).some((x) => istObj(x) && x.art === "anwenden" && txt(x.wer));

/** L'état de la bannière, à partir des lectures EXISTANTES (netz_echt_status, netz_leitung_lesen.testmodus, versions). */
export function statusAus({ echt = null, leitung = null, versionen = null } = {}) {
  const e = istObj(echt) && typeof echt.echt === "boolean" ? echt : null;
  const testmodus = istObj(leitung) && typeof leitung.testmodus === "boolean" ? leitung.testmodus : null;
  const real = e ? e.echt : testmodus === null ? null : !testmodus;
  if (real === null) return "unbekannt";
  if (real) return e && e.automatisch === true ? "auto" : "fragt";
  return entscheidungDa(versionen) ? "pausiert" : "test";
}

/** Tout le Cockpit, en mots. */
export function cockpitSicht({ laufend = [], vorschlaege = null, leitung = null, echt = null, versionen = null, modelle = [], funktionen = [], heute = "", fehler = [], automatik = null, kontext = null } = {}) {   // M3 (08.12) : + kontext (v → texte ; netz:vorschlag_eindeutig_1208 AN seulement)
  const status = statusAus({ echt, leitung, versionen });
  const testmodus = status === "test" || status === "pausiert" || (istObj(leitung) && leitung.testmodus === true);
  const ap = autopilotSicht(automatik);   // Z1 AUTO-1214 : null AUS (la ligne d'hier)
  // Z1 AUTO-1214 : sous l'autopilote, « Wartet auf dich » = ce qui attend VRAIMENT un humain (lohn, non classé, Einspruch en cours)
  const apMarke = (k, g) => Object.freeze({ ...k, ...(g === "lohn" ? { stufe: "lohn" } : {}), autopilotGrund: g, autopilotText: AUTOPILOT_TEXT.grund[g] });
  const warten = [
    ...liste(vorschlaege).filter((v) => istObj(v) && txt(v.id) && (!ap || ap.mensch.has(txt(v.id)))).map((v) => { const k = vorschlagKarte(v, { modelle, funktionen, ...(typeof kontext === "function" ? { kontext: kontext(v) } : {}) }); return ap ? apMarke(k, ap.mensch.get(txt(v.id))) : k; }),
    ...liste(leitung && leitung.offen).filter((a) => istObj(a) && /^pt_[0-9a-f]{12}$/.test(txt(a.ref)) && (!ap || ["paie", "neu"].includes(txt(a.schutz)) || (ap.menschlich && ap.menschlich.get(txt(a.ablauf_id)) === "projekte"))).map((a) => { const k = motorKarte(a, { modelle, funktionen, testmodus }); return ap ? apMarke(k, txt(a.schutz) === "paie" ? "lohn" : txt(a.schutz) === "neu" ? "neu" : "projekte") : k; }),
  ];
  const laufen = liste(laufend).map(laufKarte).filter(Boolean);
  const alleProbleme = problemKarten({ laufend, leitung, modelle, heute, fehler }), ketteAblauf = ap && ap.menschlich ? new Map(liste(laufend).filter((l) => istObj(l) && istObj(l.kette)).map((l) => [l.kette.id, txt(l.kette.kontext && l.kette.kontext.folge && l.kette.kontext.folge.modell && l.kette.kontext.folge.modell.id)])) : null, probleme = ketteAblauf ? alleProbleme.filter((p) => !["weitergeben", "details"].includes(p.art) || ap.menschlich.has(ketteAblauf.get(p.ketteId) || "")) : alleProbleme;   // Z1 AUTO-1214 : sous l'autopilote (le serveur rend « menschlich »), le moteur relance et transmet seul ; restent les Abläufe humains (paie, Projekte, non classé) — AUS : la liste d'hier
  // N1 (13.12) : ce qui n'a pas été lu n'est ni « vide » ni « 0 » — l'écran le dit (« Nicht gelesen »)
  const f = liste(fehler);
  const gelesen = Object.freeze({ warten: !f.includes("vorschlaege") && !f.includes("leitung"), laufen: !f.includes("laufend") });
  return Object.freeze({ status, ...STATUS[status], warten, laufen, probleme, gelesen,
    zahlen: { erledigt: heuteErledigt({ laufend, leitung, heute }) + (ap ? ap.automatisch : automatikErledigt(automatik)), warten: warten.length, probleme: probleme.length },
    ...(ap ? { autopilot: Object.freeze({ automatisch: ap.automatisch, einspruch: ap.einspruch, stunden: ap.stunden, warten: warten.length, probleme_automatisch: alleProbleme.length - probleme.length, ...(chiffresReglerAn() ? { warten_einspruch: wartenEinspruch(warten) } : {}) }) } : {}),   // Z1 AUTO-1214 (AUS : absent)
    pauseZiel: pauseZiel(versionen), ...(automatikZahl(automatik, "laeuft") !== null ? { netzLaeuft: automatikZahl(automatik, "laeuft") } : {}) });
}
