// ============================================================
//  Repository chat par Schicht (PLAN-V2 §2.8, §7-P6). Un fil par Schicht
//  (groupe = équipe) + fils privés entre collègues d'un même Schicht.
//
//  Backends :
//    'kv'     → clés state à PART, coexistent avec les clés v1 (RÉTROCOMPAT :
//               state:msgs — le fil MA↔Disposition — reste INTACT et géré par
//               le legacy ; ce module n'y touche jamais). Un store par fil :
//               `chat:konv:{konvId}` = { messages:[…] } (append-only borné).
//    'tables' → konversationen / nachrichten / konversation_teilnehmer via
//               supabase-js (RLS = participants ; §2.8). Le konvId d'un Schicht
//               est l'uuid résolu depuis schicht_id.
//  Mode DÉMO : backend 'kv' EN MÉMOIRE (sGet/sSet → MEM), seedé par
//  seedeDemoChat(data) — même convention que le Sakra-Kanal (ln/kanalRepository).
// ============================================================
import { sGet, sGetViele, sSet, DEMO, seriellesRepository, sSeriell, sChatBilanz, aufSchreiben, frischGelesen } from "../../lib/storage.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js"; import { verschiebenAnkuendigen } from "./verschiebenAnkuendigen.js";   // H3 (06.11.2026) : fin du fichier
import { torWache } from "../../lib/torwache.js";   // hotfix 15.11 : imFlugLesen retiré (plan:index / plan:week passent par la passe de lecture)
import { queryClient } from "../../data/queryClient.js";
import { backendFuer, chatBilanzServer } from "../../data/backendFlag.js"; import { nachAbschlussOffen } from "./nachAbschluss.js";   // T11
import { baueChatNachricht, sortNachrichten, chatBilanz, maBaustellen, direktKonvId,
  darfSenden, konvArchiviert, nachrichtLeer,
  // 04.09.2026 — ronde ABC : l'écran Dispo du fil de Schicht (S61).
  darfDispoChatSchreiben,
  // 04.09.2026 - R6 : la fenetre des 30 minutes que l'ecran PROMET.
  darfBearbeiten, BEARBEITEN_FENSTER_MIN,
  // 04.09.2026 (20 h 05) — la cloche centrale du fil : QUI est prévenu, et
  // sur QUEL genre de fil (jamais le privé).
  dispoChatRollen, istBaustellenFaden,
  // 12.10.2026 · n°485 (constat VT2609 n°27) — les AUTRES fils du même
  // chantier, là où dorment les messages écrits avant la fusion.
  baustelleFragmentIds , abteilungChatRolleFehler, vonNameAnzeige } from "./logic.js";
import { istAbteilungFaden, abteilungEmpfaenger, abteilungAusKonvId, darfAbteilungChat, CHAT_ABTEILUNGEN, abteilungKonvId, abteilungNamensKonflikte } from "./logic.js"; import { chatAbteilungenLesen } from "./abteilungLesen.js";   import { abteilungGesteVerboten } from "./abteilungGesten.js";   /* 17.11 komm:alle_sehen (AUS) ; e19b 17.11 (AUS) */
// 07.10.2026 · Q5 — le fil attaché au fait délégué. Sa logique est PURE et
// vit à part : la porte pose exactement la même question que l'écran.
import { istFaktFaden, darfFaktFadenSchreiben, faktFadenRollen } from "./faktFaden.js";
// 24.10.2026 · LOT T10 — « qui est en face » sur un fil privé. Lecture PURE
// (l'id du fil + le registre des Mitarbeiter), testable sans magasin : la
// porte l'appelle, elle ne la recopie pas (doctrine S-072).
import { istPrivatFaden, privatEmpfaenger } from "./privatEmpfaenger.js"; import { raeumeNachrichtGlocken, ruecknahmeGlockeAn } from "./ruecknahmeGlocken.js"; import { laeuteBearbeitung, bearbeitungGlockeAn } from "./bearbeitungGlocke.js";   // n°146 : ✎ corrige ses cloches (clé AUS)
// 04.09.2026 (20 h 05) — PROPRIETAIRE : « les profils ne reçoivent pas de
// notifications centrales quand ils reçoivent les messages ». Les payloads de
// la cloche se fabriquent en UN seul endroit, pur et testable sans React : ce
// module n'en construit plus aucun lui-même (deux fabriques sur le même fait
// finissent par diverger — n°268/269).
import { chatNachrichtNotifs, chatNotifIdsFuerKanal,
  CHAT_NACHRICHT_TYP } from "../notifications/ereignisse.js";
import { slug, clean, gleicherName } from "../../lib/format.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
// 03.09.2026 — le journal universel (n°158) : envoi et déplacement de fils
// s'y inscrivent. Le module n'y écrivait rien jusqu'ici.
import { logEreignis } from "../../lib/verlauf.js"; import "./kanalWarten.js"; /* MA-TELEFON 23.12 : le rejeu écoute dès le départ */
import { kommWelt } from "../../lib/demo/kommWelt.js"; import { paletteLaden } from "../maTeamB1/paletteLaden.js";   // V-03 (rev-chat) : import DYNAMIQUE sous DEV, comme gruppen.js   // 08.11 KOMM-DESIGN-3 : monde « komm » (DEV seulement)

export const CHAT_KONV_KEY = (konvId) => "chat:konv:" + konvId;
export const chatQK = (konvId) => ["chat", konvId];
const CHAT_MAX = 300; // borne de rétention KV par fil

export function chatBackend() {
  if (DEMO) return "kv"; // démo = KV en mémoire (seedé)
  return backendFuer("chat"); // levier local OU d'équipe (System-Health)
}

function invalidate(konvId) {
  try {
    queryClient.invalidateQueries({ queryKey: chatQK(konvId) });
    // Les badges non-lus (useSchichtUnread, queryKey ["chat-unread", …]) doivent
    // suivre CHAQUE senden/alsGelesen — sinon ils restent figés après lecture.
    queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
    // 12.09.2026 — le courrier des Abteilungen : la boîte de la Disposition et
    // la liste de l'homme se relisent au même instant que le fil. Sans cela,
    // elles attendraient le balayage global et l'écran mentirait quinze
    // secondes (n°39).
    queryClient.invalidateQueries({ queryKey: ["chat-abt-ma"] });
    queryClient.invalidateQueries({ queryKey: ["chat-abt-buero"] });
  } catch { /* hors React */ }
}

// Q31 (« Un envoi rejoué après coupure fabrique un second message »,
// 02.09.2026, agents — Proprietaire a tranché : bug franc) : le message DÉJÀ posé
// sous CETTE clé d'envoi, s'il existe. C'est la mémoire du rejeu, côté client :
// même clé = même message, jamais un second.
function schonGesendet(store, schluessel) {
  const k = clean(schluessel);
  if (!k) return null;
  return ((store && store.messages) || []).find((m) => m && m.sendeSchluessel === k) || null;
}

// ------------------------------------------------------------
//  BUGS-947 S099-7 — LA MEMOIRE DU REJEU VIVAIT DANS LE MIROIR, ET LE MIROIR
//  PEUT MANQUER L ECRITURE.
//
//  En mode `tables`, `senden` inserait la ligne PUIS ecrivait le miroir KV en
//  best-effort (`.catch(() => {})`) — et c est ce miroir, et lui seul, que la
//  garde de rejeu interrogeait (Q31). Si l insertion passe et que le miroir
//  echoue, la clef d envoi n est ecrite NULLE PART : un rejeu de la meme clef
//  repose une seconde bulle dans le fil de toute l equipe.
//
//  LA MAISON AVAIT DEJA POSE LA SERRURE, PERSONNE N Y METTAIT LA CLEF. La
//  migration du 12.09 (`chat_eine_zeile_je_nachricht.sql` l.75-96) a ajoute la
//  colonne `sende_schluessel` ET son index UNIQUE
//  `nachrichten_sende_schluessel_unique (konversation_id, sende_schluessel)`,
//  avec ce commentaire en base : « Idempotence du rejeu (Q31) : meme clef
//  d envoi = meme message ». `tables.senden` n ecrivait pas la colonne : la
//  contrainte ne pouvait rien refuser.
//  On l ecrit. La garantie cesse d etre du code client et devient une
//  contrainte de base : elle survit au rechargement, a un second onglet, et a
//  une panne du miroir. Un rejeu est refuse par le serveur (23505) et rendu
//  comme ce qu il est — une repetition, pas une erreur.
//
//  `null` NE SE HEURTE PAS A `null` en Postgres : un envoi sans clef garde
//  exactement le comportement d hier (deux publications voulues sans clef
//  restent deux messages — c est a l emetteur de frapper la clef).
// ------------------------------------------------------------
// ------------------------------------------------------------
//  BUGS-947 S100-2 — LES DEUX PORTES DE CORRECTION NE CHERCHAIENT QUE DANS LE
//  MIROIR, ET L ECRAN LEUR DONNAIT UN ID DE L AUTRE MONDE.
//
//  En mode `tables`, le fil s affiche depuis `tables.nachrichten` : les ids
//  sont les uuid de la table. La facade envoyait pourtant ces uuid a
//  `kv.nachrichtBearbeiten`, qui les cherche dans le miroir KV, ou les ids
//  viennent de `kv.senden` (`c-…`). La recherche ne trouvait rien,
//  `darfBearbeiten` rendait « nichtGefunden », et l homme qui se corrigeait
//  dans la fenetre de trente minutes recevait un refus — la promesse du 04.09
//  (R6 : « on TIENT la promesse des 30 minutes ») ne tenait que dans un mode.
//
//  LA REGLE NE SE RECOPIE PAS, ELLE SE PARTAGE. Les deux decisions sont
//  extraites ici, pures : `darfBearbeiten` (les quatre verrous), la correction
//  VIDE qui doit passer par la porte de retrait, la correction qui ne change
//  rien, et le MOTIF exige au retrait. Les deux backends appellent les MEMES
//  fonctions — c est Q30/A1 applique a une porte qui existe en deux
//  exemplaires : une regle recopiee a deux endroits se defait a l un des deux.
//  Pures, elles se mesurent en banc sans supabase.
// ------------------------------------------------------------
/** La correction : `{ verboten }` | `{ leer }` | `{ unveraendert }` |
 *  `{ ok, text, bearbeitetAm }`. `grund` reste un MOTIF, jamais une phrase. */
export function bearbeitenEntscheid(alt, { text, michId = null, jetzt,
  archiviert = false, nurLesen = false } = {}) {
  const t0 = jetzt || Date.now();
  const verdikt = darfBearbeiten(alt, { michId, jetzt: t0, archiviert, nurLesen });
  if (!verdikt.ok) return { verboten: verdikt.grund };
  const neuText = clean(text);
  // Une correction VIDE est une suppression deguisee : elle passe par la porte
  // de retrait, qui, elle, laisse une marque dans le fil. Sinon un message
  // disparaitrait sans que la bulle le dise.
  if (!neuText && !alt.dateiId && !alt.dateiName) return { leer: true };
  if (neuText === alt.text) return { unveraendert: true };
  return { ok: true, text: neuText, bearbeitetAm: new Date(t0).toISOString() };
}

/** Le retrait : `{ verboten }` | `{ ok, grund, zurueckgezogenAm }`. */
export function zuruecknehmenEntscheid(alt, { michId = null, grund, jetzt,
  archiviert = false, nurLesen = false } = {}) {
  const t0 = jetzt || Date.now();
  const verdikt = darfBearbeiten(alt, { michId, jetzt: t0, archiviert, nurLesen });
  if (!verdikt.ok) return { verboten: verdikt.grund };
  // 23.09.2026 (Gate Sweep ⑤) — le texte d un homme disparait pour TOUS ceux
  // qui lisent le fil : le motif est exige, et rendu sous la meme forme de
  // refus que les autres (`verboten`), que l ecran lit sans lever.
  if (!clean(grund)) return { verboten: "grund" };
  return { ok: true, grund: clean(grund), zurueckgezogenAm: new Date(t0).toISOString() };
}

/** Une ligne `nachrichten` lue comme un message de la maison. `vonId` prefere
 *  `von_ma_id` (le Mitarbeiter, ce que l ecran tient) et retombe sur
 *  `autor_id` (le compte) pour les lignes ecrites avant le 16.10.2026, qui ne
 *  portent pas la colonne. Pur : `name` est resolu par l appelant. */
export function tablesZeileZuNachricht(r, name = "") {
  if (!r) return null;
  return {
    id: r.id,
    text: r.text || "",
    vonId: clean(r.von_ma_id) || r.autor_id || null,
    kontoId: r.autor_id || null,
    vonName: name || "—",
    vonRolle: r.von_rolle || null,
    ts: r.created_at,
    dateiName: r.datei_name || (r.datei_id ? "Datei" : null),
    dateiId: r.datei_id || null,
    gepinnt: !!r.gepinnt,
    sendeSchluessel: clean(r.sende_schluessel) || null,
    // Les trois marques que les deux portes posent. Sans elles a la LECTURE,
    // une bulle retiree garderait son texte a l ecran et `darfBearbeiten` ne
    // verrait pas qu elle est deja retiree (motif `zurueckgezogen`).
    zurueckgezogen: !!r.zurueckgezogen,
    zurueckgezogenAm: r.zurueckgezogen_am || null,
    bearbeitetAm: r.bearbeitet_am || null,
    gelesenVon: [],
  };
}

/** L erreur du serveur est-elle la violation de l index d unicite du rejeu ?
 *  Pur, donc mesurable en banc sans supabase. */
export function istRejeuKollision(error) {
  if (!error) return false;
  if (String(error.code || "") === "23505") return true;
  const t = String(error.message || "") + " " + String(error.details || "");
  return /nachrichten_sende_schluessel_unique|sende_schluessel/i.test(t)
    && /duplicate|unique|bereits/i.test(t);
}

// V-03 (rev-chat, 11.11) : dans le monde palette (DEV, ?dev=ma&welt=palette), les fils annoncés par le seed Team
// (SEED_MA_TEAM_B1.faeden[konvId]) montrent leurs messages, en plus de ceux qu'on y envoie. Rien n'est écrit au magasin.
// paletteLaden est un import DYNAMIQUE sous DEV : en production il rend null, et le seed n'entre pas au bundle.
async function mitPaletteFaden(konvId, liste) {
  let faden;
  try { const pm = await paletteLaden(); const pal = pm && pm.paletteTeam(); faden = pal && pal.faeden && pal.faeden[konvId]; } catch { faden = null; }
  if (!Array.isArray(faden) || !faden.length) return liste;
  const seed = faden.map((m, i) => ({ ...baueChatNachricht({ id: `pal-${slug(konvId)}-${i}`, text: m.text, vonName: m.von, vonId: m.von, ts: m.ts }), demo: true }));
  return sortNachrichten({ messages: [...seed, ...liste.filter((m) => !String(m.id || "").startsWith("pal-"))] });
}

// ============================================================
//  Backend KV (sert aussi la démo, en mémoire) — RÉTROCOMPAT : n'écrit jamais
//  state:msgs / chat:{tag} (clés v1 intactes) ; namespace neuf `chat:konv:*`.
// ============================================================
// ============================================================
//  n°442 (12.09.2026) — L'INDEX DU CHAT N'EST PLUS UN APPUI BEST-EFFORT.
//
//  CE QUI ÉTAIT FAUX. `state:chatindex` est né le 23.07 pour une seule raison :
//  le magasin n'offre AUCUNE porte de listage, et la sauvegarde n'avait donc
//  aucun chemin vers les blobs `chat:konv:*`. Il a été écrit comme un appui de
//  confort — une écriture au mieux, enveloppée d'un `catch` muet.
//  Depuis, son rôle a grandi sans que son traitement change : l'écran de
//  réception de la Disposition (`abteilungPosteingang`, plus bas) ne lit QUE
//  lui. L'index est devenu le CHEMIN DE VISIBILITÉ du bureau, et il était
//  toujours traité comme un accessoire.
//
//  CE QUE CELA COÛTAIT. Une seule écriture d'index manquée — coupure réseau,
//  onglet fermé dans la seconde, conflit de version — et le message de l'homme
//  était posé, durable, parfaitement lisible de SON côté (son écran recalcule
//  les dix identifiants sans index), et INVISIBLE du bureau pour toujours.
//  Personne n'aurait eu de motif de le chercher : l'homme voit son message
//  parti, le bureau voit une boîte vide, et les deux ont raison. La même
//  entrée manquante emportait le fil hors de la sauvegarde et hors de la
//  restauration, puisque l'index est aussi le seul chemin du backup.
//
//  LE REMÈDE, EN DEUX TEMPS.
//   ① L'écriture ne se tait plus : elle dit son échec, et l'appelant peut le
//      savoir. Elle ne fait pas échouer l'envoi pour autant — le message est
//      déjà posé, et le perdre pour un index serait pire que le défaut.
//   ② SURTOUT, la visibilité du bureau ne repose plus sur elle : le courrier
//      d'Abteilung se CALCULE, exactement comme le salarié le calcule de son
//      côté (`abteilungKonvId(abteilung, nom)` pour chaque homme des
//      Stammdaten), et l'index ne sert plus que de complément pour les noms
//      qui ne sont plus au registre. Un fil trouvé par le calcul et absent de
//      l'index le répare au passage : la sauvegarde le retrouve ensuite.
//
//  POURQUOI CE SENS-LÀ. Le côté qui PEUT énumérer répare pour le côté qui ne
//  le peut pas. C'est la seule façon de refermer le trou sans inventer une
//  porte de listage que le magasin n'a pas.
// ============================================================
export async function chatIndexEintragen(konvId) {
  const id = clean(konvId);
  if (!id) return { ok: false, grund: "kein konvId" };
  try {
    const idx = await sGet("state:chatindex", []);
    const liste = Array.isArray(idx) ? idx : [];
    if (liste.includes(id)) return { ok: true, schon: true };
    await sSet("state:chatindex", [...liste, id]);
    return { ok: true, neu: true };
  } catch (e) {
    // L'envoi ne meurt pas pour un index, mais il ne se tait plus non plus.
    console.warn("[chat] index non tenu pour " + id + " :", e && e.message);
    return { ok: false, grund: String((e && e.message) || e) };
  }
}

// ============================================================
//  12.10.2026 · n°485 (constat VT2609 n°27) — LA CONVERSATION D'UN CHANTIER SE
//  LIT EN ENTIER, QUEL QUE SOIT LE FIL DU GROUPE QU'ON OUVRE.
//
//  Depuis le n°485, les Kästen d'un même chantier d'une même semaine partagent
//  UN fil (`logic.js`, `baustelleFadenGruppen`) : celui du plus petit index.
//  Les messages écrits AVANT cette fusion vivent encore sous les autres index,
//  et on ne les déplace pas — déplacer, c'est réécrire, et réécrire une
//  conversation sans pouvoir l'essayer contre une base, c'est risquer de
//  perdre ce qu'on prétend réparer. On les LIT avec les autres, et dans les
//  deux sens : une cloche déjà posée qui vise un ancien fil ouvre la même
//  conversation, et une réponse écrite depuis là se lit depuis le fil
//  canonique. Rien ne disparaît de l'écran, aucune base n'est touchée.
//
//  CÔTÉ `tables`, RIEN À FAIRE : `konvUuid` résout un `b_<semaine>_b<index>`
//  par le TITRE de la conversation (« <Baustelle> · <tag> »), donc deux
//  Kästen homonymes tombaient DÉJÀ sur la même ligne de `konversationen`.
//  C'est pourquoi la lecture dédoublonne par id de message : si les deux fils
//  rendent la même ligne, elle ne se montre qu'une fois.
//
//  LE COÛT, nommé : une lecture de plus par fil FUSIONNÉ (`plan:week:<tag>`,
//  déjà en mémoire chez tout écran qui affiche un plan, et une seule valeur).
//  Un fil seul — le cas de loin le plus fréquent — ne coûte rien de plus que
//  cette lecture-là, et une panne de lecture ne fait pas tomber le fil : on
//  rend ce qu'on sait, c'est-à-dire le fil demandé.
// ============================================================
async function fragmenteVon(konvId) {
  if (!istBaustellenFaden(konvId)) return [];
  const m = /^b_(.+)_b\d+$/.exec(String(konvId || ""));
  if (!m) return [];
  try {
    const { slug } = await import("../../lib/format.js");
    const idx = (await planIndexDerPasse()) || []; // W2 P11 (26.10.2026) + hotfix 15.11 : les badges de N fils partagent CETTE lecture, en vol ET pendant la passe
    const tag = idx.find((t) => slug(t) === m[1]);
    if (!tag) return [];
    // 04.11.2026 · AUD-D20-G5-002 — la semaine que l'écran du plan a DÉJÀ lue au serveur (planBasis : la base de fusion,
    // tenue fraîche par la lecture et le temps réel) ne repart pas : au premier ouvert du Chat, chaque `plan:week:*` partait
    // deux fois (le plan, puis ce fil). Base inconnue (écran du plan jamais monté, démo) : la lecture d'avant.
    let basis = null;
    try { basis = (await import("../../data/repositories/planung.js")).planBasis(tag); } catch { basis = null; }
    const roh = basis ? null : await wocheDerPasse(tag, idx); // … et celle de la semaine (un blob par badge, avant ; hotfix 15.11 : groupée, une fois par passe)
    if (!basis && !roh) return [];
    const { unpackWeek } = await import("../../lib/woche.js");
    const w = { ...(basis || unpackWeek(roh)), tag };
    return baustelleFragmentIds(w, konvId);
  } catch (e) {
    console.warn("[chat] fils du même chantier non cherchés", e);
    return [];
  }
}

/** Les fils où dort la conversation, dans l'ordre : le fil demandé d'abord
 *  (c'est lui qui fait foi quand un id de message existe deux fois).
 *
 *  CE HELPER REND DES NOMS DE FIL, PAS DES MAGASINS, et ce n'est pas un détail
 *  de style : chaque porte relit ses magasins SUR SES PROPRES LIGNES, par
 *  `sGet`. Une première écriture rendait les magasins tout faits, et le Gate
 *  Sweep a dit non le soir même — quatre portes perdaient leur DOUBLE CLICK,
 *  de « gruen » à « rot » : « entre la relecture de l'état et l'écriture, rien
 *  n'est refusé ». Il avait raison de le dire : la relecture avait disparu du
 *  corps de la porte, donc d'où un lecteur la cherche. */
async function fadenIds(konvId) {
  return [konvId, ...(await fragmenteVon(konvId))];
}
/** HOTFIX 14-15.11.2026 (lecture en série au clic Wochenplan) : les fragments d'UNE conversation en un sGetViele (versions, miroir, file de sGet) ; plan:index et plan:week des fils lus UNE fois par PASSE (PASSE_MS, vidée à toute écriture locale), les semaines demandées ensemble partent groupées. Repli : sGet. LECTURE seule. */
async function fadenLesen(ids) { const einzeln = () => Promise.all(ids.map(async (id) => ({ id, store: await sGet(CHAT_KONV_KEY(id), { messages: [] }) }))); let werte; if (ids.length < 2) return einzeln(); try { werte = await sGetViele(ids.map(CHAT_KONV_KEY), null); } catch { return einzeln(); }
  return ids.map((id) => ({ id, store: (werte && werte[CHAT_KONV_KEY(id)]) || { messages: [] } })); } async function fadenVorab(konvId) { const ids = await fadenIds(konvId); return ids.length < 2 ? ids.map((id) => ({ id, store: null })) : fadenLesen(ids); }   // hotfix 15.11 A1 : la vue d’avance des portes qui écrivent (un seul fil : rien d’avance, la relecture d’avant)
const PASSE_MS = 3000, PASSE_VORAUS = 12; let passe = null, passeHorcht = false; function passeJetzt() { if (!passeHorcht) { try { aufSchreiben(() => { passe = null; }); passeHorcht = true; } catch { /* banc sans bus : la passe vit PASSE_MS au plus */ } } if (!passe || Date.now() - passe.ab > PASSE_MS) passe = { ab: Date.now(), index: null, wochen: new Map(), warte: null, fehl: 0 }; return passe; }
function planIndexDerPasse() { const p = passeJetzt(); if (!p.index) p.index = sGetViele(["plan:index"], []).then((r) => (r && r["plan:index"]) || []).catch(() => sGet("plan:index", [])); return p.index; }
function wocheDerPasse(tag, idx) { const p = passeJetzt(), wochen = p.wochen; if (wochen.has(tag)) return wochen.get(tag); if (!p.warte) { const set = new Set(); p.fehl += 1; if (p.fehl > 1) { const i0 = idx.indexOf(tag); idx.map((t, i) => [t, Math.abs(i - i0)]).filter(([t]) => !wochen.has(t)).sort((x, y) => x[1] - y[1]).slice(0, PASSE_VORAUS).forEach(([t]) => set.add(t)); } p.warte = { set, los: new Promise((ok) => setTimeout(ok, 0)).then(() => { if (p.warte && p.warte.set === set) p.warte = null; const tags = [...set], los = sGetViele(tags.map((t) => "plan:week:" + t), null).catch(() => null); for (const t of tags) wochen.set(t, los.then((r) => (r ? (r["plan:week:" + t] ?? null) : sGet("plan:week:" + t, null)))); }) }; } const w = p.warte; w.set.add(tag); return w.los.then(() => wochen.get(tag)); }

/** Les messages de plusieurs magasins de fil, dédoublonnés par id. */
function zusammenLegen(speicher) {
  const gesehen = new Set();
  const messages = [];
  for (const s of speicher) {
    for (const m of (s.store && s.store.messages) || []) {
      const k = m && m.id ? String(m.id) : null;
      if (k) { if (gesehen.has(k)) continue; gesehen.add(k); }
      messages.push(m);
    }
  }
  return { messages };
}

// ============================================================
//  04.11.2026 · AUD-D20-G5-002 (Business-Audit) — LE PREMIER OUVERT DU CHAT LIT
//  LES FILS PAR LOT, PLUS UN PAR UN.
//
//  Relevé staging (m09) : 9,3–9,7 s et 66 requêtes au premier ouvert de
//  l'onglet — le badge relisait CHAQUE fil de Schicht par son `sGet`
//  (deux RPC par fil : porte des lignes, puis blob). `chatNachrichtenVorlesen`
//  lit les magasins de N fils (fragments de chantier compris) en UN
//  `sGetViele` — mêmes versions (CAS), même miroir, même saisie en file que
//  `sGet` — et les pose sur une étagère que `kv.nachrichten` prend UNE fois.
//  L'étagère n'est pas un cache : elle se vide à toute écriture locale
//  (`aufSchreiben`), au bout de VORRAT_MS, et chaque fil n'y est pris qu'une
//  fois ; tout le reste (écran du fil, rafraîchissements) relit comme avant.
//  La lecture groupée tombe : rien n'est posé, chaque fil relit par `sGet`.
// ============================================================
const VORRAT_MS = 5000;
const konvVorrat = new Map();   // konvId → { p: Promise<[{id, store}]|null>, ab }
let vorratHorcht = false;
function vorratHorchen() {
  if (vorratHorcht) return;
  try { aufSchreiben(() => konvVorrat.clear()); vorratHorcht = true; } catch { /* banc sans bus : l'étagère vit VORRAT_MS au plus */ }
}
function vorratNehmen(konvId) {
  const v = konvVorrat.get(konvId);
  if (!v) return null;
  konvVorrat.delete(konvId);
  return Date.now() - v.ab <= VORRAT_MS ? v.p : null;
}
/** Lit d'un coup les magasins des fils `konvIds` (KV seulement) pour leur premier `nachrichten`. */
export async function chatNachrichtenVorlesen(konvIds) {
  if (chatBackend() !== "kv") return;
  vorratHorchen();
  const ids = [...new Set((konvIds || []).filter(Boolean))].filter((id) => !konvVorrat.has(id));
  if (!ids.length) return;
  const ab = Date.now();
  const alle = (async () => {
    const gruppen = await Promise.all(ids.map((id) => fadenIds(id)));
    const schluessel = [...new Set(gruppen.flat().map(CHAT_KONV_KEY))];
    const werte = await sGetViele(schluessel, null);
    return gruppen.map((g) => g.map((id) => ({ id, store: werte[CHAT_KONV_KEY(id)] || { messages: [] } })));
  })().catch(() => null);
  ids.forEach((id, i) => konvVorrat.set(id, { p: alle.then((g) => (g ? g[i] : null)), ab }));
  await alle;
}

const kv = {
  async nachrichten(konvId) {
    const vorrat = vorratNehmen(konvId);   // AUD-D20-G5-002 : lu par lot à l'instant (voir plus haut)
    const schonGelesen = vorrat ? await vorrat : null;
    if (schonGelesen) return mitPaletteFaden(konvId, sortNachrichten(zusammenLegen(schonGelesen)));
    const speicher = await fadenLesen(await fadenIds(konvId));   // hotfix 14.11 : les fragments ensemble, plus en série
    return mitPaletteFaden(konvId, sortNachrichten(zusammenLegen(speicher)));
  },
  async senden(konvId, msg) {
    // A5 — la règle du vide est PURE depuis le 02.09.2026 (les deux backends
    // la tiennent, au lieu de ce seul bloc).
    if (nachrichtLeer(msg)) return { leer: true };
    const store = await sGet(CHAT_KONV_KEY(konvId), { messages: [] });
    // Q31, 02.09.2026 (agents) : même `sendeSchluessel` = même message. Le
    // rejeu après coupure rend ce qui est déjà posé, il n'en pose pas un second.
    const schon = schonGesendet(store, msg && msg.sendeSchluessel);
    if (schon) return { msg: schon, doppelt: true };
    const neu = baueChatNachricht(msg);
    const alle = [...((store && store.messages) || []), neu], messages = alle.slice(-CHAT_MAX), weg = alle.slice(0, alle.length - messages.length);   // D2 (rev-chat 11.11) : le 301ᵉ n'efface plus le plus ancien —
    await sSet(CHAT_KONV_KEY(konvId), { ...store, messages, ...(weg.length ? { archiv: [...(Array.isArray(store && store.archiv) ? store.archiv : []), ...weg] } : {}) });   // il passe dans `archiv`, la même clé (mêmes droits), hors de l'écran
    // Index incrémental : voir `chatIndexEintragen` l.—, et le n°442 ci-dessous
    // pour ce que son échec coûtait en silence.
    await chatIndexEintragen(konvId);
    // 03.09.2026 — dette des écritures muettes (doctrine n°158, « corrige
    // tout »). Un ENVOI est un acte durable : il pose une consigne de chantier
    // que l'équipe suivra, il déclenche un badge chez tout le fil, et la borne
    // CHAT_MAX de rétention l.26 le fera disparaître sans un mot. Rien ne
    // disait QUI avait écrit QUAND, ni dans QUEL fil, hors du fil lui-même —
    // et un fil déplacé (bloeckeVerschieben) ou évincé emportait la preuve.
    // LE TEXTE NE VA PAS AU JOURNAL : le Verlauf est lisible par la
    // Disposition entière, un message privé entre collègues ne l'est pas. On
    // trace le FAIT (fil, auteur, id du message, pièce jointe, longueur), pas
    // le contenu — le fil reste l'unique endroit où on lit ce qui a été dit.
    await logEreignis({
      domaene: "chat", aktion: "nachricht_gesendet",
      // `baueChatNachricht` met « — » quand l'appelant n'a pas nommé l'auteur :
      // un tiret n'est pas quelqu'un (n°159). On rend la main à l'acteur de
      // session plutôt que d'inscrire un tiret dans la colonne « qui ».
      akteur: (neu && neu.vonName && neu.vonName !== "—") ? neu.vonName : null,
      // 04.09.2026 (ronde ABC) : le RÔLE de qui parle. Depuis que la
      // Disposition écrit sur le fil (S61), « qui a dit ça » n'est plus une
      // seule question de nom : une consigne du bureau et un mot d'un
      // collègue ne pèsent pas pareil sur un chantier.
      rolle: (neu && neu.vonRolle) || null,
      ref: konvId, nachher: neu.id,
      details: { konvId, nachrichtId: neu.id, zeichen: String((neu && neu.text) || "").length,
        datei: !!(neu && neu.dateiName), fadenLaenge: messages.length,
        vonRolle: (neu && neu.vonRolle) || null },
    });
    invalidate(konvId);
    return { msg: neu };
  },
  // 03.09.2026 — Q8, tranchée par Proprietaire : une LECTURE ne va pas au journal
  // universel. La quittance vit déjà dans le message (`gelesenVon`), côté
  // tables dans `konversation_teilnehmer.letzte_lesung_am` ; la tracer ici
  // écrirait une entrée par message lu par chacun — un journal noyé n'est
  // plus un journal. Reste dans la liste BEKANNT du banc n°158.
  // n°485 : la quittance se pose sur le fil ET sur ses fragments. Sans cela
  // le badge compterait des messages que le lecteur a sous les yeux (le fil
  // les lui montre) et ne redescendrait jamais.
  async alsGelesen(konvId, michId) {
    if (!michId) return;
    let irgendwas = false;
    for (const { id, store: vorab } of await fadenVorab(konvId)) { if (vorab && !((vorab.messages) || []).some((m) => m && m.vonId !== michId && !(m.gelesenVon || []).includes(michId))) continue;   // hotfix 15.11 A1 : les fragments en UN aller (fadenVorab) ; la porte ne relit par sGet, ligne suivante, que ceux qu’elle va toucher
      const store = await sGet(CHAT_KONV_KEY(id), { messages: [] });
      let geaendert = false;
      const messages = ((store && store.messages) || []).map((m) => {
        if (m.vonId === michId) return m;
        const gel = m.gelesenVon || [];
        if (gel.includes(michId)) return m;
        geaendert = true;
        return { ...m, gelesenVon: [...gel, michId] };
      });
      if (!geaendert) continue;
      await sSet(CHAT_KONV_KEY(id), { ...store, messages });
      irgendwas = true;
    }
    if (irgendwas) invalidate(konvId);
  },
  // ------------------------------------------------------------
  //  04.09.2026 — R6 · LA PROMESSE DES 30 MINUTES, TENUE.
  //  (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.262 « IRRÉVERSIBLE » ; l.439 :
  //  « soit tenir la promesse des 30 minutes sur le fil de chantier ».
  //  Proprietaire a tranché : on la TIENT, on ne retire pas la phrase.)
  //
  //  LE TEXTE NE VA PAS AU JOURNAL — même règle que `senden` plus haut : le
  //  Verlauf est lisible par la Disposition entière, un message privé entre
  //  collègues ne l'est pas. On trace le FAIT (fil, auteur, id du message,
  //  longueur avant → après), jamais le contenu. `vorher`/`nachher` portent
  //  donc le NOMBRE de signes : c'est l'état qui change, et il se relit dans
  //  six mois sans lire par-dessus l'épaule de personne.
  // ------------------------------------------------------------
  async nachrichtBearbeiten(konvId, nachrichtId, { text, michId, jetzt, archiviert, nurLesen } = {}) {
    // n°485 : le message se corrige LÀ OÙ IL EST. Le fil montre aussi les
    // messages de ses fragments ; les chercher dans le seul magasin du fil
    // demandé ferait refuser une correction sur une bulle visible à l'écran.
    let wo = konvId, store = { messages: [] };
    for (const { id, store: vorab } of await fadenVorab(konvId)) { if (vorab && !((vorab.messages) || []).some((m) => m && m.id === nachrichtId)) continue;   // hotfix 15.11 A1 : les fragments en UN aller (fadenVorab) ; la porte ne relit par sGet, ligne suivante, que ceux qu’elle va toucher
      const s0 = await sGet(CHAT_KONV_KEY(id), { messages: [] });
      if (((s0 && s0.messages) || []).some((m) => m && m.id === nachrichtId)) { wo = id; store = s0; break; }
    }
    const liste = (store && store.messages) || [];
    const alt = liste.find((m) => m && m.id === nachrichtId) || null;
    // BUGS-947 S100-2 — LE MEME JUGE POUR LES DEUX BACKENDS (voir
    // `bearbeitenEntscheid`). Mots pour mots les quatre regles d hier.
    const e = bearbeitenEntscheid(alt, { text, michId, jetzt, archiviert, nurLesen });
    if (e.verboten) return { verboten: e.verboten };
    if (e.leer) return { leer: true };
    if (e.unveraendert) return { msg: alt, unveraendert: true };
    const neuText = e.text;
    const neu = { ...alt, text: neuText, bearbeitetAm: e.bearbeitetAm };
    await sSet(CHAT_KONV_KEY(wo), { ...store, messages: liste.map((m) => m.id === nachrichtId ? neu : m) });
    await logEreignis({
      domaene: "chat", aktion: "nachricht_bearbeitet",
      akteur: (alt.vonName && alt.vonName !== "—") ? (vonNameAnzeige(alt.vonName) || null) : null,   // 06.11 (M2) : nie die Adresse
      ref: konvId, vorher: String(String(alt.text || "").length),
      nachher: String(neuText.length),
      details: { konvId, nachrichtId, fensterMin: BEARBEITEN_FENSTER_MIN,
        datei: !!(alt.dateiName || alt.dateiId) },
    });
    invalidate(konvId);
    return { msg: neu };
  },

  //  LE RETRAIT NE FAIT PAS DISPARAÎTRE LA BULLE — il la marque.
  //  Effacer la ligne laisserait un fil où un homme se souvient d'avoir lu
  //  une consigne que plus personne ne retrouve : le doute retomberait sur
  //  celui qui l'a lue. La bulle reste, vidée, et DIT qu'elle a été retirée —
  //  la même doctrine que `loeschen` chez anschlaege (« les signatures
  //  survivent : elles datent un fait »), appliquée au fil.
  //  Le MOTIF est accepté et va au journal : la règle du 04.09 le demande
  //  pour toute décision qu'on défait.
  async nachrichtZuruecknehmen(konvId, nachrichtId, { michId, grund, jetzt, archiviert, nurLesen } = {}) {
    // n°485 : même raison qu'à la correction — on retire la bulle là où elle
    // est écrite, pas là où on l'a ouverte.
    let wo = konvId, store = { messages: [] };
    for (const { id, store: vorab } of await fadenVorab(konvId)) { if (vorab && !((vorab.messages) || []).some((m) => m && m.id === nachrichtId)) continue;   // hotfix 15.11 A1 : les fragments en UN aller (fadenVorab) ; la porte ne relit par sGet, ligne suivante, que ceux qu’elle va toucher
      const s0 = await sGet(CHAT_KONV_KEY(id), { messages: [] });
      if (((s0 && s0.messages) || []).some((m) => m && m.id === nachrichtId)) { wo = id; store = s0; break; }
    }
    const liste = (store && store.messages) || [];
    const alt = liste.find((m) => m && m.id === nachrichtId) || null;
    // BUGS-947 S100-2 — le meme juge que le backend tables, et que la
    // correction d a cote (voir `zuruecknehmenEntscheid`) : le MOTIF y est
    // exige comme la regle du 04.09 le demande (Gate Sweep ⑤, 23.09).
    const e = zuruecknehmenEntscheid(alt, { michId, grund, jetzt, archiviert, nurLesen });
    if (e.verboten) return { verboten: e.verboten };
    const neu = { ...alt, text: "", dateiId: null, dateiName: null,
      zurueckgezogen: true, zurueckgezogenAm: e.zurueckgezogenAm };
    await sSet(CHAT_KONV_KEY(wo), { ...store, messages: liste.map((m) => m.id === nachrichtId ? neu : m) });
    await logEreignis({
      domaene: "chat", aktion: "nachricht_zurueckgenommen",
      akteur: (alt.vonName && alt.vonName !== "—") ? (vonNameAnzeige(alt.vonName) || null) : null,   // 06.11 (M2) : nie die Adresse
      ref: konvId, grund: clean(grund) || null,
      vorher: String(String(alt.text || "").length), nachher: "0",
      details: { konvId, nachrichtId, fensterMin: BEARBEITEN_FENSTER_MIN,
        datei: !!(alt.dateiName || alt.dateiId) },
    });
    invalidate(konvId);
    return { msg: neu };
  },

  // ------------------------------------------------------------
  //  04.09.2026 — R6 · LA QUITTANCE DE LECTURE SE RETIRE.
  //  (audit l.266 : « `alsGelesen` (KV) · IRRÉVERSIBLE · et l'acte est
  //  AUTOMATIQUE : MaChatSchichten.jsx l.158 signe TOUS les messages à
  //  l'ouverture du fil » ; recommandation : `lesungZuruecknehmen` +
  //  « ↩ Als ungelesen markieren ».)
  //  Une quittance posée par un coup d'œil n'est pas une lecture : le fil
  //  s'ouvre, tout est signé, et le badge ne revient jamais. Cette porte rend
  //  le fil non-lu pour CE lecteur, et pour lui seul.
  //  Q8 tient toujours — une LECTURE ne va pas au journal universel — mais son
  //  RETRAIT est une décision (le badge d'une consigne repart), et une
  //  décision se dit. UNE ligne pour le fil, jamais une par message.
  // ------------------------------------------------------------
  // n°485 : le retrait vaut pour la conversation ENTIÈRE — la quittance aussi
  // a été posée sur ses fragments, et un badge qui repart à moitié ne veut
  // rien dire pour celui qui le lit.
  async lesungZuruecknehmen(konvId, michId) {
    if (!michId) return { entfernt: 0 };
    let entfernt = 0;
    const schreiben = [];
    for (const { id, store: vorab } of await fadenVorab(konvId)) { if (vorab && !((vorab.messages) || []).some((m) => ((m && m.gelesenVon) || []).includes(michId))) continue;   // hotfix 15.11 A1 : les fragments en UN aller (fadenVorab) ; la porte ne relit par sGet, ligne suivante, que ceux qu’elle va toucher
      const store = await sGet(CHAT_KONV_KEY(id), { messages: [] });
      let hier = 0;
      const messages = ((store && store.messages) || []).map((m) => {
        const gel = (m && m.gelesenVon) || [];
        if (!gel.includes(michId)) return m;
        hier++;
        return { ...m, gelesenVon: gel.filter((x) => x !== michId) };
      });
      if (hier) { entfernt += hier; schreiben.push({ id, store, messages }); }
    }
    if (!entfernt) return { entfernt: 0 };
    for (const w of schreiben) await sSet(CHAT_KONV_KEY(w.id), { ...w.store, messages: w.messages });
    await logEreignis({
      domaene: "chat", aktion: "lesung_zurueckgenommen", ref: konvId,
      vorher: String(entfernt), nachher: "0",
      details: { konvId, leserId: michId, nachrichten: entfernt },
    });
    invalidate(konvId);
    return { entfernt };
  },

  // n°485 : le badge compte la conversation entière, celle que le fil montre.
  async bilanz(konvId, michId) {
    const speicher = await fadenLesen(await fadenIds(konvId));   // hotfix 14.11 : les fragments ensemble, plus en série
    return chatBilanz(zusammenLegen(speicher), michId);
  },
  /** KV : le konvId d'un Schicht EST l'id logique (déjà calculé côté client). */
  async schichtKonvId(schicht) { return schicht.id; },
  /** KV : ouvre/retrouve un fil privé — id déterministe, aucune écriture serveur. */
  async direktOeffnen({ schichtId, michName, partnerName }) {
    return direktKonvId(schichtId, michName, partnerName);
  },
};

// ============================================================
//  Backend TABLES — konversationen/nachrichten (RLS = participants).
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}

// Bascule 24.07 — résolution des konvIds LOGIQUES (KV) vers l'uuid tables :
//   s_<slugTag>_b<bi>_t<d> → schichten.source_key plan:<tag>:b<bi>:t<d>
//                            → konversationen (typ schicht, ref_id)
//   d_…                    → konversationen (typ direkt, titel 'kv:<konvId>' —
//                            marqueur posé par le backfill Phase 4)
//   b_<slugTag>_b<bi>      → konversationen (typ gruppe, titel '<Baustelle> · <tag>')
//   uuid                   → tel quel.
// null = pas (encore) de fil tables → la façade retombe sur le KV.
const konvUuidCache = new Map();
async function konvUuid(konvId) {
  const s = String(konvId || "");
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return s;
  if (konvUuidCache.has(s)) return konvUuidCache.get(s);
  let uuid = null;
  try {
    const supabase = await sb();
    const sm = s.match(/^s_(.+)_b(\d+)_t(\d+)$/);
    const bm = s.match(/^b_(.+)_b(\d+)$/);
    if (sm || bm) {
      const idx = (await sGet("plan:index", [])) || [];
      const tag = idx.find((t) => slug(t) === (sm ? sm[1] : bm[1]));
      if (tag && sm) {
        const { data: sch } = await supabase.from("schichten").select("id")
          .eq("source_key", `plan:${tag}:b${sm[2]}:t${sm[3]}`).maybeSingle();
        if (sch) {
          const { data: k } = await supabase.from("konversationen").select("id")
            .eq("typ", "schicht").eq("ref_id", sch.id).maybeSingle();
          uuid = (k && k.id) || null;
        }
      } else if (tag && bm) {
        const { unpackWeek } = await import("../../lib/woche.js");
        const w = unpackWeek((await sGet("plan:week:" + tag, null)) || { blocks: [] });
        const block = (w.blocks || [])[Number(bm[2])];
        const titel1 = block
          ? ((block.titles || []).find(Boolean) || block.addr || `Baustelle ${Number(bm[2]) + 1}`)
          : `Baustelle ${Number(bm[2]) + 1}`;
        const { data: k } = await supabase.from("konversationen").select("id")
          .eq("typ", "gruppe").eq("titel", `${titel1} · ${tag}`).maybeSingle();
        uuid = (k && k.id) || null;
      }
    } else if (s.startsWith("d_")) {
      const { data: k } = await supabase.from("konversationen").select("id")
        .eq("typ", "direkt").eq("titel", "kv:" + s).maybeSingle();
      uuid = (k && k.id) || null;
    }
  } catch { uuid = null; }
  // BUGS-947 S099-6 — UN ECHEC NE SE MET PAS EN CACHE. Le cache servait a ne
  // pas redemander deux fois le meme uuid ; il memorisait aussi les ECHECS.
  // Une coupure reseau, un 401 sur une session morte, une ligne pas encore
  // creee par le trigger : `uuid` vaut null une fois, et pour TOUT LE RESTE DE
  // LA SESSION ce fil retombe sur le miroir KV. Le bureau et le salarie
  // ecrivent alors dans deux fils differents sans qu'aucun ecran le dise —
  // chacun se croit lu. On ne garde que ce qui est VRAI ; une absence se
  // redemande, elle ne se grave pas.
  if (uuid) konvUuidCache.set(s, uuid);
  return uuid;
}

// A13 (« En mode tables, le message perd son auteur réel », 02.09.2026,
// agents) : `profiles` ne porte pas de nom — il porte `mitarbeiter_id`, et le
// NOM est celui des Stammdaten (l'unique autorité, n°320/321). À défaut,
// l'e-mail du compte : jamais `null`, jamais une bulle anonyme.
async function autorNamen(zeilen) {
  const namen = new Map();
  if (!(zeilen || []).some((r) => r && r.autor_id)) return namen;
  const sd = await sGet(STAMMDATEN_KEY, null);
  const liste = (sd && sd.mitarbeiter) || [];
  for (const r of zeilen || []) {
    if (!r || !r.autor_id || namen.has(r.autor_id)) continue;
    const p = r.autor || null;
    const maId = p && p.mitarbeiter_id;
    const ma = maId ? liste.find((m) => m && String(m.id) === String(maId)) : null;
    namen.set(r.autor_id, (ma && ma.name) || (p && p.email) || "");
  }
  return namen;
}

const tables = {
  async nachrichten(konvId) {
    const kid = await konvUuid(konvId);
    if (!kid) return kv.nachrichten(konvId); // pas de fil tables → KV
    const supabase = await sb();
    // BUGS-947 S100-2 — SEPT COLONNES DE PLUS, ET AUCUNE N'EST NEUVE : les
    // marques des deux portes de correction (`zurueckgezogen`,
    // `zurueckgezogen_am`, `bearbeitet_am`), le Mitarbeiter derriere le compte
    // (`von_ma_id`), sa rolle, le nom de la piece jointe et la clef d'envoi
    // existent en base depuis le 12.09 et n'etaient pas lues. Sans elles, une
    // bulle RETIREE gardait son texte a l'ecran en mode tables, et
    // `darfBearbeiten` ne pouvait pas voir qu'elle etait deja retiree.
    const { data, error } = await supabase.from("nachrichten")
      .select("id,konversation_id,autor_id,von_ma_id,von_rolle,text,datei_id,datei_name,"
        + "gepinnt,sende_schluessel,zurueckgezogen,zurueckgezogen_am,bearbeitet_am,"
        + "created_at,autor:profiles(id,email,mitarbeiter_id)")
      .eq("konversation_id", kid)
      .order("created_at", { ascending: false })   // rev-chat : les 300 DERNIERS (croissant + limit cachait tout message après le 300ᵉ)
      .limit(CHAT_MAX);
    if (error) throw new Error("nachrichten: " + error.message);
    // A13, 02.09.2026 (agents) : l'auteur était écrit EN DUR à `null` ici, et
    // l'écran affichait une colonne de bulles sans nom ni initiales. Le nom
    // vient maintenant du compte auteur ; `gelesenVon` reste vide côté tables
    // (la lecture y est datée par personne dans konversation_teilnehmer, pas
    // message par message).
    const namen = await autorNamen(data);
    return (data || []).slice().reverse().map((r) => tablesZeileZuNachricht(r, namen.get(r.autor_id) || ""));   // rev-chat : remis dans l'ordre du fil
  },
  async senden(konvId, msg) {
    // A5, 02.09.2026 (agents) : le même message vide était refusé en `kv` et
    // passait ici — une bulle vide dans le fil de toute l'équipe. Même règle,
    // pure, pour les deux backends.
    if (nachrichtLeer(msg)) return { leer: true };
    const kid = await konvUuid(konvId);
    if (!kid) return kv.senden(konvId, msg); // pas de fil tables → KV
    // Q31, 02.09.2026 (agents) : le miroir KV est écrit à CHAQUE envoi tables,
    // c'est donc lui qui garde la mémoire des `sendeSchluessel`. Un rejeu après
    // coupure y retrouve son message au lieu d'en insérer un second.
    const schluessel = clean(msg && msg.sendeSchluessel);
    if (schluessel) {
      const schon = schonGesendet(await sGet(CHAT_KONV_KEY(konvId), { messages: [] }), schluessel);
      if (schon) return { msg: schon, doppelt: true };
      // Le miroir repond le plus vite et rend LE MESSAGE ; quand il n'a rien,
      // c'est l'index unique de la base qui tranche, a l'insertion (S099-7).
    }
    const supabase = await sb();
    const zeile = { konversation_id: kid, text: (msg && msg.text) || null };
    if (msg && msg.dateiId) zeile.datei_id = msg.dateiId;
    // BUGS-947 S099-7 — la clef d'envoi part DANS la ligne : c'est son index
    // unique qui tient l'idempotence, pas le miroir (voir l'en-tete de
    // `istRejeuKollision`). BUGS-947 S100-2 — `von_ma_id` part avec elle : sans
    // lui, la ligne ne sait pas de QUEL homme elle vient (`autor_id` est le
    // compte, pas le Mitarbeiter), et les deux portes de correction ne peuvent
    // pas juger « ce message est-il le mien ».
    if (schluessel) zeile.sende_schluessel = schluessel;
    const vonMaId = clean(msg && msg.vonId);
    if (vonMaId) zeile.von_ma_id = vonMaId;
    const { error } = await supabase.from("nachrichten").insert(zeile); // autor forcé par trigger
    if (error) {
      // Le serveur a reconnu le rejeu a notre place. Ce n'est pas une panne :
      // l'acte est deja pose. On ne leve pas, et `nachrichtSenden`
      // (logic.js l.814) lit `doppelt` comme un envoi abouti — le brouillon se
      // vide au lieu de rester a l'ecran sous un toast rouge.
      if (istRejeuKollision(error)) return { doppelt: true };
      throw new Error("nachrichten (senden): " + error.message);
    }
    // Miroir KV best-effort (rollback d'équipe possible sans perte de fil).
    // ATTENDU depuis le 02.09.2026 (Q31) : non attendu, il échappait à la file
    // d'écritures sérialisées (l.271) et deux envois rapprochés en perdaient un.
    await kv.senden(konvId, msg).catch(() => { /* le fil tables reste la référence */ });
    invalidate(konvId);
    return { ok: true };
  },
  // ------------------------------------------------------------
  //  BUGS-947 S100-2 — LES DEUX PORTES DE CORRECTION, DU COTE OU L'ECRAN LIT.
  //
  //  Elles existaient en KV seulement, et la facade leur passait des uuid de
  //  table : la recherche ne trouvait rien. Elles existent maintenant des deux
  //  cotes, avec le MEME juge (`bearbeitenEntscheid` /
  //  `zuruecknehmenEntscheid`, en-tete plus haut) et les MEMES motifs de refus.
  //
  //  LA FENETRE DES TRENTE MINUTES SE COMPTE SUR `created_at` — la date du
  //  SERVEUR, pas celle du miroir : c'est l'heure a laquelle le fil a vraiment
  //  recu le message.
  //  LE MIROIR KV RESTE ECRIT, en second et best-effort : le Doppelschreiben du
  //  24.07 veut que le sidecar suive, et un rollback d'equipe retrouve ainsi un
  //  fil deja corrige. Son echec ne defait pas la correction — la table est la
  //  verite lue en mode tables.
  //  LE JOURNAL reste la ou il etait : c'est `kv.nachricht*` qui l'ecrit, et
  //  c'est elle qu'on appelle pour le miroir, donc la ligne de Verlauf est
  //  posee une fois, par le meme chemin qu'en mode KV. Si le miroir ne trouve
  //  pas la bulle (ligne ecrite avant le 16.10.2026, sans `von_ma_id`), la
  //  correction tient quand meme et le journal le dit par son absence — on ne
  //  refuse pas une correction parce qu'un miroir est en retard.
  // ------------------------------------------------------------
  /** La ligne et le message qu'elle porte, ou null. */
  async _zeile(kid, nachrichtId) {
    const supabase = await sb();
    const { data, error } = await supabase.from("nachrichten")
      .select("id,konversation_id,autor_id,von_ma_id,von_rolle,text,datei_id,datei_name,"
        + "gepinnt,sende_schluessel,zurueckgezogen,zurueckgezogen_am,bearbeitet_am,created_at")
      .eq("konversation_id", kid).eq("id", nachrichtId).maybeSingle();
    if (error) throw new Error("nachricht: " + error.message);
    return tablesZeileZuNachricht(data);
  },

  async nachrichtBearbeiten(konvId, nachrichtId, opt = {}) {
    const kid = await konvUuid(konvId);
    if (!kid) return kv.nachrichtBearbeiten(konvId, nachrichtId, opt);
    const alt = await this._zeile(kid, nachrichtId);
    const e = bearbeitenEntscheid(alt, opt);
    if (e.verboten) return { verboten: e.verboten };
    if (e.leer) return { leer: true };
    if (e.unveraendert) return { msg: alt, unveraendert: true };
    const supabase = await sb();
    const { error } = await supabase.from("nachrichten")
      .update({ text: e.text, bearbeitet_am: e.bearbeitetAm,
        bearbeitet_von: clean(opt.michId) || null })
      .eq("konversation_id", kid).eq("id", nachrichtId);
    if (error) throw new Error("nachricht (bearbeiten): " + error.message);
    await kv.nachrichtBearbeiten(konvId, nachrichtId, opt)
      .catch(() => { /* la table reste la verite lue */ });
    invalidate(konvId);
    return { msg: { ...alt, text: e.text, bearbeitetAm: e.bearbeitetAm } };
  },

  async nachrichtZuruecknehmen(konvId, nachrichtId, opt = {}) {
    const kid = await konvUuid(konvId);
    if (!kid) return kv.nachrichtZuruecknehmen(konvId, nachrichtId, opt);
    const alt = await this._zeile(kid, nachrichtId);
    const e = zuruecknehmenEntscheid(alt, opt);
    if (e.verboten) return { verboten: e.verboten };
    const supabase = await sb();
    // LA BULLE RESTE, VIDEE, ET DIT QU'ELLE A ETE RETIREE — la contrainte
    // `nachrichten_inhalt_ck` a ete reprise le 12.09 pour cela meme : « text
    // is not null or datei_id is not null OR zurueckgezogen ».
    const { error } = await supabase.from("nachrichten")
      .update({ text: null, datei_id: null, datei_name: null,
        zurueckgezogen: true, zurueckgezogen_am: e.zurueckgezogenAm,
        zurueckgezogen_von: clean(opt.michId) || null })
      .eq("konversation_id", kid).eq("id", nachrichtId);
    if (error) throw new Error("nachricht (zuruecknehmen): " + error.message);
    await kv.nachrichtZuruecknehmen(konvId, nachrichtId, opt)
      .catch(() => { /* la table reste la verite lue */ });
    invalidate(konvId);
    return { msg: { ...alt, text: "", dateiId: null, dateiName: null,
      zurueckgezogen: true, zurueckgezogenAm: e.zurueckgezogenAm } };
  },

  async alsGelesen(konvId, michId) {
    const kid = await konvUuid(konvId);
    if (!kid) return kv.alsGelesen(konvId, michId);
    const supabase = await sb();
    // 26.10.2026 (perf WP1) : la session LOCALE suffit — l'id n'est qu'un filtre,
    // la RLS juge ; `getUser()` coûtait un /auth/v1/user par appel.
    const { data: auth } = await supabase.auth.getSession();
    const uid = auth && auth.session && auth.session.user && auth.session.user.id;
    if (!uid) return;
    // « La quittance de lecture valide seule hors-ligne / en 401 » (02.09.2026,
    // agents) : la réponse { error } n'était jamais lue — hors ligne ou session
    // morte, l'écran se comportait comme si tout était lu et RIEN n'était écrit.
    // Famille du n°339, déjà payée côté sGet.
    const { error } = await supabase.from("konversation_teilnehmer")
      .update({ letzte_lesung_am: new Date().toISOString() })
      .eq("konversation_id", kid).eq("profil_id", uid);
    if (error) throw new Error("alsGelesen: " + error.message);
    // 09.11.2026 KOMM-12 : le Postfach de la Dispo compte sur le miroir KV (gelesenVon) — la quittance s'y pose aussi, jamais fatale.
    await kv.alsGelesen(konvId, michId).catch(() => { /* la table reste la vérité */ });
    // « Le badge de non-lus ne redescend jamais après lecture » (02.09.2026,
    // agents) : la règle écrite l.34-37 vaut pour LES DEUX backends.
    invalidate(konvId);
  },
  async bilanz(konvId, michId) {
    const kid = await konvUuid(konvId);
    if (!kid) return kv.bilanz(konvId, michId);
    // Approximation : messages postérieurs à letzte_lesung_am du lecteur.
    const supabase = await sb();
    const { data: auth } = await supabase.auth.getSession();   // 26.10.2026 : locale, voir alsGelesen
    const uid = auth && auth.session && auth.session.user && auth.session.user.id;
    // BUGS-947 S099-8 — SANS SESSION, IL N'Y A PAS DE LECTEUR A COMPTER. Les
    // deux requetes filtraient sur `profil_id = undefined` et `autor_id !=
    // undefined` : le serveur les refuse, et `bilanz` jetait au lieu de rendre
    // un compte. Son appelant est la PASTILLE de non-lus — une pastille qui
    // leve fait tomber l'ecran qui la porte. `alsGelesen`, juste au-dessus,
    // tient deja cette garde (`if (!uid) return;`) : on tient la meme ici.
    if (!uid) return { gesamt: 0, ungelesen: 0 };
    const { data: t, error: lesungFehler } = await supabase.from("konversation_teilnehmer")
      .select("letzte_lesung_am").eq("konversation_id", kid).eq("profil_id", uid).maybeSingle();
    if (lesungFehler) throw new Error("bilanz (lesung): " + lesungFehler.message);
    const seit = t && t.letzte_lesung_am;
    let q = supabase.from("nachrichten").select("id", { count: "exact", head: true })
      .eq("konversation_id", kid).or(`autor_id.is.null,autor_id.neq.${uid}`);   // S-KOMM-22 (rev-chat) : neq écartait autor_id NULL (compte supprimé) — ces messages n'étaient jamais non lus
    if (seit) q = q.gt("created_at", seit);
    // 02.09.2026 (agents) : un `count` undefined (requête refusée) devenait
    // « zéro non-lu ». Un refus n'est pas un zéro — on le dit.
    const { count, error: zaehlFehler } = await q;
    if (zaehlFehler) throw new Error("bilanz (nachrichten): " + zaehlFehler.message);
    return { gesamt: 0, ungelesen: count || 0 };
  },
  /** TABLES : résout l'uuid de la konversation du Schicht (créée par trigger). */
  async schichtKonvId(schicht) {
    if (!schicht.dbId) return schicht.id; // pas encore migré : repli id logique
    const supabase = await sb();
    const { data } = await supabase.from("konversationen")
      .select("id").eq("typ", "schicht").eq("ref_id", schicht.dbId).maybeSingle();
    return (data && data.id) || null;
  },
  /** TABLES : RPC serveur (contrôle collègue + garde 2 participants). */
  async direktOeffnen({ partnerProfilId }) {
    const supabase = await sb();
    const { data, error } = await supabase.rpc("direkt_konversation_oeffnen", { p_partner_profil: partnerProfilId });
    if (error) throw new Error("direkt: " + error.message);
    return data;
  },
};

// ============================================================
//  Façade
// ============================================================
const backends = { kv, tables };

/** Q30 (« La lecture seule (vue empruntée R6, fil archivé) n'existe qu'à
 *  l'écran », 02.09.2026, agents — Proprietaire a tranché : bug franc). La garde
 *  de MaChatSchichten.jsx vit AUSSI ici, donc pour les deux backends et pour
 *  tout appelant (autre écran, rejeu, vue empruntée qui oublie `nurLesen`).
 *  `konvArchiviert` ne rend `true` que sur un id à semaine datable : on ne
 *  refuse que ce qu'on SAIT fermé.
 *  04.09.2026 (ronde ABC) : extraite de `senden` pour que `dispoSenden`
 *  passe par LA MÊME porte — sans se re-mettre dans la file d'écritures
 *  sérialisées, qui l'attendrait lui-même. */
async function fassadeSenden(konvId, msg, optionen) {
  const verdikt = darfSenden(
    { archiviert: konvArchiviert(konvId, undefined, { nachtGnade: true }) === true && !nachAbschlussOffen(konvId) },   // T11 (12.11) : EIN, le fil terminé s'écrit encore N jours ; AUS : nachAbschlussOffen est faux, mot pour mot comme avant
    { nurLesen: !!(optionen && optionen.nurLesen) });
  if (!verdikt.ok) return { verboten: verdikt.grund };
  return backends[chatBackend()].senden(konvId, msg);
}


// ============================================================
//  04.09.2026 (20 h 05) — LA CLOCHE CENTRALE DU FIL DE CHANTIER.
//
//  Trois règles, et rien d'autre :
//   ① BEST-EFFORT. Un message écrit ne se dé-écrit pas parce qu'une cloche
//     est tombée — comme le faisait déjà `dispoSenden` depuis ce matin.
//   ② AUCUN PAYLOAD ICI. `chatNachrichtNotifs` (notifications/ereignisse.js)
//     est la seule fabrique : le banc le vérifie sur la SOURCE de ce fichier.
//   ③ JAMAIS SUR UN FIL PRIVÉ. `istBaustellenFaden` écarte les `d_…` : un mot
//     entre deux collègues ne sonne pas au bureau.
// ============================================================

/** Les Schreibrechte enregistrés (surcharge de la matrice), best-effort : sans
 *  eux, `dispoChatRollen` retombe sur le STANDARD, jamais sur « personne ». */
async function schreibRechteAusStammdaten() {
  try {
    const sd = await sGet(STAMMDATEN_KEY, null);
    return (sd && sd.schreibrechte) || null;
  } catch { return null; }
}

/** Les Stammdaten brutes, best-effort : le fil privé y lit le registre des
 *  Mitarbeiter pour traduire un nom du fil en ADRESSE de boîte (`ma:<id>`) —
 *  la clause 436 interdit de viser par le nom. Magasin illisible → `null`, et
 *  la porte se tait plutôt que de viser à faux. */
async function stammdatenRoh() {
  try { return await sGet(STAMMDATEN_KEY, null); }
  catch { return null; }
}

/** L'id qui rend la cloche déterministe : celui du message posé ; à défaut la
 *  clé d'envoi (Q31 — un rejeu retombe dessus) ; à défaut rien, et l'appelant
 *  passe l'horodatage. */
function nachrichtSchluessel(ergebnis, msg) {
  const gesetzt = ergebnis && ergebnis.msg && ergebnis.msg.id;
  return clean(gesetzt) || clean(msg && msg.sendeSchluessel) || null;
}

/** Émet un lot de cloches — best-effort, jamais fatal à l'envoi.
 *
 *  15.10.2026 (LAUF 4 · K1, défaut mesuré) — ET LA PROMESSE COUVRE AUSSI LA
 *  FABRIQUE DU LOT, PAS SEULEMENT SON ENVOI.
 *
 *  Le `try` ne tenait que l'ÉMISSION. Mais le lot se bâtit DANS l'appel
 *  (`laeuteAlle(chatNachrichtNotifs({ … }))`) : une donnée de cloche
 *  inattendue levait donc AVANT d'entrer ici, et l'exception remontait de
 *  `dispoSenden` — c'est-à-dire APRÈS `fassadeSenden`, sur un message DÉJÀ
 *  ÉCRIT, que l'écran annonçait ensuite perdu (« Die Nachricht konnte nicht
 *  gesendet werden. ») en ne prévenant personne. La garde existait et elle
 *  était juste ; elle était d'un cran TROP TARD.
 *
 *  Mesure qui l'a nommé : `BEWEIS-BANC-2026-12-13.jsonl`, geste
 *  `2026-12-13|einsatzleiter|chat-antwort|B08-anfahrt-M10#woche3` —
 *  « (empfaenger || []).map is not a function ».
 *
 *  On accepte donc aussi une FONCTION qui bâtit le lot, et on la joue à
 *  l'abri : aucune donnée de cloche, quelle qu'elle soit, ne peut plus
 *  dé-écrire un message écrit. La forme liste reste acceptée telle quelle.
 */
async function laeuteAlle(notifs) {
  try {
    const lot = typeof notifs === "function" ? notifs() : notifs;
    if (!Array.isArray(lot) || !lot.length) return;
    const { notificationsRepository } = await import("../notifications/repository.js");
    await notificationsRepository.sendeAlle(lot);
  } catch (e) { console.warn("[chat] Benachrichtigung", e); }
}

/** Les hommes à prévenir, quelle que soit la forme que l'appelant a donnée.
 *
 *  15.10.2026 (LAUF 4 · K1, défaut mesuré) — « RIEN » N'EST PAS « PAS UNE
 *  LISTE », et la porte lisait l'un pour l'autre.
 *
 *  `(empfaenger || []).map(…)` se gardait de l'ABSENCE et pas de la FORME.
 *  L'écran passe une LISTE de personnes, trous compris — `partnerAus` rend
 *  null sur un nom qu'il ne reconnaît pas (`DispoChatFaeden.jsx:220`) — et un
 *  appelant qui ne prévient QU'UN homme écrit naturellement son id. Les deux
 *  intentions sont claires, aucune ne mérite une TypeError : on accepte une
 *  liste ou un seul, une personne ou un id, et on écarte les trous comme
 *  avant. Ce qui n'est pas accepté ne l'est toujours pas : rien ne sonne.
 */
const empfaengerMaIdsVon = (e) => (Array.isArray(e) ? e : e == null ? [] : [e])
  .map((pp) => (typeof pp === "string" ? pp : pp && pp.id))
  .map((x) => clean(x))
  .filter(Boolean);

/** §11.1 — ouvrir un fil SOLDE ce qu'il restait à y lire pour CE lecteur.
 *  L'émetteur retire avec la marque qu'il a écrite (`chat:<konv>:…:<kanal>`) :
 *  les cloches des autres fils, et celles des autres lecteurs, ne bougent pas. */
async function raeumeFadenGlocken(konvId, kanal) {
  if (!konvId || !kanal) return;
  try {
    const { notificationsRepository } = await import("../notifications/repository.js");
    const posee = await notificationsRepository.meldungenVomTyp([CHAT_NACHRICHT_TYP]);
    const ids = chatNotifIdsFuerKanal(posee, konvId, kanal);
    if (ids.length) await notificationsRepository.zurueckziehenAlle(ids);
  } catch (e) { console.warn("[chat] Glocken-Aufräumen", e); }
}

const _chatRepositoryRoh = {
  async nachrichten(konvId) { return backends[chatBackend()].nachrichten(konvId); },
  /** Q30 (« La lecture seule (vue empruntée R6, fil archivé) n'existe qu'à
   *  l'écran », 02.09.2026, agents — Proprietaire a tranché : bug franc). La garde
   *  de MaChatSchichten.jsx vit AUSSI ici, donc pour les deux backends et pour
   *  tout appelant (autre écran, rejeu, vue empruntée qui oublie `nurLesen`).
   *  `konvArchiviert` ne rend `true` que sur un id à semaine datable : on ne
   *  refuse que ce qu'on SAIT fermé. */
  /** 04.09.2026 (20 h 05) — LE CHANTIER ÉCRIT, LE BUREAU L'APPREND.
   *  C'est le tort exact que Proprietaire a nommé : ce chemin-ci ne prévenait
   *  PERSONNE. Les destinataires sont les profils qui ont le droit d'écrire
   *  sur ce fil (matrice) plus la Teamleitung — moins l'émetteur. */
  async senden(konvId, msg, optionen) {
    const r = await fassadeSenden(konvId, msg, optionen);
    if (!r || r.verboten || r.leer) return r;
    // 12.09.2026 — LE FIL D'UNE ABTEILUNG SONNE CHEZ ELLE, ET NULLE PART AILLEURS.
    if (istAbteilungFaden(konvId)) {
      const t = abteilungAusKonvId(konvId);
      const mm = msg || {};
      // Un homme qui réécrit ROUVRE le fil : le bureau avait classé l'affaire,
      // elle revient d'elle-même en haut de la boîte. Sans cela, sa question
      // tomberait dans une conversation que plus personne ne regarde.
      // Elle porte DÉJÀ le « seulement si archivé » (`reaktivieren` rend
      // `{ schon: true }` sans rien écrire sur un fil ouvert), donc la règle
      // ne vit qu'à UN endroit. Objet BRUT : on ne se remet pas dans la file
      // d'écritures sérialisées, qui nous attendrait nous-mêmes.
      try {
        await _chatRepositoryRoh.reaktivieren(konvId, { akteur: mm.vonName || null, automatisch: true });
      } catch (e) { console.warn("[chat] reaktivieren", e); }
      await laeuteAlle(chatNachrichtNotifs({
        konvId,
        baustelle: (t && t.abteilung.label) || "Abteilung",
        vonRolle: mm.vonRolle || null,
        vonMaId: mm.vonId || null,
        vonName: mm.vonName || "",
        text: mm.text || "",
        datei: !!(mm.dateiId || mm.dateiName),
        msgId: nachrichtSchluessel(r, mm),
        ts: (r && r.msg && r.msg.ts) || new Date().toISOString(),
        // Un message de l'homme sonne dans l'Abteilung ; une réponse du bureau
        // sonne chez l'homme (l'écran passe son id dans `empfaengerMaIds`).
        // Ce chemin est celui de l'HOMME : sa question sonne dans l'Abteilung.
        // La réponse du bureau passe par `dispoSenden`, plus haut.
        empfaengerRollen: abteilungEmpfaenger(konvId, null),
      }));
      return r;
    }
    // 24.10.2026 · LOT T10 (gate sweep ⑩) — LE FIL PRIVÉ A UN DESTINATAIRE,
    // ET CE N'EST PAS LE BUREAU. La règle ③ du 04.09 (« un fil privé ne sonne
    // pas au bureau ») reste entière : rien ne part vers `dispo:*` ici. Ce
    // qu'elle ne disait pas, et que le banc a mesuré
    // (BEWEIS-BANC-2026-12-02.jsonl:40, `avis: []`), c'est que l'AUTRE
    // COLLÈGUE n'était prévenu par personne — il découvrait le message en
    // ouvrant l'onglet. La lecture de « qui est en face » est pure et vit à
    // part (`privatEmpfaenger.js`) ; le payload reste la fabrique unique.
    if (istPrivatFaden(konvId)) {
      const m = msg || {};
      const sd = await stammdatenRoh();
      const { maIds, unbekannt } = privatEmpfaenger(konvId,
        { maId: m.vonId, name: m.vonName }, (sd && sd.mitarbeiter) || []);
      // n°102 : le silence ne passe pas pour un envoi — un nom du fil qu'aucun
      // compte ne porte se DIT, il ne se perd pas.
      if (unbekannt.length) console.warn("[chat] fil privé sans compte", konvId, unbekannt);
      await laeuteAlle(chatNachrichtNotifs({
        konvId,
        // Un mot privé ne nomme pas de chantier : son titre porte l'auteur.
        baustelle: m.vonName || "",
        vonRolle: m.vonRolle || null,
        vonMaId: m.vonId || null,
        vonName: m.vonName || "",
        text: m.text || "",
        datei: !!(m.dateiId || m.dateiName),
        msgId: nachrichtSchluessel(r, m),
        ts: (r && r.msg && r.msg.ts) || new Date().toISOString(),
        empfaengerMaIds: maIds,
      }));
      return r;
    }
    if (!istBaustellenFaden(konvId)) return r; // ni fil de fait ni id serveur : rien à sonner ici
    const o = optionen || {};
    const m = msg || {};
    // Un message de la Disposition passe par `dispoSenden` : ce chemin-ci est
    // celui du chantier, et `vonRolle` n'y vaut que si l'appelant l'a nommé.
    const rechte = o.schreibRechte !== undefined ? o.schreibRechte : await schreibRechteAusStammdaten();
    await laeuteAlle(chatNachrichtNotifs({
      konvId,
      baustelle: m.baustelle || o.baustelle || "",
      vonRolle: m.vonRolle || null,
      vonMaId: m.vonId || null,
      vonName: m.vonName || "",
      text: m.text || "",
      datei: !!(m.dateiId || m.dateiName),
      msgId: nachrichtSchluessel(r, m),
      ts: (r && r.msg && r.msg.ts) || new Date().toISOString(),
      empfaengerRollen: dispoChatRollen(rechte, m.vonRolle || null),
    }));
    return r;
  },

  // ------------------------------------------------------------
  //  04.09.2026 — ronde ABC · LA DISPOSITION ÉCRIT SUR LE FIL DU CHANTIER.
  //  (liste A ① / S61.) La porte est ICI et pas seulement à l'écran : un
  //  garde-fou que l'écran est seul à tenir n'en est pas un (Q30, A1).
  //
  //  TROIS VERROUS, dans cet ordre :
  //   ① le DROIT — `darfDispoChatSchreiben` lit la matrice (logic.js), donc
  //     la Geschäftsführung peut l'ouvrir ou le fermer sans toucher au code ;
  //   ② le fil ARCHIVÉ et la vue empruntée — portés par `fassadeSenden`,
  //     inchangés : la Dispo n'a aucun privilège sur un chantier terminé ;
  //   ③ LE MOIS CLOS — il n'a RIEN à verrouiller de plus ici, et ça se
  //     déclare au lieu de se deviner : un fil dont la dernière journée est
  //     passée est DÉJÀ refusé par ②, et une journée d'un mois clos est
  //     forcément passée. Le verrou du mois clos serait donc, sur ce fil, une
  //     seconde porte plus LARGE que celle qui tient déjà. Et un message de
  //     chat ne porte ni argent ni preuve : il ne rouvre aucun chiffre payé.
  //
  //  LA CLOCHE : l'équipe planifiée est prévenue, une notification par
  //  personne et par fil, d'id DÉTERMINISTE — un second message REMPLACE
  //  l'avis au lieu d'empiler dix lignes (même règle que `erinnern` du Brett).
  //  Best-effort : un message écrit ne se dé-écrit pas parce qu'une cloche
  //  est tombée.
  //  LE VERLAUF : `kv.senden` écrit DÉJÀ `nachricht_gesendet` avec l'auteur,
  //  le fil, l'id du message et — depuis aujourd'hui — le RÔLE de qui parle.
  //  Une seconde ligne ici donnerait deux entrées pour un seul fait.
  // ------------------------------------------------------------
  async dispoSenden(konvId, msg, { drole, schreibRechte, nurLesen, empfaenger } = {}) {
    // ------------------------------------------------------------
    //  12.09.2026 — LE BUREAU RÉPOND À UN HOMME (ordre de Proprietaire, « et vice
    //  versa »). Le droit ne se lit pas dans la matrice du plan : c'est le
    //  LIEN DIRECT avec les hommes qui tranche. Un profil Lohn n'a aucun droit
    //  sur le plan et doit pourtant pouvoir répondre à une question de paie.
    //  La cloche, elle, ne va qu'à l'homme : son Abteilung n'a pas à être
    //  prévenue de sa propre réponse.
    // ------------------------------------------------------------
    // ------------------------------------------------------------
    //  07.10.2026 · Q5 — LE FIL D'UN FAIT DÉLÉGUÉ.
    //
    //  Deux bouts, et personne d'autre : celui qui a délégué et le profil à
    //  qui le fait est confié. Le droit ne se lit pas dans la matrice —
    //  elle dit qui planifie et qui documente, pas qui participe à une
    //  conversation. C'est la même doctrine que le fil d'Abteilung juste
    //  dessous : celui qui reçoit peut répondre, et personne ne s'invite.
    //
    //  La cloche va au PROFIL d'en face, jamais à une personne : le gérant
    //  d'un profil change, part en congé, est remplacé. Et celui qui écrit
    //  ne se prévient pas lui-même.
    // ------------------------------------------------------------
    if (istFaktFaden(konvId)) {
      if (!darfFaktFadenSchreiben(konvId, drole)) return { verboten: "keinRecht" };
      const r0 = await fassadeSenden(konvId, { ...(msg || {}), vonRolle: drole || null }, { nurLesen });
      if (!r0 || r0.verboten || r0.leer) return r0;
      const t = faktFadenRollen(konvId);
      const andere = (t ? t.rollen : []).filter((x) => x !== clean(drole));
      const m0 = msg || {};
      await laeuteAlle(() => chatNachrichtNotifs({
        konvId,
        baustelle: clean(m0.fakt && m0.fakt.id) || "",
        vonRolle: drole || null,
        vonMaId: null,
        vonName: m0.vonName || "",
        text: m0.text || "",
        datei: !!(m0.dateiId || m0.dateiName),
        msgId: nachrichtSchluessel(r0, m0),
        ts: (r0 && r0.msg && r0.msg.ts) || new Date().toISOString(),
        empfaengerRollen: andere,
        empfaengerMaIds: [],
      }));
      return r0;
    }
    if (istAbteilungFaden(konvId)) {
      const t = abteilungAusKonvId(konvId);
      if (!t || !darfAbteilungChat(drole, t.abteilungId)) return { verboten: "keinRecht" };
      const r0 = await fassadeSenden(konvId, { ...(msg || {}), vonRolle: drole || null }, { nurLesen });
      if (!r0 || r0.verboten || r0.leer) return r0;
      const m0 = msg || {};
      // SIM5 · ABW-CHAT-203-01 — LE BUREAU QUI RÉPOND ROUVRE AUSSI LE FIL.
      // Wortlaut n°203 dit « quand QUELQU'UN y réécrit », et l'ordre du même
      // jour met les deux bouts sur le même pied (« et vice versa »). La
      // règle vivait dans `senden` seule : la réponse d'une Abteilung restait
      // donc dans un fil classé, que son propre Posteingang ne montre plus
      // (il filtre sur `archiviert`) alors que la cloche était partie. C'est
      // la leçon de Q30, citée plus haut : une règle que l'écran est seul à
      // tenir n'en est pas une. MÊME FONCTION que l'homme, pas une copie de
      // sa condition — `reaktivieren` ne touche rien sur un fil ouvert.
      // Avant la cloche : quand l'avis tombe, le fil est déjà revenu.
      try {
        await _chatRepositoryRoh.reaktivieren(konvId, { akteur: m0.vonName || null, automatisch: true });
      } catch (e) { console.warn("[chat] reaktivieren", e); }
      await laeuteAlle(() => chatNachrichtNotifs({
        konvId,
        baustelle: t.abteilung.label,
        vonRolle: drole || null,
        vonMaId: null,
        vonName: m0.vonName || "",
        text: m0.text || "",
        datei: !!(m0.dateiId || m0.dateiName),
        msgId: nachrichtSchluessel(r0, m0),
        ts: (r0 && r0.msg && r0.msg.ts) || new Date().toISOString(),
        empfaengerRollen: [],
        empfaengerMaIds: empfaengerMaIdsVon(empfaenger),
      }));
      return r0;
    }
    if (!darfDispoChatSchreiben(drole, schreibRechte)) return { verboten: "keinRecht" };
    const r = await fassadeSenden(konvId, { ...(msg || {}), vonRolle: drole || null },
      { nurLesen: !!nurLesen });
    if (!r || r.verboten || r.leer) return r;
    // 04.09.2026 (20 h 05) — DEUX MANQUES, RÉPARÉS PAR LA MÊME FABRIQUE.
    //  ① le payload était écrit À LA MAIN ici, au niveau « normal » — un
    //    niveau qui n'existe pas dans la maison (kritisch / wichtig / info) :
    //    `istOffen` le lisait « ne bloque jamais », donc la cloche n'entrait
    //    dans AUCUN badge. Un message reçu, aucun signe.
    //  ② les AUTRES profils du bureau n'apprenaient rien : deux Einsatzleiter
    //    sur le même chantier ignoraient ce que l'autre avait promis.
    // L'id passe de (fil × personne) à (message × personne) : deux messages
    // sont deux faits, et écraser le premier effacerait une consigne que
    // personne n'a lue.
    const m = msg || {};
    await laeuteAlle(() => chatNachrichtNotifs({
      konvId,
      baustelle: m.baustelle || "",
      vonRolle: drole || null,
      vonMaId: m.vonId || null,
      vonName: m.vonName || "",
      text: m.text || "",
      datei: !!(m.dateiId || m.dateiName),
      msgId: nachrichtSchluessel(r, m),
      ts: (r && r.msg && r.msg.ts) || new Date().toISOString(),
      empfaengerRollen: dispoChatRollen(schreibRechte, drole || null),
      empfaengerMaIds: (empfaenger || []).map((p) => p && p.id).filter(Boolean),
    }));
    return r;
  },
  /** 04.09.2026 (20 h 05) — LIRE LE FIL SOLDE SA CLOCHE. Sans cela, l'avis
   *  « Neue Nachricht » resterait ouvert après que le message a été lu là où
   *  il se lit vraiment : la cloche affirmerait un travail déjà fait.
   *  `kanal` permet à un autre lecteur que le Mitarbeiter (un profil Dispo,
   *  `dispo:<rolle>`) de solder le sien — voir `offen`. */
  async alsGelesen(konvId, michId, { kanal } = {}) {
    const r = await backends[chatBackend()].alsGelesen(konvId, michId);
    await raeumeFadenGlocken(konvId, clean(kanal) || (michId ? "ma:" + michId : null));
    return r;
  },
  /** 04.09.2026 — R6. Les trois portes de correction du fil. La garde de fil
   *  ARCHIVÉ vit ICI comme pour `senden` (Q30 : « écran ET réseau ») : un fil
   *  qu'on ne peut plus alimenter ne se réécrit pas non plus.
   *
   *  BUGS-947 S100-2 — ELLES PASSENT PAR LE BACKEND DU MOMENT. Elles allaient
   *  TOUJOURS au KV, avec ce motif : « le backend `tables` n'a pas
   *  d'équivalent — le sidecar KV reste écrit dans les deux modes
   *  (Doppelschreiben 24.07) ». Deux choses l'ont démenti. Le Doppelschreiben
   *  est COUPÉ par défaut depuis le rollback du 24.07 (`dualSchreiben`, en bas
   *  de storage.js) : le miroir n'est plus écrit qu'en best-effort par
   *  `tables.senden`, et il peut manquer. Et surtout l'écran, en mode tables,
   *  lit les ids de la TABLE : les passer au KV ne pouvait rien trouver, et
   *  l'homme qui se corrigeait dans sa fenêtre de trente minutes recevait
   *  « nichtGefunden ». Le backend `tables` a désormais son équivalent, et le
   *  miroir KV y est écrit en second. */
  async nachrichtBearbeiten(konvId, nachrichtId, opt) {
    const r = await backends[chatBackend()].nachrichtBearbeiten(konvId, nachrichtId,
      { ...(opt || {}), archiviert: konvArchiviert(konvId, undefined, { nachtGnade: true }) === true }); if (bearbeitungGlockeAn()) void laeuteBearbeitung(konvId, r, { rechte: schreibRechteAusStammdaten, stammdaten: stammdatenRoh }); return r;   // n°146 : en tâche de fond ; AUS = la prod
  },
  async nachrichtZuruecknehmen(konvId, nachrichtId, opt) {
    const r = await backends[chatBackend()].nachrichtZuruecknehmen(konvId, nachrichtId,
      { ...(opt || {}), archiviert: konvArchiviert(konvId, undefined, { nachtGnade: true }) === true }); if (ruecknahmeGlockeAn()) void raeumeNachrichtGlocken(konvId, r && r.msg, { rechte: schreibRechteAusStammdaten, stammdaten: stammdatenRoh }); return r;   // nuit 21.11 : la bulle retirée retire ses cloches (ruecknahmeGlocken.js) — en tâche de fond : le retrait n'attend pas la porte des cloches (hors ligne, réseau mort)
  },
  async lesungZuruecknehmen(konvId, michId) { return kv.lesungZuruecknehmen(konvId, michId); },
  async bilanz(konvId, michId) { return backends[chatBackend()].bilanz(konvId, michId); },

  // ------------------------------------------------------------
  //  12.09.2026 — L'ÉCRAN DE RÉCEPTION DE LA DISPOSITION.
  //
  //  « Il doit avoir un écran de réception au niveau de la Disposition »
  //  (Proprietaire). Un profil y voit les fils que les hommes ont adressés à SON
  //  Abteilung : qui a écrit, quand, le dernier mot, combien de non lus.
  //
  //  D'OÙ VIENNENT LES FILS : `state:chatindex`, l'index que `senden` tient
  //  déjà pour la sauvegarde. Aucune autre liste à maintenir, donc aucune
  //  seconde vérité à faire diverger de la première.
  // ------------------------------------------------------------
  // ------------------------------------------------------------
  //  12.09.2026 — L'ARCHIVAGE DES ANCIENNES CONVERSATIONS (ordre de Proprietaire :
  //  « un système d'archivage d'ancienne conversation doit également être mis
  //  sur pied »).
  //
  //  UNE CONVERSATION ARCHIVÉE N'EST PAS UNE CONVERSATION EFFACÉE. Elle sort
  //  de la boîte de réception, elle se relit en entier, et elle revient d'elle
  //  même dès qu'un homme réécrit : sa question ne doit pas se perdre parce
  //  que le bureau avait classé l'affaire. Le classement se trace (qui, quand,
  //  pourquoi) : il change ce qu'un écran montre, donc il se rend des comptes.
  // ------------------------------------------------------------
  /** @rueckweg reaktivieren — un fil archivé se rouvre. */
  async archivieren(konvId, { akteur = null, drole = null, grund = "" } = {}) {
    if (!konvId) return { fehler: "keinFaden" }; if (abteilungGesteVerboten(drole, konvId)) return { nurAnsicht: true };   // e19b (chat:abteilung_gesten_eigene) : rien n'est écrit
    const store = (await sGet(CHAT_KONV_KEY(konvId), null)) || { messages: [] };
    if (store.archiviertAm) return { schon: true, archiviertAm: store.archiviertAm };
    const am = new Date().toISOString();
    await sSet(CHAT_KONV_KEY(konvId), { ...store, archiviertAm: am, archiviertVon: clean(akteur) || null, archivGrund: clean(grund) || null });
    await logEreignis({ domaene: "chat", aktion: "faden_archiviert", akteur: clean(akteur) || null,
      rolle: drole || null, ref: konvId, nachher: am, grund: clean(grund) || null,
      details: { konvId, nachrichten: ((store.messages || []).length) } });
    invalidate(konvId);
    return { archiviertAm: am };
  },

  /** Rouvrir : le bureau y revient, ou un homme réécrit (voir `senden`). */
  async reaktivieren(konvId, { akteur = null, drole = null, automatisch = false } = {}) {
    if (!konvId) return { fehler: "keinFaden" }; if (!automatisch && abteilungGesteVerboten(drole, konvId)) return { nurAnsicht: true };   // e19b : à la main seulement (un message reçu rouvre toujours)
    const store = await sGet(CHAT_KONV_KEY(konvId), null);
    if (!store || !store.archiviertAm) return { schon: true };
    const rest = { ...store };
    delete rest.archiviertAm; delete rest.archiviertVon; delete rest.archivGrund;
    await sSet(CHAT_KONV_KEY(konvId), rest);
    await logEreignis({ domaene: "chat", aktion: "faden_wieder_geoeffnet", akteur: clean(akteur) || null,
      rolle: drole || null, ref: konvId, vorher: store.archiviertAm,
      grund: automatisch ? "neue Nachricht" : null, details: { konvId, automatisch: !!automatisch } });
    invalidate(konvId);
    return { wiederGeoeffnet: true };
  },

  async abteilungPosteingang({ drole = null, michId = null, abteilungIds = null } = {}) {
    { const kw = kommWelt(); if (kw) return kw.postfach; }
    const erlaubt = abteilungIds
      ? CHAT_ABTEILUNGEN.filter((a) => abteilungIds.includes(a.id))
      : chatAbteilungenLesen(drole);   // 17.11 komm:alle_sehen : AUS = chatAbteilungenFuer ; EIN = + POST_OFFEN, en lecture (chat/abteilungLesen.js)
    if (!erlaubt.length) return [];
    const ids = new Set(erlaubt.map((a) => a.id));
    // n°442 — LES CANDIDATS SE CALCULENT AVANT DE SE LIRE. L'index reste une
    // source, il n'est plus LA source : pour chacune de mes Abteilungen et
    // chaque homme du registre, l'identifiant du fil se déduit exactement
    // comme le salarié le déduit de son côté (`abteilungKonvId`). Un fil que
    // l'index avait manqué se retrouve donc ici, et se répare plus bas.
    // Le coût est borné : mes Abteilungen (une seule pour un profil de métier,
    // dix pour la direction) fois les hommes au registre.
    // 11.11 · M3.perf-team : l'index et le registre partent ENSEMBLE (ils ne dépendent pas l'un de l'autre) — un aller-retour
    // de moins à l'ouverture de Team ; mêmes lectures, mêmes replis.
    const [index, mitarbeiter] = await Promise.all([
      Promise.resolve().then(() => sGet("state:chatindex", [])).then((i) => (Array.isArray(i) ? i : []), () => []),
      Promise.resolve().then(() => sGet(STAMMDATEN_KEY, null)).then((sd) => ((sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : []), () => []),
    ]);
    // BUGS-947 S099-5 — LA COLLISION DE NOMS, DITE AU LIEU D'ETRE SUBIE. Deux
    // entrees du registre dont le nom rend le meme slug partagent une boite ;
    // le dedoublonnage `gesehen` ci-dessous faisait simplement DISPARAITRE le
    // second homme de cette liste. On ne peut pas changer l'id sans migrer les
    // fils existants (chat/logic.js, en-tete de `abteilungKonvId`), mais le
    // resultat porte desormais les deux noms concernes.
    const konflikte = abteilungNamensKonflikte(mitarbeiter);
    const kandidaten = [];
    const gesehen = new Set();
    for (const a of erlaubt) {
      for (const m of mitarbeiter) {
        const nom = clean(m && m.name);
        if (!nom) continue;
        const k = abteilungKonvId(a.id, nom);
        // BUGS-947 S099-5 — un nom qui ne laisse aucun slug ne designe personne.
        if (!k || gesehen.has(k)) continue;
        gesehen.add(k); kandidaten.push(k);
      }
    }
    // L'index apporte ce que le calcul ne peut pas connaître : les fils d'un
    // homme qui a quitté la maison, dont le nom n'est plus au registre. Son
    // courrier ne disparaît pas de la boîte parce qu'il est parti.
    for (const k of index) { if (!gesehen.has(k)) { gesehen.add(k); kandidaten.push(k); } }
    const imIndex = new Set(index);
    const out = []; const zuLesen = kandidaten.filter((k) => { const t = abteilungAusKonvId(k); return !!t && ids.has(t.abteilungId); });
    // 26.10.2026 · W2 P10 — UNE lecture groupée (`sGetViele` : 60 clefs par aller, seules les clefs qui EXISTENT reviennent) au lieu d'un `sGet` en série par candidat (870 pour la direction, 7 fils réels) ; versions, miroir et file d'attente restent ceux de `sGet`, et le repli clef par clef garde l'ancien isolement.
    if (chatBilanzServer()) { const fertig = await posteingangAusBilanz({ zuLesen, imIndex, konflikte, michId, drole }); if (fertig) return fertig; } let gelesen; try { gelesen = await sGetViele(zuLesen.map(CHAT_KONV_KEY), null); } catch { gelesen = {}; for (const k of zuLesen) { try { gelesen[CHAT_KONV_KEY(k)] = await sGet(CHAT_KONV_KEY(k), null); } catch { gelesen[CHAT_KONV_KEY(k)] = null; } } }   // EXT-32 P10 (interrupteur, éteint par défaut) : le bilan au serveur, voir la fin du fichier
    for (const konvId of zuLesen) {
      const t = abteilungAusKonvId(konvId);
      const store = gelesen[CHAT_KONV_KEY(konvId)] ?? null;
      const messages = (store && Array.isArray(store.messages) ? store.messages : []).filter(Boolean);
      if (!messages.length) continue;
      // n°442 — LA RÉPARATION AU PASSAGE. Ce fil porte des messages et n'était
      // pas à l'index : l'écriture d'index avait échoué le jour de l'envoi.
      // On le répare maintenant, pour que la SAUVEGARDE le retrouve elle aussi
      // — c'est le second dommage que l'entrée manquante causait, et le plus
      // durable, puisque l'index est le seul chemin du backup vers les blobs.
      // TRAIN 2 (17.10.2026, Proprietaire) — LA RÉPARATION EST UNE ÉCRITURE, ET
      // UNE PORTE QUI ÉCRIT DEMANDE UN DROIT. Le droit est celui du fil même
      // (« vice versa », 12.09) : qui reçoit le courrier de cette Abteilung
      // peut écrire son index — personne d'autre. Un appel par `abteilungIds`
      // explicites sans profil admis LIT le fil mais ne répare pas : l'index
      // attend un ayant droit, et le courrier se lit quand même.
      if (!imIndex.has(konvId) && !abteilungChatRolleFehler(drole, t.abteilungId)) {
        imIndex.add(konvId);
        // 15.10.2026 (LAUF 4 · K1, défaut mesuré) — LA RÉPARATION RENTRE DANS
        // LA FILE, ET LA LECTURE NE L'ATTEND PAS. Les deux contraintes sont
        // vraies en même temps, et le code ne tenait que la seconde :
        //  · `abteilungPosteingang` est déclarée `nurLesen` (`:1141`), donc
        //    HORS de la file `chat:schreiben` — décision du 23.09, juste : une
        //    lecture très fréquente ne doit pas attendre derrière `alsGelesen`
        //    et les cloches (banc `be-2309-die-lesungen-stehen-nicht-in-der-schlange`) ;
        //  · mais `chatIndexEintragen` (`:123-137`) fait `sGet` puis `sSet` sur
        //    `state:chatindex` SANS sérialisation propre, et son autre appelant
        //    `senden` (`:235`) est DANS la file. Deux chemins, une seule clef,
        //    lecture-modification-écriture entrelaçable : une entrée d'index
        //    pouvait se PERDRE — exactement le dommage que le n°442 nomme, « l'index
        //    est le seul chemin du backup vers les blobs ».
        // La réparation passe donc PAR LA FILE, et on l'attend : le banc du
        // n°442 exige qu'elle soit faite au retour de la lecture (« le bureau
        // répare l'index AU PASSAGE »), et la différer rendrait ce banc faux.
        // Le coût est borné et il ne touche pas la décision du 23.09 : seule la
        // branche de RÉPARATION entre dans la file — une fois par fil manqué —
        // et le chemin ordinaire reste hors file, mesuré par le banc be-2309.
        // `nurLesen` est une décision de FILE pour l'appelante, pas une
        // promesse que rien ne s'écrit.
        await sSeriell("chat:schreiben", async () => {
          const repariert = await chatIndexEintragen(konvId);
          // 23.09.2026 (Gate Sweep ⑨) — ET LA RÉPARATION SE DIT. Elle écrit
          // l'index de la sauvegarde ; elle n'arrive qu'une fois par fil manqué,
          // et c'est exactement la ligne qu'on cherchera le jour où un backup
          // aura oublié une conversation (n°442). Seule une VRAIE réparation
          // écrit (`neu`) : un fil déjà inscrit ne raconte rien.
          if (repariert && repariert.neu) {
            try {
              await logEreignis({ domaene: "chat", aktion: "chatindex_repariert", ref: konvId,
                vorher: "fehlt", nachher: "im Index",
                details: { konvId, abteilung: t.abteilung || null } });
            } catch (e) { console.warn("[chat] Verlauf", e); }
          }
        }).catch((e) => console.warn("[chat] index non réparé pour " + konvId + " :", e && e.message));
      }
      const letzte = messages[messages.length - 1];
      const bilanz = chatBilanz({ messages }, michId);
      // Le NOM de l'homme se lit sur SES messages (ceux sans rôle) : un slug
      // d'id ne rend ni les accents ni la casse, et deux hommes peuvent le
      // partager. Le fil lui-même porte la vérité.
      const vonMa = [...messages].reverse().find((m) => m && !m.vonRolle && clean(m.vonName) && m.vonName !== "—");
      out.push({
        konvId,
        abteilungId: t.abteilungId,
        abteilung: t.abteilung,
        wer: clean(vonMa && vonMa.vonName) || t.werSlug,
        maId: (vonMa && vonMa.vonId) || null,
        anzahl: messages.length,
        ungelesen: (bilanz && bilanz.ungelesen) || 0,
        letzteTs: letzte.ts || null,
        letzterText: clean(letzte.text).slice(0, 160),
        letzterVon: clean(letzte.vonName) || clean(letzte.vonRolle) || "",
        vomBuero: !!letzte.vonRolle,
        archiviert: !!store.archiviertAm,
        archiviertAm: store.archiviertAm || null,
        archiviertVon: store.archiviertVon || null,
        // BUGS-947 S099-5 — les noms du registre qui tombent sur CE slug, quand
        // ils sont plusieurs. `null` quand la boite n'appartient qu'a un homme :
        // un tableau vide se lirait comme « mesure faite, zero conflit » la ou
        // il n'y a rien a signaler (doctrine n°450, `null` n'est pas `[]`).
        namensKonflikt: konflikte.get(t.werSlug) || null,
      });
    }
    out.sort((a, b) => String(b.letzteTs || "").localeCompare(String(a.letzteTs || "")));
    return out;
  },

  /** Les fils d'UN homme, un par Abteilung — pour son écran à lui. */
  async meineAbteilungsFaeden({ name, michId = null } = {}) {
    const wer = clean(name);
    if (!wer) return [];
    // BUGS-947 S099-5 — L'HOMME DOIT SAVOIR QUE SA BOITE EST PARTAGEE. Il est
    // le premier concerne : c'est son courrier de paie qui se lit chez un
    // autre. Une lecture de plus, la ou le tour en fait deja une par
    // Abteilung ; si le registre ne se lit pas, on ne pretend rien.
    let meinKonflikt = null;
    // 04.11.2026 · AUD-D20-G5-002 — les dix fils d'Abteilung se lisaient par `sGet` EN SÉRIE (dix allers, deux RPC chacun)
    // derrière le registre : ils partent en UN `sGetViele`, en même temps que le registre. Lecture groupée tombée : `sGetViele`
    // relit chaque clef par `sGet` (même repli qu'avant).
    const ids = CHAT_ABTEILUNGEN.map((a) => abteilungKonvId(a.id, wer));
    const [sd, magazine] = await Promise.all([
      sGet(STAMMDATEN_KEY, null).catch(() => null),
      sGetViele(ids.filter(Boolean).map(CHAT_KONV_KEY), null).catch(() => ({})),
    ]);
    try {
      meinKonflikt = abteilungNamensKonflikte((sd && sd.mitarbeiter) || []).get(slug(wer)) || null;
    } catch { /* registre illisible : on ne pretend rien */ }
    const out = [];
    for (const [i, a] of CHAT_ABTEILUNGEN.entries()) {
      const konvId = ids[i];
      // BUGS-947 S099-5 — idem : sans slug de personne, l'id serait la boite
      // commune de tous les noms illisibles. On n'en ouvre aucune.
      if (!konvId) continue;
      const store = (magazine && magazine[CHAT_KONV_KEY(konvId)]) || null;
      const messages = (store && Array.isArray(store.messages) ? store.messages : []).filter(Boolean);
      const letzte = messages.length ? messages[messages.length - 1] : null;
      const bilanz = messages.length ? chatBilanz({ messages }, michId) : null;
      out.push({
        konvId, abteilungId: a.id, abteilung: a, anzahl: messages.length,
        ungelesen: (bilanz && bilanz.ungelesen) || 0,
        letzteTs: letzte ? letzte.ts || null : null,
        letzterText: letzte ? clean(letzte.text).slice(0, 160) : "",
        letzterVon: letzte ? (clean(letzte.vonName) || clean(letzte.vonRolle) || "") : "",
        vomBuero: !!(letzte && letzte.vonRolle),
        archiviert: !!(store && store.archiviertAm),
        archiviertAm: (store && store.archiviertAm) || null,
        namensKonflikt: meinKonflikt,          // S099-5 — voir plus haut
      });
    }
    return out;
  },
  async schichtKonvId(schicht) { return backends[chatBackend()].schichtKonvId(schicht); },
  async direktOeffnen(args) { return backends[chatBackend()].direktOeffnen(args); },

  /** Audit 23.07 — dupB insère un bloc à `abBi` : les ids de chat portent
   *  l'INDEX du bloc → tous les fils bi ≥ abBi de la semaine glissent de +1,
   *  sinon ils s'attachent à la MAUVAISE Baustelle. Ordre descendant = pas de
   *  collision. Best-effort (les fils antérieurs à state:chatindex restent). */
  async bloeckeVerschieben(weekTag, abBi) {
    const slugTag = slug(weekTag);
    const idx = await sGet("state:chatindex", []); if (!frischGelesen("state:chatindex") || leseFehlerFuer("state:chatindex")) throw h3VerschiebenAbgebrochen(["state:chatindex"], weekTag, abBi);   // H3 · tour 3 : l'index lu en échec n'est JAMAIS réécrit (il effacerait les fils des autres)
    if (!Array.isArray(idx) || !idx.length) return 0;
    const parse = (id) => {
      const d = String(id || "").match(/^d_([bs]_.+?_b\d+(?:_t\d+)?)_(.+)$/);
      const basis = d ? d[1] : String(id || "");
      const m = basis.match(/^([bs]_(.+)_b)(\d+)((?:_t\d+)?)$/);
      return m ? { prefix: m[1], slugTag: m[2], bi: Number(m[3]), rest: m[4], paar: d ? d[2] : null } : null;
    };
    const moves = [];
    const indexNeu = idx.map((id) => {
      const p = parse(id);
      if (!p || p.slugTag !== slugTag || p.bi < abBi) return id;
      const nach = p.paar ? `d_${p.prefix}${p.bi + 1}${p.rest}_${p.paar}` : `${p.prefix}${p.bi + 1}${p.rest}`;
      moves.push({ von: id, nach, bi: p.bi });
      return nach;
    });
    if (!moves.length) return 0;
    moves.sort((a, b) => b.bi - a.bi); // du plus grand index vers le plus petit
    const gelesen = await h3FaedenSicherLesen(moves).catch((e) => { throw h3VerschiebenAbgebrochen(e.chatUnsicher || [], weekTag, abBi, e); });   // H3 · audit prod 06.11.2026 (fin du fichier) : TOUT est lu d'abord ; un fil lu en échec arrête tout AVANT la première écriture
    for (const g of gelesen) {
      if (g.store == null) continue;   // H3 : une source que le serveur dit ABSENTE n'écrit rien (ni cible ni null)
      await sSet(CHAT_KONV_KEY(g.nach), g.store); await sSet(CHAT_KONV_KEY(g.von), null);   // H3 : la cible d'abord, la source ensuite seulement
    }
    await sSet("state:chatindex", indexNeu); if (!DEMO) sb().then((s) => s.rpc("chat_faeden_nebendaten_verschieben", { p_paare: moves.map((m) => ({ von: m.von, nach: m.nach })) })).then((r) => { if (r && r.error && !["PGRST202", "42883"].includes(r.error.code)) console.warn("[chat] nebendaten", r.error); }, (e) => console.warn("[chat] nebendaten", e));   // D3 (rev-chat 11.11) : réactions, Umfragen, Termine, Sprachnachrichten suivent le fil (migration 20261111208000, interrupteur chat_nebendaten, AUS ; RPC absente = comme avant)
    // 03.09.2026 — dette des écritures muettes (doctrine n°158, « corrige
    // tout »). Ce geste RENOMME des fils entiers : chaque conversation
    // bi ≥ abBi change d'identité et suit une AUTRE Baustelle, et l'ancienne
    // clé est mise à `null`. C'est la seule écriture du module qui puisse
    // faire croire qu'un message a été dit sur un autre chantier — et elle se
    // faisait sans un mot. Le journal nomme donc le décalage, sa semaine, son
    // point de départ et le compte de fils emportés ; les paires von → nach
    // sont bornées (les vingt premières) pour qu'une semaine large n'écrive
    // pas une entrée de journal illisible.
    await logEreignis({
      domaene: "chat", aktion: "faeden_verschoben", ref: weekTag,
      vorher: moves.map((m) => m.von).slice(0, 20).join(", "),
      nachher: moves.map((m) => m.nach).slice(0, 20).join(", "),
      details: { weekTag, abBi, verschoben: moves.length,
        faeden: moves.slice(0, 20).map((m) => ({ von: m.von, nach: m.nach })) },
    });
    queryClient.invalidateQueries({ queryKey: ["chat"] });
    queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
    return moves.length;
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const chatRepository = seriellesRepository("chat:schreiben", _chatRepositoryRoh, {
  // 23.09.2026 (bloc BE, tour 3) — LES LECTURES PURES SORTENT DE LA FILE. Le
  // commentaire ci-dessus le promettait (« les lectures pures restent hors
  // file ») et rien ne le faisait : `nachrichten`, `bilanz`, les fils
  // d Abteilung et le Posteingang faisaient la queue derriere `alsGelesen`,
  // les cloches et les badges que chaque envoi declenche par `invalidate()`.
  // Mesure a l ecran : un message de groupe envoye (composeur vide, la porte
  // a dit oui) et AUCUNE bulle ne le relisait 25 s plus tard. Les quatre
  // methodes nommees ne font que lire (`sGet`) : les sortir ne perd rien.
  nurLesen: ["nachrichten", "bilanz", "meineAbteilungsFaeden", "abteilungPosteingang"],
  // 17.09.2026 — domaine `nachrichten` : les quatorze profils, parce que les
  // quatorze ecrivent. Le FIL DE CHANTIER garde sa garde propre, plus
  // etroite : `dispoSenden` demande deja `darfDispoChatSchreiben`
  // (chat/logic.js:303), qui lit `plan` et `material`. Les deux jouent.
  wache: torWache("nachrichten", {
    je: { dispoSenden: "nachrichten" },
  }),
});

// ============================================================
//  Seed DÉMO — Mitarbeiter 115, 2 Schichten AVEC équipe → 2 chats de groupe
//  (messages de l'équipe) + 1 conversation PRIVÉE avec un collègue de son
//  Schicht. Idempotent (flag `demo` sur le 1er message d'un fil).
// ============================================================
export async function seedeDemoChat(data, michName = "Enno Sandmark") {
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  // Un fil par Baustelle (Wortlaut 19.07) — le seed suit la même unité de chat.
  const schichten = maBaustellen(data, michName, heute);
  // Les Baustellen AVEC coéquipier(s) — un chat de groupe n'a de sens qu'à ≥ 2.
  const mitTeam = schichten.filter((s) => s.teamOhneMich.length >= 1);
  const ziele = mitTeam.slice(0, 2); // 2 chats de groupe seedés
  const mk = (o) => ({ ...baueChatNachricht(o), demo: true });
  const t = (min) => new Date(Date.now() - min * 60000).toISOString();
  const michId = (maByNameSafe(data, michName) || {}).id || "enno-sandmark";

  for (const [idx, s] of ziele.entries()) {
    const key = CHAT_KONV_KEY(s.id);
    // sGet est ASYNCHRONE — sans await, le test d'idempotence lisait une
    // Promise et chaque relance de la démo écrasait les messages utilisateur.
    const store = await sGet(key, { messages: [] });
    const apply = (cur) => {
      if (cur && Array.isArray(cur.messages) && cur.messages.some((m) => m.demo)) return cur; // déjà semé
      const kollege = s.teamOhneMich[0];
      const kId = (maByNameSafe(data, kollege.name) || {}).id || kollege.name;
      const messages = idx === 0 ? [
        mk({ text: `Servus zusammen 👋 — Treffpunkt für ${s.baustelle} steht. Ich bin 15 Min früher da.`,
          vonName: kollege.name, vonId: kId, ts: t(180) }),
        mk({ text: "Top, danke! Ich bringe die Absperrung mit. Bis gleich.",
          vonName: michName, vonId: michId, ts: t(150) }),
        mk({ text: "Wetter soll passen. Handschuhe nicht vergessen 🧤",
          vonName: kollege.name, vonId: kId, ts: t(60) }),
      ] : [
        mk({ text: `Für ${s.baustelle}: Zufahrt ist die Ostseite, Schranke ist offen.`,
          vonName: kollege.name, vonId: kId, ts: t(240) }),
        mk({ text: "Alles klar, ich fahre direkt zur Ostseite. Danke dir!",
          vonName: michName, vonId: michId, ts: t(210) }),
      ];
      return { ...(cur || {}), messages: [...((cur && cur.messages) || []), ...messages] };
    };
    const neu = apply(store);
    if (neu !== store) await sSet(key, neu);
    invalidate(s.id);
  }

  // 1 conversation PRIVÉE : Dorian ↔ 1er collègue de son 1er Schicht en équipe.
  if (ziele.length) {
    const s = ziele[0];
    const kollege = s.teamOhneMich[0];
    const kId = (maByNameSafe(data, kollege.name) || {}).id || kollege.name;
    const dId = direktKonvId(s.id, michName, kollege.name);
    const key = CHAT_KONV_KEY(dId);
    const store = await sGet(key, { messages: [] });
    if (!(store && store.messages && store.messages.some((m) => m.demo))) {
      const messages = [
        mk({ text: `Hey ${michName.split(" ")[0]}, kannst du mich morgen mitnehmen? 🚗`,
          vonName: kollege.name, vonId: kId, ts: t(120) }),
        mk({ text: "Klar, ich hol dich um 05:30 ab. Passt das?",
          vonName: michName, vonId: michId, ts: t(90) }),
        mk({ text: "Perfekt, danke dir! 🙏", vonName: kollege.name, vonId: kId, ts: t(45) }),
      ];
      await sSet(key, { ...(store || {}), messages: [...((store && store.messages) || []), ...messages] });
      invalidate(dId);
    }
  }
  return ziele.map((s) => s.id);
}

function maByNameSafe(data, name) {
  // n°321 : cette fonction est un `maByName` local, et elle répondait à
  // l'octet près pendant que l'autorité de `lib/lohn.js` répond `gleicherName`
  // (n°320). Deux réponses à la même question — le piège du n°319, une
  // troisième fois. Même règle ici, sans rien élargir d'autre.
  const list = (data && data.stammdaten && data.stammdaten.mitarbeiter) || [];
  return list.find((m) => m && gleicherName(m.name, name)) || null;
}

// ============================================================
//  EXT-32 · 28.10.2026 — Audit 26.10 P10/P11 : LE BILAN AU SERVEUR.
//  Derrière `chatBilanzServer()` (read_from["chat:bilanz"] = "server",
//  ÉTEINT par défaut) : le compte, le non-lu, la dernière ligne et l'archive
//  d'un fil viennent de `chat_faden_bilanz` (SECURITY INVOKER, même RLS qu'un
//  GET) au lieu du fil entier. Un groupe que le serveur ne peut pas juger
//  (`null` de sChatBilanz) se lit comme avant ; un appel tombé = tout comme
//  avant. Écart nommé : un `messages` corrompu (non-tableau) compte 0 au badge
//  (il comptait les caractères d'une chaîne).
// ============================================================
/** P11 — `{ konvId: ungelesen }` des fils dont le serveur a rendu le bilan
 *  (fil + fragments de chantier, fusionnés comme `zusammenLegen`), ou `null`. */
export async function chatUngelesenServer(konvIds, michId = null) {
  const ids = [...new Set((konvIds || []).filter(Boolean))];
  if (!ids.length) return {};
  const gruppen = await Promise.all(ids.map((id) => fadenIds(id)));
  const b = await sChatBilanz(gruppen.map((g) => g.map(CHAT_KONV_KEY)), michId || null, true);
  if (!b) return null;
  const aus = {};
  ids.forEach((id, i) => { if (b[i]) aus[id] = b[i].ungelesen; });
  return aus;
}
/** P10 — la boîte des Abteilungen à partir des bilans : mêmes champs, même
 *  ordre, même réparation de l'index que la lecture des fils entiers
 *  (`abteilungPosteingang`). `null` = le serveur ne sait pas : lecture d'avant. */
async function posteingangAusBilanz({ zuLesen, imIndex, konflikte, michId, drole }) {
  const b = await sChatBilanz(zuLesen.map((k) => [CHAT_KONV_KEY(k)]), michId ?? null, false);
  if (!b) return null;
  const offen = zuLesen.filter((_, i) => !b[i]);
  let gelesen = {};
  if (offen.length) { try { gelesen = await sGetViele(offen.map(CHAT_KONV_KEY), null); } catch { gelesen = {}; for (const k of offen) { try { gelesen[CHAT_KONV_KEY(k)] = await sGet(CHAT_KONV_KEY(k), null); } catch { gelesen[CHAT_KONV_KEY(k)] = null; } } } }
  const out = [];
  for (const [i, konvId] of zuLesen.entries()) {
    const t = abteilungAusKonvId(konvId);
    let z;
    if (b[i]) {
      if (!b[i].anzahl) continue;
      z = { anzahl: b[i].anzahl, ungelesen: b[i].ungelesen, letzte: b[i].letzte || {}, archiviertAm: b[i].archiviertAm, archiviertVon: b[i].archiviertVon,
        vonMa: b[i].vonMa.find((m) => m && clean(m.vonName) && m.vonName !== "—") || null };
    } else {
      const store = gelesen[CHAT_KONV_KEY(konvId)] ?? null;
      const messages = (store && Array.isArray(store.messages) ? store.messages : []).filter(Boolean);
      if (!messages.length) continue;
      const bilanz = chatBilanz({ messages }, michId);
      z = { anzahl: messages.length, ungelesen: (bilanz && bilanz.ungelesen) || 0, letzte: messages[messages.length - 1], archiviertAm: store.archiviertAm, archiviertVon: store.archiviertVon,
        vonMa: [...messages].reverse().find((m) => m && !m.vonRolle && clean(m.vonName) && m.vonName !== "—") || null };
    }
    // n°442 / Gate Sweep ⑨ — la réparation de l'index au passage, et elle se dit (voir `abteilungPosteingang`).
    if (!imIndex.has(konvId) && !abteilungChatRolleFehler(drole, t.abteilungId)) {
      imIndex.add(konvId);
      const repariert = await chatIndexEintragen(konvId);
      if (repariert && repariert.neu) {
        try {
          await logEreignis({ domaene: "chat", aktion: "chatindex_repariert", ref: konvId, vorher: "fehlt", nachher: "im Index",
            details: { konvId, abteilung: t.abteilung || null } });
        } catch (e) { console.warn("[chat] Verlauf", e); }
      }
    }
    const letzte = z.letzte;
    out.push({
      konvId, abteilungId: t.abteilungId, abteilung: t.abteilung,
      wer: clean(z.vonMa && z.vonMa.vonName) || t.werSlug, maId: (z.vonMa && z.vonMa.vonId) || null,
      anzahl: z.anzahl, ungelesen: z.ungelesen || 0,
      letzteTs: letzte.ts || null, letzterText: clean(letzte.text).slice(0, 160),
      letzterVon: clean(letzte.vonName) || clean(letzte.vonRolle) || "", vomBuero: !!letzte.vonRolle,
      archiviert: !!z.archiviertAm, archiviertAm: z.archiviertAm || null, archiviertVon: z.archiviertVon || null,
      namensKonflikt: konflikte.get(t.werSlug) || null,
    });
  }
  out.sort((a, b2) => String(b2.letzteTs || "").localeCompare(String(a.letzteTs || "")));
  return out;
}

// ============================================================
//  EXT-38 · 28.10.2026 — Audit 26.10 P11, CÔTÉ `tables` : le badge de N fils
//  en UNE requête (`chat_ungelesen_tabellen`, 20261030391000, SECURITY INVOKER,
//  même RLS que les deux requêtes de `tables.bilanz`). Derrière le même
//  interrupteur que le volet KV (`chatBilanzServer()`, ÉTEINT par défaut).
//  Un fil sans uuid tables n'est pas rendu (l'appelant lit comme avant, par
//  `bilanz`, qui retombe au KV) ; un appel tombé jette (l'appelant lit comme avant).
// ============================================================
/** P11 tables — `{ konvId: ungelesen }` des fils résolus en uuid. */
export async function chatUngelesenTables(konvIds) {
  const ids = [...new Set((konvIds || []).filter(Boolean))];
  if (!ids.length) return {};
  const kids = await Promise.all(ids.map((id) => konvUuid(id)));
  const supabase = await sb();
  const { data: auth } = await supabase.auth.getSession();
  const uid = auth && auth.session && auth.session.user && auth.session.user.id;
  const aus = {}, jeUuid = new Map();
  ids.forEach((id, i) => { if (kids[i]) { if (!uid) aus[id] = 0; else jeUuid.set(kids[i], [...(jeUuid.get(kids[i]) || []), id]); } });   // sans session : 0, comme `bilanz`
  const uuids = [...jeUuid.keys()];
  for (let i = 0; i < uuids.length; i += 200) {
    const { data, error } = await supabase.rpc("chat_ungelesen_tabellen", { p_konv: uuids.slice(i, i + 200) });
    if (error) throw new Error("chat_ungelesen_tabellen: " + error.message);
    for (const z of data || []) for (const id of jeUuid.get(z.konversation_id) || []) aus[id] = z.ungelesen || 0;
  }
  return aus;
}

// ============================================================
//  H3 · AUDIT PROD (06.11.2026), lot « écritures automatiques des modules »
//  — `bloeckeVerschieben` : « ABSENT » N'EST PAS « LECTURE TOMBÉE ».
//  En fin de fichier : les lignes au-dessus sont citées par numéro.
//  Dupliquer un Kasten qui n'est pas le dernier décale les fils de chat
//  (App.jsx, sans confirmation). `sGet` ne jette jamais : une lecture tombée
//  rendait le repli `null`, rien n'était copié, puis la source était VIDÉE et
//  l'index réécrit comme si le fil avait suivi (le même défaut que les ~60
//  chat:konv vidés au staging). Même motif que H1.3 du hotfix des cascades :
//  la certitude se lit à la porte du magasin — `frischGelesen` (le serveur a
//  répondu, présent ou absent) et `leseFehlerFuer` (la lecture est tombée).
//  UN fil incertain arrête tout le déplacement avant sa première écriture :
//  aucun fil touché, index intact, et le refus est nommé (l'appelant le
//  rapporte). Puis, fil par fil, dans l'ordre descendant : la cible d'abord ;
//  une cible qui ne prend pas jette avant que sa source soit vidée.
// ============================================================
export const CHAT_VERSCHIEBEN_UNSICHER = "Verschieben abgebrochen: Chat-Verläufe konnten nicht sicher gelesen werden";
async function h3FaedenSicherLesen(moves) {
  const gelesen = [];
  for (const m of moves) {
    const k = CHAT_KONV_KEY(m.von);
    const store = await sGet(k, null);
    gelesen.push({ ...m, store, sicher: frischGelesen(k) && !leseFehlerFuer(k) });
  }
  const unsicher = gelesen.filter((g) => !g.sicher).map((g) => g.von);
  if (unsicher.length) {
    const e = new Error(`${CHAT_VERSCHIEBEN_UNSICHER} (${unsicher.length}). Es wurde nichts verschoben.`);
    e.verweigert = true; e.chatUnsicher = unsicher;
    throw e;
  }
  return gelesen;
}

// ============================================================
//  H3 · tour 3 de la relecture (06.11.2026) — L'INDEX AUSSI, ET LE REFUS SE DIT.
//  ① `state:chatindex` était lu par un `sGet` nu puis RÉÉCRIT : une lecture
//  tombée (repli, copie ancienne de l'onglet) effaçait de l'index les fils
//  ouverts depuis par un collègue — et `sammleBackup` ne ramasse que les fils
//  de l'index : ils sortaient des sauvegardes. L'index pas sûr arrête tout,
//  avant la première écriture, comme un fil pas sûr.
//  ② Le refus était avalé par l'appelant (App.jsx:8556, `.catch(console.warn)`,
//  intouchable ici). Le dépôt l'ANNONCE lui-même (verschiebenAnkuendigen.js), par la boîte que l'app monte
//  déjà à sa racine (FrageHost, lib/frage.js) : ce qui n'est pas parti, et
//  « Erneut versuchen », qui relance le même déplacement. L'erreur porte la
//  marque `angekuendigt` : un appelant qui l'afficherait un jour (train 22,
//  App.jsx:8556) ne doit pas la dire une seconde fois.
// ============================================================
export { CHAT_VERSCHIEBEN_TITEL, CHAT_VERSCHIEBEN_TEXT } from "./verschiebenAnkuendigen.js";
function h3VerschiebenAbgebrochen(unsicher, weekTag, abBi, ursache = null) {
  const e = ursache || Object.assign(new Error(`${CHAT_VERSCHIEBEN_UNSICHER} (Index). Es wurde nichts verschoben.`), { verweigert: true, chatUnsicher: unsicher });
  return verschiebenAnkuendigen(e, () => chatRepository.bloeckeVerschieben(weekTag, abBi));
}

