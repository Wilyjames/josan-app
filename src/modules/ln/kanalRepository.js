// ============================================================
//  Repository Sakra-Kanal (PLAN-V2 §2.6, P4, cahier §14). Fil de groupe unique
//  entre le LN-Management et tous les Sakras (Geschäftsführung / Administrator /
//  Teamleiter membres). Version légère : un seul store KV state:sakrakanal.
//
//  Backends :
//    'kv'     → state:sakrakanal = { messages:[…] } (append-only borné).
//    'tables' → réservé (konversationen/nachrichten P5) — non câblé ici.
//  Mode DÉMO : backend 'kv' en mémoire, seedé par seedeDemoSakraKanal().
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { schalterAn } from "../../data/backendFlag.js";
import { BEARBEITEN_FENSTER_MIN } from "../chat/logic.js";
import { clean } from "../../lib/format.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { baueNachricht, nachrichtZiele, sakraKanalMitglieder } from "./kanal.js";

export const SAKRA_KANAL_KEY = "state:sakrakanal";
export const KANAL_QK = ["ln", "sakrakanal"];
// Topic Broadcast temps réel du canal (PLAN-V2 §1.3) — un seul fil global.
export const KANAL_TOPIC = "sakra_kanal";
const KANAL_MAX = 300; // borne de rétention KV

// T49 (12.11.2026) — RETIRER UN MESSAGE ENVOYÉ. Interrupteur read_from["komm:zuruecknehmen"] = "an"
// (docs/schalter/komm-zuruecknehmen.md) ; absent : AUS, pas de bouton, la porte refuse. Le délai est celui de
// l'édition/retrait des messages de la maison (chat/logic.js#BEARBEITEN_FENSTER_MIN, 30 min) ; comme là-bas
// (chat/repository.js#zuruecknehmenEntscheid), un motif est exigé : le texte disparaît pour tous ceux qui lisent.
export const ZURUECKNEHMEN_SCHALTER = "komm:zuruecknehmen";
export const ZURUECKNEHMEN_FENSTER_MS = BEARBEITEN_FENSTER_MIN * 60 * 1000;
export function zuruecknehmenAn() { try { return schalterAn(ZURUECKNEHMEN_SCHALTER); } catch { return false; } }
/** L'auteur peut-il encore retirer ce message ? (même règle à l'écran et à la porte) */
export function darfZuruecknehmen(m, michId, jetzt = Date.now()) {
  if (!m || m.zurueckgenommen || !michId || m.vonId !== michId) return false;
  const ts = Date.parse(m.ts || "");
  return Number.isFinite(ts) && jetzt - ts <= ZURUECKNEHMEN_FENSTER_MS;
}

function invalidate() {
  try { queryClient.invalidateQueries({ queryKey: KANAL_QK }); } catch { /* hors React */ }
}

/** Empreinte des pieces d'un message — l'identite d'un fichier, pas son rang.
 *  Trie : le meme lot joint dans un autre ordre reste le meme lot. */
function dateienSchluessel(m) {
  return ((m && m.dateien) || [])
    .map((d) => String((d && (d.fileId || d.id || d.fname || d.name)) || d || ""))
    .sort().join("|");
}

/** Empreinte des destinataires — [] (tout le canal) et une personne nommee
 *  ne sont jamais la meme adresse. */
function zielSchluessel(m) {
  return nachrichtZiele(m)
    .map((z) => String((z && (z.id || z.name)) || "")).sort().join("|");
}

const _kanalRepositoryRoh = {
  async list() { return sGet(SAKRA_KANAL_KEY, { messages: [] }); },

  /** Poster un message (LN-Manager, rôle Dispo ou Sakra). Cahier §5 + Bloc 8 :
   *  destinataire(s) — `an` accepte une personne OU une liste —, pièces
   *  (`dateien`, plusieurs), rattachement Schicht (`schichtRef`) ou Baustelle
   *  (`baustelleRef`) — tout est archivé et tracé, avec date+heure.
   *  @rueckweg zuruecknehmen */
  async senden({ text, vonName, vonRolle, vonId, an = null, dateien = [], schichtRef = null,
    baustelleRef = null, clientRequestId = null }) {
    const t = String(text || "").trim();
    if (!t && !(dateien || []).length)
      return { store: await sGet(SAKRA_KANAL_KEY, { messages: [] }), leer: true };
    const store = await sGet(SAKRA_KANAL_KEY, { messages: [] });
    // 16.10.2026 (BUGS-947 · Gate Sweep ⑧, constat hors liste) — LE MÊME ENVOI
    // REJOUÉ N'EST PAS UNE SECONDE PAROLE. Le garde du doigt qui glisse, juste
    // dessous, ne regarde que le DERNIER message et quatre secondes : un envoi
    // lent (la porte répond au bout de dix secondes, le champ garde la phrase
    // depuis S157-6 et le bouton reste cliquable) ou un autre membre qui poste
    // entre les deux coups le font passer. La clef du geste, frappée par
    // l'écran et portée dans la charge — l'idiome de la maison, celui de
    // `lnManagementRepository.lnHochladen` — tranche SANS horloge et sans
    // regarder le rang du message. Un appelant qui n'en envoie pas garde
    // exactement le comportement d'hier.
    const ruf = String(clientRequestId || "").trim() || null;
    if (ruf) {
      const schon = ((store && store.messages) || []).find((m) => m && m.clientRequestId === ruf);
      if (schon) return { store, msg: schon, doppelt: true };
    }
    const msg = { ...baueNachricht({ text: t, vonName, vonRolle, vonId, an, dateien, schichtRef, baustelleRef }),
      ...(ruf ? { clientRequestId: ruf } : {}) };
    // 17.09.2026 (Gate Sweep ⑦) — LE DOUBLE CLIC NE POSTE PAS DEUX FOIS. Le
    // même auteur, le même texte, à quelques secondes : c'est un doigt qui a
    // glissé, pas une seconde parole. On rend le message déjà posté.
    // 16.10.2026 (BUGS-947 S158-5) — MAIS UN JUMEAU SE RECONNAIT AUSSI A SES
    // PIECES ET A SES DESTINATAIRES. Le texte seul ne suffisait pas : deux
    // messages sans texte, chacun avec sa piece (le cas le plus courant du
    // canal : on poste des photos), portaient le meme `t` vide et le second
    // disparaissait sans un mot. Le meme texte envoye d'abord a une personne
    // puis a une autre, dans les quatre secondes, se perdait de la meme
    // facon. On compare donc les trois choses qui font la parole : ce qui est
    // dit, ce qui est joint, et a qui on parle.
    // 17.10.2026 (BUGS-947 · train 4) — ET LE JUMEAU NE SE CHERCHE PLUS AU
    // DERNIER RANG. Un membre qui poste entre les deux coups du meme doigt
    // cachait le jumeau : la parole d'a cote changeait le RANG, pas la parole.
    // La fenetre reste celle que la maison a choisie (quatre secondes) ; on
    // cherche desormais dans TOUT le fil, au contenu — ce qui est dit, ce qui
    // est joint, a qui on parle, par qui —, en sautant les envois a clef : la
    // clef tranche deja plus haut, et deux clefs sont deux paroles voulues.
    const jetztMs = Date.now();
    const zwilling = ((store && store.messages) || []).find((m) => m && !m.clientRequestId
      && m.text === t && (m.vonId || null) === (vonId || null)
      && jetztMs - Date.parse(m.ts || 0) < 4000
      && dateienSchluessel(m) === dateienSchluessel(msg)
      && zielSchluessel(m) === zielSchluessel(msg));
    if (zwilling) return { store, msg: zwilling, doppelt: true };
    const alle = [...((store && store.messages) || []), msg]; const messages = alle.length > KANAL_MAX ? [...alle.filter((m) => m && m.gepinnt), ...alle.filter((m) => !(m && m.gepinnt)).slice(-KANAL_MAX)] : alle;   // MOD-LN 1111 · 26 : la borne de rétention ne jette jamais une annonce épinglée
    const neu = { ...store, messages };
    await sSet(SAKRA_KANAL_KEY, neu);
    await logEreignis({ domaene: "ln", aktion: msg.typ === "bericht" ? "sakra_bericht" : "sakra_nachricht",
      akteur: vonName || null, rolle: vonRolle || null,   /* F4 (M4 T42, 14.11.2026 ; GS④ AUDIT BEWEIS-BANC-2026-12-16:96) — « Kanal » N'A JAMAIS PARLÉ : la colonne de la personne se remplissait par `vonName || vonRolle || "Kanal"`, trois choses de nature différente dans un seul tiroir. Mesuré sur le geste réel : Carla Ihde poste au canal, son envoi ne nomme pas son auteur (l'écran le remplit, l'appel du Drehbuch non), et le Verlauf a inscrit « Kanal » — un LIEU — comme auteur de la parole. Le n°159 a tranché ce partage et `logEreignis` le tient : la PERSONNE dans `akteur`, le RÔLE dans `rolle`, et sans personne dictée c'est l'acteur de session qui est nommé (verlauf.js:507). */
      ref: msg.schichtRef ? `${msg.schichtRef.weekTag}|${msg.schichtRef.bi}|${msg.schichtRef.tag}` : null,
      details: { an: msg.anListe ? msg.anListe.map((z) => z.name || z.id).join(", ")
          : (msg.an ? (msg.an.name || msg.an.id) : "alle"),
        dateien: msg.dateien.length,
        baustelle: (msg.schichtRef && msg.schichtRef.baustelle)
          || (msg.baustelleRef && msg.baustelleRef.baustelle) || null } });
    invalidate();
    return { store: neu, msg };
  },

  /** T49 — L'AUTEUR RETIRE SON MESSAGE, dans les 30 minutes. Rien n'est effacé : le message reste au magasin,
   *  marqué `zurueckgenommen` (qui, quand), le Verlauf garde la trace avec le début du texte ; à l'écran, tous
   *  lisent « Nachricht zurückgenommen ». Le serveur refuse qu'un autre que l'auteur pose ou ôte la marque
   *  (migration 20261112418500, même interrupteur). Idempotent : un message déjà retiré est rendu tel quel. */
  async zuruecknehmen({ id, vonId, vonName = null, grund = "" }) {
    if (!zuruecknehmenAn()) throw new Error("Zurücknehmen ist noch nicht eingeschaltet");
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const store = await sGet(SAKRA_KANAL_KEY, { messages: [] });
    const alt = ((store && store.messages) || []).find((m) => m && m.id === id);
    if (!alt) throw new Error("Nachricht nicht gefunden");
    if (alt.zurueckgenommen) return { store, msg: alt, schon: true };
    if (!vonId || alt.vonId !== vonId) throw new Error("Nur wer die Nachricht geschrieben hat, kann sie zurücknehmen");
    if (!darfZuruecknehmen(alt, vonId)) throw new Error("Zurücknehmen geht nur in den ersten 30 Minuten");
    const am = new Date().toISOString();
    const msg = { ...alt, zurueckgenommen: { am, von: vonName || alt.vonName || null, grund: clean(grund) } };
    const neu = { ...store, messages: store.messages.map((m) => (m && m.id === id ? msg : m)) };
    await sSet(SAKRA_KANAL_KEY, neu);
    await logEreignis({ domaene: "ln", aktion: "sakra_nachricht_zurueckgenommen", akteur: vonName || (String(alt.vonName || "").trim() === "—" ? null : alt.vonName) || null,   /* F4 : même défaut, même fichier — le retrait d'un message inscrivait aussi « Kanal » dans la colonne de la personne. La source GS④ ne corrigeait que l'envoi ; le retrait est du même périmètre (F4 : distanz, fuhrpark, kanal). MESURÉ EN ÉCRIVANT LE BANC : se rabattre sur le nom PORTÉ PAR LE MESSAGE ne suffit pas — quand l'écran n'a pas nommé l'auteur, `baueNachricht` y pose le tiret de remplissage (kanal.js:127, `vonName || "—"`), et le Verlauf inscrivait « — » : un tiret n'est pas une personne, on le laisse donc tomber pour que l'acteur de session soit nommé (verlauf.js:507). Le tiret reste intact dans le message et dans `zurueckgenommen.von`, que l'écran lit. */
      ref: id, vorher: "gesendet", nachher: "zurueckgenommen", grund: clean(grund),
      details: { text: String(alt.text || "").slice(0, 120) || null, dateien: (alt.dateien || []).length, gesendet: alt.ts || null } });
    invalidate();
    return { store: neu, msg };
  },

  /** Épingler / désépingler un message (annonce direction, Wortlaut §14).
   *  Réservé aux rôles membres non-Sakra côté UI ; le repo reste idempotent. */
  async pinnen({ id, on = true }) {
    if (!id) return { store: await sGet(SAKRA_KANAL_KEY, { messages: [] }) };
    const store = await sGet(SAKRA_KANAL_KEY, { messages: [] });
    let geaendert = false;
    const messages = ((store && store.messages) || []).map((m) => {
      if (m.id !== id || !!m.gepinnt === !!on) return m;
      geaendert = true;
      return { ...m, gepinnt: !!on };
    });
    if (!geaendert) return { store };
    const neu = { ...store, messages };
    await sSet(SAKRA_KANAL_KEY, neu);
    // 11.09.2026 — « TOUT doit être documentable ». Épingler, c'est faire d'un
    // message une ANNONCE DE LA DIRECTION (Wortlaut §14) : elle passe en tête
    // du canal pour toute l'équipe. L'envoi laissait sa ligne depuis toujours ;
    // la mise en avant, non — et la dépingler encore moins. Ce n'est pas une
    // lecture (Q8) : c'est une décision, et elle porte son ancien état.
    const ziel = ((store && store.messages) || []).find((m) => m.id === id) || null;
    await logEreignis({ domaene: "ln",
      aktion: on ? "nachricht_gepinnt" : "nachricht_entpinnt",
      ref: id, vorher: on ? "normal" : "gepinnt", nachher: on ? "gepinnt" : "normal",
      details: { text: (ziel && String(ziel.text || "").slice(0, 120)) || null,
        typ: (ziel && ziel.typ) || null, von: (ziel && ziel.vonName) || null } });
    invalidate();
    return { store: neu };
  },

  /** Marquer lus par ce lecteur (idempotent) — alimente le badge non lus. */
  async alsGelesen({ michId }) {
    if (!michId) return { store: await sGet(SAKRA_KANAL_KEY, { messages: [] }) };
    const store = await sGet(SAKRA_KANAL_KEY, { messages: [] });
    let geaendert = false;
    const messages = ((store && store.messages) || []).map((m) => {
      if (m.vonId === michId) return m;
      const gel = m.gelesenVon || [];
      if (gel.includes(michId)) return m;
      geaendert = true;
      return { ...m, gelesenVon: [...gel, michId] };
    });
    if (!geaendert) return { store };
    const neu = { ...store, messages };
    await sSet(SAKRA_KANAL_KEY, neu);
    invalidate();
    return { store: neu };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const kanalRepository = seriellesRepository(SAKRA_KANAL_KEY, _kanalRepositoryRoh, { nurLesen: ["list"],
  // 17.09.2026 — domaine `sakra` : le canal est celui de la coordination
  // (vue « wa » : master, chefin, teamleiter, einsatzleiter).
  wache: torWache("sakra"),
});

// ============================================================
//  Seed DÉMO — un fil réaliste : le LN-Manager relance sur les LN manquants,
//  deux Sakras répondent, la Geschäftsführung appuie. Idempotent (ne seed
//  qu'une fois, repérable au flag `demo` du 1er message).
// ============================================================
// 16.10.2026 · BUGS-947 / partie C JOSAN-V2-L05 — LE SEED DE DEMONSTRATION
// EFFACAIT LE CANAL. `sGet` rend une promesse : `store` etait un objet
// Promise, `Array.isArray(store.messages)` valait faux — donc la garde
// d'idempotence ne voyait JAMAIS le flag `demo` — et `(s && s.messages) || []`
// rendait la liste vide. Chaque appel du seed reecrivait donc le magasin avec
// les quatre seuls messages de demonstration : tout le fil etait perdu. La
// fonction est desormais asynchrone ; ses appelants ne lisent pas sa valeur,
// et le rendu de la promesse ne change donc rien chez eux.
export async function seedeDemoSakraKanal(data) {
  const store = await sGet(SAKRA_KANAL_KEY, { messages: [] });
  const apply = (s) => {
    if (s && Array.isArray(s.messages) && s.messages.some((m) => m.demo)) return s; // déjà semé
    const sakras = sakraNamenAus(data);
    const s1 = sakras[0] || "Enno Sandmark";
    const s2 = sakras[1] || "Linus Tannreich";
    const t = (min) => new Date(Date.now() - min * 60000).toISOString();
    const mk = (o) => ({ ...baueNachricht(o), demo: true });
    const messages = [
      mk({ text: "📌 Ankündigung: Bitte alle Leistungsnachweise dieser Woche bis Freitag 12:00 Uhr hochladen. Bei Fragen einfach hier melden.",
        vonName: "LN-Management", vonRolle: "lnb", ts: t(240), gepinnt: true }),
      mk({ text: "Alles klar, meine LNs von Kaiserslautern lade ich heute Abend hoch.",
        vonName: s1, vonRolle: "sakra", ts: t(180) }),
      mk({ text: "Bei Wörth Hafen fehlte mir gestern die Unterschrift des Ansprechpartners — hole ich morgen früh nach.",
        vonName: s2, vonRolle: "sakra", ts: t(90) }),
      mk({ text: "Danke euch. Saubere LNs sparen uns allen viel Zeit bei der Abrechnung. 🙏",
        vonName: "Geschäftsführung", vonRolle: "chefin", ts: t(30) }),
    ];
    return { ...(s || {}), messages: [...((s && s.messages) || []), ...messages] };
  };
  const neu = apply(store);
  if (neu !== store) await sSet(SAKRA_KANAL_KEY, neu);
  invalidate();
  return neu;
}

function sakraNamenAus(data) {
  return sakraKanalMitglieder(data).map((m) => m.name);
}
