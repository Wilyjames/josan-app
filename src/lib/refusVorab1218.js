// ============================================================
//  C25 (18.12.2026) — ERREURS SERVEUR : une LECTURE que le serveur refuserait (42501) ne part plus.
//  Clé `fix:refus_vorab_1218` (fiche docs/schalter/fix-refus-vorab-1218.md), AUS par défaut : AUS = l'appel d'hier, à
//  l'octet, rien n'est retenu.
//  Journaux prod (17–18.12) : bautagebuch_liste 15×, ma_chat_{umfragen,status,termine}_lesen 2× chacun,
//  netz_eskalation_lesen / netz_zwilling_verlauf / netz_profil_verteilung_lesen 1× chacun — tous 403/42501.
//  Les règles sont CELLES DU SERVEUR, relues sur ce que le client sait déjà (aucune lecture de plus) :
//   · LEITUNG (tagesbericht_konto = 'leitung' : hat_recht_fuer(ich, 'sonder.vollzugriff'), 20261124210000) :
//     un profil du compte (drole + droles) porte « sonder.vollzugriff » dans la table vivante des droits ;
//   · BAUTAGEBUCH (bautagebuch_wer = 'buero' : bautagebuch_an ET hat_recht_fuer(ich, 'baustellen.write'),
//     20261113432760) : la règle de projekte/behinderungKandidaten.js#bautagebuchDarf (N2 13.12), sur les mêmes sources ;
//   · MA_KONTO (team_ma_konto : role mitarbeiter, 20261108203000) : la session est celle d'un Mitarbeiter (drole ou
//     rolle « mitarbeiter », la forme que pose App.jsx — même lecture que freigabe1216.js#maSitzung).
//  « Non » SEULEMENT quand on le sait (table des droits lue, acteur connu) ; sinon l'appel part, le serveur juge.
//  Filet : un refus 42501 d'une de ces lectures est retenu pour la session ; elle n'est plus relancée.
//  À la place de l'appel : le MÊME refus que le serveur (code 42501, « Nicht freigegeben. ») — chaque appelant le
//  traite déjà comme un refus ([] , null, « Dafür fehlt die Berechtigung. ») : l'écran ne change pas.
//  SRV1 (23.12.2026, journaux prod 22.–23.12. : arbeitsunfaelle_eigene 64×, verbandbuch_lesen 41×, vertretungsplan 7×, ma_chat_* …) :
//   · la mémoire d'un refus porte le COMPTE (un autre compte au même onglet redemande) et, pour un fil du chat, le FIL
//     (`gegenstand`) : un fil refusé — une conversation neuve n'existe pas encore au serveur — n'éteint plus les autres, et il
//     est redemandé, de plus en plus rarement (30 s, 1 min, 2 min … 30 min au plus) ;
//   · la suppléance donne des droits d'un jour que la table des rôles ne montre pas (rollen_von, 20261217200500) : avant de dire
//     non sur un DROIT, on demande une fois par jour et par compte `meine_vertretung_rechte` ; pas lisible → le serveur juge ;
//   · `warten` : acteur ou droits pas encore connus (démarrage) → on attend au plus 10 s au lieu de demander à l'aveugle.
//  Lectures synchrones de modules purs : clé AUS, l'appel part au même tour qu'hier (aucune attente ajoutée).
// ============================================================
import { readFromKarte } from "./schalterKarte.js";
import { liveRollen, rechteGeladen } from "./rechteSpeicher.js";
import { verlaufAkteur } from "./akteurKarte.js";

export const REFUS_VORAB_SCHALTER = "fix:refus_vorab_1218";
export const VORAB_TEXT = "Nicht freigegeben.";
export const BAUTAGEBUCH_KARTE = "doku:bautagebuch";   // bautagebuch_an (20261113432760) : read_from « doku:bautagebuch » = "an"

export const VERTRETUNG_RECHT_KARTE = "fix:vertretung_recht_1217";   // rollen_von + rôles du profil remplacé (20261217200500)
export const UNFALL_KARTE = "ma:arbeitsunfall";   // arbeitsunfall_an (20261113432240)
const WARTEN_MS = 10000, SCHRITT_MS = 250, FADEN_MS = 30000, FADEN_MAX_MS = 30 * 60000;

const ABGELEHNT = new Map();   // compte|lecture(|fil) → { bis, n }
const VERTRETUNG = new Map();   // compte|jour → Promise<[profil] | null>
let quellenBanc = null;
let bueroLeser = () => null;
/** Le verdict « compte du bureau » (true / false / null), posé par vernetzung/leserRpc.js (bueroKonto) : ce module n'importe pas vernetzung. */
export function vorabBueroSetzen(f) { bueroLeser = typeof f === "function" ? f : () => null; }

/** Bancs seulement : { an, geladen, rollen(recht), akteur, karte } injectés (ou { bautagebuch } pour forcer cette règle) ;
 *  null = les vrais. Vide la mémoire des refus. */
export function _refusVorabSetzen(q = null) { quellenBanc = q && typeof q === "object" ? q : null; ABGELEHNT.clear(); VERTRETUNG.clear(); }

// Modules purs (aucun réseau, aucun magasin) : la carte des clés que backendFlag.js pose (schalterKarte.js), la table
// vivante des droits (rechteSpeicher.js), l'acteur courant (akteurKarte.js). Lus de façon synchrone.
const ECHT = Object.freeze({ an: () => readFromKarte()[REFUS_VORAB_SCHALTER] === "an", geladen: rechteGeladen, rollen: liveRollen,
  akteur: verlaufAkteur, karte: readFromKarte, buero: () => bueroLeser(),
  vertretung: async () => {
    const { supabase } = await import("../supabase.js");
    const { data, error } = await supabase.rpc("meine_vertretung_rechte", {});
    return error || !Array.isArray(data) ? null : data.map((z) => z && z.profil).filter(Boolean).map(String);
  } });
const quellen = () => quellenBanc || ECHT;

const profileVon = (a) => [a.drole, ...(Array.isArray(a.droles) ? a.droles : [])].map((x) => (x == null ? "" : String(x))).filter(Boolean);
/** « Alles lesen » (planspielFassung/direkt/lesesicht.js) : le moteur lit comme la Geschäftsführung, `selbst` garde la personne. Ce que le serveur n'ouvre
 *  PAS par ce droit (20261223149100) se juge sur elle ; ailleurs l'acteur n'a pas de `selbst` et rien ne change. */
const alsPerson = (q) => ({ ...q, akteur: () => { const a = q.akteur(); return a && a.selbst ? { ...a, ...a.selbst } : a; } });
const maSitzung = (a) => !!a && (a.drole === "mitarbeiter" || a.rolle === "mitarbeiter");

/** Un droit de la table vivante porté par un profil du compte : true / false ; null = on ne sait pas. */
function recht(q, name) {
  // MA-2 (23.12.2026) : une session Mitarbeiter ne charge pas la table des droits ; aucun de ces droits de bureau n'est le sien — non, sans demander.
  if (!q.geladen()) return maSitzung(q.akteur()) ? false : null;
  const r = q.rollen(name); const a = q.akteur();
  if (!Array.isArray(r) || !a || !a.drole) return null;
  return profileVon(a).some((d) => r.includes(d));
}

/** La carte des clés est lue et la clé n'est pas « an » : la porte du serveur est fermée. */
function karteAus(q, k) {
  const c = typeof q.karte === "function" ? q.karte() : null;
  return !!c && typeof c === "object" && Object.keys(c).length > 0 && c[k] !== "an";
}

/** Les droits que lit planbar_medizinisch_berechtigt() : la liste du serveur, mot pour mot. */
export const PLANBAR_MEDIZIN_RECHTE = Object.freeze(["plan.anlegen", "schreiben.plan", "lohn.write", "schreiben.lohn", "sonder.lohnsperren_baustelle", "dokumente.medizinisch.select"]);

/** UN de ces droits suffit ; un seul inconnu et aucun oui → on ne sait pas. */
const eins = (q, namen) => { const l = namen.map((r) => recht(q, r)); return l.includes(true) ? true : l.includes(null) ? null : false; };

/** Les règles (même nom que la garde serveur). Chacune rend true / false / null (inconnu). */
export const REGEL = Object.freeze({
  LEITUNG: (q) => recht(q, "sonder.vollzugriff"),
  // même règle que projekte/behinderungKandidaten.js#bautagebuchDarf (N2 13.12), relue ici sur les mêmes sources
  BAUTAGEBUCH: (q) => {
    if (typeof q.bautagebuch === "function") return q.bautagebuch();
    const k = q.karte();
    if (k && typeof k === "object" && Object.keys(k).length && k[BAUTAGEBUCH_KARTE] !== "an") return false;   // carte lue, module éteint
    return recht(alsPerson(q), "baustellen.write");
  },
  // 26.12.2026 (prod, 01:05 : un 403 sur arbeitsunfaelle_eigene) : un compte du BUREAU ouvre l'app du Mitarbeiter. La session y est « mitarbeiter », le
  // compte non, et le serveur juge le compte (profiles.role). `kontoRolle` (App.jsx) le dit ; absente = la session, comme avant.
  MA_KONTO: (q) => { const a = q.akteur(); return a ? maSitzung(a) && (!a.kontoRolle || a.kontoRolle === "mitarbeiter") : null; },
  // SRV1 : verbandbuch_lesen = arbeitsunfall_an ET hat_recht_fuer(ich, 'lesen.verbandbuch') (20261113432240)
  VERBANDBUCH: (q) => (karteAus(q, UNFALL_KARTE) ? false : recht(alsPerson(q), "lesen.verbandbuch")),
  // SRV1 : arbeitsunfaelle_eigene = arbeitsunfall_ich : arbeitsunfall_an ET team_ma_konto (20261113432240)
  //   … et une fiche liée au compte (mitarbeiter_id) : sans elle, `kontoOhneAkte` (App.jsx)
  UNFALL_EIGEN: (q) => (karteAus(q, UNFALL_KARTE) || (q.akteur() || {}).kontoOhneAkte === true ? false : REGEL.MA_KONTO(q)),
  // SRV1 : zwilling_regler_garde / zwilling_leitstand_garde = zwilling_konto_profile non vide (bueroKonto, leserRpc.js)
  BUERO: (q) => (typeof q.buero === "function" ? q.buero() : null),
  // C2-PROFILE13 (23.12.2026) : planbar_medizinisch_berechtigt() (20261106120500) — UN de ces droits suffit
  PLANBAR_MEDIZIN: (q) => eins(q, PLANBAR_MEDIZIN_RECHTE),
  // 23.12.2026 : ma_status_lesen = hat_recht_fuer(ich, 'schreiben.plan') (20261108208100)
  PLAN_SCHREIBEN: (q) => recht(alsPerson(q), "schreiben.plan"),
  // planspiel_tagesberichte_kurz_1223 = tagesbericht_konto() « leitung » (20261223154000), sans l'ouverture « alles lesen »
  TAGESBERICHT_KURZ: (q) => recht(alsPerson(q), "sonder.vollzugriff"),
  // netz_automatik_heute, zwilling_automatik_alle_heute = tagesbericht_ablauf_konto() « leitung » (20261214120100, 20261216110100), sans « alles lesen »
  AUTOMATIK_HEUTE: (q) => recht(alsPerson(q), "sonder.vollzugriff"),
  // lohnkosten_je_baustelle = personalkosten.select OU lohn.select (20261113433299)
  LOHNKOSTEN: (q) => eins(alsPerson(q), ["personalkosten.select", "lohn.select"]),
  // admin-accounts « list » = kontoTor (supabase/functions/admin-accounts/index.ts)
  KONTEN_LISTE: (q) => eins(alsPerson(q), ["sonder.vollzugriff", "sonder.mitarbeiter_einladen", "ansicht.diagnose"]),
});
/** Les règles qui jugent un DROIT de la table : seules celles-là regardent la suppléance du jour. */
const RECHT_REGELN = new Set([REGEL.LEITUNG, REGEL.BAUTAGEBUCH, REGEL.VERBANDBUCH, REGEL.PLANBAR_MEDIZIN, REGEL.PLAN_SCHREIBEN, REGEL.TAGESBERICHT_KURZ, REGEL.AUTOMATIK_HEUTE, REGEL.LOHNKOSTEN, REGEL.KONTEN_LISTE]);

const vorabFehler = () => Object.assign(new Error(VORAB_TEXT), { code: "42501", vorab: true });

const schlafen = (ms) => new Promise((r) => setTimeout(r, ms));
const uhr = (q) => (typeof q.jetzt === "function" ? q.jetzt() : Date.now());
function konto(q) {
  let a; try { a = q.akteur(); } catch { a = null; }
  return a ? [a.drole || a.rolle || "", a.email || a.maId || a.name || ""].join("~") : "";
}
const marke = (q, name, faden) => `${konto(q)}|${name}${faden ? `|${faden}` : ""}`;
function urteil(q, regel) { try { return regel(q); } catch { return null; } }
const gesperrt = (q, k) => { const z = ABGELEHNT.get(k); return !!z && uhr(q) < z.bis; };

/** Un refus 42501 : retenu pour le compte ; pour un fil lu par qui en a le droit (règle « oui »), pour ce fil et un temps. */
function merken(q, name, regel, faden) {
  if (faden && urteil(q, regel) === true) {
    const k = marke(q, name, faden), n = (ABGELEHNT.get(k) || { n: 0 }).n;
    ABGELEHNT.set(k, { n: n + 1, bis: uhr(q) + Math.min(FADEN_MAX_MS, FADEN_MS * 2 ** n) });
  } else ABGELEHNT.set(marke(q, name), { n: 1, bis: Infinity });
}

/** La règle dit non sur un DROIT : la suppléance du jour peut le donner. → true (demander) / false (refus certain). */
async function vertretungDarf(q, regel) {
  const tag = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date(uhr(q)));
  const k = `${konto(q)}|${tag}`;
  if (!VERTRETUNG.has(k)) VERTRETUNG.set(k, Promise.resolve().then(q.vertretung).then((l) => (Array.isArray(l) ? l : null), () => null));
  const profile = await VERTRETUNG.get(k);
  if (!profile) { VERTRETUNG.delete(k); return true; }   // pas lisible : le serveur juge
  if (!profile.length) return false;
  const a = q.akteur() || {}, plus = (x) => ({ ...x, droles: [...(Array.isArray(x.droles) ? x.droles : []), ...profile] });
  return urteil({ ...q, akteur: () => ({ ...plus(a), ...(a.selbst ? { selbst: plus(a.selbst) } : {}) }) }, regel) !== false;
}
const vertretungFragen = (q, regel) => RECHT_REGELN.has(regel) && typeof q.vertretung === "function" && typeof q.karte === "function"
  && (q.karte() || {})[VERTRETUNG_RECHT_KARTE] === "an" && !maSitzung(q.akteur());

/** Une demande faite D'AVANCE (planspielFassung, vorratTor.js) : part-elle ? Clé AUS → oui, comme hier. Droits pas encore lus → `sonst`. Aucune lecture. */
export function vorabOffen(regel, sonst = true) {
  const q = quellen();
  try { if (q.an() !== true) return true; } catch { return true; }
  const u = urteil(q, regel); return u === null ? sonst : u;
}

/** Avant l'appel. → false : clé AUS (l'appel d'hier part au même tour) ; true : demander ; une promesse : demander après elle.
 *  Lève le refus si la règle dit non (ou qu'un refus est retenu). */
function pruefen(name, regel, { gegenstand = null, warten = false } = {}) {
  const q = quellen();
  let an;
  try { an = q.an() === true; } catch { an = false; }
  if (!an) return false;
  const jetzt = () => {
    if (gesperrt(q, marke(q, name)) || (gegenstand && gesperrt(q, marke(q, name, gegenstand)))) throw vorabFehler();
    if (urteil(q, regel) !== false) return true;
    if (!vertretungFragen(q, regel)) throw vorabFehler();
    return vertretungDarf(q, regel).then((ja) => { if (!ja) throw vorabFehler(); return true; });
  };
  if (!warten || urteil(q, regel) !== null) return jetzt();
  return (async () => {
    const pause = q.schlafen || schlafen;
    for (let i = 0; i < WARTEN_MS / SCHRITT_MS && urteil(q, regel) === null; i++) await pause(SCHRITT_MS);
    return jetzt();
  })();
}

/** Forme « lève » : `ruf()` lève l'erreur du serveur (code 42501). `opt` : { gegenstand (l'id du fil), warten }. */
export function vorabRuf(name, regel, ruf, opt = {}) {
  let an;
  try { an = pruefen(name, regel, opt); } catch (e) { return Promise.reject(e); }
  if (!an) return ruf();   // AUS (ou clé illisible) : la promesse d'hier, telle quelle
  const los = () => Promise.resolve(ruf()).then((r) => { fadenFrei(name, opt.gegenstand); return r; },
    (e) => { if (e && String(e.code) === "42501") merken(quellen(), name, regel, opt.gegenstand); throw e; });
  return an === true ? los() : an.then(los);
}
/** Le fil répond : son attente repart de zéro. */
function fadenFrei(name, faden) { if (faden) ABGELEHNT.delete(marke(quellen(), name, faden)); }

/** C2-VITESSE-SERVEUR (23.12.2026) : josan_lernen_garde — le profil demandé est l'un des profils DU COMPTE. Une vue empruntée (la direction dans l'app d'un
 *  Mitarbeiter) demande pour « mitarbeiter » : refus certain. Vrai seulement si la clé est « an » et l'acteur connu. */
export function fremdesProfil(profil) {
  const q = quellen();
  try { if (q.an() !== true) return false; const a = q.akteur(); return !!a && !!a.drole && !maSitzung(a) && !profileVon(a).includes(String(profil)); } catch { return false; }
}

/** Forme « supabase » : `ruf()` = `s.rpc(name, args)`, qui rend { data, error } ; le refus vorab a la même forme. */
export function vorabRpc(name, regel, ruf, opt = {}) {
  const nein = (e) => ({ data: null, error: { code: "42501", message: e.message, vorab: true } });
  let an;
  try { an = pruefen(name, regel, opt); } catch (e) { return Promise.resolve(nein(e)); }
  if (!an) return ruf();   // AUS : l'appel d'hier, tel quel
  const los = () => Promise.resolve(ruf()).then((res) => { if (res && res.error && String(res.error.code) === "42501") merken(quellen(), name, regel, opt.gegenstand); return res; });
  return an === true ? los() : an.then(los, nein);
}
