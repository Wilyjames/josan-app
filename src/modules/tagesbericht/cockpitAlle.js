// ============================================================
//  NETZ · T11 « DAS COCKPIT FÜR ALLE » (M10-A10, 04.12 ; clé SERVEUR ET CLIENT netz:cockpit_alle_1204, en plus de
//  tagesbericht:netz). Concept du jumeau, « Le pilotage » : le cockpit pour tout le monde — une phrase d'état, trois
//  nombres (Heute erledigt · Wartet auf dich · Probleme), « Läuft gerade » avec l'avancement, les propositions du réseau.
//  Pour l'Einsatzleitung (la partie planning) et chaque Abteilung (sa part) : EN LECTURE — aucun geste de Leitung.
//  Le FILTRE est au serveur (netz_cockpit_teil, 20261204201100, qui appelle les juges Q-V d'hier) : le client ne peut rien
//  élargir. Seul « an » allume ; absente, « aus », « AN », carte illisible ou lecteur en panne : faux — l'app d'hier.
//  PUR (sauf le dépôt, en bas). Aucun identifiant technique ni nom de personne : les Abläufe en mots (lesbarerName), les
//  fonctions par leur nom du Stamm. docs/schalter/netz-cockpit-alle-1204.md
// ============================================================
import { DEMO } from "../../lib/storage.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { istProfil, istAdmin } from "../../lib/roles.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js";
import { lesbarerName } from "./netzCockpit.js";
import { MOTIV_TEXT } from "./netzLeitstand.js";
import { QV_PROFIL_TEXT } from "./qvLesen.js";

export const COCKPIT_ALLE_SCHALTER = "netz:cockpit_alle_1204";

/** La clé du lot (et celle du réseau). */
export function cockpitAlleAn() {
  try { return tagesberichtNetzAn() === true && schalterAn(COCKPIT_ALLE_SCHALTER) === true; } catch { return false; }
}
/** Un profil Büro HORS Leitung (la Leitung a le Cockpit entier, avec ses gestes, dans « Tagesberichte · Team »). */
export function cockpitAlleDarf(drole) {
  try { return istProfil(drole) === true && istAdmin(drole) !== true; } catch { return false; }
}
/** Le cockpit en lecture se monte-t-il ici ? (clé ET profil hors Leitung ; le serveur juge le reste) */
export function cockpitAlleHier(drole) { return cockpitAlleAn() && cockpitAlleDarf(drole); }

export const COCKPIT_ALLE_LISTE = 8;
export const COCKPIT_ALLE_TEXT = Object.freeze({
  titel: "Cockpit · Mein Teil des Netzes",
  nur_lesen: "Nur zum Lesen — entscheiden und steuern tut die Geschäftsführung.",
  nicht_gelesen: "Cockpit: nicht gelesen.",
  unvollstaendig: "Abläufe oder Aufgaben konnten nicht gelesen werden — der Stand ist unvollständig.",
  heute_erledigt: "Heute erledigt",
  wartet: "Wartet auf dich",
  wartet_unbekannt: "nicht gelesen",
  probleme: "Probleme",
  laufen: "Läuft gerade",
  weitere: "und weitere",
  vorschlaege: "Vorschläge des Netzes — sie warten auf die Geschäftsführung",
  vorschlaege_nicht: "Vorschläge des Netzes: nicht gelesen.",
});
/** L'état, dit à quelqu'un qui ne décide pas (la Leitung lit « es fragt dich vorher » dans son Cockpit). */
export const COCKPIT_ALLE_STATUS = Object.freeze({
  auto: { farbe: "ok", satz: "Das Netz arbeitet automatisch" },
  fragt: { farbe: "warn", satz: "Das Netz arbeitet – es fragt die Geschäftsführung vorher" },
  ruht: { farbe: "neutral", satz: "Das Netz macht gerade nichts von allein" },
  unbekannt: { farbe: "neutral", satz: "Der Stand des Netzes ist gerade nicht lesbar" },
});
const TUN_TEXT = Object.freeze({ starten: "Starten", schliessen: "Abschließen", weitergeben: "Weitergeben", erinnern: "Erinnern" });

const txt = (v) => (v == null ? "" : String(v).trim());
const ganz = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const liste = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object" && !Array.isArray(x)) : []);
const datum = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(txt(iso)) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");

/** La réponse de netz_cockpit_teil → le cockpit en mots. Illisible → null (« nicht gelesen », jamais « en ordre »).
 *  `meineOffen` : le nombre d'étapes ouvertes du compte (« Meine Ablauf-Schritte ») ; null : pas lu.
 *  → { status, satz, zahlen: { erledigt, wartet, probleme }, profil, gelesen, probleme, laufen, mehrProbleme, mehrLaufen,
 *      vorschlaege: null | { anzahl, zeilen, mehr }, imSoll } | null */
export function cockpitTeilSicht(r, { funktionen = [], meineOffen = null } = {}) {
  if (!r || typeof r !== "object" || Array.isArray(r) || typeof r.fehler === "string" || !Array.isArray(r.laeufe)) return null;
  const fname = (id) => txt((liste(funktionen).find((f) => f.id === id) || {}).name) || lesbarerName(id);
  const zeile = (l, i) => {
    const gesamt = ganz(l.gesamt); const erledigt = Math.min(ganz(l.erledigt), gesamt);
    return { key: `${txt(l.ablauf_id)}#${ganz(l.nr)}#${i}`, farbe: ["gruen", "orange", "rot"].includes(l.farbe) ? l.farbe : "gruen",
      text: `${lesbarerName(l.ablauf_id)} · Schritt ${ganz(l.nr)} · ${fname(l.funktion_id)}`
        + (l.motiv && MOTIV_TEXT[l.motiv] ? ` — ${MOTIV_TEXT[l.motiv]}` : "") + (datum(l.frist) ? ` · Frist ${datum(l.frist)}` : ""),
      erledigt, gesamt, fortschritt: gesamt ? `${erledigt} von ${gesamt} ${gesamt === 1 ? "Schritt" : "Schritten"} erledigt` : "",
      anteil: gesamt ? Math.round((erledigt / gesamt) * 100) : 0 };
  };
  const alle = liste(r.laeufe).map(zeile);
  const prob = alle.filter((x) => x.farbe !== "gruen"); const lauf = alle.filter((x) => x.farbe === "gruen");
  const st = r.status && typeof r.status === "object" && typeof r.status.echt === "boolean" ? r.status : null;
  const status = !st ? "unbekannt" : !st.echt ? "ruht" : st.automatisch === true ? "auto" : "fragt";
  const vor = Array.isArray(r.vorschlaege) ? liste(r.vorschlaege).map((v, i) => ({ key: `${txt(v.tun)}#${txt(v.ablauf_id)}#${i}`,
    text: `${TUN_TEXT[v.tun] || "Vorschlag"}: ${lesbarerName(v.ablauf_id)}${ganz(v.nr) ? ` · Schritt ${ganz(v.nr)}` : ""}` })) : null;
  const anzahl = vor ? Math.max(vor.length, ganz(r.vorschlaege_anzahl)) : 0;
  const anteil = typeof r.im_soll_anteil === "number" && Number.isFinite(r.im_soll_anteil) ? Math.round(r.im_soll_anteil * 100) : null;
  return Object.freeze({
    status, satz: COCKPIT_ALLE_STATUS[status].satz, farbe: COCKPIT_ALLE_STATUS[status].farbe,
    zahlen: { erledigt: ganz(r.heute_erledigt), wartet: typeof meineOffen === "number" && Number.isFinite(meineOffen) && meineOffen >= 0 ? Math.floor(meineOffen) : null, probleme: prob.length },
    profil: QV_PROFIL_TEXT[r.profil] || "",
    gelesen: !(r.gelesen && (r.gelesen.dossiers === false || r.gelesen.aufgaben === false)),
    probleme: prob.slice(0, COCKPIT_ALLE_LISTE), mehrProbleme: Math.max(0, prob.length - COCKPIT_ALLE_LISTE),
    laufen: lauf.slice(0, COCKPIT_ALLE_LISTE), mehrLaufen: Math.max(0, lauf.length - COCKPIT_ALLE_LISTE),
    vorschlaege: vor ? { anzahl, zeilen: vor.slice(0, COCKPIT_ALLE_LISTE), mehr: Math.max(0, anzahl - Math.min(vor.length, COCKPIT_ALLE_LISTE)) } : null,
    imSoll: anteil === null ? "" : `In der Frist erledigt (${ganz(r.fenster_tage) || 90} Tage): ${anteil} %`,
  });
}

// ---- le dépôt : UNE lecture (le serveur est la garde : 55000 clé éteinte, 42501 hors profil) ------------------------------
export const COCKPIT_ALLE_NICHT = "Cockpit des Netzes nicht lesbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison, chargé au premier appel). */
export function _bancCockpitAlleClientSetzen(c) { bancClient = c || null; }
export const cockpitAlleRepository = Object.freeze({
  async teil() {
    let res;
    try {
      if (DEMO && !bancClient) return { fehler: COCKPIT_ALLE_NICHT, code: null };
      const supabase = bancClient || (await import("../../supabase.js")).supabase;
      res = await supabase.rpc("netz_cockpit_teil", {});
    } catch (e) { return fehlerAus(e, COCKPIT_ALLE_NICHT); }
    const { data, error } = res || {};
    // SRV2 (23.12.2026) : sous la clé serveur fix:403_cockpit_1223, un compte sans fonction reçoit { darf: false } au lieu de 403 — le même refus ici
    if (!error && data && data.darf === false) return { fehler: COCKPIT_ALLE_NICHT, code: "42501" };
    return error ? fehlerAus(error, COCKPIT_ALLE_NICHT) : data;
  },
});
