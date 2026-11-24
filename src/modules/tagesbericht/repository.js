// ============================================================
//  TAGESBERICHT — LA PORTE CLIENT (lot A3, 24.11.2026, SUIVI 1065n).
//  Le serveur (20261124210000_tagesbericht_basis.sql) porte tout : l'interrupteur, qui lit et
//  qui écrit, les tâches permises, la version, « nachgetragen ». Ce fichier appelle ses RPC
//  (contrat §2), sur le modèle de bautagebuch/repository.js.
//
//  CE QUE REND CHAQUE MÉTHODE : la forme du serveur (Bericht, Tag, Team, Stamm, { angewendet }),
//  ou, sur un refus, `{ fehler, code }` — jamais une exception :
//    · `fehler` : le message allemand du serveur (22023 « saisie invalide », 42501, 40001), à
//      montrer tel quel ; un texte générique quand le serveur n'en dit rien de lisible ;
//    · `code`   : le SQLSTATE (null sans réponse du serveur). 40001 (« Ein anderes Gerät war
//      schneller — bitte neu laden ») est rendu TEL QUEL : l'écran recharge, il n'écrase jamais ;
//    · `ohneNetz: true` quand la requête n'a reçu aucune réponse (rien n'est mis en file : un
//      rapport se réécrit, il ne part pas en différé).
//  `istFehler(r)` dit lequel des deux est revenu.
//
//  DÉMO : sous le mode démo de la maison (DEMO de lib/storage.js, ou le harnais ?demo= / ?dev=
//  en DEV), aucune requête ne part — demo.js répond, aux mêmes formes, avec les mêmes règles.
//  Une panne simulée en démo (`demoStoerungSetzen`, ou `?tb_fehler=42501|40001|offline`) est
//  rendue ici exactement comme le serveur ou le réseau la rendraient.
//  PAIE : aucun lien (aucun import de lohn/, abwesenheit/, zeitbefund/, du Stundenzettel).
// ============================================================
import { DEMO } from "../../lib/storage.js";
import { harnischOhneNetz } from "../../lib/demoWeltNetz.js";
import { istNetzAusfall } from "../../lib/netzAusfall.js";
import { demoTagesbericht, demoStoerung } from "./demo.js";

export const KONFLIKT_CODE = "40001";
export const OHNE_NETZ_TEXT = "Keine Verbindung — bitte später erneut versuchen.";
const GELESEN_NICHT = "Tagesbericht konnte nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
const KONFLIKT_TEXT = "Ein anderes Gerät war schneller — bitte neu laden";
const KEIN_RECHT_TEXT = "Keine Berechtigung";
// Les messages que Postgres ou PostgREST écrivent eux-mêmes (anglais) : jamais montrés tels quels.
const TECHNIK = /^(permission denied|function .* does not exist|could not find|invalid input syntax|new row violates|null value in column|duplicate key|JWT|relation .* does not exist)/i;

/** Vrai si `r` est un refus `{ fehler, code }` (et non une donnée du serveur). */
export const istFehler = (r) => !!r && typeof r === "object" && !Array.isArray(r) && typeof r.fehler === "string";

/** Le mode démo de la maison est-il actif ? (relu à chaque appel : la bascule se fait dans la page) */
export function demoAktiv() {
  try { return !!DEMO || harnischOhneNetz(); } catch { return !!DEMO; }
}

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison, chargé au premier appel). */
export function _bancClientSetzen(c) { bancClient = c || null; }

/** Un refus du serveur (ou une chute du réseau) → `{ fehler, code }`. */
export function fehlerAus(error, generisch = GELESEN_NICHT) {
  if (istNetzAusfall(error)) return { fehler: OHNE_NETZ_TEXT, code: (error && error.code) || null, ohneNetz: true };
  const code = error && error.code != null && String(error.code) !== "" ? String(error.code) : null;
  const roh = error && typeof error.message === "string" ? error.message.trim() : "";
  const lesbar = roh && !TECHNIK.test(roh) ? roh : "";
  if (code === KONFLIKT_CODE) return { fehler: lesbar || KONFLIKT_TEXT, code };
  if (code === "42501") return { fehler: lesbar || KEIN_RECHT_TEXT, code };
  if (code === "22023") return { fehler: lesbar || generisch, code };
  // P0001 (raise sans code) : le message est celui d'une RPC de la maison ; le reste (PGRST…, 42883) reste générique.
  if (code === "P0001" && lesbar) return { fehler: lesbar, code };
  return { fehler: generisch, code };
}

/** Un appel au serveur. Chaque méthode écrit `supabase.rpc("tagesbericht_…", …)` avec le nom EN LITTÉRAL :
 *  les relevés de la maison (appels rpc contre les migrations, audits de portes) le lisent dans le code. */
async function aufruf(generisch, rufen) {
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) {
    return fehlerAus(e, generisch);
  }
  const { data, error } = res || {};
  if (error) return fehlerAus(error, generisch);
  return data;
}

/** Démo : la panne simulée (demo.js, `demoStoerung`) rendue comme le serveur la rendrait, ou null. */
export function demoStoerungAntwort(art, { schreibt = false } = {}) {
  if (art === "offline") return { fehler: OHNE_NETZ_TEXT, code: null, ohneNetz: true };
  if (art === "42501") return { fehler: "Keine Berechtigung — der Tagesbericht gehört zu einem Büro-Konto", code: "42501" };
  if (art === KONFLIKT_CODE && schreibt) return { fehler: KONFLIKT_TEXT, code: KONFLIKT_CODE };
  return null;
}
/** Démo : le magasin répond (copie), en asynchrone comme la porte réelle. */
const demo = (fn, art = {}) => Promise.resolve().then(() => demoStoerungAntwort(demoStoerung(), art) || fn());

/** Le jour envoyé : seulement les champs du contrat ; un texte vide vaut null. */
export function tagNutzlast(tag) {
  const t = tag && typeof tag === "object" ? tag : {};
  const text = (v) => { if (v == null) return null; const s = String(v); return s.trim() === "" ? null : s; };
  const leer = (v) => (v == null || String(v).trim() === "" ? null : v);
  return {
    status: leer(t.status),
    von: leer(t.von),
    bis: leer(t.bis),
    eintraege: (Array.isArray(t.eintraege) ? t.eintraege : []).map((e) => ({
      thema_id: e && e.thema_id != null ? e.thema_id : null,
      erledigt: text(e && e.erledigt),
      geplant: text(e && e.geplant),
      zielbezug: text(e && e.zielbezug),
    })),
  };
}

export const tagesberichtRepository = Object.freeze({
  /** Le rapport d'une période (≤ 400 jours) : le sien (`profil` null), ou celui d'un autre (GF). → Bericht */
  lesen({ profil = null, von, bis } = {}) {
    if (demoAktiv()) return demo(() => demoTagesbericht().lesen({ profil, von, bis }));
    return aufruf(GELESEN_NICHT, (supabase) => supabase.rpc("tagesbericht_lesen", { p_profil: profil || null, p_von: von, p_bis: bis }));
  },
  /** Écrire SON jour. `version` = la version lue (null pour un jour neuf). → Tag (version neuve) */
  tagSchreiben({ datum, tag, version = null } = {}) {
    const p_tag = tagNutzlast(tag);
    const p_version = version == null ? null : Number(version);
    if (demoAktiv()) return demo(() => demoTagesbericht().tagSchreiben({ datum, tag: p_tag, version: p_version }), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_tag_schreiben", { p_datum: datum, p_tag, p_version }));
  },
  /** Le tableau d'équipe (GF). → Team */
  team({ von, bis } = {}) {
    if (demoAktiv()) return demo(() => demoTagesbericht().team({ von, bis }));
    return aufruf(GELESEN_NICHT, (supabase) => supabase.rpc("tagesbericht_team", { p_von: von, p_bis: bis }));
  },
  /** Le référentiel entier (GF). → Stamm */
  stammLesen() {
    if (demoAktiv()) return demo(() => demoTagesbericht().stammLesen());
    return aufruf("Stammdaten des Tagesberichts konnten nicht geladen werden.", (supabase) => supabase.rpc("tagesbericht_stamm_lesen", {}));
  },
  /** Tenir le référentiel (GF) : 1 à 500 opérations, tout ou rien. → { angewendet: n } */
  stammSchreiben(ops) {
    if (!Array.isArray(ops) || ops.length === 0 || ops.length > 500) return Promise.resolve({ fehler: "Eingabe ungültig — 1 bis 500 Änderungen", code: "22023" });
    if (demoAktiv()) return demo(() => demoTagesbericht().stammSchreiben(ops));
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_stamm_schreiben", { p_ops: ops }));
  },
});
