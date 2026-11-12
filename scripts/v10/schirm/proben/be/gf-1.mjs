// ============================================================
//  BLOC BE · gf · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S42  chefin-digest  Zahlen-Cockpit › Morgen-Digest — « Heute zuerst »
//   S42  chefin-kacheln  Zahlen-Cockpit › Dashboards je Abteilung — la tuile cliquable
//   S42  chefin-mitarbeiter-dashboard  Zahlen-Cockpit › Mitarbeiter-Dashboard — la ligne qui ouvre le dossier
//   S43  chefin-zuweisen  Zahlen-Cockpit › Aufgabe zuweisen
//   S43  chefin-bericht-lesen  Berichte › Bericht lesen
//   S43  chefin-bericht-archivieren  Berichte › Bericht archivieren
//   S44  chefin-bericht-wiederherstellen  Berichte › Archiv › Bericht wiederherstellen
//   S44  chefin-bericht-loeschen  Berichte › Bericht löschen
//   S44  chefin-organisation-zuruecknehmen  Koordination › Organisation d'une tâche — la retirer
//   S44  chefin-pruefung-aufheben  Koordination › Prüfung d'une tâche — l'annuler
// ============================================================
//
//  CE QUI GUIDE CE LOT, ecrit une fois pour les dix gestes.
//
//  1. LA LANGUE DE L ECRAN N EST PAS UNE PREUVE. Tous les libelles de ces
//     ecrans passent par tt() ; un poste laisse en francais ou en turc
//     rendrait « Ouvrir » au lieu de « Öffnen ». Chaque lecture vise donc une
//     CLASSE ou un data-testid que la traduction ne touche pas :
//       · le digest       → .koo-digest, .koo-digest-z, .warnrow.koo-warnzeile
//       · les tuiles      → .gf-kacheln .kf-item(.klickbar), .gf-kachel-haupt
//       · le personnel    → .ts-karten table.tbl tbody tr.klickbar
//       · l assignation   → la section dont le .sec-n porte « 📌 »
//       · les rapports    → [data-testid="bericht-gelesen"], [data-testid="bericht-f-suche"]
//       · une tache       → .taa-zeile, sa pastille .wchip (amber/green/blue)
//       · la boite        → .modal-bg .modal.frage-box, .m-actions .btn-prim
//     Les emojis (📌 📤 🌅 🔎 🗂 🗑) ne sont jamais traduits non plus : ils
//     servent d ancre quand aucune classe ne distingue deux sections.
//
//  2. ON MESURE L EFFET, JAMAIS LE CLIC. Les quatre gestes du bas passent par
//     la boite de la maison (frage) : le clic sur le bouton de la ligne
//     n ouvre qu une question, il ne decide rien. Chaque geste confirme DANS
//     la boite, puis relit la liste jusqu a ce que le fait paraisse.
//
//  3. UN STATUT SE LIT DANS SA PASTILLE. « geprueft » se prouve par le jeton
//     « 🔎 <prüfer> » de .taa-marken, jamais par la presence du bouton qui
//     PROPOSE de lever la Prüfung. Et la levee se prouve par la DISPARITION
//     de ce meme jeton, apres l avoir vu present : une absence seule ne
//     prouverait rien, puisqu elle est aussi l etat de depart.
//
//  4. LES PRECONDITIONS SE FABRIQUENT A L ECRAN. Trois de ces fonctions
//     exigent un objet qui n existe pas dans le monde des quatorze jours :
//     un Bericht a lire, ranger, restaurer et effacer ; une Aufgabe dont une
//     Organisation a ete acceptee ; une Aufgabe deja geprueft. Ils sont
//     crees ici, par les ecrans de la maison (BERICHT AN DIE LEITUNG du coin
//     « Meine Aufgaben », AUFGABE ZUWEISEN du Zahlen-Cockpit), jamais par la
//     base. Le nom porte le tampon du lancement (LAUF) : deux lancements ne
//     se marchent pas dessus, et aucun objet de la campagne n est touche.
//
//  5. AUCUNE DONNEE DE LA CAMPAGNE N EST EFFACEE (ordre du 13.09). Le geste
//     « Bericht löschen » n efface QUE le rapport que ce lot vient d ecrire.
//
//  6. ON NE CONFIRME QUE CE QU ON A LU. Un `.btn-prim` de boite est le bouton
//     de danger de N IMPORTE QUELLE boite ouverte a cet instant — « Ja,
//     löschen », « Ja, stornieren », « Ja, Prüfung aufheben » portent tous la
//     meme classe, et un modal survivant d un geste precedent se laisserait
//     confirmer en aveugle sur un objet de la campagne. Toutes les boites de
//     ces ecrans NOMMENT leur objet : en en-tete pour la lecture
//     (frage({titel: b.titel})), dans la ligne de texte pour les questions de
//     danger (frage({text: b.titel}) ou {text: t.titel}). Aucun `boxOk` n est
//     donc appele nu dans ce fichier : tout passe par `boxOkFuer(page, titre)`,
//     qui relit la boite, exige que le titre de CE lot y paraisse, et referme
//     par le bouton gris toute boite etrangere sans rien decider. Une boite
//     etrangere rend BLOCKED, jamais FAIL : ce n est pas la fonction qui a
//     failli, c est la recette qui refuse de decider a l aveugle.
//
//  7. UNE ECRITURE MET UNE A TROIS MINUTES, ET SON SILENCE N EST PAS UN REFUS.
//     Trois portes de ce lot ATTENDENT leur ecriture avant de rendre la main :
//     l envoi d un Bericht (TodoEcke.jsx, `const senden = async`, qui n atteint
//     son toast « Bericht an die Leitung gesendet » et son `setF(null)` qu apres
//     l await de `ko.berichtSpeichern`), la pose d une Aufgabe (GfCockpit.jsx,
//     `function ZuweisenBox` puis `const save = async`, meme forme autour de
//     `ko.todoSpeichern`), et l OUVERTURE de la boite de lecture (GfCockpit.jsx,
//     `const lesen = async (b)`, ou la marque « gelesen » s ecrit avant le
//     frage). Sous le balayage, huit profils ecrivent en meme temps et la file
//     serialise par cle. Un cap de 20 ou 30 s jugeait donc une ecriture encore
//     en vol et accusait la porte d avoir refuse. Ce fichier ne lit plus l effet
//     a la montre : il ramasse la REPONSE de la porte (son toast, guette armee
//     AVANT le clic — un toast ok ne vit que 2,6 s, App.jsx, `TOAST_MS={ok:2600`),
//     cite un refus mot pour mot, et ne donne un cap long qu au silence.
//
//  8. AUCUN NUMERO DE LIGNE DANS UN MOTIF. src/legacy/App.jsx et les modules
//     sont reecrits en permanence par l autre fenetre : un numero ecrit ici est
//     faux dans l heure — au 23.09 la fonction citee « GfCockpit.jsx:226-232
//     zuweisen » s appelle `save` et vit ailleurs, et `berichtSpeichern` a
//     glisse de 879 a 911. Tout `grund` de ce fichier cite donc une ANCRE que
//     l on retrouve par grep (nom de fonction, selecteur, texte de garde).
//
//  9. UNE ATTENTE PEUT S ARRETER SUR UN INDICE ; UN VERDICT, JAMAIS.
//     Le monteur n a aucun cap par geste (rz-be-gf.schirm.mjs) et la maison
//     borne le TOUR entier a SCHIRM_SONDE_MAX_MIN = 1 minute par sonde
//     (scripts/v10/moteur/logik.mjs, `schirmPlafondMin`) : une sonde qui
//     depense dix minutes sur UN geste muet mange le budget des autres, et le
//     balayage estampille alors BLOCKED des gestes non juges — des PASS
//     corrects perdus. Les attentes longues de ce fichier s arretent donc tot
//     quand window.__josanInFlight est reste a 0 un long moment.
//
//     MAIS CE ZERO NE PROUVE PAS LE REPOS, ET LE TOUR PRECEDENT LE FAISAIT
//     DIRE. Le compteur est pose par scripts/v10/gemeinsam.mjs, ancre
//     `ZAEHLER_QUELLE` : il n habille QUE `window.storage.set`. Or une
//     commande de depot commence par une LECTURE reseau qu il ne voit pas
//     (src/lib/storage.js, ancre `export async function sGet` :
//     `await window.storage.get(key, true)`), et l attente dans la file n est
//     pas comptee non plus (meme fichier, ancre `export function sSeriell` :
//     `vorher.then(lauf1, lauf1)`). Une ecriture « d une a trois minutes »
//     passe donc une bonne part de son temps a ZERO en vol.
//     CONSEQUENCE TENUE DANS TOUT CE FICHIER : un arret sur ce zero (`inRuhe`)
//     est une ECONOMIE DE BUDGET, jamais une preuve. Il ne produit AUCUN FAIL
//     — au pire un BLOCKED — et aucun motif n ecrit « plus aucune ecriture
//     dont X puisse dependre ». La fenetre de calme exigee est passee de 8 s a
//     25 s pour qu une simple lecture lente ne la declenche pas.
//
// 10. LE MOTIF OBLIGATOIRE DES GESTES DESTRUCTEURS (bascule du 23.09).
//     Les boites de danger de la maison exigent desormais un motif, et le
//     bouton de confirmation reste FERME sans lui (Bestaetigen.jsx :
//     `textOk = !eingabe.pflicht || !!freitext.trim()`, et `frei` exige textOk
//     ET `wortStimmt`). Une seule porte de ce fichier repond aux boites —
//     `boxOkFuer` — et c est elle, et elle seule, qui remplit : le MOTIF quand
//     la boite en porte un, puis le MOT quand elle en garde un en plus, puis
//     confirme. Elle ne CONTOURNE jamais le champ : un bouton encore ferme
//     apres cela sort en FAIL/BLOCKED qui NOMME le champ reste vide et le titre
//     du bouton ferme. Et ce que le motif porte n est pas une phrase de
//     remplissage : c est la marque du lot, l ancre du geste, le jour joue et
//     le tampon du lancement (`motivMarke`), pour que chaque geste destructeur
//     de cette recette se retrouve ensuite dans le Verlauf et sur les cartes —
//     l idempotence que ces lots viennent de recevoir s en sert pour reconnaitre
//     SON propre geste au lieu d en poser un second.
// ============================================================
import {
  warten, maName, DATENSATZ, schreibungenAbwarten,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";

// Le tampon de CE lancement : les objets fabriques ici s en servent pour
// porter un nom unique, relisible, et jamais confondu avec ceux d hier.
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");
const NOM_BERICHT = `BE-GF Lagebericht ${LAUF}`;
const NOM_ZUWEISEN = `BE-GF Zuweisung ${LAUF}`;
const NOM_ORG = `BE-GF Organisation ${LAUF}`;
/** CE QUI RESTE POSE QUAND LA CHAINE « Organisation » CASSE EN SON MILIEU, et
 *  le geste exact qui le repare a la main.
 *
 *  23.09 — la chaine de `chefin-organisation-zuruecknehmen` ACCEPTE une
 *  Organisation avant de la retirer. Si elle echoue entre les deux, l objet
 *  reste a « akzeptiert » : ce n est pas un objet de la campagne (il porte le
 *  tampon du lauf et ce lot l a fabrique lui-meme), donc rien n est abime chez
 *  le propriétaire — mais le PROCHAIN passage du meme geste ne retrouvera plus le bloc
 *  « Organisation vorschlagen », et le rouge d aujourd hui deviendrait un
 *  BLOCKED de demain. Le motif porte donc toujours la porte de retour, en
 *  entier : elle est EN DEUX TEMPS (un lien qui ouvre un champ, un motif
 *  obligatoire, puis le bouton, puis la question), et c est faute de l avoir
 *  cherchee jusqu au bout que deux recettes ont laisse le monde casse le
 *  17.09. */
const REST_ORG = ` · CE QUI RESTE POSE : l Organisation de la tache « ${NOM_ORG} » est ACCEPTEE et n a pas ete retiree.`
  + " AU PUPITRE, la porte de retour existe et se prend en DEUX TEMPS : Koordination › Überwachung, carte de cette tache, bouton « ↺ Organisation » (il ouvre un champ « Begründung »), saisir un motif — le bouton « ↺ Zurücknehmen » reste ferme sans lui —, puis confirmer la question « Ja, Übernahme zurücknehmen »."
  + " Objet du lot, jamais de la campagne : aucune donnee de le propriétaire n est touchee.";
const NOM_PRUEF = `BE-GF Pruefung ${LAUF}`;
// Le jour du lauf BE : l horloge de la page y est posee par le lanceur.
const TAG_ISO = "2026-10-07";

/** LA MARQUE DU LOT DANS LE MOTIF D UN GESTE DESTRUCTEUR, et pourquoi ce
 *  champ obligatoire est un GAIN et non une corvee.
 *
 *  Depuis la bascule du 23.09, les boites de confirmation des gestes
 *  destructeurs exigent un motif (Bestaetigen.jsx, `eingabe.pflicht` :
 *  `textOk = !eingabe.pflicht || !!freitext.trim()`, et `frei` exige textOk).
 *  Ce texte remonte tel quel a la porte (`onOk(freitext)`) et se retrouve
 *  ensuite dans le Verlauf et sur les cartes. Y ecrire la marque du lot, son
 *  ancre et le jour joue donne a chaque geste destructeur de cette recette une
 *  TRACE RELISIBLE : au tour suivant, le lot reconnait SON propre geste au lieu
 *  d en poser un second — c est exactement l idempotence que ces lots viennent
 *  de recevoir. Le tampon du lancement (LAUF) distingue en plus deux passages
 *  du meme jour. */
const MARKE = "BE-GF";
const motivMarke = (anker, was) => `${MARKE} · ${anker} · ${TAG_ISO} · Lauf ${LAUF}`
  + (was ? ` — ${was}` : "");

// ------------------------------------------------------------
//  Les outils de ce lot. Tout ce qui lit vise une classe, jamais un mot.
// ------------------------------------------------------------

/** Attend qu une lecture de page devienne vraie ; rend la derniere valeur lue.
 *  §7.7 du contrat : on attend le FAIT, pas une duree. */
async function bisWahr(lire, pruefen, sekunden = 20) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    try { letzte = await lire(); } catch { letzte = null; }
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte };
    if (Date.now() > fin) return { ok: false, wert: letzte };
    await warten(400);
  }
}

// ------------------------------------------------------------
//  LA REPONSE DE LA PORTE, ET POURQUOI ON NE LA LIT PLUS A LA MONTRE.
//
//  17.09.2026 — le second tour a rendu « chefin-bericht-lesen » BLOCKED avec
//  « le formulaire du Bericht est reste ouvert apres Senden : la porte a
//  refuse l ecriture ». Elle n avait rien refuse. `senden` (TodoEcke.jsx,
//  `const senden = async`) AWAIT `ko.berichtSpeichern(...)` puis, et seulement
//  alors, pose le toast « Bericht an die Leitung gesendet » et `setF(null)` :
//  la fermeture du formulaire est bien la reponse de la porte, mais elle
//  arrive quand l ECRITURE est finie. Sous le balayage, huit profils ecrivent
//  en meme temps, le magasin serialise par cle (src/lib/storage.js,
//  `export function sSeriell(key,fn)`) et chaque commande enchaine ses suites
//  (ligne de Verlauf sur state:eventlog, cloches sur state:notifv2) : une a
//  trois minutes. Les 30 s d attente jugeaient une ecriture ENCORE EN FILE — et
//  le rapport, lui, arrivait apres, puisque les trois gestes Bericht suivants
//  le retrouvaient dans ALLE BERICHTE.
//
//  On mesure donc la REPONSE, pas la duree : le toast de la porte, ramasse
//  PAR ELEMENT avant le clic (un toast « ok » ne vit que 2,6 s — App.jsx,
//  `TOAST_MS={ok:2600` — une relecture posterieure le manque), un toast
//  « err »/« warn » etant un REFUS cite mot pour mot et rendu tout de suite.
//  Le conteneur porte data-testid="toasts" et chaque toast data-testid="toast"
//  avec son data-typ (App.jsx, grep `data-testid="toast" data-typ=`) : le TYPE
//  est le seul fait que tt() ne traduit pas.
//
//  CE QUE CETTE GUETTE NE DOIT PAS DEVENIR. Elle mesure des ecritures : elle
//  n a pas le droit de peser sur elles. D ou trois regles tenues plus bas —
//  elle s accroche au SEUL conteneur des toasts quand il existe (et non a tout
//  document.body), son journal est rogne, et elle est DESARMEE des que la
//  reponse est ramassee. « La sonde change le monde qu elle mesure » a deja
//  coute assez cher ailleurs.
// ------------------------------------------------------------

/** Arme la guette et rend la MARQUE : le NUMERO du dernier toast deja vu.
 *  Tout ce qui porte un numero plus grand est la reponse a NOTRE geste. A
 *  appeler juste AVANT le clic ; une navigation vide `window`, il faut donc
 *  la rearmer.
 *
 *  17.09 — CE QUE RENDAIT LE CATCH, ET POURQUOI C ETAIT UN FAUX REFUS. Cette
 *  fonction rendait `0` quand l armement jetait. Mais `window.__gfToasts`
 *  survit d un geste a l autre sur la MEME page (le monteur fond les quatre
 *  lots gf dans une seule session, rz-be-gf.schirm.mjs) : une marque 0 faisait
 *  relire tout l historique et prendre le PLUS ANCIEN toast pour reponse. Un
 *  « err » d un geste precedent devenait alors un refus cite mot pour mot
 *  — « la porte a REFUSE l envoi du Bericht : "…" » — pour un clic que
 *  personne n avait refuse : un verdict qui parle au nom de l app. Un echec
 *  d armement rend donc `null`, JAMAIS un nombre, et `null` est traite comme
 *  une guette PERDUE, c est-a-dire un defaut d instrument que le motif nomme.
 *
 *  La marque est un NUMERO et non un index : le journal peut etre rogne sans
 *  decaler aucune lecture. */
async function toastWache(page) {
  try {
    const r = await page.evaluate(() => {
      if (!window.__gfToasts) { window.__gfToasts = []; window.__gfToastNr = 0; window.__gfToastGesehen = new WeakSet(); }
      window.__gfSammeln = () => {
        const wanne = document.querySelector("[data-testid=toasts]") || document;
        for (const t of wanne.querySelectorAll("[data-testid=toast]")) {
          if (window.__gfToastGesehen.has(t)) continue;
          const txt = String(t.innerText || "").replace(/\s+/g, " ").trim();
          if (!txt) continue;              // le noeud parait avant son texte
          window.__gfToastGesehen.add(t);
          window.__gfToasts.push({ nr: ++window.__gfToastNr, typ: t.getAttribute("data-typ") || "", text: txt.slice(0, 240), zeit: Date.now() });
        }
        // Le journal ne grossit pas sans fin sur une session de quatre lots.
        if (window.__gfToasts.length > 40) window.__gfToasts.splice(0, window.__gfToasts.length - 40);
      };
      window.__gfSammeln();
      if (!window.__gfToastWache) {
        // On s accroche au conteneur des toasts quand il est la : un observateur
        // sur tout document.body rappelle a chaque rendu de l app, pendant les
        // ecritures memes que l on chronometre.
        const ziel = document.querySelector("[data-testid=toasts]") || document.body;
        window.__gfToastWache = new MutationObserver(() => { try { window.__gfSammeln(); } catch { /* un rendu de plus n est pas une panne */ } });
        window.__gfToastWache.observe(ziel, { childList: true, subtree: true, characterData: true });
      }
      return window.__gfToastNr;
    });
    return typeof r === "number" ? r : null;
  } catch { return null; }   // JAMAIS 0 : voir l en-tete de cette fonction.
}

/** Desarme la guette, apres un dernier ramassage. A appeler des que la
 *  reponse d un geste est prise : rien ne justifie qu un MutationObserver de
 *  la sonde vive toute la session par-dessus les ecritures qu elle mesure. */
async function toastWacheAus(page) {
  try {
    await page.evaluate(() => {
      if (window.__gfSammeln) { try { window.__gfSammeln(); } catch { /* rien a ramasser */ } }
      if (window.__gfToastWache) { window.__gfToastWache.disconnect(); window.__gfToastWache = null; }
    });
  } catch { /* une page partie n a plus de guette a desarmer */ }
}

/** UN TOAST DE PLAINTE — type « err » (le composant passe `e.message`) ou
 *  « warn » (champ vide). CE N EST PAS, A LUI SEUL, UN REFUS DE NOTRE GESTE.
 *
 *  23.09 — POURQUOI CE MOT A CHANGE. Ce fichier citait le premier err/warn
 *  venu comme « la porte a REFUSE … ». Or l app en pose HORS DE TOUT CLIC, et
 *  les deux chemins se retrouvent par grep dans src/legacy/App.jsx :
 *   · ancre `spiegelSchreiben` — son catch de collision fait
 *     `toast(tt("Ein anderes Gerät war schneller …"), "err")`. Il part sur
 *     l ecriture de N IMPORTE QUEL setter de la maison (setConf, setBrett,
 *     setMsgs…), y compris celle qu un autre onglet ou l abonnement temps reel
 *     declenche : rien ne la rattache a notre clic ;
 *   · ancre `rechteToastRef.current!==jetzt` — un `toast(…, "warn")` pose au
 *     changement de profil, dans un useEffect, sans aucun clic.
 *  Sous le balayage, l un des deux peut tomber entre la marque et la reponse
 *  de la porte. Une plainte est donc un INDICE que le motif NOMME avec son
 *  incertitude ; le verdict, lui, se prend sur l EFFET (le formulaire qui se
 *  referme, la ligne qui parait), que ce fichier mesure de toute facon. */
const istKlage = (t) => !!t && (t.typ === "err" || t.typ === "warn");

/** La reponse de la porte : le premier toast NUMEROTE APRES la marque.
 *
 *  L ARRET ANTICIPE EST UNE ECONOMIE, PAS UNE PREUVE (regle 9 de l en-tete).
 *  On attend au plus `sekunden`, MAIS on s arrete quand window.__josanInFlight
 *  est reste a 0 pendant `ruheNachlauf` secondes. Ce compteur n habille que
 *  `window.storage.set` (scripts/v10/gemeinsam.mjs, ancre `ZAEHLER_QUELLE`) :
 *  il ne voit ni la lecture reseau de `sGet` ni l attente dans la file de
 *  `sSeriell` (src/lib/storage.js). Son zero ne dit donc pas « rien n est en
 *  cours » — seulement « aucun depot n est parti depuis 25 s ». Cet arret ne
 *  fabrique JAMAIS un FAIL a lui seul ; il est rapporte dans `inRuhe` et les
 *  appelants s en servent pour choisir une patience, pas un verdict. Le
 *  compteur ABSENT (null) ne vaut evidemment pas repos : patience entiere.
 *
 *  `wacheFehlt` dit que la guette n existait pas ou a disparu (navigation) :
 *  on rend la main TOUT DE SUITE — un silence lu sans instrument est un defaut
 *  d instrument, pas de l app, et le motif le nomme ainsi.
 *
 *  `klage` porte le texte du premier toast err/warn ramasse. Il est rendu pour
 *  etre CITE, jamais pour trancher : voir l en-tete de `istKlage`. */
async function antwortAbwarten(page, marke, { sekunden = 180, ruheNachlauf = 25 } = {}) {
  const t0 = Date.now();
  const sec = () => Math.round((Date.now() - t0) / 1000);
  const stummRendu = (x) => ({ antwort: null, toasts: [], klage: null, stumm: true,
    nach_s: sec(), schreibungen: null, wacheFehlt: false, inRuhe: null, ...x });

  // La guette n a jamais ete armee : inutile de sonder 180 s un journal qui
  // n existe pas. C est le defaut d instrument, dit d emblee.
  if (typeof marke !== "number") return stummRendu({ wacheFehlt: true });

  let ruheSeit = null;                       // depuis quand la page est au repos
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let neu = [];
    let wacheWeg = false;
    try {
      const r = await page.evaluate((m) => (window.__gfToasts ? window.__gfToasts.filter((t) => t.nr > m) : null), marke);
      if (r === null) wacheWeg = true; else neu = r;
    } catch { /* une page qui ne repond pas ce tour-ci repondra au suivant */ }

    if (neu.length) {
      const antwort = neu[0];
      return { antwort, toasts: neu, klage: istKlage(antwort) ? antwort.text : null,
        // `alleinig` : ce toast etait le SEUL a paraitre dans ce tour de
        // boucle. Meme seul il n est pas prouve NOTRE (voir `istKlage`) ;
        // plusieurs toasts d un coup, en revanche, disent tout haut que la
        // page en pose pour d autres raisons que notre clic.
        alleinig: neu.length === 1,
        stumm: false, nach_s: sec(), schreibungen: null, wacheFehlt: false, inRuhe: null };
    }
    // `window.__gfToasts` a disparu : la page a navigue ou a ete rechargee
    // sous nos pieds. Rien de plus ne viendra de cette guette.
    if (wacheWeg) return stummRendu({ wacheFehlt: true });

    let inFlight = null;
    try { inFlight = await page.evaluate(() => (typeof window.__josanInFlight === "number" ? window.__josanInFlight : null)); } catch { inFlight = null; }
    if (inFlight === 0) { if (ruheSeit === null) ruheSeit = Date.now(); }
    else ruheSeit = null;
    if (ruheSeit !== null && Date.now() - ruheSeit >= ruheNachlauf * 1000) {
      return stummRendu({ inRuhe: true, schreibungen: { ok: true, inFlight: 0, sekunden: Math.round((Date.now() - ruheSeit) / 1000) } });
    }

    if (Date.now() > fin) {
      const schreibungen = await schreibungenAbwarten(page, 5);
      return stummRendu({ inRuhe: false, schreibungen });
    }
    await warten(400);
  }
}

/** Le mot d une reponse, pour un `grund`. Il RAPPORTE ce qui a ete entendu ; il
 *  n attribue rien. Un toast est cite comme « un toast a paru », jamais comme
 *  « la porte a repondu » : rien, dans le journal des toasts, ne rattache un
 *  toast a un clic (voir l en-tete de `istKlage`). */
const antwortWort = (a) => (!a || a.stumm)
  ? `aucun toast n a paru en ${a ? a.nach_s : "?"} s apres le clic : ni accuse (data-typ ok) ni plainte (err/warn)`
    + (a && a.wacheFehlt ? " · la guette des toasts n etait pas armee (ou a ete perdue par une navigation) : defaut d INSTRUMENT, pas de l app" : "")
    + (a && a.inRuhe === true ? " · l attente s est arretee sur window.__josanInFlight reste a 0 — ce compteur n habille que window.storage.set (scripts/v10/gemeinsam.mjs, ancre ZAEHLER_QUELLE) et ne voit ni la lecture reseau de sGet ni l attente dans la file de sSeriell (src/lib/storage.js) : ce zero fait GAGNER DU BUDGET, il ne prouve pas que rien ne soit en cours" : "")
    + (a && a.inRuhe === false && a.schreibungen && !a.schreibungen.ok ? ` · ${a.schreibungen.inFlight} depot(s) encore en vol au cap` : "")
  : `un toast « ${a.antwort.text} » (data-typ ${a.antwort.typ}) a paru ${a.nach_s} s apres le clic`
    + (a.alleinig ? "" : ` · et ${a.toasts.length} toasts en tout dans le meme tour, donc la page en posait pour plus d une raison`)
    + " — RIEN NE LE RATTACHE A CE CLIC : l app en pose hors de tout geste (src/legacy/App.jsx, ancres `spiegelSchreiben` et `rechteToastRef.current!==jetzt`)";

/** Comme `bisWahr`, mais qui ABANDONNE AUSSI quand window.__josanInFlight est
 *  reste a 0 pendant `ruhe` secondes. Rend `{ ok, wert, inRuhe, sekunden }`.
 *
 *  `inRuhe` DIT POURQUOI L ATTENTE S EST ARRETEE, IL NE JUGE PAS. Le compteur
 *  n habille que `window.storage.set` (scripts/v10/gemeinsam.mjs, ancre
 *  `ZAEHLER_QUELLE`) : ni la lecture reseau de `sGet` ni l attente dans la file
 *  de `sSeriell` (src/lib/storage.js) n y comptent. Un ecran peut donc etre a
 *  zero en vol pendant qu une commande lit encore. Aucun appelant de ce
 *  fichier ne transforme `inRuhe: true` en FAIL : au pire en BLOCKED, avec la
 *  limite de l instrument nommee dans le motif. Compteur ABSENT (null) : pas
 *  de repos, patience entiere. */
async function bisWahrOderRuhe(page, lire, pruefen, { sekunden = 180, ruhe = 25 } = {}) {
  const t0 = Date.now();
  const fin = Date.now() + sekunden * 1000;
  const sec = () => Math.round((Date.now() - t0) / 1000);
  let letzte = null;
  let ruheSeit = null;
  for (;;) {
    try { letzte = await lire(); } catch { letzte = null; }
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte, inRuhe: false, sekunden: sec() };
    let inFlight = null;
    try { inFlight = await page.evaluate(() => (typeof window.__josanInFlight === "number" ? window.__josanInFlight : null)); } catch { inFlight = null; }
    if (inFlight === 0) { if (ruheSeit === null) ruheSeit = Date.now(); }
    else ruheSeit = null;
    if (ruheSeit !== null && Date.now() - ruheSeit >= ruhe * 1000) return { ok: false, wert: letzte, inRuhe: true, sekunden: sec() };
    if (Date.now() > fin) return { ok: false, wert: letzte, inRuhe: false, sekunden: sec() };
    await warten(400);
  }
}

/** L entree active de la barre laterale : son libelle ET sa vue quand le
 *  build la porte (data-view, pose le 06.09). Le libelle est traduit, la vue
 *  ne l est pas : quand elle est la, c est elle qui tranche. */
const aktivesMenue = (page) => page.evaluate(() => {
  const b = document.querySelector(".side-grp-items button.on");
  if (!b) return { text: null, vue: null };
  return {
    // 17.09.2026 — le badge de compte est COLLE au libelle (« Rechnungen52 ») :
    // \s+ exigeait un espace et lisait l entree comme absente. \s* le retire
    // dans les deux cas ; aucun libelle de la maison ne finit par un chiffre.
    text: (b.innerText || "").replace(/\s+/g, " ").trim().replace(/\s*\d+$/, ""),
    vue: b.getAttribute("data-view") || null,
  };
});

/** Atteint un ecran par le menu, et rend le verdict de navigation. */
async function zumSchirm(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  await warten(600);
  return r;
}

/** LES HUIT COUPLES QUE LA FICHE `chefin-kacheln` NOMME, indexes par ce qui
 *  ne se traduit pas. Le titre de la tuile est « <ic> <tt(titel)> » : le mot
 *  change avec la langue du poste, l icone non (`abteilungIc`, logic.js). La
 *  destination est celle de `ABTEILUNG_VIEW` (logic.js), c est-a-dire l `id`
 *  du menu, que la barre laterale expose en `data-view`.
 *  Le selecteur de variante (U+FE0F) est retire des deux cotes : « 🗂️ »
 *  (verwaltung) s ecrit avec, « 🗂 » sans, et les deux designent la meme
 *  Abteilung. */
const KACHEL_ZIEL = {
  "🧭": { rolle: "einsatzleiter", view: "unbest" },
  "⛽": { rolle: "kraftstoff", view: "fuel" },
  "🚐": { rolle: "fuhrpark", view: "fzliste" },
  "🗂": { rolle: "verwaltung", view: "dokumente" },
  "💶": { rolle: "lohn", view: "lohnauto" },
  "✅": { rolle: "lnb", view: "ln" },
  "📦": { rolle: "material", view: "material" },
  "📊": { rolle: "statistiker", view: "rentab" },
};
/** Le SELECTEUR DE VARIANTE U+FE0F, ecrit par son point de code et non colle
 *  dans la source : c est un caractere INVISIBLE, et un caractere invisible
 *  dans une expression reguliere se perd au premier copier-coller sans que
 *  rien ne le dise. */
const VARIANTE_16 = new RegExp(String.fromCodePoint(0xFE0F), "g");
/** L icone de tete d un libelle, sans selecteur de variante. */
const icVon = (s) => String(s || "").trim().split(/\s+/)[0].replace(VARIANTE_16, "");

const zumCockpit = (page, o) => zumSchirm(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", "gfcockpit");
const zuBerichte = (page, o) => zumSchirm(page, o, "GESCHÄFTSFÜHRUNG", "Berichte", "berichte");
const zuMeineAufgaben = (page, o) => zumSchirm(page, o, "MEINE AUFGABEN", "Meine Aufgaben", "todos");
const zuAlleAufgaben = (page, o) => zumSchirm(page, o, "KOORDINATION", "Alle Aufgaben", "todosall");
const zuUeberwachung = (page, o) => zumSchirm(page, o, "KOORDINATION", "Überwachung", "ueberwachung");

// ------------------------------------------------------------
//  DEUX CHAMPS SOUS LA MEME CLASSE, ET LE SEUL DISCRIMINATEUR QUI NE PARLE
//  AUCUNE LANGUE.
//
//  Bestaetigen.jsx rend DEUX blocs `.frage-blk` qui portent tous deux un
//  `.inp.frage-voll` :
//    · le MOTIF (`eingabe`) — un `textarea.inp.frage-voll` quand
//      `eingabe.mehrzeilig`, sinon un `input.inp.frage-voll` ; son aria-label
//      est le libelle TRADUIT, donc inutilisable comme ancre ;
//    · le MOT (`wort`) — toujours un `input.inp.frage-voll`, avec
//      `autoCapitalize="characters"`, `autoComplete="off"`,
//      `spellCheck="false"` et `placeholder={wort}`.
//  Dans le DOM, le bloc du motif vient TOUJOURS avant celui du mot.
//
//  Le discriminateur tenu partout dans ce fichier : le champ du MOT est le
//  seul `input` avec `autocapitalize="characters"` ; le champ du MOTIF est un
//  `textarea`, ou un `input` SANS cet attribut. Rien la-dedans ne depend des
//  six langues de la maison (de, tr, fr, en, ro, pl).
//
//  Confondre les deux ne ferait pas un rouge franc : ecrire le motif dans le
//  champ du mot laisse `wortStimmt` faux (src/lib/frage.js) et le bouton
//  FERME, et la recette accuserait alors la fonction d un blocage qu elle
//  aurait fabrique elle-meme.
// ------------------------------------------------------------

/** Ce que la boite de la maison a sous les yeux (Bestaetigen.jsx). */
const boxLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return null;
  const ok = m.querySelector(".m-actions .btn-prim");
  const felder = [...m.querySelectorAll(".frage-voll")];
  const istWort = (el) => el.tagName !== "TEXTAREA"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const wortFeld = felder.find(istWort) || null;
  const motivFeld = felder.find((el) => !istWort(el)) || null;
  return {
    kopf: n((m.querySelector(".modal-h") || {}).innerText),
    text: n((m.querySelector(".frage-t") || {}).innerText),
    details: n((m.querySelector(".frage-det") || {}).innerText),
    okLabel: n((ok || {}).innerText),
    okFrei: !!ok && !ok.disabled,
    // Le TITRE du bouton ferme nomme CE QUI MANQUE (Bestaetigen.jsx : soit le
    // mot a saisir, soit « Bitte das Pflichtfeld ausfüllen »). Il est traduit,
    // donc cite au motif comme un fait, jamais compare a une chaine.
    okTitel: ok ? (ok.getAttribute("title") || null) : null,
    // `hatEingabe` garde son sens historique : LE CHAMP DU MOTIF, jamais celui
    // du mot. Les gestes qui jugeaient la clause Pflicht sur lui restent justes.
    hatEingabe: !!motivFeld,
    motivMehrzeilig: !!motivFeld && motivFeld.tagName === "TEXTAREA",
    motivLabel: motivFeld ? (motivFeld.getAttribute("aria-label") || null) : null,
    motivWert: motivFeld ? String(motivFeld.value || "") : null,
    hatWort: !!wortFeld,
    // Le mot exige est le `placeholder` du champ (Bestaetigen.jsx :
    // `placeholder={wort}`) — la seule place ou il se lise sans traduction.
    wort: wortFeld ? (wortFeld.getAttribute("placeholder") || null) : null,
    wortWert: wortFeld ? String(wortFeld.value || "") : null,
    felder: felder.length,
  };
});

/** Pose le texte dans le champ du MOTIF (input OU textarea), jamais dans celui
 *  du mot. Ces champs sont CONTROLES par React : poser `.value` ne suffit pas,
 *  il faut le setter natif du prototype puis un `input` qui bouillonne — meme
 *  geste que `feldSetzen` de scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs. */
const boxEingabe = (page, wert) => page.evaluate((w) => {
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return false;
  const felder = [...m.querySelectorAll(".frage-voll")];
  const istWort = (el) => el.tagName !== "TEXTAREA"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const el = felder.find((x) => !istWort(x));
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  el.focus();
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, wert);

/** Recopie dans le champ du MOT le mot que la boite exige (son `placeholder`).
 *  On ne devine aucun mot : s il n est pas lisible, on le dit et on renonce —
 *  `wortStimmt` (src/lib/frage.js) compare a la casse et aux espaces pres, mais
 *  pas aux accents, et un mot invente laisserait le bouton ferme. */
const boxWort = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return { ok: false, grund: "la boite a disparu avant la saisie du mot" };
  const el = [...m.querySelectorAll(".frage-voll")].find((x) => x.tagName !== "TEXTAREA"
    && String(x.getAttribute("autocapitalize") || "").toLowerCase() === "characters");
  if (!el) return { ok: false, grund: "aucun champ de mot (input.frage-voll[autocapitalize=characters]) dans la boite" };
  const wort = el.getAttribute("placeholder") || "";
  if (!wort.trim()) return { ok: false, grund: "le champ du mot ne porte aucun placeholder : le mot exige n est lisible nulle part sans passer par un libelle traduit" };
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, wort);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, wort };
});

/** Confirme la boite. Rend false si le bouton reste ferme (champ Pflicht vide). */
const boxOk = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-prim");
  if (!b || b.disabled) return false;
  b.click(); return true;
});

/** Referme la boite sans rien decider (le bouton gris). */
const boxAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-ghost");
  if (!b) return false;
  b.click(); return true;
});

const boxOffen = (page) => page.evaluate(() => !!document.querySelector(".modal-bg .modal.frage-box"));

/** La boite NOMME-T-ELLE cet objet ? Les deux places possibles, mesurees dans
 *  les sources : `frage({titel: b.titel, …})` pour la lecture d un Bericht
 *  (GfCockpit.jsx, lesen) → le titre est dans `.modal-h` ; et
 *  `frage({titel: "<la question>", text: b.titel|t.titel, …})` pour toutes les
 *  questions de danger (löschen, wiederherstellen, stornieren, Prüfung
 *  aufheben, Organisation zurücknehmen) → le titre est dans `.frage-t`.
 *  Le nom cherche porte le tampon du lauf : aucun objet de la campagne ne peut
 *  le porter par hasard. */
const boxNennt = (b, titel) => !!b && !!titel
  && (String(b.kopf || "").includes(titel) || String(b.text || "").includes(titel));

/** LE SEUL CHEMIN DE CONFIRMATION DE CE FICHIER. Relit la boite, exige
 *  qu elle nomme `titel`, remplit le champ Pflicht quand la boite en porte un,
 *  puis confirme. Une boite qui ne nomme pas l objet de ce lot est REFERMEE
 *  par le bouton gris et rien n est decide : c est l ordre du 13.09 applique
 *  a la lettre — on ne tranche jamais au nom d un objet trouve dans le monde.
 *  Rend { ok, grund, box, fremd } ; `fremd` distingue « ce n etait pas la
 *  notre » (BLOCKED) de « le bouton etait ferme » (FAIL). */
async function boxOkFuer(page, titel, { eingabe = null, anker = "" } = {}) {
  const b = await boxLesen(page);
  if (!b) return { ok: false, box: null, grund: "aucune boite (.modal.frage-box) n est ouverte a confirmer" };
  if (!boxNennt(b, titel)) {
    await boxAbbrechen(page).catch(() => {});
    return { ok: false, fremd: true, box: b,
      grund: `une boite ETRANGERE est ouverte — en-tete « ${b.kopf} », texte « ${b.text} » : elle ne nomme pas « ${titel} ». Elle a ete refermee par le bouton gris, rien n a ete confirme` };
  }

  // 1. LE MOTIF. Depuis le 23.09 il est obligatoire sur la plupart des boites
  //    de danger, et le bouton reste ferme sans lui. On le pose systematiquement
  //    des que la boite en porte un, avec la marque du lot : ce champ devient
  //    ainsi la trace du geste dans le Verlauf. Un motif deja saisi par
  //    l appelant (chefin-bericht-wiederherstellen pose le sien pour prouver
  //    d abord que le bouton etait ferme) n est JAMAIS ecrase.
  const gefuellt = { motiv: null, wort: null };
  if (b.hatEingabe) {
    const schon = String(b.motivWert || "").trim();
    if (schon) {
      gefuellt.motiv = schon;
    } else {
      const motiv = eingabe != null ? eingabe : motivMarke(anker || titel);
      if (!(await boxEingabe(page, motiv))) {
        await boxAbbrechen(page).catch(() => {});
        return { ok: false, box: b,
          grund: `le champ du motif de la boite (« ${b.motivLabel || "?"} », ${b.motivMehrzeilig ? "textarea" : "input"}.frage-voll) n a pas accepte de valeur` };
      }
      gefuellt.motiv = motiv;
      await warten(300);
    }
  }

  // 2. LE MOT. Certaines boites gardent EN PLUS un mot a recopier (Notation,
  //    Fuhrpark Fahrzeug) : les deux champs doivent etre remplis pour que
  //    `frei` devienne vrai (Bestaetigen.jsx : `wortStimmt(...) && textOk`).
  if (b.hatWort) {
    const w = await boxWort(page);
    if (!w.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { ok: false, box: b, grund: `le mot de securite de la boite n a pas pu etre saisi : ${w.grund}` };
    }
    gefuellt.wort = w.wort;
    await warten(300);
  }

  // 3. ON NE FORCE JAMAIS UN BOUTON FERME. `boxOk` refuse de cliquer un
  //    `.btn-prim` desactive, et l on ne passe pas non plus par la porte du
  //    magasin par-dessus l ecran : un bouton qui reste ferme APRES que tout
  //    ce que la boite demande a ete rempli est un FAIT, et le motif le dit —
  //    en nommant le champ reste vide et le titre du bouton ferme, qui est
  //    precisement ce que Bestaetigen.jsx y ecrit pour dire CE QUI MANQUE.
  if (!(await boxOk(page))) {
    const nach = await boxLesen(page);
    const leer = [];
    if (nach && nach.hatEingabe && !String(nach.motivWert || "").trim()) leer.push(`le motif (« ${nach.motivLabel || "?"} »)`);
    if (nach && nach.hatWort && !String(nach.wortWert || "").trim()) leer.push(`le mot « ${nach.wort || "?"} »`);
    return { ok: false, box: nach || b, gefuellt,
      grund: "le bouton de confirmation de la boite reste DESACTIVE apres avoir rempli ce qu elle demande"
        + (gefuellt.motiv ? ` (motif pose : « ${gefuellt.motiv} »)` : " (la boite ne portait aucun champ de motif)")
        + (gefuellt.wort ? ` (mot recopie : « ${gefuellt.wort} »)` : "")
        + (leer.length ? ` · champ(s) encore vide(s) a la relecture : ${leer.join(" et ")}` : " · tous les champs de la boite sont relus NON vides")
        + ((nach && nach.okTitel) ? ` · le bouton ferme annonce « ${nach.okTitel} »` : " · le bouton ferme n annonce aucun titre")
        + ". Rien n a ete confirme : on ne clique pas un bouton desactive, et on n appelle pas la porte du magasin par-dessus l ecran" };
  }
  return { ok: true, box: b, gefuellt };
}

// ------------------------------------------------------------
//  FABRIQUE D UNE AUFGABE, par l ecran AUFGABE ZUWEISEN du Zahlen-Cockpit.
//  La section est reperee par son numero « 📌 », que la traduction ne touche
//  pas. L Abteilung visee est « chefin » (valeur BRUTE de l option, jamais
//  son libelle traduit) : la tache tombe alors dans le coin « Meine
//  Aufgaben » de la GF elle-meme, ce qui rend jouables, sous un seul compte,
//  la proposition d Organisation puis son acceptation puis son retrait.
// ------------------------------------------------------------
async function aufgabeZuweisen(page, o, titel, { rolle = "chefin", prio = "wichtig", deadline = "2026-10-09", text = "" } = {}) {
  const nav = await zumCockpit(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran Zahlen-Cockpit non atteint : ${nav.grund || "?"}` };

  const geoeffnet = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📌");
    });
    if (!sek) return { ok: false, grund: "aucune section « 📌 » (AUFGABE ZUWEISEN) sur le Zahlen-Cockpit" };
    if (sek.querySelector(".fp-form")) return { ok: true, schon: true };
    const b = sek.querySelector(".sec-h button");
    if (!b) return { ok: false, grund: "le bouton « ＋ Neue Aufgabe » de la section « 📌 » est absent" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, schon: false };
  });
  if (!geoeffnet.ok) return { ok: false, grund: geoeffnet.grund };
  await warten(500);

  const gefuellt = await page.evaluate(({ titel, rolle, prio, deadline, text }) => {
    const setze = (el, w) => {
      // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
      // HTMLInputElement y poserait une propriete "value" que personne ne lit,
      // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
      // avec le motif et le bon outil (_hauswahl.mjs).
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
          + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
        : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📌");
    });
    const form = sek && sek.querySelector(".fp-form");
    if (!form) return { ok: false, grund: "le formulaire (.fp-form) ne s est pas ouvert" };
    document.querySelectorAll("[data-be-ziel=\"gf-zuweisen\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    form.setAttribute("data-be-ziel", "gf-zuweisen");
    const selects = [...form.querySelectorAll("select")];
    const hauswahl = !selects.length && form.querySelectorAll(".jw-knopf").length >= 2;
    if (!hauswahl && selects.length < 2) return { ok: false, grund: `le formulaire porte ${selects.length} listes deroulantes, deux sont attendues (Abteilung, Priorität)` };
    let optA = null;
    if (!hauswahl) {
      // Les OPTIONS portent un libelle traduit et une valeur brute : on vise la valeur.
      optA = [...selects[0].options].find((x) => x.value === rolle);
      if (!optA) return { ok: false, grund: `la liste « An Abteilung » n offre pas la valeur « ${rolle} »` };
      setze(selects[0], optA.value);
      const optP = [...selects[1].options].find((x) => x.value === prio);
      if (optP) setze(selects[1], optP.value);
    }
    const datum = form.querySelector('input[type="date"]');
    if (datum && deadline) setze(datum, deadline);
    const titelFeld = [...form.querySelectorAll("input")].find((i) => i.type !== "date");
    if (!titelFeld) return { ok: false, grund: "le champ « Titel » est absent du formulaire" };
    setze(titelFeld, titel);
    const ta = form.querySelector("textarea");
    if (ta && text) setze(ta, text);
    return { ok: true, abteilung: optA ? optA.value : null, titel, hauswahl };
  }, { titel, rolle, prio, deadline, text });
  if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund };
  await warten(300);
  // AUDIT DU 08.10.2026 (lot 1) : « An Abteilung » et « Priorität » sont des
  // JosanWahl (GfCockpit.jsx l.364 et l.369). Abteilung : rang 0 « — wählen — »
  // puis KOORD_ROLLEN (koordination/logic.js l.33) ; Priorität : TODO_PRIO
  // (l.78). Libelles traduits, valeurs absentes du DOM : le RANG, puis la
  // relecture sur le bouton. Sans Abteilung, rien ne part.
  if (gefuellt.hauswahl) {
    const KOORD = ["einsatzleiter", "statistiker", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb",
      "teamleiter", "chefin", "master", "unterkunft", "fahrgemeinschaft", "projektmanager", "qm"];
    const PRIO = ["info", "wichtig", "kritisch"];
    const iA = KOORD.indexOf(rolle);
    if (iA < 0) return { ok: false, grund: `la liste « An Abteilung » n offre pas la valeur « ${rolle} »` };
    const a = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"gf-zuweisen\"]", index: 0 }, iA + 1, { marke: "gf-zuweisen-abteilung" });
    if (!a.ok) return { ok: false, grund: `la liste « An Abteilung » ne prend pas « ${rolle} » : ${a.grund}` };
    gefuellt.abteilung = rolle;
    gefuellt.abteilung_text = a.text;
    const iP = PRIO.indexOf(prio);
    if (iP >= 0) {
      const p = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"gf-zuweisen\"]", index: 1 }, iP, { marke: "gf-zuweisen-prio" });
      gefuellt.prio_text = p.ok ? p.text : null;
    }
    await warten(300);
  }

  // Meme guette que pour le Bericht, et pour la meme raison : dans
  // GfCockpit.jsx, `function ZuweisenBox` puis `const save = async` AWAIT
  // `ko.todoSpeichern` avant son toast « Aufgabe zugewiesen » et son
  // `setF(null)` — la fermeture arrive au bout de l ECRITURE, pas du clic.
  const marke = await toastWache(page);
  const abgeschickt = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📌");
    });
    const b = sek && sek.querySelector(".kf-lt-akt .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!abgeschickt) {
    // 23.09 — LA GUETTE NE SURVIT PAS NON PLUS A UN CLIC QUI NE PART PAS. La
    // marque est armee au-dessus : sortir ici sans desarmer laissait un
    // MutationObserver de la sonde branche sur la page pour toute la session
    // des quatre lots gf, par-dessus les ecritures qu il est cense mesurer.
    await toastWacheAus(page);
    return { ok: false, grund: "le bouton « Zuweisen » (.kf-lt-akt .btn-prim) est absent ou desactive" };
  }

  const antwort = await antwortAbwarten(page, marke);
  await toastWacheAus(page);               // la guette ne survit pas au geste
  // 23.09 — ON NE REND PLUS DE VERDICT SUR LA FOI D UN TOAST. Une plainte
  // (err/warn) etait citee ici comme « la porte a REFUSE », et la fonction
  // rendait la main sans jamais regarder l effet. Mais rien ne rattache un
  // toast a ce clic : `spiegelSchreiben` (src/legacy/App.jsx) en pose un
  // « err » sur l ecriture de n importe quel setter, y compris venue de
  // l abonnement temps reel. On mesure donc l EFFET dans tous les cas — le
  // formulaire qui se referme — et la plainte n est plus qu un fait rapporte
  // au pupitre dans le motif.

  // L EFFET, pas le clic : le formulaire se referme quand la porte a repondu.
  const zu = await bisWahr(
    () => page.evaluate(() => {
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const n = s.querySelector(".sec-n");
        return n && (n.innerText || "").includes("📌");
      });
      return { offen: !!(sek && sek.querySelector(".fp-form")) };
    }),
    // LES TROIS CAPS, ET POURQUOI AUCUN N EST COURT. 90 s quand un toast a
    // paru (si c etait le notre, `setF(null)` suit dans le meme tour de
    // boucle ; si c etait celui d un autre, notre ecriture vole encore et il
    // lui faut sa patience — d ou 90 et non 45). 180 s quand rien n a ete
    // entendu et que la page depose encore. 120 s quand rien n a ete entendu
    // ET que le compteur dort : ce zero fait gagner du budget, il ne prouve
    // pas que la commande soit finie (il ignore les lectures et la file), donc
    // on ne descend pas sous deux minutes.
    (x) => !x.offen, antwort.stumm ? (antwort.inRuhe ? 120 : 180) : 90);
  await schreibungenAbwarten(page, 240);
  // `formularZu` est RAPPORTE, pas juge, et c est voulu : la fiche de
  // `chefin-zuweisen` fait porter la preuve sur la LIGNE relue dans « Alle
  // Aufgaben » (etat, source, Abteilung), pas sur la fermeture du formulaire.
  // Le seul appelant qui juge cette fermeture est `berichtSchreiben`, ou la
  // fiche du Bericht en fait l effet documente de `senden`.
  return { ok: true, titel, formularZu: zu.ok, antwort: { wort: antwortWort(antwort), klage: antwort.klage, nach_s: antwort.nach_s } };
}

/** La ligne d une tache dans « Alle Aufgaben », lue par sa pastille. */
const aufgabeZeileLesen = (page, titel) => page.evaluate((t) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // `icVon` vit dans le module ; la page ne le connait pas. Meme regle, ecrite
  // ici pour le contexte du navigateur.
  const ic1 = (s) => n(s).split(" ")[0]
    .replace(new RegExp(String.fromCodePoint(0xFE0F), "g"), "");
  const zeilen = [...document.querySelectorAll(".taa-zeile")]
    .filter((z) => n((z.querySelector(".taa-t") || {}).innerText).includes(t));
  if (!zeilen.length) return { da: false, anzahl: 0 };
  const z = zeilen[0];
  const chip = z.querySelector(".drow .wchip");
  const marken = [...z.querySelectorAll(".taa-marken .kf-chip")].map((c) => n(c.innerText));
  const roh = n((z.querySelector(".taa-t") || {}).innerText);
  // Le BLOC D ABTEILUNG qui contient la ligne : « Alle Aufgaben » range une
  // tache sous le groupe de son besitzerRolle, et le groupe porte son icone
  // NON TRADUITE (.taa-gruppe-ic = abteilungIc(rolle)) a cote de son libelle,
  // lui traduit. C est la seule lecture d ecran qui dise CHEZ QUI la tache est
  // tombee.
  const grp = z.closest(".taa-gruppe");
  const grpIc = grp ? grp.querySelector(".kf-item-h .taa-gruppe-ic") : null;
  return {
    da: true, anzahl: zeilen.length,
    titel: roh,
    // La SOURCE de la tache, imprimee en tete du titre par `quelleInfo` :
    // 📌 zugewiesen · ✍️ selbst erstellt · 🤖 System-Vorschlag. L icone ne se
    // traduit pas, le libelle de la sous-ligne si.
    quelleIc: ic1(roh),
    gruppe: grp ? {
      ic: grpIc ? ic1(grpIc.innerText) : null,
      label: n((grp.querySelector(".kf-item-h .kf-item-t") || {}).innerText),
    } : null,
    // La classe de la pastille ne se traduit pas : amber = offen/zugewiesen,
    // green = erledigt ET geprueft, blue = in Bearbeitung, red = blockiert.
    pastille: chip ? chip.className.replace("wchip", "").trim() : null,
    pastilleText: n((chip || {}).innerText),
    marken,
    // « 🔎 <prüfer> » : le SEUL jeton qui distingue geprueft d erledigt.
    geprueft: marken.some((m) => m.includes("🔎")),
    zeile: n(z.innerText).slice(0, 320),
  };
}, titel);

/** Clique, DANS la ligne de cette tache, le bouton dont le texte porte `marke`. */
const aufgabeKnopf = (page, titel, marke, { imOffenen = false } = {}) => page.evaluate(({ t, m, imOffenen }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const z = [...document.querySelectorAll(".taa-zeile")]
    .find((x) => n((x.querySelector(".taa-t") || {}).innerText).includes(t));
  if (!z) return { ok: false, grund: "ligne introuvable" };
  const akt = z.querySelector(".kf-lt-akt");
  if (!akt) return { ok: false, grund: "la barre d actions (.kf-lt-akt) de la ligne est absente" };
  // ATTENTION, PIEGE MESURE DANS LE CODE : cette barre porte DEJA un
  // `input.inp.sm.w-text` en permanence, celui du « ＋ Unteraufgabe ». Tester
  // la PRESENCE d un `input.w-text` pour savoir si le bloc du motif est
  // ouvert rendrait donc TOUJOURS « ouvert », et le premier « ↺ Prüfung »
  // ne serait jamais clique. Ce qui distingue les deux etats, c est le
  // NOMBRE : un champ quand c est ferme, deux quand le motif est demande.
  // Le champ du motif est le PREMIER des deux (il est rendu avant, dans le
  // bloc `t.status === "geprueft"`).
  const felder = [...akt.querySelectorAll("input.w-text")];
  const offen = felder.length >= 2;
  if (imOffenen && !offen) return { ok: false, grund: `le champ du motif n est pas ouvert (${felder.length} champ(s) dans la barre, deux attendus)` };
  if (!imOffenen && offen) return { ok: false, grund: "le champ du motif est deja ouvert" };
  const kandidaten = [...akt.querySelectorAll("button")]
    .filter((b) => n(b.innerText).includes(m) && !b.disabled && b.getBoundingClientRect().height > 0);
  // La feuille, jamais l emballage : ces candidats sont deja des <button>.
  const b = kandidaten[0];
  if (!b) {
    return { ok: false, grund: `aucun bouton actif portant « ${m} » dans la ligne`,
      knoepfe: [...akt.querySelectorAll("button")].map((x) => n(x.innerText) + (x.disabled ? " [zu]" : "")) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true };
}, { t: titel, m: marke, imOffenen });

/** Pose le motif dans le champ ouvert de la ligne (Prüfung aufheben). */
const aufgabeMotiv = (page, titel, motiv) => page.evaluate(({ t, w }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const z = [...document.querySelectorAll(".taa-zeile")]
    .find((x) => n((x.querySelector(".taa-t") || {}).innerText).includes(t));
  // Le PREMIER `input.w-text` de la barre est celui du motif ; le second est
  // le « ＋ Unteraufgabe », qui vit la en permanence (voir aufgabeKnopf).
  const felder = z ? [...z.querySelectorAll(".kf-lt-akt input.w-text")] : [];
  if (felder.length < 2) return false;
  const el = felder[0];
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, { t: titel, w: motiv });

/** Le champ de recherche de « Alle Aufgaben » : le seul .taa-f.wide. */
const aufgabenSuche = (page, wert) => page.evaluate((w) => {
  const el = document.querySelector(".taa-filter .taa-f.wide input");
  if (!el) return false;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, wert);

// ------------------------------------------------------------
//  FABRIQUE D UN BERICHT, par la boite « BERICHT AN DIE LEITUNG » du coin
//  « Meine Aufgaben » (TodoEcke). La section est reperee par son « 📤 ».
//  Le rapport nait sous l Abteilung « chefin » : il arrive donc dans la boite
//  ALLE BERICHTE de la GF sans toucher un seul rapport de la campagne.
// ------------------------------------------------------------
async function berichtSchreiben(page, o, titel, text) {
  const nav = await zuMeineAufgaben(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran « Meine Aufgaben » non atteint : ${nav.grund || "?"}` };

  const auf = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📤");
    });
    if (!sek) return { ok: false, grund: "aucune section « 📤 » (BERICHT AN DIE LEITUNG) sur l ecran Meine Aufgaben" };
    if (sek.querySelector(".fp-form")) return { ok: true };
    const b = sek.querySelector(".sec-h button");
    if (!b) return { ok: false, grund: "le bouton « ＋ Bericht » de la section « 📤 » est absent" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  });
  if (!auf.ok) return { ok: false, grund: auf.grund };
  await warten(500);

  const gefuellt = await page.evaluate(({ titel, text, tag }) => {
    const setze = (el, w) => {
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📤");
    });
    const form = sek && sek.querySelector(".fp-form");
    if (!form) return { ok: false, grund: "le formulaire du Bericht (.fp-form) ne s est pas ouvert" };
    // Periode : « ☀ » = Tagesbericht, « 🗓 » = Wochenbericht. Les deux mots
    // sont traduits, les deux signes ne le sont pas.
    const tagKnopf = [...form.querySelectorAll(".seg2 button")]
      .find((b) => (b.innerText || "").includes("☀"));
    if (tagKnopf && !tagKnopf.classList.contains("on")) tagKnopf.click();
    const datum = form.querySelector('input[type="date"]');
    if (!datum) return { ok: false, grund: "le champ de date du Bericht est absent" };
    setze(datum, tag);
    const titelFeld = [...form.querySelectorAll("input")].find((i) => i.type !== "date");
    if (!titelFeld) return { ok: false, grund: "le champ « Titel » du Bericht est absent" };
    setze(titelFeld, titel);
    const ta = form.querySelector("textarea");
    if (ta) setze(ta, text);
    return { ok: true };
  }, { titel, text, tag: TAG_ISO });
  if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund };
  await warten(300);

  // LA GUETTE EST ARMEE AVANT LE CLIC. Le toast « ✓ Bericht an die Leitung
  // gesendet » vit 2,6 s (App.jsx, `TOAST_MS={ok:2600`) : arme apres, on ne le
  // verrait jamais.
  const marke = await toastWache(page);
  const gesendet = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📤");
    });
    const b = sek && sek.querySelector(".kf-lt-akt .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!gesendet) {
    // Meme raison qu au « Zuweisen » : la marque est deja armee, la guette se
    // desarme meme quand le clic ne part pas.
    await toastWacheAus(page);
    return { ok: false, grund: "le bouton « Senden » du Bericht est absent ou desactive" };
  }

  // 1. CE QUI A ETE ENTENDU — un FAIT RAPPORTE, jamais un verdict. `senden`
  //    (TodoEcke.jsx, `const senden = async`) n atteint son `toast(...)` et son
  //    `setF(null)` qu apres l await de `ko.berichtSpeichern` ; un refus, lui,
  //    sort par le `catch (e) { toast && toast(tt(e.message), "err"); }` et
  //    LAISSE le formulaire ouvert.
  //
  //    23.09 — CE QUI A CHANGE ET POURQUOI. Une plainte err/warn rendait ici la
  //    main tout de suite avec « la porte a REFUSE l envoi du Bericht ». Mais
  //    le journal des toasts ne rattache aucun toast a aucun clic, et l app en
  //    pose spontanement : `spiegelSchreiben` (src/legacy/App.jsx) fait
  //    `toast(…, "err")` dans son catch de collision, pour l ecriture de
  //    N IMPORTE QUEL setter, y compris celle de l abonnement temps reel. Un de
  //    ces toasts tombant entre la marque et la reponse faisait accuser la
  //    porte d un refus que personne n avait prononce. Le verdict se prend
  //    desormais sur l EFFET seul, et la plainte part au motif avec son doute.
  const antwort = await antwortAbwarten(page, marke);
  await toastWacheAus(page);               // la guette ne survit pas au geste

  // L EFFET DE LA PORTE, ET LA OU IL EST VRAI. `senden` (TodoEcke.jsx) ne
  // referme le formulaire (`setF(null)`) qu apres une ecriture reussie : un
  // refus le laisse ouvert avec son toast rouge. La fermeture est donc la
  // reponse de la porte, pas le clic.
  //
  // CE QU ON NE REGARDE PLUS, ET POURQUOI. Le bloc « Meine Berichte » du meme
  // ecran ne garde que les TROIS derniers rapports (TodoEcke.jsx, .slice(0,3),
  // tri par `datum` decroissant) et il n est meme pas rendu tant que le
  // formulaire est ouvert. Avec la date figee de ce lot (TAG_ISO), trois
  // rapports deja dates du 07.10.2026 ou apres suffisent a en tenir un
  // quatrieme hors de la fenetre : l attendre rendait BLOCKED les quatre
  // gestes Bericht sur un rapport POURTANT CREE, qui restait ensuite dans le
  // monde. La creation se confirme la ou le geste va s en servir — la boite
  // ALLE BERICHTE de l ecran Berichte, dans `berichtSichern` juste apres.
  //
  // 2. LA FERMETURE, LA SEULE CHOSE QUI SOIT JUGEE ICI, et avec la patience de
  //    l ECRITURE. Elle suit le toast dans le meme tour de boucle (`toast(...)`
  //    puis `setF(null)`, sans await entre les deux). D ou les trois caps :
  //     · 90 s quand un toast a paru — s il etait le notre la fermeture est
  //       immediate ; s il venait d ailleurs notre ecriture vole encore, et un
  //       cap de 45 s l aurait condamnee (c est exactement le faux rouge que la
  //       citation « la porte a REFUSE » produisait par l autre bout) ;
  //     · 180 s quand rien n a ete entendu et que la page depose encore ;
  //     · 120 s quand rien n a ete entendu ET que le compteur dort. On ne
  //       descend pas plus bas : ce zero ignore les lectures reseau et l attente
  //       dans la file (regle 9 de l en-tete), il ne prouve rien.
  //    Le cap est nomme UNE fois : le motif cite la valeur reellement attendue,
  //    jamais un « 180 s » ecrit en dur qui mentirait sur deux chemins sur trois.
  const zuCap = antwort.stumm ? (antwort.inRuhe ? 120 : 180) : 90;
  const zu = await bisWahr(
    () => page.evaluate(() => {
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const n = s.querySelector(".sec-n");
        return n && (n.innerText || "").includes("📤");
      });
      return { offen: !!(sek && sek.querySelector(".fp-form")) };
    }),
    (x) => !x.offen, zuCap);
  await schreibungenAbwarten(page, 240);
  return { ok: zu.ok, titel, formularZu: zu.ok, klage: antwort.klage,
    antwort: { wort: antwortWort(antwort), toasts: antwort.toasts, nach_s: antwort.nach_s },
    grund: zu.ok ? ""
      : `le formulaire du Bericht (section « 📤 » de « Meine Aufgaben », .fp-form) est reste OUVERT ${zuCap} s apres « Senden », et le rapport « ${titel} » n a donc pas ete pose · ${antwortWort(antwort)}`
        + (antwort.klage
          ? " — une plainte ET un formulaire qui ne se referme pas vont dans le meme sens, mais aucun des deux ne suffit : la plainte n est pas rattachable a ce clic, et le formulaire peut n avoir pas encore ete rendu"
          : antwort.stumm
            ? " — rien n a ete entendu, ce qui ne dit ni refus ni succes : a l ecran, l ecriture n a simplement pas abouti dans ce delai"
            : " — un toast a paru sans que le formulaire se referme ; si ce toast etait celui de `senden` (TodoEcke.jsx, `const senden = async` : `setF(null)` suit le toast sans await entre les deux), c est un defaut d ecran, et s il venait d ailleurs il ne dit rien de ce geste")
        + `. AU PUPITRE : rouvrir « Meine Aufgaben » sous le compte GF, section « 📤 », et regarder si un rapport « ${titel} » a malgre tout ete pose — auquel cas l ecrire une seconde fois ferait un doublon.` };
}

/** Le champ de recherche de la boite des Berichte (data-testid, non traduit). */
const berichtSuche = (page, wert) => page.evaluate((w) => {
  const el = document.querySelector('[data-testid="bericht-f-suche"]');
  if (!el) return false;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, wert);

/** Deplie la section ARCHIV (repliee par defaut) et rend son compte. */
const archivAufklappen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // L ARCHIV est la DERNIERE section « 🗂 » de l ecran ; la premiere est
  // « ALLE BERICHTE », qui porte le meme numero et n a pas de bouton de repli.
  const sek = [...document.querySelectorAll("section.sec")]
    .filter((s) => { const x = s.querySelector(".sec-n"); return x && (x.innerText || "").includes("🗂"); })
    .filter((s) => !!s.querySelector(".sec-h button"));
  const s = sek[sek.length - 1];
  if (!s) return { ok: false, grund: "la section ARCHIV (« 🗂 » avec bouton de repli) est absente de l ecran Berichte" };
  const kopf = n((s.querySelector(".sec-t") || {}).innerText);
  const m = /\((\d+)\)/.exec(kopf);
  if (!s.querySelector(".sec-b")) {
    const b = s.querySelector(".sec-h button");
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, geoeffnet: true, anzahl: m ? +m[1] : null, kopf };
  }
  return { ok: true, geoeffnet: false, anzahl: m ? +m[1] : null, kopf };
});

/** Ou se trouve ce rapport sur l ecran Berichte : liste active, archive, nulle part.
 *  On compte les sections « 🗂 » pour distinguer ALLE BERICHTE de ARCHIV sans
 *  jamais lire un titre traduit. */
const berichtOrt = (page, titel) => page.evaluate((t) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .filter((s) => { const x = s.querySelector(".sec-n"); return x && (x.innerText || "").includes("🗂"); });
  const mitKnopf = sek.filter((s) => !!s.querySelector(".sec-h button"));
  const archiv = mitKnopf[mitKnopf.length - 1] || null;
  const aktiv = sek.find((s) => s !== archiv) || null;
  const karten = (s) => (s ? [...s.querySelectorAll(".kf-item")]
    .filter((k) => n((k.querySelector(".kf-item-t") || {}).innerText).includes(t)) : []);
  const inAktiv = karten(aktiv);
  const inArchiv = karten(archiv);
  const k = inAktiv[0] || inArchiv[0] || null;
  return {
    inAktiv: inAktiv.length, inArchiv: inArchiv.length,
    archivOffen: !!(archiv && archiv.querySelector(".sec-b")),
    karte: k ? n(k.innerText).slice(0, 320) : null,
    gelesenZeile: k && k.querySelector('[data-testid="bericht-gelesen"]')
      ? n(k.querySelector('[data-testid="bericht-gelesen"]').innerText) : null,
    statusChip: k && k.querySelector('[data-testid="bericht-status"]')
      ? n(k.querySelector('[data-testid="bericht-status"]').innerText) : null,
  };
}, titel);

/** Clique, DANS la carte de ce rapport, le bouton dont le texte porte `marke`.
 *  `wo` : "aktiv" (ALLE BERICHTE) ou "archiv". Les boutons de la carte sont
 *  des .linkbtn qui stoppent la propagation ; on vise la feuille. */
const berichtKnopf = (page, titel, marke, wo) => page.evaluate(({ t, m, wo }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .filter((s) => { const x = s.querySelector(".sec-n"); return x && (x.innerText || "").includes("🗂"); });
  const mitKnopf = sek.filter((s) => !!s.querySelector(".sec-h button"));
  const archiv = mitKnopf[mitKnopf.length - 1] || null;
  const aktiv = sek.find((s) => s !== archiv) || null;
  const s = wo === "archiv" ? archiv : aktiv;
  if (!s) return { ok: false, grund: `la section « ${wo} » est absente de l ecran Berichte` };
  const k = [...s.querySelectorAll(".kf-item")]
    .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
  if (!k) return { ok: false, grund: `aucune carte « ${t} » dans la section « ${wo} »` };
  const b = [...k.querySelectorAll(".kf-lt-akt button")]
    .find((x) => n(x.innerText).includes(m) && !x.disabled && x.getBoundingClientRect().height > 0);
  if (!b) {
    return { ok: false, grund: `aucun bouton « ${m} » actif sur la carte`,
      knoepfe: [...k.querySelectorAll(".kf-lt-akt button")].map((x) => n(x.innerText)) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true };
}, { t: titel, m: marke, wo });

/** S assure qu un Bericht de ce lot existe et est visible dans ALLE BERICHTE. */
async function berichtSichern(page, o) {
  const nav = await zuBerichte(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran Berichte non atteint : ${nav.grund || "?"}` };
  await berichtSuche(page, NOM_BERICHT);
  await warten(700);
  let ort = await berichtOrt(page, NOM_BERICHT);
  if (ort.inAktiv || ort.inArchiv) return { ok: true, ort, neu: false };
  // ON NE POSE PAS UN SECOND RAPPORT SUR LE DOS D UNE ECRITURE EN VOL. Quatre
  // gestes de ce lot passent par ici ; si l un d eux a envoye un rapport dont
  // l ecriture vole encore, une absence lue maintenant n est pas une absence,
  // et on ecrirait un DOUBLON du meme titre dans le monde. On laisse la file
  // retomber, puis on relit une fois avant de conclure.
  const ruhe = await schreibungenAbwarten(page, 120);
  await warten(900);
  ort = await berichtOrt(page, NOM_BERICHT);
  if (ort.inAktiv || ort.inArchiv) return { ok: true, ort, neu: false, ausTourVorher: true, ruhe };
  const geschrieben = await berichtSchreiben(page, o, NOM_BERICHT,
    `Lage der Geschaeftsfuehrung am ${TAG_ISO} — Pruefung der Abbildung, Block BE.`);
  if (!geschrieben.ok) return { ok: false, grund: geschrieben.grund };
  const nav2 = await zuBerichte(page, o);
  if (!nav2.ok) return { ok: false, grund: `ecran Berichte non atteint apres l envoi : ${nav2.grund || "?"}` };
  await berichtSuche(page, NOM_BERICHT);
  // L ecriture est deja retombee a zero (schreibungenAbwarten(240) dans
  // `berichtSchreiben`) : ce qui reste a attendre ici n est plus la file du
  // magasin, seulement le rendu de la liste. 60 s couvrent large un morceau
  // charge a la demande.
  const da = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inAktiv > 0 || x.inArchiv > 0, 60);
  ort = da.wert;
  if (!da.ok) {
    return { ok: false, ort,
      grund: "le rapport ecrit par ce lot n apparait pas dans la boite ALLE BERICHTE de la GF"
        + (geschrieben.antwort ? ` · a l envoi, ${geschrieben.antwort.wort}` : "") };
  }
  return { ok: true, ort, neu: true };
}

/** S assure qu une Aufgabe de ce lot existe dans « Alle Aufgaben ». */
async function aufgabeSichern(page, o, titel, opts) {
  const nav = await zuAlleAufgaben(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran « Alle Aufgaben » non atteint : ${nav.grund || "?"}` };
  await aufgabenSuche(page, titel);
  await warten(700);
  const da = await aufgabeZeileLesen(page, titel);
  if (da.da) return { ok: true, zeile: da, neu: false };
  const gelegt = await aufgabeZuweisen(page, o, titel, opts);
  if (!gelegt.ok) return { ok: false, grund: gelegt.grund };
  const nav2 = await zuAlleAufgaben(page, o);
  if (!nav2.ok) return { ok: false, grund: `ecran « Alle Aufgaben » non atteint apres la pose : ${nav2.grund || "?"}` };
  await aufgabenSuche(page, titel);
  // Idem `berichtSichern` : la file du magasin est deja retombee a zero, il ne
  // reste que le rendu de la liste.
  const wieder = await bisWahr(() => aufgabeZeileLesen(page, titel), (x) => x.da, 60);
  if (!wieder.ok) {
    return { ok: false,
      grund: `la tache « ${titel} » ne reparait pas dans « Alle Aufgaben »`
        + (gelegt.antwort ? ` · a la pose, ${gelegt.antwort.wort}` : "") };
  }
  return { ok: true, zeile: wieder.wert, neu: true };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre suit l ordre utile : ce qui se lit d abord,
//  ce qui se cree ensuite, ce qui se defait en dernier.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S42 · Zahlen-Cockpit › Morgen-Digest — « Heute zuerst »
  //
  //  Fiche : lecture pure, huit compteurs, le point de plus haute valeur mis
  //  en avant, et chaque ligne porte un « Öffnen » qui NAVIGUE. On relit donc
  //  deux choses a l ecran : (1) que la ligne « Heute zuerst » porte bien le
  //  PLUS GRAND des nombres affiches — la regle que la fiche annonce, lue sur
  //  les chiffres de l ecran lui-meme, sans oracle exterieur ; (2) que le
  //  « Öffnen » de la premiere ligne change reellement d ecran, puisqu un
  //  aiguillage qui n aiguille pas n est pas joue.
  //  Digest vide (« Alles im grünen Bereich ») : c est un etat legitime de la
  //  fonction, relu comme tel, sans Öffnen a exercer.
  // ----------------------------------------------------------
  "chefin-digest": async (page, o) => {
    const nav = await zumCockpit(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Zahlen-Cockpit non atteint : ${nav.grund || "?"}` };

    const lire = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("🌅");
      });
      if (!sek) return { da: false };
      const kopf = n((sek.querySelector(".sec-t") || {}).innerText);
      const m = /\((\d+)\)/.exec(kopf);
      const gruss = sek.querySelector(".koo-digest");
      const zuerst = sek.querySelector(".koo-digest-z");
      const zeilen = [...sek.querySelectorAll(".warnrow.koo-warnzeile")].map((z) => {
        const t = n(z.innerText);
        const zahl = /(\d+)/.exec(t);
        return { text: t.slice(0, 120), n: zahl ? +zahl[1] : null,
          ic: (t.match(/^\S+/) || [""])[0], knopf: !!z.querySelector("button") };
      });
      return {
        da: true, kopf, gemeldet: m ? +m[1] : null,
        gruss: gruss ? n(gruss.innerText).slice(0, 160) : null,
        zuerst: zuerst ? n(zuerst.innerText) : null,
        zeilen,
        leer: !!sek.querySelector(".okrow"),
      };
    });

    const d = await lire();
    if (!d.da) return { statut: "BLOCKED", lu: d, grund: "aucune section « 🌅 » (MORGEN-DIGEST) sur le Zahlen-Cockpit" };
    if (!d.gruss) return { statut: "FAIL", lu: d, grund: "la carte du digest (.koo-digest) ne se rend pas" };

    if (!d.zeilen.length) {
      // Etat « rien ne presse » : l ecran doit le DIRE, pas rester muet.
      if (!d.leer || !d.zuerst) {
        return { statut: "FAIL", lu: d, grund: "le digest ne porte aucune ligne et n affiche pas non plus l etat « rien ne presse » (.okrow + .koo-digest-z)" };
      }
      return { statut: "PASS", lu: { ...d, geoeffnet: null, hinweis: "digest vide : aucun « Öffnen » a exercer, l ecran annonce l etat calme" } };
    }

    // (1) la regle de la fiche, lue sur les chiffres de l ecran.
    const zahlen = d.zeilen.map((z) => z.n).filter((x) => typeof x === "number");
    const max = zahlen.length ? Math.max(...zahlen) : null;
    const zuerstZahl = d.zuerst ? (/(\d+)/.exec(d.zuerst) || [])[1] : null;
    if (max == null || zuerstZahl == null) {
      return { statut: "FAIL", lu: d, grund: "impossible de lire le nombre de la ligne « Heute zuerst » ou celui des lignes du digest" };
    }
    if (+zuerstZahl !== max) {
      return { statut: "FAIL", lu: { ...d, max, zuerstZahl: +zuerstZahl },
        grund: `« Heute zuerst » annonce ${zuerstZahl} alors que la plus haute valeur affichee est ${max}` };
    }

    // (2) le « Öffnen » de la premiere ligne aiguille pour de vrai.
    const vorher = await aktivesMenue(page);
    const geklickt = await page.evaluate(() => {
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("🌅");
      });
      const z = sek && sek.querySelector(".warnrow.koo-warnzeile");
      const b = z && z.querySelector("button");
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    if (!geklickt) return { statut: "FAIL", lu: d, grund: "la ligne du digest ne porte pas de bouton « Öffnen »" };

    const gewechselt = await bisWahr(() => aktivesMenue(page), (a) => a.text && a.text !== vorher.text, 20);
    const nachher = gewechselt.wert;
    await zumCockpit(page, o);
    if (!gewechselt.ok) {
      return { statut: "FAIL", lu: { ...d, vorher, nachher },
        grund: `« Öffnen » n a change aucun ecran : l entree active reste « ${vorher.text} »` };
    }
    return { statut: "PASS", lu: { ...d, max, zuerstZahl: +zuerstZahl, vorher, geoeffnet: nachher } };
  },

  // ----------------------------------------------------------
  //  S42 · Zahlen-Cockpit › Dashboards je Abteilung — la tuile cliquable
  //
  //  Fiche : la carte n est une porte que si `c.view` existe ; sinon elle est
  //  INERTE au clic et au clavier, et c est voulu. Les deux moities se
  //  jouent : une tuile .klickbar doit changer d ecran, une tuile sans
  //  .klickbar ne doit RIEN changer. La seconde moitie est ce que la fiche
  //  appelle « Bords », et une inertie ne se prouve qu en cliquant.
  //
  //  CE QUE LA FICHE ANNONCE ET QUE CE GESTE MESURE VRAIMENT : HUIT COUPLES,
  //  pas « un ecran different ». Einsatzleitung→unbest, Kraftstoff→fuel,
  //  Fuhrpark→fzliste, Verwaltung→dokumente, Lohn→lohnauto, LN→ln,
  //  Material→material, Statistiker→rentab. Exercer une seule tuile et se
  //  contenter de « l entree active a change » laisserait passer huit portes
  //  qui ouvriraient toutes le meme ecran. Chaque tuile cliquable est donc
  //  jouee, et sa destination confrontee a `KACHEL_ZIEL` par le `data-view`
  //  de l entree active — le seul nom de menu que la traduction ne touche pas.
  //  Si la barre laterale ne porte pas ce `data-view`, la destination n est
  //  pas nommable : BLOCKED, jamais PASS.
  //
  //  ET LA TUILE MUETTE NE SE PROUVE PAS PAR DEUX SILENCES : « l ecran n a
  //  pas change » se lisait `v2.text === n2.text`, vrai aussi quand les DEUX
  //  lectures rendent null (barre pas encore prete). L inertie ne se conclut
  //  donc que sur deux lectures REELLES ; sinon BLOCKED.
  // ----------------------------------------------------------
  "chefin-kacheln": async (page, o) => {
    const nav = await zumCockpit(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Zahlen-Cockpit non atteint : ${nav.grund || "?"}` };

    const kacheln = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const g = document.querySelector(".gf-kacheln");
      if (!g) return null;
      return [...g.querySelectorAll(".kf-item")].map((k, i) => ({
        i,
        titel: n((k.querySelector(".kf-item-t") || {}).innerText),
        haupt: n((k.querySelector(".gf-kachel-haupt") || {}).innerText),
        metriken: [...k.querySelectorAll(".gf-metrik")].map((m) => n(m.innerText)).slice(0, 4),
        klickbar: k.classList.contains("klickbar"),
        rolle: k.getAttribute("role") || null,
        farbe: ["gruen", "orange", "rot", "grau", "blau"].find((c) => k.classList.contains(c)) || null,
      }));
    });
    if (!kacheln) return { statut: "BLOCKED", lu: null, grund: "aucune grille « .gf-kacheln » (DASHBOARDS JE ABTEILUNG) sur le Zahlen-Cockpit" };
    if (!kacheln.length) return { statut: "FAIL", lu: { kacheln }, grund: "la grille des Abteilungen ne porte aucune tuile" };

    const offene = kacheln.filter((k) => k.klickbar);
    if (!offene.length) {
      return { statut: "BLOCKED", lu: { kacheln },
        grund: "aucune tuile ne porte la classe « klickbar » : la fiche en attend huit (Einsatzleitung, Kraftstoff, Fuhrpark, Verwaltung, Lohn, LN, Material, Statistiker)" };
    }

    // Le nom de menu doit etre lisible, sinon aucune destination n est nommable.
    const anfang = await aktivesMenue(page);
    if (!anfang.vue) {
      return { statut: "BLOCKED", lu: { kacheln, aktiv: anfang },
        grund: "l entree active de la barre laterale ne porte pas d attribut « data-view » : la destination d une tuile ne peut etre confrontee a aucun des huit couples de la fiche" };
    }

    // La moitie qui ouvre — LES HUIT PORTES, une par une.
    const gefahren = [];
    for (const t of offene) {
      const ziel = KACHEL_ZIEL[icVon(t.titel)] || null;
      if (!ziel) {
        return { statut: "BLOCKED", lu: { kacheln, tuile: t, bekannt: Object.keys(KACHEL_ZIEL) },
          grund: `la tuile cliquable « ${t.titel} » ne porte aucune des huit icones d Abteilung que la fiche nomme : sa destination attendue est inconnue de cette recette, rien ne peut etre prouve a son sujet` };
      }
      const vorher = await aktivesMenue(page);
      const geklickt = await page.evaluate((i) => {
        const k = [...document.querySelectorAll(".gf-kacheln .kf-item")][i];
        if (!k) return false;
        k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); return true;
      }, t.i);
      if (!geklickt) return { statut: "FAIL", lu: { kacheln, tuile: t, gefahren }, grund: `la tuile « ${t.titel} » a disparu de la grille avant le clic` };
      // On attend le NOM de la vue, pas « quelque chose a bouge ».
      const gewechselt = await bisWahr(() => aktivesMenue(page), (a) => a.vue && a.vue !== vorher.vue, 20);
      const geoeffnet = gewechselt.wert;
      await zumCockpit(page, o);
      if (!gewechselt.ok) {
        return { statut: "FAIL", lu: { kacheln, tuile: t, erwartet: ziel, vorher, geoeffnet, gefahren },
          grund: `la tuile « ${t.titel} » porte « klickbar » mais n ouvre aucun ecran : la vue active reste « ${vorher.vue} » (« ${ziel.view} » attendu)` };
      }
      if (geoeffnet.vue !== ziel.view) {
        return { statut: "FAIL", lu: { kacheln, tuile: t, erwartet: ziel, vorher, geoeffnet, gefahren },
          grund: `la tuile « ${t.titel} » (${ziel.rolle}) ouvre la vue « ${geoeffnet.vue} » ; la fiche annonce « ${ziel.view} »` };
      }
      gefahren.push({ tuile: t.titel, rolle: ziel.rolle, view: geoeffnet.vue, menue: geoeffnet.text });
    }

    // Les huit couples de la fiche doivent TOUS avoir ete exerces : une porte
    // absente de la grille est une porte que personne ne mesure.
    const gedeckt = new Set(gefahren.map((g) => g.rolle));
    const fehlendeZiele = Object.values(KACHEL_ZIEL)
      .filter((z) => !gedeckt.has(z.rolle)).map((z) => `${z.rolle}→${z.view}`);
    if (fehlendeZiele.length) {
      return { statut: "FAIL", lu: { kacheln, gefahren, fehlendeZiele },
        grund: `la grille n offre pas les huit portes de la fiche : manquent ${fehlendeZiele.join(", ")}` };
    }

    // La moitie qui n ouvre pas — le bord que la fiche nomme.
    let inert = null;
    const stumme = kacheln.filter((k) => !k.klickbar);
    await zumCockpit(page, o);
    if (stumme.length) {
      const v2 = await aktivesMenue(page);
      if (!v2.vue) {
        return { statut: "BLOCKED", lu: { kacheln, gefahren, aktiv: v2 },
          grund: `l entree active ne se lit pas avant le clic sur la tuile muette « ${stumme[0].titel} » : une inertie ne se prouve pas par deux lectures vides` };
      }
      await page.evaluate((i) => {
        const k = [...document.querySelectorAll(".gf-kacheln .kf-item")][i];
        if (k) { k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); }
      }, stumme[0].i);
      await warten(1500);
      const n2 = await aktivesMenue(page);
      if (!n2.vue) {
        return { statut: "BLOCKED", lu: { kacheln, gefahren, vorher: v2, nachher: n2 },
          grund: `l entree active ne se lit plus apres le clic sur la tuile muette « ${stumme[0].titel} » : impossible de dire si l ecran a bouge ou si la barre n est pas rendue` };
      }
      inert = { tuile: stumme[0].titel, vorher: v2.vue, nachher: n2.vue, geblieben: v2.vue === n2.vue };
      if (!inert.geblieben) {
        return { statut: "FAIL", lu: { kacheln, gefahren, inert },
          grund: `une tuile SANS « klickbar » (« ${stumme[0].titel} ») a pourtant navigue vers la vue « ${n2.vue} »` };
      }
    }

    return { statut: "PASS", lu: {
      anzahl: kacheln.length, klickbare: offene.length, stumme: stumme.length,
      gefahren, inert, kacheln,
      hinweis: stumme.length ? "" : "aucune tuile sans « klickbar » sur cette grille : le bord « carte inerte » de la fiche n a pas d exemplaire a exercer ici",
    } };
  },

  // ----------------------------------------------------------
  //  S42 · Zahlen-Cockpit › Mitarbeiter-Dashboard — la ligne qui ouvre
  //
  //  Fiche : une ligne par salarie, Netto-Stunden issues du plan, Note issue
  //  de stammdaten.noten (chip vert >= 4, orange >= 2,5, rouge en dessous),
  //  et la LIGNE ENTIERE ouvre les Stammdaten — sans s y positionner sur la
  //  personne, limite que le code documente lui-meme. On relit les lignes, on
  //  verifie qu au moins un nom du monde VT2609 y figure, on relit la classe
  //  de la pastille de note (jamais son libelle), puis on ouvre.
  // ----------------------------------------------------------
  "chefin-mitarbeiter-dashboard": async (page, o) => {
    const nav = await zumCockpit(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Zahlen-Cockpit non atteint : ${nav.grund || "?"}` };

    const tab = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("👥");
      });
      if (!sek) return { da: false };
      const leer = !!sek.querySelector(".empty");
      const t = sek.querySelector("table.tbl");
      if (!t) return { da: true, tabelle: false, leer, kopf: n((sek.querySelector(".sec-t") || {}).innerText) };
      const zeilen = [...t.querySelectorAll("tbody tr")].map((r, i) => {
        const td = [...r.querySelectorAll("td")].map((c) => n(c.innerText));
        const chip = r.querySelector(".kf-chip");
        return { i, name: td[0] || null, funktion: td[1] || null, stunden: td[2] || null,
          note: td[3] || null,
          noteFarbe: chip ? (["gruen", "orange", "rot"].find((c) => chip.classList.contains(c)) || null) : null,
          klickbar: r.classList.contains("klickbar") };
      });
      return { da: true, tabelle: true, leer,
        kopf: n((sek.querySelector(".sec-t") || {}).innerText), zeilen };
    });

    if (!tab.da) return { statut: "BLOCKED", lu: tab, grund: "aucune section « 👥 » (MITARBEITER-DASHBOARD) sur le Zahlen-Cockpit" };
    if (!tab.tabelle) {
      return { statut: "BLOCKED", lu: tab,
        grund: `le Mitarbeiter-Dashboard n affiche aucun tableau${tab.leer ? " (etat vide « Noch keine Einsatzdaten »)" : ""} : aucune ligne a ouvrir` };
    }
    if (!tab.zeilen.length) return { statut: "FAIL", lu: tab, grund: "le tableau du Mitarbeiter-Dashboard est rendu sans aucune ligne" };

    // Le monde VT2609 doit s y reconnaitre : au moins un des quinze noms.
    const namen = (DATENSATZ.mitarbeiter || []).map((m) => maName(m.id));
    const bekannt = tab.zeilen.filter((z) => namen.some((nm) => nm && z.name && z.name.includes(nm)));
    if (!bekannt.length) {
      return { statut: "FAIL", lu: { ...tab, erwarteteNamen: namen.slice(0, 4) },
        grund: "aucune ligne du Mitarbeiter-Dashboard ne porte un nom du monde VT2609" };
    }
    const offene = tab.zeilen.filter((z) => z.klickbar);
    if (!offene.length) {
      return { statut: "BLOCKED", lu: tab,
        grund: "aucune ligne du tableau ne porte la classe « klickbar » : la ligne n ouvre pas le dossier" };
    }

    const vorher = await aktivesMenue(page);
    await page.evaluate((i) => {
      const r = [...document.querySelectorAll("section.sec table.tbl tbody tr")][i];
      if (r) { r.scrollIntoView({ block: "center", behavior: "instant" }); r.click(); }
    }, offene[0].i);
    const gewechselt = await bisWahr(() => aktivesMenue(page), (a) => a.text && a.text !== vorher.text, 20);
    const geoeffnet = gewechselt.wert;
    await zumCockpit(page, o);
    if (!gewechselt.ok) {
      return { statut: "FAIL", lu: { ...tab, vorher, geoeffnet },
        grund: `la ligne « ${offene[0].name} » n a ouvert aucun ecran : l entree active reste « ${vorher.text} »` };
    }
    if (geoeffnet.vue && geoeffnet.vue !== "stamm") {
      return { statut: "FAIL", lu: { ...tab, vorher, geoeffnet },
        grund: `la ligne a ouvert la vue « ${geoeffnet.vue} », la fiche annonce « stamm » (Stammdaten)` };
    }
    return { statut: "PASS", lu: {
      kopf: tab.kopf, zeilen: tab.zeilen.length, bekannteNamen: bekannt.length,
      erste: tab.zeilen.slice(0, 3), geklickt: offene[0], vorher, geoeffnet,
    } };
  },

  // ----------------------------------------------------------
  //  S43 · Zahlen-Cockpit › Aufgabe zuweisen
  //
  //  Fiche : « ＋ Neue Aufgabe », Abteilung + Titre obligatoires, la tache
  //  nait a l etat OFFEN avec sa source « zugewiesen », et l Abteilung visee
  //  la voit dans « Meine Aufgaben » comme le poseur dans « Alle Aufgaben ».
  //  La preuve est donc la LIGNE relue ailleurs, jamais le toast : on va la
  //  chercher dans « Alle Aufgaben » (le filtre de recherche pose le titre).
  //
  //  TROIS FAITS, PAS UN. La fiche fait du coeur de ce geste trois choses, et
  //  chacune se lit sur la ligne :
  //   · l ETAT — pastille « amber » (offen). Une pastille ABSENTE est un FAIL,
  //     pas un laissez-passer : sans elle, l etat de naissance n est pas dit.
  //   · la SOURCE — « quelle: zugewiesen », imprimee en tete du titre par
  //     `quelleInfo` sous la forme « 📌 ». C est elle qui rendra la tache
  //     eligible a l escalade des 24 h ; une tache nee « ✍️ selbst » ne joue
  //     pas la meme fonction.
  //   · L ABTEILUNG VISEE — « l Abteilung visee la voit ». La ligne vit dans
  //     le bloc `.taa-gruppe` de son besitzerRolle, dont l icone « 💼 » dit
  //     « chefin » sans passer par un mot traduit. Une tache tombee chez la
  //     mauvaise Abteilung passait jusqu ici pour un succes.
  // ----------------------------------------------------------
  "chefin-zuweisen": async (page, o) => {
    const gelegt = await aufgabeZuweisen(page, o, NOM_ZUWEISEN, {
      rolle: "chefin", prio: "wichtig", deadline: "2026-10-09",
      text: "Abbildung Block BE — Pruefung der Funktion « Aufgabe zuweisen ».",
    });
    if (!gelegt.ok) return { statut: "BLOCKED", lu: gelegt, grund: gelegt.grund };

    const nav = await zuAlleAufgaben(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { gelegt, nav }, grund: `la tache est posee mais l ecran « Alle Aufgaben » n est pas atteint pour la relire : ${nav.grund || "?"}` };
    await aufgabenSuche(page, NOM_ZUWEISEN);
    const da = await bisWahr(() => aufgabeZeileLesen(page, NOM_ZUWEISEN), (x) => x.da, 30);
    if (!da.ok) {
      return { statut: "FAIL", lu: { gelegt, gesucht: NOM_ZUWEISEN, gefunden: da.wert },
        grund: "la tache assignee ne reparait pas dans « ALLE AUFGABEN — ALLE ABTEILUNGEN »" };
    }
    const z = da.wert;
    if (z.pastille !== "amber") {
      return { statut: "FAIL", lu: { gelegt, zeile: z },
        grund: z.pastille == null
          ? "la ligne de la tache ne porte AUCUNE pastille d etat (.drow .wchip) : l etat de naissance « offen » n est dit nulle part"
          : `la tache nait avec la pastille « ${z.pastille} » ; la fiche annonce l etat « offen » (pastille amber)` };
    }
    if (z.quelleIc !== "📌") {
      return { statut: "FAIL", lu: { gelegt, zeile: z },
        grund: `la ligne porte la source « ${z.quelleIc} » ; la fiche annonce « quelle: zugewiesen » (📌), la seule qui rende la tache eligible a l escalade des 24 h` };
    }
    if (!z.gruppe) {
      return { statut: "FAIL", lu: { gelegt, zeile: z },
        grund: "la ligne ne vit dans aucun bloc d Abteilung (.taa-gruppe) : impossible de lire CHEZ QUI la tache est tombee" };
    }
    if (z.gruppe.ic !== "💼") {
      return { statut: "FAIL", lu: { gelegt, zeile: z },
        grund: `la tache est tombee dans le bloc « ${z.gruppe.ic} ${z.gruppe.label} » ; elle a ete assignee a « chefin » (💼)` };
    }
    return { statut: "PASS", lu: {
      titel: NOM_ZUWEISEN, formularZu: gelegt.formularZu, zeile: z,
      geprueft: { zustand: "amber (offen)", quelle: "📌 (zugewiesen)", abteilung: `💼 ${z.gruppe.label}` },
    } };
  },

  // ----------------------------------------------------------
  //  S43 · Berichte › Bericht lesen
  //
  //  Fiche : la carte entiere ou « 📖 Lesen » ouvre frage() avec le TITRE, la
  //  ligne d en-tete « Abteilung · Periode · Zeitraum », le texte ET les
  //  Kennzahlen, et un seul bouton « Schließen ». C EST TOUT : la fiche ecrit
  //  « Pure lecture — aucune ecriture, aucune trace » et, cote auteur, « Rien
  //  de visible pour l auteur du rapport — la lecture n ecrit ni accuse ni
  //  notification ». Le VERDICT de ce geste porte donc sur le CONTENU de la
  //  boite, et sur rien d autre.
  //
  //  UNE DIVERGENCE CONNUE, NOMMEE ICI ET NON TRANCHEE. Le code ne dit plus la
  //  meme chose que le document : `lesen()` de
  //  src/modules/koordination/components/GfCockpit.jsx pose
  //  `ko.berichtGelesen(...)` AVANT d ouvrir la boite (« OUVRIR, C EST LIRE …
  //  Best-effort : un droit refuse ou une porte muette n empeche jamais la
  //  LECTURE »), et l accuse « gelesen von … » parait alors sur la carte.
  //  L en-tete de cette recette annoncait cet accuse comme s il venait de la
  //  fiche : il n en vient pas. La marque est donc RELUE et RAPPORTEE dans
  //  `lu.abweichung`, dans les deux sens, pour que le pupitre tranche qui du
  //  document ou du code doit etre corrige. Elle n est jamais EXIGEE : le
  //  verdict ne peut pas dependre d un fait que la fiche nie.
  //
  //  Le rapport lu est celui que CE LOT ecrit : aucun rapport de la campagne
  //  n est ouvert, marque ni derange.
  // ----------------------------------------------------------
  "chefin-bericht-lesen": async (page, o) => {
    const sicher = await berichtSichern(page, o);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    if (sicher.ort.inArchiv && !sicher.ort.inAktiv) {
      const auf = await archivAufklappen(page);
      if (!auf.ok) return { statut: "BLOCKED", lu: { sicher, auf }, grund: auf.grund };
      await warten(500);
    }
    const wo = sicher.ort.inAktiv ? "aktiv" : "archiv";

    const geklickt = await berichtKnopf(page, NOM_BERICHT, "📖", wo);
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { sicher, geklickt }, grund: `le bouton « 📖 Lesen » n est pas atteignable : ${geklickt.grund}` };

    // LA BOITE DE LECTURE PEUT S OUVRIR APRES UNE ECRITURE — PARFOIS.
    // `lesen` (GfCockpit.jsx, `const lesen = async (b)`) awaite
    // `ko.berichtGelesen({ id, akteur, rolle })` avant son `frage(...)`, mais
    // SOUS CONDITION : `if (ko.berichtGelesen && !b.gelesenAm)`, et dans un
    // try/catch qui avale. Donc — et c est une precision que le tour precedent
    // n avait pas faite — sur un rapport DEJA marque « gelesen », ou quand
    // l ecriture est refusee, la boite parait sans attendre quoi que ce soit.
    // La longue patience ne vaut que pour la PREMIERE lecture ; c est un CAP,
    // jamais une duree depensee.
    //
    // Sous le balayage, cette premiere ecriture prend une a trois minutes
    // (file serialisee par cle, src/lib/storage.js `export function sSeriell`,
    // plus la ligne de Verlauf et les cloches) : vingt secondes auraient rendu
    // FAIL une boite seulement en retard. Mais on ne brule pas non plus trois
    // minutes pour rien : l attente s arrete des que la page ne porte plus
    // aucune ecriture en vol, car il n y a plus alors d ecriture DONT la boite
    // pourrait dependre. Le motif dit lequel des deux bouts a ete atteint.
    // 23.09 — QUI A LE DROIT DE RENDRE ROUGE, ICI. Le tour precedent rendait
    // FAIL des que le compteur dormait 8 s, avec un motif qui affirmait comme
    // un fait « plus aucune ecriture dont la boite puisse dependre ». C est
    // faux : le compteur n habille que `window.storage.set` et la marque
    // « gelesen » commence, elle, par une LECTURE reseau qu il ne voit pas
    // (regle 9 de l en-tete). Une lecture lente sous huit navigateurs faisait
    // donc rougir une boite seulement en retard.
    //  · arret sur le compteur endormi → BLOCKED : l ecran n a pas offert le
    //    geste dans la fenetre que NOTRE INSTRUMENT sait mesurer ;
    //  · cap de 180 s avec des depots encore en vol → BLOCKED : une ecriture
    //    en cours n est pas un defaut ;
    //  · cap de 180 s, page calme du debut a la fin → FAIL : trois minutes,
    //    c est le haut de la fourchette que l en-tete annonce lui-meme.
    const box = await bisWahrOderRuhe(page, () => boxLesen(page), (b) => !!b, { sekunden: 180, ruhe: 25 });
    if (!box.ok) {
      const fliegt = await schreibungenAbwarten(page, 5);
      const lu = { sicher, schreibungen: fliegt, wartete_s: box.sekunden, inRuhe: box.inRuhe };
      const tete = `le clic sur « 📖 Lesen » n a ouvert aucune boite (.modal.frage-box) en ${box.sekunden} s · `;
      if (box.inRuhe) {
        return { statut: "BLOCKED", lu,
          grund: tete + "attente arretee par ECONOMIE DE BUDGET, pas sur une preuve : window.__josanInFlight etait a 0 depuis 25 s, or ce compteur n habille que window.storage.set (scripts/v10/gemeinsam.mjs, ancre ZAEHLER_QUELLE) et ne voit ni la lecture reseau de sGet ni l attente dans la file de sSeriell (src/lib/storage.js). Sur une PREMIERE lecture, la marque « gelesen » (GfCockpit.jsx, `const lesen = async (b)`, `if (ko.berichtGelesen && !b.gelesenAm)`) commence justement par cette lecture-la : ce zero ne dit donc pas que la boite ne viendra plus" };
      }
      if (!fliegt.ok) {
        return { statut: "BLOCKED", lu,
          grund: tete + `cap de 180 s atteint avec ${fliegt.inFlight} depot(s) encore en vol : la page ecrivait toujours, et une ecriture en cours n est pas un defaut de la fonction` };
      }
      return { statut: "FAIL", lu,
        grund: tete + "cap de 180 s atteint, page sans aucun depot en vol a la fin : trois minutes sont le haut de la fourchette d une ecriture sous charge, et la boite de lecture (GfCockpit.jsx, `const lesen = async (b)`) n a jamais paru" };
    }
    const b = box.wert;

    const fehlt = [];
    if (!b.kopf.includes(NOM_BERICHT)) fehlt.push("le titre du rapport dans l en-tete de la boite");
    // La ligne d en-tete nomme la PERIODE et le temps couvert : pour un
    // Tagesbericht du 07.10.2026, la date en JJ.MM.AAAA (jamais 07.10.26).
    if (!b.text.includes("07.10.2026")) fehlt.push("le Zeitraum « 07.10.2026 » dans la ligne d en-tete");
    if (!b.details.includes("Block BE")) fehlt.push("le texte du rapport dans le corps de la boite");
    if (!b.okFrei) fehlt.push("un bouton de fermeture actif");
    if (fehlt.length) {
      // On REFERME, on ne confirme pas : une boite dont on vient de dire
      // qu elle n est pas celle attendue ne se laisse pas cliquer au primaire.
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b }, grund: `la boite de lecture ne porte pas : ${fehlt.join(" ; ")}` };
    }

    const zuOk = await boxOkFuer(page, NOM_BERICHT, { anker: "chefin-bericht-lesen" });
    if (!zuOk.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: zuOk.fremd ? "BLOCKED" : "FAIL", lu: { box: b, bestaetigung: zuOk.box }, grund: zuOk.grund };
    }
    const zu = await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    if (!zu.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b }, grund: "le bouton « Schließen » de la boite de lecture ne la referme pas" };
    }

    // L accuse « 👁 gelesen von … » : OBSERVE, jamais exige — voir l en-tete.
    // Ce constat part au pupitre pour trancher document contre code : il ne
    // doit donc pas etre un artefact de mesure. On laisse d abord la file du
    // magasin retomber, puis on regarde.
    // (et l attente rend la main des que la page est au repos : ce constat est
    // pris sur CHAQUE passage de ce geste, il n a pas a couter 45 s a chaque
    // fois que la marque n apparait pas — voir la regle 9 de l en-tete.)
    await schreibungenAbwarten(page, 120);
    const gelesen = await bisWahrOderRuhe(page, () => berichtOrt(page, NOM_BERICHT), (x) => !!x.gelesenZeile, { sekunden: 45, ruhe: 25 });
    return { statut: "PASS", lu: {
      titel: NOM_BERICHT, wo, box: b,
      gelesenZeile: gelesen.wert ? gelesen.wert.gelesenZeile : null,
      statusChip: gelesen.wert ? gelesen.wert.statusChip : null,
      // LE DESACCORD DOCUMENT / CODE, rendu tel quel au pupitre.
      abweichung: {
        dokument: "fiche chefin-bericht-lesen : « Pure lecture — aucune ecriture, aucune trace » ; « Rien de visible pour l auteur du rapport — la lecture n ecrit ni accuse ni notification »",
        code: "src/modules/koordination/components/GfCockpit.jsx, `const lesen = async (b)` : « OUVRIR, C EST LIRE » — ko.berichtGelesen({id, akteur, rolle}) est appele avant frage(), sous `if (ko.berichtGelesen && !b.gelesenAm)` et en best-effort (try/catch qui avale), et l accuse parait sur la carte",
        amSchirm: gelesen.ok
          ? "la marque « gelesen von … » EST parue apres la fermeture : c est le CODE qui dit vrai, et la fiche du document est perimee sur ce point"
          : `aucune marque « gelesen von … » n est parue en ${gelesen.sekunden} s : conforme au document, en desaccord avec le code — quatre lectures possibles, et ce constat ne tranche entre aucune (droit refuse ; porte muette, le try/catch de lesen() avalant le refus ; marque deja posee par une lecture anterieure, auquel cas \`!b.gelesenAm\` n a meme pas rappele la porte ; ou simple retard, l attente s etant arretee${gelesen.inRuhe ? " sur un compteur endormi qui ne voit pas les lectures reseau" : " au cap"})`,
        fuerDasPult: "divergence a trancher hors de ce lot : la recette ne choisit pas entre le document et le code, elle les oppose",
      },
    } };
  },

  // ----------------------------------------------------------
  //  S43 · Berichte › Bericht archivieren
  //
  //  Fiche : « 🗂 Archivieren » sur une carte de ALLE BERICHTE, AUCUNE
  //  question de danger (le geste est reversible), toast, trace Verlauf, et
  //  le rapport DISPARAIT de la liste active pour REPARAITRE dans ARCHIV.
  //  Les deux moities de cet effet sont relues : absent d un cote, present de
  //  l autre. Une disparition seule ne prouverait pas un rangement.
  // ----------------------------------------------------------
  "chefin-bericht-archivieren": async (page, o) => {
    const sicher = await berichtSichern(page, o);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    if (!sicher.ort.inAktiv) {
      return { statut: "BLOCKED", lu: sicher,
        grund: `le rapport « ${NOM_BERICHT} » n est pas dans la liste active (deja archive : ${sicher.ort.inArchiv}) : rien a ranger` };
    }

    const geklickt = await berichtKnopf(page, NOM_BERICHT, "🗂", "aktiv");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { sicher, geklickt }, grund: `le bouton « 🗂 Archivieren » n est pas atteignable : ${geklickt.grund}` };

    // LA CLAUSE « AUCUNE QUESTION DE DANGER », MAINTENANT JUGEE.
    //
    // 23.09 — ce bloc se contentait de `const boite = await boxOffen(page)` et
    // rapportait `keineFrage: !boite` dans `lu` : un drapeau calcule qui ne
    // jugeait jamais. Le geste rendait donc PASS alors meme qu une question
    // s etait ouverte la ou la fiche n en veut aucune, ET il laissait la boite
    // OUVERTE derriere lui, pour les gestes et les lots suivants.
    //
    // La clause est vraie dans le code : `archivieren` (GfCockpit.jsx, ancre
    // `const archivieren = async (b)`) appelle `ko.berichtArchivieren` puis son
    // toast, sans aucun `frage(...)` — a la difference de `wiederherstellen`
    // juste en dessous, qui en ouvre un avec `eingabe: { pflicht: true }`.
    // Une boite ouverte ici est donc l un des deux, et on les separe par le
    // NOM, jamais par un mot : si elle nomme notre rapport, c est l ecran qui
    // s ecarte de la fiche (FAIL) ; sinon c est une boite etrangere survivante
    // (BLOCKED, ce n est pas cette fonction qui a failli). Dans les deux cas on
    // la referme par le bouton gris : rien n est decide, et le monde ne reste
    // pas avec une question ouverte sur le dos.
    await warten(900);
    const frageBox = await boxLesen(page);
    if (frageBox) {
      const unsere = boxNennt(frageBox, NOM_BERICHT);
      await boxAbbrechen(page).catch(() => {});
      await bisWahr(() => boxOffen(page), (x) => x === false, 10);
      const jetzt = await berichtOrt(page, NOM_BERICHT);
      return { statut: unsere ? "FAIL" : "BLOCKED", lu: { vorher: sicher.ort, box: frageBox, nachher: jetzt },
        grund: (unsere
          ? `« 🗂 Archivieren » a ouvert une question de danger nommant « ${NOM_BERICHT} » (en-tete « ${frageBox.kopf} », texte « ${frageBox.text} ») : la fiche dit le rangement REVERSIBLE et SANS question, et le code aussi (GfCockpit.jsx, ancre \`const archivieren = async (b)\` : aucun frage(), au contraire de \`wiederherstellen\`)`
          : `une boite ETRANGERE etait ouverte au moment du « 🗂 Archivieren » — en-tete « ${frageBox.kopf} », texte « ${frageBox.text} » : elle ne nomme pas « ${NOM_BERICHT} », donc elle survit d un geste anterieur et la clause « aucune question de danger » ne peut pas etre jugee sur elle`)
          + `. Elle a ete REFERMEE par le bouton gris, rien n a ete confirme. Etat du rapport apres coup : ${jetzt.inAktiv} dans la liste active, ${jetzt.inArchiv} dans l ARCHIV — aucune remise en etat n est due, « ${NOM_BERICHT} » est l objet que ce lot ecrit lui-meme et les gestes voisins le retrouvent a l une ou l autre place` };
    }

    await schreibungenAbwarten(page, 45);
    const weg = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inAktiv === 0, 30);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { vorher: sicher.ort, nachher: weg.wert },
        grund: `le rapport « ${NOM_BERICHT} » reste dans la liste active (ALLE BERICHTE) 30 s apres « 🗂 Archivieren », et aucune question de danger ne s etait ouverte : le rangement n a pas pris. Rien a remettre en etat — le rapport est a sa place de depart` };
    }
    const auf = await archivAufklappen(page);
    if (!auf.ok) return { statut: "FAIL", lu: { nachher: weg.wert, auf }, grund: auf.grund };
    await warten(600);
    const drin = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inArchiv > 0, 20);
    if (!drin.ok) {
      return { statut: "FAIL", lu: { nachher: drin.wert, archiv: auf },
        grund: "le rapport a quitte la liste active mais ne reparait pas dans la section ARCHIV" };
    }
    return { statut: "PASS", lu: {
      titel: NOM_BERICHT, vorher: sicher.ort, nachher: drin.wert,
      archivKopf: auf.kopf,
      // Ce n est plus une note : toute boite ouverte a ce moment-la a fait
      // sortir le geste plus haut (FAIL ou BLOCKED). Y arriver PROUVE qu il
      // n y en avait pas.
      keineFrage: true,
    } };
  },

  // ----------------------------------------------------------
  //  S44 · Berichte › Archiv › Bericht wiederherstellen
  //
  //  Fiche : section ARCHIV depliee, « ↩ Wiederherstellen », puis une boite
  //  avec un MOTIF OBLIGATOIRE (eingabe pflicht mehrzeilig) — « c est une
  //  decision qu on defait ». Sans motif le geste ne part pas. On mesure les
  //  deux : d abord que le bouton de confirmation est FERME tant que le champ
  //  est vide (la regle que la fiche annonce), puis, motif pose, que le
  //  rapport revient dans ALLE BERICHTE et quitte l ARCHIV.
  // ----------------------------------------------------------
  "chefin-bericht-wiederherstellen": async (page, o) => {
    const sicher = await berichtSichern(page, o);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };

    // Precondition : il faut qu il soit range. S il ne l est pas, on le range
    // par le meme ecran (c est la fonction voisine, jouee ici en preparation).
    let ort = sicher.ort;
    if (!ort.inArchiv) {
      const geklickt = await berichtKnopf(page, NOM_BERICHT, "🗂", "aktiv");
      if (!geklickt.ok) return { statut: "BLOCKED", lu: { ort, geklickt }, grund: `impossible de preparer l archive : ${geklickt.grund}` };
      await schreibungenAbwarten(page, 45);
      await archivAufklappen(page);
      await warten(600);
      const r = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inArchiv > 0, 30);
      if (!r.ok) return { statut: "BLOCKED", lu: { nachher: r.wert }, grund: "le rapport n a pas pu etre range dans l ARCHIV : rien a restaurer" };
      ort = r.wert;
    } else if (!ort.archivOffen) {
      const auf = await archivAufklappen(page);
      if (!auf.ok) return { statut: "BLOCKED", lu: { ort, auf }, grund: auf.grund };
      await warten(600);
      ort = await berichtOrt(page, NOM_BERICHT);
    }

    const geklickt = await berichtKnopf(page, NOM_BERICHT, "↩", "archiv");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { ort, geklickt }, grund: `le bouton « ↩ Wiederherstellen » n est pas atteignable : ${geklickt.grund}` };

    const box = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box.ok) return { statut: "FAIL", lu: { ort }, grund: "« ↩ Wiederherstellen » n a ouvert aucune boite : le motif n est donc demande nulle part" };
    const b = box.wert;
    // Avant toute chose : est-ce BIEN la boite de NOTRE rapport ? On ne pose
    // pas un motif, et surtout pas une confirmation, dans une boite dont on
    // n a pas lu le nom (§6 de l entete).
    if (!boxNennt(b, NOM_BERICHT)) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "BLOCKED", lu: { box: b },
        grund: `la boite ouverte par « ↩ Wiederherstellen » ne nomme pas « ${NOM_BERICHT} » (en-tete « ${b.kopf} », texte « ${b.text} ») : rien n est confirme` };
    }
    if (!b.hatEingabe) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b }, grund: "la boite de restauration ne porte aucun champ de motif (.frage-voll), alors que la fiche le dit obligatoire" };
    }
    if (b.okFrei) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b }, grund: "le bouton de confirmation est OUVERT alors que le motif est encore vide : le motif n est pas obligatoire a l ecran" };
    }

    const motiv = motivMarke("chefin-bericht-wiederherstellen", "Rueckfrage der Direktion");
    if (!(await boxEingabe(page, motiv))) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b }, grund: "le champ du motif de la boite n a pas accepte de valeur" };
    }
    await warten(300);
    const bereit = await boxLesen(page);
    if (!bereit || !bereit.okFrei) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: bereit }, grund: "le bouton de confirmation reste ferme alors que le motif est saisi" };
    }
    // Le motif est DEJA pose ci-dessus (c est lui qui prouve que le bouton
    // etait ferme sans lui) : `boxOkFuer` ne l ecrase pas, il le relit.
    const wOk = await boxOkFuer(page, NOM_BERICHT, { anker: "chefin-bericht-wiederherstellen" });
    if (!wOk.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: wOk.fremd ? "BLOCKED" : "FAIL", lu: { box: wOk.box, motiv }, grund: wOk.grund };
    }
    await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    await schreibungenAbwarten(page, 45);

    const zurueck = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inAktiv > 0 && x.inArchiv === 0, 30);
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { vorher: ort, nachher: zurueck.wert, motiv },
        grund: `apres la confirmation de la restauration, le rapport « ${NOM_BERICHT} » n est pas revenu dans ALLE BERICHTE, ou il est encore dans l ARCHIV (${zurueck.wert ? zurueck.wert.inAktiv : "?"} / ${zurueck.wert ? zurueck.wert.inArchiv : "?"}). RIEN A REMETTRE EN ETAT : le rapport est l objet de ce lot, il reste lisible a l une ou l autre place, et les gestes voisins le retrouvent aux deux (berichtSichern, puis la branche « ↩ » de chefin-bericht-loeschen)` };
    }
    return { statut: "PASS", lu: {
      titel: NOM_BERICHT, box: b, motiv, vorher: ort, nachher: zurueck.wert,
      pflichtGeprueft: "bouton de confirmation ferme tant que le motif etait vide",
    } };
  },

  // ----------------------------------------------------------
  //  S44 · Berichte › Bericht löschen
  //
  //  Fiche : « 🗑 » ouvre frage({gefahr:true, okLabel:"Ja, löschen"}) et la
  //  reponse est un BOOLEEN ; sans confirmation, rien ne part. Le rapport
  //  disparait pour de bon, et rien ne le ramene.
  //  Le geste s exerce d abord a VIDE : on ouvre la boite, on ANNULE, et on
  //  verifie que le rapport est toujours la — c est la moitie de la regle que
  //  la fiche nomme (« le double clic est neutralise par la boite »). Puis on
  //  efface pour de bon, et on relit l absence des DEUX listes.
  //
  //  Ce geste n efface QUE le rapport ecrit par ce lot (ordre du 13.09 : les
  //  donnees de la campagne ne s effacent pas).
  // ----------------------------------------------------------
  "chefin-bericht-loeschen": async (page, o) => {
    const sicher = await berichtSichern(page, o);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    let ort = sicher.ort;
    if (!ort.inAktiv) {
      // Le 🗑 vit sur la carte de la liste active : on la ramene d abord.
      if (!ort.archivOffen) { await archivAufklappen(page); await warten(600); }
      const zurueck = await berichtKnopf(page, NOM_BERICHT, "↩", "archiv");
      if (!zurueck.ok) return { statut: "BLOCKED", lu: { ort, zurueck }, grund: `le rapport est range et ne peut etre ramene pour l effacer : ${zurueck.grund}` };
      // LE POINT LE PLUS DANGEREUX DU FICHIER, ET LA RAISON DU §6 DE L ENTETE.
      // « ↩ Wiederherstellen » demande un motif dans une boite ; confirmer un
      // `.btn-prim` sans avoir lu la boite reviendrait a confirmer n importe
      // quelle question survivante — « Ja, löschen », « Ja, stornieren » — sur
      // un objet de la campagne. On relit, on exige le nom de CE rapport.
      const vorbox = await bisWahr(() => boxLesen(page), (b) => !!b, 15);
      if (!vorbox.ok) {
        return { statut: "BLOCKED", lu: { ort, zurueck },
          grund: "« ↩ Wiederherstellen » n a ouvert aucune boite : le rapport ne peut pas etre ramene dans la liste active, et le 🗑 n y est pas offert" };
      }
      const vorOk = await boxOkFuer(page, NOM_BERICHT, {
        anker: "chefin-bericht-loeschen",
        eingabe: motivMarke("chefin-bericht-loeschen", "Wiederherstellung zur Vorbereitung des Loeschens"),
      });
      if (!vorOk.ok) {
        return { statut: "BLOCKED", lu: { ort, box: vorOk.box, fremd: !!vorOk.fremd },
          grund: `preparation du Loeschen (restauration du rapport de ce lot) : ${vorOk.grund}` };
      }
      await bisWahr(() => boxOffen(page), (x) => x === false, 15);
      await schreibungenAbwarten(page, 45);
      const r = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inAktiv > 0, 30);
      if (!r.ok) return { statut: "BLOCKED", lu: { nachher: r.wert }, grund: "le rapport n a pas pu etre ramene dans la liste active : le 🗑 n y est pas offert" };
      ort = r.wert;
    }

    // 1. La question s ouvre, et un refus ne detruit rien.
    const auf1 = await berichtKnopf(page, NOM_BERICHT, "🗑", "aktiv");
    if (!auf1.ok) return { statut: "BLOCKED", lu: { ort, auf1 }, grund: `le bouton « 🗑 » n est pas atteignable : ${auf1.grund}` };
    const box1 = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box1.ok) {
      const jetzt = await berichtOrt(page, NOM_BERICHT);
      return { statut: "FAIL", lu: { ort, nachher: jetzt },
        grund: "le « 🗑 » n a ouvert AUCUNE boite de confirmation : un rapport partirait au premier clic" };
    }
    const b1 = box1.wert;
    // La boite doit NOMMER le rapport de ce lot (fiche : frage({text: b.titel}))
    // avant qu on lui accorde le moindre verdict : une boite etrangere ouverte
    // ici ferait juger la protection du 🗑 sur l objet de quelqu un d autre.
    if (!boxNennt(b1, NOM_BERICHT)) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "BLOCKED", lu: { box: b1 },
        grund: `la boite ouverte par « 🗑 » ne nomme pas « ${NOM_BERICHT} » (en-tete « ${b1.kopf} », texte « ${b1.text} ») : rien n est confirme` };
    }
    // 23.09 — LA BOITE DU 🗑 A GAGNE UN MOTIF, ET CE FICHIER EN FAISAIT UN ROUGE.
    //
    // Ce bloc rendait FAIL sur la SEULE PRESENCE d un champ de saisie, au nom de
    // la fiche (« la reponse est un BOOLEEN »). La maison exige desormais un
    // « Grund der Löschung » (Pflicht) sur les gestes destructeurs : c est la
    // fiche qui a vieilli, pas l ecran, et garder ce verdict aurait accuse le
    // changement a tort. La presence du champ est donc RELUE et rapportee.
    //
    // CE QUI RESTE JUGE, ET QUI EST PLUS SEVERE QU AVANT : un champ annonce
    // obligatoire dont le bouton est DEJA OUVERT alors qu il est vide n est pas
    // un motif (Bestaetigen.jsx : `textOk = !eingabe.pflicht || !!freitext.trim()`
    // et `frei` exige textOk — le bouton doit donc etre ferme). C est mot pour
    // mot la clause que `chefin-bericht-wiederherstellen` juge deja par son
    // ancre `if (b.okFrei)` : deux poids pour une meme clause seraient un faux
    // vert. L ABSENCE du champ, elle, ne rougit pas ici : ce lot ne peut pas
    // savoir depuis l ecran si la bascule qui l ajoute est servie par ce build.
    const motivfeld = b1.hatEingabe
      ? { label: b1.motivLabel, mehrzeilig: b1.motivMehrzeilig, pflichtGehalten: !b1.okFrei }
      : null;
    if (b1.hatEingabe && b1.okFrei) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b1, motivfeld },
        grund: `la boite du « 🗑 » porte un champ de motif (« ${b1.motivLabel || "?"} ») mais son bouton de confirmation est DEJA OUVERT alors que ce champ est vide :`
          + " un motif que l on peut sauter n est pas un motif, et un rapport partirait sans un mot au Verlauf."
          + " La boite a ete refermee par le bouton gris, rien n a ete efface — le rapport est intact dans ALLE BERICHTE." };
    }
    // 23.09 — L ANNULATION DOIT ETRE CONSTATEE, PAS SUPPOSEE. Le resultat de
    // cette attente partait a la poubelle. Or une boite qui ne se referme pas
    // casse la mesure qui suit : le second « 🗑 » relirait la MEME boite encore
    // ouverte, et `boxOkFuer` la confirmerait — on aurait efface le rapport
    // sans jamais avoir prouve que la question se REPOSE. Et on laisserait une
    // question ouverte sur le dos des gestes suivants.
    await boxAbbrechen(page);
    const zuAbbruch = await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    if (!zuAbbruch.ok) {
      await boxAbbrechen(page).catch(() => {});
      const nochOffen = await boxOffen(page);
      return { statut: "FAIL", lu: { box: b1, boiteNochOffen: nochOffen },
        grund: "la boite du « 🗑 » ne se referme pas sur son bouton gris (.m-actions .btn-ghost) en 15 s : la moitie « annuler ne detruit rien » de la fiche ne peut pas etre prouvee, et l effacement n a PAS ete tente"
          + ` · CE QUI RESTE POSE : le rapport « ${NOM_BERICHT} » est intact dans ALLE BERICHTE`
          + (nochOffen
            ? ", mais une question de danger reste OUVERTE a l ecran apres deux tentatives de fermeture. AU PUPITRE : la refermer par « Abbrechen » (ou la touche Echap) avant de relancer quoi que ce soit, sinon les gestes suivants la retrouveront devant eux."
            : ", et la boite a fini par se refermer a la seconde tentative : rien a reparer.") };
    }
    await warten(800);
    const nachAbbruch = await berichtOrt(page, NOM_BERICHT);
    if (!nachAbbruch.inAktiv) {
      return { statut: "FAIL", lu: { box: b1, nachAbbruch },
        grund: "le rapport a disparu alors que la question a ete ANNULEE : la boite ne protege rien" };
    }

    // 2. L effacement, confirme.
    const auf2 = await berichtKnopf(page, NOM_BERICHT, "🗑", "aktiv");
    if (!auf2.ok) return { statut: "FAIL", lu: { auf2 }, grund: `le « 🗑 » n est plus atteignable au second passage : ${auf2.grund}` };
    const box2 = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box2.ok) return { statut: "FAIL", lu: {}, grund: "la boite de confirmation ne s est pas rouverte au second passage" };
    // LE SEUL CLIC IRREVERSIBLE DE CE FICHIER. Il ne part que si la boite
    // nomme le rapport que ce lot a ecrit lui-meme — et, depuis le 23.09, il
    // ne part qu une fois le « Grund der Löschung » pose. Ce motif porte la
    // marque du lot : l effacement se reconnait ensuite dans le Verlauf.
    const weg1 = await boxOkFuer(page, NOM_BERICHT, {
      anker: "chefin-bericht-loeschen",
      eingabe: motivMarke("chefin-bericht-loeschen", "Pruefbericht dieses Lots, am Ende der Kette entfernt"),
    });
    if (!weg1.ok) {
      if (weg1.fremd) {
        return { statut: "BLOCKED", lu: { box: weg1.box }, grund: weg1.grund };
      }
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: weg1.box || box2.wert, motivfeld, gefuellt: weg1.gefuellt || null },
        grund: `la boite de l effacement ne s est pas laissee confirmer : ${weg1.grund}`
          + ". Elle a ete refermee, rien n a ete efface : le rapport de ce lot reste dans ALLE BERICHTE et le prochain passage le retrouvera" };
    }
    await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    await schreibungenAbwarten(page, 45);

    // 3. Absent des DEUX listes : effacer n est pas ranger.
    await archivAufklappen(page);
    await warten(600);
    const weg = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inAktiv === 0 && x.inArchiv === 0, 30);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { vorher: ort, nachher: weg.wert, box: box2.wert },
        grund: `apres confirmation de « Ja, löschen », le rapport « ${NOM_BERICHT} » est encore visible sur l ecran Berichte (${weg.wert ? weg.wert.inAktiv : "?"} carte(s) dans ALLE BERICHTE, ${weg.wert ? weg.wert.inArchiv : "?"} dans l ARCHIV) : l effacement n a pas pris. RIEN A REMETTRE EN ETAT — le rapport est l objet que ce lot ecrit lui-meme, et un rapport qui survit a son effacement ne casse aucun voisin` };
    }
    return { statut: "PASS", lu: {
      titel: NOM_BERICHT, box: box2.wert, nachAbbruch, nachher: weg.wert,
      abbruchGeprueft: "question annulee : le rapport etait toujours la",
      // Ce qu a offert la boite, et ce qui y a ete ecrit : le motif est la
      // trace du geste dans le Verlauf, et le pupitre peut l y retrouver.
      motivfeld,
      motivGeschrieben: weg1.gefuellt ? weg1.gefuellt.motiv : null,
      pflichtGeprueft: motivfeld
        ? "champ « Grund der Löschung » present et bouton de confirmation FERME tant qu il etait vide"
        : "cette boite ne porte aucun champ de motif sur ce build : la clause Pflicht n a pas d exemplaire a exercer ici",
    } };
  },

  // ----------------------------------------------------------
  //  S44 · Koordination › Organisation d une tache — la retirer
  //
  //  Fiche : la garde darfOrganisationZuruecknehmen laisse passer la GF quel
  //  que soit le poseur (KOORD_UEBER), le motif est saisi AVANT le geste, une
  //  question le confirme, et l Organisation retombe de « akzeptiert » a
  //  « vorgeschlagen ».
  //
  //  LA CHAINE COMPLETE, TOUTE A L ECRAN ET SOUS LE SEUL COMPTE DE LA GF :
  //   1. une Aufgabe assignee a « chefin » (source zugewiesen) ;
  //   2. le porteur — ici la GF elle-meme, dans « Meine Aufgaben » — PROPOSE
  //      une Organisation (« 📤 An Auftraggeber:in melden ») ;
  //   3. dans « Überwachung », le poseur ACCEPTE (« ✓ Organisation akzeptieren ») ;
  //   4. puis il la RETIRE — c est la fonction jouee.
  //  Le verdict se lit sur la ligne « 🗂 Organisation: … » de la carte de
  //  surveillance, apres avoir vu l etat accepte : sans cette lecture
  //  intermediaire, « vorgeschlagen » serait aussi l etat de depart.
  // ----------------------------------------------------------
  "chefin-organisation-zuruecknehmen": async (page, o) => {
    const sicher = await aufgabeSichern(page, o, NOM_ORG, {
      rolle: "chefin", prio: "wichtig", deadline: "2026-10-09",
      text: "Abbildung Block BE — cycle Organisation.",
    });
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };

    // 2. La proposition, cote porteur.
    const nav1 = await zuMeineAufgaben(page, o);
    if (!nav1.ok) return { statut: "BLOCKED", lu: { nav1 }, grund: `ecran « Meine Aufgaben » non atteint : ${nav1.grund || "?"}` };
    const vorschlag = await page.evaluate(({ t, d }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      if (!k) return { ok: false, grund: `la tache « ${t} » n est pas dans le coin « Meine Aufgaben » de la GF` };
      const org = k.querySelector(".td-org");
      if (!org) return { ok: false, grund: "le bloc « Organisation vorschlagen » (.td-org) n est pas offert sur cette carte",
        karte: n(k.innerText).slice(0, 240) };
      const datum = org.querySelector('input[type="date"]');
      if (datum) {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(datum, d);
        datum.dispatchEvent(new Event("input", { bubbles: true }));
        datum.dispatchEvent(new Event("change", { bubbles: true }));
      }
      const b = org.querySelector("button");
      if (!b || b.disabled) return { ok: false, grund: "le bouton « 📤 An Auftraggeber:in melden » est absent ou desactive" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, { t: NOM_ORG, d: "2026-10-09" });
    if (!vorschlag.ok) return { statut: "BLOCKED", lu: { sicher, vorschlag }, grund: vorschlag.grund };
    await schreibungenAbwarten(page, 45);

    // 3. L acceptation, cote poseur — puis 4, le retrait.
    const nav2 = await zuUeberwachung(page, o);
    if (!nav2.ok) return { statut: "BLOCKED", lu: { nav2 }, grund: `ecran « Überwachung » non atteint : ${nav2.grund || "?"}` };

    const karteLesen = () => page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      if (!k) return { da: false };
      const zeile = [...k.querySelectorAll(".kf-item-z span")].map((s) => n(s.innerText))
        .find((s) => s.startsWith("🗂")) || null;
      return {
        da: true,
        orgZeile: zeile,
        wartet: !!k.querySelector(".koo-wartet"),
        // La barre d actions de la ruecknahme : elle n existe QUE quand
        // l Organisation est acceptee ET que la garde laisse passer.
        aktionen: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)),
        hatMotivFeld: !!k.querySelector(".kf-lt-akt input.w-text"),
        karte: n(k.innerText).slice(0, 320),
      };
    }, NOM_ORG);

    const vorgeschlagen = await bisWahr(karteLesen, (x) => x.da && !!x.orgZeile, 30);
    if (!vorgeschlagen.ok) {
      return { statut: "BLOCKED", lu: { karte: vorgeschlagen.wert },
        grund: "la carte de surveillance ne porte aucune ligne « 🗂 Organisation » : la proposition n est pas arrivee" };
    }

    const akzeptiert = await page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      const b = k && k.querySelector(".kf-lt-akt .btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, NOM_ORG);
    if (!akzeptiert) {
      // Rien de pose de plus que la PROPOSITION, et elle se refait : le bloc
      // `.td-org` de TodoEcke.jsx se rend tant que
      // `t.organisationStatus !== "akzeptiert"` (il change seulement son
      // libelle pour « Organisation aktualisieren »). Le prochain passage
      // repassera donc par le meme chemin. Aucune remise en etat due.
      return { statut: "BLOCKED", lu: { karte: vorgeschlagen.wert },
        grund: "le bouton « ✓ Organisation akzeptieren » (.kf-lt-akt .btn-prim de la carte de surveillance) est absent ou desactive : impossible d amener la tache a l etat « akzeptiert » que cette fonction defait" };
    }
    await schreibungenAbwarten(page, 45);

    // L ETAT ACCEPTE, VU. C est lui qui donne son sens a la suite.
    //
    // REGLE 2, ET POURQUOI ELLE N EST PAS ENFREINTE ICI. Ce clic amene l objet
    // a « akzeptiert », le seul etat dont ce lot ne puisse pas le sortir par le
    // meme chemin. Mais (a) l objet est « BE-GF Organisation <lauf> », fabrique
    // par ce lot, jamais un objet de la campagne, et (b) la porte de retour est
    // CONSTATEE a la ligne suivante, avant tout autre geste : le bouton
    // « ↺ Organisation » doit paraitre sur la carte, faute de quoi on ne
    // continue pas. Elle ne pouvait pas l etre AVANT, et c est une propriete du
    // code, pas un oubli : `OrganisationRuecknahme` (TeamleiterBereich.jsx)
    // rend `null` tant que `darfOrganisationZuruecknehmen(todo, akteur)` est
    // faux, et cette garde exige justement l etat accepte.
    const angenommen = await bisWahr(karteLesen, (x) => x.da && x.aktionen.length > 0 && !x.aktionen.some((a) => a.includes("✓")), 30);
    if (!angenommen.ok) {
      const jetzt = angenommen.wert;
      const nochOffen = !!(jetzt && jetzt.aktionen && jetzt.aktionen.some((a) => a.includes("✓")));
      return { statut: "FAIL", lu: { nachher: jetzt },
        grund: "apres « ✓ Organisation akzeptieren », la carte de surveillance ne montre pas le geste de retrait (« ↺ Organisation », TeamleiterBereich.jsx ancre `export function OrganisationRuecknahme`) : l acceptation ne se relit pas a l ecran"
          + (nochOffen
            ? " · CE QUI RESTE POSE : la carte repropose encore « ✓ Organisation akzeptieren », donc l acceptation n a pas pris et la tache est restee a « vorgeschlagen » — rien a reparer, le prochain passage reprend la chaine au meme endroit."
            : REST_ORG + " (l acceptation a pu prendre sans que le bouton de retrait paraisse : verifier la carte avant de conclure)") };
    }
    const vorZustand = angenommen.wert;

    // 4. Le retrait : ouvrir, motiver, confirmer.
    const auf = await page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      const b = k && [...k.querySelectorAll(".kf-lt-akt button")].find((x) => n(x.innerText).includes("↺") && !x.disabled);
      if (!b) return { ok: false, grund: "aucun bouton « ↺ Organisation » sur la carte acceptee (la garde refuse-t-elle la GF ?)" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, NOM_ORG);
    if (!auf.ok) return { statut: "BLOCKED", lu: { vorZustand, auf }, grund: auf.grund + REST_ORG };
    await warten(500);

    const motiv = motivMarke("chefin-organisation-zuruecknehmen", "Lage geaendert");
    const gesetzt = await page.evaluate(({ t, w }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      const el = k && k.querySelector(".kf-lt-akt input.w-text");
      if (!el) return { ok: false, grund: "le champ « Begründung » ne s est pas ouvert sur la carte" };
      const zu = [...k.querySelectorAll(".kf-lt-akt button")].filter((b) => n(b.innerText).includes("↺") && b.disabled).length;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, vorherGesperrt: zu > 0 };
    }, { t: NOM_ORG, w: motiv });
    if (!gesetzt.ok) return { statut: "FAIL", lu: { vorZustand, gesetzt }, grund: gesetzt.grund + REST_ORG };
    await warten(400);

    // LA CLAUSE PFLICHT, RETENUE ICI ET JUGEE A LA FIN.
    //
    // 23.09 — `gesetzt.vorherGesperrt` partait jusqu ici dans `lu` sans jamais
    // peser : la meme clause de fiche (« le motif est saisi AVANT le geste »)
    // etait un FAIL en bonne et due forme chez `chefin-bericht-wiederherstellen`
    // (ancre `if (b.okFrei)`) et une simple note ici. Deux poids pour une
    // clause, c est un faux vert.
    //
    // LA MESURE EST SOLIDE, ET C EST POURQUOI ELLE PEUT JUGER : dans
    // src/modules/koordination/components/TeamleiterBereich.jsx, ancre
    // `export function OrganisationRuecknahme`, le bouton du bas porte
    // `disabled={!grund.trim()}`. Au moment ou `gesetzt` a lu la carte, le
    // champ venait de s ouvrir et etait VIDE : ce bouton devait donc etre
    // ferme. `vorherGesperrt: false` dit que l ecran l offrait ouvert, c
    // est-a-dire qu une acceptation pouvait etre defaite sans un mot.
    //
    // ON NE SORT PAS TOUT DE SUITE. Sortir ici laisserait l Organisation de la
    // tache de ce lot ACCEPTEE, et le prochain passage de ce geste ne
    // retrouverait plus le bloc « Organisation vorschlagen » — un rouge d
    // aujourd hui deviendrait un BLOCKED de demain. On va donc au bout du
    // retrait, qui REMET LE MONDE EN ETAT, et le verdict tombe a la fin.
    const pflichtVerletzt = !gesetzt.vorherGesperrt;

    const ausgeloest = await page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      const b = k && [...k.querySelectorAll(".kf-lt-akt button")]
        .find((x) => n(x.innerText).includes("↺") && !x.disabled);
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, NOM_ORG);
    if (!ausgeloest) return { statut: "FAIL", lu: { vorZustand, motiv, pflichtVerletzt }, grund: "le bouton « ↺ Zurücknehmen » de la carte reste ferme (disabled) alors que le motif est saisi dans le champ « Begründung » — TeamleiterBereich.jsx, ancre `export function OrganisationRuecknahme`, `disabled={!grund.trim()}`" + REST_ORG };

    const box = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box.ok) return { statut: "FAIL", lu: { vorZustand, motiv, pflichtVerletzt }, grund: "le retrait n a ouvert aucune boite de confirmation en 20 s, alors que la fiche et le code en annoncent une (TeamleiterBereich.jsx, ancre `export function OrganisationRuecknahme` : `frage({ … gefahr: true, okLabel: tt(\"Ja, Übernahme zurücknehmen\") })`)" + REST_ORG };
    // La boite du retrait porte `text: todo.titel` (TeamleiterBereich.jsx,
    // OrganisationRuecknahme) : elle NOMME la tache. On ne confirme que la notre.
    const rOk = await boxOkFuer(page, NOM_ORG, { anker: "chefin-organisation-zuruecknehmen" });
    if (!rOk.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: rOk.fremd ? "BLOCKED" : "FAIL", lu: { box: rOk.box || box.wert, motiv, pflichtVerletzt }, grund: rOk.grund + REST_ORG };
    }
    await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    await schreibungenAbwarten(page, 45);

    // L EFFET : le geste d acceptation revient, donc l Organisation est
    // retombee a « vorgeschlagen ». On le lit sur la carte, pas sur un toast.
    const zurueck = await bisWahr(karteLesen,
      (x) => x.da && x.aktionen.some((a) => a.includes("✓")) && !x.hatMotivFeld, 30);
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { vorZustand, nachher: zurueck.wert, motiv, pflichtVerletzt },
        grund: "apres la confirmation du retrait, la carte de surveillance ne repropose pas « ✓ Organisation akzeptieren » et garde son champ de motif : l Organisation n est pas retombee a « vorgeschlagen »" + REST_ORG };
    }

    // LE MONDE EST REMIS EN ETAT (l Organisation est retombee a
    // « vorgeschlagen », relu sur la carte) : c est seulement MAINTENANT que
    // la clause Pflicht retenue plus haut peut tomber sans rien laisser
    // derriere elle.
    if (pflichtVerletzt) {
      return { statut: "FAIL", lu: { titel: NOM_ORG, motiv, akzeptiert: vorZustand, box: box.wert, nachher: zurueck.wert, vorherGesperrt: false },
        grund: "le retrait a bien fonctionne, mais la clause « le motif est saisi AVANT le geste » n est pas tenue a l ecran :"
          + " au moment ou le champ « Begründung » venait de s ouvrir et etait encore VIDE, aucun bouton « ↺ » de la carte n etait desactive."
          + " Le code, lui, l annonce (TeamleiterBereich.jsx, ancre `export function OrganisationRuecknahme` : `disabled={!grund.trim()}`) :"
          + " une acceptation deja tranchee pouvait donc etre defaite sans un mot au Verlauf."
          + " Rien a reparer : l Organisation est bien retombee a « vorgeschlagen »." };
    }

    return { statut: "PASS", lu: {
      titel: NOM_ORG, motiv,
      // Ce drapeau JUGE desormais : y arriver a `true` est ce qui prouve la
      // clause Pflicht de la fiche, au meme titre que l ancre `if (b.okFrei)`
      // la prouve chez `chefin-bericht-wiederherstellen`.
      vorherGesperrt: true,
      akzeptiert: vorZustand, box: box.wert, nachher: zurueck.wert,
    } };
  },

  // ----------------------------------------------------------
  //  S44 · Koordination › Prüfung d une tache — l annuler
  //
  //  Fiche : darfPruefungAufheben laisse passer la GF systematiquement ; la
  //  tache redevient ouverte, l historique reste intact, trace
  //  aufgabe_pruefung_aufgehoben.
  //
  //  LA CHAINE, sur l ecran « Alle Aufgaben » ou vit AufgabeZeile :
  //   1. une Aufgabe de ce lot ;
  //   2. « ✓ Erledigt » ;
  //   3. « ✓ Abschließen (geprüft) » — on VOIT alors le jeton « 🔎 <prüfer> » ;
  //   4. « ↺ Prüfung » ouvre le champ du motif, on le remplit, on redeclenche,
  //      et la boite « Ja, Prüfung aufheben » confirme.
  //  Le verdict : le jeton « 🔎 » etait la, il n y est plus, et la pastille
  //  reste verte (erledigt). Un statut se lit dans sa pastille et dans ce
  //  jeton, jamais dans le bouton qui PROPOSE la levee.
  // ----------------------------------------------------------
  "chefin-pruefung-aufheben": async (page, o) => {
    const sicher = await aufgabeSichern(page, o, NOM_PRUEF, {
      rolle: "chefin", prio: "info", deadline: "2026-10-09",
      text: "Abbildung Block BE — cycle Prüfung.",
    });
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };

    const nav = await zuAlleAufgaben(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: `ecran « Alle Aufgaben » non atteint : ${nav.grund || "?"}` };
    await aufgabenSuche(page, NOM_PRUEF);
    const start = await bisWahr(() => aufgabeZeileLesen(page, NOM_PRUEF), (x) => x.da, 30);
    if (!start.ok) return { statut: "BLOCKED", lu: { zeile: start.wert }, grund: `la tache « ${NOM_PRUEF} » ne se lit pas dans « Alle Aufgaben »` };

    // 2. Erledigt, si elle ne l est pas deja.
    let zeile = start.wert;
    if (!zeile.geprueft && zeile.pastille !== "green") {
      const k = await aufgabeKnopf(page, NOM_PRUEF, "✓");
      if (!k.ok) return { statut: "BLOCKED", lu: { zeile, k }, grund: `impossible de porter la tache a « erledigt » : ${k.grund}` };
      await schreibungenAbwarten(page, 45);
      const e = await bisWahr(() => aufgabeZeileLesen(page, NOM_PRUEF), (x) => x.da && x.pastille === "green", 30);
      if (!e.ok) return { statut: "BLOCKED", lu: { nachher: e.wert }, grund: "la tache n a pas pris la pastille verte (« erledigt ») : la chaine ne peut pas atteindre la Prüfung" };
      zeile = e.wert;
    }

    // 3. Geprüft — et le jeton « 🔎 » qui le prouve.
    if (!zeile.geprueft) {
      const k = await aufgabeKnopf(page, NOM_PRUEF, "✓");
      if (!k.ok) return { statut: "BLOCKED", lu: { zeile, k }, grund: `le geste « Abschließen (geprüft) » n est pas offert : ${k.grund}` };
      await schreibungenAbwarten(page, 45);
      const g = await bisWahr(() => aufgabeZeileLesen(page, NOM_PRUEF), (x) => x.da && x.geprueft, 30);
      if (!g.ok) {
        return { statut: "BLOCKED", lu: { nachher: g.wert },
          grund: "le jeton « 🔎 <prüfer> » ne parait pas sur la ligne : la tache n est pas geprueft, il n y a donc rien a lever" };
      }
      zeile = g.wert;
    }
    const vorZustand = zeile;

    // 4. La levee.
    const auf = await aufgabeKnopf(page, NOM_PRUEF, "↺");
    if (!auf.ok) return { statut: "BLOCKED", lu: { vorZustand, auf }, grund: `le bouton « ↺ Prüfung » n est pas offert sur la ligne geprueft : ${auf.grund}` };
    await warten(500);

    const motiv = motivMarke("chefin-pruefung-aufheben", "Endabnahme irrtuemlich gesetzt");
    if (!(await aufgabeMotiv(page, NOM_PRUEF, motiv))) {
      return { statut: "FAIL", lu: { vorZustand }, grund: "le champ « Begründung » ne s est pas ouvert dans la ligne de la tache" };
    }
    await warten(400);
    const ausgeloest = await aufgabeKnopf(page, NOM_PRUEF, "↺", { imOffenen: true });
    if (!ausgeloest.ok) {
      return { statut: "FAIL", lu: { vorZustand, motiv, ausgeloest },
        grund: `le bouton « ↺ Prüfung » du bloc ouvert reste ferme ou introuvable : ${ausgeloest.grund}` };
    }

    const box = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box.ok) {
      return { statut: "FAIL", lu: { vorZustand, motiv },
        grund: "la levee de la Prüfung n a ouvert aucune boite : une Endabnahme se deferait sans un mot" };
    }
    // La boite de la levee porte `text: t.titel` (TeamleiterBereich.jsx,
    // pruefungAufheben) : elle NOMME la tache. Une boite « Ja, stornieren »
    // survivante de la meme barre d actions porterait le meme `.btn-prim`.
    const pOk = await boxOkFuer(page, NOM_PRUEF, { anker: "chefin-pruefung-aufheben" });
    if (!pOk.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: pOk.fremd ? "BLOCKED" : "FAIL", lu: { box: pOk.box || box.wert, motiv }, grund: pOk.grund };
    }
    await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    await schreibungenAbwarten(page, 45);

    const nach = await bisWahr(() => aufgabeZeileLesen(page, NOM_PRUEF), (x) => x.da && !x.geprueft, 30);
    if (!nach.ok) {
      return { statut: "FAIL", lu: { vorZustand, nachher: nach.wert, motiv },
        grund: "apres la confirmation, le jeton « 🔎 <prüfer> » est encore sur la ligne : la Prüfung n a pas ete levee" };
    }
    const n = nach.wert;
    if (n.pastille !== "green") {
      return { statut: "FAIL", lu: { vorZustand, nachher: n, motiv },
        grund: `la Prüfung est levee mais la pastille est « ${n.pastille} » : la fiche annonce un retour a « erledigt » (pastille green)` };
    }
    return { statut: "PASS", lu: {
      titel: NOM_PRUEF, motiv,
      geprueft: { pastille: vorZustand.pastille, marken: vorZustand.marken, jeton: true },
      nachher: { pastille: n.pastille, marken: n.marken, jeton: false },
      box: box.wert,
    } };
  },
};
