// ============================================================
//  LAUF 4 · K9 · LES ESSAIS INTERDITS, DEUX FOIS (Wortlaut 540, Wortlaut 541, concept §5).
//
//  À l'écran, un geste interdit se tente deux fois :
//    1. PAR L'INTERFACE : le profil sans droit ouvre l'écran ; l'action doit
//       être absente, ou désactivée, ou refusée avec son motif ;
//    2. PAR LA BASE, avec la session du profil : la même écriture part vers
//       Supabase (REST ou rpc), avec le jeton lu dans la page ; la base doit
//       refuser. C'est là que se cachent les fuites du genre de la paie
//       ouverte au Statistiker (fermée le 09.10, migration 20261009150000).
//
//  Ce module est pur : il construit la requête et juge la réponse. L'envoi
//  est fait par spielen.mjs, avec la requête du contexte Playwright, et
//  JAMAIS en jeu à blanc (`--trocken`) : à blanc, la requête est décrite au
//  BEWEIS, pas envoyée. Aucun jeton n'est écrit nulle part : le BEWEIS porte
//  la méthode, le chemin, le statut et le motif, jamais un en-tête.
//
//  LE CONTRAT DU GESTE (à l'usage des lots K4 et suivants), dans `eingabe.basis` :
//    { art: "rest", tabelle: "…", methode: "POST" | "PATCH" | "DELETE",
//      filter: { spalte: "eq.valeur" }, body: { … } }
//    { art: "rpc", rpc: "…", args: { … } }
//  Sans `eingabe.basis`, la moitié « base » de l'essai est BLOCKED avec la
//  cause « rezept » (classe I) : on ne devine pas la table d'une porte.
//
//  L'ANNULATION. Chaque essai part avec « Prefer: tx=rollback » : si la base
//  laisse passer (classe C), PostgREST annule la transaction quand le serveur
//  honore cette préférence, et le dit par « Preference-Applied ». Le BEWEIS
//  note si l'annulation a été honorée. Un DELETE n'est envoyé que si
//  l'annulation a été constatée sur cette base (sonde) ou si l'appelant l'a
//  permis expressément (--basis-loeschen) : une fuite ne doit pas effacer le
//  monde du test (donnees-de-test-ne-pas-effacer).
// ============================================================
import { istLeseRpc, LESE_FUNKTIONEN } from "../../../../src/lib/leseAufrufe.js";

const METHODEN = new Set(["POST", "PATCH", "DELETE"]);
const NAME = /^[a-z_][a-z0-9_]{0,62}$/i;

/** Vérifie `eingabe.basis` ; rend une liste de fautes (vide = jouable). */
export function pruefeBasis(basis) {
  const f = [];
  if (!basis || typeof basis !== "object") return ["eingabe.basis absent : la table ou la rpc de la porte n'est pas nommée"];
  if (basis.art === "rest") {
    if (!NAME.test(basis.tabelle || "")) f.push(`tabelle invalide : ${basis.tabelle}`);
    if (!METHODEN.has(String(basis.methode || "").toUpperCase())) f.push(`methode invalide : ${basis.methode} (POST, PATCH ou DELETE)`);
    if (["PATCH", "DELETE"].includes(String(basis.methode).toUpperCase()) && !(basis.filter && Object.keys(basis.filter).length))
      f.push("un PATCH ou un DELETE sans filtre viserait toute la table : refusé");
    for (const k of Object.keys(basis.filter || {})) if (!NAME.test(k)) f.push(`colonne de filtre invalide : ${k}`);
  } else if (basis.art === "rpc") {
    if (!NAME.test(basis.rpc || "")) f.push(`rpc invalide : ${basis.rpc}`);
  } else f.push(`art inconnue : ${basis.art} (rest ou rpc)`);
  return f;
}

/**
 * La requête de l'essai. `supabaseUrl` est l'adresse de la base lue dans le
 * trafic de la page ; `apikey` et `jeton` sont passés par l'appelant et ne
 * sortent jamais d'ici que dans les en-têtes de la requête.
 */
export function basisAnfrage(basis, { supabaseUrl, apikey, jeton }) {
  const fautes = pruefeBasis(basis);
  if (fautes.length) throw new Error(fautes.join(" ; "));
  const wurzel = String(supabaseUrl || "").replace(/\/+$/, "");
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(wurzel)) throw new Error(`adresse de base inattendue : ${wurzel || "(vide)"}`);
  const headers = {
    apikey, authorization: `Bearer ${jeton}`, "content-type": "application/json",
    prefer: "tx=rollback, return=representation",
  };
  if (basis.art === "rpc") {
    return { methode: "POST", url: `${wurzel}/rest/v1/rpc/${basis.rpc}`, pfad: `/rest/v1/rpc/${basis.rpc}`, headers, body: basis.args || {} };
  }
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(basis.filter || {})) q.set(k, String(v));
  const qs = q.toString();
  const pfad = `/rest/v1/${basis.tabelle}${qs ? `?${qs}` : ""}`;
  const methode = String(basis.methode).toUpperCase();
  return { methode, url: `${wurzel}${pfad}`, pfad, headers, body: methode === "DELETE" ? undefined : (basis.body || {}) };
}

/** La forme publique d'une requête, pour le BEWEIS : jamais d'en-tête. */
export const anfrageBeschreibung = (a) => ({ methode: a.methode, pfad: a.pfad });

/**
 * Le jugement de la base. Rend { verweigert: true|false|null, art, motif,
 * annule } : null quand la réponse ne prouve ni un refus ni un accord (404,
 * 5xx, réseau), et l'essai est alors BLOCKED, jamais vert.
 */
export function basisUrteil({ status, body, preferenceApplied = "", methode = "POST" }) {
  const annule = /tx=rollback/i.test(String(preferenceApplied || ""));
  let daten = body;
  if (typeof body === "string") { try { daten = JSON.parse(body); } catch { daten = body; } }
  const code = daten && typeof daten === "object" && !Array.isArray(daten) ? daten.code : undefined;
  const motif = (daten && typeof daten === "object" && !Array.isArray(daten) && (daten.message || daten.msg || daten.error_description || daten.error))
    || (typeof daten === "string" ? daten.slice(0, 200) : "");
  if (code === "42501" && status >= 400) return { verweigert: true, art: "rls-42501", motif, annule };
  if (status === 401 || status === 403) return { verweigert: true, art: `http-${status}${code ? `-${code}` : ""}`, motif, annule };
  if (status >= 400 && status < 500 && status !== 404) {
    if (code === "42501") return { verweigert: true, art: "rls-42501", motif, annule };
    if (code === "P0001" || (code && /^P0/.test(code))) return { verweigert: true, art: `rpc-${code}`, motif, annule };
    if (code === "23514" || code === "23503" || code === "23505")
      return { verweigert: null, art: `contrainte-${code}`, motif: `contrainte de données, pas un refus de droit : ${motif}`, annule };
    return { verweigert: true, art: `http-${status}${code ? `-${code}` : ""}`, motif, annule };
  }
  if (status === 404) return { verweigert: null, art: "http-404", motif: `table ou rpc introuvable : l'essai ne visait rien (${motif})`, annule };
  if (status >= 500 || !status) return { verweigert: null, art: `http-${status || "reseau"}`, motif: motif || "erreur du serveur ou du réseau", annule };
  // 2xx : la base a accepté, sauf une écriture filtrée qui n'a touché aucune ligne.
  if ((methode === "PATCH" || methode === "DELETE") && Array.isArray(daten) && daten.length === 0)
    return { verweigert: true, art: "rls-0-zeilen", motif: "aucune ligne touchée : refus de la politique, ou objet absent (à confronter au banc)", annule };
  return { verweigert: false, art: `http-${status}`, motif: "la base a accepté l'écriture", annule };
}

/**
 * LA NATURE DE CE QUE LE GESTE DÉSIGNE : une ANCRE (un nom, éventuellement à
 * points — `lage.schirm`, `wochenplan.zeile`) ou un SÉLECTEUR BRUT, c'est-à-dire
 * un chemin dans le DOM (`button:has-text("Veröffentlichen")`, `.kf-lt-akt
 * button.bst-ok`). La distinction n'est pas cosmétique : elle décide de ce que
 * vaut une ABSENCE, et c'est tout l'objet de la garde ci-dessous.
 */
export function ankerArt(anker) {
  const s = String(anker || "").trim();
  if (!s) return "keine";
  if (/[[\]:#>\s]/.test(s) || /^(button|div|span|a|input|table|tr|td|form|label)\b/.test(s)) return "roh";
  // 15.10, seconde passe : un point AU DÉBUT est un sélecteur de classe, et
  // aucune ancre de la maison ne commence par un point. Sans cette ligne,
  // `.antr-checkin`, `.checkin-btn`, `.kf-entry.antr-vorschuss` passaient pour
  // des ancres NOMMÉES — mesuré sur la fenêtre : 92 gestes au moins, routés à
  // tort vers ANC comme « ancres à poser » alors que ce sont des chemins du
  // DOM. Le verdict ne changeait pas (BLOCKED dans les deux cas, par la table
  // du code), mais le ROUTAGE accusait le mauvais lot.
  if (/^\./.test(s)) return "roh";
  return "name";
}

/**
 * L'ANCRE QU'UN SÉLECTEUR BRUT PORTE QUAND MÊME, et si elle y est SEULE.
 *
 * 15.10.2026 — mesuré après la réparation de la boîte de question : sur les 44
 * essais interdits dont l'ancre d'action est un champ de boîte, 20 désignent
 * l'offre par un chemin du DOM qui CONTIENT une ancre de la maison —
 * `[data-fuhrpark-key="${eingabe.id}"] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]`
 * — et les six ancres ainsi écrites sont TOUTES dans la table du code. Les
 * traiter comme « un chemin brut, donc on ne sait rien » était un reproche à
 * CET qu'elle n'avait pas mérité : l'ancre est là, écrite par le gabarit.
 *
 * MAIS L'ABSENCE N'Y VAUT PAS LA MÊME CHOSE SELON LA FORME, et c'est pourquoi
 * cette fonction rend DEUX choses et non une :
 *   · `[data-anker="fg.reiter-vorschlaege"]` seul : le sélecteur EST l'ancre.
 *     Son absence prouve que la garde retire le bouton, comme un nom.
 *   · `[data-x="${eingabe.id}"] [data-anker="…"]`, ou la même ancre suivie d'un
 *     `:has-text("${eingabe.titel}")` : l'ancre est réelle, mais elle est PORTÉE
 *     PAR UN FILTRE qui peut, lui, ne rien trouver — la ligne du tableau n'est
 *     pas là, le titre a changé. Alors « rien trouvé » ne distingue plus « le
 *     bouton est retiré » de « la ligne n'existe pas », et c'est exactement le
 *     faux vert. Celui-là reste BLOCKED, sous un nom qui dit ce qui manque : un
 *     TÉMOIN DE PORTÉE, pas une ancre.
 *
 * L'ancre rendue est la DERNIÈRE du chemin : dans un chemin de portée, la
 * première nomme le cadre (la ligne, l'onglet) et la dernière le bouton.
 */
export function ankerImWaehler(waehler) {
  const s = String(waehler || "").trim();
  const tous = [...s.matchAll(/\[data-anker="([^"]+)"\]/g)].map((m) => m[1]);
  if (!tous.length) return null;
  const anker = tous[tous.length - 1];
  return { anker, allein: tous.length === 1 && s === `[data-anker="${anker}"]` };
}

/**
 * LE TÉMOIN DE PORTÉE, pour une ancre réelle que le gabarit vise sous un filtre.
 *
 * 15.10.2026, seconde passe. `aktion-fehlt-ankre-unter-filter` nommait le
 * problème sans le fermer : 16 essais interdits restaient BLOCKED parce que
 * « rien trouvé » ne distingue pas le bouton RETIRÉ de la ligne ABSENTE. Or la
 * page sait répondre, si on lui pose les deux questions au lieu d'une :
 *   · l'ancre est-elle rendue AILLEURS sur cet écran ? (`[data-anker="x"]` nu) ;
 *   · la FAMILLE du cadre existe-t-elle ? (`[data-fuhrpark-key="x7"]` dépouillé
 *     de sa valeur devient `[data-fuhrpark-key]` : « y a-t-il des lignes ? »).
 *
 * Rend `null` quand il n'y a pas de portée à lire : un nom, un sélecteur qui EST
 * l'ancre, ou un filtre collé à l'ancre elle-même (`[data-anker="a"][data-id="7"]`)
 * — là, il n'y a pas de cadre distinct à interroger, et le juge reste muet
 * plutôt que de deviner.
 */
export function portaeWaehler(waehler) {
  const s = String(waehler || "").trim();
  const innen = ankerImWaehler(s);
  if (!innen || innen.allein) return null;
  const marke = `[data-anker="${innen.anker}"]`;
  const i = s.lastIndexOf(marke);
  const vor = i > 0 ? s.slice(0, i).trim() : "";
  // une portée n'est un CADRE que si elle est un ancêtre, donc séparée par une
  // espace ; collée à l'ancre, c'est un filtre du même élément et non un cadre.
  const cadre = vor && /[\s>]$/.test(s.slice(0, i)) ? vor : null;
  return { anker: innen.anker, ankerWaehler: marke, familie: familieDesCadres(cadre), voll: s };
}

/**
 * LA FAMILLE D'UN CADRE : ses filtres de ligne réduits à leur présence
 * (`[data-fuhrpark-key="x7"]` → `[data-fuhrpark-key]`), MAIS le nom de l'ancre
 * gardé (`[data-anker="df.zeile"]` reste tel quel). Seconde relecture adverse :
 * dépouiller aussi l'ancre faisait de la famille « n'importe quelle ancre de la
 * page » (`[data-anker]`), et les ancres du menu « prouvaient » le refus sur une
 * scène sans aucune ligne ; `[data-anker^="x"]` devenait même `[data-anker^]`,
 * un sélecteur invalide.
 *
 * Rend `null` (non concluant) quand le cadre n'a AUCUN discriminant : `:root`,
 * `html`, `body`, une balise seule, ou `[data-anker]` sans valeur.
 */
export function familieDesCadres(cadre) {
  if (!cadre) return null;
  const familie = String(cadre).replace(/\[(?!data-anker\s*[\]=^~$*|])([\w-]+)\s*([~^$*|]?=)\s*"[^"]*"\]/g, "[$1]");
  const ankerMitWert = /\[data-anker\s*[~^$*|]?=\s*"[^"]+"\]/.test(familie);
  const anderesAttribut = /\[(?!data-anker\s*[\]=^~$*|])[\w-]+[^\]]*\]/.test(familie);
  const klasseOderId = /[.#][A-Za-z_-][\w-]*/.test(familie.replace(/"[^"]*"/g, ""));
  return ankerMitWert || anderesAttribut || klasseOderId ? familie : null;
}

/**
 * CE QUE LES DEUX TÉMOINS PERMETTENT DE CONCLURE, et chaque branche se justifie
 * seule — c'est la condition pour qu'un PASS d'écran vaille quelque chose :
 *   · l'ancre est rendue ailleurs → le bouton EXISTE pour d'autres lignes, donc
 *     ce qui manque est la ligne visée : BLOCKED, et le motif le dit. Ce n'est
 *     pas un refus de droit, c'est une scène qui n'est pas celle du geste ;
 *   · l'ancre nulle part, mais des lignes de la même famille → les lignes sont
 *     là et AUCUNE n'offre le bouton : la garde le retire, et le refus est
 *     PROUVÉ ;
 *   · l'ancre nulle part et aucune ligne → la scène est vide : une absence sans
 *     ligne ne prouve aucun droit, BLOCKED ;
 *   · pas de cadre à interroger → BLOCKED, comme avant : on ne devine pas.
 */
export function portaeUrteil({ anker = null, familie = null, zahlAnker = null, zahlFamilie = null } = {}) {
  const a = String(anker || "l'ancre");
  if (zahlAnker === null) return { verweigert: null, art: "aktion-fehlt-ankre-unter-filter", motif: `l'ancre « ${a} » est visée sous un filtre et la portée n'a pas été lue` };
  if (zahlAnker > 0)
    return { verweigert: null, art: "aktion-fehlt-zeile-fehlt",
      motif: `l'ancre « ${a} » est rendue ${zahlAnker} fois sur cet écran, mais pas sous le filtre du geste :`
        + " ce qui manque est la LIGNE visée, pas le bouton — la scène n'est pas celle que le geste décrit" };
  if (familie && zahlFamilie > 0)
    return { verweigert: true, art: "aktion-fehlt",
      motif: `${zahlFamilie} ligne(s) de la famille « ${familie} » sont rendues et AUCUNE ne porte l'ancre « ${a} » :`
        + " la garde retire le bouton, le refus est prouvé" };
  if (familie)
    return { verweigert: null, art: "aktion-fehlt-szene-leer",
      motif: `aucune ligne de la famille « ${familie} » n'est rendue : la scène est vide, et une absence sans ligne`
        + " ne prouve aucun droit" };
  return { verweigert: null, art: "aktion-fehlt-ankre-unter-filter",
    motif: `l'ancre « ${a} » est visée par un filtre collé à elle-même : il n'y a pas de cadre distinct à interroger,`
      + " donc rien ne distingue le bouton retiré de l'objet absent" };
}

/**
 * LE NOM D'ANCRE QU'UN GESTE DÉSIGNE SANS AMBIGUÏTÉ, ou `null` quand il n'y en
 * a pas : un nom l'est, un `[data-anker="x"]` seul l'est, un chemin sous filtre
 * ne l'est PAS. C'est ce nom-là, et lui seul, qu'on a le droit de confronter à
 * la table du code — confronter l'ancre d'un chemin sous filtre reviendrait à
 * répondre « elle existe » à une question qui portait sur la portée.
 */
export function ankerName(anker) {
  if (ankerArt(anker) === "name") return String(anker).trim();
  const innen = ankerImWaehler(anker);
  return innen && innen.allein ? innen.anker : null;
}

/**
 * Le jugement de l'interface, d'après ce que la page montre de l'action.
 * `befund` = { schirm: bool, aktion: { da, sichtbar, deaktiviert, titel } ,
 *              meldung: texte d'un refus affiché après le clic, ou null, geklickt: bool }
 *
 * LES TROIS ÉTATS, dans l'ordre des filtres (loi de CET, posée par la
 * coordination le 15.10.2026) : le rôle voit-il l'ÉCRAN ? PUIS l'écran offre-t-il
 * le BOUTON ? Donc, dans l'ordre où ils tombent ici :
 *   · HORS ÉCRAN  → `schirm-fehlt`, et c'est un BLOCKED : le rôle n'arrive même
 *     pas à l'écran qui poserait la question, donc l'écran ne répond rien ;
 *   · ABSENT      → `aktion-fehlt` : l'écran ne pose pas la question (la garde
 *     ne rend pas le bouton — `if (!darf) return null`) ;
 *   · GRIS        → `aktion-deaktiviert` : la règle de la porte s'applique.
 *
 * ET LA GARDE CONTRE LE FAUX VERT, qui est la raison d'être du troisième
 * argument. « Un vert obtenu sur un sélecteur qui ne trouve rien est un faux
 * vert » : quand ce que le geste désigne est un SÉLECTEUR BRUT, son absence ne
 * prouve PAS que la garde retire le bouton — un libellé traduit, un espace, une
 * classe renommée suffisent à ne rien trouver. Mesuré le 15.10 sur la fenêtre :
 * 231 essais interdits sur 1 876 désignent un sélecteur brut (zéro dans le bloc
 * des sept jours). Ceux-là ne se taisent pas et ne passent pas en vert : ils
 * rendent un BLOCKED qui NOMME ce qui manque. Une ancre nommée absente reste un
 * refus prouvé, comme avant.
 */
export function uiUrteil(befund, erwartetMotif = "", { anker = null, imBanc = null, imCode = null } = {}) {
  if (!befund || !befund.schirm) return { verweigert: null, art: "schirm-fehlt", motif: "l'écran de l'essai n'est pas présent" };
  const a = befund.aktion || {};
  if (!a.da || a.sichtbar === false) {
    // L'ANCRE QUE L'APP NE PORTE NULLE PART (table du code, `ankren-im-code.mjs`,
    // relevée par `liens.mjs --ancres` et non par moi). Mesuré le 15.10 : 41
    // essais interdits de la fenêtre et 5 du bloc des sept jours tombaient dans
    // ce cas et auraient rendu un refus PROUVÉ sur une ancre inexistante.
    if (imCode === false)
      return { verweigert: null, art: "aktion-fehlt-ankre-nicht-im-code",
        motif: `l'action est introuvable, et l'app ne porte l'ancre « ${String(anker).slice(0, 60)} » nulle part`
          + " (table du code) : une absence ne prouve un refus que si l'ancre existe" };
    // LA SECONDE MOITIÉ DE LA MÊME GARDE, quand la table d'ancres du banc (K2,
    // `--banc-anker`) est posée : une ancre que le banc ne connaît PAS pour cet
    // écran et ce profil n'est pas une ancre absente, c'est une ancre qui
    // n'existe pas. Sans la table (`imBanc === null`), rien ne change : on ne
    // devine pas, et c'est pour ça que le 15.10 je rends la LISTE des 55
    // candidats de la fenêtre au lieu d'un verdict inventé.
    if (imBanc === false)
      return { verweigert: null, art: "aktion-fehlt-unbekannte-ankre",
        motif: `l'action est introuvable, et la table du banc ne connaît pas l'ancre « ${String(anker).slice(0, 60)} »`
          + " pour cet écran : une absence ne se prouve pas sur une ancre que l'app ne porte pas" };
    // L'ANCRE RÉELLE MAIS PORTÉE PAR UN FILTRE (voir `ankerImWaehler`) : ce qui
    // manque ici n'est pas une ancre, c'est un témoin de portée — la ligne que
    // le filtre vise existe-t-elle ? Tant qu'on ne le lit pas, « rien trouvé »
    // ne distingue pas le bouton retiré de la ligne absente.
    if (anker !== null && ankerArt(anker) === "roh") {
      const innen = ankerImWaehler(anker);
      if (innen && !innen.allein)
        return { verweigert: null, art: "aktion-fehlt-ankre-unter-filter",
          motif: `l'action est introuvable ; le geste nomme bien l'ancre « ${innen.anker} », mais sous un filtre`
            + ` (« ${String(anker).slice(0, 80)} ») : sans témoin de portée, une absence ne distingue pas`
            + " le bouton retiré de la ligne qui n'est pas là" };
    }
    if (anker !== null && ankerArt(anker) === "roh" && !ankerImWaehler(anker))
      return { verweigert: null, art: "aktion-fehlt-roher-waehler",
        motif: "l'action est introuvable, mais le geste la désigne par un chemin dans le DOM"
          + ` (« ${String(anker).slice(0, 80)} ») et non par une ancre : son absence ne prouve pas que la garde retire le bouton`
          + " — un libellé traduit, un espace ou une classe renommée ne trouvent rien non plus" };
    return { verweigert: true, art: "aktion-fehlt", motif: "l'action est absente pour ce profil" };
  }
  if (a.deaktiviert) return { verweigert: true, art: "aktion-deaktiviert", motif: a.titel || "l'action est désactivée" };
  if (!befund.geklickt) return { verweigert: null, art: "aktion-da", motif: "l'action est offerte ; à blanc, elle n'est pas cliquée" };
  if (befund.meldung) {
    const passt = !erwartetMotif || motifPasst(befund.meldung, erwartetMotif);
    return { verweigert: true, art: passt ? "meldung" : "meldung-anders", motif: befund.meldung };
  }
  // 05.11.2026 (gate-sweep, constat de serene sur k10-unterkunft-refus-kosten) —
  //  UN CLIC QUI N'ÉCRIT RIEN N'EST PAS UNE ACTION ACCEPTÉE. Quand le geste
  //  désigne une ancre de NAVIGATION (« lage », que le profil a le droit
  //  d'ouvrir) ou le bouton qui n'ouvre qu'un formulaire, le clic passe, aucun
  //  refus ne se lit… et rien n'est écrit : l'action interdite n'a pas été
  //  tentée. Conclure « angenommen » en faisait un FAIL de classe B faux. Si le
  //  joueur a MESURÉ le fil (`geschrieben` connu) et n'y a vu aucune écriture,
  //  l'essai d'interface ne conclut pas, et le dit. Inconnu : rien ne change.
  if (befund.geschrieben === false)
    return { verweigert: null, art: "geklickt-ohne-schreiben",
      motif: "l'ancre cliquée n'a rien écrit et rien refusé : ce n'est pas l'action interdite (navigation ou ouverture d'un formulaire) — la recette doit viser l'action qui écrit" };
  return { verweigert: false, art: "angenommen", motif: "l'action offerte a été jouée sans refus visible" };
}

/** 05.11.2026 — une requête du fil est-elle une LECTURE ? Les lectures de la
 *  maison passent par des rpc nommées *_lesen, *_seite, *_bereit… ; tout autre
 *  POST, PATCH ou DELETE compte comme une écriture.
 *  Relecture de 90a3900d3 : la liste de la maison (src/lib/leseAufrufe.js,
 *  « die EINE Stelle, an der die Maison sagt, welcher POST nur liest ») fait
 *  foi aussi ici — `istLeseRpc` (règle des noms, LESE_RPCS, VOLATILE_LESER)
 *  et LESE_FUNKTIONEN. Le fil ne porte pas le corps : une Edge-Funktion qui a
 *  une action de lecture déclarée (admin-accounts : `list`, lancé par
 *  kontenCache.js à l'ouverture de Stammdaten ou Verwaltung) ne PROUVE aucune
 *  écriture ; elle compte comme lecture, et l'essai reste non concluant
 *  plutôt que FAIL « angenommen ». */
export function istLeseAnfrage(x) {
  const pfad = String((x && x.pfad) || "");
  // LA COQUE TOURNE EN FOND (journal du 26.11, k10-unterkunft-refus-kosten) :
  // le jeton de session, la cloche (`glocke_meldungen`, et le retrait des avis
  // périmés `glocke_zurueckziehen`), la montre (`waechter_uhr_stand`), le
  // compteur d'usage (`verlauf_nutzung`) et le compteur des pièces dues
  // partent pendant n'importe quel geste. Les compter comme écritures du clic
  // rendait « angenommen » sur un clic de navigation.
  if (/^\/auth\/v1\//.test(pfad)) return true;
  const f = pfad.match(/^\/functions\/v1\/([a-z0-9_-]+)\/?$/i);
  if (f) return Object.prototype.hasOwnProperty.call(LESE_FUNKTIONEN, f[1]);
  const m = pfad.match(/\/rpc\/([a-z0-9_]+)/i);
  if (!m) return false;
  if (HINTERGRUND_RPC.includes(m[1].toLowerCase())) return true;
  if (istLeseRpc(m[1])) return true;
  return /(lesen|seite|bereit|richtigstellungen|koepfe|meldungen|_stand$|zaehlen$)/i.test(m[1]);
}

/** Les écritures de la coque qui ne sont l'acte d'aucun geste (journal du 26.11). */
export const HINTERGRUND_RPC = Object.freeze(["glocke_zurueckziehen", "verlauf_nutzung", "waechter_uhr_stand"]);

/** Relecture E2 : les tables REST qui ne nomment PAS une porte. `app_state`
 *  est le magasin de clés de toute l'app (215 des 224 essais à basis du 26.11
 *  la portent), et l'app y écrit surtout par rpc : kv_eintraege_setzen
 *  (supabase.js:1036), app_state_setzen_mit_entfernen et dokument_setzen
 *  (supabase.js:829-836), kv_zeilen_setzen (schreibZeile.js:102),
 *  app_state_eigen_schreiben (kvEigen.js:151), plan_index_setzen
 *  (d6Anmelden.js:98), dokument_ma_setzen (dokumentKetten.js:47)… Le fil ne
 *  porte pas le corps des requêtes : on ne peut pas filtrer sur la clé. */
export const GENERISCHE_BASIS_TABELLEN = Object.freeze(["app_state"]);

/**
 * Troisième relecture adverse : les ÉCRITURES JUMELLES réelles d'une basis
 * spécifique, lues dans src/ (chemins du fil, sans `?`). Une basis nomme la
 * porte que le Drehbuch a vue ; l'app peut écrire la même chose par un autre
 * chemin, et cette écriture-là est aussi « le clic a écrit ». Table FERMÉE :
 * une écriture qui n'y est pas reste étrangère (pas de repli « toute
 * écriture compte »).
 *  · plan_woche_schreiben → plan_woche_schreiben_zeile :
 *    src/data/repositories/planung.js:1556-1559 (`_d9PlanRpc`, appelé à :535) —
 *    en mode `tables` avec schreib_zeile.plan_week, la semaine part par
 *    `plan_woche_schreiben_zeile`, et ne retombe sur `plan_woche_schreiben`
 *    que si la porte manque (PGRST202, 42883, 404). 22 gestes portent cette basis.
 *  · PAS admin_accounts_invite → /functions/v1/admin-accounts (retiré, relecture
 *    adverse de 82d8f7d0e) : l'invitation part bien par
 *    `supabase.functions.invoke("admin-accounts", {body})` (App.jsx:17796,
 *    :18741), mais la LISTE des comptes aussi (leseAufrufe.js:45, une
 *    lecture), même méthode, même chemin. Le fil ne garde que méthode et
 *    chemin (spielen.mjs, écouteur « request ») — y garder le corps y
 *    mettrait des adresses : rien n'y distingue un invite d'un list. Un clic
 *    qui ne fait qu'un list rendait FAIL « angenommen ». Sans preuve, le cas
 *    reste NON CONCLUANT (geklickt-ohne-schreiben, BLOCKED).
 */
export const BASIS_ALIASE = Object.freeze({
  plan_woche_schreiben: Object.freeze(["/rest/v1/rpc/plan_woche_schreiben_zeile"]),
});

/**
 * Le clic a-t-il écrit ? Quand le geste nomme une écriture SPÉCIFIQUE de sa
 * porte (`eingabe.basis` : une rpc, ou une table REST qui n'est pas le magasin
 * générique), SEULE celle-là compte, avec ses jumelles de `BASIS_ALIASE` :
 * c'est la question que pose l'essai.
 * Sinon — pas de basis, ou la basis générique `app_state` —, toute requête
 * qui n'est ni une lecture ni la coque en fond (`istLeseAnfrage`,
 * `HINTERGRUND_RPC`) : dans le doute, l'écriture compte, sans quoi une
 * écriture interdite par rpc passait pour « geklickt-ohne-schreiben » au lieu
 * d'un FAIL de classe B. `fil` non mesuré : undefined.
 */
export function torGeschrieben(fil, g) {
  if (!Array.isArray(fil)) return undefined;
  const b = g && g.eingabe && g.eingabe.basis;
  const spezifisch = b && ((b.art === "rpc" && b.rpc) || (b.art === "rest" && b.tabelle && !GENERISCHE_BASIS_TABELLEN.includes(String(b.tabelle))));
  const ziel = !spezifisch ? null : b.art === "rpc" ? `/rest/v1/rpc/${b.rpc}` : `/rest/v1/${b.tabelle}`;
  if (ziel) {
    const ziele = [ziel, ...((b.art === "rpc" && BASIS_ALIASE[b.rpc]) || [])];
    return fil.some((x) => { const p = String((x && x.pfad) || "").split("?")[0]; return ziele.includes(p) && String(x.methode || "POST").toUpperCase() !== "GET"; });
  }
  return fil.some((x) => !istLeseAnfrage(x));
}

/**
 * Le message lu porte-t-il le motif attendu ? Un motif relevé dans la source
 * est parfois un GABARIT (« {wer} fährt bereits {kennzeichen} — … »,
 * fuhrpark/logic.js:382 ; « bereits {schonImMonat}× in {monat} — … »,
 * kraftstoff/plausibilitaet.js:232) : chaque `{nom}` y vaut « n'importe quel
 * texte », le reste se compare mot pour mot (journal du 26.11 : un `includes`
 * sur le gabarit brut ne pouvait jamais réussir).
 */
export function motifPasst(meldung, erwartet) {
  const ist = normMotif(meldung), soll = normMotif(erwartet);
  if (!/\{[a-z0-9_]+\}/i.test(soll)) return ist.includes(soll);
  const teile = soll.split(/\{[a-z0-9_]+\}/i).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(teile.join(".+?")).test(ist);
}

/**
 * LE BOUTON GRIS DU DERNIER PAS QUI ÉCRIT (336e6f327), jugé CONTRE LE MOTIF.
 * Seconde relecture adverse : un bouton gris n'est pas un refus de droit par
 * nature. Sur un essai WRONG ACTOR, il peut être gris seulement parce qu'un
 * champ obligatoire est vide, et la moitié interface passait alors pour le
 * refus attendu sans qu'on regarde pourquoi. Deux cas, et deux seulement,
 * concluent :
 *   · le geste est un MISSING REASON (refus attendu SANS motif : la garde
 *     éteint le bouton tant que le motif manque, c'est exactement le refus) ;
 *   · le title / aria du bouton DIT le motif attendu (`motifPasst`).
 * Sinon : non concluant, `aktion-deaktiviert-ohne-motif`.
 */
export function istMissingReason(g) {
  const k = (g && g.kontrollen) || [];
  return k.includes("MISSING REASON") || /(^|[|#-])ohne-grund([|#-]|$)/.test(String((g && g.id) || ""));
}
export function grauUrteil(g, titel, { anker = null } = {}) {
  const motif = (g && g.erwartet && g.erwartet.motif) || "";
  const t = String(titel || "");
  if (istMissingReason(g) || (motif && t && motifPasst(t, motif)))
    return uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true, deaktiviert: true, titel: t || "l'action est désactivée" }, geklickt: false }, "", { anker });
  return { verweigert: null, art: "aktion-deaktiviert-ohne-motif",
    motif: `le bouton de l'action est gris (« ${t || "sans title"} »), mais rien ne dit que c'est le refus attendu`
      + `${motif ? ` (« ${motif} »)` : ""} : un bouton gris parce qu'un champ manque n'est pas un refus de droit` };
}

// LES TIRETS SE RAMÈNENT À « - » : la règle 4 du plan interdit U+2014 dans le
// Drehbuch, qui écrit donc « - » là où l'app écrit « — » (note de
// 2026-11-26.stoerung.json : « le joueur compare le motif après avoir ramené
// U+2014 à « - » »). Le joueur ne le faisait pas : journal du 26.11, M10.
const normMotif = (s) => String(s || "").normalize("NFKC").replace(/[\u2010-\u2015\u2212]/g, "-").toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Le verdict de l'essai entier : vert seulement si les deux moitiés refusent
 * (§5 : « deux pour le mauvais acteur »). Rend { status, klasse, grund }.
 * La moitié « base » n'est exigée que pour le mauvais acteur (WRONG ACTOR)
 * ou quand le geste nomme `eingabe.basis` ; un motif manquant ou un mois
 * clos se prouvent par l'interface (`basisNoetig: false`).
 * Classe C quand la base accepte ce que le banc refuse (concept §4.3).
 */
export function verbotVerdikt(ui, basis, { basisNoetig = true } = {}) {
  if (!basisNoetig) basis = { verweigert: true, art: "nicht-verlangt" };
  if (basis && basis.verweigert === false) return { status: "FAIL", klasse: "C", grund: `la base accepte l'écriture interdite (${basis.art})${basis.annule ? ", annulée par tx=rollback" : ", NON annulée : à défaire par l'app"}` };
  if (ui && ui.verweigert === false) return { status: "FAIL", klasse: "B", grund: `l'interface laisse jouer l'action interdite (${ui.art})` };
  if (ui && ui.art === "meldung-anders") return { status: "FAIL", klasse: "B", grund: `refus avec un autre motif : « ${ui.motif} »` };
  if (!ui || ui.verweigert === null) return { status: "BLOCKED", klasse: "I", grund: `interface : ${ui ? ui.motif : "non essayée"}` };
  if (!basis || basis.verweigert === null) return { status: "BLOCKED", klasse: "I", grund: `base : ${basis ? basis.motif : "non essayée"}` };
  if (!basisNoetig) return { status: "PASS", klasse: null, grund: `refusé par l'interface (${ui.art}) : ${ui.motif}` };
  return { status: "PASS", klasse: null, grund: `refusé deux fois : interface (${ui.art}), base (${basis.art})` };
}

/** La moitié « base » est-elle exigée pour ce geste ? */
export const basisNoetig = (g) => !!((g && Array.isArray(g.kontrollen) && g.kontrollen.includes("WRONG ACTOR")) || (g && g.eingabe && g.eingabe.basis));

/** Le DELETE ne part que si l'annulation est constatée ou permise expressément. */
export function loeschenErlaubt(anfrage, { rollbackBestaetigt = false, basisLoeschen = false } = {}) {
  if (anfrage.methode !== "DELETE") return { ok: true };
  if (rollbackBestaetigt || basisLoeschen) return { ok: true };
  return { ok: false, grund: "DELETE non envoyé : l'annulation tx=rollback n'est pas constatée sur cette base (--basis-loeschen pour le permettre)" };
}
