// ============================================================
//  Repository Schwarzes Brett (Anschläge) — PLAN-V2 §2.8 / §7-P6.
//  Deux stores KV : state:anschlaege = { items:[…] } et
//  state:anschlag_lesungen = { [anschlagId]: { [leserId]: iso } }.
//  Coexiste avec le legacy (state:brett / state:brettack) qu'il MIGRE une
//  fois (idempotent), sans jamais réécrire les clés v1.
//
//  Backend : 'kv' (sert aussi la démo, en mémoire). Realtime : topic Broadcast
//  « anschlaege » → invalidation debouncée (§1.3).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { isoDay } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { logEreignis } from "../../lib/verlauf.js";
import { baueAnschlag, migriereBrett } from "./logic.js";

export const ANSCHLAEGE_KEY = "state:anschlaege";
export const LESUNGEN_KEY = "state:anschlag_lesungen";
export const ANSCHLAEGE_QK = ["anschlaege", "state"];
export const LESUNGEN_QK = ["anschlaege", "lesungen"];
export const ANSCHLAEGE_TOPIC = "anschlaege";
const MAX = 200; // borne de rétention KV

function invalidate() {
  try {
    queryClient.invalidateQueries({ queryKey: ANSCHLAEGE_QK });
    queryClient.invalidateQueries({ queryKey: LESUNGEN_QK });
  } catch { /* hors React */ }
}

const _anschlaegeRepositoryRoh = {
  async list() { return sGet(ANSCHLAEGE_KEY, { items: [] }); },
  async lesungen() { return sGet(LESUNGEN_KEY, {}); },

  /** Créer une annonce. */
  async erstellen({ titel, text, dateiName, dateiId, zielgruppe, gueltigBis, von, vonRolle }) {
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    // R16 A5 (02.09.2026, agents) — « LA GARDE ANNONCE VIDE ÉTAIT MORTE ».
    // Elle jugeait l'objet CONSTRUIT (`!a.titel`), or `baueAnschlag` donne
    // toujours au moins le titre « Aushang » : la garde ne pouvait jamais se
    // déclencher, et seul l'écran refusait le vide. On juge donc la SAISIE —
    // écran ET réseau refusent le même vide (A1). Sans cela, un import ou un
    // rejeu publiait un « Aushang » sans contenu et réclamait une
    // Lesebestätigung à toute la maison, tout en rendant `{ leer: true }`
    // jamais : l'appelant se croyait refusé alors qu'il venait d'écrire.
    if (!clean(titel) && !clean(text)) return { store, leer: true };
    const a = baueAnschlag({ titel, text, dateiName, dateiId, zielgruppe, gueltigBis, von, vonRolle });
    const alle = [...((store && store.items) || []), a];
    const items = alle.slice(-MAX);
    const neu = { ...store, items };
    await sSet(ANSCHLAEGE_KEY, neu);
    // R16 A10 (02.09.2026, agents) — « LA RÉTENTION ÉVINÇAIT UNE ANNONCE ET
    // ABANDONNAIT SES QUITTANCES ». `.slice(-MAX)` coupait la tête de la liste
    // sans toucher aux lectures et sans un mot : les signatures « gelesen und
    // verstanden » restaient pour toujours sous un id qui ne désignait plus
    // rien — des orphelins qui grossissent la clé à chaque tour. Ce que la
    // rétention emporte, elle l'emporte en ENTIER, et elle le DIT (doctrine
    // n°158 : pas d'écriture muette). `loeschen` nettoyait déjà ; ce chemin non.
    const verdraengt = alle.slice(0, alle.length - items.length)
      .map((x) => x && x.id).filter(Boolean);
    if (verdraengt.length) {
      const les = await sGet(LESUNGEN_KEY, {});
      const rest = { ...(les || {}) };
      let quittungen = 0;
      for (const id of verdraengt) if (rest[id]) { delete rest[id]; quittungen++; }
      if (quittungen) await sSet(LESUNGEN_KEY, rest);
      await logEreignis({
        domaene: "anschlaege", aktion: "verdraengt", akteur: von || null, ref: a.id,
        details: { grenze: MAX, verdraengt, quittungen },
      });
    }
    invalidate();
    return { store: neu, anschlag: a };
  },

  // ------------------------------------------------------------
  //  04.09.2026 — R7 · L'AUSHANG SE CORRIGE, ET SES SIGNATURES RESTENT.
  //
  //  (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.246 : « le champ saisi non
  //  corrigeable le plus net du dépôt » ; l.249 ; SZENARIEN S72 / l.112.)
  //  Une faute de date dans « Betriebsversammlung am Freitag » n'avait qu'un
  //  seul remède : supprimer et republier. Or supprimer laisse les signatures
  //  ORPHELINES (doctrine du 02.09, l.85-101 ci-dessous : elles datent un
  //  fait, elles survivent à l'annonce) et republier redemande la
  //  Lesebestätigung à toute la maison. Le prix d'une virgule était donc :
  //  soixante-neuf accusés de lecture à refaire.
  //
  //  CE QUE CETTE PORTE GARDE : l'id, donc les signatures — `state:anschlag_
  //  lesungen` n'est pas touché d'un octet. CE QU'ELLE POSE : `geaendertAm`,
  //  `geaendertVon`, `geaendertGrund`, pour que personne ne croie avoir signé
  //  le texte d'après. CE QU'ELLE DIT : `vorher` → `nachher` sur le titre, et
  //  `signaturenBehalten: true` dans les détails — le lecteur du journal doit
  //  pouvoir décider lui-même si les accusés valent encore.
  //
  //  Le motif est PFLICHT : modifier un avis déjà signé par des gens, c'est
  //  changer ce qu'ils ont signé.
  // ------------------------------------------------------------
  async aendern({ id, titel, text, zielgruppe, gueltigBis, von, vonRolle, grund }) {
    if (!id) throw new Error("Anschlag fehlt");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Änderung möglich");
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    const alte = (store && store.items) || [];
    const alt = alte.find((a) => a && a.id === id) || null;
    if (!alt) throw new Error("Anschlag nicht gefunden");
    // 04.09.2026 — ronde ABC : « NE PAS VIDER » n'est pas « NE PAS TOUCHER ».
    // Cette garde tirait aussi quand titre et texte n'étaient pas FOURNIS :
    // corriger la seule Zielgruppe — le geste que l'écran ✎ ouvre depuis
    // aujourd'hui — était donc refusé par « Bitte Titel oder Text eingeben »,
    // un message qui ne parlait de rien. Elle ne juge plus que ce que
    // l'appelant a réellement posé sur la table.
    const beruehrt = titel !== undefined || text !== undefined;
    if (beruehrt && !clean(titel) && !clean(text)) throw new Error("Bitte Titel oder Text eingeben");
    const neu = {
      ...alt,
      titel: titel === undefined ? alt.titel : clean(titel) || alt.titel,
      text: text === undefined ? alt.text : text,
      zielgruppe: zielgruppe === undefined ? alt.zielgruppe : zielgruppe,
      gueltigBis: gueltigBis === undefined ? alt.gueltigBis : (gueltigBis || null),
      geaendertAm: new Date().toISOString(),
      geaendertVon: von || null,
      geaendertGrund: clean(grund),
    };
    const items = alte.map((a) => (a && a.id === id ? neu : a));
    await sSet(ANSCHLAEGE_KEY, { ...store, items });
    const les = await sGet(LESUNGEN_KEY, {});
    const unterschriften = Object.keys((les && les[id]) || {}).length;
    await logEreignis({
      domaene: "anschlaege", aktion: "anschlag_geaendert", akteur: von || null,
      rolle: vonRolle || null, ref: id, grund: clean(grund),
      vorher: alt.titel || null, nachher: neu.titel || null,
      details: { unterschriften, signaturenBehalten: true,
        zielgruppeVorher: alt.zielgruppe, zielgruppeNachher: neu.zielgruppe,
        gueltigBisVorher: alt.gueltigBis || null, gueltigBisNachher: neu.gueltigBis || null,
        textGeaendert: (alt.text || "") !== (neu.text || "") },
    });
    invalidate();
    return { store: { ...store, items }, anschlag: neu, unterschriften };
  },

  //  04.09.2026 — R7 · UNE SIGNATURE POSÉE PAR ERREUR SE RETIRE.
  //  (audit l.249 : « `alsGelesen` est idempotent et n'a AUCUN inverse » ;
  //  SZENARIEN l.112.) « gelesen und verstanden » est une SIGNATURE — c'est
  //  précisément pour cela qu'elle ne doit pas rester quand elle est fausse :
  //  un doigt qui glisse sur un téléphone valait, jusqu'ici, la preuve qu'un
  //  homme avait lu l'obligation de port des EPI. La preuve fausse est pire
  //  que l'absence de preuve.
  //  Elle ne disparaît pas en silence : la ligne de Verlauf garde QUI l'avait
  //  posée, QUAND, et pourquoi elle a été retirée. Ce que le sidecar perd,
  //  le journal le tient.
  async lesungZuruecknehmen({ id, leserId, grund, von, vonRolle }) {
    if (!id || !leserId) throw new Error("Anschlag oder Leser fehlt");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Änderung möglich");
    const les = await sGet(LESUNGEN_KEY, {});
    const fuer = (les && les[id]) || {};
    const wann = fuer[leserId] || null;
    if (!wann) throw new Error("Für diesen Leser ist keine Lesebestätigung vorhanden");
    const rest = { ...fuer };
    delete rest[leserId];
    await sSet(LESUNGEN_KEY, { ...(les || {}), [id]: rest });
    await logEreignis({
      domaene: "anschlaege", aktion: "lesung_zurueckgenommen", akteur: von || null,
      rolle: vonRolle || null, ref: id, grund: clean(grund),
      vorher: wann, nachher: null,
      details: { leserId, verbleibendeUnterschriften: Object.keys(rest).length },
    });
    invalidate();
    return { ok: true, wann };
  },

  /** Retirer une annonce du Brett — ses signatures RESTENT (voir ci-dessous). */
  // 04.09.2026 — `grund` optionnel dans la signature, obligatoire à l'écran
  // (règle 1 de Wilfrid). Il n'est pas gardé par une exception ici : refuser
  // le geste des appelants techniques d'avant ce jour retirerait une trace au
  // lieu d'en ajouter une.
  async loeschen({ id, von, vonRolle, grund = null }) {
    if (!id) return;
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    const alte = (store && store.items) || [];
    const weg = alte.find((a) => a.id === id) || null;
    const items = alte.filter((a) => a.id !== id);
    await sSet(ANSCHLAEGE_KEY, { ...store, items });
    // 02.09.2026 — décision de Wilfrid, les 245 : retirer un Aushang GARDE ses
    // signatures (elles datent un fait) et écrit au Verlauf.
    //
    // ANCIENNE RÈGLE REMPLACÉE — l'en-tête disait « Supprimer une annonce
    // (+ ses accusés) » et le corps l'appliquait :
    //   `if (les && les[id]) { const rest = { ...les }; delete rest[id];
    //    await sSet(LESUNGEN_KEY, rest); }`
    // Le dossier R16 A10 disait pourtant l'inverse, mot pour mot :
    // « l'anschlag retiré et ses signatures (GARDÉES : elles datent un fait) ».
    // Une signature « gelesen und verstanden » n'affirme pas que l'annonce
    // existe : elle affirme que le 01.09 à 07:00 Daniel a lu l'obligation de
    // port des EPI. Retirer l'annonce périmée effaçait cette preuve d'un clic
    // — et n'en laissait aucune de QUI l'avait retirée ni QUAND (A15, Wortlaut
    // l.12 « qui a fait quoi »). Après un accident ou un contrôle, il ne
    // restait rien. Les lectures survivent donc à leur annonce, et le retrait
    // se dit au Verlauf (doctrine n°158 : pas d'écriture muette) avec le
    // nombre de signatures que ce retrait laisse debout.
    const les = await sGet(LESUNGEN_KEY, {});
    const unterschriften = Object.keys((les && les[id]) || {}).length;
    await logEreignis({
      domaene: "anschlaege", aktion: "geloescht", akteur: von || null, rolle: vonRolle || null,
      grund: (typeof grund === "string" && grund.trim()) || null,
      ref: id, details: { titel: (weg && weg.titel) || null, unterschriften, signaturenBehalten: true },
    });
    invalidate();
    return { ok: true, unterschriften };
  },

  /** Marquer une annonce lue par ce lecteur (idempotent). */
  // 03.09.2026 — Q8, tranchée par Wilfrid : une LECTURE ne va pas au journal
  // universel. Cet accusé est déjà daté par personne dans `state:anschlag_
  // lesungen` (c'est là que l'écran le lit, et que `loeschen` le compte) ;
  // le doubler au Verlauf écrirait une ligne par Aushang ouvert par chacun —
  // le journal deviendrait illisible, donc inutile, exactement ce que le
  // n°158 cherche à protéger. Reste dans la liste BEKANNT du banc n°158.
  async alsGelesen({ id, leserId, wann }) {
    if (!id || !leserId) return;
    const les = await sGet(LESUNGEN_KEY, {});
    const fuer = (les && les[id]) || {};
    if (fuer[leserId]) return { store: les };
    const neu = { ...(les || {}), [id]: { ...fuer, [leserId]: wann || new Date().toISOString() } };
    await sSet(LESUNGEN_KEY, neu);
    invalidate();
    return { store: neu };
  },

  /** Migration unique du legacy Schwarzes Brett vers les Anschläge (idempotent).
   *  Ne touche PAS state:brett/state:brettack (rétrocompat legacy). */
  async migriereVomLegacy() {
    const brett = await sGet("state:brett", []);
    const brettAck = await sGet("state:brettack", {});
    if (!brett || !brett.length) return { migriert: 0 };
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    const les = await sGet(LESUNGEN_KEY, {});
    const r = migriereBrett(brett, brettAck, store, les);
    if (r.migriert > 0) {
      const vorherAnzahl = ((store && store.items) || []).length;
      await sSet(ANSCHLAEGE_KEY, { ...store, items: r.items });
      await sSet(LESUNGEN_KEY, r.lesungen);
      // 03.09.2026 — dette des écritures muettes (doctrine n°158, « corrige
      // tout »). La MIGRATION est l'écriture la plus lourde du module : elle
      // fait naître des Aushänge que PERSONNE n'a publiés aujourd'hui, et elle
      // reprend sous de NOUVEAUX ids les quittances « gelesen und verstanden »
      // du legacy. Elle passait en silence : au Verlauf, ces annonces
      // arrivaient sans dire d'où elles venaient ni quand le passage avait eu
      // lieu — et si la reprise des accusés se trompait, rien ne permettait de
      // dater la bascule pour départager le legacy et les Anschläge. Elle se
      // dit donc, avec son AVANT et son APRÈS (cahier §1 : ancien → nouveau).
      const lesungenNeu = Object.keys(r.lesungen || {}).length - Object.keys(les || {}).length;
      await logEreignis({
        domaene: "anschlaege", aktion: "legacy_migriert", ref: "state:brett",
        // Le journal est APPEND-ONLY et relu des années plus tard, par un
        // lecteur dont on ignore la langue : sa charge reste des CHIFFRES et
        // des ids, jamais une phrase figée dans la langue de celui qui écrit.
        vorher: String(vorherAnzahl), nachher: String((r.items || []).length),
        details: { migriert: r.migriert, quelle: "state:brett",
          legacyEintraege: brett.length, lesungenUebernommen: Math.max(0, lesungenNeu) },
      });
      invalidate();
    }
    return { migriert: r.migriert };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const anschlaegeRepository = seriellesRepository(ANSCHLAEGE_KEY, _anschlaegeRepositoryRoh, { nurLesen: ["list", "lesungen"] });

// ============================================================
//  Seed DÉMO — 2 annonces au Schwarzes Brett dont 1 CIBLÉE (Sakras).
//  Idempotent (flag `demo` sur les items seedés).
// ============================================================
export function seedeDemoAnschlaege() {
  const store = sGet(ANSCHLAEGE_KEY, { items: [] });
  if (store && Array.isArray(store.items) && store.items.some((a) => a.demo)) return store; // déjà semé
  const t = (min) => new Date(Date.now() - min * 60000).toISOString();
  const inTagen = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return isoDay(x); };
  const mk = (o) => ({ ...baueAnschlag(o), demo: true });
  const items = [
    mk({ titel: "Betriebsversammlung am Freitag", zielgruppe: "alle",
      text: "Liebe Kolleginnen und Kollegen, am Freitag um 15:00 Uhr findet unsere Betriebsversammlung im Lager statt. Bitte pünktlich erscheinen — es geht um die Planung des nächsten Quartals.",
      von: "Geschäftsführung", vonRolle: "chefin", gueltigBis: inTagen(7), ts: t(600) }),
    mk({ titel: "Leistungsnachweise: neue Frist", zielgruppe: ["sakra"],
      text: "An alle Sakras: Bitte die Leistungsnachweise künftig bis spätestens Freitag 12:00 Uhr hochladen. Danke für eure Mithilfe!",
      von: "LN-Management", vonRolle: "lnb", gueltigBis: inTagen(14), ts: t(120) }),
  ];
  const neu = { ...(store || {}), items: [...((store && store.items) || []), ...items] };
  sSet(ANSCHLAEGE_KEY, neu);
  invalidate();
  return neu;
}
