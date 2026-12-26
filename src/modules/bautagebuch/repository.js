// ============================================================
//  T48 · BAUTAGEBUCH — LA PORTE CLIENT. Le serveur (20261113432760) porte tout : le schalter,
//  qui écrit (Sakra de CETTE Schicht, ou bureau baustellen.write), la Baustelle (lue dans le plan),
//  la forme, la correction gardée, la libération par élément. Ce fichier appelle les RPC.
//
//  HORS LIGNE — le modèle K1-OFFLINE déjà corrigé (Krankmeldung 02-H3, Nachweis ba-04) :
//   · la saisie ne se perd pas : sans réseau, l'entrée reste sur l'appareil (brouillon par Schicht,
//     le dernier remplace le précédent) et part à la reconnexion (`online`, ou au prochain montage) ;
//   · le binaire n'attend pas (n°416) : une photo prise sans réseau n'est PAS mise en file ;
//     l'écran dit « Fotos nachreichen » ;
//   · un refus du serveur au rejeu n'est jamais avalé : l'entrée passe « abgelehnt » sur l'appareil,
//     avec le motif du serveur, et l'écran le dit.
//  La Meldung de chaque Behinderung (décision ③) part APRÈS l'accord du serveur, d'après ce que le
//  serveur dit NOUVEAU (`neue_behinderungen`), avec un id fixe : un rejeu ne sonne pas deux fois.
// ============================================================
import { istNetzAusfall, rpcPanne } from "../../lib/netzAusfall.js";
import { notificationsRepository } from "../notifications/repository.js";
import { OHNE_NETZ_TEXT, eintragFehler, behinderungMeldung } from "./logic.js"; import { vorabRuf, REGEL } from "../../lib/refusVorab1218.js";
import { gesteHoechstens } from "../../lib/storage.js"; import { schalterWertGemerkt } from "../../lib/schalterKarte.js"; import { eintragVereinen, gleicherEintrag } from "./zusammen1224.js"; import { zweiGeraeteAn } from "../../lib/zweiGeraete1224.js";

let bancClient = null;
export function _bancClientSetzen(c) { bancClient = c || null; }

async function rpc(name, args) {
  const supabase = bancClient || (await import("../../supabase.js")).supabase;
  let res;
  try { res = await supabase.rpc(name, args); }
  catch (e) { if (istNetzAusfall(e)) throw Object.assign(new Error(OHNE_NETZ_TEXT), { ohneNetz: true }); throw e; }
  const { data, error } = res || {};
  if (error) {
    if (istNetzAusfall(error) || rpcPanne(res)) throw Object.assign(new Error(OHNE_NETZ_TEXT), { ohneNetz: true, code: error.code || null });
    throw Object.assign(new Error(error.message || "Nicht gespeichert"), { code: error.code || null });
  }
  return data;
}

// ---- le brouillon de l'appareil ----
export const AUSSTEHEND_LAGER = "bautagebuch:ausstehend";
export const ABGELEHNT_LAGER = "bautagebuch:abgelehnt";
const hoerer = new Set();
// Les deux magasins sont nommés par leur constante à chaque accès (le relevé des clés locales, praefixliste…, lit le code).
function roh(k) { if (typeof localStorage === "undefined") return null; return k === ABGELEHNT_LAGER ? localStorage.getItem(ABGELEHNT_LAGER) : localStorage.getItem(AUSSTEHEND_LAGER); }
function lesen(k) { try { const v = JSON.parse(roh(k) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } }
function schreibenLager(k, l) { try { if (typeof localStorage !== "undefined") { if (k === ABGELEHNT_LAGER) localStorage.setItem(ABGELEHNT_LAGER, JSON.stringify(l)); else localStorage.setItem(AUSSTEHEND_LAGER, JSON.stringify(l)); } } catch { /* appareil plein : l'écran garde la saisie */ } for (const h of hoerer) { try { h(); } catch { /* un écran fermé */ } } }
export const ortSchluessel = (o) => `${o.weekTag}|${o.block}|${o.tag}`;
// FAUTE-BTB-01 (audit 12.11.2026) — LA FILE PORTE SON COMPTE (la règle R24 de la file « ausstand: ») :
// l'appareil peut changer de compte. Chaque entrée porte le compte connecté à l'écriture ; seul ce
// compte la voit, la rejoue ou la remplace ; celles d'un autre compte restent, ni envoyées ni effacées.
function kontoJetzt() {
  try { return (typeof window !== "undefined" && window.storage && typeof window.storage.kontoId === "function" && window.storage.kontoId()) || null; } catch { return null; }
}
const meins = (x) => !!x && (x.konto || null) === kontoJetzt();
const alleAusstehend = () => lesen(AUSSTEHEND_LAGER);
const alleAbgelehnt = () => lesen(ABGELEHNT_LAGER);
export const ausstehend = () => alleAusstehend().filter(meins);
export const abgelehnt = () => alleAbgelehnt().filter(meins);
export function aufAenderung(fn) { hoerer.add(fn); return () => hoerer.delete(fn); }
export function abgelehntVerstanden(schluessel) { schreibenLager(ABGELEHNT_LAGER, alleAbgelehnt().filter((x) => !(meins(x) && x.schluessel === schluessel))); }

async function meldungenSenden(r) {
  for (const b of (r && r.neue_behinderungen) || []) {
    try { await notificationsRepository.sende(behinderungMeldung(r, b)); } catch (e) { console.warn("[bautagebuch] Meldung", e); }
  }
}

// MA-3 · F2 (24.12.2026, ma:zwei_geraete_1224) — le serveur remplace champ par champ : on relit donc l'entrée avant l'envoi et on
// réunit (zusammen1224.js). `basis` = ce que la feuille montrait à l'ouverture ; `vorher` = les envois de CET appareil restés sans réponse.
const vereint = new Map();   // Schicht → { verworfen } : ce que la feuille dit après une réunion (tant que l'app est ouverte)
export const vereintHinweis = (schluessel) => vereint.get(`${kontoJetzt()}|${schluessel}`) || null;
const RUNDEN = 6;   // autant de fois qu'un autre téléphone peut passer devant entre ma lecture et mon envoi
function vereinen(x, dort) {
  const eigen = (x.vorher || []).find((v) => gleicherEintrag(v, dort));
  const v = eintragVereinen(eigen || x.basis, x.eintrag, dort, { meinsNeuer: !(dort && Date.parse(dort.geaendert_am) > Date.parse(x.ts)) });
  x.vereint = v.zusammen ? { verworfen: v.verworfen } : null;
  return v.eintrag;
}
/** Le serveur n'écrit que si l'entrée est encore celle qu'on a lue (20261224011400) ; sinon il rend la sienne, on réunit et on renvoie. */
async function schreiben(x) {
  const p = (eintrag) => ({ p_id: x.id, p_week: x.weekTag, p_bi: x.block, p_d: x.tag, p_eintrag: eintrag });
  if (!zweiGeraeteAn()) return rpc("bautagebuch_schreiben", p(x.eintrag));
  let dort = await rpc("bautagebuch_schicht_lesen", { p_week: x.weekTag, p_bi: x.block, p_d: x.tag });
  for (let n = 0; n < RUNDEN; n += 1) {
    const eintrag = vereinen(x, dort); let r;
    try { r = await rpc("bautagebuch_schreiben_stand", { ...p(eintrag), p_stand: (dort && dort.geaendert_am) || null }); }
    catch (e) { if (!e || !["PGRST202", "42883"].includes(e.code)) throw e; return rpc("bautagebuch_schreiben", p(eintrag)); }   // migration pas encore posée : la porte d'hier
    if (!r || r.veraltet !== true) return r;
    dort = r.eintrag || null;
  }
  throw Object.assign(new Error(OHNE_NETZ_TEXT), { ohneNetz: true });   // toujours devancé : la feuille attend et repart seule, rien n'est remplacé
}
const vereintMerken = (x) => { const k = `${x.konto || null}|${ortSchluessel(x)}`; if (x.vereint) vereint.set(k, x.vereint); else vereint.delete(k); };

async function einmalSenden(x) {
  const r = await schreiben(x);
  vereintMerken(x);
  await meldungenSenden(r);
  return r;
}

export const bautagebuchRepository = Object.freeze({
  /** Sakra ou bureau : écrire la journée de la Schicht `{ weekTag, block, tag }`.
   *  → `{ gespeichert: true, eintrag }`, ou `{ gespeichert: false, wartet: true }` sans réseau. Un refus lève. */
  async speichern({ id, weekTag, block, tag, eintrag, basis = null }) {
    const f = eintragFehler(eintrag);
    if (f) throw new Error(f);
    const x = { id, weekTag, block, tag, eintrag, ts: new Date().toISOString(), konto: kontoJetzt(), ...(basis ? { basis } : {}) };
    const ortK = ortSchluessel(x);   // pas « k » : le relevé des clés locales (praefixliste…) lirait « k » de getItem(k) comme ce template
    const alt = alleAusstehend().find((y) => meins(y) && ortSchluessel(y) === ortK);
    if (alt) { x.vorher = [...(alt.vorher || []), alt.eintrag].slice(-5); if (alt.basis) x.basis = alt.basis; else delete x.basis; }
    if (vorabAn()) return zuerstGelegt(x, alt);   // Z3 26.12 : d'abord sur l'appareil (fin du fichier)
    try {
      const r = await einmalSenden(x);
      schreibenLager(AUSSTEHEND_LAGER, alleAusstehend().filter((y) => !(meins(y) && ortSchluessel(y) === ortK)));
      return { gespeichert: true, eintrag: r };
    } catch (e) {
      if (!e || !e.ohneNetz) throw e;
      schreibenLager(AUSSTEHEND_LAGER, [...alleAusstehend().filter((y) => !(meins(y) && ortSchluessel(y) === ortK)), x]);
      wacheStarten(); return { gespeichert: false, wartet: true };
    }
  },
  /** Le rejeu : chaque brouillon part ; sans réseau on s'arrête ; un refus passe « abgelehnt ». */
  async ausstehendeSenden() {
    let gesendet = 0, abgelehntN = 0;
    for (const x of ausstehend()) { if (fliegt.has(x.ts)) continue;   // son propre envoi est encore en route
      try {
        await einmalSenden(x);
        gesendet += 1;
        schreibenLager(AUSSTEHEND_LAGER, alleAusstehend().filter((y) => !(meins(y) && ortSchluessel(y) === ortSchluessel(x) && y.ts === x.ts)));
      } catch (e) {
        if (e && e.ohneNetz) break;
        abgelehntN += 1;
        schreibenLager(AUSSTEHEND_LAGER, alleAusstehend().filter((y) => !(meins(y) && ortSchluessel(y) === ortSchluessel(x) && y.ts === x.ts)));
        schreibenLager(ABGELEHNT_LAGER, [...alleAbgelehnt().filter((y) => !(meins(y) && y.schluessel === ortSchluessel(x))),
          { schluessel: ortSchluessel(x), grund: (e && e.message) || "Nicht gespeichert", eintrag: x.eintrag, ts: x.ts, konto: x.konto || null }]);
      }
    }
    return { gesendet, abgelehnt: abgelehntN, offen: ausstehend().length };
  },
  /** Sakra ou bureau : l'entrée du jour de cette Schicht (null s'il n'y en a pas encore). */
  schichtLesen: ({ weekTag, block, tag }) => rpc("bautagebuch_schicht_lesen", { p_week: weekTag, p_bi: block, p_d: tag }),
  /** Bureau : les entrées d'une période (ISO von/bis). */
  liste: (von, bis) => vorabRuf("bautagebuch_liste", REGEL.BAUTAGEBUCH, () => rpc("bautagebuch_liste", { p_von: von, p_bis: bis }), { warten: true }).then((l) => (Array.isArray(l) ? l : [])),
  /** Bureau : libérer ou retirer un élément pour l'Auftraggeber. */
  freigeben: (id, schluessel, frei) => rpc("bautagebuch_freigeben", { p_id: id, p_schluessel: schluessel, p_frei: !!frei }),
});

let wacheAn = false;
/** Une fois par appareil : la reconnexion renvoie les brouillons. */
export function wacheStarten() {
  if (wacheAn || typeof window === "undefined" || !window.addEventListener) return;
  wacheAn = true;
  window.addEventListener("online", () => { bautagebuchRepository.ausstehendeSenden().catch((e) => console.warn("[bautagebuch] rejeu", e)); });
  if (ausstehend().length && !(typeof navigator !== "undefined" && navigator.onLine === false))
    bautagebuchRepository.ausstehendeSenden().catch((e) => console.warn("[bautagebuch] rejeu", e));
}
export function _wacheZuruecksetzen() { wacheAn = false; }

/** Dokumentation › Einsatzleitung : les entrées de la période pour le livre. AUS → [] sans requête.
 *  Un profil sans baustellen.write (Lohn, qui lit la Durchführung par le même lecteur) : [] — ce
 *  livre-là ne porte pas le Bautagebuch. Toute autre chute (réseau) se DIT : pas de pièce
 *  silencieusement vide (parcours 088-1). */
export async function eintraegeFuerDoku(spanne, { an = null } = {}) {
  const { schalterAn } = await import("../../data/backendFlag.js");
  const { BAUTAGEBUCH_SCHALTER } = await import("./logic.js");
  if (!(an == null ? schalterAn(BAUTAGEBUCH_SCHALTER) : an)) return [];
  try { return await bautagebuchRepository.liste(String(spanne.von).slice(0, 10), String(spanne.bis).slice(0, 10)); }
  catch (e) {
    if (e && e.code === "42501") return [];
    throw new Error(`Nicht gelesen: Bautagebuch — ${(e && e.message) || "ohne diese Daten wird keine Dokumentation erstellt"}`, { cause: e });
  }
}

// ---- Z3 26.12.2026 · netz:nicht_warten_1226 — D'ABORD SUR L'APPAREIL. Mesuré : réseau muet (« en ligne », rien ne répond), la feuille disait « Wird gespeichert … »
//  30 s ; l'app fermée pendant ce temps, la journée écrite n'était nulle part. Ici : la feuille est gardée AVANT l'envoi, sans rien dire ; sans réponse au bout de
//  2,5 s, la feuille dit la vérité (« wartet ») et l'envoi continue. Un nouvel essai part de temps en temps, même si le téléphone se croit en ligne.
//  Un refus rend la main comme hier ; arrivé trop tard pour la feuille, il se range parmi les refus, avec son motif.
const fliegt = new Set();   // `ts` des feuilles dont l'envoi est en route dans CETTE page
function vorabAn() { try { return schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { return false; } }
const ohneOrt = (x) => alleAusstehend().filter((y) => !(meins(y) && ortSchluessel(y) === ortSchluessel(x)));
const nurDiese = (x) => alleAusstehend().filter((y) => !(meins(y) && ortSchluessel(y) === ortSchluessel(x) && y.ts === x.ts));
const leise = (l) => { try { if (typeof localStorage !== "undefined") localStorage.setItem(AUSSTEHEND_LAGER, JSON.stringify(l)); } catch { /* appareil plein : la feuille garde la saisie */ } };
async function zuerstGelegt(x, alt) {
  let zuSpaet = false; leise([...ohneOrt(x), x]); fliegt.add(x.ts);
  const flug = einmalSenden(x).then(
    (r) => { schreibenLager(AUSSTEHEND_LAGER, nurDiese(x)); return { gespeichert: true, eintrag: r }; },
    (e) => {
      if (e && e.ohneNetz) { schreibenLager(AUSSTEHEND_LAGER, alleAusstehend()); return { gespeichert: false, wartet: true }; }
      const da = nurDiese(x).length !== alleAusstehend().length;   // une feuille plus récente a pris la place : on n'y touche pas
      if (da) schreibenLager(AUSSTEHEND_LAGER, zuSpaet || !alt ? nurDiese(x) : [...nurDiese(x), alt]);
      if (!zuSpaet) throw e;
      schreibenLager(ABGELEHNT_LAGER, [...alleAbgelehnt().filter((y) => !(meins(y) && y.schluessel === ortSchluessel(x))), { schluessel: ortSchluessel(x), grund: (e && e.message) || "Nicht gespeichert", eintrag: x.eintrag, ts: x.ts, konto: x.konto || null }]);
      return { gespeichert: false, wartet: false };
    }).finally(() => fliegt.delete(x.ts));
  const r = await gesteHoechstens(flug, null);
  if (r && r.gespeichert) return r;
  if (!r) { zuSpaet = true; schreibenLager(AUSSTEHEND_LAGER, alleAusstehend()); }
  wacheStarten(); taktStarten(); return { gespeichert: false, wartet: true };
}
let takt = null;
/** Tant qu'une feuille attend : un essai toutes les 30 s. L'événement « online » n'arrive jamais quand le réseau se tait sans tomber. */
function taktStarten() {
  if (takt || !ausstehend().length) return;
  takt = setTimeout(async () => { takt = null; try { await bautagebuchRepository.ausstehendeSenden(); } catch (e) { console.warn("[bautagebuch] rejeu", e); } taktStarten(); }, 30000);
}
