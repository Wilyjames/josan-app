// ============================================================
//  LA LISTE DES PRÉFIXES NE DOIT PAS PRENDRE DU RETARD SUR LE CODE.
//
//  08.08 : « 🟠 74 Schlüssel außerhalb des Schemas » — le miroir local, le
//  journal d'erreurs et le jeton de session. Corrigé, puis figé par un banc
//  (praefixe.test.js) qui gèle les clés OBSERVÉES ce jour-là.
//
//  13.09, en production : « 🟠 1 Schlüssel außerhalb des Schemas —
//  josan:anzeige ». Le banc du 08.08 ne pouvait pas le voir : une photo ne
//  vieillit pas avec le code. La clé est née le 12.09 avec le réglage
//  d'affichage par appareil ; personne n'est passé par la liste. Cinq
//  semaines plus tard, c'est l'écran d'un utilisateur qui l'a dit.
//
//  Ce banc-ci ne gèle rien : il LIT le code source, relève chaque clé que
//  l'app écrit ou lit elle-même dans le `localStorage`, et exige qu'elle
//  tombe sous un préfixe admis. Le jour où un magasin nouveau apparaît sans
//  passer par `ERLAUBTE_PREFIXE`, le rouge tombe ici, avant la production.
//
//  Ce qu'il ne sait pas lire, il le DIT au lieu de le passer sous silence :
//  une clé calculée à l'exécution (`localStorage.getItem(key)`) reste
//  illisible d'ici, et la liste `DYNAMISCHE_STELLEN` la nomme une fois pour
//  toutes. Un endroit dynamique de plus, et le banc rouge aussi : c'est
//  volontaire — il faut alors le regarder à la main, pas l'ignorer.
// ============================================================
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ERLAUBTE_PREFIXE, LEGACY_PREFIXE, diagnoseDaten } from "../sammler.js";
import { diagnose } from "../../../lib/diagnose.js";
import { UI_LOKAL_KEY } from "../../../lib/ui-schrift.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

/** Tout le code de l'app — les bancs eux-mêmes ne comptent pas. */
function quellDateien(dir, aus = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".")) continue;   // 26.12 : la copie d'un autre essai (.tb-ersatz-basis-…), posée et effacée pendant la lecture ; aucun écran n'importe un fichier caché
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name !== "__tests__" && name !== "__mocks__" && name !== "node_modules")
        quellDateien(p, aus);
    } else if (/\.(js|jsx|mjs|ts|tsx)$/.test(name) && !/\.test\.[jt]sx?$/.test(name)) {
      aus.push(p);
    }
  }
  return aus;
}

/** LE GESTE DE RANGER, PAS LE NOM DU MAGASIN (08.10.2026, clause 520).
 *
 *  Cette expression cherchait « localStorage.setItem( », c'est à dire un
 *  NOM. Deux modules reçoivent leur magasin en PARAMÈTRE et écrivent
 *  « speicher.setItem(MERK_KEY, …) » ; ils étaient invisibles, et leurs
 *  clés sont ressorties sur l'écran de Proprietaire en « Schlüssel außerhalb
 *  des Schemas ». Un garde qui surveille un nom se contourne sans le
 *  vouloir, par une bonne pratique : injecter son magasin rend un module
 *  testable, et le rendait muet ici.
 *
 *  Mesure du jour avant correction : 38 rangements échappaient au banc,
 *  sous quatre noms injectés (speicher, s, lager, magazin), et QUINZE
 *  clés vivaient hors schéma pendant que l'écran n'en montrait que deux
 *  (il ne juge que les clés présentes sur CET appareil).
 *
 *  On accepte donc n'importe quel receveur. Le prix est des faux amis
 *  possibles (un objet maison qui aurait une méthode `getItem`) : ils
 *  tomberaient dans `DYNAMISCHE_STELLEN` ou dans les clés lues, et se
 *  regardent à la main. Trop voir vaut mieux que ne pas voir. */
const ZUGRIFF = /([A-Za-z_$][\w$]*)\s*\.\s*(?:setItem|getItem|removeItem)\s*\(\s*([^,)\n]+)/g;
const LITERAL = /^\s*(?:"([^"]*)"|'([^']*)'|`([^`$]*))/;
const BEZEICHNER = /^([A-Za-z_$][\w$]*)\s*(?:\(|\+|$)/;

/** La valeur d'un `const NAME = …` du même fichier, telle qu'écrite. */
function konstante(text, name) {
  const m = text.match(new RegExp(`(?:const|let|var)\\s+${name}\\s*=\\s*([^;\\n]+)`));
  return m ? m[1] : null;
}

/** ============================================================
 *  UN SEUL SAUT D'IMPORT — et pourquoi il a fallu l'écrire.
 *
 *  13.09.2026 : les trois clés de l'appareil ont été rassemblées dans
 *  `lib/geraete-schluessel.js`, pour qu'un seul fichier les nomme. Ce banc,
 *  qui ne savait lire qu'un `const` du MÊME fichier, a aussitôt rendu trois
 *  clés « illisibles » — c'est-à-dire qu'il a cessé de les contrôler, en
 *  silence, au moment précis où elles bougeaient. Les inscrire parmi les
 *  accès dynamiques aurait éteint la lampe au lieu de la réparer.
 *  ============================================================ */
function konstanteAusImport(text, name, datei) {
  const re = /import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(text))) {
    const genannt = m[1].split(",").map((s) => s.trim().split(/\s+as\s+/)[0].trim());
    if (!genannt.includes(name)) continue;
    if (!m[2].startsWith(".")) continue;           // un paquet externe, pas notre code
    const ziel = path.resolve(path.dirname(datei), m[2]);
    let quelle;
    try { quelle = readFileSync(ziel, "utf8"); } catch { continue; }
    const wert = konstante(quelle, name);
    if (wert) return wert;
  }
  return null;
}

/**
 * Rend la clé — ou le début de clé — qu'un accès écrit vraiment.
 * `null` quand elle ne se lit pas d'ici : c'est une réponse, pas un trou.
 */
function loeseAuf(ausdruck, text, datei) {
  let a = String(ausdruck).trim();
  for (let runde = 0; runde < 4; runde++) {
    const lit = a.match(LITERAL);
    if (lit) return lit[1] ?? lit[2] ?? lit[3];
    const id = a.match(BEZEICHNER);
    if (!id) return null;
    const wert = konstante(text, id[1]) || konstanteAusImport(text, id[1], datei);
    if (!wert) return null;
    const pfeil = wert.match(/=>\s*(.+)$/);   // `const f = (x) => "praefix:" + x`
    a = (pfeil ? pfeil[1] : wert).trim();
  }
  return null;
}

/** LA LIGNE DU MATCH EST-ELLE UNE LIGNE DE COMMENTAIRE ?
 *
 *  Ce banc a accusé le 08.10 une ligne qui n'existe pas,
 *  « modules/diagnose/sammler.js  » par expression régulière », parce qu'un
 *  commentaire y CITAIT un appel de rangement pour l'expliquer. Un garde
 *  qui lit les commentaires punit celui qui documente.
 *
 *  PREMIÈRE TENTATIVE, ÉCARTÉE, ET C'EST LA LEÇON : découper les
 *  commentaires du fichier entier avec deux expressions régulières. Mesuré
 *  aussitôt, ça MANGEAIT DU VRAI CODE — la ligne 136 de DiagnoseView.jsx,
 *  `localStorage.getItem(k)`, disparaissait, parce qu'un `/*` vivant dans
 *  une chaîne ou une expression régulière plus haut ouvrait un faux bloc.
 *  Un découpeur naïf est plus dangereux que le faux positif qu'il corrige.
 *
 *  On ne découpe donc rien : on regarde la LIGNE où le match tombe, et on
 *  l'écarte si elle commence par « // » ou par « * » (le corps d'un bloc).
 *  C'est moins savant et ça ne peut rien détruire. */
const istKommentarZeile = (text, index) => {
  const debut = text.lastIndexOf("\n", index) + 1;
  const zeile = text.slice(debut, index).trimStart();
  return zeile.startsWith("//") || zeile.startsWith("*");
};

/** Les clés que l'app écrit elle-même, relevées dans le code source. */
function selbstGeschriebeneSchluessel() {
  const gefunden = new Map();   // clé → où
  const dynamisch = new Set();
  for (const datei of quellDateien(SRC)) {
    const text = readFileSync(datei, "utf8");
    const wo = path.relative(SRC, datei).split(path.sep).join("/");
    let m;
    ZUGRIFF.lastIndex = 0;
    while ((m = ZUGRIFF.exec(text))) {
      // m[1] est le receveur (localStorage, speicher, s, lager…), m[2] la clé.
      if (istKommentarZeile(text, m.index)) continue;
      const schluessel = loeseAuf(m[2], text, datei);
      if (schluessel == null) dynamisch.add(`${wo}  ${m[2].trim()}`);
      else if (!gefunden.has(schluessel)) gefunden.set(schluessel, wo);
    }
  }
  return { gefunden, dynamisch: [...dynamisch].sort() };
}

// Les accès dont la clé se décide à l'exécution. Lus un par un le 13.09 :
// `k` parcourt des clés DÉJÀ présentes (vidage du cache, inventaire de
// l'écran Diagnose), `key` est le paramètre des helpers génériques de
// storage.js, qui ne servent que des clés du KV (state:, plan:, app:, …).
// Aucun d'eux n'invente un magasin nouveau.
const DYNAMISCHE_STELLEN = [
  // 08.10.2026 — QUATRE DE PLUS, et ce ne sont pas des clés neuves : ce sont
  // les endroits que le banc voyait enfin, le jour où il a cherché le GESTE
  // de ranger au lieu du NOM « localStorage ». Chacun lu à la main :
  //  · AuthGate `k` BALAIE des clés déjà présentes (`indexOf("josan_drole")`)
  //    pour les retirer ; il n'en invente aucune.
  //  · App.jsx `droleKey` vaut « josan_drole:<email> », préfixe « josan_ » de
  //    l'ancien format, et vit dans sessionStorage, que la Diagnose ne lit
  //    pas. Elle appartient au contrôle des migrations, pas à celui-ci.
  //  · gedaechtnis.js `key` est le paramètre de deux aides génériques, et
  //    ses SEULS appelants sont VERLAUF_KEY et FAVORITEN_KEY du même
  //    fichier, tous deux sous « josan:assistent: », admis.
  //  · sitzungsmagazin.js `k` balaie les clés de session déjà posées pour
  //    les retirer en fin de session ; il n'en crée pas.
  "AuthGate.jsx  k",
  "legacy/App.jsx  droleKey",
  "lib/assistent/gedaechtnis.js  key",
  // 28.10.2026 — R3.4 Perf (planFolgenAufGeraet) : « josan:planfolger:geraet:<wer> »,
  //  préfixe admis, une signature par personne sur CET appareil — lu, sain.
  "lib/dokument/planFolger.js  schluessel",
  // 28.10.2026 (R35, Zeitraum de la Checkliste) : `zeitraumMerken` /
  //  `zeitraumGemerkt` reçoivent la clé de `zeitraumMerkKey`, toujours sous
  //  « josan:checkliste:zeitraum| » (préfixe admis « josan:checkliste: ») — lu, sain.
  "lib/dokument/zeitraumKette.js  key",
  // 23.12.2026 (A1, écran de démarrage) : `lesen(ablage, k)` ne reçoit que PLAN (« v2:planung:funkloch ») et FILE (« ausstand:schreiben ») du même fichier ; lit, n'écrit rien — lu, sain.
  // 02.11.2026 (r363.8, 33d658691 — Treffpunkt als Karten-Link) : `kurzLinkPunkt`
  //  lit et pose `key = await cacheSchluessel("geolink:", u)`, toujours
  //  « geolink:<empreinte> » (le lien lui-même n'entre jamais dans le nom, n°443),
  //  valeur { lat, lon } — préfixe « geolink: » inscrit le même jour dans
  //  ERLAUBTE_PREFIXE (sammler.js) — lu, sain.
  "lib/kartenlink.js  key",
  // 25.12.2026 (netz:letzter_stand_1225) : sans réseau, à qui appartient la copie de l'appareil et y a-t-il une session ? `n` / `k` ne sont lus que s'ils
  //  portent le nom qu'auth-js donne lui-même (sb-…-auth-token) ; lecture seule, rien n'est écrit, il n'en sort que l'id du compte ou un oui — lu, sain.
  "lib/letzterStand1225.js  n",
  // 23.12.2026 (MA-TELEFON) : `k` vient de la liste nommée ORTE du même fichier (les listes d'attente), lue seulement, jamais écrite — lu, sain.
  "lib/netzTraegtWieder.js  k",
  // 11.11.2026 (hotfix neu-laden) : `zuletztNeuGeladen` lit `lager.getItem(k)`
  //  où `k` parcourt SEULEMENT NEULADEN_MARKEN du même fichier
  //  (« diag:neuladen », « josan-chunk-neuladung »), deux marques de session
  //  déjà posées par FaulerBildschirm.jsx et lib/neuladung.js, préfixes admis
  //  « diag: » et « josan-chunk-neuladung » (sammler.js). Il lit, n'écrit rien,
  //  n'invente aucun nom — lu, sain (et vérifié plus bas).
  "lib/neuLadenNachDeploy.js  k",
  "lib/ohneSitzungWache.js  k",
  // 28.10.2026 (EXT-31, Audit P06, Schalter `v2:outbox_idb`) : `hooks.key` vaut
  //  AUSSTAND_KEY (« ausstand:schreiben »), `ziel` sa sauvegarde
  //  « ausstand:schreiben:migriert[:<ms>] » — préfixe admis « ausstand: » — lu, sain.
  "lib/outboxIdb.js  hooks.key",
  "lib/outboxIdb.js  ziel",
  // 25.12.2026 (K7) : les copies du miroir (« spiegel: », « spiegelstand: », et le billet « spiegelstand:idb: » qui nomme la copie en IndexedDB) — lu, sain.
  "lib/platzAufGeraet1225.js  STAND + k",
  "lib/platzAufGeraet1225.js  STAND + k.slice(P.length",
  "lib/platzAufGeraet1225.js  STAND + kurz",
  "lib/platzAufGeraet1225.js  k",
  // 26.12.2026 (A5) : « josan:platz:<carte>:<breit|schmal> », une hauteur en pixels ; préfixe admis « josan:platz: » — lu, sain.
  "lib/platzHalten1226.js  key(name",
  // 25.12.2026 : la session telle que l'appareil la garde, avec le nom et le magasin que le client auth donne lui-même ; lecture seule — lu, sain.
  // 26.12.2026 (A5) : la hauteur d'une carte en pixels, « josan:platz:<nom écrit en clair>:breit|schmal », pour garder sa place à la visite suivante ; un nombre — lu, sain.
  "lib/platzHalten1226.js  key(name",
  "lib/sitzungGeraet1225.js  auth.storageKey",
  "lib/sitzungsmagazin.js  k",
  // 25.12.2026 (COORD) : la permission du micro, sous la clé que l'appelant nomme — lu, sain.
  "lib/stimme/erlaubnis1225.js  key",
  // 08.10.2026, arrivé avec le socle du jour : `lib/storage.js` balaie les
  // tranches « spiegel:<préfixe> » qu'une version d'avant un correctif
  // aurait pu recopier. Il parcourt des clés DÉJÀ posées pour les retirer,
  // sur une copie de la liste, et n'en invente aucune.
  // Chaîne 14, clause 480, la même entrée couvre un second endroit : `sGetPraefix`
  // (storage.js) LIT `localStorage.getItem(k)` pour des clefs qu'il vient
  // d'énumérer dans localStorage même, filtrées par le préfixe demandé. Il
  // n'écrit rien et ne fabrique aucun nom : aucune clef neuve ne peut en
  // sortir.
  "lib/storage.js  k",
  "lib/storage.js  key",
  // 16.10.2026 (BUGS-947) : le magasin hors ligne du LN (platteLesen/
  //  platteLoeschen) lit et retire par la clef de son appelant — lu, sain.
  "lib/unterwegs-mappe.js  key",
  "lib/warteliste.js  vor + uid",   // MA-TELEFON 23.12.2026 : `vor` est l’un des deux préfixes nommés au sammler (Schaden, Kanal), `uid` la session
  "lib/wartetHier1224.js  k",   // MA-3 24.12.2026 : trois clefs écrites en clair dans le fichier (« ausstand:schreiben », « ausstand:fremd », « v2:beleg-ausgang »), lecture seule
  "lib/zwilling/loesen/konto-liste.js  ort(wer",   // 25.12.2026 (lu) : « josan:zwilling:loesungen@konto:… » ou « josan:zwilling:geprueft@konto:… », les deux seuls noms que kontoListe reçoit
  // 01.10.2026 · L6 — regardé à la main : `platteLesen`, `platteSchreiben` et
  // `platteLoeschen` ne reçoivent que les trois clés UNTERWEGS_* de
  // lib/geraete-schluessel.js, toutes sous le préfixe admis « unterwegs: ».
  // 27.10.2026 (R34 · B5) : « Uhrzeit geändert » déjà vu, une marque par
  //  changement (Schicht + nouvelle heure) sous « josan:bestaetigung: » — lu, sain.
  //  28.10.2026 (EXT-02b · B5) : la MÊME clé, désormais lue et posée dans
  //  bestaetigung/logic.js (uhrzeitMarkeGesehen / uhrzeitMarkeQuittieren, posée
  //  au seul geste « Verstanden ») ; elle porte en plus le nom — relu, même préfixe.
  // 24.12 (Wily « Später », Zurück) : la constante de lib/smart/aufschub.js, « josan:smart:aufschuebe », admise
  "modules/assistent/voll1224/lageGesten.js  A.AUFSCHUB_KEY",
  "modules/bestaetigung/logic.js  marke.schluessel",
  // 15.11.2026 · VERLAUF (M4 9c1a) — MÊME ACCÈS, AUTRE FICHIER : 5C-R1 a sorti
  //  l écran Speicher d App.jsx vers src/modules/dateien/SpeicherView.jsx, et le
  //  vidage du cache (`clearCache`) a déménagé avec lui. Relu à la main à sa
  //  nouvelle ligne (SpeicherView.jsx:115) : `k` parcourt `Object.keys(localStorage)`,
  //  c est-à-dire des clés DÉJÀ posées, et n en retire que celles que
  //  `wirdVomCacheGeleert` (lib/geraete-schluessel.js) désigne. Il n invente aucun
  //  magasin — exactement la même lecture qu au 13.09 pour « legacy/App.jsx  k »,
  //  que cette ligne REMPLACE : une entrée pour une entrée, le compte ne bouge pas.
  "modules/dateien/SpeicherView.jsx  k",
  // 06.11.2026 (K3/wiedervorlage-t4) : `zurueckKey()` vaut « josan.datencenter.zurueckgestellt.<drole|ohne-profil> »,
  //  et `lies(k)` ne reçoit que lui ou ZURUECK_KEY — préfixe admis « josan.datencenter. » — lu, sain.
  // 15.11.2026 · VERLAUF (M4 46ss) — ARRIVÉ AVEC B5 DATENCENTER au 42 (@be0eb73f1f,
  //  m4/t42-b5-1114@1163aaf437) ; son porteur n a pas de fenêtre ouverte, M4 m a
  //  demandé de poser l entrée avec MA lecture. Lue à la main (planErledigt.js:36-40) :
  //  `planErledigtKey()` rend « josan.datencenter.plan_erledigt.<profil> » — le profil
  //  de l acteur, nettoyé ([^\\w-] → _), « ohne-profil » à défaut. La base est une
  //  CONSTANTE du fichier, jamais une entrée de l utilisateur, et le préfixe
  //  « josan.datencenter. » est déjà admis (sammler.js:136, posé pour zurueckstellung.js).
  //  Elle n invente donc aucun magasin hors des préfixes admis — lue, saine.
  "modules/datencenter/planErledigt.js  planErledigtKey(",
  "modules/datencenter/zurueckstellung.js  k",
  "modules/datencenter/zurueckstellung.js  zurueckKey(",
  "modules/diagnose/components/DiagnoseView.jsx  k",
  // 10.12.2026 (rot-b ; M3 gros-3 n°33, 13d3a44576, projekte:fix_gros3_1208) : les fonds et les marques de Team PAR COMPTE.
  //  `kontoK(x)` = kontoSchluessel(x, ich.kontoId) (lib/fixGros31208.js) vaut « <x>:<kontoId> » sous la clé, sinon <x> tel quel ;
  //  x n'est jamais que WAND_KEY « komm.team.wand », FADEN_WAND_KEY « komm.team.wand.faden » ou MARKE_KEY
  //  « komm.team.ungelesen-markiert » — tous sous les préfixes admis « komm.team.wand » / « komm.team.ungelesen-markiert ».
  //  `k` est le paramètre de wandLesen / fadenWandLesen / markeLesen / markeSchreiben, que seuls ces trois noms (ou leur kontoK) remplissent — lu, sain.
  "modules/dispoteam/komm/KommTeam.jsx  k",
  "modules/dispoteam/komm/KommTeam.jsx  kontoK(FADEN_WAND_KEY",
  "modules/dispoteam/komm/KommTeam.jsx  kontoK(WAND_KEY",
  // 16.10.2026 (BUGS-947, L07) : la marque « lu » du fil d une transaction,
  //  par personne et par transaction, dans le localStorage — lu, sain.
  "modules/kraftstoff/components/TransaktionsChat.jsx  gelesenKey(von",
  // 31.10.2026 (r363.6, FEHLER 128 · U4/MAT3) : `kontoSchluessel(basis)` vaut
  //  « <basis>:<compte|ohne-konto> », et ses SEULS appelants (lsLesen /
  //  lsSchreiben du même fichier) passent GESENDET_BASIS ou AUSSTAND_BASIS,
  //  tous deux sous « material:rueckgaben: », admis (sammler.js) — lu, sain.
  "modules/material/rueckgabeTuer.js  kontoSchluessel(basis",
  // 07.11.2026 (dispoteam-modern ec72fab80 ; union t24) : `ruheKey` est une prop de
  //  PushEinladung ; défaut EINLADUNG_RUHE_KEY (« josan.push.einladung. », admis). Depuis le
  //  retrait du montage Team (arbitrage C 20261107T054201Z), plus aucun appelant ne passe une
  //  autre clé ; « josan.push.dispoteam.spaeter » n'est plus écrite (clé résiduelle d'appareil,
  //  préfixe gardé dans ERLAUBTE_PREFIXE). Valeur : un horodatage — lu, sain.
  "modules/notifications/components/PushEinladung.jsx  ruheKey",
  // 07.11.2026 (train 24, rappels-p2) : `lesen` / `schreiben` / `loeschen(k)` d'einladungRhythmus.js
  //  reçoivent SEULEMENT les quatre constantes du même fichier (SPAETER_KEY, SPAETER_N_KEY,
  //  TAG_KEY, VERWEIGERT_KEY), toutes sous « josan.push.einladung. », admis (sammler.js) — lu, sain.
  "modules/notifications/einladungRhythmus.js  k",
  // 18.11.2026 (FA Telefon, hf/1129b2) : `telefonGemerkt` / `telefonMerken` lisent, posent et retirent
  //  `k = schluessel(email)`, qui vaut « pj:fa1:telefon:<adresse du compte en minuscules> » — le téléphone de
  //  l'Abschnitt 1 que la personne a tapé une fois, sur CET appareil. Sans adresse de compte valide `k` est
  //  null et rien n'est lu ni écrit (pas de clé d'appareil). Préfixe « pj:fa1:telefon: » admis le même jour
  //  (sammler.js). Valeur : un numéro de téléphone, contrôlé par telefonOk — lu, sain.
  // 21.12.2026 (h79, fix:planspiel_flux_sinn_1221) : BLICK_SPEICHER vaut la constante « planspiel.betrieb.letzterBlick » (même fichier), préfixe admis « planspiel. » — lu, sain.
  // 22.12.2026 (réunion h94) : `lies(k)` de ville-fristen/bestand.js ne reçoit que BLICK + le profil (« josan:ville_fristen_blick:<profil> », admis) ;
  //  valeur : identifiants, limites et empreintes (merkenAus) — lu, sain.
  "modules/planspiel1215/host/plan1222/ville-fristen/bestand.js  k",
  "modules/planspiel1215/host/planspiel.gen.js  BLICK_SPEICHER",
  // 24.12.2026 (ville calme, e92405311c) : BISHER_MARKE est une constante de planspielFassung/einstieg/bisher.js, « josan-planspiel-bisher-an », préfixe admis ; valeur « 1 », retirée en sortant — lu, sain.
  "modules/planspielFassung/direkt/gesten/anschluss.js  BISHER_MARKE",
  // 23.12.2026 (h96) : AN_MARKE et ABLAGE sont des constantes de geste/vertrag.js et regeln/vertrag.js (« josan-planspiel-geste », « …-geste-an »,
  //  « josan-planspiel-einstellen-an »), préfixes admis ; valeurs : « 1 », ou les identifiants d'un choix, pris une fois — lu, sain.
  "modules/planspielFassung/geste/vertrag.js  ABLAGE",
  // 23.12.2026 (h96f) : `leihen` ne tourne que dans le Worker du Planspiel, dont le « localStorage » est une doublure en mémoire (arbeiter/huelle.js) ; ses `k`
  //  viennent de la liste nommée SPEICHER du même fichier, prêtées par l'hôte. Rien n'est écrit sur l'appareil — lu, sain.
  "modules/planspielFassung/host/leihe.js  k",
  // 23.12.2026 (ligne 15) : MARKE est la constante « josan-planspiel-josan-an » de josanStadt/vertrag.js, préfixe admis, valeur « 1 », retirée en quittant — lu, sain.
  "modules/planspielFassung/josanStadt/anschluss.js  MARKE",
  // 25.12.2026 (JUMEAU-3, lu par Z3) : `fegen()` balaie des clés DÉJÀ posées, filtrées par ANGEFANGEN (« josan:zwilling:loesen:angefangen: ») ; rien d'autre ne peut en sortir, une marque a un jour au plus — lu, sain.
  "modules/planspielFassung/loesen/warten1225.js  k",   // JUMEAU-3, 25.12 : « josan-loesen-angefangen:<Nummer> », ohne Netz begonnen, höchstens ein Tag
  "modules/planspielFassung/projekt/ProjektEmpfang.jsx  AN_MARKE",   // 23.12 (h97b) : constante de projekt/vertrag.js, « josan-planspiel-projekt-an »
  "modules/planspielFassung/rechte/planspielRechte.js  marke",
  "modules/planspielFassung/stadtStimme/anschluss.js  MARKE",   // 25.12. : sagt der Seite der Stadt, dass die App zuhört ; nur sessionStorage
  "modules/projektierung/faTelefon.js  k",
  // 23.12.2026 (h96h) : `k` est une des deux marques nommées juste au-dessus (DATEI_MARKEN), lues seulement, dans le sessionStorage de cet onglet — lu, sain.
  "modules/pwa/rueckkehr.js  k",
  // 12.11.2026 (SMART CH3, union smart-f1) : le magasin de l'Auftragsbuch par compte. `getItem/setItem(key)`
  //  transmettent la clé de leur appelant (auftraege.js / aufschub.js : « josan:assistent:auftraege »,
  //  AUFSCHUB_KEY) ; `kontoSchluessel(key, id)` et `lk` valent « <cette clé>@konto:<id> », SEULEMENT pour
  //  les deux clés de KONTO_LISTEN — même préfixe admis — lu, sain.
  "modules/smart/auftragRepository.js  key",
  "modules/smart/auftragRepository.js  kontoSchluessel(key",
  "modules/smart/auftragRepository.js  lk",
  // 12.11.2026 (suite JOSAN G8, migration 431320) : la mémoire de Josan par compte. `getItem/setItem(key)`
  //  transmettent la clé de leur appelant (gedaechtnis.js / veille.js : « josan:assistent:verlauf »,
  //  « …:favoriten », « …:veilles ») ; `kontoSchluessel(key, id)` et `lk` valent « <cette clé>@konto:<id> »,
  //  `basisSchluessel` « <cette clé>@basis:<id> », SEULEMENT pour les trois clés de GEDAECHTNIS_LISTEN,
  //  et la marque GEDAECHTNIS_ERBE_KEY est « josan:assistent:gedaechtnis-erbe » — même préfixe admis — lu, sain.
  "modules/smart/gedaechtnisRepository.js  key",
  "modules/smart/gedaechtnisRepository.js  kontoSchluessel(key",
  "modules/smart/gedaechtnisRepository.js  lk",
  // 25.11.2026 (Tagesbericht A4/A4e, lu par A10e) : les brouillons locaux du TagEditor (entwurfAblage.js).
  //  `entwurfLesen(k)` / `entwurfSchreiben(k)` / `entwurfLoeschen(k)` ne touchent `k` que si
  //  `k.startsWith(ENTWURF_PRAEFIX)` (istSchluessel) ; `k` vient de `entwurfSchluessel(profil, datum)`,
  //  « tagesbericht:entwurf:<profil>:<datum> », et vaut null SANS profil (rien n'est lu ni écrit). Les
  //  `removeItem(k)` de entwuerfeAufraeumen / alleEntwuerfeLoeschen balaient des clés DÉJÀ posées
  //  (`a.key(i)`, filtrées par le même préfixe) ; aucun autre nom ne peut en sortir. Valeur : { am, wert },
  //  14 jours au plus. Le préfixe « tagesbericht:entwurf: » manquait à ERLAUBTE_PREFIXE (sammler.js) :
  //  l'écran Diagnose comptait un brouillon présent parmi les « Schlüssel außerhalb des Schemas ».
  //  Ajouté le 25.11.2026 (A-ersatz, AX) ; cas nommé plus bas (« les brouillons du Tagesbericht »).
  "modules/tagesbericht/entwurfAblage.js  k",
  // 29.11.2026 (M9, relevé des rouges préexistants du train38) : la Schrift du lecteur (schrift.js, 26.11).
  //  `lesen(key)` est l'aide de lecture du fichier ; ses SEULS appelants sont SCHRIFT_KEY (« tagesbericht:schrift »)
  //  et GROESSE_KEY (« tagesbericht:schriftgroesse ») du même fichier, dans schriftLesen() — lu, sain.
  //  Les deux noms eux-mêmes sont jugés par le cas « chaque clé que l'app écrit », pas ici.
  "modules/tagesbericht/schrift.js  key",
  // 23.12.2026 (Z3) : la même ABLAGE de geste/vertrag.js (« josan-planspiel-geste », admise), déposée par la feuille d'une Entscheidung et prise une fois — lu, sain.
  // 25.12.2026 (ZWILLING-SMART-4) : le petit drapeau « la ville sait montrer les trois plans », un nom écrit en clair dans schalter.js ; posé à l’ouverture de la page, retiré à la sortie — lu, sain.
  // 25.12.2026 (JUMEAU-3) : les heures confirmées d'une semaine, par profil, sur cet appareil ; ni nom, ni argent — lu, sain.
  "modules/v2/ansicht/zwilling/StundenSeit1225.jsx  k",
  "modules/zielPlan1224/stadt/empfang.js  MARKE",
  // 25.12.2026 (JUMEAU-3) : la dernière réponse « bereit » par Schicht, préfixe fixe « josan:zwilling:machbar-vorher » et compte ; un mot et une heure — lu, sain.
  "modules/zwillingFolgen/machbarVorher1225.js  o",
  "modules/zwillingNeu/entscheidung/anschluss.js  ABLAGE",
  // 13.12.2026 (Z1 fusion, Q6 l.166) : q6/weitere.js `setzen(k, v)` / `nehmen(k)` ne reçoivent que PROJEKT_KEY
  //  « zwilling:projekt_vorlage » et NETZ_KEY « zwilling:netz_reiter » (sessionStorage, lus une fois puis ôtés) — lu, sain.
  "modules/zwillingRegler/q6/weitere.js  k",
  // 23.12.2026 (4e40aa82022, fix:sitzung_haengt_1223, AUS) : lit la session là où auth-js la range, avec le nom que le client donne lui-même (sb-…-auth-token) ;
  //  lecture seule, dans son propre magasin ; rien n'est écrit, la valeur ne sort pas de l'enveloppe de fetch — lu, sain.
  "supabase.js  a.storageKey",
];

describe("Le contrôle des clés suit le code, pas une photo", () => {
  it("chaque clé que l'app écrit elle-même tombe sous un préfixe admis", () => {
    const { gefunden } = selbstGeschriebeneSchluessel();
    expect(gefunden.size, "le relevé n'a rien trouvé — le banc ne prouve alors rien")
      .toBeGreaterThan(5);
    // L ANCIEN FORMAT N EST PAS UN DEFAUT DE SCHEMA, c est une migration
    // (08.10.2026). `josan_demo` et `josan_tutorial` portent le prefixe
    // « josan_ » de LEGACY_PREFIXE : les benir dans ERLAUBTE_PREFIXE les
    // sortirait du controle ⑩ qui les suit et qui demande, lui, de les
    // migrer. Une cle a UN proprietaire, et le leur n est pas ici.
    const hors = [...gefunden.entries()]
      .filter(([k]) => !ERLAUBTE_PREFIXE.some((p) => k.startsWith(p)))
      .filter(([k]) => !LEGACY_PREFIXE.some((p) => k.startsWith(p)))
      .map(([k, wo]) => `${k}  (${wo})`);
    expect(hors, "l'app écrit ces clés et son propre contrôle les dénonce ;"
      + " ajoute-les à ERLAUBTE_PREFIXE — surtout pas l'inverse").toEqual([]);
  });

  it("aucun accès illisible de plus qu'on n'en a regardé à la main", () => {
    const { dynamisch } = selbstGeschriebeneSchluessel();
    expect(dynamisch, "une clé calculée de plus : lis-la, puis inscris-la ici")
      .toEqual(DYNAMISCHE_STELLEN);
  });

  it("le réglage d'affichage de l'appareil est admis (13.09)", () => {
    expect(ERLAUBTE_PREFIXE.some((p) => UI_LOKAL_KEY.startsWith(p)),
      `${UI_LOKAL_KEY} manque à la liste`).toBe(true);
  });

  it("et le contrôle redevient vert là où il criait", () => {
    const d = diagnoseDaten({ schluessel: ["spiegel:app:ui", "diag:errors", UI_LOKAL_KEY] });
    const b = (diagnose(d).befunde || []).find((x) => x.pruefung === "schluessel");
    expect(b.schwere, `il criait « ${b.text} : ${b.betroffen.join(", ")} »`).toBe("hinweis");
  });

  it("`josan:anzeige` n'est pas non plus de l'ancien format à migrer", () => {
    // `josan_` (souligné) est l'ancien monde ; `josan:` (deux-points) est le
    // nouveau. Les confondre enverrait migrer un réglage tout neuf.
    expect(LEGACY_PREFIXE.some((p) => UI_LOKAL_KEY.startsWith(p))).toBe(false);
    expect(diagnoseDaten({ schluessel: [UI_LOKAL_KEY] }).legacySchluessel).toEqual([]);
  });

  it("les marques du rechargement après déploiement tombent sous un préfixe admis (11.11)", async () => {
    // hotfix neu-laden : `zuletztNeuGeladen` lit ses clés par une boucle sur
    // NEULADEN_MARKEN ; c'est la liste elle-même, importée, qui dit les clés.
    const { NEULADEN_MARKEN } = await import("../../../lib/neuLadenNachDeploy.js");
    expect(NEULADEN_MARKEN.length).toBeGreaterThan(0);
    for (const k of NEULADEN_MARKEN) expect(ERLAUBTE_PREFIXE.some((p) => k.startsWith(p)), k).toBe(true);
    const b = (diagnose(diagnoseDaten({ schluessel: [...NEULADEN_MARKEN] })).befunde || []).find((x) => x.pruefung === "schluessel");
    expect(b.schwere, `il criait « ${b.text} : ${(b.betroffen || []).join(", ")} »`).toBe("hinweis");
  });

  it("les clés calculées des retours de matériel tombent elles aussi sous un préfixe admis (31.10)", () => {
    // r363.6, FEHLER 128 : `kontoSchluessel(basis)` (U4/MAT3) échappe au relevé
    // statique ; ce sont ses deux bases, lues dans le code, qui disent la clé.
    const src = readFileSync(path.join(SRC, "modules/material/rueckgabeTuer.js"), "utf8");
    const basen = [...src.matchAll(/export const (?:GESENDET|AUSSTAND)_BASIS = "([^"]+)"/g)].map((m) => m[1]);
    expect(basen.length, "les deux bases de rueckgabeTuer.js doivent rester lisibles par ce banc").toBe(2);
    const schluessel = [...basen.flatMap((b) => [`${b}:konto-1`, `${b}:ohne-konto`]), "josan:d6:plan_index_basis"];
    for (const k of schluessel) expect(ERLAUBTE_PREFIXE.some((p) => k.startsWith(p)), k).toBe(true);
    const b = (diagnose(diagnoseDaten({ schluessel })).befunde || []).find((x) => x.pruefung === "schluessel");
    expect(b.schwere, `il criait « ${b.text} : ${(b.betroffen || []).join(", ")} »`).toBe("hinweis");
  });

  it("les brouillons du Tagesbericht (« tagesbericht:entwurf: ») ne sont pas « außerhalb des Schemas » (25.11, A-ersatz)", async () => {
    // Relevé par A10e : entwurfAblage.js range ses brouillons sous ENTWURF_PRAEFIX + <profil>:<datum>
    // (une clé calculée, hors du relevé statique) ; c'est la constante elle-même, importée, qui dit la clé.
    const { ENTWURF_PRAEFIX, entwurfSchluessel } = await import("../../tagesbericht/entwurfAblage.js");
    expect(ENTWURF_PRAEFIX).toBe("tagesbericht:entwurf:");
    expect(ERLAUBTE_PREFIXE, "le préfixe des brouillons manque à la liste").toContain(ENTWURF_PRAEFIX);
    const k = entwurfSchluessel("kraftstoff", "2026-11-25");
    expect(k.startsWith(ENTWURF_PRAEFIX)).toBe(true);
    const b = (diagnose(diagnoseDaten({ schluessel: [k] })).befunde || []).find((x) => x.pruefung === "schluessel");
    expect(b.schwere, `il criait « ${b.text} : ${(b.betroffen || []).join(", ")} »`).toBe("hinweis");
    // le préfixe seul, pas tout « tagesbericht: » : une autre clé du module reste jugée
    const fremd = (diagnose(diagnoseDaten({ schluessel: ["tagesbericht:irgendwas"] })).befunde || []).find((x) => x.pruefung === "schluessel");
    expect(fremd.schwere).toBe("warnung");
  });
});
