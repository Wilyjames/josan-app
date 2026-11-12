// ============================================================
//  BLOC BE · mitarbeiter · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S13  mitarbeiter-wecker  Plan › Wecker laden (.ics) & Browser-Erinnerung
//   S14  mitarbeiter-stunden  Stunden › Verlauf & Urlaubskonto (lecture seule)
//   S14  mitarbeiter-chat-schicht  Chat › Team-Chat par Schicht (groupe et privé)
//   S14  mitarbeiter-chat-dispo  Chat › Disposition-Chat (par thème)
//   S14  mitarbeiter-schwarzes-brett  Chat › Schwarzes Brett — lire et signer « gelesen & verstanden »
//   S15  mitarbeiter-kraftstoff-anfrage  Anträge › ⛽ Kraftstoff — Neue Anfrage (Stepper 5 étapes)
//   S15  mitarbeiter-kraftstoff-beleg  Anträge › ⛽ Kraftstoff — Tankbeleg einreichen / nachreichen
//   S16  mitarbeiter-urlaub  Anträge › 🏖 Urlaub beantragen
//   S16  mitarbeiter-krank  Anträge › 🤒 Krankmeldung (+ AU-Bescheinigung)
//   S16  mitarbeiter-gespraech  Anträge › 💬 Gespräch anfragen
//
// ------------------------------------------------------------
//  CE QUE CE LOT A LU DANS LE CODE, ET QU IL NE DEVINE JAMAIS
//
//  . Le Mitarbeiter n a PAS de barre laterale : son ecran est `nav.tabbar`
//    (App.jsx, six onglets dans cet ordre : Plan, Stunden, Chat, Material,
//    Antraege, Profil). La position est la seule cible sure, le libelle est
//    traduit (`tt()`), et chaque mNN porte SA langue dans le sol.
//  . Le joueur par defaut du profil « mitarbeiter » est m01 (be-lauf.mjs,
//    SPIELER_VON_PROFIL) : allemand dans le sol, mais aucun geste de ce lot
//    ne s appuie sur un mot allemand. Le nom affiche se relit dans `.ma-name`
//    et se rapproche du sol par `DATENSATZ.mitarbeiter`.
//  . Un statut se lit dans sa pastille : `.wchip.green` (Schwarzes Brett),
//    `.kf-chip.orange` (Anfrage eingereicht), `.st-chip.eingereicht`
//    (Antrag depose). Jamais dans le libelle d un bouton qui PROPOSE l acte.
//  . Les gestes qui passent par une question (`frage()`, Bestaetigen.jsx) ne
//    comptent qu une fois la boite REMPLIE et confirmee : le motif Pflicht
//    dans `.frage-box .frage-blk .inp.frage-voll` (le textarea, ou l input
//    SANS autocapitalize="characters" — l autre champ de meme classe est
//    celui du MOT), puis `.frage-box .m-actions button.btn-prim`, puis
//    relecture de la liste. Aucun geste de ce lot n ouvre aujourd hui l une
//    de ces boites : l aide est un garde-barriere, voir son bloc en tete de
//    `frageBeantworten`.
//  . Les montants s ecrivent avec un blanc insecable devant l euro :
//    `hatBetrag(texte, n)` les lit, `String(n)+" €"` ne les lit pas.
//
//  IDEMPOTENCE. Trois fonctions de ce lot deposent une demande qui reste
//  dans le monde (Urlaub, Krankmeldung, Gespraech) et une quatrieme une
//  Anfrage de carburant. Chacune porte une MARQUE stable et commence par
//  chercher cette marque a l ecran : un second lauf RELIT le fait au lieu
//  d en fabriquer un second (memoire « Rejouer ecrase et duplique »). Le
//  champ `lu.wiedergelesen` dit quand c est le cas, pour qu un vert de
//  relecture ne se lise jamais comme un vert de depot.
//
//  CE QUE CE LOT NE FAIT PAS, ET NE FERA PAS.
//  . Il ne DEFAIT rien qu il n ait pas fabrique. Le Schwarzes Brett jouait le
//    retrait d une signature datee d un Mitarbeiter de la campagne, puis la
//    reposait « comme avant » : l ecran dit lui-meme qu une signature retiree
//    ne renait qu avec la date du JOUR. Ce sens ne se joue plus que sur ce
//    que la recette a signe elle-meme ; un avis deja signe est RELU, pas
//    rouvert (ordre du 13.09 : ne pas effacer les donnees de test).
//  . Le seul etat TROUVE qu il derange est le brouillon de carburant, qui
//    vit dans le navigateur et non dans le monde : il est photographie avant
//    d etre ote et repose par un `finally` qui couvre tous les chemins de
//    sortie. Le rapport dit si la remise en place a abouti
//    (`lu.entwurf.wiederhergestellt`) — il ne le PROMET pas.
//  . Quand la precondition manque, il rend BLOCKED en la nommant. Il ne
//    libere pas une Anfrage a la place du Kraftstoff, ne confirme pas une
//    Schicht a la place du Mitarbeiter, et ne seme aucune annonce.
//
//  UN REFUS SE LIT LA OU L ECRAN LE MET. Les gardes du depot (forme de la
//  date S23, chevauchement S25, refus de la porte) ne parlent PAS dans la
//  modale : elles passent par un toast, rendu dehors, marque
//  `data-testid="toast" data-typ="err"`. Les deux surfaces sont lues, et un
//  refus n est retenu que s il est NEUF (un toast « err » vit neuf secondes,
//  celui du geste precedent serait encore a l ecran).
//
//  UNE PORTE DESARMEE N EST PAS UNE PANNE. `klickIcone` clique sans regarder
//  `disabled` et rend `true` : sur une vue empruntee, les portes 🏖 🤒 💬
//  sont inertes (n°303) et le geste accusait l app. On releve donc l etat du
//  bouton AVANT de le pousser, et une porte desarmee rend BLOCKED avec le mot
//  que l ecran lui donne.
// ============================================================
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, basename } from "node:path";
// 24.09.2026 — le dernier verdict d une ancre, par la regle de --nur-offen.
// `letzterVerdikt` vit dans be-lauf.mjs, a cote de `schonGespielt` dont il
// corrige le silence (registre absent, ancre hors plan) ; le banc
// v10.be-semoire le mesure la. be-lauf.mjs n execute rien a l import.
import { letzterVerdikt } from "../../../kampagne/be-lauf.mjs";
import { warten, eur, DATENSATZ, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import {
  MA_TAB, maTab, maTabZiel, chatEnvoyer, klickIcone,
  modalSelect, modalTextarea, modalDatum, modalSenden,
} from "../_vt2609-frei-gemeinsam.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
// 24.09.2026 — la fenetre de la sequence finale (chaine S, argent reel).
import { fensterPruefen, ketteSLesen, ketteSSchreiben, KETTE_S } from "./_schluss-fenster.mjs";
// 24.09.2026 (decision de le propriétaire, 14 h, reco n°⑨ de Gate Sweep) — les
// semences Kraftstoff portent un justificatif : marque de generation, regle
// du redepot et garde du Leitstand, dans UN contrat lu aussi par kraftstoff-1
// et gf-2 (voir son en-tete).
import { KS_SAAT_KETTEN, ksSaatMarke, ksBelegEtikett, saatKetteFaellig } from "./_ks-beleg.mjs";
import { waehlen, lireWahl, wahlOptionenLesen } from "../_hauswahl.mjs";

// Les themes du fil Disposition, copie de `TOPICS` (src/lib/roles.js
// l.1007) : l option ecrit ce mot brut, sans tt(), dans les six langues.
const THEMEN = { allgemein: "Allgemein", problem: "Problem", lohn: "Lohn", kraftstoff: "Kraftstoff", material: "Material", ln: "LN" };
// La liste du theme : la seule JosanWahl de la rangee d envoi (App.jsx l.20761).
const THEMA_WAHL = { innerhalb: ".chat-input.big .chat-send-row", index: 0 };

// ------------------------------------------------------------
//  23.09.2026 (tour 3) — UNE ECRITURE MET UNE A TROIS MINUTES A RENDRE LA
//  MAIN SOUS LE BALAYAGE. Les trois attentes de 25 s (chat) et de 60 s + 60 s
//  (Kraftstoff) etaient celles d avant cette lecon : la porte n avait pas
//  encore repondu, et la recette concluait « rien ne se relit ». On attend
//  desormais la reponse PAR ELEMENT jusqu a 240 s, on relit SANS recharger,
//  puis `schreibungenAbwarten(page, 240)` et UN seul rechargement, apres
//  lequel le fait doit se relire encore : c est lui qui distingue « React
//  affiche » de « le serveur a garde ». Aucun verdict n est ramolli : une
//  file encore en vol apres 240 s rend BLOCKED (on ne recharge pas par-dessus
//  une ecriture), jamais PASS.
// ------------------------------------------------------------
const ANTWORT_S = 240;

const N = (s) => String(s || "").replace(/\s+/g, " ").trim();
/** La marque que ce lot laisse dans le monde : stable par ancre, pour qu un
 *  rejeu retrouve SON depot au lieu d en poser un second. */
const MARQUE = (anker) => `BE2609 ${anker}`;

/** Un PNG 1x1 ecrit dans le dossier temporaire du systeme : jamais un fichier
 *  du depot, jamais un secret (REZEPTE §4.3). Memes octets que
 *  rz-ma-tankbeleg.schirm.mjs, pour qu il n y ait qu une seule piece de test. */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
function pngEcrire(etiquette) {
  const p = join(tmpdir(), `be2609-${String(etiquette).replace(/[^a-z0-9]+/gi, "-")}-${Date.now()}.png`);
  writeFileSync(p, PNG_1PX);
  return p;
}

/** Attend qu une fonction evaluee dans la page rende quelque chose de vrai.
 *  Rend la DERNIERE valeur lue (verite ou dernier echec), jamais un booleen
 *  seul : un rouge doit pouvoir dire ce que l ecran montrait. `arg` est passe
 *  a la fonction dans la page, comme le veut page.evaluate. */
async function bis(page, fn, sekunden = 15, pas = 400, arg = undefined) {
  const fin = Date.now() + sekunden * 1000;
  let dernier = null;
  for (;;) {
    try { dernier = await page.evaluate(fn, arg); } catch (e) { dernier = { sondenFehler: String((e && e.message) || e).slice(0, 140) }; }
    if (dernier && !dernier.sondenFehler) return dernier;
    if (Date.now() > fin) return dernier;
    await warten(pas);
  }
}

/** 24.09.2026 — L ECRAN DE CHARGEMENT, LU PAR SES CLASSES, JAMAIS PAR SON MOT.
 *  Deux formes : le voile a froid d index.html (`#boot0`, avant que React ne
 *  monte) et celui d App.jsx tant que `loaded` est faux (`.boot`). Leur
 *  phrase (« JOSAN COCKPIT WIRD GELADEN ») passe par six langues ; les
 *  classes, non. */
const LADESCHIRM = "#boot0, .boot";

/** LE DELAI D UN FAIT DU PREMIER ECRAN NE COURT PAS PENDANT LE CHARGEMENT.
 *
 *  POURQUOI. Tour 5, kraftstoff-saat : « la grille des Anträge (.antr-btns)
 *  n est pas revenue en 20s, l ecran montre : JOSAN COCKPIT WIRD GELADEN ».
 *  Les 20 s s etaient ecoulees sur l ecran de chargement : elles mesuraient
 *  la vitesse du staging, pas l ecran vise, et la semence manquait ensuite a
 *  tout le lot kraftstoff (annehmen, ablehnen BLOCKED « aucune Anfrage de la
 *  chaine »).
 *
 *  LA REGLE. `fin` est l echeance du fait. Chaque releve qui voit l ecran de
 *  chargement la repousse a « maintenant + sekunden », sans jamais depasser
 *  `ANTWORT_S` (240 s) depuis le debut de l attente : l app a tout ce temps
 *  pour se poser, puis le fait a de nouveau ses `sekunden` a lui. Le PASS ne
 *  change pas de critere : on attend le FAIT, jamais une duree. */
const fristNachLadeschirm = (t0, sekunden, fin, laedt) => (laedt
  ? Math.max(fin, Math.min(Date.now() + sekunden * 1000, t0 + ANTWORT_S * 1000))
  : fin);

/** Le fait `fn` (evalue dans la page, comme `bis`) sous la regle ci-dessus.
 *  Rend la derniere valeur lue et, pour un motif de rouge, si l ecran de
 *  chargement etait encore la au dernier releve. */
async function bisNachLadeschirm(page, fn, sekunden = 20, pas = 400, arg = undefined) {
  const t0 = Date.now();
  let fin = t0 + sekunden * 1000;
  for (;;) {
    let wert = null;
    try { wert = await page.evaluate(fn, arg); } catch { wert = null; }
    if (wert) return { ok: true, wert, laedt: false };
    const laedt = await page.evaluate((sel) => !!document.querySelector(sel), LADESCHIRM).catch(() => true);
    fin = fristNachLadeschirm(t0, sekunden, fin, laedt);
    if (Date.now() > fin) return { ok: false, wert, laedt, s: Math.round((Date.now() - t0) / 1000) };
    await warten(pas);
  }
}

/** La coquille du Mitarbeiter est-elle a l ecran, et sur quel onglet ?
 *  Doctrine 7 : on attend que la page soit POSEE avant de mesurer.
 *  24.09.2026 : l ecran de chargement repousse l echeance (voir
 *  `fristNachLadeschirm`) — un `tabbarDa(page, 8)` n abandonne plus une page
 *  qui se charge encore. */
async function tabbarDa(page, sekunden = 20) {
  const t0 = Date.now();
  let fin = t0 + sekunden * 1000;
  for (;;) {
    let etat = null;
    try {
      etat = await page.evaluate((sel) => ({
        form: !!document.querySelector("input[type=password]"),
        tabs: document.querySelectorAll("nav.tabbar button").length,
        nom: (document.querySelector(".ma-name") || {}).innerText || null,
        laedt: !!document.querySelector(sel),
      }), LADESCHIRM);
    } catch { etat = null; }
    if (etat && etat.form) return { ok: false, grund: "formulaire de connexion a l ecran : la session du Mitarbeiter n est pas vivante" };
    if (etat && etat.tabs >= 5) return { ok: true, nom: N(etat.nom) };
    // Une sonde qui tombe (navigation en cours) se lit « en chargement ».
    fin = fristNachLadeschirm(t0, sekunden, fin, !etat || etat.laedt);
    if (Date.now() > fin) {
      const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "").replace(/\s+/g, " ").slice(0, 160)).catch(() => "");
      const s = Math.round((Date.now() - t0) / 1000);
      return { ok: false, grund: `aucun nav.tabbar Mitarbeiter en ${s}s (${sekunden}s hors ecran de chargement, ${ANTWORT_S}s au plus avec lui), l ecran montre : « ${dernier} »` };
    }
    await warten(500);
  }
}

/** Point de depart commun : la coquille du Mitarbeiter, puis l onglet voulu.
 *  Si la coquille manque (une recette precedente a laisse la page ailleurs),
 *  on revient une fois a la maison avant de renoncer. */
async function maDepart(page, o, idx, nom = "") {
  let etat = await tabbarDa(page, 8);
  // 24.09.2026 — UNE PAGE QUI SE CHARGE N EST PAS UNE PAGE AILLEURS. Tour 5,
  // kraftstoff-saat : l ecran montrait « JOSAN COCKPIT WIRD GELADEN » (la page
  // venait d etre renaviguee par le service worker) ; un `goto` par-dessus
  // relance le chargement, et 25 s ne suffisent pas a l app pour se poser. Sur
  // l ecran de chargement (#boot0 / .boot, des CLASSES), on attend la coquille
  // 240 s ; ailleurs, on revient a la maison et on l attend 240 s.
  if (!etat.ok) {
    const laedt = await page.evaluate((sel) => !!document.querySelector(sel), LADESCHIRM).catch(() => true);
    if (laedt) etat = await tabbarDa(page, ANTWORT_S);
  }
  if (!etat.ok) {
    try { await page.goto(o.base, { waitUntil: "networkidle2" }); } catch { /* le constat suivant tranche */ }
    etat = await tabbarDa(page, ANTWORT_S);
  }
  if (!etat.ok) return { ok: false, grund: etat.grund };
  const okTab = await maTab(page, idx);
  if (!okTab) return { ok: false, grund: `l onglet ${nom || "#" + idx} (bouton ${idx + 1} de nav.tabbar) est introuvable` };
  // 24.09.2026 (contre-verification, tour 4) — LE CLIC N EST PAS L EFFET.
  // `maTab` rend `true` des que le bouton est clique ; sous le balayage le
  // rendu suit parfois de plusieurs secondes, et la sonde suivante (un
  // `.seg2.wide` lu une seule fois) concluait « introuvable » : BLOCKED
  // `mitarbeiter-chat-schicht` au tour 4, sans rien dire de l ecran. L onglet
  // actif porte `on` (App.jsx, nav.tabbar : `className={tab===id?"on":""}`) :
  // c est lui qu on attend.
  //  24.09.2026 — ET SI LA PAGE SE RECHARGE ENTRE LE CLIC ET L EFFET (service
  //  worker, voir `swRuhe`), l app revient sur son onglet d accueil : l onglet
  //  voulu est RECLIQUE des que la coquille est de nouveau la sans lui, et
  //  l ecran de chargement ne compte pas dans les 60 s (`bisNachLadeschirm`).
  //  01.10.2026 (clause 310) : l onglet par son ANCRE `ma-tab-<id>` (le rang
  //  a bouge le 30.09 avec « Heute » en tete ; voir MA_TAB_IDS).
  const aktiv = await bisNachLadeschirm(page, ({ id, idx: i }) => {
    const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`)
      || document.querySelectorAll("nav.tabbar button")[i];
    if (b && b.classList.contains("on")) return { ok: true };
    if (b && !b.disabled) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    return null;
  }, 60, 400, maTabZiel(idx));
  if (!aktiv.ok) {
    const ecran = await page.evaluate(() => String((document.body && document.body.innerText) || "").replace(/\s+/g, " ").slice(0, 200)).catch(() => "");
    return { ok: false, grund: `l onglet ${nom || "#" + idx} (bouton ${idx + 1} de nav.tabbar) a ete clique mais n est pas devenu actif (classe « on ») en ${aktiv.s} s${aktiv.laedt ? " (l ecran de chargement etait encore la)" : ""}, l ecran montre : « ${ecran} »` };
  }
  await warten(400);
  return { ok: true, mitarbeiter: etat.nom };
}

/** Le Mitarbeiter connecte, rapproche du sol par son nom d affichage. */
function maDuMonde(nomEcran) {
  const n = N(nomEcran);
  const m = (DATENSATZ.mitarbeiter || []).find((x) => N(x.name) === n)
    || (DATENSATZ.mitarbeiter || []).find((x) => n && n.startsWith(String(x.code || "")));
  return m || null;
}

/** Toutes les lignes d Anträge du Mitarbeiter. ATTENTION : l ecran porte
 *  parfois DEUX `.antr-list` (les reclamations de LN d abord, ses demandes
 *  ensuite) ; un `querySelector` unique lit la mauvaise. On les prend toutes. */
const antraegeZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".antr-list .antr-item")].map((it) => ({
    texte: n(it.innerText),
    chip: n((it.querySelector(".st-chip") || {}).innerText),
    chipKlasse: String((it.querySelector(".st-chip") || {}).className || ""),
  }));
});

/** Les deux boutons du segment d un ecran (`.seg2.wide`), par POSITION.
 *  24.09.2026 : ATTENDU jusqu a `sekunden`, plus lu une seule fois (tour 4 :
 *  « segment introuvable » juste apres le clic sur l onglet Chat).
 *  24.09.2026 (second temps) : l ecran de chargement ne compte pas dans ces
 *  `sekunden` (`bisNachLadeschirm`, 240 s au plus avec lui). */
const segment = async (page, idx, sekunden = 30) => {
  const r = await bisNachLadeschirm(page, (i) => {
    const s = document.querySelector(".seg2.wide");
    if (!s) return null;
    const b = [...s.querySelectorAll(":scope > button")][i];
    if (!b) return null;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
  }, sekunden, 500, idx);
  return r.ok;
};

// ------------------------------------------------------------
//  24.09.2026 (contre-verification) — LA FILE LOCALE SERT LA SAISIE COMME
//  SI LE SERVEUR L AVAIT GARDEE, ET UN RECHARGEMENT NE CHANGE RIEN.
//  Lu dans src/lib/storage.js : quand `window.storage.set` echoue pour une
//  autre cause qu une collision, `sSet` met la valeur dans
//  `localStorage["ausstand:schreiben"]` et RESOUT (cause « netz »), ou la
//  met en file puis leve (« verweigert », 403). `sGet` sert ensuite la
//  valeur en file (`ausstandWert`, hors causes d arret) AVANT celle du
//  serveur, et la file survit au rechargement. Une carte ou une bulle relue
//  apres rechargement peut donc venir du navigateur seul. `__josanInFlight`
//  est alors a zero (la promesse est reglee). Et `setAntraege` / `setMsgs`
//  (App.jsx) posent l etat React AVANT l ecriture : la ligne s affiche meme
//  quand le serveur refuse. Un succes de `sSet` retire l entree de sa cle
//  (`ausstandErledigt`) : une entree restee sur la cle apres que l ecriture
//  est reglee dit donc que CETTE ecriture n est pas au serveur.
// ------------------------------------------------------------
const AUSSTAND_HALT = ["sitzung", "kollision", "verweigert"];   // storage.js HALTEGRUENDE
/** Les entrees de la file locale dont la cle repond a `muster`. */
const ausstandLesen = (page, muster) => page.evaluate((m) => {
  const re = new RegExp(m);
  let o;
  try { o = JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}") || {}; } catch { return { lesbar: false, eintraege: [] }; }
  return { lesbar: true, eintraege: Object.entries(o).filter(([k]) => re.test(k))
    .map(([k, v]) => ({ key: k, grund: (v && v.grund) || "netz", ts: (v && v.ts) || null })) };
}, muster.source).catch(() => ({ lesbar: false, eintraege: [] }));
/** Le verdict de la file : `null` quand rien n attend, sinon { statut, grund }.
 *  `vorher` : ne compter que les entrees nees ou reecrites depuis ce releve
 *  (les cles du chat sont une par fil). `nurGedient` : ne compter que ce que
 *  `sGet` sert a l ecran (hors causes d arret) — pour une RELECTURE sans
 *  ecriture de la recette. */
function ausstandUrteil(nachher, was, { vorher = null, nurGedient = false, zusatz = "" } = {}) {
  if (!nachher || !nachher.lesbar) {
    return { statut: "BLOCKED", ausstand: nachher || null,
      grund: `${was} : la file locale d ecritures (localStorage « ausstand:schreiben ») n a pas pu etre relue ; sans elle rien ne distingue « le serveur a garde » de « le navigateur attend encore »` };
  }
  const alt = new Map(((vorher && vorher.eintraege) || []).map((e) => [e.key, e.ts]));
  const offen = nachher.eintraege
    .filter((e) => !vorher || !alt.has(e.key) || alt.get(e.key) !== e.ts)
    .filter((e) => !nurGedient || !AUSSTAND_HALT.includes(e.grund));
  if (!offen.length) return null;
  const refus = offen.some((e) => e.grund === "verweigert" || e.grund === "kollision");
  return { statut: refus ? "FAIL" : "BLOCKED", ausstand: offen,
    grund: `${was} se relit a l ecran, mais la file locale d ecritures tient encore ${offen.map((e) => `« ${e.key} » (${e.grund})`).join(", ")} (src/lib/storage.js : sSet met en file, sGet sert la file, aussi apres un rechargement). `
      + (refus ? "Le serveur a REFUSE l ecriture et l ecran l affiche quand meme" : "Le serveur ne l a pas recue : ce que l ecran relit vient du navigateur, pas du serveur")
      + (zusatz ? ` ${zusatz}` : "") };
}
/** Deux releves a zero, separes, apres un temps mort : entre l appel et le
 *  `window.storage.set`, la file par cle tient la valeur et le compteur vaut
 *  zero (lecon de mitarbeiter-4, `schreibungenRuhen`). */
async function schreibRuhe(page, sekunden = ANTWORT_S) {
  await warten(1200);
  const a = await schreibungenAbwarten(page, sekunden);
  if (!a.ok) return a;
  await warten(700);
  return schreibungenAbwarten(page, sekunden);
}

// ------------------------------------------------------------
//  17.09.2026 — UNE BULLE QUI NE VIENT PAS A CINQ CAUSES, ET L ECRAN N EN
//  NOMME AUCUNE. Second tour : « le message de groupe est parti mais aucune
//  bulle me ne le relit ». Le composant (MaChatSchichten.jsx) marque la bulle
//  de l auteur `me` quand `vonId === me.id` OU `vonName === name` (l.457) ;
//  en mode tables, `vonId` est `autor_id` (le compte, repository.js l.410),
//  donc seul le NOM peut la reconnaitre. Et quand `konv.senden` leve (RLS
//  `ist_teilnehmer`, reseau) ou que le repository ne juge pas l envoi pose,
//  ChatFil ne dit rien a l ecran : `console.warn("[chat] senden", e)`
//  (l.386-388) et la main est rendue. Un FAIL qui ne dit que « pas de bulle »
//  envoie chercher la cause au mauvais endroit. Ces trois aides lisent donc
//  TOUTES les bulles qui portent la marque (avec ou sans `me`), l etat du
//  composeur, le mot de refus (`.chat-note[role=alert]`, l.527-531) et le
//  journal technique du chat, ecoute le temps d un seul envoi.
// ------------------------------------------------------------
/** Ecoute `console.warn` de la page. Retire par `chatWarnLoesen`, toujours. */
const chatWarnHaken = (page) => page.evaluate(() => {
  window.__beChatWarn = [];
  if (!console.__beOrigWarn) {
    console.__beOrigWarn = console.warn;
    console.warn = function (...a) {
      try { window.__beChatWarn.push(a.map((x) => (x && x.message) ? String(x.message) : String(x)).join(" ").slice(0, 300)); } catch { /* journal plein */ }
      return console.__beOrigWarn.apply(console, a);
    };
  }
}).catch(() => {});
/** Rend les dernieres lignes « [chat] … » et retire le crochet. */
const chatWarnLoesen = (page) => page.evaluate(() => {
  if (console.__beOrigWarn) { console.warn = console.__beOrigWarn; delete console.__beOrigWarn; }
  const w = (window.__beChatWarn || []).filter((x) => String(x).includes("[chat]"));
  try { delete window.__beChatWarn; } catch { window.__beChatWarn = null; }
  return w.slice(-5);
}).catch(() => []);
/** Ce que l ecran montre quand la bulle attendue ne vient pas. */
const chatDiagnose = (page, marque) => page.evaluate((c) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const alle = [...document.querySelectorAll(".bubbles .bub")].filter((x) => n(x.innerText).includes(c));
  const ta = document.querySelector(".chat-input .chat-ta");
  const btn = document.querySelector(".chat-input .sendbtn");
  const note = document.querySelector('.chat-input .chat-note[role="alert"]');
  return {
    bulles_mit_marke: alle.length,
    ohne_me: alle.filter((x) => !x.classList.contains("me")).map((x) => ({
      von: n(((x.querySelector(".bub-n") || {}).innerText) || "") || null,
      texte: n((x.querySelector(".bub-t") || x).innerText).slice(0, 120) })),
    feld_traegt_marke: ta ? String(ta.value || "").includes(c) : null,
    feld_zeichen: ta ? String(ta.value || "").length : null,
    knopf: btn ? n(btn.innerText) : null, knopf_aus: btn ? !!btn.disabled : null,
    hinweis: note ? n(note.innerText) : null,
    bulles_gesamt: document.querySelectorAll(".bubbles .bub").length,
  };
}, marque).catch(() => null);
/** Le motif EXACT, tire de la diagnose et du journal. Chacun des cinq cas
 *  reste un FAIL : l ecran offrait le geste, l a accepte, et ne relit pas ce
 *  qu il a accepte. L ordre va du plus precis au moins precis.
 *
 *  23.09.2026 (tour 3) — LE CINQUIEME CAS N EST PAS UN REFUS MUET. Lu dans le
 *  code : le composeur ne se vide QUE sur `verdikt.gesendet` (ChatFil,
 *  `setTxt((jetzt) => brouillonNachSenden(t, jetzt))`), donc un composeur vide
 *  dit que la porte a REPONDU OUI. Un refus de la porte ne se tait pas : la
 *  RLS `nachrichten_insert` (42501) et un 403 du magasin LEVENT, et ChatFil
 *  ecrit `console.warn("[chat] senden", e)` en gardant le texte — ce sont les
 *  cas 3 et 4. Ce qui manquait apres 25 s, c est la RELECTURE : le fil se
 *  relit par `chatRepository.nachrichten`, et `seriellesRepository("chat:schreiben", …)`
 *  est pose SANS `nurLesen` — la lecture du fil fait la queue derriere les
 *  lectures et ecritures que `invalidate()` declenche a chaque envoi (badges
 *  `bilanz`, `meineAbteilungsFaeden`, cloches). `sekunden` dit donc l attente
 *  REELLE, pour qu un rouge ne cite jamais l attente d un autre tour. */
function chatFehlGrund(diag, warnungen, mitarbeiter, was, sekunden = ANTWORT_S) {
  const d = diag || {};
  if (d.ohne_me && d.ohne_me.length) {
    const b = d.ohne_me[0];
    return `${was} est relu dans le fil mais SANS la classe « me » : l ecran ne le reconnait pas comme le sien (MaChatSchichten.jsx, \`const mine = (michId && m.vonId === michId) || (!!name && m.vonName === name)\` : vonId ≠ me.id et vonName « ${b.von || "—"} » ≠ nom affiche « ${mitarbeiter || "?"} »)`;
  }
  if (d.hinweis) return `${was} a ete refuse par l ecran apres le clic : « ${d.hinweis} »`;
  if (warnungen && warnungen.length) {
    return `${was} n est relu par aucune bulle et l app a ecrit au journal : « ${warnungen[warnungen.length - 1]} » (ChatFil, \`console.warn("[chat] senden", e)\` : un envoi qui leve ne dit rien a l ecran)`;
  }
  if (d.feld_traegt_marke) return `${was} est reste dans le composeur apres ${sekunden} s et aucune bulle ne le porte : l ecran n a pas juge l envoi pose (sendeGelungen) et ne l a pas dit (bouton d envoi : « ${d.knopf || "?"} »${d.knopf_aus ? ", ferme" : ""})`;
  const gesamt = d.bulles_gesamt != null ? d.bulles_gesamt : "?";
  const mit = d.bulles_mit_marke != null ? d.bulles_mit_marke : "?";
  return `${was} est parti (composeur vide : la porte a repondu oui, sendeGelungen) mais aucune bulle ne le relit dans le fil apres ${sekunden} s (${gesamt} bulle(s) au total, ${mit} avec la marque) : la relecture \`chatRepository.nachrichten\` n est pas revenue`;
}

/** La bulle qui porte `c`, attendue PAR ELEMENT jusqu a `sekunden`. Deux
 *  reponses de la porte closent l attente plus tot, et chacune est citee
 *  telle quelle : le mot de refus que ChatFil pose sous le composeur
 *  (`.chat-note[role=alert]`) et la ligne « [chat] senden » que ChatFil
 *  ecrit quand l envoi leve (ecoutee par `chatWarnHaken`). `mini` est le
 *  compte de bulles marquees AVANT le geste : une bulle d un lauf precedent
 *  ne satisfait jamais l attente. */
const bulleAbwarten = (page, c, mini, sekunden = ANTWORT_S) => bis(page, ({ c, mini }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = [...document.querySelectorAll(".bubbles .bub.me")].filter((x) => n(x.innerText).includes(c));
  if (b.length > mini) {
    const der = b[b.length - 1];
    return { ok: true, texte: n((der.querySelector(".bub-t") || der).innerText).slice(0, 180), anzahl: b.length };
  }
  const note = document.querySelector('.chat-input .chat-note[role="alert"]');
  if (note) return { refus: n(note.innerText) };
  const w = (window.__beChatWarn || []).filter((x) => String(x).includes("[chat] senden"));
  if (w.length) return { leve: w[w.length - 1] };
  return null;
}, sekunden, 700, { c, mini });

/** Rouvre, APRES le rechargement, le fil de groupe de la carte choisie, et
 *  relit la bulle `c` : le serveur l a-t-il gardee ? La carte est retrouvee
 *  par sa Baustelle (`.csk-bst`, une DONNEE), jamais par sa position.
 *
 *  24.09.2026 (contre-verification) — ET PAR SA LIGNE DE JOURS. Un fil est
 *  UN KASTEN (semaine × block : `maBaustellen`, chat/logic.js,
 *  `baustelleKonvId(s.weekTag, s.block)`), et la carte n ecrit que le NOM de
 *  la Baustelle : m01 porte des Schichten VT2609-B05 sur trois semaines
 *  (tour 4, `bestaetigte`). La premiere carte « B05 » apres le rechargement
 *  pouvait etre une autre semaine que celle ou la bulle a ete ecrite, et le
 *  FAIL accusait le serveur. `.csk-meta` (zeitraum · Tage · uhrzeit, une
 *  DONNEE) distingue les semaines. */
async function gruppeNachNeuladen(page, o, baustelle, c, meta = "") {
  // `weg` : le chemin jusqu au fil n a pas pu etre refait (la preuve manque,
  // BLOCKED) ; sans `weg`, le fil est ouvert et c est la bulle qui manque.
  // La coquille d abord, 60 s : sans elle `maDepart` referait un `goto`, soit
  // un SECOND chargement de la page.
  await tabbarDa(page, 60);
  const d = await maDepart(page, o, MA_TAB.chat, "Chat");
  if (!d.ok) return { ok: false, weg: true, grund: d.grund };
  if (!(await segment(page, 0))) return { ok: false, weg: true, grund: "le segment « 👥 Schichten » est introuvable apres le rechargement" };
  const karte = await bis(page, ({ bst, meta }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".chat-schicht-karte")]
      .find((x) => (!bst || n((x.querySelector(".csk-bst") || {}).innerText) === bst)
        && (!meta || n((x.querySelector(".csk-meta") || {}).innerText) === meta));
    if (!k) return null;
    k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); return { ok: true };
  }, 60, 700, { bst: N(baustelle), meta: N(meta) });
  if (!karte || !karte.ok) return { ok: false, weg: true, grund: `la carte « ${baustelle} » (${meta || "sans ligne de jours"}) (.chat-schicht-karte) n est pas revenue 60 s apres le rechargement` };
  // `schichtKonvId` passe par la file serialisee « chat:schreiben » (hors
  // `nurLesen`, chat/repository.js) : 240 s, comme avant le rechargement.
  const fil = await bis(page, (bst) => {
    const h = document.querySelector(".chat-fil-head");
    if (!h || !document.querySelector(".chat-team-liste")) return null;
    const t = String(((h.querySelector(".cfh-titel b") || {}).innerText) || "").replace(/\s+/g, " ").trim();
    return !bst || t.includes(bst) ? { ok: true, titel: t } : null;
  }, ANTWORT_S, 700, N(baustelle));
  if (!fil || !fil.ok) return { ok: false, weg: true, grund: `le fil de groupe « ${baustelle} » ne s ouvre pas ${ANTWORT_S} s apres le rechargement` };
  const b = await bulleAbwarten(page, c, 0);
  return b && b.ok ? { ok: true, titel: fil.titel, anzahl: b.anzahl }
    : { ok: false, grund: `apres le rechargement, aucune bulle « me » du fil « ${fil.titel} » ne porte « ${c} » en ${ANTWORT_S} s${b && b.refus ? ` (mot a l ecran : « ${b.refus} »)` : ""}` };
}

// ------------------------------------------------------------
//  23.09.2026 — LA BOITE DE CONFIRMATION GAGNE UN MOTIF OBLIGATOIRE.
//
//  L aide qui repondait a `frage()` avait ete RETIREE de ce lot : le seul
//  geste qui la traversait etait le RETRAIT d une signature trouvee, que la
//  recette ne joue plus (voir mitarbeiter-schwarzes-brett). Elle revient, mais
//  pour une autre raison, et dans un autre role.
//
//  LA RAISON. La maison ajoute un champ « Grund (Pflicht) » aux boites des
//  gestes destructeurs : `frei` exige desormais le bon mot ET le motif non
//  vide (Bestaetigen.jsx l.46-47), donc le bouton de validation reste
//  `disabled` tant que le champ est vide. Une recette ecrite contre l ancien
//  ecran reste plantee devant cette boite.
//
//  LE ROLE, ICI : UN GARDE-BARRIERE, PAS UNE LICENCE DE DETRUIRE. Aucun geste
//  de ce lot n ouvre l une des boites que la fenetre qui deploie a nommees
//  (verifie porte par porte : les seuls boutons pousses sont .wecker-row,
//  les onglets, les cartes de fil, les pastilles de coequipier, la quittance
//  du Schwarzes Brett, le stepper Kraftstoff, les formulaires de Beleg et les
//  portes 🏖 🤒 💬 de l onglet Anträge). Mais deux selecteurs de ce lot sont
//  AMBIGUS depuis que les boites se multiplient : `.modal-bg .modal` et
//  `.m-actions button.btn-prim` designent la boite AUSSI BIEN que la modale
//  AntragModal — la boite est litteralement `div.modal.frage-box`. Une boite
//  ouverte au mauvais moment satisferait donc l attente de la modale, et le
//  « Senden » tomberait sur le OUI d un geste destructeur. Les selecteurs de
//  ce fichier excluent desormais `.frage-box`, et quand une boite se met en
//  travers d une porte, elle est REMPLIE et validee au lieu de laisser le
//  geste planter sur un ecran qu il ne sait pas lire.
//
//  CE QUE LA RECETTE ECRIT DANS LE MOTIF. La marque du lot, son ancre et le
//  jour JOUE — ce dernier lu dans l horloge de la PAGE (la campagne l a posee
//  au 07.10.2026), jamais dans celle de la machine. Le champ obligatoire
//  devient ainsi une TRACE : le geste se reconnait ensuite dans le Verlauf et
//  sur les cartes, ce qui sert l idempotence que ces lots viennent de recevoir.
//
//  RIEN N EST DEVINE DANS LA LANGUE. Le titre, le libelle du champ et le mot
//  du bouton passent tous par `tt()` et la maison parle six langues : les deux
//  champs se distinguent par leur STRUCTURE seule. Le champ du MOT est un
//  `input` portant `autocapitalize="characters"` ; le champ du MOTIF est un
//  `textarea`, ou un `input` SANS cet attribut. Le mot a taper est le
//  `placeholder` du champ du mot (Bestaetigen.jsx l.124), donc il n est jamais
//  traduit ni recopie a la main.
//
//  ET ON NE CONTOURNE PAS LE CHAMP. Si le bouton reste ferme APRES que tout
//  ce que la boite demande a ete rempli, c est un FAIT, pas un obstacle : la
//  recette le DIT, en nommant le champ reste vide et le `title` du bouton
//  ferme. Aucun clic sur un bouton `disabled`, aucun appel a la porte du
//  magasin par-dessus l ecran.
// ------------------------------------------------------------
/** Ce que la boite ouverte demande, lu par sa STRUCTURE. `null` s il n y en
 *  a aucune. */
const frageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const box = document.querySelector(".modal-bg .modal.frage-box");
  if (!box) return null;
  // Le bloc `geheimnis` porte aussi un `input.inp`, mais JAMAIS `.frage-voll`
  // (Bestaetigen.jsx l.88) : la classe suffit a l ecarter.
  const champs = [...box.querySelectorAll(".frage-blk .inp.frage-voll")];
  const estMot = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const mot = champs.find(estMot) || null;
  // Le bloc du motif precede TOUJOURS celui du mot dans le DOM (l.98 puis
  // l.115) : le premier champ qui n est pas celui du mot est le bon.
  const motif = champs.find((e) => !estMot(e)) || null;
  const ok = box.querySelector(".m-actions button.btn-prim");
  const abbr = box.querySelector(".m-actions button.btn-ghost");
  return {
    titel: n((box.querySelector(".modal-h b") || {}).innerText),
    text: n((box.querySelector("p.frage-t") || {}).innerText).slice(0, 160),
    detail: n((box.querySelector(".hint.frage-det") || {}).innerText).slice(0, 160),
    felder: champs.length,
    motif: motif ? { art: motif.tagName.toLowerCase(),
      label: motif.getAttribute("aria-label") || null, wert: String(motif.value || "") } : null,
    mot: mot ? { wort: String(mot.placeholder || ""), wert: String(mot.value || "") } : null,
    ok_da: !!ok, ok_aus: ok ? !!ok.disabled : null,
    ok_titel: ok ? n(ok.title) : null, ok_text: ok ? n(ok.innerText) : null,
    abbrechen_da: !!abbr,
  };
});

/** Remplit ce que la boite exige. Les champs sont CONTROLES par React : poser
 *  `.value` ne suffit pas, il faut le setter natif du prototype puis un
 *  `input` qui bouillonne (meme geste que `feldSetzen`, _rz-el-gemeinsam.mjs
 *  l.177-199). Le motif porte la marque du lot et le jour lu dans l horloge de
 *  la PAGE. */
const frageFuellen = (page, marke) => page.evaluate((marke) => {
  const box = document.querySelector(".modal-bg .modal.frage-box");
  if (!box) return { keine: true };
  const champs = [...box.querySelectorAll(".frage-blk .inp.frage-voll")];
  const estMot = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const poser = (el, v) => {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus(); setter.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return String(el.value || "");
  };
  const mot = champs.find(estMot) || null;
  const motif = champs.find((e) => !estMot(e)) || null;
  let tag = "";
  try { tag = new Date().toISOString().slice(0, 10); } catch { tag = ""; }
  const r = { motif: null, mot: null, tag };
  // Le mot d abord : sa saisie ne depend de rien, et un re-rendu declenche par
  // le motif ne peut donc pas lui faire perdre la sienne.
  if (mot) r.mot = poser(mot, String(mot.placeholder || ""));
  if (motif) r.motif = poser(motif, `${marke}${tag ? ` · ${tag}` : ""}`);
  return r;
}, marke);

/** Repond a la boite ouverte : remplit tout ce qu elle demande, RELIT l etat
 *  du bouton, puis valide. Rend `{ keine: true }` quand aucune boite ne s est
 *  montree en `sekunden`, `{ ok: true, … }` quand la boite a ete validee et
 *  s est refermee, `{ ok: false, grund }` quand elle refuse de s ouvrir au
 *  geste — et ce refus-la se RAPPORTE, il ne se contourne pas. */
async function frageBeantworten(page, marke, sekunden = 8) {
  const da = await bis(page, () => (document.querySelector(".modal-bg .modal.frage-box") ? { ok: true } : null), sekunden);
  if (!da || !da.ok) return { keine: true };
  const pose = await frageFuellen(page, marke);
  // Le temps d un re-rendu : `frei` se recalcule sur l etat React, pas sur
  // l attribut du DOM. Mesurer trop tot, c est lire le bouton d AVANT.
  await warten(400);
  const etat = await frageLesen(page);
  if (!etat) {
    return { ok: true, geschlossen: true, motif: pose.motif, mot: pose.mot, tag: pose.tag,
      hinweis: "la boite s est refermee pendant le remplissage : rien n a ete valide par cette recette" };
  }
  if (!etat.ok_da) {
    return { ok: false, titel: etat.titel, lu: etat,
      grund: `la boite « ${etat.titel} » ne porte aucun bouton de validation (.m-actions button.btn-prim)` };
  }
  if (etat.ok_aus) {
    const vides = [];
    if (etat.motif && !String(etat.motif.wert).trim()) {
      vides.push(`le champ du motif (${etat.motif.art}.inp.frage-voll, aria-label « ${etat.motif.label || "—"} ») est reste VIDE`);
    }
    if (etat.mot && !String(etat.mot.wert).trim()) {
      vides.push(`le champ du mot (input.inp.frage-voll[autocapitalize=characters], mot attendu « ${etat.mot.wort} ») est reste VIDE`);
    }
    return { ok: false, titel: etat.titel, lu: etat,
      grund: `la boite « ${etat.titel} » garde son bouton de validation FERME apres que la recette a rempli les ${etat.felder} champ(s) qu elle offre — le bouton dit : « ${etat.ok_titel || "(aucun title)"} »${vides.length ? ` ; ${vides.join(" ; ")}` : ""}. La recette ne force pas un bouton disabled et n appelle pas la porte du magasin par-dessus l ecran` };
  }
  const clique = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .modal.frage-box .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!clique) {
    return { ok: false, titel: etat.titel, lu: etat,
      grund: `le bouton de validation de la boite « ${etat.titel} » s est referme entre la mesure et le clic` };
  }
  const ferme = await bis(page, () => (document.querySelector(".modal-bg .modal.frage-box") ? null : { ok: true }), 12);
  return { ok: true, titel: etat.titel, motif: pose.motif, mot: pose.mot, tag: pose.tag,
    geschlossen: !!(ferme && ferme.ok),
    grund: (ferme && ferme.ok) ? "" : `la boite « ${etat.titel} » a ete validee mais reste a l ecran 12 s plus tard` };
}

/** L etape courante du stepper Kraftstoff (`.kfs-dot.on`), et le refus
 *  eventuel (`.errbox`). Un « Weiter » qui ne fait pas avancer le point est
 *  un refus, meme sans erreur levee. */
const stufeLesen = (page) => page.evaluate(() => {
  const dots = [...document.querySelectorAll(".kfs-dot")];
  const i = dots.findIndex((d) => d.classList.contains("on"));
  const e = document.querySelector(".errbox");
  return { stufe: i < 0 ? null : i + 1, dots: dots.length, errbox: e ? String(e.innerText || "").replace(/\s+/g, " ").trim() : null };
});

/** « Weiter » du stepper, puis relecture de l etape REELLEMENT atteinte.
 *
 *  17.09.2026 — LE STEPPER AVANCAIT ET LA RECETTE LE LISAIT COMME UN REFUS.
 *  Second tour du bloc BE : `w1:{ok:false, stufe:2, dots:5, errbox:null}` —
 *  le point ② etait allume, aucun refus a l ecran, et le geste rendait FAIL
 *  « le stepper n avance pas ». La cause etait dans l instrument : `bis`
 *  recoit son argument de page en CINQUIEME position (sekunden, pas, arg),
 *  et l appel ne passait que les secondes. Dans la page, `attendu` valait
 *  donc `undefined`, `stufe > undefined` est toujours faux, et la sonde ne
 *  rendait jamais l avance — seulement le refus, quand il y en avait un.
 *  `von` est desormais passe a la page, et la relecture finale (`stufeLesen`)
 *  reste : elle dit l etape atteinte quand la sonde echoue vraiment. */
async function kfsWeiter(page, von) {
  await page.evaluate(() => { const b = document.querySelector(".kfs-weiter"); if (b && !b.disabled) b.click(); });
  const etat = await bis(page, (attendu) => {
    const dots = [...document.querySelectorAll(".kfs-dot")];
    const i = dots.findIndex((d) => d.classList.contains("on"));
    const e = document.querySelector(".errbox");
    const stufe = i < 0 ? null : i + 1;
    if (stufe != null && stufe > attendu) return { stufe, errbox: null };
    return e ? { stufe, errbox: String(e.innerText || "").replace(/\s+/g, " ").trim() } : null;
  }, 12, 400, von);
  if (etat && etat.stufe > von && !etat.errbox) return { ok: true, stufe: etat.stufe };
  const fin = await stufeLesen(page);
  return { ok: false, ...fin };
}

/** Pose une valeur dans le n-ieme champ `.kfs-body input.inp` visible. */
const kfsFeld = (page, index, valeur) => page.evaluate(({ i, v }) => {
  const el = [...document.querySelectorAll(".kfs-body input.inp")][i];
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  el.focus(); setter.call(el, String(v));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.blur();
  return true;
}, { i: index, v: valeur });

/** Les cartes de « Meine Anfragen », telles que l ecran les rend.
 *
 *  DEUX PIEGES DE CE BLOC, MESURES DANS LE CODE DE MeineAnfragen.jsx.
 *  1) `.kf-belegok .linkbtn` N EST PAS un compte de pieces jointes : le bloc
 *     porte les boutons « 📎 1 », « 📎 2 » … MAIS AUSSI le « ➕ Beleg
 *     nachreichen » (ferme) et, OUVERT, un « ✕ » par photo choisie plus un
 *     « Abbrechen ». Compter les boutons ferait ceder n importe quelle
 *     barriere AVANT la moindre ecriture (le bouton pris pour le statut).
 *     On ne compte donc que ce qui porte « 📎 ».
 *  2) `texte` est COUPE a 420 caracteres, et le « 🧾 Beleg: <montant> » est le
 *     DERNIER element de la carte, apres la route, la ligne de chiffres et le
 *     fil du Tankbeleg qui s ouvre tout seul. Un fait precis ne se juge jamais
 *     sur un texte tronque : `belegok` porte ce bloc ENTIER, `texte` ne sert
 *     qu au rapport.
 *  `nachformular` dit que le formulaire de nachreichen est encore OUVERT :
 *  une carte en vol ne se relit pas.
 *
 *  23.09.2026 (tour 3) — ET SEULEMENT LES CARTES DE « MEINE ANFRAGEN ».
 *  L onglet Anträge monte AUSSI `MaStellungnahme` (App.jsx,
 *  `{tab==="antr"&&<MaStellungnahme`), dont les cartes sont des `.kf-item`
 *  dans une `.kf-liste`, avec une pastille orange tant que la reponse manque.
 *  Lues sans portee, elles comptaient parmi « Meine Anfragen » : au tour 3,
 *  7 cartes avant l envoi = 5 Anfragen + 2 Stellungnahmen, et 2 apres = les
 *  deux Stellungnahmen seules, pendant que le stepper etait encore a
 *  l ecran. La portee est `.kf-bereich`, la racine de KraftstoffBereich. */
const kfKarten = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // 24.09.2026 — LE STATUT, PAR LA PREMIERE PASTILLE DE L EN-TETE : sa cle
  // `data-status` (MeineAnfragen.jsx, « même geste que MaSonstigeAntraege »),
  // sinon sa couleur (logic.js#statusInfo). La pastille rouge « 🧾 Tankbeleg
  // fehlt » vient APRES elle ; `eingereicht` (plus bas) garde sa lecture
  // d avant pour ses lecteurs.
  const FARBE = { orange: "eingereicht", gruen: "angenommen", blau: "beleg_erhalten", grau: "abgeschlossen", rot: "abgelehnt" };
  return [...document.querySelectorAll(".kf-bereich .kf-item")].map((c, i) => {
    const chip = c.querySelector(".kf-item-h > .kf-chip");
    const farbe = chip ? Object.keys(FARBE).find((f) => chip.classList.contains(f)) : null;
    return {
    i,
    status: chip ? (chip.getAttribute("data-status") || (farbe ? FARBE[farbe] : null)) : null,
    // L heure (ou la date) de DEPOT, `tsLabel(a.createdAt)` : avec la marque,
    // elle designe UNE carte quand deux semences d une meme chaine coexistent.
    stempel: n(((c.querySelector(".kf-item-h .kf-item-d") || {}).innerText) || ""),
    texte: n(c.innerText).slice(0, 420),
    eingereicht: !!c.querySelector(".kf-chip.orange"),
    belegFehlt: !!c.querySelector(".kf-beleg input[type=file]"),
    belegOk: !!c.querySelector(".kf-belegok"),
    belegok: n(((c.querySelector(".kf-belegok") || {}).innerText) || ""),
    // Le montant DU Beleg, et lui seul : `<b>{euro(a.beleg.belegBetrag)}</b>`,
    // premier enfant `b` du bloc (MeineAnfragen.jsx). Le bloc entier porte
    // aussi l OCR, l ecart et les lignes de revision, autant de montants.
    belegBetragText: n(((c.querySelector(".kf-belegok > b") || {}).textContent) || ""),
    anhaenge: [...c.querySelectorAll(".kf-belegok .linkbtn")]
      .filter((b) => String(b.innerText || "").includes("📎")).length,
    nachreichen: [...c.querySelectorAll(".kf-belegok .linkbtn")].some((b) => String(b.innerText || "").includes("➕")),
    nachformular: !!c.querySelector(".kf-belegok .kf-beleg"),
    freigegeben: n(((c.querySelector(".kf-frei") || {}).innerText) || ""),
    zeile: n(((c.querySelector(".kf-item-z") || {}).innerText) || ""),
    // 23.09.2026 — OU LA MARQUE VIT SUR LA CARTE, lu dans MeineAnfragen.jsx :
    // le motif de chaque detour dans `.kf-pt.umweg em` (« — <grund> », rendu
    // par `routenPunkte(a)`), et le motif d une Besonderheit dans
    // `.kf-item-g`. Deux DONNEES tapees par la recette, jamais passees a
    // `tt()`, et lues ENTIERES : `texte` est coupe a 420 caracteres.
    umwegGruende: [...c.querySelectorAll(".kf-pt.umweg em")].map((e) => n(e.textContent).replace(/^—\s*/, "")),
    besonderheit: n(((c.querySelector(".kf-item-g") || {}).textContent) || ""),
    };
  });
});

/** La carte porte-t-elle la marque, par l un de ses deux champs libres ? */
const karteTraegt = (k, marque) => !!k && (
  (k.umwegGruende || []).some((x) => x.includes(marque))
  || String(k.besonderheit || "").includes(marque)
  || String(k.texte || "").includes(marque));

/** « Meine Anfragen » est-elle POSEE ? Evaluee DANS la page (par `bis`) :
 *  la liste est montee DANS `.kf-bereich` (la `.kf-liste` de MaStellungnahme
 *  vit sur le meme onglet), son squelette `.kf-laden` est parti, et elle
 *  porte soit des cartes, soit son etat vide `.empty`. */
const listeGeladen = () => (document.querySelector(".kf-bereich .kf-liste") && !document.querySelector(".kf-bereich .kf-laden")
  && (document.querySelector(".kf-bereich .kf-liste .kf-item") || document.querySelector(".kf-bereich .kf-liste .empty")) ? { ok: true } : null);

/** La GRILLE des Anträge (`.antr-btns` et ses tuiles) est-elle a l ecran ?
 *
 *  POURQUOI CETTE FONCTION EXISTE. `MaAntraege` garde son sous-ecran dans un
 *  etat a lui (`bereich`), et App.jsx le monte SANS cle : une fois entre dans
 *  « ⛽ Kraftstoff », recliquer l onglet Anträge repose la MEME valeur de tab,
 *  React ne remonte rien, et `bereich` reste « kraftstoff ». La grille n est
 *  plus dans le DOM, et tout ce qui la vise (la tuile ⛽, les portes 🏖 🤒 💬)
 *  rendait BLOCKED « aucune porte armee » alors que le retour etait a un clic.
 *  On QUITTE donc le sous-ecran par sa propre porte de retour (le « ‹ … » de
 *  son en-tete, KraftstoffBereich.jsx l.22-23) avant de viser la grille. */
//  24.09.2026 — `tabIdx` : LA PAGE PEUT S ETRE RECHARGEE ENTRE LE CLIC SUR
//  L ONGLET ET LA GRILLE. Tour 5, kraftstoff-saat : la liste « Meine
//  Anfragen » s etait posee, puis `ksAnfrageStellen` → `kraftstoffBereich` →
//  cette attente a lu « JOSAN COCKPIT WIRD GELADEN » pendant 20 s : la page
//  avait ete renaviguee (activation du service worker, voir `swRuhe`,
//  _a9-navi.mjs) et l app, revenue, se pose sur son onglet d accueil. Avec
//  `tabIdx`, l onglet Anträge est reclique quand la coquille est la et qu il
//  n est pas actif (classe `on`) ; l appelant du semoir attend 240 s.
//
//  24.09.2026 (second temps) — L ECRAN DE CHARGEMENT NE COMPTE PLUS, ET UN
//  RECHARGEMENT UNIQUE EN DERNIER RECOURS. Les `sekunden` ne courent que hors
//  de l ecran de chargement (`fristNachLadeschirm`, 240 s au plus avec lui).
//  Si la grille ne vient toujours pas et que l appelant le permet
//  (`neuLaden`), la page est rechargee UNE fois, apres que la file
//  d ecritures s est videe (on ne recharge jamais par-dessus une ecriture),
//  la coquille est attendue, l onglet Anträge reclique, et la grille a de
//  nouveau le meme delai. Jamais un second rechargement.
async function antraegeGrundriss(page, sekunden = 20, { tabIdx = null, neuLaden = false } = {}) {
  const erster = await grundrissWarten(page, sekunden, tabIdx);
  if (erster.ok || !neuLaden) return erster;
  const ruhe = await schreibungenAbwarten(page, ANTWORT_S);
  if (!ruhe.ok) {
    return { ok: false, grund: `${erster.grund} ; la page n a pas ete rechargee : ${ruhe.inFlight} ecriture(s) encore en vol apres ${ANTWORT_S} s (un rechargement les couperait)` };
  }
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la coquille attendue ci-dessous tranche */ }
  const coque = await tabbarDa(page, ANTWORT_S);
  if (!coque.ok) return { ok: false, grund: `${erster.grund} ; apres UN rechargement : ${coque.grund}` };
  const zweiter = await grundrissWarten(page, sekunden, tabIdx);
  return zweiter.ok ? { ...zweiter, neu_geladen: true, vorher: erster.grund }
    : { ok: false, grund: `${zweiter.grund} (apres UN rechargement ; avant lui : ${erster.grund})` };
}

/** Une attente de la grille, sans rechargement (voir `antraegeGrundriss`). */
async function grundrissWarten(page, sekunden, tabIdx) {
  const t0 = Date.now();
  let fin = t0 + sekunden * 1000;
  for (;;) {
    const etat = await page.evaluate(({ tabIdx, tabId, sel }) => {
      const grille = document.querySelector(".antr-btns");
      if (grille) return { ok: true, liste: !!document.querySelector(".antr-list .antr-item"), leer: !!document.querySelector(".empty") };
      if (document.querySelector(sel)) return { ok: false, laedt: true };
      if (tabIdx != null) {
        // 01.10.2026 (clause 310) : par l ANCRE de l onglet, le rang en repli.
        const tab = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${tabId}"]`)
          || document.querySelectorAll("nav.tabbar button")[tabIdx];
        if (tab && !tab.classList.contains("on") && !tab.disabled) {
          tab.scrollIntoView({ block: "center", behavior: "instant" }); tab.click();
          return { ok: false, onglet_reclique: true };
        }
      }
      const zurueck = [...document.querySelectorAll(".kf-bereich .kf-head .linkbtn, .kf-head .linkbtn")]
        .find((b) => String(b.innerText || "").trim().startsWith("‹"));
      if (zurueck && !zurueck.disabled) { zurueck.scrollIntoView({ block: "center", behavior: "instant" }); zurueck.click(); return { ok: false, zurueck: true }; }
      return { ok: false, zurueck: false, unterschirm: !!document.querySelector(".kf-bereich") };
    }, { tabIdx: tabIdx == null ? null : maTabZiel(tabIdx).idx, tabId: tabIdx == null ? "" : maTabZiel(tabIdx).id, sel: LADESCHIRM }).catch(() => null);
    if (etat && etat.ok) return etat;
    // Une sonde qui tombe (navigation en cours) se lit « en chargement ».
    fin = fristNachLadeschirm(t0, sekunden, fin, !etat || !!etat.laedt);
    if (Date.now() > fin) {
      const ecran = await page.evaluate(() => String((document.body && document.body.innerText) || "").replace(/\s+/g, " ").slice(0, 200)).catch(() => "");
      const s = Math.round((Date.now() - t0) / 1000);
      return { ok: false, grund: `la grille des Anträge (.antr-btns) n est pas revenue en ${s}s (${sekunden}s hors ecran de chargement, ${ANTWORT_S}s au plus avec lui), l ecran montre : « ${ecran} »` };
    }
    await warten(500);
  }
}

/** Atteint l ecran Kraftstoff du Mitarbeiter : onglet Anträge, tuile ⛽,
 *  puis le sous-onglet demande (0 = Meine Anfragen, 1 = Neue Anfrage). */
async function kraftstoffBereich(page, o, seg) {
  const d = await maDepart(page, o, MA_TAB.antr, "Anträge");
  if (!d.ok) return d;
  // La grille D ABORD : sans elle, la boucle ci-dessous cherche une tuile qui
  // n est pas dans le DOM et rend un faux « aucune tuile ⛽ ».
  // 24.09.2026 — tour 5, kraftstoff-saat : « la grille des Anträge n est pas
  // revenue en 20s, l ecran montre : JOSAN COCKPIT WIRD GELADEN ». La page
  // avait ete renaviguee APRES `maDepart` (service worker) : l app revient sur
  // son onglet d accueil, la grille ne reviendra pas seule. Les 20 s ne
  // courent plus pendant l ecran de chargement (240 s au plus avec lui),
  // l onglet Anträge est reclique quand la coquille revient sans lui
  // (`tabIdx`), et si la grille manque encore, UN rechargement (`neuLaden`),
  // file d ecritures videe d abord. (Le « second depart » d avant est
  // remplace par ce rechargement : il ne rechargeait pas, et revisait la meme
  // page.)
  const grille = await antraegeGrundriss(page, 20, { tabIdx: MA_TAB.antr, neuLaden: true });
  if (!grille.ok) return { ok: false, grund: grille.grund };
  //  La tuile ⛽ : 20 s hors ecran de chargement (elle suivait la grille en
  //  10 s fixes, et une page rechargee entre les deux la rendait « absente »).
  const tuile = await bisNachLadeschirm(page, () => {
    const b = [...document.querySelectorAll(".kf-entry")].find((x) => String(x.innerText || "").trim().startsWith("⛽"));
    if (!b || b.disabled) return null;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
  }, 20, 500);
  if (!tuile.ok) {
    const schirm = await page.evaluate(() => ({
      texte: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300),
      kfEntries: document.querySelectorAll(".kf-entry").length,
    })).catch(() => ({ texte: "", kfEntries: null }));
    return { ok: false, grund: `aucune tuile « ⛽ » (.kf-entry) sur l ecran Anträge en ${tuile.s} s${tuile.laedt ? " (l ecran de chargement etait encore la)" : ""}, l ecran montre : « ${schirm.texte.slice(0, 140)} »`, schirm };
  }
  await warten(900);
  //  Le sous-onglet : lu une seule fois jusqu ici ; 20 s hors ecran de
  //  chargement desormais (meme regle que la grille et la tuile).
  const segOk = await bisNachLadeschirm(page, (i) => {
    const s = document.querySelector(".kf-bereich .seg2.wide");
    if (!s) return null;
    const b = [...s.querySelectorAll(":scope > button")][i];
    if (!b) return null;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
  }, 20, 400, seg);
  if (!segOk.ok) return { ok: false, grund: `le sous-onglet ${seg === 0 ? "« Meine Anfragen »" : "« Neue Anfrage »"} (bouton ${seg + 1} de .kf-bereich .seg2.wide) est introuvable en ${segOk.s} s${segOk.laedt ? " (l ecran de chargement etait encore la)" : ""}` };
  await warten(900);
  return { ok: true, mitarbeiter: d.mitarbeiter };
}

/** Depose une demande par la modale AntragModal et RELIT sa ligne.
 *  `remplir` recoit la page et pose les champs propres au type. */
async function antragStellen(page, o, { anker, icone, marque, remplir }) {
  const d = await maDepart(page, o, MA_TAB.antr, "Anträge");
  if (!d.ok) return { statut: "BLOCKED", grund: d.grund };
  // La grille avant tout : une recette precedente a pu laisser l onglet dans
  // le sous-ecran Kraftstoff, ou l ecran peut n etre pas encore monte.
  // 24.09.2026 : meme regle que `kraftstoffBereich` (ecran de chargement hors
  // delai, onglet reclique, UN rechargement en dernier recours).
  const grundriss = await antraegeGrundriss(page, 20, { tabIdx: MA_TAB.antr, neuLaden: true });
  if (!grundriss.ok) return { statut: "BLOCKED", grund: grundriss.grund };

  // Le rejeu : la ligne portant NOTRE marque existe-t-elle deja ?
  //
  // UNE ABSENCE SE MESURE DEUX FOIS. `antraegeZeilen` rend `[]` aussi bien
  // pour une liste vide que pour une liste pas encore montee (l ecran rend
  // `<Empty>` tant que les demandes ne sont pas la). Croire la premiere
  // lecture ferait deposer une SECONDE demande sur les memes jours, que la
  // garde S25 refuserait. On relit donc une fois de plus avant de conclure a
  // l absence, et c est cette seconde lecture qui sert de base.
  let avant = await antraegeZeilen(page);
  let dejaLa = avant.find((z) => z.texte.includes(marque));
  if (!dejaLa) {
    await warten(1200);
    const encore = await antraegeZeilen(page);
    if (encore.length >= avant.length) avant = encore;
    dejaLa = avant.find((z) => z.texte.includes(marque));
  }
  if (dejaLa) {
    // La relecture d un depot d hier : la liste vient de `sGet("state:antraege")`,
    // qui sert la file locale avant le serveur (voir `ausstandUrteil`).
    const file = ausstandUrteil(await ausstandLesen(page, /state:antraege$/), `la demande « ${marque} » deja au dossier`, { nurGedient: true });
    if (file) return { statut: file.statut, lu: { wiedergelesen: true, zeile: dejaLa.texte.slice(0, 260), ausstand: file.ausstand }, grund: file.grund };
    return { statut: "PASS", lu: {
      wiedergelesen: true, zeile: dejaLa.texte.slice(0, 260), pastille: dejaLa.chip,
      pastille_klasse: dejaLa.chipKlasse,
      hinweis: "la demande portant la marque de cette recette etait deja au dossier : un lauf precedent l a deposee, celui-ci la relit sans en fabriquer une seconde",
    } };
  }

  // L ETAT DE LA PORTE SE LIT AVANT DE LA POUSSER. `klickIcone` (module
  // partage) ne regarde pas `disabled` : il clique et rend `true`. Sur une vue
  // empruntee les trois portes 🏖 🤒 💬 portent `disabled` (n°303) — le clic
  // ne fait rien, la modale ne s ouvre pas, et le geste accusait l app d une
  // panne la ou la regle avait justement fonctionne. La fiche le dit en toutes
  // lettres : « Vue empruntee : bouton inerte ».
  const boutons = await page.evaluate(() => [...document.querySelectorAll(".antr-btns button")]
    .map((b) => ({ texte: String(b.innerText || "").replace(/\s+/g, " ").trim(), aus: !!b.disabled, titel: String(b.title || "") })));
  const porteEtat = boutons.find((b) => b.texte.includes(icone)) || null;
  if (!porteEtat) return { statut: "BLOCKED", lu: { boutons }, grund: `aucune porte « ${icone} » dans .antr-btns de l ecran Anträge` };
  if (porteEtat.aus) {
    return { statut: "BLOCKED", lu: { boutons, porte: porteEtat },
      grund: `la porte « ${icone} » est DESARMEE (disabled)${porteEtat.titel ? ` — l ecran dit : « ${porteEtat.titel} »` : ""} : vue empruntee, le depot n est pas offert a ce lecteur` };
  }
  const porte = await klickIcone(page, ".antr-btns", icone);
  if (!porte) {
    return { statut: "BLOCKED", lu: { boutons }, grund: `aucune porte « ${icone} » armee dans .antr-btns de l ecran Anträge` };
  }
  // ------------------------------------------------------------
  //  LA MODALE, ET NON UNE BOITE. `.modal-bg .modal` attrape AUSSI la boite
  //  de confirmation, qui est litteralement `div.modal.frage-box` : depuis
  //  que la maison en pose de nouvelles la ou le clic agissait directement,
  //  une boite ouverte satisferait cette attente, et le « Senden » qui suit
  //  tomberait sur le OUI d un geste destructeur. On attend donc la modale
  //  SANS la classe de la boite ; et si c est une boite qui s est mise en
  //  travers de la porte, on la remplit, on la valide, et on attend la vraie
  //  modale derriere elle. Un bouton qui reste ferme apres remplissage est
  //  un FAIT rapporte, jamais un obstacle contourne.
  // ------------------------------------------------------------
  let vorfrage = null;
  let modalLa = await bis(page, () => (document.querySelector(".modal-bg .modal:not(.frage-box)") ? { ok: true } : null), 8);
  if (!modalLa || !modalLa.ok) {
    const box = await frageBeantworten(page, `${marque} · Porte ${icone}`, 4);
    if (!box.keine) {
      vorfrage = box;
      if (!box.ok) return { statut: "FAIL", lu: { frage: box.lu || null }, grund: box.grund };
      modalLa = await bis(page, () => (document.querySelector(".modal-bg .modal:not(.frage-box)") ? { ok: true } : null), 8);
    }
  }
  if (!modalLa || !modalLa.ok) {
    return { statut: "FAIL", lu: vorfrage ? { frage: vorfrage } : undefined,
      grund: `la porte « ${icone} » a ete cliquee mais aucune modale (.modal-bg .modal, hors boite de confirmation) ne s est ouverte` };
  }

  // `remplir` recoit les lignes DEJA MESUREES (deux lectures) : le choix du
  // jour libre ne se refait pas sur une liste qui pourrait ne pas etre montee.
  const pose = await remplir(page, avant);
  if (pose && pose.grund) return { statut: "FAIL", lu: pose, grund: pose.grund };

  // La pile des toasts AVANT le geste : un « err » vit neuf secondes, celui du
  // geste precedent serait encore la. Un refus ne compte que s il est NEUF.
  const errToasts = (p) => p.evaluate(() => [...document.querySelectorAll('[data-testid="toast"][data-typ="err"]')]
    .map((t) => String(t.innerText || "").replace(/\s+/g, " ").trim()));
  const toastsVorher = (await errToasts(page)).join(" | ");

  // `modalSenden` (module partage) vise `.modal .m-actions button.btn-prim` —
  // le meme selecteur que le OUI de la boite. Si une boite est a l ecran au
  // moment de l envoi, on ne pousse RIEN : on le dit. Ecraser ce doute, ce
  // serait valider a l aveugle le geste destructeur de quelqu un d autre.
  const boiteAvant = await frageLesen(page);
  if (boiteAvant) {
    return { statut: "FAIL", lu: { frage: boiteAvant },
      grund: `une boite de confirmation « ${boiteAvant.titel} » est ouverte par-dessus la modale au moment de l envoi : « Senden » (.m-actions button.btn-prim) tomberait sur SON bouton, la recette s en abstient` };
  }
  const envoye = await modalSenden(page);
  if (!envoye) return { statut: "FAIL", grund: "le bouton d envoi (.m-actions button.btn-prim) de la modale est absent ou ferme" };
  // Une boite POSTERIEURE a l envoi (la maison en ajoute la ou le clic
  // agissait directement) : elle est remplie avec la marque, validee, et le
  // depot se relit ensuite comme avant.
  const nachfrage = await frageBeantworten(page, `${marque} · Senden`, 3);
  if (!nachfrage.keine && !nachfrage.ok) {
    return { statut: "FAIL", lu: { frage: nachfrage.lu || null }, grund: nachfrage.grund };
  }

  // Doctrine 1 : on mesure l EFFET. Un refus laisse la modale OUVERTE avec son
  // mot ; un depot accepte la referme et la ligne parait dans la liste.
  //
  // LE REFUS PARLE PAR DEUX BOUCHES, ET LA PLUS IMPORTANTE EST DEHORS. Le
  // `[role="alert"]` de la modale ne porte que ses controles LOCAUX (date vide,
  // montant vide). Les trois refus qui comptent ici — forme de la date (S23),
  // chevauchement (S25), refus de la porte — sortent par un TOAST, rendu hors
  // de `.modal-bg` dans `.toasts` et marque `data-testid="toast" data-typ="err"`.
  // Ne lire que la modale faisait attendre 25 s puis rendre FAIL « sans refus
  // lisible », alors que le motif exact, avec la periode en conflit, etait a
  // l ecran.
  const conclusion = await bis(page, (vorher) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    // Hors boite de confirmation : `.modal-bg .modal` l attrape aussi, et une
    // boite ouverte ailleurs ferait lire « la modale est encore ouverte » sur
    // un depot pourtant abouti.
    const modal = document.querySelector(".modal-bg .modal:not(.frage-box)");
    const pile = [...document.querySelectorAll('[data-testid="toast"][data-typ="err"]')].map((t) => n(t.innerText));
    const neuf = pile.length && pile.join(" | ") !== vorher;
    if (neuf) return { ferme: !modal, refus: pile[pile.length - 1], quelle: "toast" };
    if (!modal) return { ferme: true };
    const f = modal.querySelector('[role="alert"]');
    return f ? { ferme: false, refus: n(f.innerText), quelle: "modale" } : null;
  }, 25, 400, toastsVorher);
  if (!conclusion) return { statut: "FAIL", grund: "la modale reste ouverte 25 s apres « Senden », sans refus lisible ni dans la modale ni dans la pile des toasts" };
  if (conclusion.refus) {
    // Un mois clos, un droit retire, une periode deja posee : dans les trois
    // cas la maison a raison et c est la PRECONDITION de la recette qui
    // manque — BLOCKED, pas FAIL. Le chevauchement se reconnait sans passer
    // par un mot traduit : son gabarit pose la periode en conflit devant la
    // phrase (« 02.11.26 — … », `ueberschneidungZeitraum`).
    const chevauchement = /\d{2}\.\d{2}\.\d{2}/.test(conclusion.refus);
    const bloquant = chevauchement || /Monat|abgeschlossen|gesperrt/i.test(conclusion.refus);
    return { statut: bloquant ? "BLOCKED" : "FAIL", lu: { ...conclusion, ueberschneidung: chevauchement },
      grund: `l ecran refuse le depot : « ${conclusion.refus} »` };
  }
  const toast = await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')].map((t) => String(t.innerText || "").replace(/\s+/g, " ").trim()));

  // La RELECTURE : la ligne, sa pastille, dans la liste de SES demandes.
  const fin = Date.now() + 30000;
  let zeilen = [], ligne = null;
  for (;;) {
    zeilen = await antraegeZeilen(page);
    ligne = zeilen.find((z) => z.texte.includes(marque)) || null;
    if (ligne || Date.now() > fin) break;
    await warten(1000);
  }
  if (!ligne) {
    return { statut: "FAIL", lu: { zeilen: zeilen.map((z) => z.texte.slice(0, 160)).slice(0, 10), toast },
      grund: `la modale s est fermee mais aucune ligne de .antr-list ne porte « ${marque} » apres 30 s` };
  }
  const pastilleOk = /eingereicht/i.test(ligne.chipKlasse);
  const luLigne = {
    zeile: ligne.texte.slice(0, 260), pastille: ligne.chip, pastille_klasse: ligne.chipKlasse,
    icone_de_la_ligne: ligne.texte.includes(icone), toast, anker,
  };
  if (!pastilleOk) {
    return { statut: "FAIL", lu: luLigne, grund: `la ligne existe mais sa pastille n est pas « eingereicht » (classe lue : « ${ligne.chipKlasse} »)` };
  }
  // 24.09.2026 (contre-verification) — LA LIGNE EST L ETAT REACT, PAS LE
  // SERVEUR. `setAntraege` (App.jsx) pose l etat AVANT `spiegelSchreiben` ;
  // sur un 403 la porte rend `ok:false` et `submit` referme la modale SANS
  // toast (`if(!tor.ok||tor.doppelt){setModal(null);return;}`) : la ligne
  // orange reste a l ecran pour une demande que le serveur a refusee. On
  // attend que l ecriture soit reglee, puis on lit la file locale de SA cle.
  const ruhe = await schreibRuhe(page, ANTWORT_S);
  if (!ruhe.ok) {
    return { statut: "BLOCKED", lu: { ...luLigne, schreibungen: ruhe },
      grund: `la ligne « ${marque} » s affiche, mais la page a encore ${ruhe.inFlight} ecriture(s) en vol apres ${ANTWORT_S} s : le serveur n a pas encore repondu` };
  }
  const file = ausstandUrteil(await ausstandLesen(page, /state:antraege$/), `la demande « ${marque} »`);
  if (file) return { statut: file.statut, lu: { ...luLigne, ausstand: file.ausstand }, grund: file.grund };
  return { statut: "PASS", lu: luLigne, grund: "" };
}

/** Une date libre : le premier jour candidat qu aucune ligne d Antrag du
 *  Mitarbeiter ne porte deja (la garde S25 refuse un jour compte deux fois,
 *  et le refus ne se soigne pas en insistant). */
function freierTag(zeilen, ab, tage = 20) {
  const texte = (zeilen || []).map((z) => z.texte).join(" ");
  const d = new Date(ab + "T12:00:00Z");
  for (let i = 0; i < tage; i++) {
    const iso = new Date(d.getTime() + i * 86400000).toISOString().slice(0, 10);
    const jour = new Date(iso + "T12:00:00Z").getUTCDay();
    if (jour === 0 || jour === 6) continue;
    if (!texte.includes(iso)) return iso;
  }
  return null;
}

// ============================================================
//  23.09.2026 · LES SEMENCES KRAFTSTOFF : TROIS MARQUES, UNE ANCRE, UN SEMOIR.
//
//  Le Leitstand (be/kraftstoff-1.mjs) ne decide que des Anfragen qu un
//  Mitarbeiter a deposees sous une marque de CHAINE, et chaque consommateur
//  ne lit que la sienne (jamais « la premiere carte », jamais une carte de la
//  campagne) :
//    « BE-KS1-B »  la demande que CETTE ancre prouve. Aucun geste du Leitstand
//                  ne la touche : elle reste « eingereicht ».
//    « BE-KS1-A »  la chaine « accepter » : annehmen, freigabe-korrigieren
//                  (0 → 1 → 0 €), le Tankbeleg (ancre suivante, sur CETTE
//                  marque), tankbeleg-pruefen, pruefung-wieder-oeffnen, erinnern.
//    « BE-KS1-R »  la chaine « refuser puis rouvrir », qui se rend l objet a
//                  tour de role (eingereicht, abgelehnt, eingereicht).
//  B se depose ici. A et R se deposent par le semoir `SAAT["kraftstoff-saat"]`
//  (fin de fichier) : pourquoi pas dans l ancre, voir son en-tete.
//
//  TOUTES PAR « 📦 Material abholen », A ZERO KILOMETRE. Depart, arrivee et
//  detour sont le point de depart du Mitarbeiter : `schaetzeRoute` rend 0 km,
//  `betragVorschlag` 0,00 €, et le Leitstand libere 0 € (la garde de
//  `annehmen` admet `betrag >= 0`, n°108). Aucun euro ne bouge ; aucune
//  Baustelle de la campagne n est rattachee (`belegAutoZuordnen` rend null
//  sans Schicht) ; le mois de l Anfrage est celui de l horloge de la page
//  (`monatDerAnfrage` retombe sur `createdAt`), celui que le Vorspiel du
//  conducteur rouvre en tete de tour. Une Besonderheit porte sa marque dans
//  `.kf-item-g`, rendu des DEUX cotes (« Meine Anfragen » et la carte de
//  transaction du volet Belege) : elle se relit d un tour a l autre, sans
//  souvenir de processus.
// ============================================================
const KS_ANKER = "mitarbeiter-kraftstoff-anfrage";
/** La marque d une chaine : « BE2609 mitarbeiter-kraftstoff-anfrage · BE-KS1-A ». */
const KS_MARKE = (kette) => `${MARQUE(KS_ANKER)} · BE-KS1-${kette}`;
/** Les chaines que le semoir depose. Une quatrieme, « V » (une transaktion qui
 *  ne recoit JAMAIS de Tankbeleg, pour la paire Belegverlust), se declare ici
 *  d un mot : be/kraftstoff-1.mjs la prefere des qu elle existe.
 *
 *  24.09.2026 — DEUX CHAINES POUR LA GF (be/gf-2.mjs). Au tour 4,
 *  chefin-fuel-annehmen et chefin-fuel-ablehnen restaient BLOCKED : les seules
 *  Anfragen « eingereicht » du monde tiennent a des Schichten de SEPTEMBRE,
 *  mois clos par la campagne. Meme forme que A/R/V (0 km, 0 €, mois de
 *  l horloge), deux marques de plus :
 *    « BE-KS1-GA »  que la chefin ACCEPTE (chefin-fuel-annehmen) — la Freigabe
 *                   a 0 € ne se rouvre pas : la transaction « Beleg fehlt »
 *                   reste, objet de cette chaine, qu aucun geste A/R/V ne vise ;
 *    « BE-KS1-GR »  qu elle REFUSE puis ROUVRE (chefin-fuel-ablehnen) : la
 *                   semence revient « eingereicht ».
 *  Le jeton entier distingue les chaines des deux cotes : `karteTraegt` compare
 *  la marque COMPLETE (« … · BE-KS1-A » n est pas dans « … · BE-KS1-GA »), et
 *  kraftstoff-1 comme gf-2 exigent `(?![\w-])` apres le jeton.
 *
 *  24.09.2026, 14 h — DECISION DE LE PROPRIÉTAIRE (reco n°⑨ de Gate Sweep) : LA
 *  SEMENCE PORTE UN JUSTIFICATIF. Sans piece, la garde du Leitstand
 *  (`dateiGeprueft`, LeitstandAnfragen.jsx l.77) est levee d office et
 *  « ✓ Annehmen » ne prouve rien d elle. Chaque semence part desormais avec un
 *  PNG de 1 px ecrit dans le dossier temporaire (`pngEcrire`, nom
 *  « be2609-ks1-<chaine>-beleg-… »), choisi a l etape ⑤ et RELU au
 *  recapitulatif avant l envoi. Et comme « Meine Anfragen » ne montre pas les
 *  pieces d une Anfrage (MeineAnfragen.jsx : seules celles du Tankbeleg), la
 *  semence porteuse se reconnait a sa MARQUE DE GENERATION :
 *  « … · BE-KS1-<chaine>-BELEG » (`ksSaatMarke`, contrat ./_ks-beleg.mjs). Les
 *  semences nues d avant (« … · BE-KS1-A ») ne sont plus visees par personne.
 *  La marque « B » de l ancre, qu aucun Leitstand ne decide, reste celle
 *  d avant (`KS_MARKE("B")`). */
const SAAT_KETTEN = KS_SAAT_KETTEN;   // 23.09 : « V » ; 24.09 : « GA » et « GR » pour la GF (gf-2) ; 24.09, 14 h : la generation « -BELEG »

/** Le Vorschlag du recapitulatif (`.kf-vorschlag .kf-vv`) : un nombre, ou
 *  null tant que la route n est pas calculee (et pour toujours hors ligne). */
const vorschlagLesen = (page) => page.evaluate(() => {
  const el = document.querySelector(".kfs-body .kf-vorschlag .kf-vv");
  if (!el) return { da: false, wert: null, text: null };
  const t = String(el.innerText || "").replace(/\s+/g, " ").trim();
  const m = t.replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
  const wert = m ? Number(m[1].replace(/\./g, "").replace(",", ".")) : null;
  return { da: true, wert: Number.isFinite(wert) ? wert : null, text: t };
});

/** Le brouillon du stepper (S50) vit dans localStorage : on le releve avant
 *  le premier depot, on l ote avant CHAQUE depot (le stepper repart sinon a
 *  l etape deja atteinte), et l appelant le REPOSE dans son `finally`. */
const entwurfLesen = (page, k) => page.evaluate((k) => { try { return localStorage.getItem(k); } catch { return null; } }, k).catch(() => null);
const entwurfOeter = (page, k) => page.evaluate((k) => { try { localStorage.removeItem(k); } catch { /* indisponible */ } }, k).catch(() => {});
const entwurfSetzen = (page, k, v) => page.evaluate(({ k, v }) => {
  try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch { return false; }
}, { k, v }).catch(() => false);

/** 24.09.2026 (contre-verification) — REMETTRE CE QUI ETAIT LA, ET SEULEMENT
 *  CELA. Le stepper ecrit sa cle des le montage et la reecrit apres chaque
 *  envoi (brouillon vide + clientRequestId neuf), et un envoi REFUSE laisse
 *  le brouillon de la recette a l etape ⑤, marque « BE2609 … ». Le tour
 *  suivant le « trouvait » (tour 4 : `entwurf.gefunden: true`) et le
 *  REPOSAIT : le reste d un tour de la recette etait rendu au Mitarbeiter
 *  comme son brouillon, et reviendrait a chaque tour. Un brouillon qui porte
 *  la marque de ce lot est donc ote, pas repose ; sans brouillon trouve, la
 *  cle est otee (c est l etat trouve). Seul le brouillon du Mitarbeiter est
 *  repose. */
async function entwurfZurueck(page, k, alt) {
  if (!k) return { wiederhergestellt: null };
  const eigenerRest = alt != null && String(alt).includes(MARQUE(KS_ANKER));
  if (alt != null && !eigenerRest) return { wiederhergestellt: await entwurfSetzen(page, k, alt) };
  await entwurfOeter(page, k);
  return { wiederhergestellt: (await entwurfLesen(page, k)) == null, geloescht: true, eigenerRest };
}

/** UN depot par le stepper, sous `marque`, relu SANS recharger.
 *
 *  `beleg` (24.09.2026, decision de le propriétaire) : l etiquette du justificatif
 *  que la semence PORTE (`ksBelegEtikett`). Le fichier est ecrit dans le
 *  dossier temporaire, choisi a l etape ⑤ par le champ de la maison
 *  (`.kfs-upl input[type=file]`, KraftstoffAnfrage.jsx), relu dans la liste
 *  des pieces (`.kfs-upok`, « 📎 <nom> ») et RELU ENCORE juste avant
 *  « ⛽ Anfrage senden » : sans lui, rien ne part.
 *
 *  Rend { ok:true, neue, weg, recap, marqueAuRecap, porte, beleg } ou
 *  { ok:false, statut, lu, grund }. Le rechargement de preuve est fait UNE
 *  fois par l appelant, apres tous ses depots (`ksNachNeuladen`) : deux
 *  depots ne font pas deux rechargements. */
async function ksAnfrageStellen(page, o, { marque, startAdresse, entwurfCle, beleg = null }) {
  if (entwurfCle) await entwurfOeter(page, entwurfCle);
  const liste = await kraftstoffBereich(page, o, 0);
  if (!liste.ok) return { ok: false, statut: "BLOCKED", lu: liste.schirm || null, grund: liste.grund };
  await bis(page, listeGeladen, 45);
  const avant = await kfKarten(page);
  // 24.09.2026 — UNE SEMENCE NEUVE PEUT SUIVRE UNE SEMENCE DECIDEE DE LA MEME
  // CHAINE (`saatKetteFaellig`) : la carte neuve est celle qui fait monter le
  // compte des cartes marquees, jamais « la premiere qui porte la marque ».
  const vorherMarkiert = avant.filter((k) => karteTraegt(k, marque)).length;
  const zuNeu = await kraftstoffBereich(page, o, 1);
  if (!zuNeu.ok) return { ok: false, statut: "BLOCKED", grund: zuNeu.grund };

  // ① « 📦 Material abholen », jamais une Schicht : voir l en-tete des semences.
  const weg = {};
  const opt = await bis(page, () => {
    const b = [...document.querySelectorAll(".kfs-opts .kfs-opt")].find((x) => String(x.innerText || "").includes("📦"));
    if (!b || b.disabled) return null;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, 20);
  if (!opt || !opt.ok) return { ok: false, statut: "BLOCKED", grund: "l etape ① n offre pas la tuile « 📦 Material abholen » (.kfs-opts .kfs-opt) en 20 s" };
  await warten(400);
  const grund = `Material abholen · ${marque}`;
  const grundPose = await page.evaluate((txt) => {
    const ta = document.querySelector(".kfs-body textarea.ta");
    if (!ta) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    ta.focus(); setter.call(ta, txt);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, grund);
  if (!grundPose) return { ok: false, statut: "FAIL", grund: "le motif de la Besonderheit (Pflicht) n a pas de champ a l etape ①" };
  weg.etape1 = { art: "Besonderheit", grund };
  await warten(300);
  const w1 = await kfsWeiter(page, 1);
  if (!w1.ok) return { ok: false, statut: "FAIL", lu: { weg, w1 }, grund: `l etape ① ne se ferme pas : ${w1.errbox || "le stepper n avance pas et l ecran ne dit rien"}` };

  // ② Depart = arrivee : zero kilometre, deux adresses exactes du sol.
  await kfsFeld(page, 0, startAdresse);
  await kfsFeld(page, 1, startAdresse);
  await warten(500);
  const w2 = await kfsWeiter(page, 2);
  if (!w2.ok) return { ok: false, statut: "FAIL", lu: { weg, start: startAdresse, w2 }, grund: `l etape ② Start/Ziel est refusee : ${w2.errbox || "le stepper n avance pas"}` };
  weg.etape2 = { start: startAdresse, ziel: startAdresse };

  // ③ Un detour AU MEME POINT : il porte la marque une seconde fois
  //    (`.kf-pt.umweg em`) et `umwegMehrKm` le compte 0 km.
  const ajout = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".kfs-body button.btn-ghost.sm")].find((x) => String(x.innerText || "").includes("+"));
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (ajout) {
    await warten(400);
    const posee = await page.evaluate(({ adr, grund }) => {
      const u = document.querySelector(".kfs-umweg");
      if (!u) return false;
      const champs = [...u.querySelectorAll("input.inp")];
      if (champs.length < 2) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      const pose = (el, v) => { el.focus(); setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); el.blur(); };
      pose(champs[0], adr); pose(champs[1], grund);
      return true;
    }, { adr: startAdresse, grund: marque });
    if (!posee) return { ok: false, statut: "FAIL", lu: { weg }, grund: "le detour a ete ajoute mais ses deux champs (adresse, motif) sont introuvables a l etape ③" };
    weg.etape3 = { umweg: startAdresse, grund: marque };
    await warten(600);
  } else {
    weg.etape3 = { grund: "le bouton « + Umweg hinzufügen » est absent : la marque ne vit que dans la Besonderheit (.kf-item-g)" };
  }
  const w3 = await kfsWeiter(page, 3);
  if (!w3.ok) return { ok: false, statut: "FAIL", lu: { weg, w3 }, grund: `l etape ③ Umwege est refusee : ${w3.errbox || "le stepper n avance pas"}` };

  // ④ Fahrzeug : l etoile d office, sinon la premiere ligne non bloquee.
  const fz0 = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const on = document.querySelector(".kfs-body .kfs-schicht.on");
    const sperre = document.querySelector(".kfs-body .okrow.warte");
    return { gewaehlt: on ? n(on.innerText).slice(0, 120) : null,
      sperre: sperre ? n(sperre.innerText).slice(0, 160) : null,
      angeboten: [...document.querySelectorAll(".kfs-body .kfs-schicht")].map((b, i) => ({ i, texte: n(b.innerText).slice(0, 100), aus: !!b.disabled })) };
  });
  if (fz0.sperre) return { ok: false, statut: "BLOCKED", lu: { weg, fz0 }, grund: `l etape ④ refuse le vehicule (TÜV) : ${fz0.sperre}` };
  let fz = fz0;
  if (!fz.gewaehlt) {
    const libre = fz0.angeboten.find((x) => !x.aus && !x.texte.includes("⛔"));
    if (libre) {
      await page.evaluate((i) => {
        const b = [...document.querySelectorAll(".kfs-body .kfs-schicht")][i];
        if (b && !b.disabled) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
      }, libre.i);
      await warten(600);
      fz = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const on = document.querySelector(".kfs-body .kfs-schicht.on");
        return { gewaehlt: on ? n(on.innerText).slice(0, 120) : null };
      });
    }
  }
  weg.etape4 = { fahrzeug: fz.gewaehlt || "(aucun vehicule choisi : le type seul suffit, la porte l accepte)" };
  const w4 = await kfsWeiter(page, 4);
  if (!w4.ok) return { ok: false, statut: "FAIL", lu: { weg, w4 }, grund: `l etape ④ Fahrzeug est refusee : ${w4.errbox || "le stepper n avance pas"}` };

  // ⑤ Recapitulatif : il relit ce qu on a pose, AVANT l envoi.
  const recap = await bis(page, () => {
    const r = document.querySelector(".kfs-recap");
    if (!r) return null;
    return { ok: true, texte: String(r.innerText || "").replace(/\s+/g, " ").trim().slice(0, 500) };
  }, 20);
  if (!recap || !recap.ok) return { ok: false, statut: "FAIL", lu: { weg }, grund: "l etape ⑤ ne rend aucun recapitulatif (.kfs-recap)" };
  const marqueAuRecap = recap.texte.includes(marque);
  // 24.09.2026 (contre-verification) — SANS LA MARQUE, RIEN NE PART. Le motif
  // de la Besonderheit est rendu au recapitulatif (`.kf-v`,
  // KraftstoffAnfrage.jsx) : s il n y est pas, l ecran ne redit pas ce qui a
  // ete tape, et une Anfrage envoyee quand meme ne se reconnaitrait plus. Le
  // repli « une carte de plus qu avant » prenait alors `karten[0]` — une
  // carte sans marque, eventuellement de la campagne — et un rejeu deposait
  // une seconde demande. Il est retire.
  if (!marqueAuRecap) {
    return { ok: false, statut: "FAIL", lu: { weg, recap: recap.texte },
      grund: `le recapitulatif ne redit pas la marque « ${marque} » tapee a l etape ① : envoyer poserait une Anfrage que ni la relecture ni un rejeu ne reconnaitraient. Rien n a ete envoye` };
  }

  // ⑤ bis — 24.09.2026 : LE JUSTIFICATIF DE LA SEMENCE. Le champ est cache
  // (`display:none`) derriere « 📎 Dokument anhängen (optional) » : on lui
  // donne le fichier par le pilote (`uploadFile`, comme le Tankbeleg de
  // l ancre voisine), puis on attend le FAIT : son nom dans la liste des
  // pieces de l etape (`dateiWaehlen` passe par `prepFile`, asynchrone). Un
  // refus du choix (« Datei zu groß », « Höchstens 10 Dokumente ») ne vit que
  // dans un toast `err` : il est cite.
  let belegLu = null;
  const belegPruefen = (nom) => page.evaluate((nom) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const liste = [...document.querySelectorAll(".kfs-body .kfs-upl .kfs-upok")].map((x) => n(x.innerText));
    return { da: liste.some((t) => t.includes(nom)), liste };
  }, nom).catch(() => ({ da: false, liste: [] }));
  if (beleg) {
    const datei = pngEcrire(beleg);
    const nom = basename(datei);
    const eingabe = await page.$(".kfs-body .kfs-upl input[type=file]");
    if (!eingabe) {
      return { ok: false, statut: "BLOCKED", lu: { weg, recap: recap.texte },
        grund: "l etape ⑤ ne porte aucun champ de piece jointe (.kfs-upl input[type=file], KraftstoffAnfrage.jsx « Dokument anhängen ») : la semence ne peut pas porter son justificatif (decision du 24.09). Rien n a ete envoye" };
    }
    await toastsHorchen(page);
    await toastsHolen(page);
    await eingabe.uploadFile(datei);
    const t0 = Date.now();
    let vu = null;
    const refus = [];
    for (;;) {
      vu = await belegPruefen(nom);
      if (vu.da) break;
      refus.push(...(await toastsHolen(page).catch(() => [])).filter((t) => t.typ === "err"));
      if (refus.length || Date.now() - t0 > ANTWORT_S * 1000) break;
      await warten(500);
    }
    if (!vu.da) {
      return { ok: false, statut: "FAIL", lu: { weg, datei: nom, liste: vu.liste, toasts: refus.map((t) => t.text) },
        grund: refus.length
          ? `le justificatif « ${nom} » est refuse a l etape ⑤ : « ${refus[0].text} » (toast data-typ=err). Rien n a ete envoye`
          : `le justificatif « ${nom} » choisi a l etape ⑤ ne parait pas dans la liste des pieces (.kfs-upok) en ${ANTWORT_S} s. Rien n a ete envoye` };
    }
    belegLu = { datei: nom, relu_etape5: vu.liste, attente_s: Math.round((Date.now() - t0) / 1000) };
    weg.beleg = belegLu;
  }

  // LE VORSCHLAG DOIT ETRE NUL. Il se calcule apres l entree dans l etape
  // (`schaetzeRoute`, en ligne). « — » APRES le calcul veut dire « aucune
  // route calculee » : le Leitstand liberera 0 € quand meme. Un montant NON
  // NUL arrete tout AVANT l envoi : la semence ne partirait pas a 0 €, et de
  // l argent bougerait.
  // 24.09.2026 (contre-verification) : 240 s, pas 60. Pendant le calcul
  // `.kf-vv` porte aussi « — » ; envoyer a ce moment enregistre une Anfrage
  // SANS km (`route` nul) que l ecran nomme « Berechnung folgt (offline
  // eingereicht) » alors que la page est en ligne — c est ce que porte la
  // carte BE-KS1 du tour 4 (recap « KM wird berechnet … »). Geocodage et
  // route passent par Nominatim et OSRM, trois adresses : sous le balayage
  // une minute ne suffit pas.
  let vs = null;
  const vsFin = Date.now() + ANTWORT_S * 1000;
  for (;;) {
    vs = await vorschlagLesen(page).catch(() => null);
    if ((vs && vs.wert != null) || Date.now() > vsFin) break;
    await warten(1000);
  }
  weg.vorschlag = vs;
  if (vs && vs.wert != null && Math.abs(vs.wert) >= 0.005)
    return { ok: false, statut: "BLOCKED", lu: { weg, recap: recap.texte },
      grund: `le recapitulatif annonce un Vorschlag de « ${vs.text} » alors que depart, arrivee et detour sont la meme adresse (« ${startAdresse} ») : la semence ne partirait pas a 0 €. Rien n a ete envoye` };

  // SANS LE JUSTIFICATIF, RIEN NE PART (24.09.2026). Les pieces vivent dans
  // l etat du composant, pas dans le brouillon : on les relit a l instant du
  // clic, apres les 240 s du Vorschlag.
  if (belegLu) {
    const encore = await belegPruefen(belegLu.datei);
    if (!encore.da) {
      return { ok: false, statut: "FAIL", lu: { weg, liste: encore.liste },
        grund: `le justificatif « ${belegLu.datei} », relu a l etape ⑤, n est plus dans la liste des pieces au moment d envoyer : la semence partirait nue. Rien n a ete envoye` };
    }
    belegLu.relu_avant_envoi = encore.liste;
  }

  // LA REPONSE DE LA PORTE SE GUETTE AVANT LE CLIC (voir l ancre du 23.09,
  // tour 3) : un refus du magasin ne vit que dans un toast `err`, le oui
  // remonte « Meine Anfragen ». Chaque sonde est bornee a `.kf-bereich`.
  // Avec une piece, `senden` l enregistre D ABORD (`saveFile`, qui la relit
  // au serveur, files.js l.17-23) : un echec leve et passe par ce meme toast.
  await toastsHorchen(page);
  await toastsHolen(page);
  const envoye = await page.evaluate(() => {
    const b = document.querySelector(".kfs-body .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!envoye) return { ok: false, statut: "FAIL", lu: { weg, recap: recap.texte }, grund: "le bouton « ⛽ Anfrage senden » (.kfs-body .btn-prim) est absent ou desactive a l etape ⑤" };

  const t0 = Date.now();
  const toasts = [];
  let porte = null, ecran = null;
  for (;;) {
    toasts.push(...(await toastsHolen(page).catch(() => [])));
    const err = toasts.find((t) => t.typ === "err");
    if (err) { porte = { refus: err.text, quelle: "toast data-typ=err" }; break; }
    ecran = await page.evaluate(() => {
      const e = document.querySelector(".kf-bereich .errbox");
      const b = document.querySelector(".kfs-body .btn-prim");
      const dots = [...document.querySelectorAll(".kfs-dot")];
      const i = dots.findIndex((d) => d.classList.contains("on"));
      return {
        errbox: e ? String(e.innerText || "").replace(/\s+/g, " ").trim() : null,
        stepper: !!document.querySelector(".kfs-body"),
        stufe: i < 0 ? null : i + 1,
        liste: !!document.querySelector(".kf-bereich .kf-liste"),
        knopf_aus: b ? !!b.disabled : null,
      };
    }).catch(() => null);
    if (ecran && ecran.errbox) { porte = { refus: ecran.errbox, quelle: "errbox" }; break; }
    if (ecran && ecran.liste && !ecran.stepper) { porte = { ja: true }; break; }
    if (ecran && ecran.stepper && ecran.stufe != null && ecran.stufe < 5) {
      porte = { refus: `l ecran est revenu a l etape ${ecran.stufe} sans toast ni .errbox (renvoi muet de \`senden\`)`, quelle: "stepper" };
      break;
    }
    if (Date.now() - t0 > ANTWORT_S * 1000) break;
    await warten(700);
  }
  const antwortS = Math.round((Date.now() - t0) / 1000);
  const toastsLu = toasts.map((t) => `${t.typ}: ${t.text}`);
  if (!porte) {
    return { ok: false, statut: "FAIL", lu: { weg, toasts: toastsLu, ecran, attente_s: antwortS },
      grund: `la porte n a pas repondu ${ANTWORT_S} s apres « ⛽ Anfrage senden » : aucun toast d erreur, aucun .errbox, et « Meine Anfragen » n est pas revenue (etape ${(ecran && ecran.stufe) || "?"})` };
  }
  if (porte.refus) {
    const qui = porte.quelle === "errbox" ? "l ecran (.errbox)" : porte.quelle === "stepper" ? "l ecran (stepper)" : "le magasin (toast data-typ=err)";
    return { ok: false, statut: "FAIL", lu: { weg, refus: porte.refus, quelle: porte.quelle, toasts: toastsLu, attente_s: antwortS },
      grund: `l envoi de la semence « ${marque} » est refuse par ${qui} apres ${antwortS} s : « ${porte.refus} »` };
  }

  // La relecture SANS recharger, par element et jusqu a 240 s, PAR LA MARQUE.
  //
  // 24.09.2026 — UNE CARTE MARQUEE DE PLUS, JAMAIS « LA PREMIERE QUI PORTE LA
  // MARQUE ». Depuis que la chaine A (ou GA) peut recevoir une semence NEUVE
  // apres que la precedente a ete DECIDEE (`saatKetteFaellig`, ./_ks-beleg.mjs
  // regle ④), deux cartes de la meme marque coexistent. `find` rendait alors la
  // plus ancienne — deja tranchee — et le depot se declarait FAIL « la pastille
  // n est pas orange » sur une carte qui n etait pas la sienne. On attend donc
  // que le COMPTE des cartes marquees MONTE, et la neuve est la seule
  // « eingereicht » (la regle ② n en laisse jamais deux ouvertes).
  let karten = [], markiert = [], neue = null;
  const fin = Date.now() + ANTWORT_S * 1000;
  for (;;) {
    karten = await kfKarten(page);
    markiert = karten.filter((k) => karteTraegt(k, marque));
    if (markiert.length > vorherMarkiert || Date.now() > fin) break;
    await warten(1500);
  }
  if (!(markiert.length > vorherMarkiert)) {
    return { ok: false, statut: "FAIL", lu: { weg, toasts: toastsLu, antwort_s: antwortS, karten_vorher: avant.length, karten_nachher: karten.length, markiert_vorher: vorherMarkiert, markiert_nachher: markiert.length },
      grund: `la porte a repondu oui (« Meine Anfragen » est revenue apres ${antwortS} s) mais le nombre de cartes portant « ${marque} » n a pas monte (${vorherMarkiert} avant l envoi, ${markiert.length} apres ${ANTWORT_S} s ; ni en .kf-pt.umweg em, ni en .kf-item-g)` };
  }
  neue = markiert.find((k) => (k.status ? k.status === "eingereicht" : k.eingereicht)) || null;
  if (!neue) {
    return { ok: false, statut: "FAIL", lu: { weg, markiert: markiert.map((k) => ({ status: k.status, stempel: k.stempel, texte: k.texte.slice(0, 200) })) },
      grund: `une carte « ${marque} » de plus est bien parue, mais AUCUNE des ${markiert.length} n est « eingereicht » (statuts lus : ${markiert.map((k) => k.status || (k.eingereicht ? "orange" : "?")).join(", ")}) : le statut pose n est pas celui que la porte promet` };
  }
  return { ok: true, neue, weg, recap: recap.texte, marqueAuRecap, beleg: belegLu,
    markiert: { vorher: vorherMarkiert, nachher: markiert.length },
    porte: { antwort_s: antwortS, toasts: toastsLu } };
}

/** LE rechargement de preuve, une fois, apres tous les depots : la file videe
 *  d abord (on ne recharge jamais par-dessus une ecriture en vol), puis
 *  chaque marque doit se relire APRES lui, sinon React l affichait sans que
 *  le serveur l ait gardee. */
async function ksNachNeuladen(page, o, marken) {
  const schreibungen = await schreibungenAbwarten(page, ANTWORT_S);
  if (!schreibungen.ok) {
    return { ok: false, statut: "BLOCKED", schreibungen,
      grund: `la page a encore ${schreibungen.inFlight} ecriture(s) en vol apres ${ANTWORT_S} s (\`window.__josanInFlight\`) : la preuve apres rechargement couperait l ecriture. Rien n a ete recharge ; rejouer une fois la file videe (les marques font RELIRE, pas redeposer)` };
  }
  // 24.09.2026 (contre-verification) — LE RECHARGEMENT NE PROUVE RIEN SI LA
  // FILE LOCALE TIENT `state:fuelreq` : `uebersicht` lit par `sGet`, qui sert
  // la valeur en file avant celle du serveur, aussi apres le rechargement.
  // Toutes les ecritures sont reglees : une entree restee sur la cle dit que
  // la derniere n est pas au serveur. Le Leitstand (un AUTRE profil Chrome)
  // ne verrait pas ces semences, et la relecture de m01 les montrerait.
  //
  // 24.09.2026 (correcteur) — ET L INDEX DES FICHIERS AVEC ELLES. Le depot
  // d une piece (src/lib/files.js#saveFile) ecrit DEUX clefs : `file:<id>`
  // puis `state:fileindex` (`dateiIndexieren`). La premiere ne peut PAS
  // attendre en file — `ausstandMerken` sort d office sur `SPIEGEL_AUS`
  // (storage.js : `k.startsWith("file:")`), et chaque chemin d echec de `sSet`
  // JETTE pour une telle clef (« Datei nicht gesendet — kann nicht warten ») ;
  // `saveFile` la relit encore par `sGet`, qui ne sert aucun miroir pour elle.
  // Un justificatif qui n est pas au serveur fait donc lever `saveFile`, et
  // `senden` (KraftstoffAnfrage.jsx : `saveFile` AVANT `einreichen`) n envoie
  // rien : la semence n existe pas, et le depot le dit par son toast `err`.
  // La SECONDE, elle, est une clef `state:` ordinaire : elle peut rester en
  // file. Le binaire serait au serveur et sa ligne d index non — « un fichier
  // deja perdu » a la prochaine restauration, dit par l app elle-meme. On ne
  // rend donc pas PASS par-dessus : la file est relue sur les deux clefs.
  // Le motif reste ancre a la FIN, comme celui d avant : `echteKey` prefixe la
  // clef dans le monde demo (« demo:state:fileindex »).
  const file = ausstandUrteil(await ausstandLesen(page, /(?:state:fuelreq|state:fileindex)$/),
    `les Anfragen ${marken.map((m) => `« ${m} »`).join(", ")} et l index des justificatifs qu elles portent`);
  if (file) return { ok: false, statut: file.statut, schreibungen, ausstand: file.ausstand, grund: file.grund };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture suivante tranche */ }
  await tabbarDa(page, ANTWORT_S);   // 24.09.2026 : 240 s par element, pas 60
  const retour = await kraftstoffBereich(page, o, 0);
  if (!retour.ok) return { ok: false, statut: "BLOCKED", schreibungen, grund: `« Meine Anfragen » n a pas pu etre rouverte apres le rechargement : ${retour.grund}` };
  await bis(page, listeGeladen, 60);
  let gefunden = {};
  const fin = Date.now() + ANTWORT_S * 1000;
  for (;;) {
    const apres = await kfKarten(page);
    gefunden = Object.fromEntries(marken.map((m) => [m, apres.find((k) => karteTraegt(k, m)) || null]));
    if (marken.every((m) => gefunden[m]) || Date.now() > fin) break;
    await warten(1500);
  }
  const fehlen = marken.filter((m) => !gefunden[m]);
  if (fehlen.length) {
    return { ok: false, statut: "FAIL", schreibungen,
      gefunden: Object.fromEntries(Object.entries(gefunden).map(([m, k]) => [m, k ? k.texte : null])),
      grund: `apres le rechargement (${ANTWORT_S} s accordees), aucune carte ne porte ${fehlen.map((m) => `« ${m} »`).join(", ")} : le serveur n a pas garde ce que l ecran affichait avant lui` };
  }
  return { ok: true, schreibungen, gefunden };
}


export const GESTE = {
  // ============================================================
  //  S13 · Plan › Wecker laden (.ics) & Browser-Erinnerung
  //
  //  La fiche : deux boutons permanents en tete du Plan. « Wecker laden »
  //  fabrique un .ics (rappels a 3 jours, 1 jour, 2 h avant chaque Schicht,
  //  lib/woche.js#buildICS) et ne touche AUCUN magasin ; « Browser-Erinnerung »
  //  demande la permission du navigateur, purement locale.
  //
  //  COMMENT ON PROUVE LE PREMIER SANS TELECHARGER QUOI QUE CE SOIT.
  //  `downloadText` (lib/files.js) fabrique un Blob, pose un <a download>,
  //  le clique, puis revoque l URL 500 ms plus tard. On enveloppe donc
  //  HTMLAnchorElement.prototype.click le temps du geste : le telechargement
  //  n a pas lieu (rien n atterrit sur la machine), et le CONTENU du fichier
  //  est lu par un fetch lance dans le meme instant, avant la revocation.
  //  C est la seule mesure qui prouve le fait plutot que le clic : on relit
  //  VCALENDAR, les VEVENT et les trois TRIGGER que la fiche annonce, et on
  //  les JUGE — l enveloppe seule ne prouve rien, `buildICS` l ecrit meme sur
  //  zero Schicht (voir les deux assertions posees plus bas).
  //  L enveloppe est retiree dans tous les cas : une sonde qui laisse un
  //  prototype patche change le monde des gestes suivants.
  //
  //  LE SECOND N EST PAS UN FAIT D ECRAN QUAND LA PERMISSION EST « default ».
  //  `Notification.requestPermission()` ouvre alors une bulle du NAVIGATEUR,
  //  hors de la page, que rien ne peut relire ni refermer : on ne l appelle
  //  pas. On relit alors que la porte EST armee (bouton present, actif, avec
  //  son 🔕) et on le dit. Quand la permission est deja tranchee, le clic est
  //  sans bulle et l ecran se relit (classe `on`, libelle 🔔).
  // ============================================================
  "mitarbeiter-wecker": async (page, o, g) => {
    const d = await maDepart(page, o, MA_TAB.plan, "Plan");
    if (!d.ok) return { statut: "BLOCKED", grund: d.grund };

    // 24.09.2026 : premier ecran de l onglet, meme regle que la coquille
    // (l ecran de chargement ne compte pas dans les 12 s).
    const { wert: rang } = await bisNachLadeschirm(page, () => {
      const r = document.querySelector(".wecker-row");
      if (!r) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ics = r.querySelector(".btn-ics"), notif = r.querySelector(".btn-notif");
      return {
        ok: true,
        ics: !!ics, ics_texte: ics ? n(ics.innerText) : null, ics_aus: ics ? !!ics.disabled : null,
        notif: !!notif, notif_texte: notif ? n(notif.innerText) : null,
        notif_aus: notif ? !!notif.disabled : null, notif_an: notif ? notif.classList.contains("on") : null,
        erlaubnis: (typeof Notification === "undefined") ? "unsupported" : Notification.permission,
      };
    }, 12);
    if (!rang || !rang.ok) return { statut: "BLOCKED", grund: "la rangee des deux boutons (.wecker-row) est absente de l onglet Plan" };
    if (!rang.ics) return { statut: "BLOCKED", lu: rang, grund: "le bouton « Wecker laden (.ics) » (.btn-ics) est absent de .wecker-row" };
    if (rang.ics_aus) return { statut: "BLOCKED", lu: rang, grund: "le bouton .btn-ics est present mais desactive" };

    // ------------------------------------------------------------
    //  17.09.2026 — « Failed to fetch » : LA PORTE CSP, PAS LE FICHIER.
    //  Second tour : le fichier etait fabrique (nom relu, « Josan_Schichten_
    //  m01-jonas-weber.ics ») mais `fetch(blob:…)` echouait. La politique de
    //  la maison (public/_headers l.50) n autorise en `connect-src` que
    //  'self', Supabase, Nominatim, Photon et OSRM : un fetch vers `blob:` est
    //  refuse par le navigateur avant tout reseau — meme famille que le
    //  n°441 (`data:` refuse a la Vorschau). Ce n est pas un defaut de l app,
    //  c est l instrument qui passait par une porte fermee.
    //  On ne relit donc plus l URL : on garde l OBJET. `downloadText`
    //  (lib/files.js l.4) fait `URL.createObjectURL(blob)` puis `a.click()` ;
    //  on intercepte le premier pour retenir le Blob sous son URL, et le
    //  second pour ne rien ecrire sur la machine. La lecture passe par
    //  `Blob.text()` (a defaut FileReader) : aucune requete, aucune CSP, et la
    //  revocation de l URL 500 ms plus tard ne touche pas l objet retenu.
    // ------------------------------------------------------------
    let ics = null;
    try {
      await page.evaluate(() => {
        window.__beIcs = null;
        window.__beBlobs = {};
        if (!URL.__beOrigCreate) {
          URL.__beOrigCreate = URL.createObjectURL;
          URL.createObjectURL = function (obj) {
            const href = URL.__beOrigCreate.call(URL, obj);
            if (obj instanceof Blob) window.__beBlobs[href] = obj;
            return href;
          };
        }
        const proto = HTMLAnchorElement.prototype;
        if (!proto.__beOrigClick) {
          proto.__beOrigClick = proto.click;
          proto.click = function () {
            const href = String(this.href || "");
            if (this.download && href.startsWith("blob:")) {
              const blob = (window.__beBlobs || {})[href] || null;
              const info = { nom: this.download, typ: blob ? String(blob.type || "") : null, taille: blob ? blob.size : null, texte: null,
                leseFehler: blob ? null : "l URL blob: de l ancre n est passee par aucun URL.createObjectURL vu par la sonde" };
              window.__beIcs = info;
              if (blob) {
                const lire = (typeof blob.text === "function")
                  ? blob.text()
                  : new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result || "")); r.onerror = () => rej(r.error || new Error("FileReader")); r.readAsText(blob); });
                lire.then((t) => { info.texte = String(t || ""); info.taille = info.texte.length; })
                  .catch((e) => { info.leseFehler = String((e && e.message) || e); });
              }
              return undefined;
            }
            return proto.__beOrigClick.call(this);
          };
        }
      });
      const clique = await page.evaluate(() => {
        const b = document.querySelector(".wecker-row .btn-ics");
        if (!b || b.disabled) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      });
      if (!clique) return { statut: "FAIL", lu: rang, grund: "le bouton .btn-ics n a pas pu etre clique" };
      ics = await bis(page, () => {
        const i = window.__beIcs;
        if (!i) return null;
        if (i.texte == null && i.leseFehler == null) return null;
        return { nom: i.nom, typ: i.typ, taille: i.taille, leseFehler: i.leseFehler, tete: String(i.texte || "").slice(0, 400) };
      }, 20);
    } finally {
      // Les deux crochets sont retires, quel que soit le chemin de sortie :
      // une porte laissee armee retiendrait les Blobs de tout le reste du lauf.
      await page.evaluate(() => {
        const proto = HTMLAnchorElement.prototype;
        if (proto.__beOrigClick) { proto.click = proto.__beOrigClick; delete proto.__beOrigClick; }
        if (URL.__beOrigCreate) { URL.createObjectURL = URL.__beOrigCreate; delete URL.__beOrigCreate; }
        try { delete window.__beBlobs; } catch { window.__beBlobs = null; }
      }).catch(() => {});
    }
    if (!ics || (!ics.tete && !ics.leseFehler)) {
      return { statut: "FAIL", lu: { rang }, grund: "le clic sur « Wecker laden » n a fabrique aucun fichier a telecharger en 20 s" };
    }
    if (ics.leseFehler) return { statut: "FAIL", lu: ics, grund: `le fichier a ete fabrique mais n a pas pu etre relu : ${ics.leseFehler}` };
    // La fiche promet « un fichier .ics » et le code le nomme ainsi
    // (App.jsx l.14384 : `Josan_Schichten_<slug>.ics`, type « text/calendar »).
    // Le nom porte par l ancre `download` est un fait d ecran : on le juge.
    if (!/\.ics$/i.test(String(ics.nom || ""))) {
      return { statut: "FAIL", lu: ics, grund: `le fichier propose au telechargement ne s appelle pas « *.ics » mais « ${ics.nom || "(sans nom)"} »` };
    }

    const t = String(ics.tete || "");
    const calendrier = t.startsWith("BEGIN:VCALENDAR");
    // La tete ne porte que le debut du fichier : on relit les faits sur le
    // texte entier, cote page, sans le rapatrier en entier.
    const faits = await page.evaluate(() => {
      const s = String((window.__beIcs && window.__beIcs.texte) || "");
      return {
        vcalendar: s.startsWith("BEGIN:VCALENDAR"),
        vevents: (s.match(/BEGIN:VEVENT/g) || []).length,
        abgesagt: (s.match(/STATUS:CANCELLED/g) || []).length,
        trigger_3_tage: s.includes("TRIGGER:-P3D"),
        trigger_1_tag: s.includes("TRIGGER:-P1D"),
        trigger_2_stunden: s.includes("TRIGGER:-PT2H"),
        laenge: s.length,
      };
    }).catch(() => null);
    await page.evaluate(() => { try { delete window.__beIcs; } catch { window.__beIcs = null; } }).catch(() => {});

    const f = faits || { vcalendar: calendrier, vevents: 0, abgesagt: 0, trigger_3_tage: false, trigger_1_tag: false, trigger_2_stunden: false };
    if (!f.vcalendar) return { statut: "FAIL", lu: { ics, faits: f }, grund: "le fichier produit n est pas un calendrier (il ne commence pas par BEGIN:VCALENDAR)" };

    // ------------------------------------------------------------
    //  CE QUI EST LU DOIT ETRE JUGE, SINON CE N EST PAS UNE MESURE.
    //  `buildICS` (lib/woche.js) ecrit TOUJOURS l enveloppe VCALENDAR, meme
    //  quand la boucle sur les Einsaetze ne tourne pas une seule fois : juger
    //  la seule enveloppe laissait passer VERT un fichier a zero VEVENT et
    //  zero rappel — exactement le mode de panne de la famille n°320/321, ou
    //  une espace de trop dans un nom rendait « 0 Einsätze ».
    //
    //  DEUX ASSERTIONS, ET AUCUN SEUIL INVENTE.
    //  1) Le SOL est l ecran lui-meme, pas une regle devinee : une carte du
    //     Plan qui n est pas barree (`.mcard` sans `storno`) porte
    //     `wirk.zaehlt`, donc `geplanteSchicht`, donc un VEVENT. Une seule
    //     carte pleine a l ecran et aucun VEVENT dans le fichier est un FAIL.
    //     L implication ne vaut que dans ce sens : le fichier couvre TOUT
    //     l avenir, le Plan ne montre qu une semaine, il en porte donc
    //     legitimement moins.
    //  2) Les trois rappels que la fiche annonce sont exiges des qu il existe
    //     un evenement qui les porte. Un evenement ANNULE (STATUS:CANCELLED,
    //     n°270) n en porte aucun par construction : on ne les reclame donc
    //     que s il reste au moins un evenement non annule.
    // ------------------------------------------------------------
    const plan = await page.evaluate(() => ({
      karten: document.querySelectorAll(".mday .mcard").length,
      volle: [...document.querySelectorAll(".mday .mcard")].filter((k) => !k.classList.contains("storno")).length,
    })).catch(() => ({ karten: null, volle: null }));
    if (f.vevents === 0 && plan.volle > 0) {
      return { statut: "FAIL", lu: { ics, faits: f, plan },
        grund: `le calendrier ne porte AUCUN VEVENT alors que le Plan affiche ${plan.volle} Schicht(en) non barree(s) : le fichier est vide de ce qu il doit emporter` };
    }
    const lebendig = f.vevents - (f.abgesagt || 0);
    if (lebendig > 0) {
      const manque = [];
      if (!f.trigger_3_tage) manque.push("TRIGGER:-P3D (3 Tage)");
      if (!f.trigger_1_tag) manque.push("TRIGGER:-P1D (1 Tag — PSA bereitlegen)");
      if (!f.trigger_2_stunden) manque.push("TRIGGER:-PT2H (2 Stunden)");
      if (manque.length) {
        return { statut: "FAIL", lu: { ics, faits: f, plan },
          grund: `le calendrier porte ${lebendig} evenement(s) non annule(s) mais il manque ${manque.join(" et ")} : la fiche promet les trois rappels avant CHAQUE Schicht` };
      }
    }

    // Le second bouton : on ne provoque JAMAIS la bulle native du navigateur.
    let erinnerung = { erlaubnis_vorher: rang.erlaubnis, angetippt: false };
    if (rang.notif && !rang.notif_aus && (rang.erlaubnis === "granted" || rang.erlaubnis === "denied")) {
      await page.evaluate(() => {
        const b = document.querySelector(".wecker-row .btn-notif");
        if (b && !b.disabled) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
      });
      await warten(1200);
      const apres = await page.evaluate(() => {
        const b = document.querySelector(".wecker-row .btn-notif");
        return {
          erlaubnis: (typeof Notification === "undefined") ? "unsupported" : Notification.permission,
          klasse_on: b ? b.classList.contains("on") : null,
          texte: b ? String(b.innerText || "").replace(/\s+/g, " ").trim() : null,
        };
      });
      erinnerung = { ...erinnerung, angetippt: true, ...apres };
    } else {
      erinnerung.hinweis = rang.notif
        ? "la permission du navigateur est encore « default » : l appuyer ouvrirait une bulle du NAVIGATEUR, qui n est pas un fait d ecran et qu aucune recette ne peut relire ni refermer. La porte est relue armee (bouton present, actif, 🔕), le geste ne la provoque pas."
        : "le bouton .btn-notif est absent de .wecker-row";
    }

    return { statut: "PASS", lu: {
      mitarbeiter: d.mitarbeiter,
      boutons: { ics: rang.ics_texte, erinnerung: rang.notif_texte },
      kalender: { nom: ics.nom, typ: ics.typ, zeichen: f.laenge, vevents: f.vevents, abgesagt: f.abgesagt || 0,
        erinnerungen: { "3 Tage": f.trigger_3_tage, "1 Tag": f.trigger_1_tag, "2 Stunden": f.trigger_2_stunden } },
      plan_karten: plan,
      erinnerung,
      hinweis: "le telechargement a ete INTERCEPTE : rien n a ete ecrit sur la machine, le Blob a ete retenu a URL.createObjectURL et relu par Blob.text() (aucun fetch : la CSP connect-src de la maison refuse blob:)",
      anker: g.ref && g.ref.anker,
    } };
  },

  // ============================================================
  //  S14 · Stunden › Verlauf & Urlaubskonto (lecture seule)
  //
  //  La fiche le dit : aucune ecriture n existe sur cet ecran, c est un
  //  miroir. On le joue comme une LECTURE (mission : « un ecran atteint et
  //  relu est un PASS ») : les trois segments Tag / Woche / Monat sont
  //  reellement parcourus, et le bloc URLAUB & STUNDENKONTO relu tel quel,
  //  avec le « — » que la fiche annonce quand aucun droit n est au contrat.
  // ============================================================
  "mitarbeiter-stunden": async (page, o, g) => {
    const d = await maDepart(page, o, MA_TAB.stunden, "Stunden");
    if (!d.ok) return { statut: "BLOCKED", grund: d.grund };

    // 24.09.2026 : premier ecran de l onglet, meme regle que la coquille.
    const { wert: hero } = await bisNachLadeschirm(page, () => {
      const h = document.querySelector(".geld-hero");
      if (!h) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return { ok: true,
        titel: n((h.querySelector(".gh-l") || {}).innerText),
        wert: n((h.querySelector(".gh-v") || {}).innerText),
        unter: n((h.querySelector(".gh-m") || {}).innerText),
        segmente: [...document.querySelectorAll(".seg2.wide > button")].map((b) => n(b.innerText)) };
    }, 15);
    if (!hero || !hero.ok) return { statut: "BLOCKED", grund: "l en-tete des heures (.geld-hero) est absent de l onglet Stunden" };
    if (hero.segmente.length < 3) return { statut: "FAIL", lu: hero, grund: `le segment Tag/Woche/Monat porte ${hero.segmente.length} bouton(s) au lieu de trois` };

    // ------------------------------------------------------------
    //  TROIS SEGMENTS, TROIS MESURES — ET CHACUNE DOIT PORTER.
    //  Le clic n est pas le basculement : le bouton actif porte `on`
    //  (App.jsx), et un clic avale par un re-rendu rendait TROIS FOIS la meme
    //  liste, comptee pour trois mesures. On relit donc le point actif avant
    //  de mesurer. Et la section ⏱ n est pas une note de lecture : l ecran la
    //  monte TOUJOURS (elle porte son propre `<Empty>` quand il n y a rien),
    //  donc son absence est un ecran casse, pas un monde vide.
    // ------------------------------------------------------------
    const verlauf = {};
    for (const [i, nom] of [[0, "tag"], [1, "woche"], [2, "monat"]]) {
      const ok = await segment(page, i);
      if (!ok) {
        return { statut: "FAIL", lu: { hero, verlauf },
          grund: `le bouton ${i + 1} (« ${nom} ») du segment Tag/Woche/Monat est introuvable` };
      }
      const actif = await bis(page, (k) => {
        const b = [...document.querySelectorAll(".seg2.wide > button")];
        const j = b.findIndex((x) => x.classList.contains("on"));
        return j === k ? { ok: true, aktiv: j } : null;
      }, 8, 300, i);
      if (!actif || !actif.ok) {
        return { statut: "FAIL", lu: { hero, verlauf, aktiv: actif },
          grund: `le segment « ${nom} » a ete clique mais le point actif (classe « on ») n a pas suivi : l ecran n a pas bascule, la liste relue serait celle du segment precedent` };
      }
      await warten(700);
      verlauf[nom] = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).textContent) === "⏱");
        if (!sec) return { grund: "la section VERLAUF (sec-n « ⏱ ») est absente" };
        const zeilen = [...sec.querySelectorAll(".sec-b .drow")].map((z) => n(z.innerText));
        const leer = sec.querySelector(".sec-b .empty, .sec-b .hint");
        return { zeilen: zeilen.slice(0, 6), anzahl: zeilen.length, leer: leer ? n(leer.innerText).slice(0, 120) : null };
      });
      if (verlauf[nom] && verlauf[nom].grund) {
        return { statut: "FAIL", lu: { hero, verlauf },
          grund: `segment « ${nom} » : ${verlauf[nom].grund} — l ecran monte cette section meme sans une seule ligne, son absence est une panne` };
      }
    }

    const konto = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).textContent) === "U");
      if (!sec) return null;
      return { titel: n((sec.querySelector(".sec-t") || {}).innerText),
        zeilen: [...sec.querySelectorAll(".sec-b .drow")].map((z) => n(z.innerText)),
        hinweis: n(((sec.querySelector(".sec-b .hint") || {}).innerText) || "") };
    });
    if (!konto) {
      return { statut: "FAIL", lu: { hero, verlauf },
        grund: "le bloc « URLAUB & STUNDENKONTO » (section dont le sec-n vaut « U ») est absent de l onglet Stunden" };
    }
    const quartal = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).textContent) === "Q");
      return sec ? n(sec.innerText).slice(0, 180) : null;
    });

    return { statut: "PASS", lu: {
      mitarbeiter: d.mitarbeiter,
      kopf: { titel: hero.titel, netto_stunden: hero.wert, einsaetze: hero.unter },
      segmente: hero.segmente, verlauf,
      urlaub_stundenkonto: konto, netto_je_woche: quartal,
      hinweis: "ecran de LECTURE : la fiche ne lui connait aucune ecriture, le compte de conges est celui de la Verwaltung (vwMa.urlaubKonto), jamais recalcule ici",
      anker: g.ref && g.ref.anker,
    } };
  },

  // ============================================================
  //  S14 · Chat › Schwarzes Brett, signer « gelesen & verstanden »
  //
  //  Le bandeau MaAnschlaege est en tete de l onglet Chat et ne se monte que
  //  s il existe une annonce qui VISE cet homme. La signature est un acte
  //  terminal, trace au Verlauf, et elle se RETIRE avec un motif Pflicht
  //  (`frage({eingabe:{pflicht:true}})`).
  //
  //  CE GESTE NE RETIRE PLUS RIEN, ET C EST LE POINT LE PLUS IMPORTANT DE CE
  //  LOT. Il jouait les deux sens : sur un avis DEJA signe, il retirait la
  //  signature puis la reposait, « comme avant ». La boite dit elle-meme le
  //  contraire, et le code aussi (MaAnschlaege.jsx, `lesungZuruecknehmen`,
  //  `gefahr:true`) : la signature est retiree DEFINITIVEMENT et ne peut
  //  renaitre qu AVEC LA DATE DU JOUR, jamais avec l ancienne. L avis vise
  //  etait le premier du bandeau, c est-a-dire une annonce du monde VT2609
  //  que cette recette n avait pas fabriquee. Etaient perdus sans retour la
  //  date de lecture de la campagne et le compteur « qui a lu » tel qu il
  //  etait cote Disposition, plus deux lignes parasites au Verlauf. C est la
  //  suppression d un objet TROUVE : interdite (ordre du 13.09).
  //
  //  CE QU IL FAIT DESORMAIS. Il cherche un avis NON signe : celui-la, la
  //  signature lui APPARTIENT, il la pose et la relit dans sa pastille. Si
  //  tous les avis sont deja signes, il ne defait rien : il RELIT et le dit
  //  (`wiedergelesen`), comme le fait deja `antragStellen`. Le sens
  //  « retrait » ne pourra se jouer que sur un avis que la campagne aura
  //  seme pour lui, jamais sur le premier venu du bandeau.
  //
  //  Le statut se lit dans sa pastille `.wchip.green`, jamais dans le bouton
  //  qui PROPOSE la signature (memoire « Le faux vert du pictogramme »).
  // ============================================================
  "mitarbeiter-schwarzes-brett": async (page, o, g) => {
    const d = await maDepart(page, o, MA_TAB.chat, "Chat");
    if (!d.ok) return { statut: "BLOCKED", grund: d.grund };

    const lire = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const bloc = document.querySelector(".ma-anschlaege");
      if (!bloc) return { bandeau: false };
      return { bandeau: true,
        kopf: n((bloc.querySelector(".ma-an-head") || {}).innerText),
        items: [...bloc.querySelectorAll(".ma-an-item")].map((it, i) => ({
          i, titel: n((it.querySelector(".ma-an-titel") || {}).innerText),
          text: n((it.querySelector(".ma-an-text") || {}).innerText).slice(0, 160),
          ungelesen: it.classList.contains("ungelesen"),
          gelesen: !!it.querySelector(".ma-an-f .wchip.green"),
          knopf_signer: [...it.querySelectorAll(".ma-an-f .linkbtn")].some((b) => !String(b.innerText || "").includes("↩")),
          knopf_retirer: [...it.querySelectorAll(".ma-an-f .linkbtn")].some((b) => String(b.innerText || "").includes("↩")),
          erneut_lesen: !!it.querySelector(".an-geaendert .wchip.red"),
        })) };
    });

    const avant = await bis(page, () => (document.querySelector(".ma-anschlaege") ? { ok: true } : null), 10);
    const etat0 = await lire();
    if (!avant || !etat0.bandeau || !etat0.items.length) {
      return { statut: "BLOCKED", lu: etat0,
        grund: "aucun bandeau « 📌 Schwarzes Brett » (.ma-anschlaege) en tete de l onglet Chat : le monde ne porte aucune annonce qui VISE ce Mitarbeiter (Zielgruppe + validite). La precondition se fabrique cote Disposition, ecran SchwarzesBrett" };
    }

    const cliquer = (idx, avecFleche) => page.evaluate(({ idx, avecFleche }) => {
      const it = [...document.querySelectorAll(".ma-anschlaege .ma-an-item")][idx];
      if (!it) return false;
      const b = [...it.querySelectorAll(".ma-an-f .linkbtn")]
        .find((x) => (String(x.innerText || "").includes("↩")) === avecFleche);
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, { idx, avecFleche });

    const etapes = [];
    // La cible est un avis NON SIGNE : la signature qu on y pose est la notre.
    // On ne touche PAS a une signature trouvee — ni pour la defaire, ni pour
    // « la remettre ensuite » : l ecran previent qu elle ne renaitrait qu avec
    // la date du jour, donc la remise en place n existe pas.
    const cible = etat0.items.find((x) => !x.gelesen && x.knopf_signer)
      || etat0.items.find((x) => !x.gelesen)
      || null;
    if (!cible) {
      const signes = etat0.items.filter((x) => x.gelesen);
      return { statut: "PASS", lu: {
        mitarbeiter: d.mitarbeiter, kopf: etat0.kopf,
        wiedergelesen: true,
        avis: signes.map((x) => ({ titel: x.titel, gelesen: x.gelesen, erneut_lesen: x.erneut_lesen })).slice(0, 6),
        hinweis: "tous les avis qui visent cet homme portent DEJA leur signature (pastille .wchip.green) : la recette les RELIT et n en defait aucun. Retirer une signature trouvee la detruirait — l ecran dit qu elle ne peut renaitre qu avec la date du jour, jamais avec l ancienne — et ce sont des avis du monde VT2609, pas des avis fabriques par cette recette",
        anker: g.ref && g.ref.anker,
      } };
    }
    if (!cible.knopf_signer) {
      return { statut: "BLOCKED", lu: etat0, grund: "l avis n est pas signe et l ecran n offre pas le bouton « gelesen & verstanden ✓ » : la quittance est desarmee pour ce lecteur (vue empruntee)" };
    }

    const etat1 = await lire();
    const maintenant = etat1.items[cible.i] || cible;
    if (!maintenant.knopf_signer) {
      return { statut: "BLOCKED", lu: { etat1, etapes }, grund: "l ecran n offre pas le bouton « gelesen & verstanden ✓ » : la quittance est desarmee pour ce lecteur" };
    }
    if (!(await cliquer(maintenant.i, false))) return { statut: "FAIL", lu: { etat1, etapes }, grund: "le bouton « gelesen & verstanden ✓ » n a pas pu etre clique" };
    const signe = await bis(page, (i) => {
      const it = [...document.querySelectorAll(".ma-anschlaege .ma-an-item")][i];
      if (!it) return null;
      return it.querySelector(".ma-an-f .wchip.green") ? { ok: true } : null;
    }, 25, 400, maintenant.i);
    const etat2 = await lire();
    if (!signe || !signe.ok) {
      return { statut: "FAIL", lu: { etat2, etapes }, grund: "apres la signature, aucune pastille verte (.wchip.green) ne parait sur l avis en 25 s" };
    }
    etapes.push({ geste: "gelesen & verstanden ✓", relu: "la pastille .wchip.green est posee sur l avis" });

    return { statut: "PASS", lu: {
      mitarbeiter: d.mitarbeiter, kopf: etat2.kopf,
      avis: { titel: maintenant.titel, text: maintenant.text },
      etapes,
      avis_apres: etat2.items[maintenant.i] || null,
      hinweis: "le statut est lu dans sa pastille (.wchip.green), jamais dans le libelle du bouton qui propose l acte",
      anker: g.ref && g.ref.anker,
    } };
  },

  // ============================================================
  //  S14 · Chat › Team-Chat par Schicht (groupe et privé)
  //
  //  Un fil par BAUSTELLE (tous les jours de la semaine reunis) et un fil
  //  PRIVE possible avec chaque coequipier planifie dessus. Un chantier
  //  archive reste lisible mais devient muet : on vise donc une carte
  //  `.csk-tag.aktiv`, sinon l envoi serait refuse par regle, pas par defaut.
  //
  //  Le texte porte une marque UNIQUE par lauf : la barriere qui attend la
  //  bulle ne peut donc jamais se satisfaire de celle de la veille (le faux
  //  vert a 0 ms, corrige le 13.09 dans rz-ma-chat-team).
  // ============================================================
  "mitarbeiter-chat-schicht": async (page, o, g) => {
    const d = await maDepart(page, o, MA_TAB.chat, "Chat");
    if (!d.ok) return { statut: "BLOCKED", grund: d.grund };
    if (!(await segment(page, 0))) {
      // Tour 4 : ce BLOCKED partait avec `lu: null`. Il dit desormais ce que
      // l ecran montrait.
      const ecran = await page.evaluate(() => String((document.querySelector(".macontent") || document.body).innerText || "").replace(/\s+/g, " ").slice(0, 240)).catch(() => "");
      return { statut: "BLOCKED", lu: { ecran }, grund: "le segment « 👥 Schichten » (1er bouton de .seg2.wide) est introuvable 30 s apres que l onglet Chat est devenu actif" };
    }
    await warten(900);

    const cartes = await bis(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".chat-schicht-karte")];
      if (!k.length) return null;
      return { ok: true, liste: k.map((c, i) => ({
        i, baustelle: n((c.querySelector(".csk-bst") || {}).innerText),
        aktiv: !!c.querySelector(".csk-tag.aktiv"), archiviert: !!c.querySelector(".csk-tag.archiv"),
        meta: n((c.querySelector(".csk-meta") || {}).innerText),
        team: [...c.querySelectorAll(".csk-pill")].map((p) => n(p.innerText)),
      })) };
    }, 20);
    if (!cartes || !cartes.ok) {
      const ecran = await page.evaluate(() => String((document.querySelector(".chatwrap") || document.body).innerText || "").replace(/\s+/g, " ").slice(0, 240));
      return { statut: "BLOCKED", lu: { ecran },
        grund: "aucune carte de fil (.chat-schicht-karte) sur le segment « Schichten » : ce Mitarbeiter n est planifie sur aucune Baustelle, la precondition est un Kasten pose cote Einsatzleitung" };
    }

    const choix = cartes.liste.find((c) => c.aktiv && c.team.length) || cartes.liste.find((c) => c.aktiv) || cartes.liste[0];
    const ouvert = await page.evaluate((i) => {
      const c = [...document.querySelectorAll(".chat-schicht-karte")][i];
      if (!c) return false;
      c.scrollIntoView({ block: "center", behavior: "instant" }); c.click(); return true;
    }, choix.i);
    if (!ouvert) return { statut: "FAIL", lu: cartes, grund: "la carte du fil de groupe n a pas pu etre cliquee" };
    const filLa = await bis(page, () => {
      const h = document.querySelector(".chat-fil-head");
      if (!h) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return { ok: true, titel: n((h.querySelector(".cfh-titel b") || {}).innerText), unter: n((h.querySelector(".cfh-titel .fns") || {}).innerText) };
    }, ANTWORT_S);
    // 24.09.2026 (contre-verification) : 240 s, pas 20. `schichtKonvId` n est
    // PAS dans `nurLesen` (chat/repository.js, seriellesRepository
    // « chat:schreiben ») : il fait la meme queue que `direktOeffnen`, deja
    // porte a 240 s pour cette raison. A 20 s, un fil lent se lisait comme
    // « aucune conversation », et le fil s ouvrait ensuite sous l ancre suivante.
    if (!filLa || !filLa.ok) {
      return { statut: "FAIL", lu: { choix },
        grund: `le fil de groupe ne s ouvre pas ${ANTWORT_S} s apres le clic (.chat-fil-head absent) : \`chatRepository.schichtKonvId\` n a rendu aucune conversation pour ce Schicht` };
    }
    // Le fil ouvert doit etre CELUI de la carte cliquee : la tete du fil de
    // groupe porte `schicht.baustelle` (MaChatSchichten.jsx l.397), la carte
    // ecrit le meme mot dans `.csk-bst` (l.221). Un fil deja ouvert par un
    // geste precedent rendrait la tete « ok » en 0 ms sur une autre Baustelle.
    if (choix.baustelle && !N(filLa.titel).includes(N(choix.baustelle))) {
      return { statut: "FAIL", lu: { choix, fil: filLa },
        grund: `le fil ouvert n est pas celui de la carte cliquee : la tete dit « ${filLa.titel} », la carte disait « ${choix.baustelle} »` };
    }

    const marque = `${MARQUE("mitarbeiter-chat-schicht")} ${Date.now()}`;
    const bullesAvec = (contient) => page.evaluate((c) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".bubbles .bub.me")].filter((b) => n(b.innerText).includes(c)).length;
    }, contient);

    const avantGroupe = await bullesAvec(marque);
    // La file locale AVANT les deux envois : les cles du chat sont une par fil
    // (`chat:konv:<id>`), seules comptent celles que CES envois font naitre.
    const ausstandVorher = await ausstandLesen(page, /chat:konv:/);
    // Le journal technique est ecoute le temps de CET envoi et rendu quel que
    // soit le chemin : c est le seul endroit ou ChatFil dit qu un envoi a leve.
    await chatWarnHaken(page);
    let envoyeGroupe = false, bulleGroupe = null, warnGroupe = [];
    const t0Groupe = Date.now();
    try {
      envoyeGroupe = await chatEnvoyer(page, `${marque} · Gruppe`);
      // La barriere exige une bulle DE PLUS qu avant le geste : sans ce compte,
      // une bulle laissee par un lauf precedent la satisferait a 0 ms (le faux
      // vert mesure le 13.09 dans rz-ma-chat-team). 240 s par element, pas
      // 25 s : la relecture du fil fait la queue derriere les ecritures.
      if (envoyeGroupe) bulleGroupe = await bulleAbwarten(page, marque, avantGroupe);
    } finally {
      warnGroupe = await chatWarnLoesen(page);
    }
    if (!envoyeGroupe) {
      return { statut: "FAIL", lu: { fil: filLa, echec: chatEnvoyer.dernierEchec || null, warnungen: warnGroupe },
        grund: "le message de groupe n a pas pu etre envoye (le composeur du fil n a jamais accepte le texte ou son bouton est reste inactif)" };
    }
    const groupeRelu = bulleGroupe && bulleGroupe.ok ? bulleGroupe : null;
    const attenteGroupe = Math.round((Date.now() - t0Groupe) / 1000);
    if (!groupeRelu) {
      const diag = await chatDiagnose(page, marque);
      return { statut: "FAIL", lu: { fil: filLa, marque, diagnose: diag, warnungen: warnGroupe, attente_s: attenteGroupe, porte: bulleGroupe },
        grund: chatFehlGrund(diag, warnGroupe, d.mitarbeiter, "le message de groupe", attenteGroupe) };
    }

    // Le message PRIVE : une pastille de coequipier depuis le fil de groupe.
    const pills = await page.evaluate(() => [...document.querySelectorAll(".chat-team-pill")]
      .map((b, i) => ({ i, texte: String(b.innerText || "").replace(/\s+/g, " ").trim(),
        // Le prenom, tel que la pastille l ecrit (`<em>{name.split(" ")[0]}</em>`) :
        // c est le seul mot qui doive se retrouver dans la tete du fil prive.
        vorname: String(((b.querySelector("em") || {}).innerText) || "").replace(/\s+/g, " ").trim(),
        aus: !!b.disabled })));
    let prive = null;
    if (!pills.length || pills.every((p) => p.aus)) {
      prive = { grund: pills.length
        ? "les pastilles de coequipiers sont desarmees (vue empruntee)"
        : "aucun coequipier n est planifie avec lui sur cette Baustelle (l ecran dit « Auf dieser Baustelle bist nur du eingeplant »)" };
    } else {
      const p0 = pills.find((p) => !p.aus);
      const ok = await page.evaluate((i) => {
        const b = [...document.querySelectorAll(".chat-team-pill")][i];
        if (!b || b.disabled) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      }, p0.i);
      if (!ok) prive = { grund: "la pastille du coequipier n a pas pu etre cliquee" };
      else {
        // ------------------------------------------------------------
        //  LE FIL PRIVE SE PROUVE PAR CE QUI DISPARAIT, PAS PAR CE QUI RESTE.
        //  `.chat-fil-head` et son titre sont rendus A L IDENTIQUE pour le fil
        //  de GROUPE et pour le fil DIRECT — et le fil de groupe est deja a
        //  l ecran quand on clique la pastille. Attendre cette tete rendait
        //  donc {ok:true} en 0 ms meme quand `oeffneDirekt` ne faisait rien
        //  (vue empruntee, ou conversation introuvable : deux sorties
        //  silencieuses, journalisees en console seulement). Le message
        //  « … · Privat » partait alors dans le composeur du GROUPE, la bulle
        //  se relisait, et le geste rendait PASS pour un mot prive diffuse a
        //  toute l equipe.
        //  Le temoin propre au fil direct : `.chat-team-liste` n est rendu QUE
        //  pour le fil de groupe. Le fil prive est donc la tete SANS la liste
        //  d equipe, et son titre porte le nom du coequipier vise.
        //  23.09.2026 : 240 s, pas 20. `direktOeffnen` passe par la MEME file
        //  serialisee « chat:schreiben » que tout le chat, et la bulle de
        //  groupe qui vient d arriver y a pousse `alsGelesen` (une ecriture) et
        //  le rangement des cloches : l ouverture attend derriere eux.
        // ------------------------------------------------------------
        const tete = await bis(page, (vorname) => {
          const h = document.querySelector(".chat-fil-head");
          if (!h) return null;
          if (document.querySelector(".chat-team-liste")) return null;  // encore le fil de GROUPE
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const t = n((h.querySelector(".cfh-titel b") || {}).innerText);
          const u = n((h.querySelector(".cfh-titel .fns") || {}).innerText);
          const ta = document.querySelector(".chat-ta");
          const place = ta ? String(ta.placeholder || "") : "";
          if (!t || !u) return null;
          const passt = !vorname || t.toLowerCase().includes(String(vorname).toLowerCase());
          return passt ? { ok: true, titel: t, unter: u, platzhalter: place } : { titel: t, unter: u, falscherPartner: true };
        }, ANTWORT_S, 500, p0.vorname || "");
        if (!tete || !tete.ok) {
          prive = tete && tete.falscherPartner
            ? { grund: `le fil ouvert ne porte pas le coequipier vise : la tete dit « ${tete.titel} », la pastille cliquee disait « ${p0.vorname || p0.texte} »`, fil: tete }
            : { grund: `le fil prive ne s ouvre pas ${ANTWORT_S} s apres le clic sur la pastille : la liste d equipe (.chat-team-liste) est toujours a l ecran, donc le fil affiche reste celui du GROUPE (\`direktOeffnen\` n a rendu aucune conversation)` };
        }
        else {
          const marqueP = `${marque} · Privat`;
          // Meme ecoute du journal que pour le groupe : le fil prive passe par
          // le meme ChatFil et le meme `catch` muet.
          await chatWarnHaken(page);
          let envoyeP = false, relu = null, warnP = [];
          const t0P = Date.now();
          try {
            envoyeP = await chatEnvoyer(page, marqueP);
            if (envoyeP) {
              const r = await bulleAbwarten(page, marqueP, 0);
              if (r && r.ok) relu = { anzahl: r.anzahl };
            }
          } finally {
            warnP = await chatWarnLoesen(page);
          }
          const attenteP = Math.round((Date.now() - t0P) / 1000);
          if (!envoyeP) prive = { grund: "le message prive n a pas pu etre envoye", echec: chatEnvoyer.dernierEchec || null, fil: tete, warnungen: warnP };
          else if (relu) prive = { partner: tete.titel, unter: tete.unter, bulle: marqueP, bulles_mit_marke: relu.anzahl, attente_s: attenteP };
          else {
            const diag = await chatDiagnose(page, marqueP);
            prive = { grund: chatFehlGrund(diag, warnP, d.mitarbeiter, "le message prive", attenteP), fil: tete, diagnose: diag, warnungen: warnP, attente_s: attenteP };
          }
        }
      }
    }

    const lu = {
      mitarbeiter: d.mitarbeiter,
      fils: cartes.liste.map((c) => `${c.baustelle} (${c.archiviert ? "archiviert" : "aktiv"}, ${c.team.length} Kolleg:innen)`),
      fil_gewaehlt: { baustelle: choix.baustelle, titel: filLa.titel, unter: filLa.unter },
      gruppe: { gesendet: `${marque} · Gruppe`, bulles_mit_marke: groupeRelu.anzahl, attente_s: attenteGroupe },
      privat: prive,
      anker: g.ref && g.ref.anker,
    };
    if (prive && prive.grund) {
      // 24.09.2026 (contre-verification) — LA FICHE DIT « GROUPE ET PRIVE ».
      // Sans coequipier, la moitie privee n est pas jouee : c etait un PASS
      // sur la moitie de la fonction. C est une precondition (un Kasten ou il
      // n est pas seul), pas un defaut : BLOCKED, la bulle de groupe dans `lu`.
      const vorbedingung = /nur du eingeplant|desarmees/.test(prive.grund);
      return { statut: vorbedingung ? "BLOCKED" : "FAIL", lu,
        grund: vorbedingung ? `le message de groupe se relit, mais la moitie « privé » de la fonction n a pas pu etre jouee : ${prive.grund}` : prive.grund };
    }

    // UN SEUL RECHARGEMENT, APRES QUE LA FILE S EST VIDEE. Le fil de groupe
    // doit se relire apres lui : c est la preuve que le serveur a garde le
    // message, et pas seulement que React l a affiche. On ne recharge JAMAIS
    // par-dessus une ecriture en vol : ce serait couper l envoi, puis
    // reprocher a l app de l avoir perdu.
    lu.schreibungen = await schreibungenAbwarten(page, ANTWORT_S);
    if (!lu.schreibungen.ok) {
      return { statut: "BLOCKED", lu,
        grund: `le fil relit a l ecran ce qui a ete envoye, mais la page a encore ${lu.schreibungen.inFlight} ecriture(s) en vol apres ${ANTWORT_S} s (\`window.__josanInFlight\`) : la preuve apres rechargement couperait l ecriture. Rien n a ete recharge ; rejouer la fonction une fois la file videe` };
    }
    // 24.09.2026 (contre-verification) — ET LA FILE LOCALE DOIT ETRE MUETTE
    // sur les fils de CES envois (voir `ausstandUrteil`) : en mode KV, `sGet`
    // servirait la bulle en file apres le rechargement, et la preuve serait
    // celle du navigateur. Cela couvre aussi le message PRIVE, qui n a pas de
    // relecture apres rechargement.
    const file = ausstandUrteil(await ausstandLesen(page, /chat:konv:/), "le message de groupe ou le message prive", { vorher: ausstandVorher,
      zusatz: "(En mode « tables », c est le miroir KV du message qui n est pas parti : Q31, il garde les cles d envoi.)" });
    if (file) { lu.ausstand = file.ausstand; return { statut: file.statut, lu, grund: file.grund }; }
    try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture suivante tranche */ }
    lu.nach_neuladen = await gruppeNachNeuladen(page, o, choix.baustelle, `${marque} · Gruppe`, choix.meta);
    if (!lu.nach_neuladen.ok) {
      return { statut: lu.nach_neuladen.weg ? "BLOCKED" : "FAIL", lu,
        grund: lu.nach_neuladen.weg
          ? `le message de groupe se relisait avant le rechargement, mais le chemin jusqu au fil n a pas pu etre refait apres lui : ${lu.nach_neuladen.grund}`
          : `le message de groupe se relisait AVANT le rechargement (${groupeRelu.anzahl} bulle(s), apres ${attenteGroupe} s) mais plus APRES : ${lu.nach_neuladen.grund}` };
    }
    return { statut: "PASS", lu, grund: "" };
  },

  // ============================================================
  //  S14 · Chat › Disposition-Chat (par thème)
  //
  //  Le canal vertical vers la maison : un selecteur de theme
  //  (allgemein / problem / lohn / kraftstoff / material / ln, roles.js#TOPICS)
  //  decide QUI repond, puis `sendDispo` ecrit dans state:msgs. La bulle
  //  porte sa pastille de theme (`.topic-chip`) : c est elle qu on relit,
  //  pas le selecteur, qui n est que la porte.
  //
  //  Le theme est vise par sa VALEUR (« material »), jamais par son mot :
  //  le libelle du selecteur passe par la langue du compte.
  // ============================================================
  "mitarbeiter-chat-dispo": async (page, o, g) => {
    const d = await maDepart(page, o, MA_TAB.chat, "Chat");
    if (!d.ok) return { statut: "BLOCKED", grund: d.grund };
    if (!(await segment(page, 1))) return { statut: "BLOCKED", grund: "le segment « Disposition » (2e bouton de .seg2.wide) est introuvable sur l onglet Chat" };
    await warten(900);

    // 09.10.2026, audit lot 1 : depuis la clause 459 le theme est une
    // JosanWahl (`<JosanWahl className="inp tsel">`, App.jsx l.20761). La
    // balise `select.tsel` n existe plus : la porte restait BLOCKED a chaque
    // tour. La liste se lit par sa feuille, se pose par son LIBELLE (les
    // options ecrivent `TOPICS[t]`, roles.js l.1007, sans tt()), et la tenue
    // se relit sur le bouton.
    const porte = await bis(page, () => {
      const ta = document.querySelector(".chat-input.big .chat-ta");
      const k = document.querySelector(".chat-input.big .chat-send-row .tsel .jw-knopf");
      if (!ta || !k) return null;
      return { ok: true, gesperrt: !!ta.disabled };
    }, 15);
    if (!porte || !porte.ok) {
      const ecran = await page.evaluate(() => String((document.querySelector(".chatwrap") || document.body).innerText || "").replace(/\s+/g, " ").slice(0, 240));
      return { statut: "BLOCKED", lu: { ecran }, grund: "le fil Disposition n offre ni sa zone de saisie (.chat-input.big .chat-ta) ni son selecteur de theme (.tsel .jw-knopf)" };
    }
    if (porte.gesperrt) return { statut: "BLOCKED", lu: porte, grund: "la zone de saisie du fil Disposition est desactivee (vue empruntee : « Nur-Ansicht »)" };
    const opt = await wahlOptionenLesen(page, THEMA_WAHL);
    if (!opt.ok) return { statut: "BLOCKED", lu: porte, grund: `la liste des themes ne se lit pas : ${opt.grund}` };
    porte.themen = (opt.optionen || []).map((x) => x.text);
    const thema = porte.themen.includes(THEMEN.material) ? "material" : (Object.keys(THEMEN).find((k) => THEMEN[k] === porte.themen[0]) || "allgemein");
    // Le LIBELLE de l option choisie, releve AVANT l envoi : c est le mot que
    // la pastille de la bulle devra redire. Il n est pas traduit — l ecran
    // ecrit `TOPICS[t]` des deux cotes (le selecteur et la pastille), une
    // seule table allemande brute — donc la comparaison tient dans les six
    // langues de la maison.
    const r = await waehlen(page, o, THEMA_WAHL, THEMEN[thema], { genau: true });
    const poseTheme = r.ok ? { ok: true, label: N(r.text) } : null;
    if (!poseTheme || !poseTheme.ok) return { statut: "FAIL", lu: { porte, wahl: r }, grund: `le theme « ${thema} » n a pas pu etre pose dans le selecteur : ${r.grund || ""}` };
    await warten(300);
    // La valeur a-t-elle TENU ? Un `change` avale par un re-rendu laisserait le
    // fil sur « allgemein », et le message partirait chez l Einsatzleitung au
    // lieu du destinataire que la fonction promet.
    const relu = await lireWahl(page, THEMA_WAHL);
    const gehalten = relu.ok ? (Object.keys(THEMEN).find((k) => THEMEN[k] === N(relu.text)) || N(relu.text)) : null;
    if (gehalten !== thema) {
      return { statut: "FAIL", lu: { porte, thema, selektor_wert: gehalten },
        grund: `le selecteur n a pas garde le theme pose : il vaut « ${gehalten} » et non « ${thema} » — le message partirait vers un autre destinataire que celui de la fonction` };
    }

    const marque = `${MARQUE("mitarbeiter-chat-dispo")} ${Date.now()}`;
    // 24.09.2026 (contre-verification) : le guetteur de toasts AVANT le clic —
    // une collision sur `state:msgs` ne parle que par un toast `err`.
    await toastsHorchen(page);
    await toastsHolen(page);
    const envoye = await chatEnvoyer(page, marque);
    if (!envoye) {
      return { statut: "FAIL", lu: { porte, echec: chatEnvoyer.dernierEchec || null },
        grund: "le message a la Disposition n a pas pu etre envoye (composeur ou bouton d envoi inactif)" };
    }
    let bulle = null;
    const fin = Date.now() + 25000;
    for (;;) {
      bulle = await page.evaluate((c) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const b = [...document.querySelectorAll(".bubbles .bub.me")].filter((x) => n(x.innerText).includes(c));
        if (!b.length) return null;
        const der = b[b.length - 1];
        return { texte: n((der.querySelector(".bub-t") || der).innerText).slice(0, 200),
          thema_chip: n(((der.querySelector(".topic-chip") || {}).innerText) || ""),
          fuss: n(((der.querySelector(".bub-m") || {}).innerText) || "").slice(0, 120),
          anzahl: b.length };
      }, marque);
      if (bulle || Date.now() > fin) break;
      await warten(700);
    }
    if (!bulle) {
      const toast = await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')].map((t) => String(t.innerText || "").replace(/\s+/g, " ").trim()));
      return { statut: "FAIL", lu: { porte, thema, toast }, grund: "le message est parti mais aucune bulle « me » ne le relit dans le fil Disposition apres 25 s" };
    }
    // ------------------------------------------------------------
    //  LE THEME EST LA SUBSTANCE DE LA FONCTION, DONC IL SE JUGE.
    //  La fiche en fait le coeur : « le theme choisi determine QUI repond »
    //  (Lohn → Lohnbüro, Kraftstoff → Kraftstoff-Verantwortlicher, Material →
    //  Materialverwaltung). La pastille etait relue puis simplement RECOPIEE
    //  dans le rapport : un theme perdu en route (message arrive chez
    //  l Einsatzleitung au lieu de la Materialverwaltung) sortait VERT.
    //  Le seul temoin qui vaille est la pastille de la bulle ECRITE, jamais
    //  le selecteur, qui n est que la porte.
    // ------------------------------------------------------------
    //  17.09.2026 — LA PASTILLE EST EN CAPITALES, PAS EN UN AUTRE MOT.
    //  Second tour : « MATERIAL » au lieu de « Material », FAIL. Les deux
    //  cotes ecrivent pourtant le meme `TOPICS[t]` (App.jsx l.14935 et l.14949) ;
    //  c est la feuille de style qui transforme la pastille —
    //  `.topic-chip{…text-transform:uppercase…}` (styles.js l.972) — et
    //  `innerText` rend le texte TEL QUE LE CSS LE MONTRE. Un format qui ne
    //  colle pas se lisait comme une absence (memoire du 11.09). Le fait juge
    //  est le THEME, pas sa casse : on compare sans la casse ni les blancs, et
    //  un autre mot reste un FAIL.
    const schrift = (s) => N(s).toLocaleLowerCase("de").replace(/\s+/g, "");
    if (schrift(bulle.thema_chip) !== schrift(poseTheme.label)) {
      return { statut: "FAIL", lu: { porte, thema, thema_label: poseTheme.label, thema_chip: bulle.thema_chip, bulle: bulle.texte },
        grund: `la bulle envoyee porte la pastille de theme « ${bulle.thema_chip || "(aucune)"} » au lieu de « ${poseTheme.label} » (comparaison sans la casse : la pastille est en capitales par CSS) : le message ne partira pas vers le destinataire que la fonction promet` };
    }
    const note = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const h = [...document.querySelectorAll(".chatwrap .hint")].map((x) => n(x.innerText)).filter(Boolean);
      return h[h.length - 1] || null;
    });

    // ------------------------------------------------------------
    //  24.09.2026 (contre-verification) — LA BULLE EST L ETAT REACT, PAS LE
    //  SERVEUR. `sendDispo` (App.jsx) appelle `setMsgs`, qui fait
    //  `setMsgsS(v)` PUIS `spiegelSchreiben("state:msgs", v)` (l.1234) : la
    //  bulle et sa pastille sont a l ecran avant la moindre ecriture, et le
    //  PASS partait a cet instant. Une collision dit ensuite « deine Änderung
    //  wurde NICHT gespeichert » par un toast `err` (l.1214) ; un echec reseau
    //  met la valeur en file locale et resout. On attend donc que l ecriture
    //  soit reglee, puis on lit les deux bouches.
    // ------------------------------------------------------------
    const ruhe = await schreibRuhe(page, ANTWORT_S);
    const nachToasts = await toastsHolen(page).catch(() => []);
    const errT = nachToasts.filter((t) => t.typ === "err");
    if (errT.length) {
      return { statut: "FAIL", lu: { porte, thema, bulle: bulle.texte, toasts: nachToasts.map((t) => `${t.typ}: ${t.text}`) },
        grund: `la bulle s affiche (etat React), mais l ecran dit ensuite : « ${errT[errT.length - 1].text} »` };
    }
    if (!ruhe.ok) {
      return { statut: "BLOCKED", lu: { porte, thema, bulle: bulle.texte, schreibungen: ruhe },
        grund: `la bulle s affiche, mais la page a encore ${ruhe.inFlight} ecriture(s) en vol apres ${ANTWORT_S} s : le serveur n a pas encore repondu pour « state:msgs »` };
    }
    const file = ausstandUrteil(await ausstandLesen(page, /state:msgs$/), "le message a la Disposition");
    if (file) return { statut: file.statut, lu: { porte, thema, bulle: bulle.texte, ausstand: file.ausstand }, grund: file.grund };

    return { statut: "PASS", lu: {
      mitarbeiter: d.mitarbeiter, themen_angeboten: porte.themen, thema_gewaehlt: thema,
      thema_label: poseTheme.label,
      bulle: bulle.texte, thema_chip: bulle.thema_chip, bulle_fuss: bulle.fuss,
      zustaendigkeit: note,
      hinweis: "le theme est relu dans la pastille de la bulle (.topic-chip) et COMPARE au libelle de l option choisie : c est la pastille qui decide, jamais le selecteur, qui n est que la porte",
      anker: g.ref && g.ref.anker,
    } };
  },

  // ============================================================
  //  S15 · Anträge › ⛽ Kraftstoff, Neue Anfrage (stepper 5 étapes)
  //
  //  ① Schicht (confirmee, Bloc 17) ou Besonderheit, ② Start + Ziel,
  //  ③ Umwege, ④ Fahrzeug, ⑤ recapitulatif et envoi. La porte
  //  `repository.js#einreichen` deduplique par clientRequestId et ecrit
  //  status:"eingereicht" ; la carte parait dans « Meine Anfragen » avec sa
  //  pastille orange.
  //
  //  23.09.2026 · CE GESTE DEPOSE UNE SEULE ANFRAGE, « BE-KS1-B », ET PLUS
  //  AUCUNE SEMENCE DU LEITSTAND. La fiche decrit UNE demande ; elle se prouve
  //  ici par la porte « 📦 Material abholen » que la fiche nomme, a zero
  //  kilometre (voir l en-tete des semences, plus haut). Les semences A et R
  //  que le Leitstand consomme vivent dans le semoir `SAAT["kraftstoff-saat"]`
  //  (fin de fichier), pour deux raisons :
  //   · `--nur-offen` ne rejoue jamais une ancre PASS : une semence logee ici
  //     ne serait plus jamais reposee une fois ce geste vert, et le Leitstand
  //     la consomme (A est acceptee pour toujours) ;
  //   · le verdict de CETTE fiche ne doit pas parler au nom d un autre profil :
  //     un depot de semence qui echoue n est pas un defaut de « Neue
  //     Anfrage ».
  //  La marque vit dans la Besonderheit (`.kf-item-g`) ET dans le detour
  //  (`.kf-pt.umweg em`) : elle sert de preuve et d ancre d idempotence, un
  //  second lauf RELIT la demande au lieu d en fabriquer une autre.
  //  Les adresses sont VERIFIEES EN LIGNE par la porte (Nominatim/Photon) :
  //  on n en invente aucune, on reprend le point de depart du Mitarbeiter.
  // ============================================================
  "mitarbeiter-kraftstoff-anfrage": async (page, o, g) => {
    // 24.09.2026 — SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen, staging,
    // photo A relue) : la fiche se joue sur une SCHICHT, route reelle,
    // Vorschlag non nul — la semence « BE-KS1-S » de la chaine S (voir
    // `ketteSSaeen` plus bas). Le conducteur be-schluss ne joue que des ancres
    // du plan : c est donc CETTE ancre, armee, qui pose la semence. Sans la
    // variable, le chemin d aujourd hui (« BE-KS1-B », 0 km) est intact.
    const fensterS = fensterPruefen(page);
    if (fensterS.armiert) return ketteSSaeen(page, o, g);
    const anker = KS_ANKER;
    const marque = KS_MARKE("B");

    // D abord la liste POSEE : la marque y est-elle deja ?
    const liste = await kraftstoffBereich(page, o, 0);
    if (!liste.ok) return { statut: "BLOCKED", lu: liste.schirm || null, grund: liste.grund };
    // 24.09.2026 (contre-verification) : le verdict de `listeGeladen` etait
    // jete. Une liste encore en `.kf-laden` apres 45 s rendait zero carte, la
    // marque « absente », et la recette deposait une SECONDE « BE-KS1-B ».
    const posee = await bis(page, listeGeladen, ANTWORT_S);
    if (!posee || !posee.ok) {
      return { statut: "BLOCKED", lu: { marque },
        grund: `« Meine Anfragen » n est pas posee ${ANTWORT_S} s apres l ouverture (squelette .kf-laden ou liste absente dans .kf-bereich) : chercher la marque dans une liste qui n a pas parle ferait deposer un doublon. Rien n a ete envoye` };
    }
    const avant = await kfKarten(page);
    const deja = avant.find((k) => karteTraegt(k, marque));
    if (deja) {
      // La liste vient de `sGet("state:fuelreq")`, qui sert la file locale.
      const file = ausstandUrteil(await ausstandLesen(page, /state:fuelreq$/), `l Anfrage « ${marque} » deja au dossier`, { nurGedient: true });
      if (file) return { statut: file.statut, lu: { wiedergelesen: true, marque, karte: deja.texte, ausstand: file.ausstand }, grund: file.grund };
      return { statut: "PASS", lu: {
        wiedergelesen: true, marque, karte: deja.texte, eingereicht: deja.eingereicht,
        besonderheit: deja.besonderheit, umwege: deja.umwegGruende,
        hinweis: "l Anfrage portant la marque de cette ancre etait deja au dossier : un lauf precedent l a deposee, celui-ci la relit sans en fabriquer une seconde (clientRequestId ne dedoublonne qu un MEME brouillon)",
        anker,
      } };
    }

    const mNom = liste.mitarbeiter || "";
    const ma = maDuMonde(mNom);
    const startAdresse = (ma && ma.startpunkt) || "";
    if (!startAdresse) {
      return { statut: "BLOCKED", lu: { mitarbeiter: mNom },
        grund: `le sol ne donne aucun point de depart pour « ${mNom} » : l etape ② exige une adresse exacte (rue + numero + PLZ + ville) et la recette n en invente pas` };
    }

    // LE BROUILLON N EST PAS A NOUS : releve avant, repose dans le `finally`
    // quel que soit le chemin de sortie (S50 : « fermer l app et revenir
    // reprend exactement ou on en etait »).
    const entwurfCle = ma ? "v2:kraftstoff:entwurf:" + ma.id : null;
    const entwurfAlt = entwurfCle ? await entwurfLesen(page, entwurfCle) : null;
    const entwurf = { schluessel: entwurfCle, gefunden: entwurfAlt != null, wiederhergestellt: null };

    let ergebnis;
    try {
      const d = await ksAnfrageStellen(page, o, { marque, startAdresse, entwurfCle });
      if (!d.ok) {
        ergebnis = { statut: d.statut, lu: d.lu || null, grund: d.grund };
      } else {
        const nach = await ksNachNeuladen(page, o, [marque]);
        if (!nach.ok) {
          ergebnis = { statut: nach.statut, lu: { weg: d.weg, karte: d.neue.texte, schreibungen: nach.schreibungen, gefunden: nach.gefunden || null, ausstand: nach.ausstand || null },
            grund: `la carte « ${marque} » se relisait AVANT le rechargement ; ${nach.grund}` };
        } else {
          const gardee = nach.gefunden[marque];
          ergebnis = { statut: "PASS", lu: {
            mitarbeiter: mNom, marque, weg: d.weg, recap: d.recap,
            marke_im_recap: d.marqueAuRecap,
            porte: d.porte,
            karte: d.neue.texte, eingereicht: d.neue.eingereicht, zeile: d.neue.zeile,
            umwege: d.neue.umwegGruende, besonderheit: d.neue.besonderheit,
            nach_neuladen: { karte: gardee.texte, eingereicht: gardee.eingereicht, schreibungen: nach.schreibungen },
            null_euro: "depart, arrivee et detour sont la meme adresse : Vorschlag relu au recapitulatif avant l envoi (weg.vorschlag)",
            hinweis: "l ecran ne porte aucun numero d Anfrage : la correspondance avec le monde se fait par la marque, lue dans la Besonderheit et dans le detour",
            anker,
          } };
        }
      }
    } finally {
      Object.assign(entwurf, await entwurfZurueck(page, entwurfCle, entwurfAlt));
    }
    if (ergebnis) ergebnis.lu = { ...(ergebnis.lu || {}), entwurf };
    return ergebnis;
  },

  // ============================================================
  //  S15 · Anträge › ⛽ Kraftstoff, Tankbeleg einreichen / nachreichen
  //
  //  DEUX PORTES, ET LEUR PRECONDITION N EST PAS DANS LA MAIN DE L HOMME.
  //  1) « 🧾 Tankbeleg fehlt » (BelegUpload) ne se monte que sur une Anfrage
  //     LIBEREE ET PAYEE dont le Beleg manque encore : c est le Kraftstoff
  //     qui la libere, pas le Mitarbeiter.
  //  2) « ➕ Beleg nachreichen » (n°249) ne se monte que tant que le
  //     gestionnaire n a pas tranche (a.beleg.status === "eingereicht").
  //
  //  23.09.2026 · LA CARTE EST CELLE DE LA CHAINE « BE-KS1-A », ET AUCUNE
  //  AUTRE. La recette prenait la PREMIERE carte `belegFehlt` de la liste :
  //  tant qu une demande de la campagne la precedait, le Beleg partait sur un
  //  dossier VT2609, et le Leitstand n avait toujours pas de Prüfung a lui
  //  (kraftstoff-tankbeleg-pruefen ne controle QUE la chaine A). Le
  //  « ➕ nachreichen » aussi : il ajoutait une photo a un Beleg de campagne
  //  en attente de controle. Les deux portes ne visent donc plus que la carte
  //  qui porte « BE-KS1-A » (Besonderheit `.kf-item-g` ou detour
  //  `.kf-pt.umweg em`), et la retrouvent PAR SA MARQUE apres l envoi, jamais
  //  par son rang (la liste se retrie).
  //  Et les sondes sont bornees a `.kf-bereich` : `kfKarten` l etait depuis le
  //  tour 3, mais les clics visaient `document.querySelectorAll(".kf-item")[i]`
  //  SANS portee, et les cartes de MaStellungnahme (meme onglet) decalaient
  //  l index : le fichier partait sur la mauvaise carte.
  //
  //  LE MONTANT. Un Beleg inferieur au montant verse cree une DETTE au compte
  //  du salarie dans le MEME geste (`belegEinreichen`, « verbuchtDifferenz:
  //  Math.min »). La recette depose EXACTEMENT le montant que la carte relit
  //  comme verse — 0,00 € pour la chaine A — et 0 € pour un nachreichen (la
  //  fiche : « Trage 0 € ein, wenn es nur ein weiteres Foto desselben Tickets
  //  ist »). La porte admet 0 (`b >= 0`, MeineAnfragen.jsx).
  // ============================================================
  "mitarbeiter-kraftstoff-beleg": async (page, o, g) => {
    const anker = "mitarbeiter-kraftstoff-beleg";
    // 24.09.2026 — la chaine A porte desormais la generation « -BELEG »
    // (`ksSaatMarke`, contrat ./_ks-beleg.mjs) : les semences NUES d avant la
    // decision de le propriétaire ne sont plus visees par cette ancre.
    const markeA = ksSaatMarke("A");
    const b = await kraftstoffBereich(page, o, 0);
    if (!b.ok) return { statut: "BLOCKED", lu: b.schirm || null, grund: b.grund };
    // 24.09.2026 (contre-verification) : liste non posee = zero carte = un
    // BLOCKED « la semence n est pas deposee » qui accusait le semoir a tort.
    const posee = await bis(page, listeGeladen, ANTWORT_S);
    if (!posee || !posee.ok) {
      return { statut: "BLOCKED", lu: { marque: markeA },
        grund: `« Meine Anfragen » n est pas posee ${ANTWORT_S} s apres l ouverture (squelette .kf-laden ou liste absente dans .kf-bereich) : la carte « ${markeA} » ne peut etre ni trouvee ni dite absente` };
    }
    const karten = await kfKarten(page);
    const unsere = karten.filter((k) => karteTraegt(k, markeA));
    // 24.09.2026 — LA CARTE, PAR SA MARQUE **ET** SON HORODATAGE. La chaine A
    // peut desormais porter DEUX cartes (`saatKetteFaellig` regle ④ : une
    // semence neuve quand la precedente est decidee et qu un de ses decideurs
    // n est pas PASS). « La premiere carte qui porte la marque » n est donc
    // plus une designation : le Tankbeleg serait parti sur l autre. Chaque
    // geste vise la carte CHOISIE, reconnue par « marque + tsLabel(createdAt) »
    // (`.kf-item-d`, qui ne bouge plus jamais).
    const istDie = (ziel) => (k) => !!k && karteTraegt(k, markeA) && k.stempel === ziel.stempel;
    const lesenDie = async (ziel) => (await kfKarten(page)).find(istDie(ziel)) || null;
    // L index DANS `.kf-bereich`, relu a chaque clic : la liste se retrie.
    const rangDie = async (ziel) => (await kfKarten(page)).findIndex(istDie(ziel));
    const mehrdeutig = (ziel) => unsere.filter(istDie(ziel)).length > 1;
    const mehrdeutigGrund = (ziel) => `deux cartes « ${markeA} » portent le MEME horodatage « ${ziel.stempel} » : cette ancre ne depose pas un Tankbeleg sur une carte qu elle ne sait pas nommer seule. `
      + "Le semoir SAAT[\"kraftstoff-saat\"] ne pose une semence neuve que lorsque la precedente est decidee ; deux depots dans la meme minute sont a defaire au pupitre";

    const zuBeleg = unsere.find((k) => k.belegFehlt) || null;
    if (zuBeleg) {
      if (mehrdeutig(zuBeleg)) return { statut: "BLOCKED", lu: { marque: markeA, stempel: zuBeleg.stempel }, grund: mehrdeutigGrund(zuBeleg) };
      const i0 = await rangDie(zuBeleg);
      if (i0 < 0) return { statut: "BLOCKED", lu: { marque: markeA, stempel: zuBeleg.stempel, karte: zuBeleg.texte },
        grund: `la carte « ${markeA} · ${zuBeleg.stempel} » a disparu de « Meine Anfragen » entre sa lecture et le depot du Tankbeleg : la liste s est retriee ou rechargee. Rien n a ete envoye` };
      const betrag = await page.evaluate((i) => {
        const c = document.querySelectorAll(".kf-bereich .kf-item")[i];
        if (!c) return null;
        const t = String(((c.querySelector(".kf-item-z") || {}).innerText) || "").replace(/\s+/g, " ");
        const tous = t.match(/(\d[\d.]*,\d{2})\s*€/g) || [];
        const dernier = tous.length ? tous[tous.length - 1] : null;
        if (!dernier) return null;
        const brut = dernier.replace(/[^\d.,]/g, "").replace(/\./g, "").replace(",", ".");
        const n = Number(brut);
        return Number.isFinite(n) ? n : null;
      }, i0);
      if (betrag == null) {
        return { statut: "BLOCKED", lu: { karte: zuBeleg.texte, marque: markeA },
          grund: "la carte de la chaine A reclame un Tankbeleg mais ne relit aucun montant verse : deposer un montant devine creerait une dette au compte du salarie, la recette s en abstient" };
      }
      const cartes = await page.$$(".kf-bereich .kf-item");
      const inputFichier = cartes[i0] ? await cartes[i0].$(".kf-beleg input[type=file]") : null;
      if (!inputFichier) return { statut: "FAIL", lu: { karte: zuBeleg.texte }, grund: "le formulaire .kf-beleg de la carte « BE-KS1-A » ne porte aucun input[type=file]" };
      await inputFichier.uploadFile(pngEcrire("tankbeleg"));
      await warten(900);
      const pose = await page.evaluate(({ i, v }) => {
        const c = document.querySelectorAll(".kf-bereich .kf-item")[i];
        const el = c && c.querySelector(".kf-beleg input.kf-betrag");
        if (!el) return false;
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        el.focus(); setter.call(el, String(v));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, { i: await rangDie(zuBeleg), v: betrag });
      if (!pose) return { statut: "FAIL", lu: { karte: zuBeleg.texte }, grund: "le champ « Betrag € » (.kf-beleg input.kf-betrag) est introuvable sur la carte « BE-KS1-A »" };
      await warten(400);
      const envoye = await page.evaluate((i) => {
        const c = document.querySelectorAll(".kf-bereich .kf-item")[i];
        const bt = c && c.querySelector(".kf-beleg .btn-prim.kf-beleg-send");
        if (!bt || bt.disabled) return false;
        bt.scrollIntoView({ block: "center", behavior: "instant" }); bt.click(); return true;
      }, await rangDie(zuBeleg));
      if (!envoye) return { statut: "FAIL", lu: { karte: zuBeleg.texte }, grund: "le bouton « Beleg senden » (.kf-beleg-send) est absent ou desactive sur la carte « BE-KS1-A »" };

      // Le montant se relit dans le BLOC du Beleg de CETTE carte, retrouvee
      // par sa marque, jusqu a 240 s (la porte est serialisee sous le balayage).
      // 24.09.2026 (contre-verification) — LE MONTANT DU BELEG, BORNE.
      // `hatBetrag(t, 0)` est `/0,00[ ]*€/` sans borne a gauche : « 10,00 € »
      // ou « 20,00 € » le satisfont, et le bloc entier porte d autres montants
      // (OCR, ecart, revisions). Pour la chaine A (0,00 €) un montant faux
      // pouvait passer. On lit le seul `b` du Beleg et on compare le NOMBRE.
      const betragVon = (t) => {
        const m = String(t || "").replace(/[−–]/g, "-").match(/-?\d[\d.]*,\d{2}/);
        return m ? Number(m[0].replace(/\./g, "").replace(",", ".")) : null;
      };
      const betragGleich = (k) => { const v = k ? betragVon(k.belegBetragText) : null; return v != null && Math.abs(v - betrag) < 0.005; };
      let apres = null;
      const fin = Date.now() + ANTWORT_S * 1000;
      for (;;) {
        apres = await lesenDie(zuBeleg);
        if (apres && !apres.belegFehlt && apres.belegOk && betragGleich(apres)) break;
        if (Date.now() > fin) break;
        await warten(1200);
      }
      if (!apres || apres.belegFehlt || !apres.belegOk || !betragGleich(apres)) {
        return { statut: "FAIL", lu: { vorher: zuBeleg.texte, nachher: apres ? apres.texte : null, belegok: apres ? apres.belegok : null, beleg_betrag: apres ? apres.belegBetragText : null, betrag: eur(betrag) },
          grund: `la carte « BE-KS1-A » ne relit pas le Beleg de ${eur(betrag)} apres l envoi (${ANTWORT_S} s accordees) : le formulaire « Tankbeleg fehlt » devait ceder la place au bloc .kf-belegok` };
      }
      return { statut: "PASS", lu: {
        mitarbeiter: b.mitarbeiter, porte: "🧾 Tankbeleg fehlt (BelegUpload)", marque: markeA,
        betrag_hinterlegt: eur(betrag), karte_vorher: zuBeleg.texte, karte_nachher: apres.texte,
        belegok: apres.belegok, anhaenge: apres.anhaenge,
        hinweis: "le montant depose est EXACTEMENT celui que la carte relit comme verse (0,00 € pour la chaine A) : aucun ecart, donc aucune dette",
        anker,
      } };
    }

    const zuNach = unsere.find((k) => k.nachreichen) || null;
    if (zuNach) {
      if (mehrdeutig(zuNach)) return { statut: "BLOCKED", lu: { marque: markeA, stempel: zuNach.stempel }, grund: mehrdeutigGrund(zuNach) };
      const ouvert = await page.evaluate((i) => {
        const c = document.querySelectorAll(".kf-bereich .kf-item")[i];
        const bt = c && [...c.querySelectorAll(".kf-belegok .linkbtn")].find((x) => String(x.innerText || "").includes("➕"));
        if (!bt || bt.disabled) return false;
        bt.scrollIntoView({ block: "center", behavior: "instant" }); bt.click(); return true;
      }, await rangDie(zuNach));
      if (!ouvert) return { statut: "FAIL", lu: { karte: zuNach.texte }, grund: "le bouton « ➕ Beleg nachreichen » de la carte « BE-KS1-A » n a pas pu etre clique" };
      await warten(700);
      const cartes = await page.$$(".kf-bereich .kf-item");
      const i1 = await rangDie(zuNach);
      const inputFichier = cartes[i1] ? await cartes[i1].$(".kf-beleg input[type=file]") : null;
      if (!inputFichier) return { statut: "FAIL", lu: { karte: zuNach.texte }, grund: "le formulaire de nachreichen ne porte aucun input[type=file]" };
      await inputFichier.uploadFile(pngEcrire("nachreichen"));
      await warten(1200);
      const pose = await page.evaluate((i) => {
        const c = document.querySelectorAll(".kf-bereich .kf-item")[i];
        const el = c && c.querySelector(".kf-beleg input.kf-betrag");
        if (!el) return false;
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        el.focus(); setter.call(el, "0");
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, await rangDie(zuNach));
      if (!pose) return { statut: "FAIL", lu: { karte: zuNach.texte }, grund: "le champ « Betrag des Nachtrags € » est introuvable" };
      await warten(400);
      const envoye = await page.evaluate((i) => {
        const c = document.querySelectorAll(".kf-bereich .kf-item")[i];
        const bt = c && c.querySelector(".kf-beleg .btn-prim.kf-beleg-send");
        if (!bt || bt.disabled) return false;
        bt.scrollIntoView({ block: "center", behavior: "instant" }); bt.click(); return true;
      }, await rangDie(zuNach));
      if (!envoye) return { statut: "FAIL", lu: { karte: zuNach.texte }, grund: "le bouton « Nachreichen » est absent ou desactive (piece jointe ou montant manquant)" };

      // UNE PIECE JOINTE SE COMPTE, UN BOUTON NE SE COMPTE PAS (voir
      // `kfKarten`) ; et le formulaire doit etre REFERME : ouvert, l ecran est
      // encore en vol et ne dit rien.
      let apres = null;
      const fin = Date.now() + ANTWORT_S * 1000;
      for (;;) {
        apres = await lesenDie(zuNach);
        if (apres && !apres.nachformular && apres.anhaenge > zuNach.anhaenge) break;
        if (Date.now() > fin) break;
        await warten(1200);
      }
      if (!apres || apres.nachformular || !(apres.anhaenge > zuNach.anhaenge)) {
        const toast = await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')].map((t) => String(t.innerText || "").replace(/\s+/g, " ").trim()));
        return { statut: "FAIL", lu: { anhaenge_vorher: zuNach.anhaenge, anhaenge_nachher: apres ? apres.anhaenge : null,
          formular_offen: apres ? apres.nachformular : null, belegok: apres ? apres.belegok : null, karte: apres ? apres.texte : null, toast },
          grund: apres && apres.nachformular
            ? `le formulaire « ➕ Beleg nachreichen » est reste OUVERT ${ANTWORT_S} s apres le clic : l envoi n a pas abouti (la porte a leve, l ecran garde la saisie)`
            : `le second ticket est parti mais le bloc .kf-belegok ne porte pas une piece jointe « 📎 » de plus apres ${ANTWORT_S} s` };
      }
      return { statut: "PASS", lu: {
        mitarbeiter: b.mitarbeiter, porte: "➕ Beleg nachreichen (n°249)", marque: markeA,
        betrag_nachtrag: eur(0), anhaenge_vorher: zuNach.anhaenge, anhaenge_nachher: apres.anhaenge,
        karte: apres.texte,
        hinweis: "0 € est le montant que l ecran lui-meme prescrit pour un second cliche du MEME ticket : il n ajoute ni argent ni dette",
        anker,
      } };
    }

    return { statut: "BLOCKED", lu: {
      marque: markeA,
      carte_a: unsere.map((k) => ({ eingereicht: k.eingereicht, belegFehlt: k.belegFehlt, belegOk: k.belegOk, nachreichen: k.nachreichen, texte: k.texte.slice(0, 200) })),
      anzahl: karten.length,
    }, grund: unsere.length
      ? `la carte « ${markeA} » est la, mais elle ne porte ni « 🧾 Tankbeleg fehlt » ni « ➕ Beleg nachreichen » : elle n est pas encore liberee par le Leitstand (kraftstoff-annehmen, chaine A), ou son Beleg est deja CONTROLE (le nachreichen se ferme a la Prüfung ; kraftstoff-pruefung-wieder-oeffnen le rouvre). Aucune carte de la campagne n est prise a sa place`
      : `aucune carte « ${markeA} » dans « Meine Anfragen » : la semence de la chaine A n est pas deposee (semoir SAAT["kraftstoff-saat"] de ce fichier, joue par le conducteur). Aucune carte de la campagne n est prise a sa place` };
  },

  // ============================================================
  //  S16 · Anträge › 🏖 Urlaub beantragen
  //
  //  Modale AntragModal typ="urlaub" : Art (Urlaub / Unbezahlt frei /
  //  Fortbildung / Sonstiges), Von, Bis, Anmerkung, document optionnel, puis
  //  `submit("urlaub")` qui ecrit status:"eingereicht", trace
  //  `antrag_eingereicht` et fait sonner quatre profils.
  //
  //  LA GARDE S25 EST LA VRAIE DIFFICULTE : « un jour ne compte jamais deux
  //  fois ». On ne force donc aucune date : on lit d abord les lignes de SES
  //  demandes et on choisit le premier jour ouvre qu aucune n a deja. La
  //  marque vit dans l Anmerkung, qui remonte telle quelle dans le detail de
  //  la ligne (`detail = art + " – " + anmerkung`).
  //  Le bouton « 📄 Urlaubsantrag-Formular » de la modale ouvre un ONGLET
  //  d impression : on ne l appuie pas, une recette qui ouvre un onglet
  //  detruit le contexte de mesure des gestes suivants.
  // ============================================================
  "mitarbeiter-urlaub": async (page, o, g) => {
    const anker = "mitarbeiter-urlaub";
    const marque = MARQUE(anker);
    return antragStellen(page, o, {
      anker, icone: "🏖", marque,
      remplir: async (p, gemessen) => {
        const zeilen = (gemessen && gemessen.length) ? gemessen : await antraegeZeilen(p);
        const von = freierTag(zeilen, "2026-11-02", 20);
        if (!von) return { grund: "aucun jour ouvre libre entre le 02.11 et le 21.11 : chaque candidat est deja porte par une demande de ce Mitarbeiter (garde S25)" };
        // 09.10.2026, audit lot 1 : l Art est une JosanWahl (App.jsx
        // l.21328) ; `modalSelect` cherchait un `select` et rendait FAUX en
        // silence. « Urlaub » est le rang 0 (l.21329), libelle traduit.
        const art = (await waehlen(p, o, { innerhalb: ".modal-bg .modal:not(.frage-box)", index: 0 }, 0, { marke: "antrag-art" })).ok;
        if (!art) return { grund: "l Art « Urlaub » (1re liste de la modale, rang 0) n a pas pu etre posee" };
        const d1 = await modalDatum(p, 0, von);
        const d2 = await modalDatum(p, 1, von);
        const txt = await modalTextarea(p, 0, `${marque} · Kontrolle der Bildschirm-Rezepte`);
        if (!d1) return { grund: "le champ « Von » (1er input[type=date] de la modale) est introuvable" };
        if (!txt) return { grund: "le champ « Anmerkung » (1er textarea de la modale) est introuvable" };
        return { art_gesetzt: art, von, bis: von, anmerkung_gesetzt: txt, bis_gesetzt: d2 };
      },
    });
  },

  // ============================================================
  //  S16 · Anträge › 🤒 Krankmeldung (+ AU-Bescheinigung)
  //
  //  Meme modale, typ="krank" : Von / Bis (voraussichtlich), une piece
  //  (l AU, qui peut venir plus tard), une Anmerkung. C est le SEUL type
  //  d Antrag de priorite « kritisch », et sa cloche ne part QU A
  //  l Einsatzleitung : il faut remplacer quelqu un le matin meme.
  //
  //  L AU est jointe ici, par le meme input[type=file] que la Vorlage : le
  //  fichier est un PNG 1x1 ecrit dans le dossier temporaire du systeme,
  //  jamais un fichier du depot. La ligne le redit par son « 📎 AU ».
  //  Meme garde S25 que l Urlaub, meme recherche d un jour libre : les deux
  //  gardes sont INDEPENDANTES (le chevauchement ne compare que des demandes
  //  de MEME type), on garde neanmoins deux fenetres distinctes pour que le
  //  rapport reste lisible.
  // ============================================================
  "mitarbeiter-krank": async (page, o, g) => {
    const anker = "mitarbeiter-krank";
    const marque = MARQUE(anker);
    return antragStellen(page, o, {
      anker, icone: "🤒", marque,
      remplir: async (p, gemessen) => {
        const zeilen = (gemessen && gemessen.length) ? gemessen : await antraegeZeilen(p);
        const von = freierTag(zeilen, "2026-11-23", 20);
        if (!von) return { grund: "aucun jour ouvre libre entre le 23.11 et le 12.12 : chaque candidat est deja porte par une demande de ce Mitarbeiter (garde S25)" };
        const d1 = await modalDatum(p, 0, von);
        if (!d1) return { grund: "le champ « Krank von » (1er input[type=date] de la modale) est introuvable" };
        await modalDatum(p, 1, von);
        let au = false;
        // Hors boite de confirmation (voir le bloc de `frageBeantworten`) :
        // la boite est elle aussi un `.modal-bg .modal`.
        const champ = await p.$(".modal-bg .modal:not(.frage-box) input[type=file]");
        if (champ) { await champ.uploadFile(pngEcrire("au-bescheinigung")); await warten(900); au = true; }
        const txt = await modalTextarea(p, 0, `${marque} · Kontrolle der Bildschirm-Rezepte`);
        if (!txt) return { grund: "le champ « Anmerkung » (1er textarea de la modale) est introuvable" };
        return { von, bis: von, au_beigefuegt: au, anmerkung_gesetzt: txt };
      },
    });
  },

  // ============================================================
  //  S16 · Anträge › 💬 Gespräch anfragen
  //
  //  La plus simple des trois portes : un seul champ libre (« Thema /
  //  Wunschtermin »), aucune date, aucune garde de chevauchement. La cloche
  //  tombe sur le repli generique (dispo:verwaltung) puisque ANTRAG_ZIELE
  //  n a pas d entree dediee. Le detail de la ligne EST le texte tape :
  //  c est donc lui qui porte la marque et qui se relit.
  // ============================================================
  "mitarbeiter-gespraech": async (page, o, g) => {
    const anker = "mitarbeiter-gespraech";
    const marque = MARQUE(anker);
    return antragStellen(page, o, {
      anker, icone: "💬", marque,
      remplir: async (p) => {
        const txt = await modalTextarea(p, 0, `${marque} · Gespräch über den Einsatzbereich, gern Di/Mi`);
        if (!txt) return { grund: "le champ « Thema / Wunschtermin » (1er textarea de la modale) est introuvable" };
        return { thema_gesetzt: true };
      },
    });
  },
};

// ============================================================
//  24.09.2026 · LA CHAINE « S » (BE-KS1-S) — LE SEUL DEPOT DE CE FICHIER QUI
//  FAIT BOUGER DE L ARGENT, ET IL NE SE JOUE QUE DANS LA FENETRE DE LA
//  SEQUENCE FINALE (photo A, gestes irreversibles, restauration de A).
//
//  POURQUOI UNE CHAINE A PART. A, R, V, GA et GR partent a zero kilometre :
//  leur Freigabe vaut 0 €, et `rueckzahlungsFaelle` (kraftstoff/logic.js)
//  n admet un cas que si `betrag > 0`. Aucune ne peut faire naitre un
//  « 🔎 GELD MUSS ZURÜCK », et le cycle de la creance (kraftstoff-2,
//  kraftstoff-1 buchung-zuruecknehmen, lohn-4 kraftstoff-decide/-storno)
//  restait BLOCKED. Il faut une Anfrage :
//    · sur une SCHICHT (le cas se juge sur elle, `schichtKoordinaten`) : celle
//      que m01 porte le VENDREDI au Probekasten du moyeu BE-EL2 (second jour,
//      confirme par `hubBestaetigen`, einsatzleiter-2) — la seule Schicht de
//      m01 qui ne soit pas de la campagne ;
//    · avec une VRAIE route : depart = startpunkt de m01, arrivee = l adresse
//      d un chantier du jeu d essai (B02, puis B01 a defaut), donc un
//      Vorschlag NON NUL ;
//    · marquee « BE-KS1-S » dans le motif d un detour pose AU POINT DE DEPART
//      (0 km de plus), rendu des deux cotes (`.kf-pt em`, MeineAnfragen et
//      LeitstandAnfragen).
//  La suite de la chaine est ecrite dans les lots des autres profils :
//  kraftstoff-annehmen (arme) libere CE montant et l ecrit au carnet de la
//  fenetre ; einsatzleiter-2 SAAT « kette-s-storno » passe le vendredi
//  « Storniert » ; kraftstoff-2 joue la creance ; lohn-4 la retenue ;
//  kraftstoff-1 reprend la dette. RIEN de cela ne se defait par l ecran : la
//  RESTAURATION de la photo A le defait (state:fuelreq, plan:week,
//  state:notifv2, state:eventlog — BACKUP_KEYS ou cles de la photo).
//
//  D OU L ARMEMENT (`fensterPruefen`) : sans JOSAN_V10_SCHLUSSSEQUENZ=spielen,
//  sur le staging et avec une photo A relue, ce semoir rend BLOCKED et
//  n envoie rien. IDEMPOTENT PAR LA MARQUE : une carte « BE-KS1-S » deja
//  presente se RELIT, et son montant doit etre celui que le carnet garde.
// ============================================================

/** Le vendredi du moyeu pour la semaine du geste : la colonne qui suit celle
 *  du Probekasten (einsatzleiter-2, `spalteVon` puis `zweiteSpalteVon`). */
function hubFreitag(tag) {
  const d = new Date(`${tag || "2026-10-07"}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  const idx = (d.getUTCDay() + 6) % 7;
  const erste = idx < 6 ? idx + 1 : idx;
  const zweite = Math.min(6, erste + 1);
  const f = new Date(d.getTime() + (zweite - idx) * 86400000);
  return { iso: f.toISOString().slice(0, 10), tag: f.getUTCDate(), monat: f.getUTCMonth() + 1 };
}

/** Les adresses d arrivee de la chaine S : des chantiers du jeu d essai, que
 *  la campagne a deja fait geocoder. Aucune adresse inventee. */
const S_ZIELE = ["B02", "B01"].map((k) => ((DATENSATZ.baustellen || []).find((b) => b.key === k) || {}).adresse).filter(Boolean);

/** La Schicht du vendredi dans la PREMIERE liste de l etape ① (la seconde,
 *  « diente auch », n apparait qu apres un choix). Le libelle de date passe
 *  par `dateLabel` (locale du compte) : on ne lit que ses CHIFFRES, jour
 *  puis mois, comme les six langues de la maison les ecrivent. */
const sSchichtLesen = (page, fr) => bis(page, ({ kasten, t, m }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const liste = document.querySelector(".kfs-body .kfs-list");
  if (!liste) return null;
  const knoepfe = [...liste.querySelectorAll(":scope > button.kfs-schicht")];
  if (!knoepfe.length) return null;
  const re = new RegExp(`(^|\\D)0?${t}[./-]0?${m}([./-]|$)`);
  const treffer = knoepfe.map((b, i) => ({ i, b }))
    .filter(({ b }) => n(b.innerText).includes(kasten) && re.test(n((b.querySelector(".kfs-sd b") || {}).innerText)));
  return {
    ok: true, anzahl: knoepfe.length,
    treffer: treffer.map(({ i, b }) => ({ i, texte: n(b.innerText).slice(0, 160),
      gesperrt: !!b.querySelector(".kf-chip.rot"), an: b.classList.contains("on") })),
    alle: knoepfe.map((b) => n(b.innerText).slice(0, 90)).slice(0, 15),
  };
}, 60, 800, { kasten: KETTE_S.kasten, t: fr.tag, m: fr.monat });

/** UN depot « BE-KS1-S » par le stepper, route reelle, relu SANS recharger.
 *  Rend { ok:true, neue, weg, vorschlag } ou { ok:false, statut, lu, grund }. */
async function ksAnfrageStellenS(page, o, { marque, startAdresse, zielAdresse, entwurfCle, fr }) {
  if (entwurfCle) await entwurfOeter(page, entwurfCle);
  const liste = await kraftstoffBereich(page, o, 0);
  if (!liste.ok) return { ok: false, statut: "BLOCKED", grund: liste.grund };
  await bis(page, listeGeladen, 45);
  const zuNeu = await kraftstoffBereich(page, o, 1);
  if (!zuNeu.ok) return { ok: false, statut: "BLOCKED", grund: zuNeu.grund };

  // ① La tuile « 🛠 Schicht », puis LA Schicht du vendredi du moyeu.
  const weg = {};
  const opt = await bis(page, () => {
    const b = [...document.querySelectorAll(".kfs-opts .kfs-opt")].find((x) => String(x.innerText || "").trim().startsWith("🛠"));
    if (!b || b.disabled) return null;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, 20);
  if (!opt || !opt.ok) return { ok: false, statut: "BLOCKED", grund: "l etape ① n offre pas la tuile « 🛠 Schicht » (.kfs-opts .kfs-opt) en 20 s" };
  await warten(500);
  const sl = await sSchichtLesen(page, fr);
  weg.schichten = sl ? { anzahl: sl.anzahl, treffer: sl.treffer, alle: sl.alle } : null;
  if (!sl || !sl.ok) {
    return { ok: false, statut: "BLOCKED", lu: { weg },
      grund: "l etape ① ne rend aucune Schicht dans sa liste (.kfs-list .kfs-schicht) en 60 s : useMeineSchichten ne rend que les Schichten « bestätigt » ou a confirmer des 21 derniers jours et a venir, hors Storniert/Ausfall" };
  }
  if (sl.treffer.length !== 1) {
    return { ok: false, statut: "BLOCKED", lu: { weg },
      grund: `la liste de l etape ① porte ${sl.treffer.length} Schicht(en) « ${KETTE_S.kasten} » au ${fr.iso} (attendu : exactement une, le vendredi du moyeu). `
        + "Sans elle, pas de chaine S : le moyeu (SAAT « be-hub » d einsatzleiter-2) doit poser m01 sur le second jour du Probekasten et la confirmer ; "
        + `la liste ne garde que les QUINZE premieres Schichten (hooks.js, useMeineSchichten, \`.slice(0, 15)\`) — lues : ${JSON.stringify(sl.alle)}` };
  }
  const ziel = sl.treffer[0];
  if (ziel.gesperrt) {
    return { ok: false, statut: "BLOCKED", lu: { weg },
      grund: `la Schicht « ${ziel.texte} » porte « ⛔ nicht bestätigt » : une Kraftstoff-Anfrage ne se depose que sur une Schicht CONFIRMEE (Bloc 17). Le moyeu la confirme (einsatzleiter-2, hubBestaetigen) ; rien n a ete envoye` };
  }
  const gewaehlt = await page.evaluate((i) => {
    const liste = document.querySelector(".kfs-body .kfs-list");
    const b = liste ? [...liste.querySelectorAll(":scope > button.kfs-schicht")][i] : null;
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, ziel.i);
  if (!gewaehlt) return { ok: false, statut: "FAIL", lu: { weg }, grund: "la Schicht du vendredi a disparu de la liste entre la lecture et le clic" };
  const an = await bis(page, (kasten) => {
    const on = document.querySelector(".kfs-body .kfs-list > button.kfs-schicht.on");
    return on && String(on.innerText || "").includes(kasten) ? { ok: true, texte: String(on.innerText || "").replace(/\s+/g, " ").trim().slice(0, 160) } : null;
  }, 15, 400, KETTE_S.kasten);
  if (!an || !an.ok) return { ok: false, statut: "FAIL", lu: { weg }, grund: "le clic sur la Schicht du vendredi ne la marque pas choisie (.kfs-schicht.on) en 15 s" };
  weg.etape1 = { art: "Schicht", schicht: an.texte };
  const w1 = await kfsWeiter(page, 1);
  if (!w1.ok) return { ok: false, statut: "FAIL", lu: { weg, w1 }, grund: `l etape ① (Schicht) ne se ferme pas : ${w1.errbox || "le stepper n avance pas et l ecran ne dit rien"}` };

  // ② Depart = startpunkt de m01 ; arrivee = une adresse de chantier REELLE.
  //    Le Ziel prerempli est le NOM du Kasten (il n a pas d adresse) : il
  //    serait refuse a l envoi (« nicht gefunden »).
  await kfsFeld(page, 0, startAdresse);
  await kfsFeld(page, 1, zielAdresse);
  await warten(600);
  const w2 = await kfsWeiter(page, 2);
  if (!w2.ok) return { ok: false, statut: "FAIL", lu: { weg, w2 }, grund: `l etape ② Start/Ziel est refusee : ${w2.errbox || "le stepper n avance pas"}` };
  weg.etape2 = { start: startAdresse, ziel: zielAdresse };

  // ③ Le detour AU POINT DE DEPART porte la marque : 0 km de plus.
  const ajout = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".kfs-body button.btn-ghost.sm")].find((x) => String(x.innerText || "").includes("+"));
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!ajout) return { ok: false, statut: "FAIL", lu: { weg }, grund: "le bouton « + Umweg hinzufügen » est absent a l etape ③ : la marque de la chaine S n aurait aucun support visible" };
  await warten(400);
  const posee = await page.evaluate(({ adr, grund }) => {
    const u = document.querySelector(".kfs-umweg");
    if (!u) return false;
    const champs = [...u.querySelectorAll("input.inp")];
    if (champs.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    const pose = (el, v) => { el.focus(); setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); el.blur(); };
    pose(champs[0], adr); pose(champs[1], grund);
    return true;
  }, { adr: startAdresse, grund: marque });
  if (!posee) return { ok: false, statut: "FAIL", lu: { weg }, grund: "le detour a ete ajoute mais ses deux champs (adresse, motif) sont introuvables a l etape ③" };
  weg.etape3 = { umweg: startAdresse, grund: marque };
  await warten(600);
  const w3 = await kfsWeiter(page, 3);
  if (!w3.ok) return { ok: false, statut: "FAIL", lu: { weg, w3 }, grund: `l etape ③ Umwege est refusee : ${w3.errbox || "le stepper n avance pas"}` };

  // ④ Fahrzeug : l etoile d office, sinon la premiere ligne non bloquee.
  const fz0 = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const on = document.querySelector(".kfs-body .kfs-schicht.on");
    const sperre = document.querySelector(".kfs-body .okrow.warte");
    return { gewaehlt: on ? n(on.innerText).slice(0, 120) : null,
      sperre: sperre ? n(sperre.innerText).slice(0, 160) : null,
      angeboten: [...document.querySelectorAll(".kfs-body .kfs-schicht")].map((b, i) => ({ i, texte: n(b.innerText).slice(0, 100), aus: !!b.disabled })) };
  });
  if (fz0.sperre) return { ok: false, statut: "BLOCKED", lu: { weg, fz0 }, grund: `l etape ④ refuse le vehicule (TÜV) : ${fz0.sperre}` };
  if (!fz0.gewaehlt) {
    const libre = fz0.angeboten.find((x) => !x.aus && !x.texte.includes("⛔"));
    if (libre) {
      await page.evaluate((i) => {
        const b = [...document.querySelectorAll(".kfs-body .kfs-schicht")][i];
        if (b && !b.disabled) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
      }, libre.i);
      await warten(600);
    }
  }
  const w4 = await kfsWeiter(page, 4);
  if (!w4.ok) return { ok: false, statut: "FAIL", lu: { weg, w4 }, grund: `l etape ④ Fahrzeug est refusee : ${w4.errbox || "le stepper n avance pas"}` };

  // ⑤ Le recapitulatif redit la Schicht ET la marque, AVANT l envoi.
  const recap = await bis(page, () => {
    const r = document.querySelector(".kfs-recap");
    return r ? { ok: true, texte: String(r.innerText || "").replace(/\s+/g, " ").trim().slice(0, 600) } : null;
  }, 20);
  if (!recap || !recap.ok) return { ok: false, statut: "FAIL", lu: { weg }, grund: "l etape ⑤ ne rend aucun recapitulatif (.kfs-recap)" };
  if (!recap.texte.includes(marque) || !recap.texte.includes(KETTE_S.kasten)) {
    return { ok: false, statut: "FAIL", lu: { weg, recap: recap.texte },
      grund: `le recapitulatif ne redit pas ${!recap.texte.includes(marque) ? `la marque « ${marque} »` : ""}${!recap.texte.includes(marque) && !recap.texte.includes(KETTE_S.kasten) ? " ni " : ""}${!recap.texte.includes(KETTE_S.kasten) ? `la Schicht « ${KETTE_S.kasten} »` : ""} : rien n a ete envoye` };
  }
  // LE VORSCHLAG DOIT ETRE NON NUL, ET CALCULE. « — » pendant 240 s = aucune
  // route (Nominatim/OSRM muets) : envoyer poserait une Anfrage « Berechnung
  // folgt » sans montant, que le Leitstand ne pourrait pas liberer « a ce
  // montant ». On n envoie pas.
  let vs = null;
  const vsFin = Date.now() + ANTWORT_S * 1000;
  for (;;) {
    vs = await vorschlagLesen(page).catch(() => null);
    if ((vs && vs.wert != null) || Date.now() > vsFin) break;
    await warten(1000);
  }
  weg.vorschlag = vs;
  if (!vs || vs.wert == null || !(vs.wert >= 0.01)) {
    return { ok: false, statut: "BLOCKED", lu: { weg, recap: recap.texte },
      grund: `le recapitulatif n annonce aucun Vorschlag chiffre au-dessus de zero apres ${ANTWORT_S} s (lu : « ${vs && vs.text != null ? vs.text : "rien"} ») : sans route calculee de « ${startAdresse} » a « ${zielAdresse} », la chaine S n a pas de montant. Rien n a ete envoye` };
  }

  await toastsHorchen(page);
  await toastsHolen(page);
  const envoye = await page.evaluate(() => {
    const b = document.querySelector(".kfs-body .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!envoye) return { ok: false, statut: "FAIL", lu: { weg, recap: recap.texte }, grund: "le bouton « ⛽ Anfrage senden » (.kfs-body .btn-prim) est absent ou desactive a l etape ⑤" };

  const t0 = Date.now();
  const toasts = [];
  let porte = null, ecran = null;
  for (;;) {
    toasts.push(...(await toastsHolen(page).catch(() => [])));
    const err = toasts.find((t) => t.typ === "err");
    if (err) { porte = { refus: err.text, quelle: "toast data-typ=err" }; break; }
    ecran = await page.evaluate(() => {
      const e = document.querySelector(".kf-bereich .errbox");
      const dots = [...document.querySelectorAll(".kfs-dot")];
      const i = dots.findIndex((d) => d.classList.contains("on"));
      return {
        errbox: e ? String(e.innerText || "").replace(/\s+/g, " ").trim() : null,
        stepper: !!document.querySelector(".kfs-body"),
        stufe: i < 0 ? null : i + 1,
        liste: !!document.querySelector(".kf-bereich .kf-liste"),
      };
    }).catch(() => null);
    if (ecran && ecran.errbox) { porte = { refus: ecran.errbox, quelle: "errbox" }; break; }
    if (ecran && ecran.liste && !ecran.stepper) { porte = { ja: true }; break; }
    if (ecran && ecran.stepper && ecran.stufe != null && ecran.stufe < 5) {
      porte = { refus: `l ecran est revenu a l etape ${ecran.stufe} sans toast ni .errbox (renvoi muet de \`senden\`)`, quelle: "stepper" };
      break;
    }
    if (Date.now() - t0 > ANTWORT_S * 1000) break;
    await warten(700);
  }
  const antwortS = Math.round((Date.now() - t0) / 1000);
  const toastsLu = toasts.map((t) => `${t.typ}: ${t.text}`);
  if (!porte) {
    return { ok: false, statut: "FAIL", lu: { weg, toasts: toastsLu, ecran, attente_s: antwortS },
      grund: `la porte n a pas repondu ${ANTWORT_S} s apres « ⛽ Anfrage senden »` };
  }
  if (porte.refus) {
    const mois = /Monat|abgeschlossen/i.test(porte.refus);
    return { ok: false, statut: mois ? "BLOCKED" : "FAIL", lu: { weg, refus: porte.refus, quelle: porte.quelle, toasts: toastsLu, attente_s: antwortS },
      grund: `l envoi de la semence « ${marque} » est refuse apres ${antwortS} s : « ${porte.refus} »${mois ? " — le mois de la Schicht doit etre OUVERT (Vorspiel du conducteur)" : ""}` };
  }
  let neue = null, karten = [];
  const fin = Date.now() + ANTWORT_S * 1000;
  for (;;) {
    karten = await kfKarten(page);
    neue = karten.find((k) => karteTraegt(k, marque)) || null;
    if (neue || Date.now() > fin) break;
    await warten(1500);
  }
  if (!neue) {
    return { ok: false, statut: "FAIL", lu: { weg, toasts: toastsLu, antwort_s: antwortS, karten_nachher: karten.length },
      grund: `la porte a repondu oui mais aucune carte ne porte « ${marque} » apres ${ANTWORT_S} s supplementaires` };
  }
  if (!neue.eingereicht) {
    return { ok: false, statut: "FAIL", lu: { weg, karte: neue.texte },
      grund: "la carte « BE-KS1-S » parait mais sa pastille n est pas orange (kf-chip.orange = eingereicht)" };
  }
  return { ok: true, neue, weg, vorschlag: vs.wert, vorschlagText: vs.text, recap: recap.texte, porte: { antwort_s: antwortS, toasts: toastsLu } };
}

// ============================================================
//  LE SEMOIR KRAFTSTOFF : HORS DES ANCRES, JOUE PAR LE CONDUCTEUR.
//
//  POURQUOI PAS DANS L ANCRE « mitarbeiter-kraftstoff-anfrage » (23.09.2026).
//  Trois depots dans une ancre qui n en decrit qu un rendraient le verdict de
//  la fiche dependant de preconditions d un AUTRE profil (le Leitstand), et
//  `--nur-offen` ne rejouerait plus jamais ces depots une fois l ancre verte.
//  Or la semence A est CONSOMMEE par le Leitstand (acceptee pour toujours) et
//  R tourne entre refus et reouverture : il faut qu un tour puisse constater
//  qu elles sont la, et les reposer si elles manquent, sans rejouer la fiche.
//
//  LA FORME. `SAAT` n est PAS une table d ancres : aucune ligne de BE-PLAN.json
//  ne la nomme, le registre des 191 pages ne la lit pas, et son verdict ne
//  s inscrit pas dans BEWEIS-BE-mitarbeiter.jsonl. Le conducteur la joue en
//  tete de tour, apres le Vorspiel du mois (be-treiben), sous le compte m01,
//  et en ecrit la ligne entiere dans son propre fichier (voir le rapport du
//  23.09 : `be-lauf --saat kraftstoff-saat --ausgabe …`).
//
//  CE QU ELLE FAIT. Pour chaque chaine de `SAAT_KETTEN`, la regle est celle du
//  contrat ./_ks-beleg.mjs (`saatKetteFaellig`, fonction pure, banc
//  v10.be-semoire ⑩) : une carte de la chaine qui attend « eingereicht » est
//  RELUE, jamais doublee ; une chaine reversible (R, GR) ou dont la Freigabe
//  EST l etat de travail (V) est relue ; A et GA, une fois DECIDEES, reprennent
//  une Anfrage NEUVE seulement si un de leurs decideurs n est pas PASS au
//  registre (le doute ne fabrique jamais une seconde Freigabe). Le depot passe
//  par le meme stepper que l ancre, a zero kilometre, ET PORTE SON
//  JUSTIFICATIF (decision de le propriétaire du 24.09, 14 h). UN rechargement a la fin,
//  apres la file videe, et chaque marque doit se relire apres lui. PASS :
//  toutes les marques relues apres le rechargement (ou deja la en arrivant).
//
//  CE QU ELLE NE FAIT JAMAIS : rendre PASS sur une semence qu elle sait
//  indecidable. Une carte de la generation qui attend « eingereicht » avec un
//  justificatif inutilisable au Leitstand (`unbrauchbar`, contrat
//  ./_ks-beleg.mjs regle ②) occupe la chaine et ne se remplace pas : le semoir
//  rend BLOCKED en la nommant, et elle se tranche au pupitre.
// ============================================================
export const SAAT = {
  "kraftstoff-saat": async (page, o, g) => {
    const marken = SAAT_KETTEN.map(ksSaatMarke);
    const liste = await kraftstoffBereich(page, o, 0);
    if (!liste.ok) return { statut: "BLOCKED", lu: liste.schirm || null, grund: liste.grund };
    // 24.09.2026 (contre-verification) : sans liste posee, les trois marques
    // se lisaient « absentes » et le semoir redeposait A, R et V en double.
    const posee = await bis(page, listeGeladen, ANTWORT_S);
    if (!posee || !posee.ok) {
      return { statut: "BLOCKED", lu: { marken },
        grund: `« Meine Anfragen » n est pas posee ${ANTWORT_S} s apres l ouverture (squelette .kf-laden ou liste absente dans .kf-bereich) : chercher les marques dans une liste qui n a pas parle ferait redeposer les semences. Rien n a ete envoye` };
    }
    const avant = await kfKarten(page);
    // 24.09.2026 — CE QUI SE DEPOSE, CHAINE PAR CHAINE, PAR LE CONTRAT.
    // `saatKetteFaellig` est PURE : elle ne lit que les cartes de l ecran et le
    // dernier verdict des decideurs au registre (`letzterVerdikt`, la regle
    // meme de --nur-offen). Le semoir ne juge pas, il applique.
    const urteil = Object.fromEntries(SAAT_KETTEN.map((k) => [k, saatKetteFaellig(k, avant, letzterVerdikt)]));
    const fehlen = SAAT_KETTEN.filter((k) => urteil[k].faellig);
    const relu = SAAT_KETTEN.filter((k) => !urteil[k].faellig).map((k) => ({
      marque: ksSaatMarke(k), warum: urteil[k].warum,
      ...(urteil[k].register ? { register: urteil[k].register } : {}),
      ...(urteil[k].mangel ? { mangel: urteil[k].mangel } : {}),
      karten: urteil[k].karten.map((c) => ({ statut: c.status, stempel: c.stempel, texte: c.texte.slice(0, 200) })),
    }));

    // 24.09.2026 (correcteur) — UNE SEMENCE QUE PERSONNE NE POURRA DECIDER.
    // Une carte de la generation « -BELEG » peut attendre « eingereicht » et
    // pourtant n avoir, au Leitstand, aucun justificatif ouvrable : une
    // restauration de monde qui perd les `file:*`, une piece retiree a la
    // main. Le semoir ne le voit pas de son cote (« Meine Anfragen » ne rend
    // pas les pieces d une Anfrage) : c est le consommateur qui l a ecrit dans
    // son `lu` (`beleg_mangel`), et le contrat le relit (regle ②
    // `unbrauchbar`). Sans cette porte, le semoir restait VERT pendant que sa
    // semence bloquait la chaine pour toujours, et le motif du consommateur
    // (« c est lui qu il faut rejouer ») designait un remede inerte : ni le
    // rejeu ni `zuRejouer` ne sortent de cet etat. On rend donc BLOCKED, en
    // nommant la carte — la trancher au pupitre (la refuser, ou la retirer)
    // rend la chaine libre, et le tour suivant repose une semence porteuse.
    const unbrauchbar = SAAT_KETTEN.filter((k) => urteil[k].unbrauchbar);
    if (unbrauchbar.length) {
      return { statut: "BLOCKED",
        lu: { unbrauchbar: Object.fromEntries(unbrauchbar.map((k) => [ksSaatMarke(k), {
          mangel: urteil[k].mangel,
          karten: urteil[k].offen.map((c) => ({ statut: c.status, stempel: c.stempel, texte: c.texte.slice(0, 240) })),
        }])), semences: relu },
        grund: `${unbrauchbar.length} semence(s) de la generation « -BELEG » attendent « eingereicht » avec un justificatif INUTILISABLE au Leitstand : `
          + `${unbrauchbar.map((k) => urteil[k].warum).join(" — ")}. `
          + "Aucune n a ete redeposee : une seconde Anfrage de la meme chaine ne remplacerait pas la premiere, elle s ajouterait. Rien n a ete envoye" };
    }

    if (!fehlen.length) {
      // Relues par `sGet("state:fuelreq")`, qui sert la file locale : le
      // Leitstand, sur un autre profil Chrome, ne verrait pas une semence en file.
      const file = ausstandUrteil(await ausstandLesen(page, /state:fuelreq$/), `les semences ${marken.map((m) => `« ${m} »`).join(", ")}`, { nurGedient: true });
      if (file) return { statut: file.statut, lu: { wiedergelesen: true, semences: relu, ausstand: file.ausstand }, grund: file.grund };
      return { statut: "PASS", lu: { wiedergelesen: true, semences: relu } };
    }

    const mNom = liste.mitarbeiter || "";
    const ma = maDuMonde(mNom);
    const startAdresse = (ma && ma.startpunkt) || "";
    if (!startAdresse) {
      return { statut: "BLOCKED", lu: { mitarbeiter: mNom, fehlen: fehlen.map(ksSaatMarke) },
        grund: `le sol ne donne aucun point de depart pour « ${mNom} » : l etape ② exige une adresse exacte et la recette n en invente pas` };
    }
    const entwurfCle = ma ? "v2:kraftstoff:entwurf:" + ma.id : null;
    const entwurfAlt = entwurfCle ? await entwurfLesen(page, entwurfCle) : null;
    const entwurf = { schluessel: entwurfCle, gefunden: entwurfAlt != null, wiederhergestellt: null };

    let ergebnis = null;
    const deposes = [];
    try {
      for (const kette of fehlen) {
        const m = ksSaatMarke(kette);
        // 24.09.2026 (decision de le propriétaire, 14 h) — LA SEMENCE PORTE SON
        // JUSTIFICATIF : sans piece, `dateiGeprueft` est levee d office
        // (`[].every(...)` vaut vrai) et le « ✓ Annehmen » du consommateur ne
        // prouverait rien de la garde.
        const d = await ksAnfrageStellen(page, o, { marque: m, startAdresse, entwurfCle, beleg: ksBelegEtikett(kette) });
        if (!d.ok) {
          // On s arrete : la semence suivante se deposera au tour suivant,
          // et celles deja posees se RELIRONT (la marque fait l idempotence).
          ergebnis = { statut: d.statut, lu: { relu, deposes, echec: m, warum: urteil[kette].warum, ...(d.lu || {}) }, grund: `semence « ${m} » : ${d.grund}` };
          break;
        }
        deposes.push({ marque: m, warum: urteil[kette].warum, karte: d.neue.texte, beleg: d.beleg, markiert: d.markiert, weg: d.weg, porte: d.porte });
      }
      if (!ergebnis) {
        const nach = await ksNachNeuladen(page, o, marken);
        ergebnis = nach.ok
          ? { statut: "PASS", lu: { relu, deposes,
              nach_neuladen: Object.fromEntries(marken.map((m) => [m, nach.gefunden[m].texte])),
              schreibungen: nach.schreibungen } }
          : { statut: nach.statut, lu: { relu, deposes, gefunden: nach.gefunden || null, schreibungen: nach.schreibungen, ausstand: nach.ausstand || null }, grund: nach.grund };
      }
    } finally {
      Object.assign(entwurf, await entwurfZurueck(page, entwurfCle, entwurfAlt));
    }
    ergebnis.lu = { ...(ergebnis.lu || {}), entwurf };
    return ergebnis;
  },

  // ------------------------------------------------------------
  //  24.09.2026 · « kraftstoff-saat-s » — LA SEMENCE DE LA CHAINE S, sous m01,
  //  DANS LA FENETRE SEULEMENT (en-tete « LA CHAINE S » plus haut). Le
  //  conducteur be-schluss la pose par l ancre ARMEE
  //  « mitarbeiter-kraftstoff-anfrage » ; ce semoir en est la meme fonction
  //  pour un `be-lauf --saat kraftstoff-saat-s` joue a la main.
  // ------------------------------------------------------------
  "kraftstoff-saat-s": (page, o, g) => ketteSSaeen(page, o, g),
};

/** LA SEMENCE DE LA CHAINE S. PASS : la carte « BE-KS1-S » se relit apres UN
 *  rechargement, orange, et son Vorschlag (non nul) est ecrit au carnet de la
 *  fenetre, cle `kette_s`, pour kraftstoff-annehmen. Rejouee, elle relit
 *  sans reposer. Hors fenetre : BLOCKED, rien n est envoye. */
async function ketteSSaeen(page, o, g) {
  {
    const fenster = fensterPruefen(page);
    if (!fenster.ok) {
      return { statut: "BLOCKED", lu: { armiert: fenster.armiert },
        grund: `semence « BE-KS1-S » non posee : ${fenster.grund}. Elle fait bouger de l argent reel (Vorschlag non nul, Freigabe, creance) et ne se defait que par la restauration de la photo A` };
    }
    const marque = KETTE_S.marke;
    const fr = hubFreitag((g && g.tag) || "2026-10-07");
    if (!fr) return { statut: "BLOCKED", grund: `jour du geste illisible (« ${g && g.tag} ») : le vendredi du moyeu ne se calcule pas` };
    const liste = await kraftstoffBereich(page, o, 0);
    if (!liste.ok) return { statut: "BLOCKED", lu: liste.schirm || null, grund: liste.grund };
    const posee = await bis(page, listeGeladen, ANTWORT_S);
    if (!posee || !posee.ok) {
      return { statut: "BLOCKED", lu: { marque },
        grund: `« Meine Anfragen » n est pas posee ${ANTWORT_S} s apres l ouverture : chercher la marque dans une liste qui n a pas parle ferait redeposer la semence. Rien n a ete envoye` };
    }
    const mNom = liste.mitarbeiter || "";
    const ma = maDuMonde(mNom);
    if (!ma || ma.id !== KETTE_S.mitarbeiter) {
      return { statut: "BLOCKED", lu: { mitarbeiter: mNom },
        grund: `la chaine S se depose sous ${KETTE_S.mitarbeiter} (le contrat du moyeu : m01 porte le vendredi du Probekasten) ; la session est celle de « ${mNom || "?"} ». Rien n a ete envoye` };
    }
    const notiz = ketteSLesen(fenster.sha);

    // Le rejeu : la carte de CETTE fenetre est deja la, on la relit.
    const avant = await kfKarten(page);
    const schon = avant.find((k) => karteTraegt(k, marque)) || null;
    if (schon) {
      if (!notiz || !(notiz.vorschlag > 0)) {
        return { statut: "BLOCKED", lu: { karte: schon.texte, notiz },
          grund: "une carte « BE-KS1-S » existe deja, mais le carnet de la fenetre (SEQUENZ-STAND.json, cle schluss_be.kette_s, liee a l empreinte de la photo A) ne connait pas son montant : elle vient d une autre fenetre ou d un autre poste. Ce semoir ne la reprend pas a son compte" };
      }
      const file = ausstandUrteil(await ausstandLesen(page, /state:fuelreq$/), `la semence « ${marque} »`, { nurGedient: true });
      if (file) return { statut: file.statut, lu: { wiedergelesen: true, karte: schon.texte, ausstand: file.ausstand }, grund: file.grund };
      return { statut: "PASS", lu: { wiedergelesen: true, karte: schon.texte, eingereicht: schon.eingereicht, notiz } };
    }

    const startAdresse = ma.startpunkt || "";
    if (!startAdresse) return { statut: "BLOCKED", lu: { mitarbeiter: mNom }, grund: "le sol ne donne aucun point de depart pour m01 : l etape ② exige une adresse exacte" };
    if (!S_ZIELE.length) return { statut: "BLOCKED", grund: "le jeu d essai ne donne l adresse d aucun chantier B02/B01 : la route reelle de la chaine S n a pas d arrivee" };
    const entwurfCle = "v2:kraftstoff:entwurf:" + ma.id;
    const entwurfAlt = await entwurfLesen(page, entwurfCle);
    const entwurf = { schluessel: entwurfCle, gefunden: entwurfAlt != null, wiederhergestellt: null };
    let ergebnis = null;
    try {
      let d = null;
      const versuche = [];
      for (const zielAdresse of S_ZIELE) {
        d = await ksAnfrageStellenS(page, o, { marque, startAdresse, zielAdresse, entwurfCle, fr });
        versuche.push({ ziel: zielAdresse, ok: d.ok, statut: d.statut || null, grund: d.grund || null });
        // Une autre arrivee ne se tente que si RIEN n est parti : route non
        // calculee (BLOCKED avant l envoi). Un refus de la porte ou une carte
        // introuvable arrete tout — un second envoi doublerait la semence.
        if (d.ok || !(d.statut === "BLOCKED" && /Rien n a ete envoye/.test(String(d.grund || "")))) break;
      }
      if (!d.ok) {
        ergebnis = { statut: d.statut, lu: { versuche, ...(d.lu || {}) }, grund: `semence « ${marque} » : ${d.grund}` };
      } else {
        const nach = await ksNachNeuladen(page, o, [marque]);
        if (!nach.ok) {
          ergebnis = { statut: nach.statut, lu: { versuche, gefunden: nach.gefunden || null, schreibungen: nach.schreibungen, ausstand: nach.ausstand || null }, grund: nach.grund };
        } else {
          const n = ketteSSchreiben(fenster.sha, {
            marke: marque, mitarbeiter: KETTE_S.mitarbeiter, name: mNom,
            schicht: d.weg.etape1 ? d.weg.etape1.schicht : null, freitag: fr.iso,
            start: startAdresse, ziel: d.weg.etape2 ? d.weg.etape2.ziel : null,
            vorschlag: d.vorschlag, vorschlag_text: d.vorschlagText, deponiert_am: new Date().toISOString(),
          });
          ergebnis = { statut: "PASS", lu: { versuche, karte: nach.gefunden[marque].texte, weg: d.weg, recap: d.recap,
            porte: d.porte, schreibungen: nach.schreibungen, carnet: n,
            restauration: "state:fuelreq (l Anfrage) et state:notifv2 (la cloche dispo:kraftstoff) reviennent a la photo A ; le brouillon local du stepper est remis ci-dessous" } };
        }
      }
    } finally {
      Object.assign(entwurf, await entwurfZurueck(page, entwurfCle, entwurfAlt));
    }
    ergebnis.lu = { ...(ergebnis.lu || {}), entwurf, fenster: { photo_sha: String(fenster.sha).slice(0, 16), alter_h: fenster.alter_h } };
    return ergebnis;
  }
}
