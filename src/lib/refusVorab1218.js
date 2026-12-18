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
//     20261113432760) : projekte/behinderungKandidaten.js#bautagebuchDarf, la même règle déjà posée (N2 13.12) ;
//   · MA_KONTO (team_ma_konto : role mitarbeiter, 20261108203000) : la session est celle d'un Mitarbeiter (drole ou
//     rolle « mitarbeiter », la forme que pose App.jsx — même lecture que freigabe1216.js#maSitzung).
//  « Non » SEULEMENT quand on le sait (table des droits lue, acteur connu) ; sinon l'appel part, le serveur juge.
//  Filet : un refus 42501 d'une de ces lectures est retenu pour la session ; elle n'est plus relancée.
//  À la place de l'appel : le MÊME refus que le serveur (code 42501, « Nicht freigegeben. ») — chaque appelant le
//  traite déjà comme un refus ([] , null, « Dafür fehlt die Berechtigung. ») : l'écran ne change pas.
//  Modules de l'app importés à la demande (aucun cycle au chargement, aucun fichier de plus au démarrage).
// ============================================================
export const REFUS_VORAB_SCHALTER = "fix:refus_vorab_1218";
export const VORAB_TEXT = "Nicht freigegeben.";

const ABGELEHNT = new Set();
let quellenBanc = null;

/** Bancs seulement : { an, geladen, rollen(recht), akteur, bautagebuch } injectés ; null = les vrais. Vide la mémoire. */
export function _refusVorabSetzen(q = null) { quellenBanc = q && typeof q === "object" ? q : null; ABGELEHNT.clear(); }

async function quellen() {
  if (quellenBanc) return quellenBanc;
  const [b, r, k, p] = await Promise.all([import("../data/backendFlag.js"), import("./rechteSpeicher.js"), import("./akteurKarte.js"),
    import("../modules/projekte/behinderungKandidaten.js")]);
  return { an: () => b.schalterAn(REFUS_VORAB_SCHALTER) === true, geladen: r.rechteGeladen, rollen: r.liveRollen, akteur: k.verlaufAkteur,
    bautagebuch: () => p.bautagebuchDarf() };
}

const profileVon = (a) => [a.drole, ...(Array.isArray(a.droles) ? a.droles : [])].map((x) => (x == null ? "" : String(x))).filter(Boolean);
const maSitzung = (a) => !!a && (a.drole === "mitarbeiter" || a.rolle === "mitarbeiter");

/** Un droit de la table vivante porté par un profil du compte : true / false ; null = on ne sait pas. */
function recht(q, name) {
  if (!q.geladen()) return null;
  const r = q.rollen(name); const a = q.akteur();
  if (!Array.isArray(r) || !a || !a.drole) return null;
  return profileVon(a).some((d) => r.includes(d));
}

/** Les règles (même nom que la garde serveur). Chacune rend true / false / null (inconnu). */
export const REGEL = Object.freeze({
  LEITUNG: (q) => recht(q, "sonder.vollzugriff"),
  BAUTAGEBUCH: (q) => q.bautagebuch(),
  MA_KONTO: (q) => { const a = q.akteur(); return a ? maSitzung(a) : null; },
});

const vorabFehler = () => Object.assign(new Error(VORAB_TEXT), { code: "42501", vorab: true });

/** Avant l'appel : lève le refus si la clé est AN et que la règle dit non (ou qu'un refus a été retenu). → an (bool). */
async function pruefen(name, regel) {
  let q = null;
  try { q = await quellen(); } catch { return false; }
  let an = false;
  try { an = q.an() === true; } catch { an = false; }
  if (!an) return false;
  if (ABGELEHNT.has(name)) throw vorabFehler();
  let ja = null;
  try { ja = regel(q); } catch { ja = null; }
  if (ja === false) throw vorabFehler();
  return true;
}

/** Forme « lève » : `ruf()` lève l'erreur du serveur (code 42501). */
export async function vorabRuf(name, regel, ruf) {
  const an = await pruefen(name, regel);
  try { return await ruf(); }
  catch (e) { if (an && e && String(e.code) === "42501") ABGELEHNT.add(name); throw e; }
}

/** Forme « supabase » : `ruf()` = `s.rpc(name, args)`, qui rend { data, error } ; le refus vorab a la même forme. */
export async function vorabRpc(name, regel, ruf) {
  let an = false;
  try { an = await pruefen(name, regel); } catch (e) { return { data: null, error: { code: "42501", message: e.message } }; }
  const res = await ruf();
  if (an && res && res.error && String(res.error.code) === "42501") ABGELEHNT.add(name);
  return res;
}
