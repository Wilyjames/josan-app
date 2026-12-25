// ============================================================
//  JOSAN VOLL (Z1, 13.12.2026) — clé `josan:wissen_voll_1213`.
//  LA PORTE DES DOMAINES. Appelée par `frageStellen` (faktenraum.js) quand
//  aucune des familles d'hier n'a reconnu la phrase, et seulement sous la clé.
//  Elle reconnaît le DOMAINE par ses mots (six langues), l'INTENTION
//  (combien, ouvert, quand, où, qui, menace, heures perdues, aperçu), vérifie
//  le droit du profil par la vue du menu, puis appelle le lecteur du domaine.
//  Rien n'est deviné : sans domaine reconnu, Josan dit ce qu'il sait lire.
// ============================================================
import { ansichtenVon } from "../../roles.js";
import { DOMAENEN as BETRIEB } from "./gruppe-betrieb.js";
import { DOMAENEN as RESSOURCEN } from "./gruppe-ressourcen.js";
import { DOMAENEN as KAUFMAENNISCH } from "./gruppe-kaufmaennisch.js";
import { DOMAENEN as ZWILLING } from "./gruppe-zwilling.js";
import { DOMAENEN as KETTE, ketteWissenAn, istWarumRot, zielErkennen, gliedErkennen } from "./gruppe-zwilling-kette.js"; import { kettenFrage } from "./ketteGemeinsam1222.js"; import { v2DomaeneDazu } from "../../../modules/v2/anschluss/assistent.js"; import { v2AssistentAn } from "../../../modules/v2/anschluss/schalter.js";   // J2 (13.12.2026) : clé josan:wissen_kette_1213
import { ABSICHT, absichtenAus, woerter, domainScore } from "./vertrag.js";
import { zeitAus } from "../grammatik.js";
import { schalterAn } from "../../schalterKarte.js";   // R-MA3 (fix:assistent_ma_abwesend_1219, lue ici : MA_ABWESEND_SCHALTER de gruppe-betrieb.js)
import { hilfeAntwort } from "./hilfe1224.js";
const maAbwesendAn = () => { try { return schalterAn("fix:assistent_ma_abwesend_1219") === true; } catch { return false; } };
const ABWESEND_FRAGE = /\b(wer\s+fehlt|fehlt\s+wer|fehlen|krank\w*|abwesen\w*|urlaub\w*|absent\w*|malade|izinli|chory|bolnav)/;

/** Tous les domaines, dans l'ordre des groupes. Un id en double est une faute (le banc la tient). */
export const ALLE_DOMAENEN = Object.freeze([...ZWILLING, ...BETRIEB, ...RESSOURCEN, ...KAUFMAENNISCH]);

/** J2 (13.12.2026) — la chaîne de l'heure, Mein Regelkreis, « Warum ist X rot? » : actifs sous `josan:wissen_kette_1213`
 *  seulement, et placés DEVANT (à score égal, le domaine de la chaîne gagne). AUS : exactement les domaines d'hier. */
export const KETTE_DOMAENEN = Object.freeze([...KETTE]);
export const aktiveDomaenen = () => v2DomaeneDazu(ketteWissenAn() ? [...KETTE_DOMAENEN, ...ALLE_DOMAENEN] : ALLE_DOMAENEN, v2AssistentAn);   // V2-RACCORD LOT 5 (15.3) : AUS → même liste

const HILFE = /^(?:hallo|hi|hey|guten (?:morgen|tag|abend)|servus|moin)$|\b(wer bist du|wie heisst du|wie ist dein name|was kannst du|was weisst du|hilfe|help|aide|que sais tu|yardim|pomoc|ajutor)\b/;

/** Le droit : la vue du domaine est-elle dans le menu vivant du profil ? */
export function darfDomain(domain, kontext) {
  if (!domain) return false;
  // « Soi-même » : tout profil connecté, et le Mitarbeiter (son hôte passe drole null et sa personne).
  if (!domain.ansicht) return !!(kontext && (kontext.drole || (kontext.person && kontext.person.name)));
  const ans = Array.isArray(domain.ansicht) ? domain.ansicht : [domain.ansicht];
  let menu = [];
  try { menu = ansichtenVon(kontext && kontext.drole) || []; } catch { menu = []; }
  return ans.some((a) => menu.includes(a));
}

/** S5 25.12 : ein Beispiel, das Wily diesem Profil danach verweigert, wird gar nicht erst gezeigt. Der Faktenraum gibt den Prüfer (`geht(satz, kontext)`) . */
let geht = null; export const beispielPruefer = (f) => { geht = f; };
export const angebotFuer = (kontext) => domaenenFuer(kontext).filter((d) => !geht || !d.beispiel || !(kontext && kontext.drole) || geht(d.beispiel, kontext));
/** Les domaines que ce profil peut interroger. */
export const domaenenFuer = (kontext) => aktiveDomaenen().filter((d) => darfDomain(d, kontext));

/** Le domaine le plus précis nommé par la phrase, ou null. */
export function domainErkennen(text, domaenen = aktiveDomaenen()) {
  const w = woerter(text);
  let best = null; let score = 0;
  for (const d of domaenen) {
    const s = domainScore(d, w);
    if (s > score) { score = s; best = d; }
  }
  return best;
}

function sicher(fn, titel) {
  try { return fn(); } catch {
    return { gemessen: false, kopf: `${titel}: konnte nicht gelesen werden.`, zeilen: [],
      grenze: "Diese Antwort ist gerade nicht verfügbar. Das Modul selbst zeigt den Stand." };
  }
}

/**
 * La question posée à un domaine. Rend un `ergebnis` au format de `frageStellen`
 * (erkannt, frage, antwort…) ou `null` quand la phrase ne touche aucun domaine.
 */
/** JOSAN · AIGUILLAGE DU CATALOGUE (Z1 14.12, clé josan:katalog_ziel_1214) : une question du catalogue va à SON domaine,
 *  choisi ligne par ligne (lib/smart/katalogZiel1214.js), au lieu du domaine deviné par les mots. Même droit
 *  (darfDomain), même lecteur, même forme de réponse que wissenStellen. null : domaine inconnu. */
export function wissenStellenFuerDomain(domainId, text, kontext = null, welt = null) {
  const d = aktiveDomaenen().find((x) => x.id === domainId) || ALLE_DOMAENEN.find((x) => x.id === domainId);
  if (!d) return null;
  const absichten = absichtenAus(text);
  const kopf = { erkannt: true, spracheDerFrage: "de", fehlend: [], praezisierung: null, refus: null, verstanden: [] };
  if (!darfDomain(d, kontext)) {
    return { ...kopf, frage: `wissen:${d.id}`, parameter: {}, refus: { code: "kein_recht", text: nichtDeinBereich(d.titel) } };
  }
  const zeit = (() => { try { return zeitAus(text, welt && welt.jetzt); } catch { return null; } })();
  const p = { text, absichten, zeit, drole: kontext && kontext.drole, person: kontext && (kontext.person || kontext.name) || null, kontext };
  const a = sicher(() => d.leser(p, welt || {}), d.titel);
  return { ...kopf, frage: `wissen:${d.id}`, parameter: { absicht: absichten[0], katalog: true },
    antwort: { art: "wissen", domain: d.id, titel: d.titel, quelle: d.quelle, ...a } };
}

export function wissenStellen(text, kontext = null, welt = null) {
  const n = String(text || "").toLowerCase();
  const absichten = absichtenAus(text);
  const kopf = { erkannt: true, spracheDerFrage: "de", fehlend: [], praezisierung: null, refus: null, verstanden: [] };
  const erlaubt = domaenenFuer(kontext);
  if (HILFE.test(n.normalize("NFD").replace(/[̀-ͯ]/g, ""))) {
    return { ...kopf, frage: "wissen:hilfe", parameter: {},
      antwort: { art: "wissen", domain: "hilfe", gemessen: true, ...hilfeAntwort(text, kontext && kontext.drole, angebotFuer(kontext)) } };
  }
  const kette = ketteWissenAn();
  // J2 : « Warum ist X rot? » va à son lecteur, quel que soit X (maillon, condition, objectif) ; sinon le domaine nommé ;
  // sinon un objectif de départ du profil nommé par ses mots (ch. 11) va à « Mein Regelkreis ».
  let d = kette && istWarumRot(text) ? KETTE_DOMAENEN.find((x) => x.id === "kette_warum") : (kette && kettenFrage(woerter(text), gliedErkennen(text)) && domaenenFuer(kontext).find((x) => x.id === "kette_glieder")) || domainErkennen(text);
  // Un domaine refusé à ce profil, quand la phrase nomme un de SES objectifs : sa boucle répond (pas le Relais).
  const zielId = kette && (!d || !darfDomain(d, kontext)) ? zielErkennen(text, kontext && kontext.drole) : null;
  if (zielId) d = KETTE_DOMAENEN.find((x) => x.id === "mein_regelkreis");
  const zeit = (() => { try { return zeitAus(text, welt && welt.jetzt); } catch { return null; } })();
  const p = { text, absichten, zeit, drole: kontext && kontext.drole, person: kontext && (kontext.person || kontext.name) || null, kontext, ...(zielId ? { ziel: zielId } : {}) };
  if (d) {
    if (!darfDomain(d, kontext)) {
      // R-MA3 (19.12, clé fix:assistent_ma_abwesend_1219, AUS = le refus d'hier) : le Mitarbeiter qui demande qui est absent (et pourquoi)
      // reçoit une RÉPONSE lisible, « nicht freigegeben » — jamais le silence, jamais un nom ni un motif.
      if (maAbwesendAn() && kontext && !kontext.drole && (d.id === "abwesenheit" || ABWESEND_FRAGE.test(n))) return { ...kopf, frage: `wissen:${d.id}`, parameter: {},
        antwort: { art: "wissen", domain: "abwesenheit", titel: "Abwesenheiten", quelle: "Anträge (Abwesenheiten)", gemessen: true, kopf: "Abwesenheiten anderer: nicht freigegeben.", zeilen: [], grenze: "Wer fehlt und warum, sieht nur das Büro." } };
      return { ...kopf, frage: `wissen:${d.id}`, parameter: {},
        // La boîte Relais, juste en dessous, propose déjà de passer la question : pas de seconde phrase.
        refus: { code: "kein_recht", text: nichtDeinBereich(d.titel) } };
    }
    const a = sicher(() => d.leser(p, welt || {}), d.titel);
    return { ...kopf, frage: `wissen:${d.id}`, parameter: { absicht: absichten[0] },
      antwort: { art: "wissen", domain: d.id, titel: d.titel, quelle: d.quelle, ...a } };
  }
  if (absichten.includes(ABSICHT.UEBERBLICK) || absichten.includes(ABSICHT.VERLUST) || absichten.includes(ABSICHT.DROHT)
    || absichten.includes(ABSICHT.OFFEN)) {
    // Kein Bereich genannt: der Überblick über ALLES, was dieses Profil lesen darf.
    const zeilen = []; let nicht = 0;
    for (const dom of erlaubt) {
      if (dom.ueberblick === false) continue;
      const a = sicher(() => dom.leser({ ...p, ueberblick: true }, welt || {}), dom.titel);
      if (!a || !a.gemessen) { nicht += 1; continue; }
      if (a.zeilen && a.zeilen.length) zeilen.push({ text: a.kopf, ziel: a.ziel || null });
    }
    return { ...kopf, frage: "wissen:ueberblick", parameter: { absicht: absichten[0] },
      antwort: { art: "wissen", domain: "ueberblick", gemessen: true,
        kopf: zeilen.length ? `Das ist gerade offen in deinem Bereich (${zeilen.length} Bereiche):` : "In deinem Bereich ist gerade nichts offen, soweit gelesen.",
        zeilen: zeilen.length > 20 ? [...zeilen.slice(0, 20), { text: `… und ${zeilen.length - 20} weitere Bereiche` }] : zeilen,   // la tête compte tout : la liste le dit aussi
        ...(nicht ? { grenze: `${nicht} Bereiche sind auf diesem Gerät noch nicht gelesen.` } : {}) } };
  }
  return null;
}

/** 24.12, à la voix : le nom du domaine entre guillemets (« „Rechnungen“ gehört … ») ; clé josan:zwilling_eins_1223 éteinte = la phrase d'hier. */
function nichtDeinBereich(titel) { return schalterAn("josan:zwilling_eins_1223") === true ? `„${titel}“ gehört nicht zu deinem Bereich.` : `${titel} gehört nicht zu deinem Bereich.`; }
