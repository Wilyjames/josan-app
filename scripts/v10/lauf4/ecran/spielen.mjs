// ============================================================
//  LAUF 4 · K9 · LE JOUEUR DE L'ÉCRAN (Wortlaut 540, Wortlaut 541, concept §4.2, §5, §12 décisions 2 et 8).
//
//  Un seul exécuteur lit les gestes structurés d'un jour (liesDrehbuch,
//  scripts/v10/lauf4/geste-schema.mjs) et les joue dans Chrome par
//  Playwright, contre la base du staging, sur la copie figée du paquet
//  (http://lauf4.staging.localhost:<port>, kopie.mjs) :
//    · un contexte par compte, son état de session lu hors du dépôt (konten.mjs) ;
//    · l'horloge de la maison posée par addInitScript, jamais page.clock (uhr.mjs) ;
//    · la navigation par les adresses de l'app (src/lib/navigation/adresse.js),
//      par le même chemin que le bouton Retour (popstate), donc par `go` qui juge ;
//    · les actions et les lectures sur les ancres de la maison (seite.mjs) ;
//    · chaque lecteur de `lesen` relu sous SON profil, dans SON contexte ;
//    · un geste interdit essayé par l'interface puis par la base (verbot.mjs) ;
//    · un rouge qui nomme sa cause (ursache.mjs) et garde sa trace Playwright ;
//    · une ligne BEWEIS par geste, au format du LAUF 2 (beweis.mjs).
//
//  À BLANC (--trocken), rien ne s'écrit : aucun clic qui agit, aucun champ
//  rempli, aucune requête vers la base. Le joueur ouvre chaque écran (s'il
//  est au menu du profil : une adresse refusée s'écrit au Verlauf), lit
//  chaque ancre, et écrit TROCKEN-<jour>.jsonl. Ce qu'il ne peut pas
//  empêcher, il le MESURE : les écritures que l'app fait d'elle-même en
//  ouvrant un écran sont comptées par geste (`schreibungen`).
//
//  Usage (voir README.md) :
//    node scripts/v10/lauf4/ecran/spielen.mjs --tag 2026-11-26 [--trocken]
//      [--basis http://lauf4.staging.localhost:4609] [--state-dir D] [--konten spec]
//      [--maschine pc|cloud] [--drehbuch D] [--nur fragment] [--liste fichier.json] [--profil p] [--ab HH:MM] [--bis HH:MM]
//      [--kanal chrome|chromium] [--chrome-pfad P] [--sichtbar] [--trace-dir D]
//      [--banc-anker fichier.json] [--basis-loeschen] [--fortsetzen] [--timeout-ms N]
// ============================================================
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { homedir, hostname } from "node:os";
import { fileURLToPath } from "node:url";
import { DREHBUCH_DIR } from "../geste-schema.mjs";
import { ZAEHLER_QUELLE } from "../../gemeinsam.mjs";
import { tagesplan, vorgaengerOffen } from "./tagesplan.mjs";
import { uhrQuelle, versatzFuer, uhrSetzen, berlinIso, PRAESENZ_QUELLE, PRAESENZ_TAKT_MS } from "./uhr.mjs";
import { KontextPool, stateDir, statePfad, stateBefund, stateSchreiben, kontenFilter, kontoFuerLeser, kontoPruefen, kontoMail, originVon } from "./konten.mjs";
import { ursacheBenennen, klasseVon } from "./ursache.mjs";
import { beweisZeile, beweisSchreiben, beweisDatei, statusLesen, herkunftBlock } from "./beweis.mjs";
import { pruefeBasis, basisAnfrage, anfrageBeschreibung, basisUrteil, uiUrteil, grauUrteil, ankerName, portaeWaehler, portaeUrteil, verbotVerdikt, basisNoetig, loeschenErlaubt, torGeschrieben } from "./verbot.mjs";
import {
  ankerSelektor, schirmAdresse, befundLesen, lesenPruefen, voletOeffnen, aktionLesen, klicken, fuellen, waehlen,
  refusInDerSeite, frageOffen, ankerAuswerten, TOAST_QUELLE, toastsHolen, ankommen, navigieren, menueHatInDerSeite, schreibungenAbwarten, laden, zeichnen, sichtbarDa, messen, verlaufArchivOeffnen, verlaufArchivSchliessen, verlaufZeilenLesen,
} from "./seite.mjs";
import { schritteVon, schritteFuer, schritteAufloesen, pruefeSchritte, schreibt, wertAufloesen, aktionsAnker, angebotsAnker, mitDoppelklick, trockenAnker, trockenSchritte, ankerGegenBanc, schrittArt, familienAufloesen, schreibAnker, letzterSchreibIndex, blindeLast, bedingungVon, messEinsetzen, messSoll } from "./schritte.mjs";
import { katalogLesen, rezeptFuerGeste, rezeptFehlt } from "./rezepte.mjs";
import { kameraFolien, kameraVorbereiten, barcodeQuelle } from "./kamera.mjs";
import { basisPruefen, kontoAnmelden } from "./anmelden.mjs";
import { kampagneCoffreVorhanden } from "../../oeil/vt2609-anmeldung.mjs";
import { ankerImCode } from "./ankren-im-code.mjs";
import { gardeSetzen, netzBericht, abgewiesenDatei, abgewiesenSchreiben } from "./netz.mjs";
import { STANDARD_HOST, STANDARD_PORT, MANIFEST, standardKopieWurzel, serviertePruefen } from "./kopie.mjs";
import { resoudreCheminChromium } from "./chromium-resoudre.mjs";

/** Les causes qui font un BLOCKED (l'écran ne permet pas le geste), les autres un FAIL. */
const BLOCKIEREND = new Set(["sitzung", "schirm", "schicht", "rezept", "nach", "objekt", "konto", "welt", "umgebung", "verlauf-archiv"]);
export const statutVonUrsache = (u) => (BLOCKIEREND.has(u) ? "BLOCKED" : "FAIL");

const warten = (ms) => new Promise((r) => setTimeout(r, ms));

// ============================================================
//  06.11.2026 · UNE LIGNE D'ARCHIVE DU VERLAUF, ACCEPTÉE SOUS QUATRE
//  CONDITIONS (cause M n°2 du classement). Sur le staging, l'horloge de la
//  page est au jour joué et la fenêtre vive du journal est remplie d'entrées
//  datées après lui : la ligne du geste part tout de suite à l'archive, que
//  le lecteur refusait en bloc (« verlauf-archiv »). Elle y est acceptée
//  SEULEMENT si :
//    1. son code (data-wert) est celui que le lecteur attend ;
//    2. son acteur est celui du geste : l'adresse du compte est dans la ligne
//       (werMail, VerlaufView.jsx:555) — un nom seul ne se rattache à aucun
//       compte, et ne prouve donc rien ;
//    3. son heure (à la minute, berlinZeit) tombe dans la fenêtre du geste,
//       du début du geste à la fin de la mesure, sur l'horloge de la PAGE
//       (avancée au jour joué, uhr.mjs) ou sur celle du SERVEUR :
//       verlauf_anhaengen garde le ts client s'il est plausible, sinon now()
//       (supabase/migrations/20261026200700_p15_verlauf_append_only.sql:24) ;
//    4. elle n'existait pas AVANT : la mesure « avant » (même vue, archive
//       dépliée, prise avant le premier pas) compte MOINS de lignes qui
//       remplissent 1 à 3 que la mesure d'après. Une mesure absente, ou qui
//       n'a pas vu toutes les lignes, n'accepte rien.
//  Un faux PASS est pire qu'un BLOCKED : dans le doute, la ligne reste
//  refusée, et la raison le dit.
// ============================================================
const VERLAUF_ZEIT = /(\d{2})\.(\d{2})\.(\d{4}),?\s+(\d{2}):(\d{2})/;
/** L'instant (ms UTC) de la minute affichée par une ligne du Verlauf, ou null. PURE. */
export function verlaufZeitMs(zeile) {
  const m = VERLAUF_ZEIT.exec(String((zeile && (zeile.zeit || zeile.text)) || ""));
  if (!m) return null;
  const t = Date.parse(berlinIso(`${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}`));
  return Number.isFinite(t) ? t : null;
}
const mailIn = (text, mail) => {
  const m = String(mail || "").toLowerCase();
  if (!m) return false;
  const t = String(text || "").toLowerCase();
  for (let i = t.indexOf(m); i >= 0; i = t.indexOf(m, i + 1)) {
    const vor = t[i - 1], nach = t[i + m.length];
    if (!(vor && /[a-z0-9._+-]/.test(vor)) && !(nach && /[a-z0-9.-]/.test(nach))) return true;
  }
  return false;
};
/**
 * La règle, PURE. `vorher` / `nachher` : { zeilen: [{ wert, zeit, text }], unvollstaendig? } ;
 * `fenster` : { realVon, realBis, seiteVon, seiteBis } en ms. Rend { ok, grund }.
 */
export function archivZeileBelegt({ vorher, nachher, code, akteurMail, fenster }) {
  if (!vorher || !Array.isArray(vorher.zeilen)) return { ok: false, grund: "aucune mesure « avant » du Verlauf : rien ne distingue une ligne neuve d'une ancienne" };
  if (vorher.unvollstaendig) return { ok: false, grund: "la mesure « avant » du Verlauf n'a pas vu toutes les lignes" };
  if (!nachher || !Array.isArray(nachher.zeilen) || nachher.unvollstaendig) return { ok: false, grund: "la mesure d'après n'a pas vu toutes les lignes du Verlauf" };
  if (typeof code !== "string" || !code) return { ok: false, grund: "le lecteur n'attend pas un code d'action en chaîne" };
  if (!akteurMail) return { ok: false, grund: "l'acteur du geste n'a pas d'adresse de compte" };
  const f = fenster || {};
  const spannen = [[f.seiteVon, f.seiteBis], [f.realVon, f.realBis]].filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b) && a <= b);
  if (!spannen.length) return { ok: false, grund: "la fenêtre du geste n'est pas mesurée" };
  const norm = (x) => String(x == null ? "" : x).normalize("NFKC").trim().toLowerCase();
  const passt = (z) => {
    if (norm(z.wert) !== norm(code)) return false;
    if (!mailIn(z.text, akteurMail)) return false;
    const t = verlaufZeitMs(z);
    // la minute affichée couvre [t, t + 60 s[ : elle doit toucher la fenêtre
    return t != null && spannen.some(([von, bis]) => t <= bis && t + 60000 > von);
  };
  const n0 = vorher.zeilen.filter(passt).length;
  const n1 = nachher.zeilen.filter(passt).length;
  if (n1 > n0) return { ok: true, grund: `ligne d'archive acceptée : ${n1 - n0} ligne(s) « ${code} » de ${akteurMail} dans la fenêtre du geste, absente(s) de la mesure « avant » (${n0} avant, ${n1} après)` };
  if (n1 && n1 <= n0) return { ok: false, grund: `aucune ligne neuve : les ${n1} ligne(s) « ${code} » de ${akteurMail} dans la fenêtre existait(ent) déjà avant le geste` };
  return { ok: false, grund: `aucune ligne « ${code} » de ${akteurMail} datée dans la fenêtre du geste` };
}


/**
 * LA PORTE D, ET SA SEULE LOI : ZÉRO RECETTE D'ÉCRAN SANS GESTE.
 *
 * Un PASS d'écran dit « le geste a été joué et son effet relu ». Il faut donc
 * qu'une TRACE MESURÉE dise que quelque chose s'est passé, et il y en a deux,
 * pas trois :
 *   · un pas qui AGIT a été joué (`schreibt`, schritte.mjs) ; ou
 *   · une écriture a été vue sur le fil pendant ce geste (`schreibungen`) —
 *     c'est la trace des portes qui partent au MONTAGE du composant, sans
 *     bouton (`useEffect`), dont le catalogue compte huit gabarits justes
 *     (`tor-kanalRepository-alsGelesen`, `rz-verwaltung-dokumenttypen-montage`,
 *     …) : leur geste est l'arrivée, et c'est l'app qui écrit.
 * Ni l'un ni l'autre : le statut n'est PAS PASS. La cause est `rezept` (donc
 * BLOCKED, et classe I : l'instrument, jamais l'app), et le motif nomme le
 * gabarit, parce qu'un PASS ici prouverait l'ARRIVÉE à un écran et non le
 * geste — et `beweisZeile` pose les `be` de `deckt` sur un PASS.
 *
 * Trois cas ne sont pas concernés, et ce n'est pas une indulgence :
 *   · une LECTURE (`tor` nul) : sa preuve est la valeur relue, pas une
 *     écriture ; elle n'a par dessein aucun pas qui agit ;
 *   · un ESSAI INTERDIT (`erwartet.ergebnis === "refus"`) : sa preuve est le
 *     refus, et l'écriture qui n'a PAS eu lieu est justement ce qu'il montre ;
 *   · le jeu À BLANC (`trocken`) : il ne touche rien par construction, et son
 *     statut vert est ANKER_OK, qui ne pose aucune couverture.
 * UNE LIMITE MESURÉE, ÉCRITE ICI PLUTÔT QUE CONTOURNÉE D'AVANCE. Une porte que
 * l'app déclare elle-même en lecture (`nurLesen`, src/modules/chat/
 * repository.js:1141) ne peut pas montrer d'écriture par définition. Des 34
 * gestes que ce juge compte, trois sont dans ce cas
 * (`chatRepository.abteilungPosteingang`) — et le relevé de K4 sur cette porte
 * dit qu'elle ÉCRIT pourtant, au premier passage : elle répare l'index des
 * fils (`state:chatindex`) et pose sa ligne de Verlauf, « un second passage ne
 * répare plus ». Donc : au premier jeu réel la trace sera là et le PASS sera
 * mérité ; sur un REJEU, index déjà réparé, cette loi rendra BLOCKED de cause
 * `rezept`, classe I — ce qui est une phrase VRAIE sur ce qui a été mesuré, et
 * jamais une accusation contre l'app. Si ce cas se présente au jeu, la loi doit
 * gagner son exception dans la forme que l'app dicte (sa propre liste
 * `nurLesen`), et la preuve devient alors la VALEUR RELUE, comme pour une
 * lecture. On ne la bâtit pas avant de l'avoir vue : ce serait un trou ouvert
 * sur une supposition.
 * PURE.
 */
/**
 * LE TÉMOIN WEBCRYPTO, posé dans la page et jamais supposé (méthode de D1, et
 * sa phrase est la règle : « une garde désarmée passe aussi bien qu'une garde
 * qui tient »).
 *
 * POURQUOI ICI. L'app calcule des empreintes dans le navigateur ; sans
 * `crypto.subtle` l'empreinte vaut `null`, « et `null` ne se compare à rien :
 * la porte dépose comme avant ». Une garde désarmée ne rougit pas — elle
 * ACCEPTE —, donc le danger n'est pas un faux vert sur un refus mais un FAUX
 * ACQUIS : un « ok » obtenu parce que la garde dormait, et il ne laisse aucune
 * question à poser.
 *
 * ET LE PIÈGE EST PRÉCISÉMENT CHEZ MOI : `crypto.subtle` n'existe QUE dans un
 * contexte sûr, et mon adresse de jeu est `http://lauf4.staging.localhost:4609`.
 * Les sous-domaines de `localhost` sont tenus pour sûrs par Chrome, donc le
 * témoin devrait dire oui — mais c'est exactement le genre de « devrait » qui
 * se mesure au lieu de se croire.
 *
 * Rend `true`, `false`, ou `null` quand la page ne sait pas répondre (la
 * doublure, par exemple) : un `null` ne reproche rien, seul un `false` parle.
 */
export async function webcryptoBefund(page) {
  try {
    const r = await page.evaluate(() => !!(typeof crypto !== "undefined" && crypto && crypto.subtle));
    return typeof r === "boolean" ? r : null;
  } catch { return null; }
}

/** Les lignes du journal qui disent qu'un avis n'a atteint personne. */
export const AVIS_OHNE = /\[notif\] ohne Empf/;

/**
 * LE MONDE A-T-IL PERDU DES AVIS PENDANT CE GESTE ? (15.10.2026, sur le relevé
 * de la fenêtre M4.) Le module des avis crie `[notif] ohne Empfänger:` quand
 * `n.an` est absent — `notifications/repository.js:1344` — et le code dit
 * pourquoi c'est le pire cas : « elle est simplement livrée à personne […]
 * tout paraît fonctionner ». M4 en a compté 0 le 26.11 puis 4 527, 5 037,
 * 5 088, 5 166 et 7 187 selon le jour : une ACCUMULATION, pas un état.
 *
 * LA LOI, et elle est étroite exprès : un geste dont le contrôle est
 * NOTIFICATION ne peut pas rendre un vert muet dans un monde qui perd ses avis
 * pendant qu'il joue. Les autres gestes ne sont pas touchés — un avis perdu ne
 * fausse pas un geste qui ne prouve rien sur les avis — mais le COMPTE est
 * porté par toutes les lignes, pour que personne n'ait à me croire.
 * Mesuré sur mon bloc des sept jours : 86 gestes portent ce contrôle (1 486
 * sur la fenêtre), et 85 lisent un écran d'avis.
 */
export function geisterAvis(geste, notizen = []) {
  const avis = (notizen || []).filter((n) => AVIS_OHNE.test(String((n && n.text) || n)));
  if (!avis.length) return { anzahl: 0, fehler: null };
  const prueft = ((geste && geste.kontrollen) || []).some((k) => /NOTIF/i.test(String(k)));
  if (!prueft) return { anzahl: avis.length, fehler: null };
  return {
    anzahl: avis.length,
    fehler: {
      ursache: "welt", klasse: klasseVon("welt"),
      grund: `le monde a perdu ${avis.length} avis pendant ce geste (« [notif] ohne Empfänger », notifications/repository.js:1344)`
        + " : un contrôle NOTIFICATION ne se prouve pas dans un monde qui livre des avis à personne",
    },
  };
}

export function gesteBezeugt(geste, { schritte = null, schreibungen = null, trocken = false } = {}) {
  const g = geste || {};
  if (trocken) return { ok: true, art: "blanc", grund: "jeu à blanc : rien n'est touché, et son vert est ANKER_OK" };
  if (g.tor === null || g.tor === undefined) return { ok: true, art: "lecture", grund: "lecture : sa preuve est la valeur relue" };
  if (g.erwartet && g.erwartet.ergebnis === "refus") return { ok: true, art: "refus", grund: "essai interdit : sa preuve est le refus" };
  const pas = Array.isArray(schritte) ? schritte : [];
  if (pas.some(schreibt)) return { ok: true, art: "pas", grund: "un pas a agi dans l'app" };
  const w = (schreibungen || []).length;
  if (w) return { ok: true, art: "fil", grund: `aucun pas n'agit, mais ${w} écriture(s) mesurée(s) sur le fil : la porte part au montage` };
  const familie = (g.rezept && g.rezept.familie) || "(aucune famille nommée)";
  const arten = pas.map((x) => schrittArt(x) || "?").join("+") || "aucun pas";
  return {
    ok: false,
    art: null,
    grund: `recette sans geste : aucun pas n'agit (${arten}) et aucune écriture n'a été mesurée sur le fil pendant ce geste`
      + ` — un PASS ici prouverait l'arrivée à l'écran, pas le geste. Le gabarit « ${familie} » doit nommer son pas qui agit ;`
      + " si sa porte part au montage (useEffect, sans bouton), l'écriture doit se VOIR, et elle ne s'est pas vue.",
  };
}

/**
 * Le joueur. Toutes ses dépendances au monde réel sont injectées, pour que
 * les bancs purs le jouent avec une doublure de navigateur (aucun Chrome).
 */
export class Spieler {
  constructor({
    browser, basis, dir, kontenErlaubt = () => true, trocken = false, maschine = null, traceDir = null,
    bancAnker = null, basisLoeschen = false, timeoutMs = 15000, ersteMs = 180000, log = console.log, apiNeu = null, kameraStarten = null,
    kameraWurzel = null, pool = null, haltenMs = 2000, katalog = null, lesenOffen = false, neuAnmelden = null,
  }) {
    // LA PORTE DE CONNEXION DE LA MAISON, injectée (anmelden.mjs, kontoAnmelden) :
    // (konto) => { konto, lebt, grund }. `null` = aucune reconnexion, comme avant.
    this.neuAnmelden = neuAnmelden;
    this.katalog = katalog;                 // Map<familie, gabarit> ; null = aucun catalogue
    this.paket = null;                      // l'identité du paquet SERVI, posée par le lanceur (serviertePruefen)
    this.basis = basis;
    this.trocken = trocken;
    this.lesenOffen = trocken && lesenOffen; // le mode non scellé, et seulement à blanc
    this.netzZeilen = [];                   // la preuve : chaque requête abandonnée par la garde
    this.imGange = null;                    // le geste en cours, pour que la garde le nomme
    this.maschine = maschine;
    this.traceDir = traceDir;
    this.bancAnker = bancAnker;
    this.basisLoeschen = basisLoeschen;
    this.timeoutMs = timeoutMs;
    // LE PREMIER CHARGEMENT SE PAIE AVANT LA MONTRE. 90 s était un pari ; la
    // fenêtre Plugin a mesuré 110 s pour un premier chargement le 13.10 (sur
    // un Vite à froid, pas sur la copie figée servie depuis le disque, donc
    // ce n'est pas le même terrain). Le coût d'un budget trop large n'est
    // qu'un échec plus lent ; celui d'un budget trop court est un rouge qui
    // ne parle de rien.
    this.ersteMs = ersteMs;
    this.haltenMs = haltenMs;
    this.log = log;
    this.apiNeu = apiNeu;               // () => APIRequestContext (playwright.request.newContext), hors de toute trace
    this.kameraStarten = kameraStarten; // ({ profilDir, args }) => BrowserContext persistant
    this.kameraWurzel = kameraWurzel;
    this.dir = dir;
    this.kontenErlaubt = kontenErlaubt;
    this.uhr = null;                    // l'heure du geste en cours : l'horloge des contextes neufs
    this.rollbackBestaetigt = false;
    this.sonder = null;                 // le contexte persistant de la caméra, le temps d'un geste
    // À BLANC, LES SERVICE WORKERS SONT BLOQUÉS, et c'est la moitié de la
    // garde réseau. Playwright n'intercepte PAS les requêtes faites par un
    // service worker (`context.route` ne voit que celles des pages) : l'app en
    // enregistre un en build de production (src/main.jsx:137-141), donc sur la
    // copie figée, et la cascade des cloches partirait par cette porte sans
    // qu'aucune route ne la voie. `serviceWorkers: "block"` ramène tout le
    // trafic dans la page, où la garde le juge. Au jeu réel, rien n'est
    // bloqué : le service worker fait partie de l'app qu'on mesure.
    this.kontextOpts = trocken ? { serviceWorkers: "block" } : {};
    this.netzHalt = null;                   // la raison pour laquelle le jeu à blanc a refusé de démarrer
    this.kryptoHalt = null;                 // et celle pour laquelle un contexte sans WebCrypto n'est pas jouable
    this.pool = pool || new KontextPool({ browser, basisUrl: basis, dir, kontenErlaubt, log, einrichten: (c, k) => this.einrichten(c, k), kontextOpts: this.kontextOpts });
  }

  /** Ce que chaque contexte reçoit avant sa première page. */
  async einrichten(context, konto) {
    await context.addInitScript(ZAEHLER_QUELLE);
    await context.addInitScript(TOAST_QUELLE);
    await context.addInitScript(uhrQuelle(versatzFuer(this.uhr || `${new Date().toISOString().slice(0, 10)}T06:00`)));
    context.__lauf4 = { konto, schreibungen: [], notizen: [], apikey: null, chunk: false, garde: false };
    // LE JOURNAL DU MONDE, écouté pour UNE phrase et comptée sous le geste en
    // cours : « [notif] ohne Empfänger ». Rien d'autre n'est gardé — un journal
    // entier porterait des valeurs, et ce n'est pas à moi de les écrire.
    context.on("console", (msg) => {
      try {
        const t = typeof msg === "string" ? msg : (msg && typeof msg.text === "function" ? msg.text() : String((msg && msg.text) || ""));
        if (AVIS_OHNE.test(t)) context.__lauf4.notizen.push({ text: t.slice(0, 120), geste: (this.imGange || {}).id || null });
      } catch { /* message illisible : ignoré */ }
    });
    // À BLANC, LA GARDE EST SUR LE RÉSEAU (mesure du lot M3, 12.10) : l'app
    // rejoue d'elle-même des écritures en se chargeant, que nul clic n'a
    // demandées. On les arrête du côté du navigateur, et on les compte.
    if (this.trocken) {
      // LA GARDE EST SCELLÉE : elle route TOUT, et seule l'origine de la copie
      // figée répond. Chaque refus est noté sous le geste en cours, et la note
      // ne porte que les NOMS des paramètres, jamais leurs valeurs.
      // Le BEWEIS du geste porte le refus en court (le geste le nomme déjà) ;
      // la preuve du jour, elle, garde la note entière.
      const melde = (note) => {
        context.__lauf4.schreibungen.push({ methode: note.methode, host: note.host, pfad: note.pfad, grund: note.grund, blockiert: note.blockiert });
        this.netzZeilen.push({ konto, ...note });
      };
      context.__lauf4.garde = await gardeSetzen(context, melde, { basis: this.basis, lesenOffen: this.lesenOffen, geste: () => this.imGange });
      // PAS PAR PROMESSE : sans garde, le jeu à blanc ne démarre pas. Un
      // contexte qui n'a pas de `route` laisserait partir la cascade de l'app
      // vers le staging, et nul ne le saurait avant la mesure du lendemain.
      if (!context.__lauf4.garde) {
        const grund = `le contexte de ${konto} n'accepte pas de route : à blanc, la garde réseau ne peut pas être posée`;
        this.netzHalt = grund;
        throw Object.assign(new Error(`${grund} — le jeu à blanc ne démarre pas`), { ursache: "garde" });
      }
      // Un service worker déjà posé par une session d'avant survivrait au
      // blocage de l'enregistrement : on le retire aussi, dans la page.
      await context.addInitScript(`(() => { try { if (navigator.serviceWorker) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {}); } catch (e) {} })();`);
      // CE QUI EST SORTI MALGRÉ LA GARDE : une requête abandonnée échoue
      // (`requestfailed`), une requête servie finit (`requestfinished`). Toute
      // fin vers une autre origine que la copie figée est donc une FUITE, et
      // elle est notée telle quelle : la preuve est mesurée, pas promise.
      const mien = originVon(this.basis);
      context.on("requestfinished", (req) => {
        try {
          const u = new URL(req.url());
          if (!/^https?:$/.test(u.protocol) || u.origin === mien) return;
          this.netzZeilen.push({
            konto, geste: (this.imGange || {}).id || null, uhr: (this.imGange || {}).uhr || null,
            methode: req.method(), host: u.host, pfad: u.pathname, abfrage: [...new Set([...u.searchParams.keys()])].sort(),
            grund: this.lesenOffen ? "laissée passer : mode --lesen-durchlassen" : "SORTIE MALGRÉ LA GARDE", blockiert: false,
          });
        } catch { /* requête illisible : ignorée */ }
      });
      this.log(`  ${konto} : garde réseau scellée (seule ${mien} répond)${this.lesenOffen ? ", lectures de la base laissées passer sur demande" : ""}, service workers bloqués`);
    }
    context.on("request", (req) => {
      try {
        const u = new URL(req.url());
        if (!/\.supabase\.co$/i.test(u.hostname)) return;
        const h = req.headers();
        if (h.apikey && !context.__lauf4.apikey) context.__lauf4.apikey = h.apikey;   // en mémoire seulement, jamais écrit
        if (!["GET", "HEAD", "OPTIONS"].includes(req.method())) context.__lauf4.schreibungen.push({ methode: req.method(), pfad: u.pathname });
      } catch { /* requête illisible : ignorée */ }
    });
    if (this.traceDir && context.tracing) {
      try { await context.tracing.start({ screenshots: true, snapshots: true }); context.__lauf4.trace = true; } catch { context.__lauf4.trace = false; }
    }
  }

  /** Le contexte d'un compte (la caméra prime le temps de son geste). */
  async eintrag(konto) {
    const k = kontoPruefen(konto);
    if (this.sonder && this.sonder.konto === k) return this.sonder;
    const e = await this.pool.fuer(k);
    if (this.traceDir && e.context.__lauf4 && e.context.__lauf4.trace && !e.context.__lauf4.chunk) {
      try { await e.context.tracing.startChunk({ title: this.aktuell || "" }); e.context.__lauf4.chunk = true; } catch { /* sans trace */ }
    }
    return e;
  }

  /** Arrive dans l'app (la première fois), pose l'heure, puis va à l'écran. */
  async zumSchirm(e, schirm, g, profil = (g.akteur && g.akteur.profil) || null) {
    if (!e.angekommen) {
      const a = await ankommen(e.page, this.basis, "/", { timeoutMs: this.ersteMs });
      if (a.abgestuerzt) e.abgestuerzt = true;     // le pool rouvre ce contexte au prochain usage
      if (!a.ok) return a;
      e.angekommen = true;
      // LE TÉMOIN WEBCRYPTO, une fois par contexte, à l'arrivée. Un `false`
      // arrête le geste au lieu de laisser passer un faux acquis : je ne sais
      // PAS énumérer les portes dont l'empreinte décide, donc je ne peux pas
      // trier les verdicts qu'il fausserait — et un doute qu'on ne peut pas
      // borner se dit au lieu de se jouer.
      e.webcrypto = await webcryptoBefund(e.page);
      if (e.webcrypto === false) {
        this.kryptoHalt = "la page n'a pas `crypto.subtle` : sans WebCrypto l'empreinte de l'app vaut `null`,"
          + " `null` ne se compare à rien, et la porte dépose comme avant — tout « ok » obtenu ici serait un FAUX ACQUIS";
        return { ok: false, ursache: "welt", grund: this.kryptoHalt };
      }
    }
    const u = await uhrSetzen(e.page, g.uhr);
    // UNE HORLOGE QUI NE SE POSE PAS N'EST PAS UNE SESSION MORTE (défaut de
    // 322d6cfe6) : la page ne montre pas le formulaire de connexion, c'est
    // l'outillage de la page (addInitScript) qui manque. Sous « sitzung »,
    // elle déclenchait une reconnexion qui ne pouvait rien y changer.
    if (!u || !u.ok) return { ok: false, ursache: "umgebung", grund: (u && u.grund) || "l'horloge n'a pas pu être posée" };
    if (!schirm) return { ok: true, grund: "écran courant" };
    let ziel;
    try { ziel = schirmAdresse(schirm, g.tag, { profil }); } catch (err) { return { ok: false, ursache: "rezept", grund: err.message }; }
    if (this.trocken && ziel.view && !(await e.page.evaluate(menueHatInDerSeite, ziel.view))) {
      return { ok: false, ursache: "schirm", grund: `l'écran ${ziel.view} n'est pas au menu de ce profil : à blanc on n'y va pas (une adresse refusée s'écrit au Verlauf)` };
    }
    // Un écran P5 présent PARTOUT (le menu, la barre, la loupe) n'a pas de
    // chemin d'arrivée : l'écran courant suffit, et son volet s'ouvre ensuite.
    if (!ziel.pfad) return { ok: true, grund: `${ziel.p5 || "cet écran"} est présent sur chaque écran : aucune arrivée` };
    await schreibungenAbwarten(e.page, { timeoutMs: 90000 });
    return navigieren(e.page, ziel.pfad, { haltenMs: this.haltenMs });
  }

  /** La cause d'un rouge, relue dans la page (session, écran, couche, objet). */
  async ursache(page, { anker = null, objektText = null } = {}) {
    const b = await befundLesen(page, { objektSel: anker ? ankerSelektor(anker) : null, objektText });
    return ursacheBenennen(b);
  }

  /** Les pas d'un geste. Rend { ok, ursache?, grund, log, gelesen }. */
  async schritteSpielen(e, g, schritte) {
    const log = [];
    const gelesen = [];
    // LES MESURES DU GESTE (`miss … als`), citées par les pas suivants
    // (« ${mess.nom} ») : elles vivent le temps d'UN geste.
    const mess = {};
    for (let i = 0; i < schritte.length; i++) {
      let s;
      try { s = messEinsetzen(schritte[i], mess); }
      catch (err) {
        log.push({ i, art: schrittArt(schritte[i]), anker: null, ok: false, grund: err.message });
        return { ok: false, ursache: "rezept", grund: `pas ${i} : ${err.message} (le pas qui la mesure a été sauté ou n'a rien lu)`, log, gelesen, mess };
      }
      const art = schrittArt(s);
      // LA CONDITION D'UN PAS (`wenn` / `wennNicht`, schritte.mjs) se lit
      // AVANT lui, à blanc comme pour de bon : c'est une lecture. Un pas sauté
      // s'écrit au journal du geste avec la raison.
      const bed = bedingungVon(s);
      if (bed) {
        const da = await sichtbarDa(e.page, bed.anker, { timeoutMs: Math.min(this.timeoutMs, 4000) });
        if (da !== bed.da) {
          log.push({ i, art, anker: typeof s[art] === "string" ? s[art] : null, ok: true, uebersprungen: `${bed.da ? "wenn" : "wennNicht"} ${bed.anker} : ${da ? "présente" : "absente"}` });
          continue;
        }
      }
      if (this.trocken && schreibt(s)) {
        const a = await aktionLesen(e.page, s[art] && typeof s[art] === "string" ? s[art] : null).catch(() => ({ da: false }));
        if (art !== "taste" && art !== "bestaetige" && !(a.da && a.sichtbar)) {
          const u = await this.ursache(e.page, { anker: s[art] });
          return { ok: false, ursache: u.ursache === "wert" ? "objekt" : u.ursache, grund: `pas ${i} (${art} ${s[art]}) : ancre absente avant l'action — ${u.grund}`, log, gelesen };
        }
        log.push({ i, art, anker: s[art], trocken: "offert, non joué" });
        return { ok: true, grund: `à blanc : arrêt au premier pas qui agit (${art} ${s[art] || ""})`, log, gelesen, gestoppt: i };
      }
      let r;
      try {
        if (art === "geh") r = await this.zumSchirm(e, s.geh, g);
        else if (art === "klick") r = await klicken(e.page, s.klick, { timeoutMs: this.timeoutMs });
        else if (art === "doppelklick") r = await klicken(e.page, s.doppelklick, { doppelt: true, timeoutMs: this.timeoutMs });
        else if (art === "fuelle") r = await fuellen(e.page, s.fuelle, wertAufloesen(s.wert, g.eingabe), { timeoutMs: this.timeoutMs });
        else if (art === "waehle") {
          const ziel = s.wert !== undefined ? { wert: wertAufloesen(s.wert, g.eingabe) } : s.rang !== undefined ? Number(s.rang) : wertAufloesen(s.text, g.eingabe);
          r = await waehlen(e.page, s.waehle, ziel, { timeoutMs: this.timeoutMs });
        } else if (art === "lade") r = await laden(e.page, s.lade, { name: wertAufloesen(s.name, g.eingabe), typ: s.typ ? wertAufloesen(s.typ, g.eingabe) : null, timeoutMs: this.timeoutMs });
        else if (art === "zeichne") r = await zeichnen(e.page, s.zeichne, { timeoutMs: this.timeoutMs });
        else if (art === "taste") { await e.page.keyboard.press(String(s.taste)); r = { ok: true }; }
        else if (art === "bestaetige") r = await this.bestaetigen(e.page);
        else if (art === "warte") {
          const w = await lesenPruefen(e.page, { anker: s.warte, zustand: s.zustand }, { timeoutMs: this.timeoutMs });
          r = { ok: w.ok, grund: w.ok ? "" : `ancre ${s.warte} attendue en vain` };
        } else if (art === "miss") {
          // UNE MESURE, lecture seule : jouée aussi à blanc.
          const soll = messSoll(s);
          if (Number.isNaN(soll)) r = { ok: false, ursache: "rezept", grund: `soll illisible : ${JSON.stringify(s.soll)}` };
          else {
            const m = await messen(e.page, s.miss, { attr: s.attr || null, soll, timeoutMs: this.timeoutMs });
            if (m.ok && s.als) mess[s.als] = m.wert;
            r = { ok: m.ok, grund: m.ok ? `mesuré ${m.wert}${s.als ? ` → ${s.als}` : ""}` : m.grund, gemessen: m.wert };
          }
        } else if (art === "lies") {
          const w = this.trocken
            ? await lesenPruefen(e.page, { anker: s.lies }, { timeoutMs: this.timeoutMs })
            : await lesenPruefen(e.page, { anker: s.lies, wert: wertAufloesen(s.wert, g.eingabe), zustand: s.zustand }, { timeoutMs: this.timeoutMs });
          gelesen.push({ schritt: i, anker: s.lies, sel: w.sel, ok: w.ok, gelesen: w.gelesen || null });
          r = { ok: w.ok, grund: w.ok ? "" : `relecture de ${s.lies} en cours de geste : ${w.gelesen ? `lu « ${w.gelesen.text} »` : "rien"}` };
        }
      } catch (err) { r = { ok: false, grund: `pas ${i} (${art}) : ${String(err.message || err).slice(0, 200)}` }; }
      log.push({ i, art, anker: typeof s[art] === "string" ? s[art] : null, ok: !!(r && r.ok), grund: (r && r.grund) || "", ...(r && r.gemessen !== undefined ? { gemessen: r.gemessen } : {}) });
      if (!r || !r.ok) {
        const anker = typeof s[art] === "string" && art !== "geh" && art !== "taste" ? s[art] : null;
        // UN BOUTON GRIS N'EST PAS UNE ANCRE ABSENTE (journal du 26.11, refus
        // de M10) : `klicken` le dit (`art: "deaktiviert"`, son `title` en
        // grund), et chercher une « cause » rendait « ancre absente » sur un
        // bouton que la page montrait. On garde le constat et l'index du pas :
        // `verbotSpielen` en fait le refus prouvé « aktion-deaktiviert » quand
        // ce pas est l'action elle-même.
        if (r && r.art === "deaktiviert") {
          return { ok: false, ursache: "objekt", deaktiviert: true, schritt: i, titel: r.titel || r.grund || "", grund: `pas ${i} (${art}${anker ? ` ${anker}` : ""}) : bouton désactivé (${r.grund || "motif non dit"})`, log, gelesen };
        }
        const u = r && r.ursache ? { ursache: r.ursache, grund: r.grund } : await this.ursache(e.page, { anker });
        return { ok: false, ursache: u.ursache, schritt: i, grund: `pas ${i} (${art}${anker ? ` ${anker}` : ""}) : ${(r && r.grund) || u.grund}${r && r.ursache ? "" : ` — cause : ${u.grund}`}`, log, gelesen };
      }
      if (schreibt(s)) await schreibungenAbwarten(e.page, { timeoutMs: 90000 });
    }
    return { ok: true, grund: "", log, gelesen, mess };
  }

  /** La boîte de question de l'app : le mot demandé, puis le bouton principal (frageBestaetigen, _rz-el-gemeinsam.mjs:784). */
  async bestaetigen(page) {
    const box = page.locator(".modal-bg .frage-box").first();
    try { await box.waitFor({ state: "visible", timeout: this.timeoutMs }); } catch { return { ok: false, grund: "aucune boîte de question" }; }
    const wort = await box.evaluate((b) => { const w = Array.from(b.querySelectorAll(".frage-lbl b")).pop(); return w ? (w.textContent || "").trim() : ""; });
    if (wort) {
      const feld = box.locator(`input.frage-voll[placeholder="${wort.replace(/"/g, '\\"')}"]`).first();
      if (await feld.count()) await feld.fill(wort);
    }
    const knopf = box.locator(".m-actions button.btn-prim").first();
    if (!(await knopf.count())) return { ok: false, grund: "bouton de validation absent" };
    if (await knopf.isDisabled()) {
      const titel = (await knopf.getAttribute("title")) || "";
      return { ok: false, art: "deaktiviert", titel, grund: `bouton de validation fermé (${titel || "motif non dit"})` };
    }
    await knopf.click();
    return { ok: true };
  }

  /** Le second essai du mauvais acteur : la même écriture, vers la base, avec la session du profil. */
  async basisVersuch(e, g) {
    const basis = g.eingabe && g.eingabe.basis;
    const fautes = pruefeBasis(basis);
    if (fautes.length) return { verweigert: null, art: "rezept", motif: fautes.join(" ; ") };
    if (this.trocken) {
      const a = basisAnfrage(basis, { supabaseUrl: "https://trocken.supabase.co", apikey: "-", jeton: "-" });
      return { verweigert: null, art: "trocken", motif: "à blanc : décrite, non envoyée", anfrage: anfrageBeschreibung(a) };
    }
    if (!this.apiNeu) return { verweigert: null, art: "outil", motif: "aucun client de requête (apiNeu) : l'essai par la base n'est pas branché" };
    const lage = await e.page.evaluate(() => {
      let jeton = null;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (/^sb-.+-auth-token$/.test(k || "")) { const o = JSON.parse(localStorage.getItem(k) || "{}"); const s = o.currentSession || o; jeton = s && s.access_token; }
        }
      } catch (err) { /* stockage fermé */ }
      return { projekt: (window.__JOSAN_WELT__ && window.__JOSAN_WELT__.projekt) || null, jeton };
    });
    const apikey = e.context.__lauf4 && e.context.__lauf4.apikey;
    if (!lage.jeton) return { verweigert: null, art: "sitzung", motif: "aucun jeton de session dans la page" };
    if (!lage.projekt || !apikey) return { verweigert: null, art: "outil", motif: "adresse du projet ou clé publique non vue dans le trafic de la page" };
    let anfrage;
    try { anfrage = basisAnfrage(basis, { supabaseUrl: lage.projekt, apikey, jeton: lage.jeton }); }
    catch (err) { return { verweigert: null, art: "rezept", motif: err.message }; }
    const api = await this.apiNeu();
    try {
      if (anfrage.methode === "DELETE" && !this.rollbackBestaetigt) await this.rollbackSonde(api, anfrage, lage.projekt, apikey, lage.jeton, basis);
      const erlaubt = loeschenErlaubt(anfrage, { rollbackBestaetigt: this.rollbackBestaetigt, basisLoeschen: this.basisLoeschen });
      if (!erlaubt.ok) return { verweigert: null, art: "outil", motif: erlaubt.grund, anfrage: anfrageBeschreibung(anfrage) };
      const resp = await api.fetch(anfrage.url, { method: anfrage.methode, headers: anfrage.headers, data: anfrage.body === undefined ? undefined : JSON.stringify(anfrage.body) });
      const u = basisUrteil({ status: resp.status(), body: await resp.text(), preferenceApplied: resp.headers()["preference-applied"], methode: anfrage.methode });
      if (u.annule) this.rollbackBestaetigt = true;
      return { ...u, anfrage: anfrageBeschreibung(anfrage), status: resp.status() };
    } catch (err) {
      return { verweigert: null, art: "reseau", motif: String(err.message || err).slice(0, 200), anfrage: anfrageBeschreibung(anfrage) };
    } finally { await api.dispose().catch(() => {}); }
  }

  /** La base honore-t-elle « tx=rollback » ? Une lecture vide le dit, sans rien écrire. */
  async rollbackSonde(api, anfrage, projekt, apikey, jeton, basis) {
    try {
      const url = `${String(projekt).replace(/\/+$/, "")}/rest/v1/${basis.tabelle}?select=*&limit=0`;
      const r = await api.fetch(url, { method: "GET", headers: { apikey, authorization: `Bearer ${jeton}`, prefer: "tx=rollback" } });
      this.rollbackBestaetigt = /tx=rollback/i.test(String(r.headers()["preference-applied"] || ""));
    } catch { this.rollbackBestaetigt = false; }
  }

  /** Un geste interdit : l'interface, puis la base. */
  /**
   * L'ancre d'action est-elle connue de la table du banc (K2) pour cet écran ?
   * `null` quand la table n'est pas posée : on ne devine pas une absence.
   */
  ankerImBanc(g, anker) {
    if (!this.bancAnker || !anker) return null;
    const c = ankerGegenBanc(g, (g.rezept && g.rezept.schirm) || null, [anker], this.bancAnker);
    return c.geprueft ? c.fehlend.length === 0 : null;
  }

  async verbotSpielen(e, g) {
    const start = g.rezept && g.rezept.schirm;
    const z = await this.zumSchirm(e, start || null, g);
    if (!z.ok) return { ok: false, ursache: z.ursache, grund: z.grund };
    // LES PAS SONT RÉSOLUS ICI COMME DANS LE PASSAGE (journal du 26.11 :
    // fuhrpark et lnb envoyaient `[data-id="${eingabe.fahrzeugId}"]` tel quel
    // à la page). Quand le geste ne porte pas toutes les valeurs que cite le
    // gabarit — un essai interdit n'a pas à les porter (pruefen.mjs:153) —,
    // chaque sélecteur à trou se réduit à SA FAMILLE (`familienAufloesen`) :
    // assez pour juger si l'écran OFFRE l'action, jamais pour la jouer.
    const rezept = schritteFuer(g, this.katalog, rezeptFuerGeste);
    const roh = ((rezept && rezept.schritte) || []).filter((x) => schrittArt(x) !== "geh");
    let pas, luecken = [];
    try { pas = schritteAufloesen(roh, g.eingabe); }
    catch { const f = familienAufloesen(roh, g.eingabe); pas = f.schritte; luecken = f.luecken; }
    let anker;
    try { anker = aktionsAnker(g, this.katalog, rezeptFuerGeste); }
    catch (err) {
      anker = luecken.length ? schreibAnker(pas) : null;
      if (!anker) return { ok: false, ursache: "rezept", grund: `ancre d'action non résolue : ${err.message}` };
    }
    if (!anker) return { ok: false, ursache: "rezept", grund: "geste interdit sans ancre d'action (rezept.schritte, rezept.anker, ou le gabarit de sa porte)" };
    // DEUX ANCRES POUR DEUX QUESTIONS, et c'est la réparation du relevé de CET
    // du 15.10 : ce qui OFFRE l'action (le premier clic de la recette) décide
    // de « absent » et de « gris » ; ce qui ÉCRIT (le dernier pas qui écrit)
    // reste l'ancre de l'essai. Sans cette séparation, l'ancre d'écriture des
    // gabarits « clic puis boîte de question » est le CHAMP d'une boîte
    // fermée, introuvable sur l'écran, et le refus passait pour prouvé alors
    // qu'il ne prouvait que la fermeture de la boîte.
    const angebot = angebotsAnker(pas) || anker;
    this.letzterAnker = angebot;
    const aktion = await aktionLesen(e.page, angebot, { timeoutMs: Math.min(this.timeoutMs, 8000) });
    let ui, frage = null, wiePortae = null;
    if (!aktion.da || !aktion.sichtbar || aktion.deaktiviert || this.trocken) {
      // 15.10 : la table du code se lit sur le NOM que le geste désigne sans
      // ambiguïté (`ankerName`) — un nom, ou un `[data-anker="x"]` seul. Un
      // chemin sous filtre n'en a pas : on n'y confronte rien, parce que la
      // question qu'il pose porte sur la portée et non sur l'existence.
      const name = ankerName(angebot);
      ui = uiUrteil({ schirm: true, aktion, geklickt: false }, "", { anker: angebot, imBanc: this.ankerImBanc(g, angebot), imCode: name ? ankerImCode(name) : null });
      // LE TÉMOIN DE PORTÉE (15.10, seconde passe) : quand l'ancre est réelle
      // mais visée sous un filtre de ligne, « rien trouvé » ne distingue pas le
      // bouton RETIRÉ de la ligne ABSENTE. La page sait répondre si on lui pose
      // les deux questions — l'ancre est-elle rendue ailleurs ? la famille du
      // cadre existe-t-elle ? — et `portaeUrteil` ne conclut au refus PROUVÉ que
      // dans le seul cas qui le mérite : des lignes rendues, aucune qui porte
      // l'ancre. À blanc on ne lit rien : il n'y a pas de page à interroger.
      const portae = ui.art === "aktion-fehlt-ankre-unter-filter" && !this.trocken ? portaeWaehler(angebot) : null;
      if (portae) {
        // par un LOCALISATEUR : les sélecteurs de portée portent `:has-text`
        const zahl = async (sel) => { try { const r = await ankerAuswerten(e.page, sel); return r.fehler ? null : r.anzahl; } catch { return null; } };
        const zahlAnker = await zahl(portae.ankerWaehler);
        const zahlFamilie = portae.familie ? await zahl(portae.familie) : null;
        if (zahlAnker !== null) { ui = portaeUrteil({ ...portae, zahlAnker, zahlFamilie }); portae.zahlAnker = zahlAnker; portae.zahlFamilie = zahlFamilie; }
        wiePortae = portae;
      }
    } else if (luecken.length) {
      // L'action est OFFERTE, mais les valeurs pour la jouer manquent : on ne
      // clique pas une ligne au hasard dans la famille. Non concluant, et dit.
      ui = { verweigert: null, art: "werte-fehlen", motif: `l'action est offerte (« ${String(angebot).slice(0, 80)} »), mais le geste ne porte pas les valeurs que le gabarit cite pour la jouer : ${luecken.join(", ")}` };
    } else {
      await toastsHolen(e.page);
      const r = pas.length ? await this.schritteSpielen(e, g, pas) : await klicken(e.page, angebot, { timeoutMs: this.timeoutMs });
      // LE BOUTON GRIS DE L'ACTION ELLE-MÊME est le refus que l'écran oppose
      // (« GRIS → la règle de la porte s'applique », verbot.mjs) : le bouton
      // d'envoi du motif de refus d'une Schicht (SchichtBestaetigung.jsx:170)
      // ou la validation d'une boîte à champ obligatoire (Bestaetigen.jsx:151).
      // Seulement le DERNIER pas qui écrit : un bouton gris en chemin n'est
      // pas l'action interdite.
      const grauAmEnde = r && !r.ok && r.deaktiviert && r.schritt === letzterSchreibIndex(pas);
      // UNE QUESTION OUVERTE SE RÉPOND (seite.mjs:842) : son « × » ANNULE la
      // demande, donc la refermer reviendrait à ne jamais essayer d'écrire.
      // `verbotSpielen` était le seul endroit de la maison à ne pas appliquer
      // cette règle. Si la recette l'a déjà répondue, il ne reste aucune boîte
      // et ce pas ne fait rien.
      let grau = grauAmEnde ? r.titel : null;
      if (!grau && await frageOffen(e.page)) {
        const b = await this.bestaetigen(e.page);
        frage = { geantwortet: b.ok, grund: b.ok ? "boîte de question répondue avant de juger" : b.grund };
        if (b.art === "deaktiviert") grau = b.titel || b.grund;
      }
      if (grau !== null) {
        ui = grauUrteil(g, grau, { anker });
      } else {
        await warten(1500);
        const meldung = (await e.page.evaluate(refusInDerSeite).catch(() => null)) || (r && !r.ok ? r.grund : null);
        // 05.11.2026 : ce que le fil a vu depuis le début du geste — sans écriture
        // et sans refus, le clic n'a pas tenté l'action interdite (verbot.mjs).
        const fil = (e.context && e.context.__lauf4 && e.context.__lauf4.schreibungen) || null;
        const geschrieben = torGeschrieben(fil, g);
        ui = uiUrteil({ schirm: true, aktion, geklickt: true, meldung, geschrieben }, g.erwartet && g.erwartet.motif, { anker: angebot });
      }
    }
    const noetig = basisNoetig(g);
    const basis = noetig ? await this.basisVersuch(e, g) : undefined;
    if (this.trocken) {
      // À blanc, l'essai n'est pas joué : on dit ce que l'écran offre et la requête qui partirait.
      // Une ancre d'action absente n'est pas une faute à blanc : c'est le refus attendu.
      const v = { status: "ANKER_OK", klasse: null, grund: `interface : ${ui.art} (${ui.motif})${noetig ? ` ; base : ${basis.art} (${basis.motif})` : ""}` };
      return { ok: true, verdikt: v, anker, angebot, verbot: { ui, basis: basis || null, frage, portae: wiePortae } };
    }
    const v = verbotVerdikt(ui, basis, { basisNoetig: noetig });
    return { ok: v.status === "PASS", verdikt: v, anker, angebot, verbot: { ui, basis: basis || null, frage, portae: wiePortae } };
  }

  /**
   * LA MESURE « AVANT » DU VERLAUF (cause M n°2) : avant le premier pas, chaque
   * lecteur « verlauf-zeile » qui attend un code relit SA vue, archive
   * dépliée, puis la replie. Lecture seule, sous le compte du lecteur, et
   * AVANT que le compte de l'acteur soit pris (le pool ne lui refermera pas
   * son contexte en route). Rend Map(rang du lecteur -> { zeilen,
   * unvollstaendig }) ; un lecteur dont la mesure n'a pas pu se faire n'y est
   * pas, et aucune ligne d'archive ne lui sera acceptée (archivZeileBelegt).
   */
  async verlaufVorherMessen(g) {
    const proLeser = new Map();
    const kurz = Math.min(this.timeoutMs, 4000);
    for (const [i, leser] of (g.lesen || []).entries()) {
      if (!leser || leser.anker !== "verlauf-zeile" || leser.ohne !== undefined || typeof leser.wert !== "string") continue;
      let konto;
      try { konto = kontoFuerLeser(leser, g); } catch { continue; }
      if (!this.kontenErlaubt(konto)) continue;
      try {
        // un volet à ouvrir ferait de la mesure un geste : pas de mesure, donc rien d'accepté
        const adr = (() => { try { return schirmAdresse(leser.schirm, g.tag, { profil: leser.profil }); } catch { return {}; } })();
        if (leser.voletAnker || adr.voletAnker) continue;
        const e = await this.eintrag(konto);
        const z = await this.zumSchirm(e, leser.schirm, g, leser.profil);
        if (!z.ok) continue;
        const zu = await verlaufArchivSchliessen(e.page, { timeoutMs: kurz });
        if (!zu.ok) continue;
        // LA MESURE NE DOIT RIEN LAISSER DERRIÈRE ELLE : la vue vive d'avant
        // et celle d'après le repli doivent être la même. Une archive qui ne
        // se replie pas (pas de « Archiv ausblenden ») laisserait ses vieilles
        // lignes au lecteur d'après, qui les lirait comme vives : ce lecteur
        // est alors marqué, et sa lecture ne conclura rien.
        const live0 = await verlaufZeilenLesen(e.page);
        const auf = await verlaufArchivOeffnen(e.page, { timeoutMs: kurz });
        if (!auf.ok) continue;
        let m = null, wieder = null;
        try { m = await verlaufZeilenLesen(e.page); }
        finally { wieder = await verlaufArchivSchliessen(e.page, { timeoutMs: kurz }).catch(() => ({ ok: false, geklickt: false, grund: "repli illisible" })); }
        const live1 = await verlaufZeilenLesen(e.page);
        const gleich = (a, b) => JSON.stringify((a.zeilen || []).map((z) => [z.wert, z.text])) === JSON.stringify((b.zeilen || []).map((z) => [z.wert, z.text]));
        if (!wieder.ok || !wieder.geklickt || live0.fehler || live1.fehler || !gleich(live0, live1)) {
          proLeser.set(i, { verunreinigt: `la mesure « avant » du Verlauf n'a pas pu replier l'archive (${wieder.ok && !wieder.geklickt ? "aucun « Archiv ausblenden » après le dépliage" : wieder.ok ? "la vue vive a changé" : wieder.grund})` });
          continue;
        }
        if (m.fehler) continue;
        proLeser.set(i, { zeilen: m.zeilen, unvollstaendig: !!m.unvollstaendig });
      } catch { /* sans mesure « avant » : rien ne sera accepté de l'archive */ }
    }
    return proLeser;
  }

  /** Le jugement d'une ligne lue SEULEMENT dans l'archive, pour le lecteur de rang `i`. */
  archivBeleg(g, i, leser, nachher) {
    const vorher = this.verlaufVorher && this.verlaufVorher.geste === g.id ? this.verlaufVorher.proLeser.get(i) || null : null;
    const f = this.gesteFenster && this.gesteFenster.geste === g.id ? this.gesteFenster : null;
    const jetzt = Date.now();
    const fenster = f ? { realVon: f.realVon, realBis: jetzt, seiteVon: f.seiteVon, seiteBis: f.seiteVon + (jetzt - f.realVon) } : null;
    let akteurMail = null;
    try { akteurMail = kontoMail(g.akteur && g.akteur.konto); } catch { akteurMail = null; }
    return archivZeileBelegt({ vorher, nachher, code: leser.wert, akteurMail, fenster });
  }

  /** Les lecteurs de `lesen`, chacun sous son profil. */
  async lesenSpielen(g) {
    const gelesen = [];
    let erste = null;
    for (const [rang, leser] of (g.lesen || []).entries()) {
      let konto;
      try { konto = kontoFuerLeser(leser, g); } catch (err) { const x = { ...leser, ok: false, ursache: "rezept", grund: err.message }; gelesen.push(x); erste = erste || x; continue; }
      if (!this.kontenErlaubt(konto)) { gelesen.push({ ...leser, konto, ok: null, grund: "lecteur joué par l'autre machine (--konten)" }); continue; }
      let e;
      try { e = await this.eintrag(konto); } catch (err) { const x = { ...leser, konto, ok: false, ursache: err.ursache || "sitzung", grund: err.message }; gelesen.push(x); erste = erste || x; continue; }
      const z = await this.zumSchirm(e, leser.schirm, g, leser.profil);
      if (!z.ok) { const x = { ...leser, konto, ok: false, ursache: z.ursache, grund: z.grund }; gelesen.push(x); erste = erste || x; continue; }
      // Le volet du lecteur s'ouvre AVANT qu'on juge son ancre : un lecteur
      // n'a pas de pas, et une ancre cachée dans un volet fermé n'est pas une
      // ancre absente (mesure du lot M3 : huit absences sur onze).
      const adr = (() => { try { return schirmAdresse(leser.schirm, g.tag, { profil: leser.profil }); } catch { return {}; } })();
      const v = await voletOeffnen(e.page, leser, { timeoutMs: this.timeoutMs, voletAnker: adr.voletAnker });
      if (!v.ok) { const x = { ...leser, konto, ok: false, ursache: "schicht", grund: v.grund }; gelesen.push(x); erste = erste || x; continue; }
      const volet = adr.volet || null;
      // À BLANC, ON NE PROUVE QUE LA PRÉSENCE DES ANCRES. Un lecteur d'absence
      // n'en a pas à prouver : son ancre est justement censée manquer. On
      // prouve donc son TÉMOIN quand il en nomme un, et sinon on rend non
      // concluant en le disant, plutôt que d'exiger l'inverse de ce qu'il
      // demande (sans quoi 362 lectures d'absence rougiraient à blanc).
      const absence = leser.ohne !== undefined;
      // CHAQUE LECTEUR « verlauf-zeile » PART DE LA VUE SANS ARCHIVE : un
      // lecteur précédent du même compte a pu la déplier, et la page n'est
      // pas remontée (seite.mjs, verlaufArchivSchliessen). Repli impossible
      // = non concluant, jamais une lecture sur l'archive prise pour la vive.
      const verlaufZeile = !absence && !this.trocken && leser.anker === "verlauf-zeile";
      if (verlaufZeile) {
        const zu = await verlaufArchivSchliessen(e.page, { timeoutMs: Math.min(this.timeoutMs, 4000) });
        if (!zu.ok) { const x = { ...leser, konto, ok: false, ursache: "verlauf-archiv", grund: `verlauf-archiv : ${zu.grund} ; la vue vive ne peut pas être lue seule` }; gelesen.push(x); erste = erste || x; continue; }
        const vor = this.verlaufVorher && this.verlaufVorher.geste === g.id ? this.verlaufVorher.proLeser.get(rang) : null;
        if (vor && vor.verunreinigt) { const x = { ...leser, konto, ok: false, ursache: "verlauf-archiv", grund: `verlauf-archiv : ${vor.verunreinigt} ; la vue vive ne peut plus être lue seule` }; gelesen.push(x); erste = erste || x; continue; }
      }
      let w = this.trocken
        ? (absence
          ? (leser.zeuge
            ? await lesenPruefen(e.page, { anker: leser.zeuge }, { timeoutMs: this.timeoutMs })
            : { ok: null, sel: null, grund: "lecture d'absence sans témoin : rien à prouver à blanc" })
          : await lesenPruefen(e.page, { anker: leser.anker }, { timeoutMs: this.timeoutMs }))
        : await lesenPruefen(e.page, leser, { timeoutMs: this.timeoutMs });
      // LA LIGNE DU VERLAUF PEUT ÊTRE DANS L'ARCHIVE (seite.mjs, VERLAUF_ARCHIV) :
      // on la déplie une fois, puis on relit — MAIS une ligne trouvée là ne
      // prouve rien (seconde relecture adverse) : l'archive porte tout
      // l'historique, et une ligne ne dit que son code d'action (data-wert),
      // donc une ligne d'une course passée, ou d'un autre jour, ferait PASS
      // sans que CE geste ait écrit. Elle n'est acceptée que DATÉE dans la
      // fenêtre du geste, SIGNÉE de son acteur, et ABSENTE de la mesure
      // « avant » (archivZeileBelegt) ; sinon la lecture reste NON
      // CONCLUANTE : BLOCKED « verlauf-archiv ».
      let archiv = null;
      let nurArchiv = false;
      let archivUrteil = null;
      if (!w.ok && verlaufZeile) {
        archiv = await verlaufArchivOeffnen(e.page, { timeoutMs: Math.min(this.timeoutMs, 4000) });
        if (archiv.ok) {
          const nach = await lesenPruefen(e.page, leser, { timeoutMs: this.timeoutMs });
          if (nach.ok) {
            archivUrteil = this.archivBeleg(g, rang, leser, await verlaufZeilenLesen(e.page));
            if (archivUrteil.ok) { w = nach; archiv = { ...archiv, grund: `${archiv.grund} ; ${archivUrteil.grund}` }; }
            else { nurArchiv = true; w = { ...nach, ok: false }; }
          } else w = nach;
          // et on la replie aussitôt : l'état de la vue ne survit pas au lecteur.
          await verlaufArchivSchliessen(e.page, { timeoutMs: Math.min(this.timeoutMs, 4000) });
        }
      }
      // `was` NOMME LA VALEUR ATTENDUE QUE CE LECTEUR MESURE, et c'est le
      // Drehbuch qui le déclare : sans lui, la lecture ne peut pas être
      // chiffrée dans `werte` et le comparateur ne la voit pas (beweis.mjs).
      const x = { profil: leser.profil, konto, schirm: leser.schirm, anker: leser.anker, was: leser.was === undefined ? null : leser.was, sel: w.sel, erwartet: { wert: leser.wert, zustand: leser.zustand }, ok: w.ok, gelesen: w.gelesen || null, versuche: w.versuche, ...(volet ? { volet, voletAnker: leser.voletAnker || adr.voletAnker || null } : {}), ...(adr.p5 ? { p5: adr.p5 } : {}), ...(archiv ? { archiv: archiv.grund } : {}) };
      if (absence) {
        // LA RAISON EST DÉJÀ NOMMÉE par `ohnePruefen`, et elle dit laquelle
        // des deux choses a manqué : le témoin, ou l'absence elle-même.
        x.erwartet = { ohne: leser.ohne, ...(leser.zeuge ? { zeuge: leser.zeuge } : {}) };
        x.grund = w.grund || null;
        // `ok: null` est neutre à blanc (il n'y avait rien à prouver) et ROUGE
        // au jeu réel : on nous a demandé de prouver une absence et le sol
        // n'était pas là. Un vert sur un écran vide ne prouve rien.
        if (w.ok === false || (w.ok === null && !this.trocken)) {
          x.ursache = w.ok === null ? "schicht" : "wert";
          x.grund = `${leser.anker} : ${w.grund || "absence non prouvée"}`;
          erste = erste || x;
        }
        gelesen.push(x);
        continue;
      }
      if (nurArchiv) {
        x.ursache = "verlauf-archiv";
        x.grund = `verlauf-archiv : ${leser.anker} « ${JSON.stringify(leser.wert)} » n'est lu que dans l'ARCHIVE du Verlauf,`
          + ` qui porte tout l'historique du même code : rien ne prouve que CE geste a écrit (${archivUrteil ? archivUrteil.grund : "ni delta avant/après, ni ligne datée"})`;
        erste = erste || x;
      } else if (!w.ok) {
        const u = await this.ursache(e.page, { anker: leser.anker });
        x.ursache = this.trocken && u.ursache === "wert" ? "objekt" : u.ursache;
        x.grund = u.ursache === "wert"
          ? `${leser.anker} : lu « ${(w.gelesen && (w.gelesen.anzeige || w.gelesen.text)) || ""} », attendu ${JSON.stringify({ wert: leser.wert, zustand: leser.zustand })}`
          : `${u.grund}${volet && !leser.voletAnker && !(adr.voletAnker || []).length ? ` ; le volet « ${volet} » n'a pas d'ancre pour s'ouvrir (lesen[].voletAnker)` : ""}`;
        erste = erste || x;
      }
      gelesen.push(x);
    }
    return { gelesen, erste };
  }

  /** La caméra : un contexte persistant le temps du geste (kamera.mjs). */
  async kameraOeffnen(g, konto) {
    if (!this.kameraStarten) throw Object.assign(new Error("caméra demandée, mais aucun lanceur de caméra n'est branché"), { ursache: "rezept" });
    await this.pool.schliessen(konto);              // jamais deux contextes sur un compte
    const pfad = statePfad(this.dir, konto);
    const state = JSON.parse(readFileSync(pfad, "utf8"));
    const b = stateBefund(state, originVon(this.basis));
    if (!b.ok) throw Object.assign(new Error(`état de ${konto} sans session : ${b.grund}`), { ursache: "sitzung" });
    const prep = kameraVorbereiten({ wurzel: this.kameraWurzel, konto, folien: kameraFolien(g) });
    const context = await this.kameraStarten(prep);
    await context.setStorageState(state);
    await this.einrichten(context, konto);
    await context.addInitScript(barcodeQuelle());
    await context.grantPermissions(["camera"], { origin: originVon(this.basis) }).catch(() => {});
    const page = context.pages()[0] || await context.newPage();
    this.sonder = { konto, context, page, kamera: true };
    return this.sonder;
  }

  async kameraSchliessen() {
    if (!this.sonder) return;
    const { konto, context } = this.sonder;
    const s = (context.__lauf4 || {}).schreibungen || [];
    this.sonderSchreibungen = (this.sonderSchreibungen || []).concat(s.map((x) => ({ konto, ...x })));
    try { stateSchreiben(statePfad(this.dir, konto), await context.storageState(), originVon(this.basis)); } catch { /* l'état garde sa version d'avant */ }
    await context.close().catch(() => {});
    this.sonder = null;
  }

  /**
   * Joue UN geste. Rend ce que beweisZeile attend.
   *
   * 06.11.2026 — LA SESSION MORTE SE RECONNECTE, UNE FOIS (journal du 26.11 sur
   * index-_QzisGY6 : six gestes de l'Einsatzleiter BLOCKED « le formulaire de
   * connexion est à l'écran », le jeton de p-rolle-einsatzleiter ayant expiré en
   * cours de journée). Quand l'ACTEUR tombe sur le formulaire de connexion (ou
   * sur un état sans session) AVANT le moindre pas — rien n'a été cliqué, rien
   * écrit —, son contexte est refermé, la porte de connexion de la maison
   * (`neuAnmelden`, kontoAnmelden d'anmelden.mjs) réécrit son état, et le geste
   * est rejoué depuis cet état neuf. Une seule fois : une reconnexion qui
   * échoue laisse le geste BLOCKED « sitzung » avec le motif de la porte. Jamais
   * à blanc (la connexion écrit un état, et un jeu à blanc n'écrit rien), jamais
   * pour une session morte en cours de geste (le rejeu doublerait l'écriture).
   */
  async geste(g, opts = {}) {
    const r = await this.gesteEinmal(g, opts);
    const tot = r.sitzungTot;
    delete r.sitzungTot;
    if (!tot || this.trocken || typeof this.neuAnmelden !== "function" || r.statut !== "BLOCKED" || r.ursache !== "sitzung"
      || r.gespielt || (Array.isArray(r.schreibungen) && r.schreibungen.length)) return r;
    await this.pool.schliessen(tot).catch(() => {});
    let a;
    try { a = await this.neuAnmelden(tot); } catch (err) { a = { konto: tot, lebt: false, grund: String((err && err.message) || err).slice(0, 200) }; }
    const neuAngemeldet = { konto: tot, lebt: !!(a && a.lebt), grund: (a && a.grund) || "" };
    this.log(`  ${tot} : session morte, reconnexion ${neuAngemeldet.lebt ? "réussie, geste rejoué" : `échouée (${neuAngemeldet.grund})`}`);
    if (!neuAngemeldet.lebt) return { ...r, neuAngemeldet, grund: `${r.grund} ; reconnexion de ${tot} échouée : ${neuAngemeldet.grund}` };
    const r2 = await this.gesteEinmal(g, opts);
    delete r2.sitzungTot;
    // LA PREUVE LE DIT : une assertion lisible dans le BEWEIS (beweis.mjs ne
    // garde que ses clefs), en tête de celles du geste rejoué.
    const phrase = `session morte de ${tot} avant le premier pas (${r.grund}) : reconnecté par la porte de la maison, geste rejoué depuis l'état neuf`;
    return { ...r2, neuAngemeldet, assertions: [{ ok: true, phrase }, ...(r2.assertions || [])] };
  }

  async gesteEinmal(g, { statusParId = new Map(), heuteIds = null } = {}) {
    const t0 = Date.now();
    this.verlaufVorher = null;          // la mesure « avant » et la fenêtre sont celles de CE geste
    this.gesteFenster = null;
    this.aktuell = g.id;
    this.imGange = g;                   // la garde réseau note ses refus sous ce geste
    this.uhr = g.uhr;
    // CE QUI A AGI SUR LE VERDICT DOIT ÊTRE LISIBLE DANS LE VERDICT : d'où
    // viennent les pas joués, et par quel chemin la porte a été atteinte
    // (`aufrufVon`, beweis.mjs). Posé au fil du geste et non reconstruit
    // après, pour qu'un geste arrêté en route dise quand même où il en était.
    const wie = { quelle: null, gespielt: false, anker: null, angebot: null };
    const fertig = (r) => ({ dauer_s: Math.round((Date.now() - t0) / 100) / 10, modus: this.trocken ? "trocken" : "spiel", maschine: this.maschine, ...wie, ...r });
    if (g.ecran && g.ecran.spielbar === false) return fertig({ statut: "SKIP", grund: `non jouable à l'écran : ${g.ecran.motif}` });
    const konto = kontoPruefen(g.akteur.konto);
    if (!this.kontenErlaubt(konto)) return fertig({ statut: "SKIP", grund: "compte joué par l'autre machine (--konten)" });
    if (!this.trocken) {
      const offen = vorgaengerOffen(g, statusParId, heuteIds);
      if (offen) return fertig({ statut: "BLOCKED", ursache: "nach", klasse: klasseVon("nach"), grund: `le geste dont il dépend n'est pas vert : ${offen} (${statusParId.get(offen) || "non joué"})` });
    }
    // À blanc, un geste qui ne nomme que ses ancres se traverse : on vérifie
    // qu'elles sont là, sans toucher à rien (trockenSchritte). Le jeu réel,
    // lui, exige une recette : un clic ne se devine pas.
    const gefunden = schritteFuer(g, this.katalog, rezeptFuerGeste);
    // LE JOUEUR SUIT LE JUGE (pruefen.mjs:153, depuis a964b4128) : un essai
    // interdit n'a pas à porter les valeurs du gabarit. `verbotSpielen` réduit
    // alors les sélecteurs à trou à leur famille pour juger si l'action est
    // offerte. Journal du 26.11 : huit gestes k10 #deckung BLOCKED « rezept »
    // que le juge disait jouables.
    const refusErwartet = !!(g.erwartet && g.erwartet.ergebnis === "refus");
    if (gefunden && gefunden.fehlt.length && !refusErwartet) {
      return fertig({ statut: "BLOCKED", ursache: "rezept", klasse: "I", grund: `${gefunden.quelle} exige des valeurs que le geste ne porte pas : ${gefunden.fehlt.join(", ")}` });
    }
    const abgeleitet = this.trocken && !gefunden ? trockenSchritte(g) : null;
    wie.quelle = gefunden ? gefunden.quelle : (abgeleitet ? "ancres seules, à blanc" : null);
    // Un chemin cité qui ne se lit pas dans `eingabe` est un REFUS NOMMÉ, pas
    // une exception au milieu du geste : `schritteAufloesen` lève, et c'est
    // ici qu'on le transforme en cause `rezept` (classe I).
    let schritte;
    // `familie` : les pas d'un essai interdit réduits à leur famille — ils ne
    // se jouent pas (verbotSpielen), donc on ne leur demande pas d'être jouables.
    let familie = false;
    try { schritte = gefunden ? schritteAufloesen(gefunden.schritte, g.eingabe) : abgeleitet; }
    catch (err) {
      if (!refusErwartet) return fertig({ statut: "BLOCKED", ursache: "rezept", klasse: "I", grund: `pas non résolus : ${err.message}` });
      schritte = familienAufloesen(gefunden.schritte, g.eingabe).schritte;
      familie = true;
    }
    const sf = schritte && !familie ? pruefeSchritte(schritte, g.eingabe) : [];
    if (sf.length) return fertig({ statut: "BLOCKED", ursache: "rezept", klasse: "I", grund: `pas illisibles : ${sf.join(" ; ")}` });
    if (this.bancAnker) {
      const anker = [...trockenAnker(schritte || []).geprueft, ...(g.rezept && g.rezept.anker) || []];
      const c = ankerGegenBanc(g, g.rezept && g.rezept.schirm, anker, this.bancAnker);
      if (c.geprueft && c.fehlend.length) return fertig({ statut: "BLOCKED", ursache: "rezept", klasse: "I", grund: `ancres absentes du balisage du banc : ${c.fehlend.join(", ")}` });
    }

    // LA MESURE « AVANT » DU VERLAUF, avant le compte de l'acteur et avant le
    // premier pas : sans elle, aucune ligne lue dans l'archive ne sera acceptée.
    if (!this.trocken && g.tor !== null && !refusErwartet && schritte
      && (g.lesen || []).some((l) => l && l.anker === "verlauf-zeile" && l.ohne === undefined && typeof l.wert === "string")) {
      this.verlaufVorher = { geste: g.id, proLeser: await this.verlaufVorherMessen(g) };
    }
    let e;
    try { e = kameraFolien(g) && !this.trocken ? await this.kameraOeffnen(g, konto) : await this.eintrag(konto); }
    catch (err) { return fertig({ statut: "BLOCKED", ursache: err.ursache || "sitzung", klasse: klasseVon(err.ursache || "sitzung"), grund: err.message, ...((err.ursache || "sitzung") === "sitzung" ? { sitzungTot: konto } : {}) }); }
    this.schreibungenEinsammeln();      // ce qui précède ce geste ne lui appartient pas
    this.notizenEinsammeln();           // et les avis perdus d'avant non plus

    const assertions = [];
    let lu = null, verbot = null, aktionsFehler = null, aktionsGelesen = [];
    try {
      if (g.erwartet && g.erwartet.ergebnis === "refus") {
        const v = await this.verbotSpielen(e, g);
        verbot = v.verbot || null;
        if (v.anker) wie.anker = v.anker;
        // ET L'ANCRE JUGÉE, à côté de l'ancre d'écriture : depuis le 15.10 ce
        // ne sont plus la même, et une ligne de preuve qui ne dirait pas
        // LAQUELLE a décidé de « absent » ne serait pas relisable.
        if (v.angebot) wie.angebot = v.angebot;
        if (v.verdikt) {
          assertions.push({ ok: v.ok, phrase: `essai interdit : ${v.verdikt.grund}` });
          if (!v.ok) aktionsFehler = { ursache: v.verdikt.klasse === "I" ? "rezept" : "wert", klasse: v.verdikt.klasse, grund: v.verdikt.grund, statut: v.verdikt.status };
        } else aktionsFehler = { ursache: v.ursache, grund: v.grund, ...(v.ursache === "sitzung" ? { sitzungTot: konto } : {}) };
      } else if (g.tor !== null) {
        if (!schritte) {
          // REFUS NOMMÉ, PAS D'IMPROVISATION : le même texte que le juge rend
          // sans navigateur, pour que le lot qui écrit le geste sache quoi
          // écrire sans lire le BEWEIS à la loupe (rezepte.mjs).
          aktionsFehler = rezeptFehlt(g, this.katalog);
        } else {
          // LE DÉBUT DU GESTE, sur les deux horloges dont une ligne du Verlauf
          // peut être datée : la réelle, et celle de la page, que zumSchirm
          // pose à `uhr` juste après (uhr.mjs).
          if (!this.trocken) {
            let seiteVon = NaN;
            try { seiteVon = Date.parse(berlinIso(g.uhr)); } catch { seiteVon = NaN; }   // une horloge illisible : seule la fenêtre réelle reste
            this.gesteFenster = { geste: g.id, realVon: Date.now(), seiteVon };
          }
          const z = await this.zumSchirm(e, (gefunden && gefunden.schirm) || (g.rezept && g.rezept.schirm), g);
          if (!z.ok) aktionsFehler = { ursache: z.ursache, grund: z.grund, ...(z.ursache === "sitzung" ? { sitzungTot: konto } : {}) };
          else {
            await toastsHolen(e.page);
            const spiel = (g.kontrollen || []).includes("DOUBLE CLICK") && !this.trocken ? mitDoppelklick(schritte) : schritte;
            wie.gespielt = true;                 // des pas ont été joués dans l'app
            const r = await this.schritteSpielen(e, g, spiel);
            lu = { schritte: r.log, rezept: abgeleitet ? "ancres seules : les pas restent à écrire" : (gefunden && gefunden.quelle) };
            aktionsGelesen = r.gelesen;
            assertions.push({ ok: r.ok, phrase: r.ok ? `pas joués (${r.log.length})` : r.grund });
            if (!r.ok) aktionsFehler = { ursache: r.ursache, grund: r.grund };
            else if (!this.trocken) {
              const refus = await e.page.evaluate(refusInDerSeite).catch(() => null);
              if (refus) aktionsFehler = { ursache: "wert", grund: `refus inattendu à l'écran : « ${refus} »` };
              else if ((g.kontrollen || []).includes("IDEMPOTENCE")) {
                const nochmal = await this.schritteSpielen(e, g, schritte);
                assertions.push({ ok: nochmal.ok, phrase: `IDEMPOTENCE, geste rejoué : ${nochmal.ok ? "joué, relecture à suivre" : nochmal.grund}` });
              }
            }
          }
        }
      } else {
        const z = await this.zumSchirm(e, g.rezept && g.rezept.schirm, g);
        if (!z.ok) aktionsFehler = { ursache: z.ursache, grund: z.grund, ...(z.ursache === "sitzung" ? { sitzungTot: konto } : {}) };
      }
    } catch (err) {
      const u = await this.ursache(e.page).catch(() => ({ ursache: "sitzung", grund: "page illisible" }));
      aktionsFehler = { ursache: u.ursache === "wert" ? "rezept" : u.ursache, grund: `${String(err.message || err).slice(0, 200)} — cause relue : ${u.grund}` };
    } finally {
      if (this.sonder) await this.kameraSchliessen();
    }

    let gelesen = aktionsGelesen.map((x) => ({ ...x, profil: g.akteur.profil, konto }));
    if (!aktionsFehler) {
      const l = await this.lesenSpielen(g);
      gelesen = gelesen.concat(l.gelesen);
      for (const x of l.gelesen) if (x.ok !== null) assertions.push({ ok: !!x.ok, phrase: `${x.profil} lit ${x.anker} sur ${typeof x.schirm === "string" ? x.schirm : JSON.stringify(x.schirm)}${x.ok ? "" : ` : ${x.grund}`}` });
      if (l.erste) aktionsFehler = { ursache: l.erste.ursache, grund: `${l.erste.profil || "?"} : ${l.erste.grund}` };
    }
    const schreibungen = this.schreibungenEinsammeln();
    for (const k of new Set([konto, ...gelesen.map((x) => x.konto).filter(Boolean)])) await this.pool.sichern(k).catch(() => {});

    // LA PORTE D : avant de rendre un PASS, le joueur exige la trace mesurée
    // du geste. Un geste sans faute d'action mais sans trace n'est pas vert.
    const bezeugt = gesteBezeugt(g, { schritte, schreibungen, trocken: this.trocken });
    if (!aktionsFehler && !this.trocken && !bezeugt.ok)
      aktionsFehler = { ursache: "rezept", klasse: "I", grund: bezeugt.grund };
    // ET LE MONDE : un contrôle NOTIFICATION ne se prouve pas dans un monde qui
    // perd ses avis pendant qu'on joue. Le compte est porté par TOUTES les
    // lignes, la faute seulement par celles qui prouvent quelque chose sur les
    // avis (`geisterAvis`).
    const avis = geisterAvis(g, this.notizenEinsammeln());
    if (!aktionsFehler && !this.trocken && avis.fehler) aktionsFehler = avis.fehler;
    let statut;
    if (this.trocken) statut = aktionsFehler ? (aktionsFehler.ursache === "objekt" ? "ANKER_FEHLT" : "BLOCKED") : "ANKER_OK";
    else statut = aktionsFehler ? (aktionsFehler.statut || statutVonUrsache(aktionsFehler.ursache)) : "PASS";
    const trace = await this.traceSchliessen(g, statut);
    return fertig({
      statut, grund: aktionsFehler ? aktionsFehler.grund : "", ursache: aktionsFehler ? aktionsFehler.ursache : null,
      klasse: aktionsFehler ? (aktionsFehler.klasse || klasseVon(aktionsFehler.ursache)) : null,
      ...(aktionsFehler && aktionsFehler.sitzungTot && aktionsFehler.ursache === "sitzung" ? { sitzungTot: aktionsFehler.sitzungTot } : {}),
      lu, assertions, gelesen, verbot, schreibungen, trace, spieler: konto,
      bezeugt: { art: bezeugt.art, grund: bezeugt.grund },
      avis_ohne_empfaenger: avis.anzahl, webcrypto: e && "webcrypto" in e ? e.webcrypto : null,
      ...this.blindErklaeren(g),
    });
  }

  /**
   * CE QUE LE GESTE FAIT D'UNE COMMANDE SANS QUESTION, ÉCRIT AU BEWEIS. L'app
   * déclare par `braucht` nul qu'un clic écrit tout de suite, sans champ ni
   * « Bestätigen » (befehle.mjs), et rien à l'écran ne distingue ces
   * commandes de leurs sœurs. Deux cas, et le second est le vrai sujet : un
   * essai interdit qui vise une telle commande écrit POUR DE BON si l'app le
   * laisse passer, et il n'y a pas de dialogue à annuler. Le BEWEIS le dit,
   * pour que la ligne se relise sans rouvrir l'app.
   */
  blindErklaeren(g) {
    const bl = blindeLast(g, this.katalog, rezeptFuerGeste);
    if (!bl.gespielt.length && !bl.versucht) return {};
    const sagen = [];
    for (const b of bl.gespielt) sagen.push(`${b.anker} (« ${b.befehl.id} ») est joué : écriture au premier clic, sans confirmation`);
    if (bl.versucht) sagen.push(`${bl.versucht.anker} (« ${bl.versucht.befehl.id} ») est VISÉ par un essai interdit : si l'app laisse passer, l'écriture part au premier clic, sans confirmation à annuler`);
    return { blindeBefehle: { anker: [...bl.gespielt.map((b) => b.anker), ...(bl.versucht ? [bl.versucht.anker] : [])], erklaerung: sagen.join(" ; ") } };
  }

  /** Les écritures vues vers la base pendant le geste, tous contextes confondus (méthode et chemin seulement). */
  /** Les avis perdus notés depuis le dernier geste, puis remis à zéro. */
  notizenEinsammeln() {
    const out = [];
    for (const p of [...this.pool.offen.values()]) {
      const n = (p.context.__lauf4 || {}).notizen;
      if (n && n.length) { out.push(...n.map((x) => ({ konto: p.konto, ...x }))); n.length = 0; }
    }
    return out;
  }

  schreibungenEinsammeln() {
    const out = this.sonderSchreibungen || [];
    this.sonderSchreibungen = [];
    for (const p of [...this.pool.offen.values()]) {
      const s = (p.context.__lauf4 || {}).schreibungen;
      if (s && s.length) { out.push(...s.map((x) => ({ konto: p.konto, ...x }))); s.length = 0; }
    }
    return out;
  }

  /** Ferme le morceau de trace de chaque contexte : gardé pour un rouge, jeté pour un vert. */
  async traceSchliessen(g, statut) {
    if (!this.traceDir) return null;
    const rot = !["PASS", "SKIP", "ANKER_OK"].includes(statut);
    let datei = null;
    for (const p of [...this.pool.offen.values()]) {
      const l = p.context.__lauf4;
      if (!l || !l.chunk) continue;
      l.chunk = false;
      if (rot) {
        const name = `${g.id.replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 150)}--${p.konto}.zip`;
        mkdirSync(this.traceDir, { recursive: true });
        await p.context.tracing.stopChunk({ path: join(this.traceDir, name) }).catch(() => {});
        datei = datei ? `${datei} ; ${name}` : name;
      } else await p.context.tracing.stopChunk().catch(() => {});
    }
    return datei;
  }

  /** Le geste de présence, dans chaque page ouverte, entre deux gestes. */
  async praesenz() {
    for (const p of this.pool.seiten()) await p.evaluate(PRAESENZ_QUELLE).catch(() => {});
  }
}

/** Le jour entier : ordre, filtre, jeu, BEWEIS. Rend { zaehler, datei, exit }. */
export async function tagSpielen({ tag, spieler, drehbuch = DREHBUCH_DIR, filter = () => true, fortsetzen = false, beweisDir = undefined, log = console.log, schreiben = beweisSchreiben, netzSchreiben = abgewiesenSchreiben }) {
  const { plan, fehler } = tagesplan(tag, drehbuch);
  if (fehler.length) {
    for (const f of fehler.slice(0, 30)) log(`  ${f}`);
    return { zaehler: {}, datei: null, exit: 2, grund: `le Drehbuch a ${fehler.length} faute(s) : le jour ne se joue pas (le banc l'aurait refusé aussi)` };
  }
  const datei = beweisDatei(tag, { trocken: spieler.trocken, ...(beweisDir ? { dir: beweisDir } : {}) });
  const statusParId = fortsetzen ? statusLesen(datei) : new Map();
  const heuteIds = new Set(plan.map((g) => g.id));
  const zaehler = {};
  const herkunft = herkunftBlock({ paket: spieler.paket || null, maschine: spieler.maschine || null });
  const takt = setInterval(() => { spieler.praesenz().catch(() => {}); }, PRAESENZ_TAKT_MS);
  try {
    for (const g of plan.filter(filter)) {
      if (fortsetzen && statusParId.get(g.id) === (spieler.trocken ? "ANKER_OK" : "PASS")) { zaehler.schon = (zaehler.schon || 0) + 1; continue; }
      const r = await spieler.geste(g, { statusParId, heuteIds });
      // D'OÙ VIENT CETTE PREUVE : calculé UNE fois pour le jour (la tête, la
      // propreté de l'arbre, l'empreinte de l'exécuteur, le paquet servi), et
      // posé sur chaque ligne, parce qu'une ligne se lit seule.
      const zeile = beweisZeile(g, { ...r, herkunft: { ...herkunft, zeit: new Date().toISOString() } });
      schreiben(datei, zeile, { trocken: spieler.trocken });
      statusParId.set(g.id, r.statut);
      zaehler[r.statut] = (zaehler[r.statut] || 0) + 1;
      log(`${r.statut.padEnd(11)} ${g.uhr.slice(11)} ${g.akteur.profil.padEnd(16)} ${g.id}${r.statut === "PASS" || r.statut === "ANKER_OK" ? "" : ` — ${r.ursache || ""} : ${String(r.grund).slice(0, 160)}`}`);
    }
  } finally {
    clearInterval(takt);
    await spieler.pool.alleSchliessen();
  }
  const gruen = new Set(["PASS", "SKIP", "ANKER_OK", "schon"]);
  let exit = Object.keys(zaehler).every((k) => gruen.has(k)) ? 0 : 1;
  // LA PREUVE DU JEU À BLANC : la liste des requêtes abandonnées, écrite à
  // côté du BEWEIS. Une seule requête SORTIE malgré la garde fait rougir le
  // jour, même si tous les gestes sont verts : ce qui est sorti est sorti.
  let netz = null;
  if (spieler.trocken) {
    const bericht = netzBericht({
      tag, basis: spieler.basis, lesenOffen: spieler.lesenOffen, maschine: spieler.maschine,
      zeilen: spieler.netzZeilen, gesten: Object.values(zaehler).reduce((a, b) => a + b, 0),
    });
    netz = abgewiesenDatei(tag, beweisDir ? { dir: beweisDir } : {});
    try { netzSchreiben(netz, bericht); } catch (e) { log(`  preuve réseau non écrite : ${e.message}`); netz = null; }
    const a = bericht.anzahl;
    log(`  garde réseau : ${a.abgewiesen} requête(s) abandonnée(s) vers ${a.ziele} cible(s)${netz ? ` → ${netz}` : ""}`);
    if (a.durchgelassen) {
      log(`  ${spieler.lesenOffen ? "LECTURES LAISSÉES PASSER" : "FUITE"} : ${a.durchgelassen} requête(s) sortie(s) de la machine`);
      if (!spieler.lesenOffen) exit = 1;
    }
  }
  return { zaehler, datei, exit, netz };
}

/**
 * Les ids qu'une liste donne pour un jour (`--liste`). Deux formes : un
 * tableau d'ids, ou l'objet de couverture-minimale.mjs, dont `jours` porte
 * les ids de chaque jour. Rend un Set (vide si le jour n'y est pas).
 */
export function listeIds(inhalt, tag) {
  if (Array.isArray(inhalt)) return new Set(inhalt.map(String).filter((id) => id.startsWith(`${tag}|`)));
  if (inhalt && typeof inhalt === "object" && inhalt.jours && typeof inhalt.jours === "object") {
    const l = inhalt.jours[tag];
    if (l !== undefined && !Array.isArray(l)) throw new Error(`jours["${tag}"] n'est pas une liste d'ids`);
    return new Set((l || []).map(String));
  }
  throw new Error("une liste est un tableau d'ids, ou un objet { jours: { <jour>: [ids] } }");
}

/** Le filtre de la ligne de commande : --nur, --liste, --profil, --ab, --bis. */
export function gestenFilter({ nur = null, liste = null, profil = null, ab = null, bis = null } = {}) {
  return (g) => (!nur || g.id.includes(nur))
    && (!liste || liste.has(g.id))
    && (!profil || (g.akteur && g.akteur.profil === profil))
    && (!ab || g.uhr.slice(11) >= ab)
    && (!bis || g.uhr.slice(11) <= bis);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const flag = (n) => args.includes(n);
  const raus = (code, m) => { console.error(`SPIELEN : ${m}`); process.exit(code); };
  const tag = arg("--tag");
  if (!tag || !/^\d{4}-\d{2}-\d{2}$/.test(tag)) raus(2, "--tag AAAA-MM-JJ est obligatoire");
  // --liste <fichier> : ne jouer que les ids de ce jour (couverture-minimale.mjs).
  // Un id de la liste absent du plan du jour est une faute, pas un oubli muet.
  let gesteListe = null;
  if (arg("--liste")) {
    try { gesteListe = listeIds(JSON.parse(readFileSync(arg("--liste"), "utf8")), tag); } catch (err) { raus(2, `--liste : ${err.message}`); }
    if (!gesteListe.size) raus(2, `--liste : aucun geste du ${tag} dans ${arg("--liste")}`);
    const { plan: lp } = tagesplan(tag, arg("--drehbuch", DREHBUCH_DIR));
    const imPlan = new Set(lp.map((g) => g.id));
    const fremd = [...gesteListe].filter((id) => !imPlan.has(id));
    if (fremd.length) raus(2, `--liste : ${fremd.length} id(s) absent(s) du Drehbuch du ${tag}, ex. ${fremd[0]}`);
    console.log(`  liste : ${gesteListe.size} geste(s) du ${tag} (${arg("--liste")})`);
  }
  if (process.env.TZ !== "Europe/Berlin") console.log("  avertissement : TZ n'est pas Europe/Berlin (export TZ=Europe/Berlin) ; le joueur calcule les semaines en heure locale");
  let basis, dir;
  try {
    basis = basisPruefen(arg("--basis", `http://${STANDARD_HOST}:${STANDARD_PORT}`));
    dir = stateDir({ stateDir: arg("--state-dir") });
  } catch (err) { raus(2, err.message); }
  const trocken = flag("--trocken");
  const lesenOffen = flag("--lesen-durchlassen");
  if (lesenOffen && !trocken) raus(2, "--lesen-durchlassen ne veut rien dire sans --trocken : au jeu réel, rien n'est routé");
  const wurzel = join(process.env.USERPROFILE || homedir(), "JosanV10");
  const traceDir = flag("--ohne-trace") ? null : resolve(arg("--trace-dir", join(wurzel, "lauf4-traces", tag)));
  const bancAnker = arg("--banc-anker") ? JSON.parse(readFileSync(arg("--banc-anker"), "utf8")) : null;
  const kat = katalogLesen(arg("--rezepte", undefined));
  for (const f of kat.fehler) console.error(`  gabarit refusé : ${f}`);
  if (kat.rezepte.size) console.log(`  catalogue : ${kat.rezepte.size} famille(s) — ${[...kat.rezepte.keys()].join(", ")}`);
  const { erlaubt, liste } = kontenFilter(arg("--konten"));
  const { chromium, request } = await import("@playwright/test");
  const kanal = arg("--kanal", "chrome");
  // Le Chromium DÉJÀ installé, quand aucun chemin n'est donné : le réseau du
  // cloud peut refuser cdn.playwright.dev, et rien ne doit se télécharger
  // (chromium-resoudre.mjs lit PLAYWRIGHT_BROWSERS_PATH, /opt/pw-browsers).
  const chromePfad = arg("--chrome-pfad") || (kanal === "chromium" ? resoudreCheminChromium() : null);
  const startOpts = { headless: !flag("--sichtbar"), ...(kanal === "chrome" ? { channel: "chrome" } : {}), ...(chromePfad ? { executablePath: chromePfad } : {}) };
  if (chromePfad) console.log(`  navigateur : ${chromePfad}`);
  // CE QUI EST SERVI EST-IL BIEN LA COPIE FIGÉE ? On le vérifie AVANT
  // d'ouvrir un navigateur : un Vite oublié sur le port, une copie d'avant ou
  // un serveur lancé depuis un autre arbre répondraient tout aussi bien, et on
  // mesurerait l'app de quelqu'un d'autre. Discipline payée par la fenêtre
  // Plugin le 13.10 sur son propre terrain (volet d'aperçu lancé par nom :
  // 1 477 670 octets servis contre 1 628 911 attendus).
  const kopieDir = arg("--kopie", standardKopieWurzel());
  const manifestPfad = join(kopieDir, MANIFEST);
  if (!existsSync(manifestPfad)) {
    raus(2, `aucun manifeste de copie figée en ${manifestPfad} : figer la copie d'abord (README, étape 1), ou nommer son dossier par --kopie`);
  }
  let marke;
  try { marke = await serviertePruefen({ basis, manifest: JSON.parse(readFileSync(manifestPfad, "utf8")) }); }
  catch (err) { raus(2, `le marqueur de la copie figée ne se vérifie pas : ${err.message}`); }
  if (!marke.ok) raus(2, marke.grund);
  // LE HASH DE L'ARBRE JOUÉ, À CÔTÉ DU MARQUEUR. Demandé par la coordination
  // le 13.10 : une séance qui ne nomme pas l'arbre servi ne se vérifie pas, et
  // l'écart avec le socle grandit train après train.
  const manifestInhalt = JSON.parse(readFileSync(manifestPfad, "utf8"));
  const baum = manifestInhalt.baum;
  console.log(`  ${marke.grund}`);
  console.log(`  arbre joué : ${baum ? `${baum.commit}${baum.schmutzig ? " (arbre sale au gel)" : ""}` : "inconnu (la copie a été figée avant que le manifeste porte le commit)"}`
    + ` ; figée le ${manifestInhalt.gefroren || "?"}`);
  const browser = await chromium.launch(startOpts);
  const spieler = new Spieler({
    browser, basis, dir, kontenErlaubt: erlaubt, trocken, maschine: arg("--maschine", hostname()), traceDir,
    bancAnker, basisLoeschen: flag("--basis-loeschen"), timeoutMs: Number(arg("--timeout-ms", 15000)), ersteMs: Number(arg("--erste-ms", 180000)), katalog: kat.rezepte, lesenOffen,
    apiNeu: () => request.newContext(),
    kameraWurzel: join(wurzel, "lauf4-kamera"),
    // LA SESSION MORTE SE RECONNECTE (06.11.2026) : la porte de connexion de la
    // maison, seulement au jeu réel et seulement si le coffre du mot de passe
    // de campagne est là ; sinon le geste reste BLOCKED « sitzung », comme avant.
    neuAnmelden: !trocken && kampagneCoffreVorhanden().da ? (konto) => kontoAnmelden(browser, { konto, basis, dir }) : null,
    kameraStarten: ({ profilDir, args: kArgs }) => chromium.launchPersistentContext(profilDir, {
      ...startOpts, args: kArgs, locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 },
    }),
  });
  // L'IDENTITÉ DU PAQUET SERVI, POSÉE SUR LE JOUEUR, pour que chaque ligne de
  // preuve dise QUELLE app elle a lue. Sur un dist, l'identité est le NOM du
  // morceau d'entrée et le sha256 de son contenu TEL QU'IL EST SERVI : les
  // littéraux ne prouvent que la lignée (doctrine P5, sections A à G).
  spieler.paket = {
    eintritt: marke.eintritt || null,          // le NOM du morceau d'entrée, qui EST l'identité du paquet
    sha256Servi: marke.erhalten || null,       // son sha256 tel qu'il a été SERVI
    sha256Manifeste: marke.erwartet || null,   // et celui que le manifeste annonce
    basis, baum: baum || null, grund: marke.grund || null,
  };
  const modus = trocken
    ? (lesenOffen
      ? "À BLANC, NON SCELLÉ (--lesen-durchlassen : les lectures de la base repassent ; aucune écriture)"
      : "À BLANC, SCELLÉ (seule la copie figée répond ; toute autre requête est abandonnée et notée)")
    : "JEU";
  console.log(`LAUF 4 · écran · ${tag} · ${modus} · ${basis} · états ${dir}${liste ? ` · comptes ${liste.length}` : ""}${traceDir ? ` · traces ${traceDir}` : ""}`);
  let r;
  try {
    r = await tagSpielen({ tag, spieler, drehbuch: arg("--drehbuch", DREHBUCH_DIR), fortsetzen: flag("--fortsetzen"), filter: gestenFilter({ nur: arg("--nur"), liste: gesteListe, profil: arg("--profil"), ab: arg("--ab"), bis: arg("--bis") }) });
  } finally { await browser.close().catch(() => {}); }
  if (r.exit === 2) raus(2, r.grund);
  console.log(`Fin du ${tag} : ${Object.entries(r.zaehler).map(([k, v]) => `${k} ${v}`).join(", ") || "aucun geste"} → ${r.datei}${r.netz ? `, preuve réseau ${r.netz}` : ""}`);
  process.exit(r.exit);
}
