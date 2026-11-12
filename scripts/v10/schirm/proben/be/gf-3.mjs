// ============================================================
//  BLOC BE · gf · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S47  chefin-durchfuehrung  Durchführung › corriger le constat d'une Schicht
//   S48  chefin-lohn-freigeben  Lohn (automatisch) › Lohn freigeben
//   S48  chefin-lohn-freigabe-zurueck  Lohn (automatisch) › Lohn-Freigabe zurücknehmen
//   S48  chefin-lohn-export  Lohn-Monat › Export (CSV / DATEV / PDF / Excel)
//   S48  chefin-lohn-abzuege  Lohnabrechnungen › Lohnabzüge — inscrire une retenue
//   S49  chefin-monat-schliessen  Monat & Statistik › Monat endgültig schließen
//   S49  chefin-monat-oeffnen  Monat & Statistik › Monat wieder öffnen
//   S49  chefin-schreibrechte  Stammdaten › Schreibrechte — régler la matrice des droits
//   S50  chefin-material-admin  Material-QR › Administrator-Werkzeuge (Storno, Suppression, Audit)
//   S50  chefin-bestaetigung-stellvertretend  Bestätigungen › répondre stellvertretend (à la place du Mitarbeiter)
// ============================================================
//
//  CE QUE CE LOT A DECIDE, ET POURQUOI.
//
//  ① ON LIT LA CLASSE, JAMAIS LE MOT TRADUIT. Le compte de la
//     Geschaeftsfuehrung peut rendre l ecran dans une autre langue que l
//     allemand (Wortlaut n°208 : la langue se regle aussi par POSTE). Chaque
//     etat se lit donc sur une CLASSE ou sur un pictogramme que rien ne
//     traduit : `.kf-chip green|red|slate` pour le constat, `.kf-chip
//     amber|gruen|rot|blau` pour une retenue (LohnabzuegeTab.jsx l.41-50),
//     `.sec-n` (🔒/📋) pour l etat du mois, `.wchip.green` pour la Freigabe,
//     `.mv-storno` pour le Storno du Journal, `tr.storniert` pour la ligne
//     annulee. Le libelle lu est porte dans `lu`, il ne tranche jamais.
//
//  ② LE MOIS SE CHOISIT A L ECRAN, JAMAIS A L HORLOGE. La barre des mois porte
//     sa clef dans le `title` du libelle (`span.mp-l`, LohnBereich.jsx l.840) :
//     « 2026-10 ». On la PARCOURT et on retient le mois qui porte l etat que la
//     fonction exige — un mois de paie ouvert avec des lignes libres pour la
//     Freigabe, un mois clos pour la reouverture. Deduire le mois de
//     `new Date()` etait le defaut du 17.09 : la machine disait « 2026-09 », la
//     campagne vivait ailleurs, et les cinq fonctions du mois rougissaient
//     toutes sans que l ecran soit en cause. Le mois retenu et TOUS les mois
//     visites sont dans `lu`, pour qu un refus dise ou il a cherche.
//
//  ③ CE QUE CE LOT REND AU MONDE, ET CE QU IL NE REND PAS.
//     Trois fonctions ecrivent un fait et le defont ELLES-MEMES, a l ecran,
//     sur l objet QU ELLES ONT FABRIQUE ; une quatrieme (la Rueckmeldung
//     stellvertretend) CREE sans defaire, et se reconnait au tour suivant
//     pour ne pas empiler. Le statut de chaque fonction DEPEND de son retour :
//     un retour rate rend FAIL, avec un `grund` qui nomme ce qui reste pose.
//     Un drapeau `wiederhergestellt` a cote d un PASS inconditionnel etait,
//     jusqu au 17.09, un mensonge de plus. Et AUCUNE ancre ne confie son
//     nettoyage a une autre : le conducteur ne rejoue que les non-PASS, rien
//     ne garantit que l autre tournera.
//       · le constat de chefin-durchfuehrung est POSE sur une Schicht ENCORE
//         VIERGE (jeton « .kf-chip slate »), puis RETIRE : la branche
//         `if (status === "offen")` de `durchfuehrung/repository.js#setzen`
//         SUPPRIME la fiche, et `ziehOkGlockeZurueck` retire la cloche posee
//         au passage — la Schicht revient a l etat exact ou elle etait, c est-
//         a-dire sans fiche. L ordre inverse, retirer puis reposer, a ete
//         retire le 23.09 : il remplacait `ts`, `akteur` et les
//         `herkunftFelder` d un constat de la campagne (voir plus bas) ;
//       · AUCUNE des deux fonctions du mois ne FERME plus quoi que ce soit
//         (23.09) ; elles ROUVRENT le mois de l horloge trouve clos, et le
//         laissent ouvert : voir ci-dessous ;
//       · le droit d ecriture ajoute (chefin-schreibrechte) est rendu au
//         standard par le bouton « Standard » de sa propre ligne ;
//       · le Storno du Journal (chefin-material-admin) est leve par
//         « ↺ Storno aufheben ».
//     CE QUI RESTE, ET QUE LE PUPITRE DOIT SAVOIR — la maison ne finit PAS
//     exactement comme elle a commence :
//       · les lignes de Verlauf et les cloches de chaque aller-retour (elles
//         sont le journal, il est en ajout seul) ;
//       · UN « REFAIRE » QUI ECRIT DES DONNEES NEUVES N EST PAS UN RETOUR,
//         C EST UNE DESTRUCTION. C est la regle du 23.09, et elle a retire
//         TROIS gestes a ce lot, et INVERSE un quatrieme :
//         — refermer un mois. `abschluss/repository.js#schliessen` ecrit
//           `geschlossenVon`/`geschlossenAm` du jour, les champs de
//           `herkunftFelder`, remet `notiz` a null, perd `erzwungen`, et
//           REMPLACE `schnappschuss` par les chiffres du jour puisque
//           MonatsAbschluss.jsx en apporte toujours un neuf ; la cloture fait
//           en outre archiver « endgueltig » le livre du mois de CHAQUE
//           Abteilung (`dokumentationRepository.monatArchivieren`) et sonne
//           deux cloches, que `#oeffnen` ne defait pas. Ce lot ne ferme donc
//           AUCUN mois, et l outil de cloture a ete retire du fichier ;
//         — reprendre une retenue Kraftstoff. `lohnabzugStornieren` ecrit
//           `status: "storniert"` — jamais `vorgeschlagen` —, `storniertVon`,
//           `storniertAm`, `stornoGrund`, et ajoute une seconde bewegung au
//           compte de l homme. La proposition qui attendait la
//           Lohnbuchhaltung n existe plus. `chefin-lohn-abzuege` rend donc
//           BLOCKED avant le premier clic ;
//         — liberer une paie, et la reprendre. Les deux ancres du Lohn
//           choisissaient leur ligne par l ABSENCE du jeton vert, et ce jeton
//           n est rendu que sous `istFreigegeben(...)`, donc
//           `f.status === FREIGEGEBEN` : une ligne dont la campagne a DEJA
//           repris la Freigabe porte `status: "zurückgenommen"`, n affiche
//           aucun jeton et serait retenue. `lohn/repository.js#freigeben` y
//           ecraserait `freigegebenVon` et `freigabeTs`, et
//           `#freigabeZuruecknehmen` `freigabeZurueckVon`, `freigabeZurueckTs`
//           et `freigabeZurueckGrund` : l histoire entiere de la Freigabe de
//           cet homme sur ce mois deviendrait celle du banc. Et RIEN a l ecran
//           ne separe une ligne vierge d une ligne reprise — la table des
//           Freigaben n a qu un seul lecteur dans tout le Lohn-Monat, le
//           booleen `istFreigegeben`. `chefin-lohn-freigeben` et
//           `chefin-lohn-freigabe-zurueck` rendent donc BLOCKED, avant le
//           premier clic, apres un parcours EN LECTURE de la barre des mois.
//         ET UN QUATRIEME A ETE INVERSE PLUTOT QUE RETIRE :
//         `chefin-durchfuehrung` ne retire plus le constat d une Schicht de la
//         campagne pour le reposer (le repose ecrit `ts`, `akteur` et les
//         `herkunftFelder` du jour, et l ecran affiche alors « Erfasst von
//         Geschäftsführung ») : il POSE son propre constat sur une Schicht
//         encore vierge et le RETIRE, ce qui SUPPRIME la fiche et rend l etat
//         de depart. Voir le bloc de cette ancre.
//         Chaque motif nomme (a) ce que le refaire ecrirait de neuf, en
//         nommant les champs, (b) la precondition qui rendrait le geste
//         jouable, (c) le profil et le geste qui la poseraient. Aucune de ces
//         preconditions n est atteignable aujourd hui : la cloture n accepte
//         aucun motif, la proposition de retenue n en porte aucun non plus, et
//         le Lohn-Monat ne rend nulle part l histoire d une Freigabe. Les
//         trois appartiennent donc a la liste des fonctions injouables sans
//         detruire le monde
//         (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json) ;
//       · CE QUI RESTE JOUE SUR LE MOIS : la REOUVERTURE. Rouvrir ne detruit
//         rien — la porte pose d abord un point de restauration
//         (`monatOeffnenSicherung`) et GARDE la photo de cloture. Les deux
//         fonctions du mois rouvrent donc le mois de l HORLOGE des qu elles le
//         trouvent clos avec sa porte de reouverture rendue, signature de
//         cloture forcee ou non : un mois de l horloge clos verrouille les
//         ecritures de TOUT le lauf. Elles savent le faire toutes les deux
//         pour que le verrou tombe meme si le conducteur coupe le lot entre
//         elles. chefin-monat-oeffnen y joue sa fonction entiere (PASS sur le
//         📋 relu) ; pour chefin-monat-schliessen ce n est qu une reparation
//         en passant, et il rend BLOCKED. Tout autre mois clos appartient a la
//         campagne : BLOCKED, precondition nommee, rien touche. Le mois
//         rouvert garde une ligne de reouverture et un point de restauration
//         qu il n avait pas, et sa Dokumentation reste archivee ;
//       · la Rueckmeldung stellvertretend attend sa validation par l
//         Einsatzleitung — et ce lot NOMME dans `lu` la Schicht exacte qu il a
//         mise dans la file, parce que c est un AUTRE lot qui la visera.
//
//  ④ CE QUE CE LOT NE FAIT PAS. Il ne pose aucun « nicht durchgeführt » sur
//     une Schicht du monde (§7.10 : un geste qui retire un fait que le sol
//     porte detruit de l argent que l oracle attend) ; il ne touche a AUCUNE
//     retenue du Kraftstoff — ni « Ablehnen », qui n a pas de porte de
//     retour, ni « 💶 Abzug bestätigen », dont la reprise n est pas un retour
//     non plus (23.09) ; il ne ferme AUCUN mois ; il ne touche PAS au
//     « 🗑 » du Journal ni au bouton « Material-Dashboard zurücksetzen » du
//     panneau Administrator : les deux effacent sans retour. La fiche du
//     document offre « ↩ Storno SUR UNE LIGNE, OU 🗑 pour l effacer » — le
//     Storno, lui, se releve, et c est celui-la qui se joue.
//
//  ⑤ ON N ADRESSE RIEN PAR SON RANG. Le Storno du Journal AJOUTE un mouvement
//     de retour horodate maintenant (chercher `ausgabeStornieren` dans
//     material/repository.js) et le Journal se trie du plus recent au plus
//     ancien (MaterialVerfolgung.jsx, le `sort` de la liste) : tous les index
//     glissent de +1 des le premier clic. Les lignes, les cartes et les
//     retenues se retrouvent donc par une SIGNATURE stable de leur contenu,
//     jamais par `[i]`. LA SEULE TABLE A RANG FIXE EST LA MATRICE DES DROITS
//     (`Object.keys(SCHREIB_BEREICHE).map(...)`), et meme la le rang ne suffit
//     pas : `chefin-schreibrechte` relit le LIBELLE du domaine et celui de la
//     case DANS LE MEME `evaluate` que le clic, parce qu une garantie tiree
//     d un fichier de src/ n est pas une mesure d ecran.
// ============================================================
import { warten, schreibungenAbwarten, maName } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { sektionsTitel, knoepfe, schirmText, aufFaktWarten, frageLesen } from "../rz-frei-f1-gemeinsam.mjs";
// 24.09.2026 — LA SEQUENCE FINALE (voir le bloc « SEQUENCE FINALE » en fin de
// fichier) : la phase et le carnet sont ceux de verwaltung-1/-2, la garde
// d hote celle des lots master. Aucune copie : une garde ecrite deux fois
// derive.
import { SCHLUSS_PHASE, schlussNotizSchreiben, schlussNotizLesen } from "./_verwaltung-gemeinsam.mjs";
import { stagingWache, seitenMinute, zeileMinute } from "./_master-gemeinsam.mjs";

// ============================================================
//  LES OUTILS DE CE LOT — rien ici n est propre a un ecran.
// ============================================================

/** Les toasts affiches (App.jsx l.1892 : `data-testid="toast"`, `data-typ`). */
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
  .map((t) => ({ text: String(t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") || "" })));

/** Attend un toast QUE L ON N AVAIT PAS ENCORE VU. Le toast est la phrase par
 *  laquelle l ecran redit le fait ; il ne remplace jamais la relecture de la
 *  ligne, et il ne prouve pas davantage un DEPART : plusieurs portes de cette
 *  maison avalent leur echec dans un toast neutre (`toast(tt("Export
 *  fehlgeschlagen"))` sans second argument porte `data-typ="ok"`). */
async function neuerToast(page, vorher, sekunden = 30) {
  const deja = new Set((vorher || []).map((t) => t.text));
  const r = await aufFaktWarten(page, async (p) => {
    const jetzt = await toasts(p);
    const neu = jetzt.filter((t) => !deja.has(t.text));
    return neu.length ? neu : null;
  }, sekunden, 400);
  return r.ok ? r.wert : [];
}

// ============================================================
//  17.09.2026 — LA GUETTE DES TOASTS, ARMEE AVANT LE CLIC.
//
//  CE QUI ETAIT MESURE (second tour) : « PDF → muet · Excel → muet · CSV →
//  muet », alors que le Verlauf du MEME geste passait de « 0+ » a « 1+ » pour
//  `export_pdf`, `export_excel` ET `export_csv` — les trois fichiers etaient
//  donc bien partis. Le silence etait celui de l INSTRUMENT : un toast `ok`
//  vit 2600 ms (App.jsx l.2292, `TOAST_MS`), et la boucle d export interposait
//  entre le clic et la lecture un `aufFaktWarten(frageDa, 4)` qui, lorsque
//  AUCUNE boite ne s ouvre, tourne ses quatre secondes pleines. Le mot de la
//  porte naissait et mourait dans cette attente-la.
//
//  On n interroge donc plus l ecran APRES coup : on pose une guette DANS la
//  page avant le geste (MutationObserver + WeakSet, patron de
//  `be/unterkunft-2.mjs` l.206 et `be/mitarbeiter-4.mjs`), et chaque toast est
//  ramasse PAR ELEMENT des qu il parait, quelle que soit la duree de son
//  sejour. `toastWache` rend une MARQUE (la longueur courante) : ce qui suit
//  cette marque est la reponse du geste, et rien d autre.
// ============================================================
async function toastWache(page) {
  try {
    return await page.evaluate(() => {
      if (window.__gf3ToastWache) return (window.__gf3Toasts || []).length;
      window.__gf3Toasts = [];
      window.__gf3ToastGesehen = new WeakSet();
      const sammeln = () => {
        for (const t of document.querySelectorAll('[data-testid="toast"]')) {
          if (window.__gf3ToastGesehen.has(t)) continue;
          const txt = String(t.innerText || "").replace(/\s+/g, " ").trim();
          if (!txt) continue;
          window.__gf3ToastGesehen.add(t);
          window.__gf3Toasts.push({ typ: t.getAttribute("data-typ") || "", text: txt.slice(0, 240), zeit: Date.now() });
        }
      };
      window.__gf3ToastWache = new MutationObserver(sammeln);
      window.__gf3ToastWache.observe(document.body, { childList: true, subtree: true, characterData: true });
      sammeln();
      return window.__gf3Toasts.length;
    });
  } catch { return null; }
}

/** Ce que la guette a ramasse depuis `marke`. `null` = aucune guette armee
 *  dans cette page (rechargement, navigation) : un silence lu ainsi est un
 *  defaut d instrument, et le `grund` doit le dire. */
async function toastsSeit(page, marke) {
  try {
    const r = await page.evaluate((m) => (window.__gf3Toasts ? window.__gf3Toasts.slice(m) : null), marke || 0);
    return r;
  } catch { return null; }
}

/** Un refus de porte : le composant passe `e.message` avec le type « err »
 *  (« warn » pour un champ vide). Le TYPE est le seul fait qu aucune langue ne
 *  traduit. */
const istRefus = (t) => !!t && (t.typ === "err" || t.typ === "warn");

/**
 * LA REPONSE DE LA PORTE (lecon B du 17.09).
 *
 * Sous le balayage, huit profils ecrivent en meme temps et le magasin
 * serialise par clef : une porte met UNE A TROIS MINUTES a rendre la main, et
 * son toast ne parait qu a ce moment-la. On attend donc le premier toast ne
 * apres `marke` ; s il ne vient pas, on regarde si la page ECRIT encore
 * (`window.__josanInFlight`, pose par le lanceur) et on lui laisse le temps de
 * retomber, puis `nachlauf` secondes de plus pour le mot qui suit la derniere
 * ecriture.
 *
 * Rend { antwort, toasts, refus, stumm, nach_s, schreibungen, wache_fehlt }.
 */
async function antwortAbwarten(page, marke, { sekunden = 120, nachlauf = 20 } = {}) {
  const t0 = Date.now();
  let wacheFehlt = false;
  const bisToast = async (s) => {
    const fin = Date.now() + s * 1000;
    for (;;) {
      const l = await toastsSeit(page, marke);
      if (l === null) { wacheFehlt = true; return []; }
      if (l.length) return l;
      if (Date.now() > fin) return l;
      await warten(400);
    }
  };
  let toasts = await bisToast(sekunden);
  let schreibungen = null;
  if (!toasts.length && !wacheFehlt) {
    schreibungen = await schreibungenAbwarten(page, 180);
    toasts = await bisToast(nachlauf);
  }
  const antwort = toasts[0] || null;
  return { antwort, toasts, refus: istRefus(antwort) ? antwort.text : null, stumm: !antwort,
    nach_s: Math.round((Date.now() - t0) / 1000), schreibungen, wache_fehlt: wacheFehlt };
}

/** Le mot d une reponse, pour un `grund` : l accuse cite, ou le silence NOMME
 *  (un silence d instrument ne s impute jamais a l app). */
const antwortWort = (a) => !a ? "la porte n a pas ete ecoutee"
  : a.antwort ? `la porte a dit « ${a.antwort.text} » (${a.antwort.typ}, apres ${a.nach_s} s)`
    : `la porte n a rien dit en ${a.nach_s} s`
      + (a.wache_fehlt ? " · la guette des toasts n etait pas armee dans la page (defaut d INSTRUMENT, pas de l app)" : "")
      + (a.schreibungen ? ` · ecritures en vol a la fin de l attente : ${a.schreibungen.ok ? "aucune" : `${a.schreibungen.inFlight} apres ${a.schreibungen.sekunden} s`}` : "");

/**
 * ATTENDRE QU UN BOUTON S ALLUME (lecon B, seconde face).
 *
 * `lesen(page)` rend `{ da, aus, label, titel }`. Une porte de cette maison
 * eteint ses boutons pendant qu elle ecrit (`busy`) : les lire UNE fois,
 * 400 ms apres avoir tape un motif, c est les lire pendant l ecriture
 * precedente. On attend qu ils s allument, et un refus rend l ETAT LU, pas un
 * « introuvable » qui ne dit rien.
 */
async function knopfAbwarten(page, lesen, sekunden = 120) {
  const r = await aufFaktWarten(page, async (p) => {
    const e = await lesen(p);
    return e && e.da && !e.aus ? e : null;
  }, sekunden, 700);
  if (r.ok) return { ok: true, ...r.wert, gewartet_s: r.sekunden };
  const jetzt = await lesen(page).catch(() => null);
  return { ok: false, gewartet_s: r.sekunden, lu: jetzt,
    grund: !jetzt || !jetzt.da
      ? `le bouton attendu n est pas rendu apres ${r.sekunden} s`
      : `le bouton « ${jetzt.label} » est reste ETEINT ${r.sekunden} s : ${jetzt.titel || "sans infobulle"}` };
}

/** La boite `frage()` de la maison est-elle ouverte ? */
const frageDa = (page) => page.evaluate(() => !!document.querySelector(".frage-box"));

/**
 * Les CHAMPS de la boite `frage()`, distingues par ce qui les NOMME.
 *
 * `Bestaetigen.jsx` l.98-125 peut rendre DEUX champs portant `.frage-voll` :
 * celui du motif (`eingabe`, dont le `placeholder` est souvent vide) puis
 * celui du mot de securite (`wort`, dont le `placeholder` EST le mot exige et
 * dont l etiquette porte ce mot dans un `<b>`). Les separer par leur RANG
 * (« le premier », « le dernier ») marchait tant qu une seule des deux formes
 * paraissait : le jour ou une porte exigera les deux, le motif irait dans le
 * champ du mot.
 *
 * 23.09.2026 — LE DISCRIMINATEUR EST DESORMAIS L ATTRIBUT, PAS L ETIQUETTE.
 * Le `<b>` de l etiquette separait bien les deux champs tant que la mention
 * ajoutee au libelle du motif restait du texte nu ; c est vrai aujourd hui
 * (`bestaetigenLabel.js#labelZusatz` ne rend que « * » ou « (optional) »),
 * mais cela tient a un fichier qui n est pas le notre et que rien ne nous
 * oblige a suivre. Le champ du MOT, lui, se reconnait a ce que
 * `Bestaetigen.jsx` l.120-124 ecrit SUR LE CHAMP et nulle part ailleurs :
 * `autocapitalize="characters"` (avec `autocomplete="off"` et
 * `spellcheck="false"`). On tranche donc la-dessus, le `<b>` ne servant plus
 * qu a dire quel mot l etiquette annonce. Et l ordre du DOM est verifie :
 * le bloc du motif vient TOUJOURS avant celui du mot.
 */
const frageFelder = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const box = document.querySelector(".frage-box");
  if (!box) return null;
  const blocks = [...box.querySelectorAll(".frage-blk")];
  let wort = null, eingabe = null;
  blocks.forEach((blk, i) => {
    const feld = blk.querySelector(".frage-voll");
    if (!feld) return;
    const lbl = blk.querySelector(".frage-lbl");
    const b = lbl ? lbl.querySelector("b") : null;
    // Le MOT : un <input> qui porte autocapitalize="characters". Le MOTIF :
    // tout le reste (un <textarea>, ou un <input> sans cet attribut).
    const istWort = feld.tagName === "INPUT"
      && String(feld.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    const rec = { i, mehrzeilig: feld.tagName === "TEXTAREA",
      platzhalter: String(feld.placeholder || ""), etikett: n(lbl ? lbl.innerText : ""),
      wortAusEtikett: b ? n(b.innerText) : null,
      // Ce que le champ porte DEJA : un motif pre-rempli (`eingabe.vorgabe`,
      // n°124 — le Treffpunkt courant, le montant du) ne se remplace pas.
      wert: n(String(feld.value || "")),
      leer: !String(feld.value || "").trim() };
    if (istWort) { if (!wort) wort = rec; } else if (!eingabe) eingabe = rec;
  });
  return { wort, eingabe, bloecke: blocks.length,
    reihenfolge_gut: !(wort && eingabe) || eingabe.i < wort.i };
});

/** Ecrit `text` dans le `.frage-voll` du bloc d index `i`. */
const frageFeldSetzen = (page, i, text) => page.evaluate(({ i, text }) => {
  const box = document.querySelector(".frage-box");
  const blk = box ? [...box.querySelectorAll(".frage-blk")][i] : null;
  const el = blk ? blk.querySelector(".frage-voll") : null;
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus();
  setter.call(el, String(text));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, { i, text });

/** Le JOUR tel que l APPLICATION le voit. L horloge de la campagne est posee
 *  DANS la page (07.10.2026) ; celle de la machine dit autre chose, et un
 *  motif date de la machine mentirait au Verlauf. */
const tagImBild = (page) => page.evaluate(() => {
  try {
    const d = new Date();
    const p = (x) => String(x).padStart(2, "0");
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
  } catch { return null; }
}).catch(() => null);

/**
 * Repond OUI a la boite `frage()` ouverte (ou qui s ouvre).
 *
 * ------------------------------------------------------------
 *  23.09.2026 — LE MOTIF DEVIENT OBLIGATOIRE, ET C EST UN GAIN.
 *
 *  Plusieurs portes destructrices exigent desormais un `eingabe.pflicht` :
 *  `Bestaetigen.jsx` l.46-47 ferme alors le bouton de validation tant que
 *  `freitext.trim()` est vide. Une recette ecrite contre l ancien ecran
 *  resterait plantee sur une boite qu elle ne sait pas remplir, et rendrait
 *  un rouge qui accuse ce changement a tort.
 *
 *  Ce remplisseur repond donc a CE QUE LA BOITE DEMANDE, et non a ce que
 *  l appelant avait prevu :
 *    · si la boite porte un champ de MOTIF et qu il est VIDE, on y ecrit la
 *      SIGNATURE du lot (marque + ancre + jour joue) — meme quand l appelant
 *      n a rien passe. Ce champ obligatoire devient alors une TRACE : le
 *      geste destructeur se reconnait ensuite dans le Verlauf et sur les
 *      cartes, ce qui sert l idempotence que ce lot vient de recevoir (au
 *      tour suivant, la recette retrouve SON geste au lieu d en poser un
 *      second) ;
 *    · si le champ est DEJA REMPLI et que l appelant n a rien demande, on n y
 *      touche pas : `eingabe.vorgabe` (n°124) pre-remplit le Treffpunkt
 *      courant ou le montant du, et l ecraser par une signature detruirait la
 *      donnee que la boite proposait de corriger ;
 *    · si la boite porte un champ de MOT, on le remplit avec le mot QU ELLE
 *      ANNONCE (son `placeholder`, sinon le `<b>` de son etiquette). Jamais
 *      un mot ecrit en dur ici.
 *
 *  ET ON N ABANDONNE QU APRES AVOIR TOUT REMPLI. Un bouton reste ferme est
 *  alors un FAIT, pas un aveu d ignorance : le refus nomme le champ encore
 *  vide et l infobulle du bouton (`title`, l.146-149 : le mot exige, ou
 *  « Bitte das Pflichtfeld ausfüllen »). On ne force jamais un clic sur un
 *  bouton `disabled`, et on n appelle jamais la porte du magasin par-dessus
 *  l ecran.
 * ------------------------------------------------------------
 *
 * `eingabe` : le texte du motif voulu par l appelant. Il est MARQUE (ancre +
 * jour) avant d etre pose. Quand l appelant en passe un et que la boite
 * n offre aucun champ de motif, c est un fait contraire a son attente : refus.
 * `wortAusPlatzhalter` : ASSERTION — « cette boite DOIT demander un mot ».
 * Le mot est de toute facon rempli des qu un champ de mot parait.
 *
 * Rend { ok, frage, felder, gefuellt, geschlossen, grund } — `frage` porte ce
 * que la boite DISAIT, `gefuellt` ce qu on y a ecrit, pour qu un refus comme
 * un PASS nomme l ecran qu il a lu.
 */
async function frageJa(page, { eingabe = null, anker = null, wortAusPlatzhalter = false, wortVerboten = false, sekunden = 15 } = {}) {
  const da = await aufFaktWarten(page, frageDa, sekunden, 300);
  if (!da.ok) return { ok: false, grund: "aucune boite frage() ne s est ouverte en " + sekunden + " s" };
  const box = await frageLesen(page);
  const felder = await frageFelder(page);
  if (!felder) return { ok: false, frage: box, grund: "la boite s est refermee avant d avoir pu etre lue" };
  // 24.09.2026 — `wortVerboten` : ASSERTION INVERSE de `wortAusPlatzhalter`.
  // Ce remplisseur tape de lui-meme le mot qu une boite annonce ; la question
  // de REOUVERTURE n en demande aucun (MonatsAbschluss.jsx#oeffnen : pas de
  // `wort:`), celle de CLOTURE exige « SCHLIESSEN ». Une boite a mot parue
  // derriere un geste de reouverture n est donc pas la notre : on l ANNULE,
  // sans rien taper.
  if (wortVerboten && felder.wort) {
    const zu = await frageNein(page);
    return { ok: false, frage: box, felder,
      grund: `la boite demande un mot de securite (« ${felder.wort.platzhalter || felder.wort.wortAusEtikett || "?"} ») alors que la question attendue n en porte aucun : ce n est pas elle — ${zu ? "annulee" : "ET ELLE N A PAS PU ETRE ANNULEE"}, rien n a ete tape` };
  }

  const tag = await tagImBild(page);
  const queue = [anker, tag].filter(Boolean).join(" · ");
  // La signature ne se DOUBLE pas : les motifs de ce lot passent deja par
  // `MOTIF()`, qui commence par la marque. On n ajoute que ce qui manque.
  const markieren = (txt) => {
    const t = String(txt == null ? "" : txt).trim();
    if (!t) return queue ? `${MARKE} · ${queue}` : MARKE;
    if (!t.includes(MARKE)) return queue ? `${MARKE} · ${queue} — ${t}` : `${MARKE} — ${t}`;
    return queue && !t.includes(queue) ? `${t} · ${queue}` : t;
  };

  const gefuellt = { motif: null, motif_vorbelegt: null, wort: null };

  // ① LE MOTIF.
  if (eingabe != null && eingabe !== "" && !felder.eingabe) {
    return { ok: false, frage: box, felder,
      grund: `la boite n offre aucun champ de MOTIF (aucun .frage-blk dont le .frage-voll soit un <textarea> ou un <input> sans autocapitalize="characters") : ${felder.wort ? "elle ne demande qu un mot de securite" : "elle ne demande aucune saisie"}` };
  }
  if (felder.eingabe) {
    const gewollt = eingabe != null && eingabe !== "";
    if (gewollt || felder.eingabe.leer) {
      const text = markieren(gewollt ? eingabe : "");
      if (!(await frageFeldSetzen(page, felder.eingabe.i, text))) {
        return { ok: false, frage: box, felder, grund: "le champ de motif a disparu entre la lecture et la frappe" };
      }
      gefuellt.motif = text;
      await warten(350);
    } else {
      // Pre-rempli par la boite et rien de demande : on le LAISSE, et on le
      // DIT — c est une donnee de l app, pas un champ a nous.
      gefuellt.motif_vorbelegt = felder.eingabe.wert;
    }
  }

  // ② LE MOT DE SECURITE.
  if (wortAusPlatzhalter && !felder.wort) {
    return { ok: false, frage: box, felder, gefuellt,
      grund: `la boite ne porte aucun champ de mot de securite (aucun .frage-blk dont le .frage-voll soit un <input autocapitalize="characters">)` };
  }
  if (felder.wort) {
    const mot = felder.wort.platzhalter || felder.wort.wortAusEtikett || "";
    if (!mot) {
      return { ok: false, frage: box, felder, gefuellt,
        grund: "le champ du mot de securite ne dit pas quel mot il attend (ni placeholder, ni <b> d etiquette)" };
    }
    if (!(await frageFeldSetzen(page, felder.wort.i, mot))) {
      return { ok: false, frage: box, felder, gefuellt, grund: "le champ du mot de securite a disparu entre la lecture et la frappe" };
    }
    gefuellt.wort = mot;
    await warten(350);
  }

  const clic = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const box2 = document.querySelector(".frage-box");
    if (!box2) return { ok: false, grund: "la boite s est refermee avant d avoir pu etre validee" };
    const b = box2.querySelector(".m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "la boite n a pas de bouton de validation (.m-actions .btn-prim)" };
    const lbl = n(b.innerText);
    if (b.disabled || b.getAttribute("aria-disabled") === "true") {
      // Ce que les champs portent AU MOMENT DU REFUS : c est ce qui nomme la
      // cause, et non l infobulle seule.
      const stand = [...box2.querySelectorAll(".frage-blk")].map((blk, i) => {
        const f = blk.querySelector(".frage-voll");
        if (!f) return null;
        const art = f.tagName === "TEXTAREA" ? "motif (textarea)"
          : (String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters" ? "mot de securite" : "motif (input)");
        return { i, art, leer: !String(f.value || "").trim(),
          etikett: n((blk.querySelector(".frage-lbl") || {}).innerText || ""),
          wert: n(String(f.value || "")).slice(0, 80) };
      }).filter(Boolean);
      const vides = stand.filter((x) => x.leer);
      return { ok: false, stand,
        grund: `le bouton « ${lbl} » reste FERME apres que tout ce que la boite demande a ete rempli — son infobulle dit : « ${b.title || "(aucune)"} »`
          + (vides.length
            ? ` ; champ(s) encore VIDE(S) : ${vides.map((x) => `${x.art} « ${x.etikett} »`).join(" · ")}`
            : ` ; pourtant les ${stand.length} champ(s) de la boite portent un texte (${stand.map((x) => `${x.art} = « ${x.wert} »`).join(" · ")})`) };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: lbl };
  });
  if (!clic.ok) return { ok: false, frage: box, felder, gefuellt, stand: clic.stand, grund: clic.grund };
  // On mesure l EFFET du oui : la boite se referme. Une boite restee ouverte
  // veut dire que rien n est parti.
  const zu = await aufFaktWarten(page, async (p) => !(await frageDa(p)), 20, 300);
  return { ok: true, frage: box, felder, gefuellt, bestaetigt: clic.label, geschlossen: !!zu.ok };
}

/**
 * FERMER une boite `frage()` restee ouverte, par son bouton « Abbrechen »
 * (`.m-actions button` qui n est PAS le `btn-prim` — Bestaetigen.jsx rend
 * l annulation en premier, en `btn-ghost`). Un « oui » donne a une boite qu on
 * n a pas ouverte pose un fait qu on ne vise pas : c est la 10e forme du faux
 * vert, en pire. Rend vrai quand une boite a ete fermee.
 */
const frageNein = (page) => page.evaluate(() => {
  const box = document.querySelector(".frage-box");
  if (!box) return false;
  const b = [...box.querySelectorAll(".m-actions button")].find((x) => !x.classList.contains("btn-prim") && !x.disabled);
  if (!b) return false;
  b.click();
  return true;
});

/** Atteindre un ecran par le menu lateral. Le verdict de `naviZu` compare des
 *  LIBELLES ; sous une autre langue ce verdict se trompe alors que le clic a
 *  reussi. On relit donc l entree active par son `data-view`, qu aucune langue
 *  ne traduit (App.jsx l.3072). */
async function zuAnsicht(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  const aktiv = await page.evaluate(() => {
    const b = document.querySelector(".side-grp-items button.on");
    return b ? { vue: b.getAttribute("data-view"), text: String(b.innerText || "").replace(/\s+/g, " ").trim() } : null;
  });
  if (r.ok || (aktiv && aktiv.vue === vue)) { await warten(1500); return { ok: true, aktiv, wie: r.ok ? "libelle" : "data-view" }; }
  return { ok: false, aktiv, grund: r.grund || `ecran « ${eintrag} » (${vue}) non atteint` };
}

/** La clef du mois de l HORLOGE. Elle ne sert PLUS a choisir le mois joue
 *  (② ci-dessus) : uniquement a savoir ce qui est l avenir, parce que la porte
 *  de cloture le refuse avec la MEME horloge (`zukunftFehler`, abschluss). */
const monatJetzt = (page) => page.evaluate(() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
});

/** L etat de la barre des mois (`.mp`) — celle qui SAIT BOUGER : l app en rend
 *  plusieurs, et l une d elles n a pas de bouton (lecon de lohn-monat-suchen). */
const monatsLage = (page) => page.evaluate(() => {
  const barres = [...document.querySelectorAll(".mp")];
  const mp = barres.find((b) => b.querySelector("button")) || barres[0] || null;
  const lab = mp ? mp.querySelector(".mp-l") : null;
  const bs = mp ? [...mp.querySelectorAll("button")] : [];
  return {
    da: !!mp,
    schluessel: lab ? String(lab.getAttribute("title") || "") : null,
    text: lab ? String(lab.innerText || "").trim() : null,
    zurueck: !!bs[0] && !bs[0].disabled,
    vor: !!bs[1] && !bs[1].disabled,
  };
});

/** Un pas de la barre des mois. Rend faux quand la fleche est eteinte : la
 *  barre borne elle-meme les mois qui existent (`monate`, LohnBereich l.837). */
const monatSchritt = (page, vor) => page.evaluate((v) => {
  const barres = [...document.querySelectorAll(".mp")];
  const mp = barres.find((b) => b.querySelector("button"));
  if (!mp) return false;
  const bs = [...mp.querySelectorAll("button")];
  const b = v ? bs[1] : bs[0];
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return true;
}, !!vor);

/** Amene la barre des mois sur la clef demandee : en arriere d abord (le cas
 *  courant), en avant ensuite (K-1417 : le mois courant est toujours dans la
 *  barre, l atterrissage peut tomber au milieu). Rend les mois visites — un
 *  echec doit dire OU il a cherche. */
async function monatWaehlen(page, cle, { max = 24, pas = 700 } = {}) {
  let e = await monatsLage(page);
  const besucht = [e.schluessel];
  if (!e.da) return { ok: false, grund: "aucune barre des mois (.mp) sur cet ecran", besucht };
  for (const vor of [false, true]) {
    for (let i = 0; i < max && e.schluessel !== cle; i++) {
      const avant = e.schluessel;
      if (!(await monatSchritt(page, vor))) break;
      await warten(pas);
      e = await monatsLage(page);
      besucht.push(e.schluessel);
      if (e.schluessel === avant) break;   // la barre n a pas bouge : cecite d instrument
    }
    if (e.schluessel === cle) break;
  }
  return { ok: e.schluessel === cle, schluessel: e.schluessel, text: e.text, besucht };
}

/** Les onglets du module Lohn (`.lohn-bar .seg2 button`). On vise l INDEX —
 *  l ordre est fixe dans LohnBereich.jsx (monat, verlauf, nachweis, buero,
 *  abzuege, klaerung, konditionen) — et on rend le libelle lu, quel qu il
 *  soit. Le libelle ne sert qu au rapport. */
async function lohnReiter(page, index) {
  const r = await page.evaluate((i) => {
    const bs = [...document.querySelectorAll(".lohn-bar .seg2 button")];
    if (!bs.length) return { ok: false, grund: "aucune barre d onglets .lohn-bar .seg2" };
    const b = bs[i];
    if (!b) return { ok: false, grund: `l onglet d index ${i} n existe pas`, reiter: bs.map((x) => String(x.innerText || "").trim()) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: String(b.innerText || "").trim(), reiter: bs.map((x) => String(x.innerText || "").trim()) };
  }, index);
  if (r.ok) await warten(1600);
  return r;
}

/**
 * La section du Monatsabschluss, reperee par son PICTOGRAMME d etat :
 * `.sec-n` vaut 🔒 quand le mois est clos, 📋 quand il est ouvert
 * (MonatsAbschluss.jsx l.243). Aucune langue ne traduit cela.
 *
 * 17.09.2026 — LA PORTE DE REOUVERTURE EST EN DEUX TEMPS, ET LE PREMIER TEMPS
 * EFFACE LE SECOND. `MonatsAbschluss.jsx` l.419-421 ne rend le `linkbtn`
 * « Monat wieder öffnen » QUE tant que `oeffnenOffen` est faux ; des qu on l a
 * clique (l.422-434) il DISPARAIT et cede la place a la rangee du motif. Or
 * cet etat est de la memoire de composant : il survit a un changement de mois
 * (la barre change la PROP `monat`, elle ne remonte pas le panneau) et a une
 * navigation qui ne quitte pas l ecran. Le second tour l a paye deux fois :
 * `chefin-monat-schliessen` a laisse le panneau au second temps, et
 * `chefin-monat-oeffnen`, qui ne cherchait que le `linkbtn`, a lu « clos mais
 * sans Monat wieder öffnen » sur 2026-10 ET sur 2026-09 — deux mois qui
 * l offraient pourtant. La lage dit donc les DEUX temps, et ce qui les nomme :
 * `oeffnenKnopf` (premier temps) et `oeffnenFormular` (second temps, deja
 * ouvert), plus l etat exact du bouton « Öffnen ».
 */
const abschlussLage = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && ["🔒", "📋"].includes(n(ic.innerText));
  });
  if (!sec) return null;
  const ic = n(sec.querySelector(".sec-h > .sec-n").innerText);
  const zuKnopf = [...sec.querySelectorAll("button")].find((b) => n(b.innerText).startsWith("🔒") && !b.disabled);
  const link = [...sec.querySelectorAll("button.linkbtn")].filter((b) => !b.disabled);
  const feld = sec.querySelector(".kf-beleg-row textarea");
  // 24.09.2026 — LE BOUTON « Öffnen » SE CHERCHE DANS LA RANGEE DU MOTIF, ET
  // NULLE PART AILLEURS. Sur un mois OUVERT, `.kf-beleg-row` porte le bouton de
  // CLOTURE (« 🔒 Monat schließen » / « 🔒 Trotzdem schließen »,
  // MonatsAbschluss.jsx, le bloc `darfSchliessen && !nurZustand`) : « le
  // premier bouton de .kf-beleg-row qui n est pas un linkbtn » designait alors
  // la cloture. Il suffisait que le mois repasse 📋 entre la frappe du motif et
  // le clic (temps reel, autre fenetre) pour que la reouverture clique « 🔒 ».
  const reihe = feld ? feld.closest(".kf-beleg-row") : null;
  const abKnopf = reihe ? [...reihe.querySelectorAll("button")]
    .find((b) => !b.classList.contains("linkbtn") && !n(b.innerText).startsWith("🔒")) : null;
  return {
    titel: n((sec.querySelector(".sec-t") || {}).innerText || ""),
    geschlossen: ic === "🔒",
    chip: n((sec.querySelector(".sec-h .wchip") || {}).innerText || ""),
    text: n(sec.innerText).slice(0, 900),
    schliessbar: !!zuKnopf,
    schliessKnopf: zuKnopf ? n(zuKnopf.innerText) : null,
    // Premier temps : le lien qui OUVRE le formulaire de reouverture.
    oeffnenKnopf: link.length ? n(link[0].innerText) : null,
    // Second temps : le formulaire EST deja ouvert (le lien a disparu).
    oeffnenFormular: !!feld,
    oeffnenFeldText: feld ? String(feld.value || "") : null,
    oeffnenAb: abKnopf ? { label: n(abKnopf.innerText), aus: !!abKnopf.disabled, titel: abKnopf.title || "" } : null,
    // La porte de retour EXISTE des que l un des deux temps est la : c est le
    // MEME `darfSchliessen` qui garde la cloture (l.310) et la reouverture
    // (l.419). Un mois clos sans aucun des deux = ce profil n a pas le domaine.
    rueckwegDa: !!(link.length || feld),
    formular: !!feld,
    // `ab.erzwungen` : « ⚠ Beim Schließen waren noch N Punkte offen » — c est
    // la signature d une cloture FORCEE, celle que « 🔒 Trotzdem schließen »
    // laisse. Lue sur le pictogramme, pas sur la phrase.
    erzwungen: [...sec.querySelectorAll(".hint")].some((h) => n(h.innerText).startsWith("⚠") && !/→/.test(n(h.innerText))),
    // Le filet pose avant une reouverture (« ↶ Stand vom … »).
    sicherung: /↶/.test(n(sec.innerText)),
  };
});

/** Clic dans la section du Monatsabschluss, sur le bouton designe par son role
 *  (jamais par son mot) : `zu` = le bouton qui commence par 🔒, `oeffnen` = le
 *  premier `.linkbtn` (sur un mois CLOS la liste des Prüfpunkte, seule autre
 *  source de `.linkbtn`, n est pas rendue — MonatsAbschluss.jsx l.270),
 *  `oeffnenAb` = le bouton du formulaire de reouverture. */
const abschlussKlick = (page, rolle) => page.evaluate((rolle) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && ["🔒", "📋"].includes(n(ic.innerText));
  });
  if (!sec) return { ok: false, grund: "la section Monatsabschluss est absente de cet ecran" };
  // 24.09.2026 — LES DEUX ROLES DE REOUVERTURE NE CLIQUENT QUE SUR UN MOIS
  // RELU CLOS DANS LE MEME `evaluate` QUE LE CLIC. Sur un mois ouvert, le
  // premier `.linkbtn` est un Prüfpunkt (« N offen → », qui QUITTE l ecran) et
  // le premier bouton de `.kf-beleg-row` est la CLOTURE.
  if ((rolle === "oeffnen" || rolle === "oeffnenAb") && n(sec.querySelector(".sec-h > .sec-n").innerText) !== "🔒") {
    return { ok: false, grund: `le mois affiche n est plus clos (pictogramme « ${n(sec.querySelector(".sec-h > .sec-n").innerText)} ») : aucun clic de reouverture` };
  }
  let b = null;
  if (rolle === "zu") b = [...sec.querySelectorAll("button")].find((x) => n(x.innerText).startsWith("🔒") && !x.disabled);
  if (rolle === "oeffnen") b = [...sec.querySelectorAll("button.linkbtn")].find((x) => !x.disabled);
  if (rolle === "oeffnenAb") {
    const feld = sec.querySelector(".kf-beleg-row textarea");
    const reihe = feld ? feld.closest(".kf-beleg-row") : null;
    b = reihe ? [...reihe.querySelectorAll("button")]
      .find((x) => !x.disabled && !x.classList.contains("linkbtn") && !n(x.innerText).startsWith("🔒")) : null;
  }
  if (!b) return { ok: false, grund: `aucun bouton actif « ${rolle} » dans la section Monatsabschluss`, gesehen: [...sec.querySelectorAll("button")].map((x) => n(x.innerText)).slice(0, 12) };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, label: n(b.innerText) };
}, rolle);

/** Le motif de la reouverture se tape dans le champ de la section (et non dans
 *  la boite) : le `label` et le `textarea` de la rangee `.kf-beleg-row`, que
 *  MonatsAbschluss.jsx rend une fois `oeffnenOffen` vrai. */
const abschlussGrundSetzen = (page, grund) => page.evaluate((g) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && ["🔒", "📋"].includes(n(ic.innerText));
  });
  const el = sec && sec.querySelector(".kf-beleg-row textarea");
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus();
  setter.call(el, String(g));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, grund);

/** Le mot de passage des motifs de ce lot : il nomme le lauf, pour que le
 *  Verlauf du staging se relise sans deviner qui a ecrit quoi. */
const MOTIF = (quoi) => `VT2609 · bloc BE (gf) — ${quoi}`;
/** La MARQUE seule, celle qu on cherche a l ecran pour reconnaitre un depot de
 *  ce lot pose au tour precedent (lecon E du 17.09). */
const MARKE = "VT2609 · bloc BE (gf)";

// ============================================================
//  LA REOUVERTURE D UN MOIS, EN DEUX TEMPS, ET SANS PRESSER LA PORTE.
//
//  CE QUI ETAIT MESURE (second tour, `chefin-monat-schliessen`) : le mois
//  2026-10 a ete ferme, relu 🔒 en 2 secondes… et le bouton « Öffnen » du
//  formulaire de reouverture a ete lu ETEINT, puis le geste a rendu FAIL en
//  laissant le mois CLOS. Le `lu` porte la preuve de la cause :
//  `toasts: []` — la porte de cloture n avait PAS ENCORE REPONDU. Le 🔒 lu en
//  2 s venait d un rafraichissement de `useQuery(["abschluss", monat])`, pas
//  du retour de `abschlussRepository.schliessen` ; pendant ce temps
//  `MonatsAbschluss` tenait encore `busy = true` (l.186 → l.199), et le bouton
//  « Öffnen » est `disabled={busy || !grund.trim()}` (l.432). La recette
//  mesurait l EFFET avant la REPONSE, et demandait le geste suivant a un
//  panneau qui ecrivait encore. C est mot pour mot la lecon B.
//
//  Les trois temps sont donc separes et chacun ATTEND ce qu il doit attendre :
//  ① le formulaire parait (jusqu a 40 s : la section peut se remonter) ;
//  ② le motif est pose, et on attend que le bouton S ALLUME (jusqu a 180 s :
//     c est la duree d une ecriture sous le balayage) ;
//  ③ la boite est confirmee, et le 📋 se relit APRES la reponse de la porte.
// ============================================================

/** ① Le formulaire de reouverture est-il la ? Sinon, on clique le lien, et on
 *  l attend. Rend { ok, wie, lage, grund }. */
async function abschlussFormularOeffnen(page, sekunden = 40) {
  let lage = await abschlussLage(page);
  if (!lage) return { ok: false, grund: "la section Monatsabschluss n est pas rendue sur cet ecran" };
  if (lage.oeffnenFormular) return { ok: true, wie: "deja ouvert (second temps laisse par un geste precedent)", lage };
  if (!lage.oeffnenKnopf) {
    return { ok: false, lage,
      grund: "le panneau clos n offre NI le lien « Monat wieder öffnen » NI le formulaire deja ouvert : "
        + "le domaine « abschluss » ne porte pas ce profil (src/lib/roles.js, la ligne qui commence par `abschluss: { label:` — master, chefin, lohn au standard)" };
  }
  const c = await abschlussKlick(page, "oeffnen");
  if (!c.ok) return { ok: false, lage, grund: c.grund };
  const da = await aufFaktWarten(page, async (p) => {
    const l = await abschlussLage(p);
    return l && l.oeffnenFormular ? l : null;
  }, sekunden, 700);
  if (!da.ok) {
    return { ok: false, lage: await abschlussLage(page), knopf: c.label,
      grund: `« ${c.label} » a ete clique, mais le formulaire de motif (.kf-beleg-row textarea) n a pas paru en ${da.sekunden} s` };
  }
  return { ok: true, wie: `lien « ${c.label} » clique`, lage: da.wert };
}

/**
 * ②③ Le motif, l attente de l allumage, la boite, puis le 📋 relu.
 *
 * 23.09.2026 — `ungewiss` : LE TROISIEME ETAT, ET IL N EXISTAIT PAS.
 *
 * Cette fonction rendait `{ ok: false }` pour DEUX choses qui n ont rien a
 * voir : « la porte n a rien pris » (clic mort, boite non confirmee, refus
 * cite) et « la boite a ete confirmee mais le pictogramme ne s est pas relu ».
 * Le premier cas laisse le monde INTACT ; le second ne dit RIEN du monde — la
 * porte a peut-etre ecrit. Les appelants lisaient les deux comme le premier et
 * inscrivaient `wiederhergestellt: true` sur un monde dont ils ne savaient
 * rien : c est le mensonge de la lecon H, sous une forme nouvelle. Le drapeau
 * `ungewiss` le dit, et l appelant doit RELIRE le panneau avant de conclure.
 */
async function abschlussOeffnenAusfuehren(page, grund, { sekunden = 180, anker = null } = {}) {
  if (!(await abschlussGrundSetzen(page, grund))) {
    return { ok: false, ungewiss: false, grund: "le champ de motif de la reouverture a disparu entre l ouverture du formulaire et la frappe" };
  }
  // ON ATTEND QUE LE BOUTON S ALLUME. `disabled={busy || !grund.trim()}` : un
  // bouton eteint dit soit « j ecris encore », soit « je n ai pas vu ton
  // motif ». Les deux se distinguent par le TEXTE que le champ porte.
  const bereit = await knopfAbwarten(page, async (p) => {
    const l = await abschlussLage(p);
    return l && l.oeffnenAb ? { da: true, aus: l.oeffnenAb.aus, label: l.oeffnenAb.label,
      titel: `${l.oeffnenAb.titel || "sans infobulle"} · motif lu dans le champ : « ${String(l.oeffnenFeldText || "").slice(0, 60)} »` } : { da: false };
  }, sekunden);
  if (!bereit.ok) return { ok: false, ungewiss: false, grund: bereit.grund, gewartet_s: bereit.gewartet_s, lu: bereit.lu };

  const marke = await toastWache(page);
  const c = await abschlussKlick(page, "oeffnenAb");
  if (!c.ok) return { ok: false, ungewiss: false, grund: c.grund };
  const f = await frageJa(page, { anker, wortVerboten: true });
  if (!f.ok) return { ok: false, ungewiss: false, frage: f.frage, gefuellt: f.gefuellt, grund: `la question « Monat wieder öffnen » n a pas pu etre confirmee : ${f.grund}` };

  const antwort = await antwortAbwarten(page, marke);
  // Un refus CITE mot pour mot est un fait : la porte a rendu la main sans
  // ecrire. C est le seul silence-qui-n en-est-pas-un que l on peut trancher.
  if (antwort.refus) return { ok: false, ungewiss: false, antwort, grund: `la porte a refuse la reouverture : « ${antwort.refus} »` };
  const offen = await aufFaktWarten(page, async (p) => {
    const l = await abschlussLage(p);
    return l && !l.geschlossen ? l : null;
  }, 120, 1500);
  // La boite est partie et rien ne l a refusee : si le 📋 ne se relit pas,
  // l etat du mois est INCONNU, pas « inchange ».
  return { ok: !!offen.ok, ungewiss: !offen.ok, lage: offen.wert, antwort, knopf: c.label, gewartet_s: offen.sekunden,
    grund: offen.ok ? null : `le panneau porte toujours 🔒 apres ${offen.sekunden} s · ${antwortWort(antwort)}` };
}

/*
 *  23.09.2026 — `abschlussSchliessenAusfuehren` A ETE RETIREE DE CE FICHIER.
 *
 *  Elle cliquait le bouton 🔒, confirmait la boite (le mot « SCHLIESSEN » lu
 *  dans le champ) et attendait le cadenas. Aucune ancre de ce lot n a plus le
 *  droit de fermer un mois : fermer fait archiver « endgueltig » le livre du
 *  mois de chaque Abteilung (`dokumentationRepository.monatArchivieren`) et
 *  sonner deux cloches, que la reouverture ne defait pas ; et refermer un
 *  mois deja clos remplacerait sa photo par les chiffres du jour, effacerait
 *  sa `notiz` et perdrait son drapeau `erzwungen`. Voir le motif de
 *  `chefin-monat-schliessen`, points (a) (b) (c).
 *
 *  Le role « zu » de `abschlussKlick` n a donc plus aucun appelant : on le
 *  laisse la parce qu il sert de DOCUMENTATION du bouton, jamais de geste.
 *  On ne garde pas l outil de cloture lui-meme : un outil dormant dans une
 *  recette que le conducteur rejoue finit par etre rebranche.
 */

// ============================================================
//  LE LOHN-MONAT : LIRE UNE LIGNE, SES DEUX PORTES DE FREIGABE, ET CHOISIR
//  LE MOIS A L ECRAN.
// ============================================================

/** Les lignes du Lohn-Monat (`tr.lm-row`) avec, pour chacune, ce que la
 *  CELLULE D ACTION porte vraiment : le jeton vert de la Freigabe
 *  (`.wchip.green`), le cadenas documentaire (`.wchip.red`), le bouton qui
 *  libere (`button.btn-prim.sm`) et celui qui reprend (`button.btn-ghost.sm`).
 *  Le statut se lit sur le JETON, jamais sur le bouton qui PROPOSE l acte. */
const lohnZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll("tr.lm-row")].map((tr, i) => {
    const tds = [...tr.querySelectorAll("td")];
    const akt = tr.querySelector("td.lohn-zeile-akt");
    const frei = akt ? akt.querySelector("span.wchip.green") : null;
    const sperre = akt ? akt.querySelector("span.wchip.red") : null;
    return {
      i,
      name: n((tds[0] || {}).innerText || "").split("\n")[0],
      brutto: n((tds[5] || {}).innerText || ""),
      abzuege: n((tds[6] || {}).innerText || ""),
      auszahlung: n((tds[7] || {}).innerText || ""),
      freigegeben: !!frei,
      freiChip: frei ? n(frei.innerText) : null,
      dokumentSperre: sperre ? (sperre.getAttribute("title") || n(sperre.innerText)) : null,
      kannFreigeben: !!(akt && akt.querySelector("button.btn-prim.sm")),
      kannZurueck: !!(akt && akt.querySelector("button.btn-ghost.sm")),
    };
  });
});

/*
 *  23.09.2026 — `lohnZeileKlick` A ETE RETIREE DE CE FICHIER.
 *
 *  Elle cliquait, sur la ligne de l homme NOMME (jamais sur un rang), l un des
 *  deux boutons de `td.lohn-zeile-akt` : `button.btn-prim.sm` pour liberer la
 *  paie, `button.btn-ghost.sm` pour reprendre la Freigabe. Ses deux seuls
 *  appelants, `chefin-lohn-freigeben` et `chefin-lohn-freigabe-zurueck`, ne
 *  jouent plus leur geste : aucune ligne du Lohn-Monat ne distingue a l ecran
 *  une paie JAMAIS liberee d une paie dont la campagne a deja REPRIS la
 *  Freigabe, et liberer l une ou l autre ECRASE `freigegebenVon` /
 *  `freigabeTs`, puis `freigabeZurueckVon` / `freigabeZurueckTs` /
 *  `freigabeZurueckGrund` (voir les motifs des deux ancres, points (a) (b) (c)).
 *
 *  On ne garde pas l outil : comme pour `abschlussSchliessenAusfuehren` plus
 *  haut, un outil d ecriture dormant dans une recette que le conducteur
 *  rejoue finit par etre rebranche. Les deux selecteurs restent DITS ici, ce
 *  qui suffit a documenter la porte sans offrir le geste.
 */

/** La barre du Lohn-Monat : les quatre boutons d export, dans l ordre du JSX
 *  (LohnBereich.jsx l.866-869 : PDF, Excel, CSV, DATEV — le `.mp` du selecteur
 *  de mois vit dans la meme barre mais ses fleches ne portent pas `.btn`), et
 *  la phrase du refus quand le domaine `lohn_export` manque (`span.hint`). */
const exportLeiste = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".sec-act.kf-lt-akt");
  if (!b) return null;
  return {
    knoepfe: [...b.querySelectorAll("button.btn")].map((x) => ({ label: n(x.innerText), zu: !!x.disabled, titel: x.title || "" })),
    hinweis: n((b.querySelector("span.hint") || {}).innerText || ""),
  };
});

/** L ordre des quatre exports, et la clef que chacun laisse au Verlauf
 *  (`exportSpur`, LohnBereich.jsx l.219 → `logEreignis({aktion: "export_…"})`). */
const EXPORT_ART = ["pdf", "excel", "csv", "datev"];

// ============================================================
//  17.09.2026 — LE FICHIER SE PROUVE PAR LE FICHIER, PAS PAR UN MOT.
//
//  Les quatre portes finissent toutes par un telechargement de navigateur :
//  `ladeCsv` (LohnBereich.jsx l.148-154) et `ladeBlob` (lib/export/excel.js
//  l.53-58) fabriquent un `Blob`, passent par `URL.createObjectURL` et posent
//  une ancre `download` qu elles cliquent ; `doc.save()` de jsPDF fait de meme
//  sous le capot. On CROCHETE donc `URL.createObjectURL` pour retenir l OBJET
//  sous son URL, et `HTMLAnchorElement.prototype.click` pour lire le nom, le
//  type et la taille SANS rien ecrire sur la machine du banc.
//
//  ON NE RELIT PAS L URL PAR `fetch`. La politique de la maison
//  (public/_headers l.50) n autorise en `connect-src` que 'self', Supabase,
//  Nominatim, Photon et OSRM : `fetch("blob:…")` est refuse par le navigateur
//  avant tout reseau — c est le n°441 de la Vorschau, et la lecon de
//  « mitarbeiter-wecker » (be/mitarbeiter-2.mjs l.600-620). On garde l objet.
//
//  CE CROCHET EST UNE TROISIEME LECTURE, pas la seule : un fichier peut naitre
//  et la maison n en rien savoir (le Verlauf est l autre lecture). Les trois
//  se disent dans `lu`, et le verdict les croise.
// ============================================================
const dateiWacheArmen = (page) => page.evaluate(() => {
  window.__gf3Dateien = [];
  window.__gf3Blobs = {};
  if (!URL.__gf3OrigCreate) {
    URL.__gf3OrigCreate = URL.createObjectURL;
    URL.createObjectURL = function (obj) {
      const href = URL.__gf3OrigCreate.call(URL, obj);
      try { if (obj instanceof Blob) window.__gf3Blobs[href] = obj; } catch { /* un MediaSource n est pas un Blob */ }
      return href;
    };
  }
  const proto = HTMLAnchorElement.prototype;
  if (!proto.__gf3OrigClick) {
    proto.__gf3OrigClick = proto.click;
    proto.click = function () {
      const href = String(this.href || "");
      if (this.download && href.startsWith("blob:")) {
        const blob = (window.__gf3Blobs || {})[href] || null;
        window.__gf3Dateien.push({
          nom: String(this.download || ""), typ: blob ? String(blob.type || "") : null,
          taille: blob ? blob.size : null, zeit: Date.now(),
          leseFehler: blob ? null : "l URL blob: de l ancre n est passee par aucun URL.createObjectURL vu par la sonde",
        });
        return undefined;   // rien n est ecrit sur la machine du banc
      }
      return proto.__gf3OrigClick.call(this);
    };
  }
  return window.__gf3Dateien.length;
});

/** Les fichiers proposes depuis `marke`. Les deux crochets sont RETIRES quel
 *  que soit le chemin de sortie : une porte laissee armee retiendrait les
 *  Blobs de tout le reste du lauf. */
const dateienSeit = (page, marke) => page.evaluate((m) => (window.__gf3Dateien ? window.__gf3Dateien.slice(m) : null), marke || 0);
const dateiWacheLoesen = (page) => page.evaluate(() => {
  const proto = HTMLAnchorElement.prototype;
  if (proto.__gf3OrigClick) { proto.click = proto.__gf3OrigClick; delete proto.__gf3OrigClick; }
  if (URL.__gf3OrigCreate) { URL.createObjectURL = URL.__gf3OrigCreate; delete URL.__gf3OrigCreate; }
  try { delete window.__gf3Blobs; } catch { window.__gf3Blobs = null; }
}).catch(() => {});

/** L extension et le type MIME que chaque porte promet (LohnBereich.jsx
 *  l.148 « text/csv », lib/export/excel.js l.54 le type OOXML, jsPDF
 *  « application/pdf »). Le NOM est un fait d ecran : il se juge. */
const EXPORT_DATEI = {
  pdf: { endung: /\.pdf$/i, typ: /pdf/i },
  excel: { endung: /\.xlsx$/i, typ: /spreadsheetml|octet-stream/i },
  csv: { endung: /\.csv$/i, typ: /csv|text\/plain/i },
  datev: { endung: /\.csv$/i, typ: /csv|text\/plain/i },
};
/** Les deux seuls dont le TOAST prouve encore le depart : `csv` et `datev`
 *  n ont aucun `try/catch` — leur phrase ne parait qu apres `ladeCsv` et
 *  `exportSpur`. Le PDF et l Excel, eux, attrapent leur echec et le disent
 *  dans un toast NEUTRE (`toast(tt("Export fehlgeschlagen"))` dans le `catch`
 *  de `const pdf = async () =>` et dans celui de `const excel = async () =>`,
 *  sans second argument, donc `data-typ="ok"`) : leur toast ne prouve rien. */
const TOAST_BEWEIST = new Set(["csv", "datev"]);

/** Amene l ecran « Lohn (automatisch) » sur son onglet Lohn-Monat, et sur le
 *  mois demande quand une clef est donnee (`cle === null` : on reste ou la
 *  barre a atterri). Rend { ok, ... } — un echec nomme ce qu il a vu. */
async function lohnMonatOeffnen(page, o, cle) {
  const nav = await zuAnsicht(page, o, "VERWALTUNG", "Lohn (automatisch)", "lohnauto");
  if (!nav.ok) return { ok: false, grund: nav.grund, aktiv: nav.aktiv };
  const reiter = await lohnReiter(page, 0);          // 0 = Lohn-Monat
  if (!reiter.ok) return { ok: false, grund: reiter.grund, reiter: reiter.reiter };
  const tab = await aufFaktWarten(page, (p) => p.evaluate(() => !!document.querySelector(".mp .mp-l")), 30, 700);
  if (!tab.ok) return { ok: false, grund: "l onglet Lohn-Monat ne rend pas sa barre des mois (.mp) en 30 s" };
  if (cle == null) { await warten(1200); return { ok: true, reiter: reiter.label, mois: await monatsLage(page) }; }
  const mois = await monatWaehlen(page, cle);
  if (!mois.ok) {
    return { ok: false, grund: `le mois ${cle} n apparait pas dans la barre des mois — visites : ${(mois.besucht || []).filter(Boolean).join(" → ") || "aucun"} (ouvert : ${mois.schluessel || "?"})`, mois };
  }
  await warten(1200);
  return { ok: true, reiter: reiter.label, mois };
}

/**
 * Tout ce qu un mois de paie dit de lui-meme, sur son ecran.
 *
 * 17.09.2026 — LE PANNEAU ARRIVE APRES LE MOIS. Changer de mois change la
 * PROP `monat`, donc la clef de `useQuery(["abschluss", monat])`
 * (MonatsAbschluss.jsx l.121-127) : sur un mois jamais visite il n y a pas de
 * cache, `q.isLoading` est vrai et le composant rend `null` (l.238). Lu dans
 * la seconde qui suit le pas de la barre, un mois parfaitement normal se lit
 * « aucun panneau MonatsAbschluss » — et `lohnMonatSuchen` marque le mois
 * comme VU, donc ne le regarde plus jamais. On lui laisse donc un second
 * regard, et `abschluss_spaet` dit qu il a fallu le prendre.
 */
async function monatsStand(page) {
  const lage = await monatsLage(page);
  let abschluss = await abschlussLage(page);
  let spaet = false;
  if (!abschluss) { await warten(1800); abschluss = await abschlussLage(page); spaet = !!abschluss; }
  return {
    monat: lage.schluessel, label: lage.text,
    zeilen: await lohnZeilen(page),
    abschluss, abschluss_spaet: spaet,
    leiste: await exportLeiste(page),
  };
}

/**
 * CHOISIR LE MOIS A L ECRAN (② de l en-tete).
 *
 * Parcourt la barre des mois depuis l endroit ou elle atterrit : d abord en
 * arriere (`rueck` pas), puis en avant en retraversant le point de depart
 * (`rueck + vor` pas), et retient le PREMIER mois pour lequel `pruefen(stand)`
 * rend `{ ok: true }`. Partir du point d atterrissage et descendre donne le
 * mois le plus RECENT qui convienne.
 *
 * `pruefen` recoit le stand complet du mois et rend `{ ok }` ou
 * `{ ok: false, grund }` — ce `grund` est garde pour chaque mois visite, pour
 * qu un BLOCKED dise ce qu il a vu mois par mois.
 */
async function lohnMonatSuchen(page, o, pruefen, { rueck = 13, vor = 3, pas = 900 } = {}) {
  const auf = await lohnMonatOeffnen(page, o, null);
  if (!auf.ok) return { ok: false, grund: auf.grund, aktiv: auf.aktiv, reiter: auf.reiter };

  const besucht = [];
  const gesehen = new Set();
  const hier = async () => {
    const stand = await monatsStand(page);
    if (!stand.monat) return { fertig: false };
    if (gesehen.has(stand.monat)) return { fertig: false };
    gesehen.add(stand.monat);
    const u = pruefen(stand) || {};
    besucht.push({ monat: stand.monat, warum: u.ok ? "retenu" : (u.grund || "ne convient pas") });
    return u.ok ? { fertig: true, stand } : { fertig: false };
  };

  let r = await hier();
  if (r.fertig) return { ok: true, stand: r.stand, besucht };

  for (const [richtung, schritte] of [[false, rueck], [true, rueck + vor]]) {
    let voriger = (await monatsLage(page)).schluessel;
    for (let i = 0; i < schritte; i++) {
      if (!(await monatSchritt(page, richtung))) break;
      await warten(pas);
      const jetzt = (await monatsLage(page)).schluessel;
      if (jetzt === voriger) break;            // la barre n a pas bouge
      voriger = jetzt;
      r = await hier();
      if (r.fertig) return { ok: true, stand: r.stand, besucht };
    }
  }
  return { ok: false, besucht };
}

/** La phrase qui nomme les mois visites, pour le `grund` d un BLOCKED. */
const besuchtText = (besucht) => (besucht || []).length
  ? (besucht || []).map((b) => `${b.monat} : ${b.warum}`).join(" · ")
  : "aucun mois lisible dans la barre";

// ============================================================
//  17.09.2026 — AVANT DE POSER UN FAIT QU IL FAUDRA DEFAIRE, ON VERIFIE QUE
//  LA PORTE DE RETOUR N EST PAS FERMEE PAR LE MOIS.
//
//  CE QUI ETAIT MESURE (second tour, `chefin-material-admin`) : le Storno a
//  ete pose sur l Ausgabe « VT2609 ATWS-Set · 07.10.2026 10:08 », relu, et n a
//  JAMAIS pu etre leve — le materiel est reste compte au Lager alors qu il est
//  sur la Baustelle. La cause est une ASYMETRIE de l application, et elle est
//  nommable : dans `material/repository.js`, `stornoAufheben` est garde par
//  `monatSperrePruefen(alt.storniertTs || alt.ts, "Storno aufheben")`, tandis
//  que `ausgabeStornieren` n a AUCUN garde de mois. Un Storno pose
//  pendant un mois clos est donc un Storno SANS RETOUR. Et le mois etait clos
//  par le geste precedent DU MEME LOT (`chefin-monat-schliessen`).
//
//  Cette sonde va donc LIRE l etat du mois de l horloge sur l ecran qui le
//  porte, et le geste refuse de poser quoi que ce soit quand il est clos.
//  Elle ne touche a rien : elle navigue, elle lit, elle revient.
// ============================================================
async function monatZustandLesen(page, o, cle) {
  const auf = await lohnMonatOeffnen(page, o, cle);
  if (!auf.ok) return { ok: false, monat: cle, grund: auf.grund };
  const l = await aufFaktWarten(page, abschlussLage, 40, 900);
  if (!l.ok) {
    return { ok: false, monat: cle,
      grund: `le panneau MONATSABSCHLUSS de ${cle} n est pas rendu en ${l.sekunden} s (mois en lecture seule, ou chargement)` };
  }
  return { ok: true, monat: cle, geschlossen: !!l.wert.geschlossen, chip: l.wert.chip,
    rueckwegDa: !!l.wert.rueckwegDa, erzwungen: !!l.wert.erzwungen };
}

// ============================================================
//  LE VERLAUF COMME SECONDE LECTURE — pour ce qui QUITTE la maison.
//
//  `verlaufSuchen` (lib/konsequenzen.js l.191-196) cherche le texte dans
//  `e.aktion`, c est-a-dire dans la CLEF BRUTE (`export_pdf`), pas dans le
//  libelle que `aktionLabel` traduit a l ecran. Une recherche « export_pdf »
//  compte donc des lignes sans dependre de la langue du compte.
// ============================================================
async function verlaufZaehlen(page, o, schluessel) {
  const nav = await zuAnsicht(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)", "verlauf");
  if (!nav.ok) return { ok: false, grund: nav.grund, aktiv: nav.aktiv };
  const da = await aufFaktWarten(page, (p) => p.evaluate(() => !!document.querySelector("input.vlf-such")), 30, 500);
  if (!da.ok) return { ok: false, grund: "l ecran Verlauf ne rend pas son champ de recherche (input.vlf-such) en 30 s" };
  const zahl = {};
  for (const s of schluessel) {
    const pose = await page.evaluate((v) => {
      const i = document.querySelector("input.vlf-such");
      if (!i) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      i.scrollIntoView({ block: "center", behavior: "instant" }); i.focus();
      setter.call(i, String(v));
      i.dispatchEvent(new Event("input", { bubbles: true }));
      i.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, s);
    if (!pose) return { ok: false, grund: "le champ de recherche du Verlauf a disparu en cours de lecture" };
    await warten(1000);
    zahl[s] = await page.evaluate(() => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".vlf-zahl b");
      const txt = b ? n(b.innerText) : "";
      // ------------------------------------------------------------
      //  17.09.2026 — « 0+ » N EST PAS UNE ABSENCE DE COMPTE.
      //
      //  `eintraegeAnzeige(gefiltert.length, voll && !mitArchiv)`
      //  (VerlaufView.jsx l.495) rend le nombre d entrees RETENUES PAR LE
      //  FILTRE, suivi d un « + » quand la FENETRE VIVE est pleine. Le chiffre
      //  devant le « + » est donc exact pour le filtre ; le « + » ne dit que
      //  « il peut y avoir plus loin, hors fenetre ». Le second tour lisait
      //  `/^\d+$/` et rejetait « 0+ » comme « compte non exact » : le geste
      //  d export est passe de « 0+ » a « 1+ » pour PDF, Excel et CSV — la
      //  preuve etait la, et elle a ete jetee. On garde le PLANCHER et le
      //  drapeau, et une HAUSSE du plancher prouve une ligne neuve (la ligne
      //  neuve est la plus recente : elle est toujours dans la fenetre vive).
      // ------------------------------------------------------------
      const m = /^(\d+)(\+?)$/.exec(txt);
      return { boden: m ? Number(m[1]) : null, voll: !!(m && m[2]), genau: m && !m[2] ? Number(m[1]) : null,
        gezeigt: txt, zeilen: document.querySelectorAll(".vlf-liste .vlf-e").length };
    });
  }
  return { ok: true, zahl };
}

/**
 * Le delta d une clef entre deux comptes du Verlauf.
 *
 * On compare les PLANCHERS. Un plancher qui MONTE prouve au moins une ligne
 * neuve : elle est la plus recente, donc toujours dans la fenetre vive, donc
 * toujours comptee. Un plancher qui ne bouge pas ne prouve rien dans un sens
 * ni dans l autre quand la fenetre est pleine — on le dit, on ne l invente
 * pas. Rend { delta, sicher } : `sicher` est vrai quand la lecture tranche.
 */
function spurDelta(vorher, nachher, key) {
  const a = vorher && vorher[key], b = nachher && nachher[key];
  if (!a || !b || a.boden == null || b.boden == null) return { delta: null, sicher: false };
  const d = b.boden - a.boden;
  if (d > 0) return { delta: d, sicher: true };                       // une ligne de plus : certain
  if (!a.voll && !b.voll) return { delta: d, sicher: true };          // deux comptes entiers : certain
  return { delta: d, sicher: false };                                 // plancher fige, fenetre pleine
}

// ============================================================
//  LA TABLE DES GESTES — dans l ordre des pages du document, qui est aussi
//  l ordre utile : ce qui CREE precede ce qui DEFAIT.
// ============================================================
export const GESTE = {

  // ==========================================================
  //  S47 · Durchführung › corriger le constat d une Schicht
  //
  //  La fiche : « Écran Durchführung → ligne de la Schicht → constat
  //  positif/négatif. » CORRIGER, c est revenir sur un constat deja tranche —
  //  et la porte qui le fait est « ↩ Feststellung zurücknehmen », motif
  //  obligatoire. Ce lot la joue SUR SON PROPRE CONSTAT : il prend une Schicht
  //  ENCORE VIERGE (jeton « .kf-chip slate »), POSE le constat
  //  « ✓ Durchgeführt », relit le jeton vert, puis le RETIRE et relit le
  //  retour au gris. Le retrait SUPPRIME la fiche : l objet revient a l etat
  //  exact ou il etait. L ordre inverse — retirer le constat d un homme de la
  //  campagne puis le reposer — a ete abandonne le 23.09 : voir le bloc
  //  « L ORDRE EST INVERSE » dans le corps de l ancre.
  //
  //  LE FILTRE D ABORD, SINON LE TEMOIN N EXISTE PAS. `DurchfuehrungBoard.jsx`
  //  ouvre l ecran sur `useState("offen")` (l.69) et ne rend alors que les
  //  Schichten `offen` : la cible y serait, mais AUCUNE carte deja constatee,
  //  donc aucun « ↩ » a constater avant de poser. On bascule donc le filtre
  //  sur « Alle » et on VERIFIE que le `.on` a change de bouton avant de lire.
  //  Le filtre choisi est dans `lu`.
  //
  //  LA POSE DU CONSTAT VISE LE BOUTON DU FORMULAIRE. Sur un mois clos, le
  //  premier « ✓ Durchgeführt 🔒 » n ecrit rien : il BASCULE le formulaire de
  //  correction (l.520-525). Le bouton qui enregistre est
  //  `.kf-lt-form .kf-lt-akt button.bst-ok` — chercher « ✓ » dans la carte
  //  entiere retombait sur le bouton des ACTIONS, qui refermait le
  //  formulaire, et la Schicht restait ouverte sans que rien ne le dise.
  //
  //  ON NE POSE JAMAIS « nicht durchgeführt » SUR UNE SCHICHT DU MONDE : ce
  //  constat retire la paie de la journee, et l oracle de la campagne compte
  //  cet argent (REZEPTE §7.10, la lecon de M13 le 03.10).
  // ==========================================================
  "chefin-durchfuehrung": async (page, o) => {
    const nav = await zuAnsicht(page, o, "KOMMUNIKATION", "Durchführung", "durchfuehrung");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    // ① LE FILTRE. La rangee se reconnait a sa FORME : un `.sec-h > .sec-act`
    //    qui porte exactement deux `.btn-ghost.sm` dont un seul est `.on`.
    const filterLage = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const act = [...document.querySelectorAll(".sec .sec-h .sec-act")].find((s) => {
        const bs = [...s.querySelectorAll("button.btn-ghost.sm")];
        return bs.length === 2 && bs.filter((b) => b.classList.contains("on")).length === 1;
      });
      if (!act) return null;
      const bs = [...act.querySelectorAll("button.btn-ghost.sm")];
      return { knoepfe: bs.map((b) => n(b.innerText)), an: bs.findIndex((b) => b.classList.contains("on")) };
    });
    const vorFilter = await filterLage();
    if (!vorFilter) {
      return { statut: "BLOCKED",
        lu: { sektionen: await sektionsTitel(page), knoepfe: await knoepfe(page, 30) },
        grund: "l ecran Durchführung ne rend pas sa rangee de filtre (un .sec-h .sec-act avec deux .btn-ghost.sm dont un .on) : impossible de savoir dans quelle liste on cherche" };
    }
    if (vorFilter.an !== 1) {
      await page.evaluate(() => {
        const act = [...document.querySelectorAll(".sec .sec-h .sec-act")].find((s) => {
          const bs = [...s.querySelectorAll("button.btn-ghost.sm")];
          return bs.length === 2 && bs.filter((b) => b.classList.contains("on")).length === 1;
        });
        const bs = act ? [...act.querySelectorAll("button.btn-ghost.sm")] : [];
        if (bs[1]) { bs[1].scrollIntoView({ block: "center", behavior: "instant" }); bs[1].click(); }
      });
      const um = await aufFaktWarten(page, async (p) => {
        const l = await p.evaluate(() => {
          const act = [...document.querySelectorAll(".sec .sec-h .sec-act")].find((s) => {
            const bs = [...s.querySelectorAll("button.btn-ghost.sm")];
            return bs.length === 2 && bs.filter((b) => b.classList.contains("on")).length === 1;
          });
          const bs = act ? [...act.querySelectorAll("button.btn-ghost.sm")] : [];
          return bs.length === 2 ? bs.findIndex((b) => b.classList.contains("on")) : -1;
        });
        return l === 1 ? l : null;
      }, 15, 400);
      if (!um.ok) {
        return { statut: "BLOCKED", lu: { filter: await filterLage() },
          grund: `le second bouton du filtre (« ${vorFilter.knoepfe[1]} ») a ete clique mais le jeton « .on » n a pas change de bouton en ${um.sekunden} s : la liste lue reste celle des Schichten ouvertes` };
      }
      await warten(1200);
    }
    const filter = await filterLage();
    const filterGewaehlt = filter ? filter.knoepfe[filter.an] : null;

    // ② LES CARTES, avec leur SIGNATURE. Un constat pose ou retire change le
    //    contenu de la carte et peut deplacer les cartes : on ne retient
    //    jamais un rang.
    const posten = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".kf-item")].map((el, i) => {
        const chip = el.querySelector(".kf-item-h .kf-chip");
        const kl = chip ? [...chip.classList].filter((c) => c !== "kf-chip").join(" ") : "";
        const name = n((el.querySelector(".kf-item-t") || {}).innerText || "");
        const wann = n((el.querySelector(".kf-item-g") || {}).innerText || "");
        const knoepfe = [...el.querySelectorAll(".kf-lt-akt button")].filter((b) => !b.disabled)
          .map((b) => n(b.innerText));
        return {
          i, name, wann, sig: name + " ⟂ " + wann,
          kopf: n((el.querySelector(".kf-item-h") || {}).innerText || ""),
          chipKlasse: kl,
          chipText: chip ? n(chip.innerText) : null,
          knoepfe,
          hatZurueck: knoepfe.some((t) => t.startsWith("↩")),
          hatDurch: knoepfe.some((t) => t.startsWith("✓")),
          formular: !!el.querySelector(".kf-lt-form textarea"),
        };
      });
    });

    const vorher = await posten();
    if (!vorher.length) {
      return { statut: "BLOCKED",
        lu: { filter: filterGewaehlt, sektionen: await sektionsTitel(page), schirm: await schirmText(page, 900) },
        grund: `l ecran Durchführung ne rend aucune carte de Schicht (.kf-item) dans la liste « ${filterGewaehlt || "?"} » : aucune Schicht de la semaine affichee n est terminee, il n y a pas de constat a corriger` };
    }

    // ------------------------------------------------------------
    //  23.09.2026 — L ORDRE EST INVERSE : ON POSE, PUIS ON RETIRE.
    //
    //  CE QUE CE GESTE FAISAIT ENCORE CE MATIN : il prenait une Schicht DEJA
    //  constatee « durchgeführt » PAR LA CAMPAGNE, retirait son constat, puis
    //  le REPOSAIT « pour remettre en etat ». Ce n etait pas un retour.
    //   · LE RETRAIT clique « ↩ Feststellung zurücknehmen » →
    //     `DurchfuehrungBoard.jsx#feststellungZuruecknehmen` → `setze(z, "offen")`
    //     → `durchfuehrung/repository.js#setzen`, branche
    //     `if (status === "offen") { delete schichten[schichtKey]; }` : la FICHE
    //     ENTIERE du constat est SUPPRIMEE — `st`, `ts`, `akteur`, `grundId`,
    //     `notiz`, `maId` et les champs de `herkunftFelder` — et
    //     `ziehOkGlockeZurueck(tag, schichtKey)` retire du meme coup la cloche
    //     « Schicht erfasst » que l homme avait recue.
    //   · LE REPOSE clique « ✓ Durchgeführt » → branche
    //     `else if (status === "durchgefuehrt")`, qui ECRIT DU NEUF :
    //     `ts: new Date().toISOString()`, `akteur: akteur || "Einsatzplanung"` —
    //     donc le compte de la sonde, que `setze` passe depuis `drole` —,
    //     `grundId: ""`, `notiz: clean(notiz) || ""` et
    //     `...herkunftFelder(akteur, ts)`.
    //   · ET L ECRAN LE MONTRE : `DurchfuehrungBoard.jsx` rend la ligne
    //     « Erfasst von <qui> · <quand> » sous
    //     `z.status === "durchgefuehrt" && herkunftText(z)`. La ligne
    //     « Erfasst von <un homme de la campagne> · <sa date> » serait devenue
    //     « Erfasst von Geschäftsführung · <aujourd hui> ». La memoire du
    //     constat ne serait pas revenue : elle aurait ete REMPLACEE.
    //
    //  L ISSUE EXISTE, ET C EST LA MEME PORTE DANS L AUTRE SENS. Une Schicht
    //  ENCORE SANS CONSTAT (jeton « .kf-chip slate », `DURCH_META.offen`) n a
    //  AUCUNE fiche dans `state:durchfuehrung`. Ce lot lui en POSE une, la
    //  relit, puis la RETIRE par « ↩ Feststellung zurücknehmen » : la branche
    //  `offen` SUPPRIME la fiche, donc l objet revient a l etat exact ou il
    //  etait — rien. La cloche « Schicht erfasst » posee au passage repart par
    //  `ziehOkGlockeZurueck` sur le meme chemin (`status !== "durchgefuehrt"
    //  && vorherSt === "durchgefuehrt"`). L objet vise est FABRIQUE PAR CE
    //  LOT, comme la regle l exige, et aucun constat de la campagne n est
    //  touche. La fonction de la fiche — « corriger le constat d une
    //  Schicht » — est jouee entiere : les deux portes, dans l ordre qui rend.
    //
    //  ET ON NE POSE TOUJOURS AUCUN « nicht durchgeführt » : ce constat-la
    //  RETIRE la paie de la journee, sa cloche est `kritisch`, il pose une
    //  penalite de note, il fait tomber le conducteur de la Fahrgemeinschaft
    //  du lendemain — et son retrait ne defait pas tout cela (§7.10).
    //
    //  CE QUI RESTE, ET QUE `lu` DIT : les deux lignes de Verlauf de
    //  l aller-retour (`logEreignis`, journal en ajout seul), et le `ts` du
    //  dossier de semaine `S[dwKey(tag, name)]` que `setzen` rafraichit a
    //  chaque ecriture. Ce `ts`-la n est lu par personne : `woche.js
    //  #durchfuehrungStatus` ne lit que `w.schichten[k].st`, et le livre
    //  « Durchführung je Schicht » de la Dokumentation trie sur le `ts` de
    //  CHAQUE constat (`schichtenFlach`), pas sur celui du dossier. On prefere
    //  malgre tout un homme qui porte deja un constat dans la meme liste : son
    //  dossier de semaine existe alors, et l aller-retour ne cree aucune clef.
    // ------------------------------------------------------------
    const ohneBefund = vorher.filter((z) => /(^|\s)slate(\s|$)/.test(z.chipKlasse)
      && z.hatDurch && !z.hatZurueck);
    const eindeutig = ohneBefund.filter((z) => vorher.filter((x) => x.sig === z.sig).length === 1);
    const imDossier = (z) => vorher.some((x) => x.name === z.name && x.sig !== z.sig
      && !/(^|\s)slate(\s|$)/.test(x.chipKlasse));
    const ziel = eindeutig.find(imDossier) || eindeutig[0] || null;
    if (!ziel) {
      const befundet = vorher.filter((z) => !/(^|\s)slate(\s|$)/.test(z.chipKlasse));
      return { statut: "BLOCKED",
        lu: { filter: filterGewaehlt, posten: vorher.slice(0, 12),
          ohne_befund: ohneBefund.length, mit_befund: befundet.length, nichts_angefasst: true },
        grund: ohneBefund.length
          ? `les ${ohneBefund.length} carte(s) ENCORE SANS CONSTAT portent toutes une signature (nom + jour + heure + chantier) partagee par une autre carte : la cible ne se retrouverait pas apres le premier clic`
          : `aucune carte de la liste « ${filterGewaehlt || "?"} » ne porte le jeton « .kf-chip slate » (statut « offen », DURCH_META.offen) avec un « ✓ » actif et sans « ↩ » : il n y a aucune Schicht vierge sur laquelle ce lot puisse poser SON PROPRE constat pour le retirer ensuite. `
            + `Les ${befundet.length} carte(s) deja constatees appartiennent a la campagne et ne sont PAS touchees : retirer leur constat puis le reposer ecrirait un « ts » du jour, un « akteur » qui est la sonde et des « herkunftFelder » neufs (durchfuehrung/repository.js#setzen, la branche « else if » du statut « durchgefuehrt »), et l ecran dirait desormais « Erfasst von Geschäftsführung ». RIEN N A ETE TOUCHE.` };
    }

    // ------------------------------------------------------------
    //  LA PORTE DE RETRAIT SE CONSTATE AVANT DE POSER (regle 2).
    //
    //  Le « ↩ Feststellung zurücknehmen » N EXISTE PAS sur la carte visee tant
    //  qu elle est vierge : `DurchfuehrungBoard.jsx` ne le rend que sous
    //  `z.status !== "offen"`, dans la rangee `.kf-lt-akt` qui suit le garde
    //  `{darf &&`. On le lit donc la ou il existe — sur une AUTRE carte de la
    //  meme liste, deja constatee, dont le « ↩ » est rendu ET actif. A defaut,
    //  la carte visee le prouve elle-meme : son « ✓ » ACTIF vit sous le MEME
    //  garde `{darf &&` avec la condition COMPLEMENTAIRE
    //  (`z.status !== "durchgefuehrt"` contre `z.status !== "offen"`), donc le
    //  voir allume, c est lire `darf === true` et `df.busy === false` — le
    //  « ↩ » paraitra des que le constat sera pose.
    //
    //  ET L ENJEU N EST PLUS LE MEME QU AVANT L INVERSION : un retrait qui
    //  manque laisse une Schicht SANS constat, donc sa journee hors de la paie ;
    //  une POSE qui ne se retire pas laisse un constat POSITIF sur une Schicht
    //  qui n en avait aucun — aucun euro ne disparait, et le pupitre peut le
    //  retirer. L ordre pose-puis-retire est donc aussi le plus sur des deux.
    // ------------------------------------------------------------
    const zeuge = vorher.find((z) => z.sig !== ziel.sig
      && !/(^|\s)slate(\s|$)/.test(z.chipKlasse) && z.hatZurueck);
    const rueckweg = { da: true,
      wie: zeuge
        ? `la carte « ${zeuge.name} » (${zeuge.wann}), deja constatee, porte un « ↩ » ACTIF : la porte de retrait est rendue et allumee pour ce profil, dans la meme liste`
        : `la carte visee porte un « ✓ » ACTIF, que DurchfuehrungBoard.jsx ne rend que sous « {darf && » et « z.status !== "durchgefuehrt" » ; le « ↩ Feststellung zurücknehmen » vit sous le MEME garde « {darf && » avec la condition complementaire « z.status !== "offen" » — il paraitra donc des que le constat sera pose`,
      zeuge: zeuge ? `${zeuge.name} ⟂ ${zeuge.wann}` : null,
      dossier_schon_da: imDossier(ziel) };

    /** Le clic dans la carte retrouvee par sa SIGNATURE. `wo` vaut `akt`
     *  (la rangee des actions) ou `form` (le formulaire de correction). */
    const klickIn = (sig, wo, prefixe) => page.evaluate(({ sig, wo, prefixe }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const els = [...document.querySelectorAll(".kf-item")].filter((el) =>
        n((el.querySelector(".kf-item-t") || {}).innerText || "") + " ⟂ "
        + n((el.querySelector(".kf-item-g") || {}).innerText || "") === sig);
      if (!els.length) return { ok: false, grund: `la carte « ${sig} » a disparu de la liste` };
      if (els.length > 1) return { ok: false, grund: `${els.length} cartes portent la signature « ${sig} »` };
      const el = els[0];
      const wurzel = wo === "form" ? el.querySelector(".kf-lt-form .kf-lt-akt") : el.querySelector(".kf-lt-akt");
      if (!wurzel) return { ok: false, grund: wo === "form" ? "la carte n a pas ouvert son formulaire de correction (.kf-lt-form .kf-lt-akt)" : "la carte n a pas de rangee d actions (.kf-lt-akt)" };
      const bs = [...wurzel.querySelectorAll("button")].filter((x) => !x.disabled);
      const b = prefixe ? bs.find((x) => n(x.innerText).startsWith(prefixe)) : bs.find((x) => x.classList.contains("bst-ok"));
      if (!b) return { ok: false, grund: `la carte « ${sig} » n offre aucun bouton actif ${prefixe ? `commencant par « ${prefixe} »` : "« bst-ok »"} dans ${wo === "form" ? "son formulaire" : "sa rangee d actions"}`, gesehen: bs.map((x) => n(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    }, { sig, wo, prefixe });

    const karte = async (sig) => (await posten()).find((z) => z.sig === sig) || null;
    const chipKlasseVon = (sig) => page.evaluate((sig) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const el = [...document.querySelectorAll(".kf-item")].find((x) =>
        n((x.querySelector(".kf-item-t") || {}).innerText || "") + " ⟂ "
        + n((x.querySelector(".kf-item-g") || {}).innerText || "") === sig);
      const c = el ? el.querySelector(".kf-item-h .kf-chip") : null;
      return c ? [...c.classList].join(" ") : null;
    }, sig);

    // ③ POSER le constat sur la Schicht VIERGE — la PRECONDITION, fabriquee
    //    par la recette elle-meme. Sur un mois clos, le premier clic n ecrit
    //    rien : il OUVRE le formulaire de correction, et c est le bouton DU
    //    FORMULAIRE (`.kf-lt-form .kf-lt-akt button.bst-ok`) qui enregistre —
    //    le « ✓ » de la rangee d actions le refermerait sans rien ecrire.
    const t0 = await toasts(page);
    const versuche = [];
    let gesetzt = { ok: false, sekunden: 0 };
    let korrekturformular = false;
    for (let essai = 1; essai <= 3 && !gesetzt.ok; essai++) {
      const v = { nr: essai };
      const clicDurch = await klickIn(ziel.sig, "akt", "✓");
      v.akt = clicDurch;
      if (clicDurch.ok) {
        await warten(500);
        const k = await karte(ziel.sig);
        v.formular = !!(k && k.formular);
        if (k && k.formular) {
          korrekturformular = true;
          const pose = await page.evaluate(({ sig, g }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const el = [...document.querySelectorAll(".kf-item")].find((x) =>
              n((x.querySelector(".kf-item-t") || {}).innerText || "") + " ⟂ "
              + n((x.querySelector(".kf-item-g") || {}).innerText || "") === sig);
            const t = el && el.querySelector(".kf-lt-form textarea");
            if (!t) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
            t.scrollIntoView({ block: "center", behavior: "instant" }); t.focus();
            setter.call(t, String(g));
            t.dispatchEvent(new Event("input", { bubbles: true }));
            t.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, { sig: ziel.sig, g: MOTIF("Befund nur zur Prüfung der Rücknahme gesetzt — er wird sofort wieder zurückgenommen") });
          v.motif = !!pose;
          if (pose) {
            await warten(400);
            v.speichern = await klickIn(ziel.sig, "form", null);
          }
        }
      }
      versuche.push(v);
      gesetzt = await aufFaktWarten(page, async () => {
        const l = await chipKlasseVon(ziel.sig);
        return l && /(^|\s)green(\s|$)/.test(l) ? l : null;
      }, essai < 3 ? 20 : 45, 1000);
      if (!gesetzt.ok) await warten(1200);
    }
    // ------------------------------------------------------------
    //  23.09.2026 — QUARANTE-CINQ SECONDES NE SONT PAS UNE REPONSE.
    //
    //  Sous le balayage, une ecriture met une a trois minutes a rendre la
    //  main (huit profils, un magasin serialise par clef, la ligne de Verlauf
    //  et la cloche a la suite) : `chefin-material-admin` l a appris avant ce
    //  geste-ci et attend `schreibungenAbwarten(page, 240)`. Trois tentatives
    //  courtes laisseraient le constat RETOMBER DERRIERE la recette, sur une
    //  Schicht qui n en portait aucun et sans que l etape ④ l ait retire. On
    //  attend donc la file d ecritures, puis on RELIT ; si le jeton vert a
    //  paru entre-temps, le geste continue et RETIRE ce qu il a pose.
    // ------------------------------------------------------------
    if (!gesetzt.ok) {
      await schreibungenAbwarten(page, 240);
      gesetzt = await aufFaktWarten(page, async () => {
        const l = await chipKlasseVon(ziel.sig);
        return l && /(^|\s)green(\s|$)/.test(l) ? l : null;
      }, 60, 1500);
    }
    const nachDurch = await karte(ziel.sig);
    const toastsDurch = await neuerToast(page, t0, 5);
    if (!gesetzt.ok) {
      return { statut: "BLOCKED",
        lu: { filter: filterGewaehlt, schicht: { name: ziel.name, wann: ziel.wann },
          rueckweg_vorher_geprueft: rueckweg,
          vorher: { chip: ziel.chipText, klasse: ziel.chipKlasse },
          nach_befund: nachDurch && { chip: nachDurch.chipText, klasse: nachDurch.chipKlasse },
          toasts: toastsDurch, korrekturformular, versuche,
          gewartet_s: gesetzt.sekunden, schreibungen_abgewartet: true },
        grund: `precondition impossible : le constat n a pas pu etre POSE sur la Schicht encore VIERGE de « ${ziel.name} » (${ziel.wann}) apres ${versuche.length} tentative(s), file d ecritures attendue comprise — le jeton porte « ${nachDurch && nachDurch.chipKlasse} ». `
          + `MAIS IL PEUT ENCORE SE POSER DERRIERE CETTE RECETTE : « ✓ Durchgeführt » a ete clique${korrekturformular ? " et le formulaire de correction du mois clos rempli puis enregistre" : ""}. Si le jeton vert retombe apres ce depart, LA SCHICHT DE « ${ziel.name} » (${ziel.wann}) PORTE UN CONSTAT « durchgeführt » QU ELLE N AVAIT PAS, au nom du compte de la sonde, et l homme a recu la cloche « Schicht erfasst ». `
          + `Le pupitre doit verifier cette carte et, si son jeton est vert, retirer le constat a la main (Durchführung › filtre « Alle » › la carte › « ↩ Feststellung zurücknehmen », motif obligatoire) : la branche « offen » de durchfuehrung/repository.js#setzen SUPPRIME la fiche et « ziehOkGlockeZurueck » retire la cloche, la Schicht redevient vierge. `
          + `AUCUN CONSTAT DE LA CAMPAGNE N A ETE TOUCHE.` };
    }

    // ④ RETIRER le constat — LA FONCTION DE LA FICHE, motif obligatoire dans
    //    la boite de la maison. La branche `if (status === "offen")` de
    //    `setzen` SUPPRIME la fiche posee a l etape ③ : la Schicht revient a
    //    l etat exact ou la campagne l avait laissee, c est-a-dire sans fiche.
    const t1 = await toasts(page);
    const clicZurueck = await klickIn(ziel.sig, "akt", "↩");
    if (!clicZurueck.ok) {
      return { statut: "FAIL",
        lu: { filter: filterGewaehlt, schicht: { name: ziel.name, wann: ziel.wann },
          rueckweg_vorher_geprueft: rueckweg, nach_befund: nachDurch, toasts: toastsDurch,
          korrekturformular, versuche, wiederhergestellt: false },
        grund: `${clicZurueck.grund} — LE CONSTAT POSE PAR CETTE RECETTE RESTE SUR LA SCHICHT DE « ${ziel.name} » (${ziel.wann}), qui n en portait AUCUN : le pupitre doit le retirer a la main (Durchführung › filtre « Alle » › la carte › « ↩ Feststellung zurücknehmen », motif obligatoire).` };
    }
    const f1 = await frageJa(page, { anker: "chefin-durchfuehrung",
      eingabe: MOTIF("Feststellung zurückgenommen — sie war nur zur Prüfung dieser Funktion gesetzt worden") });
    if (!f1.ok) {
      return { statut: "FAIL",
        lu: { filter: filterGewaehlt, schicht: { name: ziel.name, wann: ziel.wann },
          rueckweg_vorher_geprueft: rueckweg, nach_befund: nachDurch, frage: f1.frage,
          korrekturformular, versuche, wiederhergestellt: false },
        grund: `la reprise du constat n a pas pu etre confirmee : ${f1.grund} — LE CONSTAT POSE PAR CETTE RECETTE RESTE SUR LA SCHICHT DE « ${ziel.name} » (${ziel.wann}), qui n en portait AUCUN : le pupitre doit le retirer a la main (Durchführung › filtre « Alle » › la carte › « ↩ Feststellung zurücknehmen », motif obligatoire).` };
    }

    // Le retour a « offen » se lit sur la PASTILLE, et sur la sienne :
    // `.kf-chip slate` (DURCH_META.offen). « pas vert » aurait accepte un
    // « nicht durchgeführt » rouge, qui n est pas l etat de depart.
    let offen = await aufFaktWarten(page, async () => {
      const l = await chipKlasseVon(ziel.sig);
      return l && /(^|\s)slate(\s|$)/.test(l) ? l : null;
    }, 45, 1000);
    if (!offen.ok) {
      await schreibungenAbwarten(page, 240);
      offen = await aufFaktWarten(page, async () => {
        const l = await chipKlasseVon(ziel.sig);
        return l && /(^|\s)slate(\s|$)/.test(l) ? l : null;
      }, 60, 1500);
    }
    const nachZurueck = await karte(ziel.sig);

    const lu = {
      filter: filterGewaehlt,
      schicht: { name: ziel.name, wann: ziel.wann },
      rueckweg_vorher_geprueft: rueckweg,
      vorher: { chip: ziel.chipText, klasse: ziel.chipKlasse },
      nach_neuem_befund: nachDurch && { chip: nachDurch.chipText, klasse: nachDurch.chipKlasse },
      nach_ruecknahme: nachZurueck && { chip: nachZurueck.chipText, klasse: nachZurueck.chipKlasse },
      toasts: [...toastsDurch, ...(await neuerToast(page, t1, 5))],
      korrekturformular, versuche, gewartet_s: offen.sekunden,
      wiederhergestellt: !!offen.ok,
      anmerkung: "la Schicht visee etait ENCORE SANS CONSTAT (.kf-chip slate) : le constat pose puis retire est celui de CE LOT, et la branche « offen » de durchfuehrung/repository.js#setzen SUPPRIME la fiche — l objet revient a l etat exact ou il etait. Aucun constat de la campagne n a ete lu ni touche.",
      rest: "restent les deux lignes de Verlauf de l aller-retour (logEreignis, journal en ajout seul) et le « ts » du dossier de semaine S[dwKey(tag, name)], que « setzen » rafraichit a chaque ecriture — aucun ecran ni aucun livre ne le lit (woche.js#durchfuehrungStatus ne lit que w.schichten[k].st, et le livre « Durchführung je Schicht » trie sur le ts de chaque constat). La cloche « Schicht erfasst » posee au passage est retiree par ziehOkGlockeZurueck sur le chemin du retrait.",
    };
    if (!offen.ok) {
      return { statut: "FAIL", lu,
        grund: `LE CONSTAT POSE PAR CETTE RECETTE N A PAS PU ETRE RETIRE : la carte de « ${ziel.name} » (${ziel.wann}) porte « ${nachZurueck && nachZurueck.chipKlasse} » apres ${offen.sekunden} s, file d ecritures attendue comprise, au lieu de retrouver sa pastille « slate » (statut « offen »). `
          + `CETTE SCHICHT NE PORTAIT AUCUN CONSTAT AVANT CE TOUR : elle en porte un maintenant, au nom du compte de la sonde, et l homme a recu la cloche « Schicht erfasst ». Le pupitre doit le retirer a la main (Durchführung › filtre « Alle » › la carte › « ↩ Feststellung zurücknehmen », motif obligatoire). `
          + `LE TOUR SUIVANT NE LA RECONNAITRA PAS : la carte « durchgeführt » ne rend que « Erfasst von <qui> · <quand> » (DurchfuehrungBoard.jsx, sous « z.status === "durchgefuehrt" && herkunftText(z) ») et JAMAIS la notiz, donc la marque « ${MARKE} » du motif n est pas lisible a l ecran ; le filtre de cette ancre ne retient que les cartes « slate », il en visera donc une AUTRE et laissera celle-ci telle quelle.` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S48 · Lohn (automatisch) › Lohn freigeben
  //
  //  La fiche : ligne du Mitarbeiter → « 💶 Lohn freigeben » → frage() →
  //  `lohnRepository.freigeben`. Le fait se relirait sur le JETON de la ligne
  //  (`span.wchip.green`, LohnBereich.jsx), jamais sur le bouton.
  //
  //  ------------------------------------------------------------
  //  23.09.2026 — CE GESTE NE SE JOUE PLUS : IL RENDRAIT UN VERT PAYE PAR LA
  //  MEMOIRE D UNE PAIE REELLE.
  //
  //  Jusqu ici, l ancre choisissait sa cible par `!z.freigegeben &&
  //  z.kannFreigeben`, liberait la paie de cet homme, puis la reprenait
  //  elle-meme. Le filtre paraissait sur : il ne visait qu une ligne SANS
  //  jeton vert. Mais `z.freigegeben` se lit sur `span.wchip.green`, et
  //  `LohnBereich.jsx` ne rend ce jeton que sous
  //  `istFreigegeben(freigaben, mk, maIdVon(A.name))`, c est-a-dire
  //  `f.status === FREIGEGEBEN`. Une ligne dont la campagne a DEJA repris la
  //  Freigabe porte `status: "zurückgenommen"` : elle n affiche aucun jeton
  //  vert, elle offre « 💶 Lohn freigeben », et le filtre la RETENAIT.
  //
  //  (a) CE QUE LE GESTE ECRIRAIT DE NEUF, champ par champ.
  //   · `lohn/repository.js#freigeben` ecrit sur la clef
  //     `freigabeSchluessel(monat, mitarbeiterId)` : `status: FREIGEGEBEN`,
  //     `freigegebenVon: clean(akteur)` — le compte de la sonde — et
  //     `freigabeTs: new Date().toISOString()`. Si la campagne avait deja
  //     libere puis repris la paie de cet homme sur ce mois, le PREMIER
  //     `freigegebenVon` et le PREMIER `freigabeTs` sont ECRASES, et rien ne
  //     les rend : le depot ne reporte de l ancien enregistrement que
  //     `freigabeZurueckVon` / `freigabeZurueckTs` / `freigabeZurueckGrund`
  //     (chercher le commentaire « Une reprise PASSÉE reste au dossier »).
  //   · Le retour, `#freigabeZuruecknehmen`, ecrit `status: ZURUECKGENOMMEN`,
  //     `freigabeZurueckVon`, `freigabeZurueckTs` et `freigabeZurueckGrund` :
  //     la reprise que la campagne avait posee, avec SON motif et SON auteur,
  //     est remplacee par celle de la sonde. L histoire entiere de la Freigabe
  //     de cet homme sur ce mois est alors celle du banc.
  //   · Et meme sur une ligne VIERGE l aller-retour n est pas neutre : il
  //     LAISSE un enregistrement la ou il n y en avait aucun, `status:
  //     "zurückgenommen"` au nom de la sonde. Une Freigabe posee plus tard par
  //     la campagne le garderait — `freigabeZurueckVon: (alt &&
  //     alt.freigabeZurueckVon) || null` — et la ligne raconterait pour
  //     toujours une reprise qui n a jamais eu lieu.
  //   · Deux cloches `wichtig` partent au Mitarbeiter sur le chemin,
  //     `lohn-freigabe:<clef>` puis `lohn-freigabe-zurueck:<clef>`, et le
  //     Verlauf prend `lohn_freigegeben` puis `lohn_freigabe_zurueckgenommen`.
  //
  //  (b) LA PRECONDITION QUI RENDRAIT LE GESTE JOUABLE : une ligne dont on
  //  SACHE qu elle n a jamais porte de Freigabe. ELLE EST INATTEIGNABLE
  //  DEPUIS L ECRAN. Dans tout le Lohn-Monat, la table des Freigaben n a
  //  qu UN seul lecteur — `istFreigegeben(...)`, un booleen — et la cellule
  //  `td.lohn-zeile-akt` ne rend que `frei && <span className="wchip green">`
  //  plus le cadenas documentaire. Ni `freigegebenVon`, ni `freigabeTs`, ni
  //  `freigabeZurueckVon` / `freigabeZurueckTs` / `freigabeZurueckGrund`, ni
  //  le statut « zurückgenommen » ne sont rendus nulle part sur cet ecran :
  //  aucun texte, aucune pastille, aucun titre, aucun compteur d en-tete,
  //  aucun ordre de tri. Une ligne vierge et une ligne reprise y sont
  //  RIGOUREUSEMENT identiques. Le Verlauf ne tranche pas davantage :
  //  `verlaufZaehlen` rend un PLANCHER (« 0+ ») des que la fenetre vive est
  //  pleine, et un compte nul n y prouve donc pas une absence.
  //
  //  (c) QUI POSERAIT CETTE PRECONDITION : personne aujourd hui. Il faudrait
  //  que le Lohn-Monat RENDE l histoire de la Freigabe sur la ligne — par
  //  exemple un jeton « Freigabe zurückgenommen · <qui> · <quand> » a cote du
  //  jeton vert, nourri par le meme `freigaben` que la cellule tient deja —
  //  ou que `freigeben` accepte un motif que l ecran relise, comme
  //  `freigabeZuruecknehmen` en exige deja un. Les deux sont des decisions de
  //  conception : elles appartiennent a le propriétaire
  //  (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json).
  //
  //  CE QUI EST FAIT ICI, ET RIEN DE PLUS : la barre des mois est PARCOURUE
  //  EN LECTURE, chaque mois dit ce qu il porte, et le premier mois qui aurait
  //  ete retenu est nomme avec ses lignes. Aucun clic n est pose.
  //  ------------------------------------------------------------
  // ==========================================================
  "chefin-lohn-freigeben": async (page, o) => {
    let kandidat = null;
    const suche = await lohnMonatSuchen(page, o, (st) => {
      if (!st.zeilen.length) return { ok: false, grund: "aucune ligne (tr.lm-row)" };
      if (!st.abschluss) return { ok: false, grund: "aucun panneau MonatsAbschluss" };
      if (st.abschluss.geschlossen) return { ok: false, grund: "mois clos (🔒) — la porte refuse la Freigabe" };
      const frei = st.zeilen.filter((z) => !z.freigegeben && z.kannFreigeben);
      if (!frei.length) return { ok: false, grund: "aucune ligne n offre « 💶 Lohn freigeben »" };
      if (!kandidat) {
        kandidat = { monat: st.monat, label: st.label,
          zeilen_ohne_jeton: frei.map((z) => ({ name: z.name, brutto: z.brutto, auszahlung: z.auszahlung })),
          zeilen_mit_jeton: st.zeilen.filter((z) => z.freigegeben).map((z) => ({ name: z.name, jeton: z.freiChip })),
          zeilen_gelesen: st.zeilen.length };
      }
      return { ok: false, grund: `${frei.length} ligne(s) offrent « 💶 Lohn freigeben » (${frei.map((z) => z.name).join(", ")}) et AUCUNE N EST TOUCHEE : l ecran ne distingue pas une ligne JAMAIS liberee d une ligne dont la campagne a deja REPRIS la Freigabe (les deux sont sans jeton vert)` };
    });

    return { statut: "BLOCKED",
      lu: { besucht: suche.besucht, kandidat, nichts_angefasst: true, navigation: suche.grund || null,
        gelesen: "la barre des mois a ete parcourue EN LECTURE ; aucun bouton « 💶 Lohn freigeben » n a ete clique" },
      grund: `LA FREIGABE NE SE POSE PAS SANS DETRUIRE — ${suche.grund ? `et l ecran n a meme pas ete atteint : ${suche.grund}` : besuchtText(suche.besucht)}. `
        + `(a) CE QUE LE GESTE ECRIRAIT DE NEUF : \`lohn/repository.js#freigeben\` ecrit sur la clef \`freigabeSchluessel(monat, mitarbeiterId)\` les champs \`status: FREIGEGEBEN\`, \`freigegebenVon: clean(akteur)\` (le compte de la sonde) et \`freigabeTs: new Date().toISOString()\` ; et son retour, \`#freigabeZuruecknehmen\`, ecrit \`status: ZURUECKGENOMMEN\`, \`freigabeZurueckVon\`, \`freigabeZurueckTs\` et \`freigabeZurueckGrund\`. `
        + `Or la cible se choisissait par l ABSENCE du jeton vert, et ce jeton n est rendu que sous \`istFreigegeben(...)\`, c est-a-dire \`f.status === FREIGEGEBEN\` : une ligne dont la campagne a DEJA repris la Freigabe porte \`status: "zurückgenommen"\`, n affiche aucun jeton, offre « 💶 Lohn freigeben » — et serait retenue. Liberer puis reprendre ECRASERAIT alors le premier \`freigegebenVon\` et le premier \`freigabeTs\` de la campagne, puis son \`freigabeZurueckVon\`, son \`freigabeZurueckTs\` et son \`freigabeZurueckGrund\` : toute l histoire de la Freigabe de cet homme sur ce mois deviendrait celle du banc. `
        + `Et meme sur une ligne VIERGE l aller-retour LAISSE un enregistrement la ou il n y en avait aucun, « zurückgenommen » au nom de la sonde, qu une Freigabe future de la campagne conserverait (\`freigabeZurueckVon: (alt && alt.freigabeZurueckVon) || null\`) ; deux cloches \`wichtig\` partent au Mitarbeiter au passage. Ce n est pas un retour, c est une destruction. `
        + `(b) PRECONDITION QUI RENDRAIT LE GESTE JOUABLE : une ligne dont on sache qu elle n a JAMAIS porte de Freigabe. ELLE EST INATTEIGNABLE DEPUIS L ECRAN : dans LohnBereich.jsx la table des Freigaben n a qu un seul lecteur, \`istFreigegeben(freigaben, mk, maIdVon(A.name))\`, un booleen, et la cellule \`td.lohn-zeile-akt\` ne rend que le jeton vert et le cadenas documentaire — ni \`freigegebenVon\`, ni \`freigabeTs\`, ni \`freigabeZurueckVon/Ts/Grund\`, ni le statut « zurückgenommen », et aucun compteur d en-tete ni ordre de tri ne les distingue. Le Verlauf ne tranche pas non plus : \`verlaufZaehlen\` rend un PLANCHER (« 0+ ») des que la fenetre vive est pleine, donc un compte nul n y prouve aucune absence. `
        + `(c) QUI POSERAIT CETTE PRECONDITION : personne aujourd hui. Il faudrait que le Lohn-Monat rende l histoire de la Freigabe sur la ligne (un jeton « Freigabe zurückgenommen · qui · quand » a cote du jeton vert, nourri par le meme \`freigaben\` que la cellule tient deja), ou que \`freigeben\` accepte un motif que l ecran relise, comme \`freigabeZuruecknehmen\` en exige deja un. La decision appartient a le propriétaire (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json). RIEN N A ETE TOUCHE.` };
  },

  // ==========================================================
  //  S48 · Lohn (automatisch) › Lohn-Freigabe zurücknehmen
  //
  //  La fiche : « ↩ Freigabe zurücknehmen » → frage() AVEC MOTIF OBLIGATOIRE
  //  → `lohnRepository.freigabeZuruecknehmen`. Le fait se relirait sur la
  //  DISPARITION du jeton vert et le retour du bouton qui libere.
  //
  //  ------------------------------------------------------------
  //  23.09.2026 — CE GESTE NE SE JOUE PLUS NON PLUS, ET POUR LA MEME RAISON
  //  QUE SON JUMEAU (voir `chefin-lohn-freigeben`, points (a) (b) (c)).
  //
  //  IL EST PRIS ENTRE DEUX MURS.
  //   · IL NE PEUT PAS REPRENDRE UNE FREIGABE TROUVEE. C etait deja ecrit ici
  //     avant ce jour, et cela reste vrai : reprendre la Freigabe d un homme
  //     du monde rouvre ses heures et ses taux, lui envoie sa cloche, ecrit
  //     `freigabeZurueckVon` / `freigabeZurueckTs` / `freigabeZurueckGrund` au
  //     nom de la sonde — et rien, dans tout le lot, ne la repose.
  //   · IL NE PEUT PAS DAVANTAGE FABRIQUER LA SIENNE. Sa precondition etait
  //     « poser une Freigabe sur une ligne encore libre », et cette ligne se
  //     choisissait par `!z.freigegeben && z.kannFreigeben`. Or le jeton vert
  //     n est rendu que sous `istFreigegeben(...)`, donc `f.status ===
  //     FREIGEGEBEN` : une ligne que la campagne a DEJA reprise porte
  //     `status: "zurückgenommen"`, n affiche aucun jeton et serait retenue.
  //     Poser la Freigabe y ECRASERAIT le premier `freigegebenVon` et le
  //     premier `freigabeTs` de la campagne (`lohn/repository.js#freigeben`),
  //     et la reprise qui suit ECRASERAIT ses trois champs de reprise
  //     (`#freigabeZuruecknehmen`).
  //
  //  ET LE TEMOIN QUI TRANCHERAIT N EXISTE PAS : dans LohnBereich.jsx la
  //  table des Freigaben n a qu un seul lecteur, `istFreigegeben(freigaben,
  //  mk, maIdVon(A.name))`, un booleen ; la cellule `td.lohn-zeile-akt` ne
  //  rend que le jeton vert et le cadenas documentaire ; aucun texte, aucune
  //  pastille, aucun titre, aucun compteur d en-tete, aucun ordre de tri ne
  //  separe une ligne JAMAIS liberee d une ligne REPRISE. La precondition
  //  « ma ligne est vierge » est INATTEIGNABLE depuis l ecran, et le Verlauf
  //  ne la rattrape pas (`verlaufZaehlen` rend un plancher « 0+ », qui ne
  //  prouve aucune absence).
  //
  //  ON NE JOUE DONC RIEN : la barre des mois est parcourue EN LECTURE, et le
  //  motif nomme ce qu il faudrait pour que la fonction redevienne jouable.
  //  ------------------------------------------------------------
  // ==========================================================
  "chefin-lohn-freigabe-zurueck": async (page, o) => {
    let kandidat = null;
    const suche = await lohnMonatSuchen(page, o, (st) => {
      if (!st.zeilen.length) return { ok: false, grund: "aucune ligne (tr.lm-row)" };
      if (!st.abschluss) return { ok: false, grund: "aucun panneau MonatsAbschluss" };
      if (st.abschluss.geschlossen) return { ok: false, grund: "mois clos (🔒) — la porte refuse la Freigabe et sa reprise" };
      const frei = st.zeilen.filter((z) => !z.freigegeben && z.kannFreigeben);
      const schonFrei = st.zeilen.filter((z) => z.freigegeben && z.kannZurueck);
      if (!frei.length && !schonFrei.length) return { ok: false, grund: "aucune ligne n offre « 💶 Lohn freigeben » ni « ↩ Freigabe zurücknehmen »" };
      if (!kandidat) {
        kandidat = { monat: st.monat, label: st.label,
          zeilen_ohne_jeton: frei.map((z) => ({ name: z.name, brutto: z.brutto, auszahlung: z.auszahlung })),
          zeilen_mit_jeton: schonFrei.map((z) => ({ name: z.name, jeton: z.freiChip })),
          zeilen_gelesen: st.zeilen.length };
      }
      return { ok: false, grund: `${schonFrei.length} ligne(s) portent le jeton vert de la campagne et ne sont PAS touchees ; ${frei.length} ligne(s) offrent « 💶 Lohn freigeben » mais l ecran ne dit pas si elles ont deja porte une Freigabe reprise : la precondition ne se fabrique pas sans risquer d ecraser l histoire d une paie reelle` };
    });

    return { statut: "BLOCKED",
      lu: { besucht: suche.besucht, kandidat, nichts_angefasst: true, navigation: suche.grund || null,
        gelesen: "la barre des mois a ete parcourue EN LECTURE ; ni « 💶 Lohn freigeben » ni « ↩ Freigabe zurücknehmen » n a ete clique" },
      grund: `LA REPRISE DE LA FREIGABE NE SE JOUE PAS SANS DETRUIRE — ${suche.grund ? `et l ecran n a meme pas ete atteint : ${suche.grund}` : besuchtText(suche.besucht)}. `
        + `Cette fonction est prise entre deux murs. Elle NE REPREND JAMAIS une Freigabe trouvee dans le monde : cela rouvre les heures et les taux d un homme, lui envoie sa cloche, ecrit \`freigabeZurueckVon\`, \`freigabeZurueckTs\` et \`freigabeZurueckGrund\` au nom de la sonde, et rien ne la repose. Et elle ne peut plus FABRIQUER la sienne. `
        + `(a) CE QUE LE GESTE ECRIRAIT DE NEUF : sa precondition etait de poser une Freigabe sur une ligne « encore libre », choisie par l ABSENCE du jeton vert. Or ce jeton n est rendu que sous \`istFreigegeben(...)\`, c est-a-dire \`f.status === FREIGEGEBEN\` : une ligne dont la campagne a DEJA repris la Freigabe porte \`status: "zurückgenommen"\`, n affiche aucun jeton, offre « 💶 Lohn freigeben » — et serait retenue. \`lohn/repository.js#freigeben\` y ecrirait \`status: FREIGEGEBEN\`, \`freigegebenVon\` (le compte de la sonde) et \`freigabeTs\` (l horodatage du jour) PAR-DESSUS le premier auteur et la premiere date de la campagne, puis \`#freigabeZuruecknehmen\` ecrirait \`freigabeZurueckVon\`, \`freigabeZurueckTs\` et \`freigabeZurueckGrund\` par-dessus sa reprise et son motif. Sur une ligne vierge, l aller-retour LAISSERAIT un enregistrement « zurückgenommen » qui n a jamais eu lieu, et qu une Freigabe future conserverait. `
        + `(b) PRECONDITION QUI RENDRAIT LE GESTE JOUABLE : une ligne dont on sache qu elle n a JAMAIS porte de Freigabe, pour que celle-ci soit reconnaissable comme celle de CE LOT. ELLE EST INATTEIGNABLE DEPUIS L ECRAN : dans LohnBereich.jsx la table des Freigaben n a qu un seul lecteur, \`istFreigegeben(freigaben, mk, maIdVon(A.name))\`, un booleen ; la cellule \`td.lohn-zeile-akt\` ne rend que le jeton vert et le cadenas documentaire ; ni \`freigegebenVon\`, ni \`freigabeTs\`, ni \`freigabeZurueckVon/Ts/Grund\`, ni le statut « zurückgenommen » ne sont rendus, et aucun compteur d en-tete ni ordre de tri ne les separe. Le Verlauf ne tranche pas non plus : \`verlaufZaehlen\` rend un plancher (« 0+ ») des que la fenetre vive est pleine. `
        + `(c) QUI POSERAIT CETTE PRECONDITION : personne aujourd hui. Il faudrait que le Lohn-Monat rende l histoire de la Freigabe sur la ligne (un jeton « Freigabe zurückgenommen · qui · quand » nourri par le meme \`freigaben\` que la cellule tient deja), ou que \`freigeben\` accepte un motif que l ecran relise, comme \`freigabeZuruecknehmen\` en exige deja un. La decision appartient a le propriétaire (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json). RIEN N A ETE TOUCHE.` };
  },

  // ==========================================================
  //  S48 · Lohn-Monat › Export (CSV / DATEV / PDF / Excel)
  //
  //  La fiche : « quatre boutons d export », chacun garde par
  //  darfLohn("lohn_export", …). Le refus se LIT : sans le droit, la barre
  //  rend un `span.hint` a la place des quatre boutons (LohnBereich l.865).
  //
  //  LE TOAST NE PROUVE PAS LE DEPART. Le PDF et l Excel attrapent leur echec
  //  et le disent dans un toast NEUTRE : `catch { toast(tt("Export
  //  fehlgeschlagen")); }` — le `catch` de `const pdf = async () =>` et celui
  //  de `const excel = async () =>`, sans second argument, donc
  //  `data-typ="ok"` (App.jsx#toast). Compter ces deux-la comme « exportiert »
  //  rendait PASS sur des fichiers qui ne sont jamais sortis de la maison.
  //
  //  CE QUI PROUVE : LA TRACE. `exportSpur` (l.219) n est appele que sur le
  //  chemin qui a REUSSI, et il ecrit `export_pdf` / `export_excel` /
  //  `export_csv` / `export_datev` au Verlauf. La recherche du Verlauf
  //  (`verlaufSuchen`, konsequenzen.js l.192) porte sur la CLEF BRUTE, que
  //  rien ne traduit. On compte AVANT, on exporte, on recompte APRES.
  //  · CSV et DATEV n ont aucun try/catch : leur toast reste une preuve
  //    valable si le Verlauf n est pas atteignable sous ce profil.
  //  · PDF et Excel sans trace lisible restent INDECIDABLES, et un indecidable
  //    rend BLOCKED, jamais PASS.
  //
  //  ------------------------------------------------------------
  //  17.09.2026 — POURQUOI TROIS EXPORTS SUR QUATRE ETAIENT « MUETS ».
  //
  //  Le second tour a rendu FAIL : « PDF → muet · Excel → muet · CSV → muet ».
  //  Le MEME rapport portait pourtant, dans `lu.spur`, le compte du Verlauf
  //  passant de « 0+ » a « 1+ » pour `export_pdf`, `export_excel` ET
  //  `export_csv`. Les trois fichiers etaient partis ; ce sont DEUX defauts
  //  d INSTRUMENT qui les ont juges morts.
  //
  //  ① LE MOT PERDU. Apres chaque clic, la boucle attendait quatre secondes
  //     qu une boite `frage()` s ouvre — seul le DATEV en ouvre une. Un toast
  //     `ok` vit 2600 ms (App.jsx l.2292, `TOAST_MS`) : le mot de la porte
  //     naissait et mourait DANS cette attente. Le DATEV, lui, parle APRES sa
  //     boite, donc il etait entendu : d ou « trois sur quatre ». La guette
  //     est desormais armee AVANT le premier clic et ramasse chaque toast par
  //     ELEMENT (`toastWache`) — la boite ne mange plus rien.
  //  ② LA TRACE JETEE. `spurDelta` exigeait deux comptes « exacts » et
  //     rejetait « 0+ » → « 1+ » comme un plancher illisible. Un plancher qui
  //     MONTE prouve une ligne neuve : elle est la plus recente, donc toujours
  //     dans la fenetre vive.
  //
  //  Et une TROISIEME lecture est ajoutee, la plus directe : LE FICHIER. Les
  //  quatre portes posent une ancre `download` sur une URL `blob:` ; on retient
  //  l objet a `URL.createObjectURL` et on lit son nom, son type et sa taille
  //  sans rien ecrire sur la machine du banc (`dateiWacheArmen`). Le verdict
  //  croise les trois lectures : le fichier, le mot, la trace.
  //  ------------------------------------------------------------
  // ==========================================================
  "chefin-lohn-export": async (page, o) => {
    const spurVorher = await verlaufZaehlen(page, o, EXPORT_ART.map((a) => `export_${a}`));

    const suche = await lohnMonatSuchen(page, o, (st) => {
      if (!st.leiste) return { ok: false, grund: "aucune barre .sec-act.kf-lt-akt" };
      if (!st.leiste.knoepfe.length) return { ok: false, grund: `aucun bouton d export : « ${st.leiste.hinweis || "sans phrase"} »` };
      if (!st.leiste.knoepfe.some((k) => !k.zu)) return { ok: false, grund: "les quatre boutons d export sont eteints (mois sans Einsätze)" };
      return { ok: true };
    });
    if (!suche.ok) {
      if (suche.grund) return { statut: "BLOCKED", lu: suche, grund: suche.grund };
      const letzte = (suche.besucht || [])[0];
      return { statut: "BLOCKED", lu: { besucht: suche.besucht, spurVorher },
        grund: `aucun mois de la barre n offre un bouton d export allume — ${besuchtText(suche.besucht)}${letzte && /aucun bouton/.test(letzte.warum) ? " (le domaine lohn_export est refuse a ce profil)" : ""}` };
    }
    const cle = suche.stand.monat;
    const barre = suche.stand.leiste;

    const gemacht = [];
    // LES DEUX GUETTES, ARMEES AVANT LE PREMIER CLIC (lecon B). Celle des
    // toasts ramasse chaque mot par ELEMENT ; celle des fichiers retient le
    // Blob a `URL.createObjectURL` et empeche l ecriture sur la machine.
    await dateiWacheArmen(page);
    try {
      for (let i = 0; i < barre.knoepfe.length; i++) {
        const art = EXPORT_ART[i] || `knopf${i}`;
        if (barre.knoepfe[i].zu) { gemacht.push({ art, knopf: barre.knoepfe[i].label, statut: "eteint", titel: barre.knoepfe[i].titel }); continue; }
        const marke = await toastWache(page);
        const dMarke = await dateienSeit(page, 0).then((l) => (l ? l.length : 0));
        const clic = await page.evaluate((i) => {
          const b = document.querySelector(".sec-act.kf-lt-akt");
          const x = b ? [...b.querySelectorAll("button.btn")][i] : null;
          if (!x || x.disabled) return false;
          x.scrollIntoView({ block: "center", behavior: "instant" }); x.click();
          return true;
        }, i);
        if (!clic) { gemacht.push({ art, knopf: barre.knoepfe[i].label, statut: "introuvable" }); continue; }
        // Le DATEV pose une question quand des lignes n ont pas de Freigabe :
        // « Zeilen ohne Lohn-Freigabe bleiben draußen. » On repond oui — le
        // fichier nomme leur nombre, c est la fonction meme de la porte. Cette
        // attente ne coute plus le mot des trois autres : la guette tourne.
        let frage = null;
        if ((await aufFaktWarten(page, frageDa, 4, 300)).ok) {
          const f = await frageJa(page, { anker: "chefin-lohn-export" });
          frage = f.frage;
          if (!f.ok) { gemacht.push({ art, knopf: barre.knoepfe[i].label, statut: "boite non confirmee", frage, grund: f.grund }); continue; }
        }
        // Le PDF et l Excel se fabriquent dans la bibliotheque premium
        // (`await import("exceljs")`, jsPDF) : on laisse a la page le temps de
        // charger le morceau et d ecrire le fichier avant de conclure.
        const datei = await aufFaktWarten(page, async (p) => {
          const l = await dateienSeit(p, dMarke);
          return l && l.length ? l[0] : null;
        }, 120, 500);
        const antwort = await antwortAbwarten(page, marke, { sekunden: datei.ok ? 20 : 90, nachlauf: 10 });
        gemacht.push({
          art, knopf: barre.knoepfe[i].label, frage,
          datei: datei.ok ? datei.wert : null, datei_nach_s: datei.sekunden,
          toasts: antwort.toasts, antwort_nach_s: antwort.nach_s, wache_fehlt: antwort.wache_fehlt,
          wort: antwort.refus ? "err" : (antwort.antwort ? "neutral" : "stumm"),
        });
        await warten(800);
      }
    } finally { await dateiWacheLoesen(page); }

    const spurNachher = await verlaufZaehlen(page, o, EXPORT_ART.map((a) => `export_${a}`));

    // ------------------------------------------------------------
    //  LE VERDICT, UN BOUTON A LA FOIS, SUR TROIS LECTURES.
    //  ① LE FICHIER : une ancre `download` avec un Blob, du bon nom et du bon
    //     type. C est la preuve la plus directe — elle ne depend ni de la
    //     langue, ni du journal, ni de la duree d un toast.
    //  ② LE MOT : un toast `err` est un REFUS cite mot pour mot. Un toast
    //     neutre ne prouve rien pour le PDF et l Excel (leur `catch` dit
    //     « Export fehlgeschlagen » sans type : LohnBereich.jsx, le `catch` de
    //     `const pdf = async () =>` et celui de `const excel = async () =>`).
    //  ③ LA TRACE : `export_<art>` au Verlauf, ecrit par `exportSpur` sur le
    //     SEUL chemin qui a reussi. Un plancher qui monte suffit.
    // ------------------------------------------------------------
    for (const g of gemacht) {
      if (g.statut) continue;                               // eteint / introuvable / boite
      const d = (spurVorher.ok && spurNachher.ok)
        ? spurDelta(spurVorher.zahl, spurNachher.zahl, `export_${g.art}`) : { delta: null, sicher: false };
      g.spur_delta = d.delta; g.spur_sicher = d.sicher;
      if (g.wort === "err") { g.statut = "refuse"; continue; }
      const regel = EXPORT_DATEI[g.art];
      if (g.datei && !g.datei.leseFehler) {
        if (regel && !regel.endung.test(String(g.datei.nom || ""))) { g.statut = "falscher Dateiname"; continue; }
        if (!(g.datei.taille > 0)) { g.statut = "leere Datei"; continue; }
        g.statut = "exportiert"; g.beweis = "Datei"; continue;
      }
      if (d.sicher && d.delta > 0) { g.statut = "exportiert"; g.beweis = "Verlauf"; continue; }
      if (g.wort === "stumm") { g.statut = "muet"; continue; }
      if (d.sicher && d.delta <= 0) { g.statut = "ohne Spur"; continue; }
      g.statut = TOAST_BEWEIST.has(g.art) ? "exportiert" : "unbeweisbar";
      if (g.statut === "exportiert") g.beweis = "Toast (CSV/DATEV n ont aucun try/catch)";
    }

    const geklickt = gemacht.filter((g) => g.statut !== "eteint");
    const partis = gemacht.filter((g) => g.statut === "exportiert");
    const gescheitert = gemacht.filter((g) => ["refuse", "muet", "ohne Spur", "introuvable", "boite non confirmee", "falscher Dateiname", "leere Datei"].includes(g.statut));
    const unbeweisbar = gemacht.filter((g) => g.statut === "unbeweisbar");
    // Deux boutons premium qui rendent LE MEME mot : c est le texte unique de
    // l echec (les quatre phrases de reussite sont distinctes).
    const woerter = gemacht.filter((g) => (g.toasts || []).length).map((g) => ({ art: g.art, text: g.toasts.map((t) => t.text).join(" · ") }));
    const gleicheWorte = woerter.filter((w, i) => woerter.some((x, j) => j !== i && x.text === w.text)).map((w) => w.art);

    const lu = {
      monat: cle, monatLabel: suche.stand.label, besucht: suche.besucht, barre,
      exporte: gemacht, anzahl_exportiert: partis.length,
      spur: { vorher: spurVorher.ok ? spurVorher.zahl : { fehler: spurVorher.grund },
        nachher: spurNachher.ok ? spurNachher.zahl : { fehler: spurNachher.grund } },
      gleiche_toast_texte: gleicheWorte,
      anmerkung: "aucun fichier n a ete ecrit sur la machine du banc : l ancre `download` a ete interceptee et le Blob relu en memoire (meme procede que be/mitarbeiter-2.mjs, chercher `download` dans ce fichier — la CSP de la maison, public/_headers, refuse fetch(blob:))",
    };
    if (gescheitert.length) {
      return { statut: "FAIL", lu,
        grund: `${gescheitert.length} export(s) sur ${geklickt.length} ne sont pas sortis de la maison : `
          + gescheitert.map((g) => `${g.knopf} → ${g.statut}`
            + (g.statut === "refuse" ? ` (« ${(g.toasts[0] || {}).text} »)` : "")
            + (g.statut === "muet" ? ` (aucun fichier propose en ${g.datei_nach_s} s, aucun mot en ${g.antwort_nach_s} s${g.wache_fehlt ? ", et la guette des toasts n etait pas armee — defaut d INSTRUMENT" : ""}, aucune ligne export_${g.art} neuve au Verlauf)` : "")
            + (g.statut === "ohne Spur" ? ` (fichier absent ET aucune ligne export_${g.art} neuve au Verlauf, dont le compte est sur)` : "")
            + (g.statut === "falscher Dateiname" ? ` (« ${(g.datei || {}).nom} »)` : "")).join(" · ") };
    }
    if (unbeweisbar.length) {
      return { statut: "BLOCKED", lu,
        // 23.09.2026 — L ANCRE, PAS LE NUMERO (regle 4) : ces deux `catch` ont
        // deja glisse de l.758/l.785 a l.768/l.795 depuis le 17.09. On cite ce
        // qui se greppe.
        grund: `${unbeweisbar.map((g) => g.knopf).join(", ")} : aucun fichier n a ete propose au telechargement, leur toast NEUTRE ne distingue pas le depart de l echec (LohnBereich.jsx : le \`catch\` de \`const pdf = async () =>\` et celui de \`const excel = async () =>\` disent tous deux \`toast(tt("Export fehlgeschlagen"))\` SANS second argument, donc sans data-typ) et le compte du Verlauf n a pas tranche (${(spurNachher.grund || spurVorher.grund || "plancher fige, fenetre vive pleine")}) — il n existe aucune seconde lecture pour prouver ces fichiers` };
    }
    if (!partis.length) {
      return { statut: "BLOCKED", lu, grund: "aucun bouton d export n a pu etre juge : la barre n a laisse ni fichier, ni mot, ni trace" };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S48 · Lohnabrechnungen › Lohnabzüge — inscrire une retenue
  //
  //  La fiche : onglet Abzüge, ou darfLohn("lohn_abzuege", …) gouverne l acces
  //  EN ECRITURE ; le refus, lui, s ecrit a la place du controle
  //  (`rechtEntzogenText`, porte par `span[data-recht="lohn_abzuege"]`).
  //
  //  INSCRIRE une retenue, c est confirmer la coupe que le Kraftstoff propose
  //  (« 💶 Abzug bestätigen ») : « Erst deine Bestätigung zieht den Betrag ab
  //  UND setzt das Kraftstoff-Konto des Mitarbeiters auf 0. »
  //
  //  ------------------------------------------------------------
  //  23.09.2026 — CE GESTE NE SE JOUE PLUS, ET VOICI POURQUOI.
  //
  //  Jusqu ici la recette prenait une proposition, la confirmait, puis la
  //  reprenait par « ↩ Entscheidung zurücknehmen », et appelait cela une
  //  remise en etat. Ce n en est pas une. Un « refaire » qui ECRIT DES
  //  DONNEES NEUVES n est pas un retour, c est une destruction, et le depot
  //  le dit mot pour mot (chercher `async lohnabzugStornieren` dans
  //  `src/modules/kraftstoff/repository.js`) :
  //
  //    const neu = { ...alt, status: "storniert", storniertVon: bearbeiter,
  //                  storniertAm: jetzt, stornoGrund: clean(grund), … }
  //
  //  `status` ne revient JAMAIS a `vorgeschlagen`. La proposition du
  //  Kraftstoff — une decision qui attendait la Lohnbuchhaltung de la
  //  campagne — est consommee, et l ecran le montre : le jeton finit `blau`
  //  (chercher `storniert: { klasse: "blau"` dans `LohnabzuegeTab.jsx`),
  //  jamais `amber`.
  //
  //  ET L ALLER ECRIT AUTANT QUE LE RETOUR. `lohnabzugBestaetigen` pose
  //  `bestaetigtVon`, `bestaetigtAm`, `ausgleichId`, peut reduire `betrag`
  //  (`gekuerzt`), ecrase `monat`, et ajoute au compte carburant de l homme
  //  une bewegung `lohnabzug` ; la reprise en ajoute une seconde,
  //  `lohnabzug_storno`. Les deux lignes restent dans son Verlauf pour
  //  toujours. Les trois cloches portent le MEME id (chercher
  //  `"ks-lohnabzug-ma:"` dans ce depot) : l avis « Die Lohnbuchhaltung
  //  prüft » qu il avait recu est REMPLACE par son issue, pas double.
  //
  //  ET IL N EXISTE AUCUNE MARQUE POUR DISTINGUER UNE PROPOSITION SEMEE PAR
  //  CE BLOC D UNE PROPOSITION DU MONDE. Le bouton « 💶 Vom Lohn abziehen »
  //  de `LeitstandBelege.jsx` appelle `lohnabzugVorschlagen({ maId, maName,
  //  bearbeiter })` SANS `grund` et SANS `monat` ; le depot ecrit alors
  //  `grund: clean(grund) || "Tankbeleg-Differenz"`. Toutes les propositions
  //  portent donc le meme motif, et la ligne des Abzüge ne rend que le nom,
  //  le montant, le mois et ce motif (`.kf-saldozeile-n`, `.kf-bew-b`, les
  //  deux `span.fns`). La precondition « un objet que ce lot a fabrique ET
  //  MARQUE » n est pas atteignable par cet ecran.
  //
  //  On ne cherche donc plus a rendre cette ancre verte : on la rend VRAIE.
  //  Elle lit, elle nomme, elle rend BLOCKED — avant le premier clic.
  //  ------------------------------------------------------------
  // ==========================================================
  "chefin-lohn-abzuege": async (page, o) => {
    const nav = await zuAnsicht(page, o, "VERWALTUNG", "Lohn (automatisch)", "lohnauto");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };
    const reiter = await lohnReiter(page, 4);          // 4 = Abzüge
    if (!reiter.ok) return { statut: "BLOCKED", lu: reiter, grund: reiter.grund };

    // La ligne se retrouve par une SIGNATURE que le statut ne change pas :
    // le nom, le montant, le mois et le motif de la dette.
    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zeilen = [...document.querySelectorAll(".kf-saldozeile")].map((el, i) => {
        const chip = el.querySelector(".kf-chip");
        const kl = chip ? [...chip.classList].filter((c) => c !== "kf-chip").join(" ") : "";
        const fns = [...el.querySelectorAll("span.fns")].map((x) => n(x.innerText));
        const name = n((el.querySelector(".kf-saldozeile-n") || {}).innerText || "");
        const betrag = n((el.querySelector(".kf-bew-b") || {}).innerText || "");
        return {
          i, name, betrag,
          monat: fns[0] || "", anlass: fns[1] || "",
          sig: [name, betrag, fns[0] || "", fns[1] || ""].join(" ⟂ "),
          // Le texte ENTIER de la ligne : c est la ou le motif d une reprise
          // se relit (`span.kf-bew-n` : ↩ qui · „motif“, LohnabzuegeTab l.181),
          // donc la ou ce lot reconnait son propre depot d un tour precedent.
          // 800 et non 400 : le motif de la reprise est le DERNIER span de la
          // ligne (`kf-bew-n`), et une ligne longue coupait la marque du lot.
          txt: n(el.innerText).slice(0, 800),
          chipKlasse: kl,
          chipText: chip ? n(chip.innerText) : null,
          kannBestaetigen: !!el.querySelector("button.btn-prim.sm"),
          ghost: [...el.querySelectorAll("button.btn-ghost.sm")].map((x) => n(x.innerText)),
          rechtEntzogen: (() => { const s = el.querySelector('[data-recht="lohn_abzuege"]'); return s ? n(s.innerText) : null; })(),
        };
      });
      const sektionen = [...document.querySelectorAll(".sec")].map((s) => n((s.querySelector(".sec-t") || {}).innerText || "")).filter(Boolean);
      return { zeilen, sektionen };
    });

    // 23.09.2026 — LES DEUX OUTILS D ECRITURE DE CETTE ANCRE ONT ETE RETIRES.
    // `zeileKlick` (bestaetigen / zurueck / senden) et `chipVon` ne servaient
    // qu au chemin « confirmer puis reprendre », et ce chemin n est plus
    // jouable (voir l en-tete de l ancre). On ne garde pas un outil de coupe
    // dormant dans un fichier que le conducteur rejoue : un jour quelqu un le
    // rebranche. Il ne reste que la LECTURE.
    const vorher = await lesen();
    const refus = vorher.zeilen.filter((z) => z.rechtEntzogen);
    if (refus.length) {
      return { statut: "BLOCKED", lu: { ...vorher, refus: refus.map((z) => z.rechtEntzogen) },
        grund: `l onglet Abzüge refuse l ecriture a ce profil : « ${refus[0].rechtEntzogen} » (span[data-recht="lohn_abzuege"]) — le domaine lohn_abzuege ne porte pas la Geschäftsführung` };
    }
    // ------------------------------------------------------------
    //  ① CE QUE CE LOT A DEJA DEFAIT — ON LE NOMME, ON NE S EN DECERNE PLUS
    //     UN PASS.
    //
    //  Jusqu au 23.09, une ligne `blau` (storniert) portant la marque de ce
    //  lot valait PASS : « l aller et le retour sont tous deux ecrits a
    //  l ecran ». C est un vert paye par la memoire d une donnee reelle. Ce
    //  que la ligne prouve, c est qu une proposition de la campagne a ete
    //  consommee par une recette : son `status` est passe de `vorgeschlagen`
    //  a `bestaetigt` puis a `storniert`, et `lohnabzugStornieren` ne le
    //  ramene jamais en arriere. La Lohnbuchhaltung de la campagne ne
    //  tranchera plus cette proposition-la.
    //
    //  ON LE DIT DONC, ET ON DIT AUSSI LE GESTE QUI REND LA QUESTION AU MONDE
    //  : la contre-ecriture `lohnabzug_storno` a RETABLI la dette au compte
    //  carburant de l homme, et le jeton ambre a disparu de sa ligne du
    //  Leitstand. Le Kraftstoff-Manager peut donc reproposer la coupe.
    // ------------------------------------------------------------
    const eigen = vorher.zeilen.find((z) => /\bblau\b/.test(z.chipKlasse) && String(z.txt || "").includes(MARKE));
    if (eigen) {
      return { statut: "BLOCKED",
        lu: { ausTourVorher: true, mitarbeiter: eigen.name, betrag: eigen.betrag, monat: eigen.monat,
          anlass: eigen.anlass, jeton: eigen.chipText, klasse: eigen.chipKlasse, zeile: eigen.txt,
          zeilen_gelesen: vorher.zeilen.length,
          rest: `la proposition de ${eigen.name} (${eigen.betrag}, ${eigen.monat}) est restee « storniert » : une recette l a consommee a un tour precedent et le depot ne la ramene pas a « vorgeschlagen » (chercher \`async lohnabzugStornieren\` dans kraftstoff/repository.js). Deux bewegungen restent a son compte carburant, \`lohnabzug\` puis \`lohnabzug_storno\`, et l avis qu il avait recu porte desormais l issue et non plus « Die Lohnbuchhaltung prüft ».` },
        grund: `RIEN N A ETE TOUCHE CE TOUR-CI. La ligne de ${eigen.name} (${eigen.betrag}, ${eigen.monat}) porte le jeton « ${eigen.chipText} » (classe « ${eigen.chipKlasse} ») et la marque « ${MARKE} » : c est une proposition du KRAFTSTOFF que ce lot a confirmee puis reprise a un tour precedent. `
          + `Elle n est pas une preuve de la fonction : la reprise n est pas un retour — elle ecrit \`status: "storniert"\`, \`storniertVon\` (le compte de la sonde), \`storniertAm\` (l horodatage du jour) et \`stornoGrund\`, et ne rend jamais \`vorgeschlagen\`. `
          + `PRECONDITION POUR JOUER CETTE FONCTION : une proposition « vorgeschlagen » que ce lot puisse reconnaitre comme la SIENNE. `
          + `LE GESTE QUI LA POSERAIT : le profil kraftstoff, Leitstand › « 🧾 Belege & Konten » › « 💶 Vom Lohn abziehen » sur ${eigen.name}, dont la dette a ete retablie par la contre-ecriture \`lohnabzug_storno\` — c est ce que joue \`be/kraftstoff-2.mjs · kraftstoff-lohnabzug-vorschlagen\`. `
          + `MAIS LA RECONNAISSANCE RESTE IMPOSSIBLE : ce bouton appelle \`lohnabzugVorschlagen({ maId, maName, bearbeiter })\` sans \`grund\`, et le depot ecrit alors « Tankbeleg-Differenz » pour tout le monde. La decision appartient au pupitre (offene-anker).` };
    }

    // ------------------------------------------------------------
    //  23.09.2026 — ③ LA PORTE DE RETOUR SE CONSTATE AVANT DE COUPER (lecon G).
    //
    //  CE GESTE COUPE LE SALAIRE D UN HOMME DU MONDE. Et les deux boutons ne
    //  sont PAS gardes par le meme droit : dans `LohnabzuegeTab.jsx`, le bouton
    //  qui inscrit depend de `darfAbzug` (domaine « lohn_abzuege ») tandis que
    //  le « ↩ Entscheidung zurücknehmen » depend de `darfZurueck`, pose par
    //  `rechteDienst.darf("abschluss", drole, schreibRechte)` — la ligne se
    //  greppe sur `const darfZurueck =` dans ce fichier. Un profil peut donc
    //  couper sans pouvoir rendre, et le 17.09 le grund accusait ce droit
    //  APRES coup, l argent deja retenu.
    //
    //  LE « ↩ » N EXISTE QUE SUR UNE LIGNE DEJA `bestaetigt` : il est
    //  invisible sur la ligne qu on vise. On lit donc le MEME domaine ailleurs
    //  a l ecran — d abord sur une autre ligne deja confirmee, sinon sur le
    //  panneau MONATSABSCHLUSS de l onglet Lohn-Monat, que le meme
    //  `darf("abschluss")` garde (`darfSchliessen`, MonatsAbschluss.jsx).
    //  Sans cette preuve : on ne pose rien, et le BLOCKED nomme le domaine.
    //
    //  23.09.2026 — ET CETTE LECTURE NE SUFFISAIT PAS. Constater le domaine
    //  « abschluss » prouve que le bouton « ↩ » SERA RENDU ; cela ne prouve
    //  rien de ce que « ↩ » ECRIT. On avait donc une porte de retour pour
    //  L ARGENT (la contre-ecriture rend la dette au compte carburant) et
    //  aucune pour L OBJET : la proposition. Le droit constate n est plus lu
    //  du tout ici, parce que le geste ne se joue plus.
    // ------------------------------------------------------------
    const zeugeZeile = vorher.zeilen.find((z) => /\bgruen\b/.test(z.chipKlasse)
      && (z.ghost || []).some((g) => g.startsWith("↩")));
    const kandidaten = vorher.zeilen.filter((z) => z.kannBestaetigen);

    // ------------------------------------------------------------
    //  ② LE REFUS, AVANT LE PREMIER CLIC.
    //
    //  Chaque ligne qui offre « 💶 Abzug bestätigen » est une PROPOSITION DU
    //  MONDE : elle attend la Lohnbuchhaltung de la campagne. La confirmer
    //  puis la reprendre ne la rend pas — elle la laisse `storniert`, et la
    //  decision qui attendait n existe plus.
    //
    //  Ce lot ne peut pas non plus s en fabriquer une : proposer une coupe
    //  exige une dette carburant OUVERTE (chercher `schuldVon` dans
    //  `kraftstoff/repository.js`, fonction `lohnabzugVorschlagen`), et les
    //  comptes negatifs du staging sont ceux de la campagne. La chaine
    //  existe — `be/kraftstoff-2.mjs · kraftstoff-lohnabzug-vorschlagen`
    //  fabrique sa propre creance puis propose la coupe, et `be/lohn-4.mjs ·
    //  lohn-abzuege-kraftstoff-decide` la consomme — mais elle ne resout RIEN
    //  ici : le bouton de l ecran ne transmet aucun `grund`, donc la
    //  proposition semee est indiscernable d une proposition du monde.
    //
    //  ET LE SEMEUR LUI-MEME DEPEND DU MOIS : `lohnabzugVorschlagen` et
    //  `lohnabzugBestaetigen` passent tous deux par `monatsTor`. Tant que le
    //  mois de l horloge est clos, aucune proposition ne peut naitre ni etre
    //  inscrite — une raison de plus de le rouvrir, ce que fait la branche de
    //  reparation de `chefin-monat-schliessen`.
    // ------------------------------------------------------------
    return { statut: "BLOCKED",
      lu: { ...vorher,
        vorschlaege_der_welt: kandidaten.map((z) => ({ name: z.name, betrag: z.betrag, monat: z.monat, anlass: z.anlass, jeton: z.chipText })),
        rueckweg_zeuge: zeugeZeile
          ? `la ligne deja confirmee de ${zeugeZeile.name} offre « ${(zeugeZeile.ghost || []).find((g) => g.startsWith("↩"))} » : le domaine « abschluss » porte ce profil — mais ce droit ne garantit que le retour de L ARGENT, pas celui de l OBJET`
          : null,
        nichts_angefasst: true },
      grund: (kandidaten.length
        ? `${kandidaten.length} ligne(s) offrent « 💶 Abzug bestätigen » (${kandidaten.map((z) => `${z.name} ${z.betrag} ${z.monat}`).join(" · ")}), et AUCUNE N EST TOUCHEE. `
        : `aucune ligne de KRAFTSTOFF-ABZÜGE n offre « 💶 Abzug bestätigen » : ${vorher.zeilen.length} ligne(s) lues, statuts « ${vorher.zeilen.map((z) => z.chipText).join(" · ") || "aucun"} ». `)
        + `(a) CE QUE LE « REFAIRE » ECRIRAIT DE NEUF : « ↩ Entscheidung zurücknehmen » appelle \`lohnabzugStornieren\`, qui ecrit \`status: "storniert"\` — jamais \`vorgeschlagen\` —, \`storniertVon\` (le compte de la sonde), \`storniertAm\` (l horodatage du jour), \`stornoGrund\` et \`stornoBewegungId\`, et ajoute au compte carburant de l homme une bewegung \`lohnabzug_storno\` ; l aller, \`lohnabzugBestaetigen\`, a deja ecrit \`bestaetigtVon\`, \`bestaetigtAm\`, \`ausgleichId\`, une bewegung \`lohnabzug\`, et peut reduire \`betrag\` (\`gekuerzt\`) et ecraser \`monat\`. Les trois cloches partagent l id \`"ks-lohnabzug-ma:" + id\` : l avis « Die Lohnbuchhaltung prüft » que l homme avait recu serait REMPLACE par son issue. Ce n est pas un retour, c est une destruction. `
        + `(b) PRECONDITION QUI RENDRAIT LE GESTE JOUABLE : une proposition « vorgeschlagen » fabriquee ET MARQUEE par ce lot. Elle n est pas atteignable aujourd hui : le bouton « 💶 Vom Lohn abziehen » de LeitstandBelege.jsx appelle \`lohnabzugVorschlagen({ maId, maName, bearbeiter })\` SANS \`grund\`, et le depot ecrit alors \`grund: clean(grund) || "Tankbeleg-Differenz"\` — toutes les propositions portent le meme motif, et la ligne des Abzüge ne rend que le nom, le montant, le mois et ce motif. `
        + `(c) QUI POSERAIT CETTE PRECONDITION : le profil kraftstoff, Leitstand › « 🧾 Belege & Konten » › « 💶 Vom Lohn abziehen » sur un homme dont CE BLOC a fabrique la creance (\`be/kraftstoff-2.mjs · kraftstoff-lohnabzug-vorschlagen\`), et le lot lohn (\`be/lohn-4.mjs · lohn-abzuege-kraftstoff-decide\`) devrait lui laisser celle-la. Tant que le depot ne transmet pas de motif distinctif, la reconnaissance reste impossible et cette ancre appartient a la liste des fonctions injouables sans detruire le monde (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json).` };
  },

  // ==========================================================
  //  S49 · Monat & Statistik › Monat endgültig schließen
  //
  //  La fiche : le panneau MonatsAbschluss, deux boutons (fermeture normale ou
  //  « Trotzdem schließen »), une question qui exige le MOT « SCHLIESSEN ».
  //  On ne recopie pas ce mot ici : on le lit dans le champ que Bestaetigen
  //  remplit avec le mot exige.
  //
  //  ON NE ROUVRE JAMAIS UN MOIS CLOS DU MONDE POUR POUVOIR LE REFERMER.
  //  L aller-retour n est PAS neutre : `MonatsAbschluss.jsx` l.194 envoie
  //  TOUJOURS une photo neuve, et `abschluss/repository.js` l.227 ecrit alors
  //  `schnappschuss: schnappschuss || …` — la photo que la campagne avait
  //  figee, seule preuve de l ecart que `abweichungZumSchnappschuss` compare,
  //  serait remplacee par les chiffres du jour, et l ecran dirait
  //  « ✓ Unverändert seit dem Abschluss » a tous les lecteurs a venir. La
  //  `notiz` d origine repartirait a `null`, et la Dokumentation du mois serait
  //  rearchivee.
  //
  //  LE MOIS SE CHERCHE A L ECRAN : le plus recent qui soit OUVERT (📋), qui
  //  offre un bouton de fermeture, et qui ne soit pas dans l avenir — la porte
  //  le refuse avec la MEME horloge (`zukunftFehler`). Le mois ferme ici est
  //  ROUVERT aussitot : le laisser clos verrouillerait toutes les ecritures de
  //  ce mois pour les autres lots du meme lauf. Le statut depend du retour.
  //
  //  ------------------------------------------------------------
  //  17.09.2026 — CE GESTE A CASSE LE MONDE, ET IL LE REPARE.
  //
  //  CE QUI ETAIT MESURE (second tour) : 2026-10 a ete ferme, relu 🔒 en DEUX
  //  SECONDES, et la reouverture a echoue sur « aucun bouton actif oeffnenAb ».
  //  Le mois est reste CLOS, et toute la suite du lauf l a paye — la retenue
  //  carburant (`monatsTor`), le Storno du materiel (`stornoAufheben`), les
  //  deux BLOCKED du lot verwaltung.
  //
  //  LA CAUSE EST DANS LE `lu` DU MEME RAPPORT : `toasts: []`. La porte
  //  n avait PAS ENCORE REPONDU. Le 🔒 lu en deux secondes venait d un
  //  rafraichissement de `useQuery(["abschluss", monat])`, pas du retour de
  //  `abschlussRepository.schliessen` : sous le balayage, une ecriture met une
  //  a trois minutes (huit profils, un magasin serialise par clef, la ligne de
  //  Verlauf et les cloches a la suite). Pendant tout ce temps le composant
  //  tient `busy = true` (MonatsAbschluss.jsx l.186 → l.199) et le bouton
  //  « Öffnen » est `disabled={busy || !grund.trim()}` (l.432). La recette
  //  mesurait l EFFET avant la REPONSE, puis demandait le geste suivant a un
  //  panneau qui ecrivait encore. C est la lecon B, mot pour mot.
  //
  //  SECONDE FAUTE, ET ELLE A EMPOISONNE LE GESTE VOISIN : en echouant, la
  //  recette a laisse le panneau au SECOND TEMPS de la porte (`oeffnenOffen`
  //  vrai), et ce second temps EFFACE le lien « Monat wieder öffnen »
  //  (l.419-421). `chefin-monat-oeffnen`, qui ne cherchait que ce lien, a
  //  ensuite lu « clos mais sans Monat wieder öffnen » sur 2026-10 ET sur
  //  2026-09 — deux mois qui l offraient. `abschlussLage` lit desormais les
  //  DEUX temps.
  //
  //  LA REPARATION. 2026-10 est clos par CE LOT, au tour precedent : c est un
  //  objet que la recette a fabrique, et la regle du 13.09 autorise — exige —
  //  qu elle le defasse. Quand le mois de l HORLOGE est trouve clos avec la
  //  signature d une cloture FORCEE (« ⚠ Beim Schließen waren noch N Punkte
  //  offen », l.383-387 : c est ce que « 🔒 Trotzdem schließen » laisse), ce
  //  geste le relit comme son propre depot et le ROUVRE. Rien n est ferme ce
  //  tour-la : la moitie « fermer » est prouvee par la trace qu elle a laissee
  //  a l ecran, la moitie « rouvrir » est jouee pour de bon, et le monde
  //  retrouve l etat que la campagne lui connaissait.
  //
  //  ET LA PORTE DE RETOUR SE VERIFIE AVANT D ECRIRE (regle F). Elle se
  //  verifie sans rien poser : `darfSchliessen` garde le bouton de cloture
  //  (l.310) ET le lien de reouverture (l.419). Un bouton « 🔒 » visible
  //  PROUVE donc que « Monat wieder öffnen » sera rendu des que le mois sera
  //  clos. Si le bouton de cloture manque, on ne ferme pas.
  //  ------------------------------------------------------------
  // ==========================================================
  "chefin-monat-schliessen": async (page, o) => {
    const jetzt = await monatJetzt(page);

    // 23.09.2026 — UN SEUL MOIS PEUT ETRE RETENU, ET CE N EST JAMAIS UN MOIS
    // A FERMER : c est le mois de l HORLOGE trouve CLOS avec la signature
    // d une cloture FORCEE, c est-a-dire le depot d une recette, qu il faut
    // ROUVRIR. Le `grund` de chaque mois visite dit pourquoi il a ete ecarte,
    // y compris pour les mois parfaitement FERMABLES : c est la que le refus
    // se lit.
    let rolle = null;
    const suche = await lohnMonatSuchen(page, o, (st) => {
      if (!st.abschluss) return { ok: false, grund: "aucun panneau MonatsAbschluss (mois en lecture seule, aucun Einsatz, ou panneau encore en chargement apres deux regards)" };
      if (st.abschluss.geschlossen) {
        // LE MOIS DE L HORLOGE CLOS SE ROUVRE, SIGNATURE OU PAS.
        //
        // 23.09.2026 — jusqu ici la reouverture exigeait la signature d une
        // cloture FORCEE, faute de quoi ce lot laissait le mois clos. Or les
        // DEUX boutons de cloture commencent par « 🔒 » (chercher
        // `🔒 {tt("Monat schließen")}` et `🔒 {tt("Trotzdem schließen")}`
        // dans MonatsAbschluss.jsx) : une cloture posee par une recette sur
        // un mois « bereit » ne laisse AUCUNE signature, et le mois de
        // l horloge restait alors verrouille pour tout le balayage — c est
        // exactement ce qui s est passe depuis le 17.09.
        //
        // ET ROUVRIR NE DETRUIT RIEN. `abschluss/repository.js#oeffnen` pose
        // d abord un point de restauration (`monatOeffnenSicherung`), GARDE
        // la photo de cloture (chercher le commentaire « La photo RESTE »),
        // et ecrit `wiedergeoeffnetVon/Am/Grund` en plus, jamais a la place.
        // Ce qui detruit, c est de REFERMER — et ce lot ne ferme plus rien.
        // La signature, quand elle est la, reste dite dans `lu`.
        if (st.monat === jetzt && st.abschluss.rueckwegDa) {
          rolle = st.abschluss.erzwungen ? "unfall" : "unfall-ohne-signatur";
          return { ok: true };
        }
        return { ok: false, grund: st.monat === jetzt
          ? "clos (🔒) et le panneau n offre NI le lien « Monat wieder öffnen » NI son formulaire deja ouvert : le domaine « abschluss » ne porte pas ce profil, ce lot ne peut donc pas lever le verrou"
          : "deja clos (🔒), et ce n est pas le mois de l horloge : sa cloture est un fait de la campagne, le rouvrir obligerait a le refermer, et refermer ECRASE (photo de cloture, notiz, drapeau erzwungen)" };
      }
      if (st.monat > jetzt) return { ok: false, grund: `dans l avenir (horloge : ${jetzt}) — la porte refuse (zukunftFehler)` };
      if (!st.abschluss.schliessbar) return { ok: false, grund: "aucun bouton de fermeture (🔒) : le domaine « abschluss » ne porte pas ce profil, ou le mois est en lecture seule" };
      return { ok: false, grund: `ouvert (📋) et FERMABLE — le bouton 🔒 est rendu — ET POURTANT ECARTE : fermer puis rouvrir n est pas un retour. La cloture fait produire et archiver « endgueltig » le livre du mois de CHAQUE Abteilung (chercher \`dokumentationRepository.monatArchivieren\` dans abschluss/repository.js), avec numero et version au registre, et \`oeffnen\` ne desarchive rien` };
    });
    if (!suche.ok) {
      if (suche.grund) return { statut: "BLOCKED", lu: suche, grund: suche.grund };
      return { statut: "BLOCKED", lu: { horloge: jetzt, besucht: suche.besucht, nichts_angefasst: true },
        grund: `AUCUN MOIS N EST FERMABLE SANS DETRUIRE — ${besuchtText(suche.besucht)}. `
          + `(a) CE QUE LE « REFAIRE » ECRIRAIT DE NEUF : refermer un mois apres l avoir rouvert passe par \`abschluss/repository.js#schliessen\`, qui ecrit \`geschlossenAm: jetzt\` (l horodatage du jour), \`geschlossenVon: akteur\` (le compte de la sonde), les champs d origine de \`herkunftFelder(akteur, jetzt)\`, \`notiz: notiz || null\` — la note d origine repart donc a null, l ecran n en passe aucune — et \`erzwungen: !!erzwungen\`, qui perd le drapeau de cloture forcee ; \`schnappschuss: schnappschuss || (alt && alt.schnappschuss) || null\` garderait l ancienne photo SI l appelant n en apportait pas, mais MonatsAbschluss.jsx en apporte TOUJOURS une (\`schnappschuss: schnappschuss({ monat, lohnRes, pruefung })\`), donc la photo figee par la campagne serait REMPLACEE par les chiffres du jour et « ✓ Unverändert seit dem Abschluss » mentirait a tous les lecteurs a venir. `
          + `Et fermer un mois OUVERT n est pas neutre non plus : la cloture fait archiver « endgueltig » le livre du mois de chaque Abteilung (\`dokumentationRepository.monatArchivieren\`) et sonne deux cloches deterministes ; la reouverture ne desarchive rien et n annule aucune cloche. `
          + `(b) PRECONDITION QUI RENDRAIT LE GESTE JOUABLE : un mois que CE LOT a ferme lui-meme et qu il puisse RECONNAITRE a l ecran. Elle n est pas atteignable : la boite de cloture ne demande que le mot « SCHLIESSEN » (chercher \`wort: "SCHLIESSEN"\` dans MonatsAbschluss.jsx), aucun motif, donc la cloture n ecrit NULLE PART le nom du lot qui l a posee. La seule trace lisible est la signature d une cloture FORCEE, qu un autre lot ou le monde peuvent avoir laissee. `
          + `(c) QUI POSERAIT CETTE PRECONDITION : personne aujourd hui. Il faudrait que la cloture accepte un motif (comme la reouverture l exige deja), ou que le pupitre designe lui-meme un mois de rebut fermable sans consequence. La decision appartient a le propriétaire (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json). RIEN N A ETE TOUCHE.` };
    }
    const cle = suche.stand.monat;
    const lage = suche.stand.abschluss;

    // ------------------------------------------------------------
    //  ① LE MOIS DE L HORLOGE TROUVE CLOS : ON LE REPARE, ET ON NE S EN
    //     DECERNE PAS UN PASS.
    //
    //  23.09.2026 — CE QUE L AGENT DU 17.09 AVAIT ECRIT ICI, ET POURQUOI JE LE
    //  RABAISSE. Il rendait PASS : la moitie « fermer » etait, disait-il, relue
    //  sur le depot du tour precedent (lecon E), et sa note citait meme un chip
    //  « ✓ GESCHLOSSEN · GESCHÄFTSFÜHRUNG » que le code ne regardait pas.
    //  Or la lecon E demande LA MARQUE DU LOT dans un texte visible, et ici il
    //  n y en a aucune : la boite de cloture ne prend que le mot « SCHLIESSEN »
    //  (MonatsAbschluss.jsx#schliessen, `wort: "SCHLIESSEN"`), aucun motif, donc
    //  la cloture n ecrit NULLE PART le nom de ce lot. Ce qui est lu, c est la
    //  signature d une cloture FORCEE et le nom du profil qui l a posee — deux
    //  faits qu un autre lot, ou le monde, peuvent avoir poses. Un PASS bati
    //  la-dessus est un PASS fragile, et un doute reste BLOCKED (lecon H).
    //
    //  CE QUI EST JOUE POUR DE BON, EN REVANCHE : LA REOUVERTURE. Le mois de
    //  l horloge clos verrouille les ecritures de TOUT le lauf (Kraftstoff-
    //  Abzug, Storno du materiel, Durchführung, Unterkunft) ; le laisser ainsi
    //  serait la faute du 17.09 repetee. On le rouvre, on relit le 📋, et le
    //  verdict de la FONCTION reste BLOCKED en nommant ce qui lui manque : un
    //  mois qui ne soit ni celui de l horloge, ni un mois clos de la campagne.
    // ------------------------------------------------------------
    if (rolle === "unfall" || rolle === "unfall-ohne-signatur") {
      const signatur = rolle === "unfall"
        ? "AVEC la signature d une cloture forcee (« ⚠ Beim Schließen waren noch N Punkte offen »), donc le depot d une recette"
        : "SANS signature de cloture forcee — les deux boutons de cloture commencent par « 🔒 », une cloture posee sur un mois « bereit » n en laisse aucune, la provenance ne se prouve donc pas";
      const form = await abschlussFormularOeffnen(page);
      if (!form.ok) {
        return { statut: "FAIL", lu: { monat: cle, lage, besucht: suche.besucht, reparatur: true, signatur: rolle, wiederhergestellt: false },
          grund: `${cle} est le mois de l HORLOGE et il a ete trouve CLOS, ${signatur} : il doit etre rouvert, mais le formulaire de reouverture ne s ouvre pas : ${form.grund}. LE MOIS ${cle} RESTE CLOS : toutes les ecritures datees de ${cle} sont verrouillees pour les autres lots du lauf (Kraftstoff-Abzug, Storno du materiel, Durchführung, Unterkunft…). Le pupitre doit le rouvrir a la main (Lohn-Monat › MONATSABSCHLUSS › « Monat wieder öffnen », puis un motif, puis « Öffnen »).` };
      }
      const auf = await abschlussOeffnenAusfuehren(page, MOTIF("Wiedereröffnung: der Monat war von einer Probe geschlossen worden und die Kampagne schreibt noch in ihn"), { anker: "chefin-monat-schliessen" });
      // Le drapeau ne se DECLARE pas : il se relit sur le panneau.
      const endLage = await abschlussLage(page);
      const offen = !!(endLage && !endLage.geschlossen);
      const lu = {
        reparatur: true, monat: cle, monatLabel: suche.stand.label, besucht: suche.besucht, horloge: jetzt,
        signatur: rolle, signatur_gelesen: signatur,
        gelesen: { geschlossen: lage.geschlossen, chip: lage.chip, erzwungen: lage.erzwungen, titel: lage.titel, text: lage.text.slice(0, 400) },
        formular: form.wie,
        wieder_geoeffnet: { ok: auf.ok, ungewiss: !!auf.ungewiss, chip: auf.lage && auf.lage.chip, gewartet_s: auf.gewartet_s,
          antwort: auf.antwort && auf.antwort.antwort, grund: auf.grund || null },
        nachher_endgueltig: endLage && { geschlossen: endLage.geschlossen, chip: endLage.chip },
        wiederhergestellt: offen,
        anmerkung: "ce tour n a RIEN ferme : la moitie « fermer » de la fonction n est pas jouee, et elle n est pas non plus relue — la cloture d un mois n ecrit aucun motif, donc aucune marque de lot (MonatsAbschluss.jsx#schliessen ne demande que le mot « SCHLIESSEN »). Seule la REOUVERTURE est jouee, parce que le mois de l horloge clos verrouille les ecritures de tous les autres lots du lauf.",
        rest: `la photo de cloture, la ligne de reouverture et les cloches restent au journal, qui est en ajout seul. La Dokumentation de ${cle} avait ete archivee par la cloture (abschluss/repository.js#schliessen) ; la reouverture ne la desarchive pas.`,
      };
      if (!offen) {
        return { statut: "FAIL", lu,
          grund: `${cle} est le mois de l HORLOGE, trouve CLOS, et IL N A PAS PU ETRE ROUVERT : ${auf.grund || "le panneau ne se relit pas 📋"}. LE MOIS ${cle} RESTE CLOS : toutes les ecritures datees de ${cle} sont verrouillees pour les autres lots du lauf, le pupitre doit le rouvrir a la main (Lohn-Monat › MONATSABSCHLUSS › « Monat wieder öffnen », puis un motif, puis « Öffnen »).` };
      }
      return { statut: "BLOCKED", lu,
        grund: `REPARATION FAITE, FONCTION NON JOUEE. ${cle}, le mois de l HORLOGE, a ete trouve CLOS (${signatur}) ; il a ete ROUVERT et relu 📋 (${auf.gewartet_s} s), ce qui rend aux autres lots du lauf les ecritures datees de ${cle} — Kraftstoff-Abzug, Storno du materiel, Durchführung, Unterkunft. Rouvrir ne detruit rien : la porte pose d abord un point de restauration et GARDE la photo de cloture. `
          + `Mais « Monat endgültig schließen » n a PAS ete joue ce tour-ci, et il ne le sera pas. `
          + `(a) CE QU IL ECRIRAIT DE NEUF : la cloture fait produire et archiver « endgueltig » le livre du mois de CHAQUE Abteilung (\`dokumentationRepository.monatArchivieren\`) avec numero et version au registre, sonne deux cloches deterministes, et — sur un mois deja clos qu on referme — remplace \`schnappschuss\` par les chiffres du jour, remet \`notiz\` a null, perd \`erzwungen\`, reecrit \`geschlossenVon\`, \`geschlossenAm\` et les champs de \`herkunftFelder\`. \`#oeffnen\` ne desarchive rien et n annule aucune cloche. `
          + `(b) PRECONDITION : un mois FERMABLE que ce lot puisse reconnaitre comme le SIEN. La boite de cloture ne demande que le mot « SCHLIESSEN » (chercher \`wort: "SCHLIESSEN"\` dans MonatsAbschluss.jsx), aucun motif : une cloture n ecrit nulle part le nom du lot qui l a posee, et les deux boutons commencent par « 🔒 », donc meme la signature d une cloture forcee ne prouve pas la provenance. `
          + `(c) QUI LA POSERAIT : personne aujourd hui — il faudrait que la cloture accepte un motif, comme la reouverture l exige deja, ou que le pupitre designe un mois de rebut. La decision appartient a le propriétaire (docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json). Mois visites : ${besuchtText(suche.besucht)}.` };
    }

    // ------------------------------------------------------------
    //  ② IL N Y A PLUS DE SECONDE BRANCHE : FERMER NE SE JOUE PAS.
    //
    //  Jusqu au 23.09, ce geste fermait le mois OUVERT le plus recent puis le
    //  rouvrait, et appelait cela une remise en etat. La cible normale etait
    //  le mois de l HORLOGE — celui dans lequel la campagne ecrit encore.
    //  L aller-retour n est pas neutre : la cloture fait archiver
    //  « endgueltig » le livre du mois de CHAQUE Abteilung, avec numero et
    //  version au registre, et `#oeffnen` ne desarchive rien ; elle sonne
    //  deux cloches deterministes qu aucune reouverture n annule ; et si le
    //  mois etait deja clos, la refermer remplacerait sa photo par les
    //  chiffres du jour, effacerait sa note et perdrait son drapeau
    //  `erzwungen`. Un « refaire » qui ecrit des donnees neuves n est pas un
    //  retour.
    //
    //  Le predicat de recherche ci-dessus ne retient donc plus AUCUN mois
    //  fermable, et `abschlussSchliessenAusfuehren` a ete retire du fichier :
    //  on ne garde pas un outil de cloture dormant dans une recette que le
    //  conducteur rejoue. La seule branche qui ecrit est la REPARATION
    //  ci-dessus, qui ROUVRE.
    //
    //  Ce retour-ci n est atteignable que si `lohnMonatSuchen` rendait
    //  `ok: true` sans avoir pose `rolle` : on le dit plutot que de le taire.
    // ------------------------------------------------------------
    return { statut: "BLOCKED",
      lu: { monat: cle, lage, besucht: suche.besucht, horloge: jetzt, rolle, nichts_angefasst: true },
      grund: `le mois ${cle} a ete retenu par la recherche sans role reconnu (« ${rolle || "aucun"} ») : la recette s arrete plutot que de cliquer. Cette fonction ne ferme plus aucun mois — voir le motif de la recherche ci-dessus, points (a) (b) (c).` };
  },

  // ==========================================================
  //  S49 · Monat & Statistik › Monat wieder öffnen
  //
  //  La fiche : « Monat wieder öffnen » → motif OBLIGATOIRE (« Grund ist
  //  Pflicht ») → un point de restauration est pose AVANT d ecrire
  //  (`monatOeffnenSicherung`) → la PHOTO reste, les champs de fermeture sont
  //  remis a zero. La ligne « ↶ Stand vom … » est la trace de ce filet, et
  //  l ecran la rend : on la relit.
  //
  //  LA PORTE EST EN DEUX TEMPS, ET LE PREMIER EFFACE LE SECOND. Le `linkbtn`
  //  « Monat wieder öffnen » (MonatsAbschluss.jsx, le bloc rendu tant que
  //  `oeffnenOffen` est faux) ne fait que `setOeffnenOffen(true)` ; il
  //  DISPARAIT alors, et cede la place a un textarea de motif OBLIGATOIRE et
  //  a un bouton « Öffnen » `disabled={busy || !grund.trim()}`. Le second tour
  //  cherchait le seul lien : 2026-10 et 2026-09, laisses au second temps par
  //  le geste voisin, se sont lus « clos mais sans Monat wieder öffnen »,
  //  c est-a-dire « ce profil n a pas le droit » — un verdict faux sur un
  //  droit qu il a. On accepte donc les DEUX temps (`oeffnenKnopf` OU
  //  `oeffnenFormular`).
  //
  //  ------------------------------------------------------------
  //  23.09.2026 — « ROUVRIR PUIS REFERMER » N EST PAS UNE REMISE EN ETAT,
  //  ET CE GESTE NE LE FERA PLUS.
  //
  //  CE QUE CETTE FONCTION FAISAIT ENCORE CE MATIN : elle prenait le mois clos
  //  le plus recent, QUEL QU IL SOIT, le rouvrait, puis le REFERMAIT « pour
  //  restaurer » — et rendait PASS. Or refermer n est pas un retour, c est une
  //  ecriture NEUVE par-dessus la precedente :
  //   · `MonatsAbschluss.jsx#schliessen` passe TOUJOURS
  //     `schnappschuss: schnappschuss({ monat, lohnRes, pruefung })` a la
  //     porte, et `abschluss/repository.js#schliessen` ecrit
  //     `schnappschuss: schnappschuss || (alt && alt.schnappschuss) || null` :
  //     l appelant APPORTE une photo, donc celle que la campagne avait figee —
  //     la seule contre laquelle `abweichungZumSchnappschuss` mesure l ecart —
  //     est REMPLACEE par les chiffres du jour, et l ecran dirait desormais
  //     « ✓ Unverändert seit dem Abschluss » a tous les lecteurs a venir ;
  //   · la meme ligne `notiz: notiz || null` efface la note de cloture, car cet
  //     appelant-la n en passe aucune ;
  //   · `erzwungen: !!erzwungen` perd le drapeau de cloture forcee (la
  //     reouverture l avait deja remis a `false`).
  //  Il n existe AUCUNE porte de retour pour ces trois pertes. Et ce meme
  //  fichier le savait : `chefin-monat-schliessen` refuse mot pour mot le meme
  //  aller-retour (chercher « ON NE ROUVRE JAMAIS UN MOIS CLOS DU MONDE ») et
  //  rend BLOCKED. Deux mesures pour la meme question dans un seul lot, c est
  //  une de trop.
  //
  //  CE QUI RESTE JOUABLE, ET C EST LE SEUL CAS : LE MOIS DE L HORLOGE TROUVE
  //  CLOS AVEC LA SIGNATURE D UNE CLOTURE FORCEE. La campagne ECRIT encore
  //  dans ce mois-la (quatorze jours joues jusqu au 07.10) ; l y trouver clos,
  //  avec le « ⚠ Beim Schließen waren noch N Punkte offen » que seul
  //  « 🔒 Trotzdem schließen » laisse, c est y lire le depot d une recette, pas
  //  un fait du monde. Le rouvrir REND l etat que la campagne connaissait : la
  //  reouverture garde la photo (`abschluss/repository.js#oeffnen`, la ligne
  //  de commentaire « La photo RESTE »), pose un point de restauration avant
  //  d ecrire, et rend au lauf les ecritures datees de ce mois. On ne le
  //  referme donc JAMAIS — le refermer rendrait le verrou qu on vient de
  //  retirer.
  //
  //  TOUT AUTRE MOIS CLOS : BLOCKED, avec sa precondition nommee. Ce lot ne
  //  ferme pas un mois ouvert pour se fabriquer une cible (la fermeture
  //  verrouillerait le mois pour les autres lots du meme lauf), et il ne
  //  touche pas a une cloture dont il ne peut pas prouver qu elle est la
  //  sienne.
  //  ------------------------------------------------------------
  // ==========================================================
  "chefin-monat-oeffnen": async (page, o) => {
    const jetzt = await monatJetzt(page);
    // LE MEME CRITERE QUE `chefin-monat-schliessen`, MOT POUR MOT (chercher
    // `rolle = st.abschluss.erzwungen ? "unfall"` dans ce fichier) : deux
    // fonctions du meme lot ne peuvent pas juger la MEME question par deux
    // mesures differentes. Le mois de l HORLOGE trouve clos, avec la porte de
    // reouverture rendue, se rouvre — signature de cloture forcee ou non.
    //
    // 23.09.2026 — POURQUOI LA SIGNATURE N EST PLUS EXIGEE. Les DEUX boutons
    // de cloture commencent par « 🔒 » (chercher `🔒 {tt("Monat schließen")}`
    // et `🔒 {tt("Trotzdem schließen")}` dans MonatsAbschluss.jsx) : une
    // cloture posee par une recette sur un mois « bereit » ne laisse AUCUNE
    // signature. L exiger laissait le mois de l horloge verrouille pour tout
    // le balayage. Et rouvrir ne detruit rien : la porte pose d abord un
    // point de restauration et GARDE la photo de cloture.
    //
    // ET CETTE ANCRE TROUVE SOUVENT LA PLACE VIDE : `chefin-monat-schliessen`
    // la precede dans cette table et rouvre le meme mois au titre de la
    // reparation (regle : chaque ancre retire ce qu elle a pose). Les deux
    // savent le faire pour que le monde soit rendu meme si le conducteur
    // coupe le lot entre elles ; celle qui arrive apres rend BLOCKED, et le
    // dit.
    const suche = await lohnMonatSuchen(page, o, (st) => {
      if (!st.abschluss) return { ok: false, grund: "aucun panneau MonatsAbschluss" };
      if (!st.abschluss.geschlossen) return { ok: false, grund: "mois ouvert (📋) — rien a rouvrir" };
      if (!st.abschluss.rueckwegDa) {
        return { ok: false, grund: "clos, et le panneau n offre NI « Monat wieder öffnen » NI le formulaire de motif deja ouvert : le domaine « abschluss » ne porte pas ce profil (src/lib/roles.js, la ligne qui commence par `abschluss: { label:`)" };
      }
      if (st.monat !== jetzt) {
        return { ok: false, grund: `clos, et ce n est pas le mois de l horloge (${jetzt}) : sa cloture est un fait de la campagne. Le rouvrir obligerait a le refermer, et refermer ECRASE — photo de cloture remplacee par les chiffres du jour, notiz effacee, drapeau erzwungen perdu (abschluss/repository.js#schliessen) — sans aucune porte de retour` };
      }
      return { ok: true };
    });
    if (!suche.ok) {
      if (suche.grund) return { statut: "BLOCKED", lu: suche, grund: suche.grund };
      return { statut: "BLOCKED", lu: { besucht: suche.besucht, horloge: jetzt, nichts_angefasst: true },
        grund: `AUCUN MOIS N EST ROUVRABLE SANS DETRUIRE — ${besuchtText(suche.besucht)}. `
          + `PRECONDITION : le mois de l HORLOGE (${jetzt}) trouve 🔒 avec la porte de reouverture rendue. C est le SEUL mois clos qu on rouvre : la campagne y ecrit encore, et une recette de ce lot est la seule cause connue de sa cloture. `
          + `LE PLUS SOUVENT IL EST DEJA OUVERT, et c est le bon etat : \`chefin-monat-schliessen\` precede cette ancre dans la table et rouvre ce mois-la au titre de la reparation. `
          + `Tout autre mois clos appartient a la campagne : le rouvrir imposerait de le refermer, et refermer n est pas un retour — MonatsAbschluss.jsx#schliessen envoie TOUJOURS une photo neuve et abschluss/repository.js#schliessen l ecrit par-dessus (« schnappschuss: schnappschuss || (alt && alt.schnappschuss) »), la meme ligne remet « notiz » a null et « erzwungen » a la valeur du jour, et la cloture rearchive « endgueltig » le livre du mois de chaque Abteilung. `
          + `Et ce lot ne ferme AUCUN mois pour se fabriquer une cible : la fermeture verrouillerait toutes les ecritures du mois pour les autres lots du meme lauf. RIEN N A ETE TOUCHE.` };
    }
    const cle = suche.stand.monat;
    const lage = suche.stand.abschluss;

    const form = await abschlussFormularOeffnen(page);
    if (!form.ok) {
      return { statut: "BLOCKED", lu: { monat: cle, lage, besucht: suche.besucht, horloge: jetzt },
        grund: `le panneau de ${cle} clos n ouvre pas son formulaire de reouverture : ${form.grund}` };
    }
    const grund = MOTIF("Wiedereröffnung: der Monat war von einer Probe geschlossen worden und die Kampagne schreibt noch in ihn");
    const auf = await abschlussOeffnenAusfuehren(page, grund, { anker: "chefin-monat-oeffnen" });
    // LE DERNIER MOT EST CELUI DU PANNEAU, PAS CELUI DE LA FONCTION QUI VIENT
    // DE CLIQUER (lecon H) : on relit, et on ne declare rien.
    const endLage = await abschlussLage(page);
    const offen = !!(endLage && !endLage.geschlossen);

    const lu = {
      monat: cle, monatLabel: suche.stand.label, besucht: suche.besucht, motif: grund, horloge: jetzt,
      unfall_monat: true,
      vorher: { geschlossen: lage.geschlossen, chip: lage.chip, titel: lage.titel, erzwungen: lage.erzwungen },
      formular: form.wie, knopf: auf.knopf,
      nachher: auf.lage && { geschlossen: auf.lage.geschlossen, chip: auf.lage.chip, text: auf.lage.text.slice(0, 500) },
      nachher_endgueltig: endLage && { geschlossen: endLage.geschlossen, chip: endLage.chip },
      // Le filet automatique se DIT a l ecran : « ↶ Stand vom … ».
      sicherung: auf.lage ? !!auf.lage.sicherung : null,
      antwort_der_tuer: auf.antwort && auf.antwort.antwort, antwort_nach_s: auf.antwort && auf.antwort.nach_s,
      gewartet_s: auf.gewartet_s,
      cloture_forcee_gelesen: !!lage.erzwungen,
      wieder_geschlossen: { gespielt: false,
        warum: `${cle} est le mois de l HORLOGE : la campagne y ecrit encore (quatorze jours joues jusqu au 07.10), et une recette de ce lot est la seule cause connue de sa cloture${lage.erzwungen ? " — elle portait d ailleurs la signature d une cloture FORCEE" : " (aucune signature de cloture forcee : les deux boutons commencent par « 🔒 », la provenance ne se prouve pas a l ecran)"}. Le refermer rendrait au lauf le verrou qu on vient de lui retirer — ET refermer n est pas un retour : la photo de cloture serait remplacee par les chiffres du jour, la notiz repartirait a null, le drapeau erzwungen serait perdu (abschluss/repository.js#schliessen), et le livre du mois de chaque Abteilung serait rearchive « endgueltig » (dokumentationRepository.monatArchivieren).` },
      // Ici, « remettre en etat » VEUT DIRE rouvrir : la campagne avait laisse
      // ce mois OUVERT, c est une recette qui l avait ferme.
      wiederhergestellt: offen,
      bewusst_offen_gelassen: `${cle} reste OUVERT apres ce geste, et c est l etat que la campagne lui connaissait : elle ecrit encore dedans, et les autres lots du lauf (Kraftstoff-Abzug, Storno du materiel, Durchführung, Unterkunft) y ecrivent aussi.`,
      rest: `${cle} garde sa photo de cloture (abschluss/repository.js#oeffnen, la ligne de commentaire « La photo RESTE ») et porte desormais une ligne de reouverture et un point de restauration ; le journal est en ajout seul. Sa Dokumentation avait ete archivee par la cloture (abschluss/repository.js#schliessen) : la reouverture ne la desarchive pas.`,
    };

    if (!offen) {
      return { statut: auf.antwort && auf.antwort.refus ? "BLOCKED" : "FAIL", lu,
        grund: `${cle} n a pas pu etre rouvert : ${auf.grund || "le panneau porte toujours 🔒"}`
          + (endLage ? "" : " (et le panneau MonatsAbschluss ne se rend plus du tout : l etat n a meme pas pu etre relu)")
          + `. LE MOIS ${cle} RESTE CLOS alors qu il est le mois de l HORLOGE : toutes les ecritures datees de ${cle} sont verrouillees pour les autres lots du lauf. Le pupitre doit le rouvrir a la main (Lohn (automatisch) › Lohn-Monat › MONATSABSCHLUSS › « Monat wieder öffnen », puis un motif, puis « Öffnen »).` };
    }
    if (auf.antwort && auf.antwort.refus) {
      return { statut: "FAIL", lu,
        grund: `le panneau de ${cle} se relit 📋, MAIS LA PORTE AVAIT CITE UN REFUS : « ${auf.antwort.refus} ». Les deux lectures se contredisent, et ce lot ne tranche pas un doute en vert. Le pupitre doit verifier l etat de ${cle} a la main (Lohn (automatisch) › Lohn-Monat › MONATSABSCHLUSS).` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S49 · Stammdaten › Schreibrechte — regler la matrice des droits
  //
  //  La fiche : Stammdaten → section SCHREIBRECHTE → une case a cocher par
  //  profil × domaine ; `rechteSetzen` passe par `schreibRechteFehler` AVANT
  //  d ecrire, et le bouton « Standard » de la ligne rend le domaine a la
  //  regle du Wortlaut. L Administrator (et tout profil `unentziehbar`) a sa
  //  case DESACTIVEE : on ne la touche pas.
  //
  //  LE GESTE, ET SON RETOUR. On choisit une ligne QUI N A PAS ENCORE DE
  //  SURCHARGE (aucun bouton « Standard » dans sa derniere cellule), on AJOUTE
  //  un profil (on n en retire jamais : retirer ferme une porte a un autre lot
  //  du meme lauf), on relit que la case est cochee ET que le bouton
  //  « Standard » a paru — c est lui qui PROUVE que la matrice porte desormais
  //  une surcharge. Puis on clique « Standard », et on relit que la case est
  //  redevenue ce qu elle etait et que le bouton a disparu.
  //
  //  ET LE STATUT DEPEND DE CE RETOUR. Une case cochee qui reste cochee n est
  //  pas un detail : « Ein Haken ersetzt die Standard-Liste dieses Bereichs »
  //  — la surcharge REMPLACE la regle du Wortlaut pour ce domaine, et tous les
  //  gestes de refus de droit joues ensuite mesureraient une matrice truquee.
  // ==========================================================
  "chefin-schreibrechte": async (page, o) => {
    const nav = await zuAnsicht(page, o, "VERWALTUNG", "Stammdaten", "stamm");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    // La table des droits : trois colonnes, une case par profil, vingt et un
    // domaines. On la reconnait a sa FORME, jamais a son titre traduit.
    const matrix = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = [...document.querySelectorAll("table.tbl")].find((x) =>
        x.querySelectorAll("tbody tr").length >= 10
        && x.querySelectorAll('tbody tr input[type="checkbox"]').length >= 30);
      if (!t) return null;
      const sec = t.closest(".sec");
      return {
        titel: sec ? n((sec.querySelector(".sec-t") || {}).innerText || "") : "",
        zeilen: [...t.querySelectorAll("tbody tr")].map((tr, i) => {
          const tds = [...tr.querySelectorAll("td")];
          return {
            i,
            bereich: n((tds[0] || {}).innerText || ""),
            eigen: !!(tds[2] && tds[2].querySelector("button.linkbtn")),
            kaesten: [...tr.querySelectorAll('input[type="checkbox"]')].map((c, j) => ({
              j,
              rolle: n((c.closest("label") || {}).innerText || ""),
              an: !!c.checked,
              gesperrt: !!c.disabled,
            })),
          };
        }),
      };
    });

    const vorher = await matrix();
    if (!vorher) {
      return { statut: "BLOCKED", lu: { sektionen: await sektionsTitel(page) },
        grund: "l ecran Stammdaten ne rend aucune table de droits (aucune table.tbl avec au moins 10 lignes et 30 cases a cocher) : la section SCHREIBRECHTE n apparait que si darfRegelnAendern, elle est donc refusee a ce profil" };
    }
    const ziel = vorher.zeilen.find((z) => !z.eigen && z.kaesten.some((k) => !k.an && !k.gesperrt));
    if (!ziel) {
      return { statut: "BLOCKED", lu: { titel: vorher.titel, zeilen: vorher.zeilen.map((z) => ({ bereich: z.bereich, eigen: z.eigen })) },
        grund: "aucun domaine ne reunit les deux conditions du geste sans risque : etre encore au STANDARD (pas de bouton « Standard » dans sa ligne, donc retour exact possible) et offrir une case libre et non verrouillee" };
    }
    const kasten = ziel.kaesten.find((k) => !k.an && !k.gesperrt);

    // ------------------------------------------------------------
    //  23.09.2026 — LA PORTE DE RETOUR, CONSTATEE AVANT (regle 2).
    //
    //  Cocher une case ECRASE la regle du Wortlaut pour ce domaine (« Ein
    //  Haken ersetzt die Standard-Liste dieses Bereichs ») : c est un geste de
    //  la famille visee par la regle 2. Le bouton « Standard » qui la rend
    //  n existe pas encore sur la ligne choisie — on la choisit justement sans
    //  surcharge, pour que le retour soit EXACT — mais l ecran dit deja qu il
    //  existera : dans App.jsx, la section « SCHREIBRECHTE — WER DARF IN
    //  WELCHEM BEREICH SCHREIBEN » est rendue tout entiere sous
    //  `darfRegelnAendern`, et la troisieme cellule de chaque ligne porte
    //  `{eigen && <button className="linkbtn" onClick={() => rechteStandard(b)}>`.
    //  Une case COCHABLE (non `disabled`, donc hors `unentziehbar`) dans cette
    //  section prouve donc `darfRegelnAendern`, et le bouton paraitra des que
    //  la ligne aura sa surcharge. Quand une AUTRE ligne porte deja son
    //  « Standard », c est la porte elle-meme qui est sous les yeux.
    //
    //  ET LE RANG EST STABLE ICI, contrairement au reste du lot : les lignes
    //  viennent de `Object.keys(SCHREIB_BEREICHE).map(b => ...)`, une liste
    //  CONSTANTE. Cocher une case ne retire ni ne reordonne aucune ligne, et
    //  la relecture croise de toute facon le domaine par son libelle.
    // ------------------------------------------------------------
    const zeugeEigen = vorher.zeilen.find((z) => z.eigen);
    const rueckweg = {
      da: true,
      wie: zeugeEigen
        ? `la ligne « ${zeugeEigen.bereich} », qui porte deja une surcharge, offre son bouton « Standard » : la porte de retour est rendue et active a l ecran`
        : `la case « ${kasten.rolle} » de « ${ziel.bereich} » est cochable (non disabled) dans la section SCHREIBRECHTE, que App.jsx ne rend qu entiere sous « darfRegelnAendern » ; la troisieme cellule de chaque ligne porte « {eigen && <button className="linkbtn" onClick={() => rechteStandard(b)}> » — le bouton « Standard » paraitra donc des que la ligne aura sa surcharge`,
      zeuge: zeugeEigen ? zeugeEigen.bereich : null,
    };

    // ------------------------------------------------------------
    //  23.09.2026 — L IDENTITE SE RELIT DANS LE MEME `evaluate` QUE LE CLIC
    //  (regle 2). Le rang des lignes vient bien d une liste CONSTANTE, mais
    //  une garantie qui repose sur la lecture d un fichier de src/ n est pas
    //  une mesure : la seule preuve qui vaille est celle que l ecran rend au
    //  moment ou l on agit. On croise donc le LIBELLE du domaine (tds[0]) et
    //  celui de la case (son <label>) avant de toucher quoi que ce soit, et
    //  a chaque relecture. Ces libelles servent d IDENTITE entre deux
    //  lectures de la MEME page dans la MEME langue, jamais de verdict : la
    //  regle 3 reste entiere.
    // ------------------------------------------------------------
    const zelle = (i, j, bereich, rolle) => page.evaluate(({ i, j, bereich, rolle }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = [...document.querySelectorAll("table.tbl")].find((x) =>
        x.querySelectorAll("tbody tr").length >= 10
        && x.querySelectorAll('tbody tr input[type="checkbox"]').length >= 30);
      const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
      if (!tr) return { ok: false, grund: `la ligne de rang ${i} a disparu de la matrice des droits` };
      const tds = [...tr.querySelectorAll("td")];
      const gelesen = n((tds[0] || {}).innerText || "");
      if (gelesen !== bereich) return { ok: false, grund: `la ligne de rang ${i} porte « ${gelesen} » et non « ${bereich} » : la matrice a bouge entre la lecture et le geste` };
      const c = [...tr.querySelectorAll('input[type="checkbox"]')][j];
      if (!c) return { ok: false, grund: `la case de rang ${j} a disparu de la ligne « ${bereich} »` };
      const cr = n((c.closest("label") || {}).innerText || "");
      if (cr !== rolle) return { ok: false, grund: `la case de rang ${j} de « ${bereich} » porte « ${cr} » et non « ${rolle} »` };
      return { ok: true, an: !!c.checked, gesperrt: !!c.disabled,
        eigen: !!(tds[2] && tds[2].querySelector("button.linkbtn")) };
    }, { i, j, bereich, rolle });

    const kastenKlick = (i, j, bereich, rolle) => page.evaluate(({ i, j, bereich, rolle }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = [...document.querySelectorAll("table.tbl")].find((x) =>
        x.querySelectorAll("tbody tr").length >= 10
        && x.querySelectorAll('tbody tr input[type="checkbox"]').length >= 30);
      const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
      if (!tr) return { ok: false, grund: `la ligne de rang ${i} a disparu de la matrice des droits` };
      const gelesen = n(((([...tr.querySelectorAll("td")])[0]) || {}).innerText || "");
      if (gelesen !== bereich) return { ok: false, grund: `la ligne de rang ${i} porte « ${gelesen} » et non « ${bereich} » : la matrice a bouge entre la lecture et le clic, RIEN N A ETE COCHE` };
      const c = [...tr.querySelectorAll('input[type="checkbox"]')][j];
      if (!c) return { ok: false, grund: `la case de rang ${j} a disparu de la ligne « ${bereich} »` };
      const cr = n((c.closest("label") || {}).innerText || "");
      if (cr !== rolle) return { ok: false, grund: `la case de rang ${j} de « ${bereich} » porte « ${cr} » et non « ${rolle} » : RIEN N A ETE COCHE` };
      if (c.disabled) return { ok: false, grund: `la case « ${rolle} » de « ${bereich} » s est verrouillee entre la lecture et le clic` };
      c.scrollIntoView({ block: "center", behavior: "instant" }); c.click();
      return { ok: true };
    }, { i, j, bereich, rolle });

    const t0 = await toasts(page);
    const klick = await kastenKlick(ziel.i, kasten.j, ziel.bereich, kasten.rolle);
    if (!klick.ok) {
      return { statut: "BLOCKED", lu: { bereich: ziel.bereich, rolle: kasten.rolle }, grund: `${klick.grund}. La matrice est intacte.` };
    }
    const posee = await aufFaktWarten(page, async () => {
      const m = await zelle(ziel.i, kasten.j, ziel.bereich, kasten.rolle);
      return m.ok && m.an && m.eigen ? m : null;
    }, 45, 1000);
    const neu = await neuerToast(page, t0, 5);
    // Et la ligne du rapport se retrouve par son LIBELLE, pas par son rang.
    const zwischen = ((await matrix()) || { zeilen: [] }).zeilen.find((z) => z.bereich === ziel.bereich) || null;

    if (!posee.ok) {
      const fehler = neu.filter((t) => t.typ !== "").map((t) => `${t.typ}: ${t.text}`).join(" · ");
      return { statut: fehler ? "BLOCKED" : "FAIL",
        lu: { bereich: ziel.bereich, rolle: kasten.rolle, nachher: zwischen, toasts: neu, gewartet_s: posee.sekunden },
        grund: fehler
          ? `la matrice a refuse l ajout de « ${kasten.rolle} » sur « ${ziel.bereich} » : ${fehler}`
          : `la case « ${kasten.rolle} » du domaine « ${ziel.bereich} » n est pas cochee ou le bouton « Standard » n a pas paru apres ${posee.sekunden} s — sans lui, rien ne prouve qu une surcharge a ete ecrite` };
    }

    // Retour au standard : le bouton de la ligne, celui-la meme que la fiche
    // nomme — et la ligne se reconnait par son LIBELLE dans le meme evaluate.
    const retour = await page.evaluate(({ i, bereich }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = [...document.querySelectorAll("table.tbl")].find((x) =>
        x.querySelectorAll("tbody tr").length >= 10
        && x.querySelectorAll('tbody tr input[type="checkbox"]').length >= 30);
      const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
      if (!tr) return { ok: false, grund: `la ligne de rang ${i} a disparu de la matrice des droits` };
      const tds = [...tr.querySelectorAll("td")];
      const gelesen = n((tds[0] || {}).innerText || "");
      if (gelesen !== bereich) return { ok: false, grund: `la ligne de rang ${i} porte « ${gelesen} » et non « ${bereich} » : le bouton « Standard » n a PAS ete clique` };
      const b = tds[2] ? tds[2].querySelector("button.linkbtn") : null;
      if (!b) return { ok: false, grund: `la ligne « ${bereich} » n offre aucun bouton « Standard » (troisieme cellule, button.linkbtn)` };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, { i: ziel.i, bereich: ziel.bereich });
    let zurueck = { ok: false, grund: retour.grund || "le bouton « Standard » n a pas ete trouve apres l ajout" };
    if (retour.ok) {
      const r = await aufFaktWarten(page, async () => {
        const m = await zelle(ziel.i, kasten.j, ziel.bereich, kasten.rolle);
        return m.ok && !m.an && !m.eigen ? m : null;
      }, 45, 1000);
      // Sous le balayage une ecriture met une a trois minutes : on ne declare
      // pas le retour manque avant d avoir attendu la file et relu.
      if (!r.ok) {
        await schreibungenAbwarten(page, 240);
        const r2 = await aufFaktWarten(page, async () => {
          const m = await zelle(ziel.i, kasten.j, ziel.bereich, kasten.rolle);
          return m.ok && !m.an && !m.eigen ? m : null;
        }, 60, 1500);
        zurueck = { ok: !!r2.ok, lu: r2.wert, gewartet_s: r.sekunden + r2.sekunden, schreibungen_abgewartet: true,
          grund: r2.ok ? null : "la case reste cochee ou le bouton « Standard » est reste, file d ecritures attendue comprise" };
      } else {
        zurueck = { ok: true, lu: r.wert, gewartet_s: r.sekunden };
      }
    }
    await schreibungenAbwarten(page, 45);

    const lu = {
      matrix_titel: vorher.titel,
      bereich: ziel.bereich, rolle_hinzugefuegt: kasten.rolle,
      rueckweg_vorher_geprueft: rueckweg,
      vorher: { an: kasten.an, eigen: ziel.eigen },
      nachher: { an: posee.wert.an, eigen: posee.wert.eigen, rollen: zwischen && zwischen.kaesten.filter((k) => k.an).map((k) => k.rolle) },
      standard_zurueck: zurueck,
      wiederhergestellt: !!zurueck.ok,
      toasts: neu,
    };
    if (!zurueck.ok) {
      return { statut: "FAIL", lu,
        grund: `la surcharge a bien ete ecrite et relue, MAIS LA LIGNE N EST PAS REVENUE AU STANDARD : ${zurueck.grund || "la case reste cochee ou le bouton « Standard » est reste"}. LE DOMAINE « ${ziel.bereich} » PORTE DESORMAIS UNE LISTE EXPLICITE QUI REMPLACE LA REGLE DU WORTLAUT, avec « ${kasten.rolle} » ajoute : tout geste de refus de droit joue ensuite sur ce domaine mesurera une matrice truquee. Le pupitre doit cliquer « Standard » sur la ligne « ${ziel.bereich} » (Stammdaten › SCHREIBRECHTE).` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S50 · Material-QR › Administrator-Werkzeuge (Storno, Suppression, Audit)
  //
  //  La fiche : onglet « 🕓 Journal » → panneau « Administrator-Werkzeuge »
  //  VISIBLE SI istAdmin(drole) — vrai pour master ET chefin depuis la
  //  correction du 21.08 (n°304) — puis « ↩ Storno » sur une ligne, OU « 🗑 »
  //  pour l effacer.
  //
  //  ON JOUE LE STORNO, PAS LA SUPPRESSION. Le « 🗑 » efface une ligne du
  //  journal sans retour, et le bouton rouge du panneau remet tout le tableau
  //  de bord Material a zero : ni l un ni l autre ne se defait. Le Storno, si
  //  — « ↺ Storno aufheben » vit deux boutons plus loin.
  //
  //  LA LIGNE NE S ADRESSE PLUS PAR SON RANG. `material/repository.js`
  //  l.955-958 n ecrit pas seulement `storniert: true` : il AJOUTE un
  //  mouvement de retour horodate `new Date()`, et `MaterialVerfolgung.jsx`
  //  l.343 trie le journal du plus recent au plus ancien. La ligne neuve se
  //  pose EN TETE et tous les index glissent de +1 : `tbody tr[i]` designait
  //  alors la VOISINE. Ou bien la sonde attendait 60 s pour rien en laissant
  //  une Ausgabe du monde stornee sans retour, ou bien la voisine portait deja
  //  `.mv-storno` — la campagne en a — et le « ↺ » levait le Storno de CETTE
  //  voisine, un Storno du monde que personne n avait le droit de defaire.
  //  La ligne se retrouve donc par une SIGNATURE de son contenu, unique, et le
  //  statut depend de la levee du Storno.
  //
  //  ------------------------------------------------------------
  //  LA PORTE DE RETOUR SE CONSTATE AVANT DE POSER (lecon G).
  //
  //  CE QUI A ETE CASSE LE 17.09 : le Storno a ete pose sur l Ausgabe
  //  « VT2609 ATWS-Set · 07.10.2026 10:08 », relu, et n a JAMAIS pu etre leve.
  //  Le materiel est reste compte au Lager alors qu il est sur la Baustelle,
  //  et le motif accusait un droit manquant — a tort.
  //
  //  LA CAUSE EST UNE ASYMETRIE DE L APPLICATION, et elle se greppe :
  //  `material/repository.js#stornoAufheben` garde son geste par
  //  `monatSperrePruefen(alt.storniertTs || alt.ts, "Storno aufheben")`, tandis
  //  que `material/repository.js#ausgabeStornieren` n a AUCUN garde de mois.
  //  Poser un Storno pendant que le mois de l horloge est clos, c est poser un
  //  Storno SANS RETOUR. Et le mois etait clos par le geste precedent du MEME
  //  lot (`chefin-monat-schliessen`).
  //
  //  `storniertTs` est pose a `new Date()` par `ausgabeStornieren` : le mois
  //  qui compte est donc celui de l HORLOGE, pas celui de l Ausgabe visee. Ce
  //  geste commence donc par aller LIRE ce mois-la sur le panneau qui le porte
  //  (Lohn-Monat › MONATSABSCHLUSS). Il ne touche a rien : il navigue, il lit,
  //  il revient. Un mois clos, ou un mois illisible, rend BLOCKED en le
  //  nommant — on ne pose rien dont on ne sache defaire.
  //  ------------------------------------------------------------
  // ==========================================================
  "chefin-material-admin": async (page, o) => {
    // ① LA PORTE DE RETOUR, AVANT TOUT LE RESTE.
    const jetzt = await monatJetzt(page);
    const monat = await monatZustandLesen(page, o, jetzt);
    if (!monat.ok) {
      return { statut: "BLOCKED", lu: { horloge: jetzt, monat },
        grund: `la porte de retour du Storno n a pas pu etre CONSTATEE avant de poser : ${monat.grund}. `
          + `« ↺ Storno aufheben » passe par monatSperrePruefen(storniertTs) (material/repository.js#stornoAufheben) alors que le Storno lui-meme n a aucun garde de mois (#ausgabeStornieren) : tant que l etat du mois ${jetzt} n est pas lu, poser un Storno peut le poser SANS RETOUR. Rien n a ete touche.` };
    }
    if (monat.geschlossen) {
      return { statut: "BLOCKED", lu: { horloge: jetzt, monat },
        grund: `PRECONDITION DU MONDE : le mois de l horloge ${jetzt} est CLOS (🔒${monat.chip ? ` · « ${monat.chip} »` : ""}). `
          + `Le Storno d une Ausgabe n a aucun garde de mois (material/repository.js#ausgabeStornieren), mais sa levee en a un — `
          + `monatSperrePruefen(alt.storniertTs || alt.ts, "Storno aufheben") dans #stornoAufheben — et storniertTs serait date de ${jetzt}. `
          + `Poser le Storno maintenant le poserait SANS RETOUR, et le materiel resterait compte au Lager alors qu il est sur la Baustelle : c est exactement ce qui a ete casse le 17.09. RIEN N A ETE POSE. `
          + `LE GESTE QUI LEVE CETTE PRECONDITION : « chefin-monat-schliessen » et « chefin-monat-oeffnen » de ce meme lot rouvrent le mois de l HORLOGE des qu ils le trouvent clos avec sa porte de reouverture rendue — les deux le font, pour que le verrou tombe meme si le conducteur coupe le lot entre elles. Ils passent tous deux AVANT cette ancre dans la table, donc si le mois est encore clos ici, c est que leur reouverture a echoue : leur propre motif le dit. Sinon le pupitre tranche a la main (Lohn (automatisch) › Lohn-Monat › MONATSABSCHLUSS › « Monat wieder öffnen », motif obligatoire, puis « Öffnen »)${monat.rueckwegDa ? "" : " — et le panneau n offre AUCUNE porte de reouverture a ce profil, il faut donc un profil qui porte le domaine « abschluss »"}.` };
    }

    const nav = await zuAnsicht(page, o, "PLANUNG", "Material-QR", "matverfolgung");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv, horloge: jetzt, monat }, grund: nav.grund };

    // L onglet Journal : son pictogramme 🕓 ne se traduit pas.
    const reiter = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const bs = [...document.querySelectorAll(".plan-toolbar .seg2 button")];
      const b = bs.find((x) => n(x.innerText).startsWith("🕓"));
      if (!b) return { ok: false, reiter: bs.map((x) => n(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText), reiter: bs.map((x) => n(x.innerText)) };
    });
    if (!reiter.ok) {
      return { statut: "BLOCKED", lu: reiter, grund: `l ecran Material-QR n offre aucun onglet « 🕓 Journal » — onglets lus : ${(reiter.reiter || []).join(" · ")}` };
    }
    await warten(1800);

    // La SIGNATURE d une ligne : ce que le Storno NE change pas. Il ajoute le
    // jeton `.mv-storno` dans la cellule Aktion — on ne met donc pas le texte
    // de l Aktion dans la signature, seulement son pictogramme de tete.
    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector("table.tbl.mv-journal");
      const panneau = [...document.querySelectorAll(".mat-admin-danger")];
      const audit = [...document.querySelectorAll("details.hint")].find((d) => /\(\d+\)/.test(n((d.querySelector("summary") || {}).innerText || "")));
      return {
        werkzeuge: panneau.length ? n(panneau[0].innerText).slice(0, 300) : null,
        audit_summary: audit ? n(audit.querySelector("summary").innerText) : null,
        audit_offen: audit ? !!audit.open : null,
        zeilen: t ? [...t.querySelectorAll("tbody tr")].map((tr, i) => {
          const tds = [...tr.querySelectorAll("td")];
          const akt = tds[tds.length - 1];
          const feld = (k) => n((tds[k] || {}).innerText || "");
          const aktion = feld(1);
          return {
            i,
            klassen: [...tr.classList].join(" "),
            storniert: tr.classList.contains("storniert") || !!tr.querySelector(".mv-storno"),
            fehlgeschlagen: tr.classList.contains("fehlgeschlagen"),
            wann: feld(0), aktion,
            piktogramm: aktion.slice(0, 1),
            material: feld(2), menge: feld(3), baustelle: feld(4), empfaenger: feld(5),
            sig: [feld(0), aktion.slice(0, 1), feld(2), feld(3), feld(4), feld(5)].join(" ⟂ "),
            knoepfe: akt ? [...akt.querySelectorAll("button.linkbtn")].filter((b) => !b.disabled).map((b) => n(b.innerText)) : [],
          };
        }) : null,
      };
    });

    const vorher = await lesen();
    if (!vorher.werkzeuge) {
      return { statut: "BLOCKED", lu: { sektionen: await sektionsTitel(page), journal_zeilen: vorher.zeilen ? vorher.zeilen.length : 0 },
        grund: "le panneau « 🔐 Administrator-Werkzeuge » (.mat-admin-danger) n est pas rendu sous ce profil : istAdmin(drole) vaut faux pour la Geschäftsführung, ce que le n°304 avait justement corrige" };
    }
    if (!vorher.zeilen || !vorher.zeilen.length) {
      return { statut: "BLOCKED", lu: vorher, grund: "le Journal des mouvements de materiel est vide (aucune ligne de table.tbl.mv-journal) : il n y a rien a stornier" };
    }

    // Une Ausgabe (➡) encore vive, qui offre le Storno (↩), ET dont la
    // signature est UNIQUE : deux lignes jumelles ne se distinguent plus une
    // fois le Journal redecale par le mouvement de retour.
    const kandidaten = vorher.zeilen.filter((z) => !z.storniert && !z.fehlgeschlagen
      && z.aktion.startsWith("➡") && z.knoepfe.some((k) => k.startsWith("↩"))
      && vorher.zeilen.filter((x) => x.sig === z.sig).length === 1);
    if (!kandidaten.length) {
      return { statut: "BLOCKED",
        lu: { werkzeuge: vorher.werkzeuge, zeilen: vorher.zeilen.slice(0, 12) },
        grund: `aucune ligne « ➡ Ausgabe » vive du Journal n offre le bouton « ↩ Storno » avec une signature unique (${vorher.zeilen.length} ligne(s) lues) : tout est deja storniert, fehlgeschlagen, rentre au Lager, ou porte une signature partagee par une ligne jumelle` };
    }

    /** Clic sur la ligne retrouvee par sa SIGNATURE, jamais par son rang. */
    const stornoKlick = (sig, prefixe) => page.evaluate(({ sig, prefixe }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector("table.tbl.mv-journal");
      if (!t) return { ok: false, grund: "le Journal (table.tbl.mv-journal) a disparu de l ecran" };
      const trs = [...t.querySelectorAll("tbody tr")].filter((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const f = (k) => n((tds[k] || {}).innerText || "");
        return [f(0), f(1).slice(0, 1), f(2), f(3), f(4), f(5)].join(" ⟂ ") === sig;
      });
      if (!trs.length) return { ok: false, grund: `la ligne « ${sig} » a disparu du Journal` };
      if (trs.length > 1) return { ok: false, grund: `${trs.length} lignes du Journal portent la signature « ${sig} »` };
      const tds = [...trs[0].querySelectorAll("td")];
      const akt = tds[tds.length - 1];
      const b = akt ? [...akt.querySelectorAll("button.linkbtn")].find((x) => !x.disabled && n(x.innerText).startsWith(prefixe)) : null;
      if (!b) return { ok: false, grund: `la ligne ne porte aucun bouton actif commencant par « ${prefixe} »`, gesehen: akt ? [...akt.querySelectorAll("button")].map((x) => n(x.innerText)) : [] };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, label: n(b.innerText) };
    }, { sig, prefixe });

    const zeileVon = (sig) => page.evaluate((sig) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector("table.tbl.mv-journal");
      const trs = t ? [...t.querySelectorAll("tbody tr")].filter((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const f = (k) => n((tds[k] || {}).innerText || "");
        return [f(0), f(1).slice(0, 1), f(2), f(3), f(4), f(5)].join(" ⟂ ") === sig;
      }) : [];
      if (trs.length !== 1) return null;
      return { klassen: [...trs[0].classList].join(" "), chip: !!trs[0].querySelector(".mv-storno") };
    }, sig);

    // Le bouton peut refuser AVANT la question (« Nichts mehr draußen ») : on
    // essaie les candidats l un apres l autre, jusqu a ce qu une boite s ouvre.
    //
    //  23.09.2026 — ET ON NE CLIQUE JAMAIS PAR-DESSUS UNE QUESTION OUVERTE.
    //  Cinq secondes d attente sous le balayage, c est peu : une boite nee en
    //  retard restait ouverte, le candidat SUIVANT etait clique, et le `oui`
    //  donne plus bas confirmait alors le Storno du candidat PRECEDENT pendant
    //  que la recette croyait viser l autre — un Storno pose sur une ligne que
    //  personne n irait lever. On laisse donc 12 s a la boite, et toute boite
    //  trouvee ouverte est FERMEE par « Abbrechen » avant le coup suivant.
    let ziel = null; const refus = [];
    for (const k of kandidaten.slice(0, 5)) {
      if (await frageDa(page)) { await frageNein(page); await warten(500); }
      const t0 = await toasts(page);
      const c = await stornoKlick(k.sig, "↩");
      if (!c.ok) { refus.push({ zeile: k.material, grund: c.grund }); continue; }
      if ((await aufFaktWarten(page, frageDa, 12, 300)).ok) { ziel = k; break; }
      refus.push({ zeile: k.material, toasts: await neuerToast(page, t0, 3) });
      if (await frageDa(page)) { await frageNein(page); await warten(500); }
    }
    if (!ziel) {
      return { statut: "BLOCKED", lu: { werkzeuge: vorher.werkzeuge, versuche: refus },
        grund: `aucun des ${Math.min(5, kandidaten.length)} boutons « ↩ Storno » essayes n a ouvert sa question : la porte refuse avant (rien ne serait rendu au Lager)` };
    }

    // La guette est armee AVANT la confirmation (lecon B) : le mot de la porte
    // vit 2600 ms et la relecture qui suit le mangeait.
    const marke = await toastWache(page);
    const f = await frageJa(page, { anker: "chefin-material-admin",
      eingabe: MOTIF("Storno zur Prüfung der Administrator-Werkzeuge — wird sofort wieder aufgehoben") });
    if (!f.ok) {
      // 23.09.2026 — DEUX FAUTES DANS UNE SEULE LIGNE DE SORTIE.
      //  ① LA BOITE RESTAIT OUVERTE. La boucle des candidats ci-dessus appelle
      //     `frageNein` avant et apres chaque coup precisement pour ne jamais
      //     cliquer par-dessus une question ouverte — mais cette sortie-la
      //     partait sans fermer. Le geste SUIVANT du lauf heritait alors d un
      //     « Diese Ausgabe wirklich stornieren? » ouvert, et son premier
      //     « oui » confirmait le Storno de CETTE ligne-ci. C est la 10e forme
      //     du faux vert, en pire.
      //  ② `wiederhergestellt: true` ETAIT DECLARE. On le RELIT sur la ligne
      //     (lecon H) : `zeileVon` est sous la main, et un Storno peut fort
      //     bien etre parti quand la boite a ete confirmee puis perdue.
      await frageNein(page);
      const l = await zeileVon(ziel.sig);
      const intakt = !!(l && !l.chip);
      return { statut: intakt ? "BLOCKED" : "FAIL",
        lu: { horloge: jetzt, monat, ziel, frage: f.frage, zeile_jetzt: l, wiederhergestellt: intakt },
        grund: `la question « Diese Ausgabe wirklich stornieren? » n a pas pu etre confirmee : ${f.grund}`
          + (intakt
            ? " — la boite a ete refermee par « Abbrechen » et la ligne se relit SANS le jeton .mv-storno : rien n a ete pose."
            : ` — ET LA LIGNE NE SE RELIT PAS INTACTE (${l ? "elle porte le jeton .mv-storno" : "sa signature ne se retrouve plus dans le Journal"}) : l AUSGABE « ${ziel.material} · ${ziel.menge} · ${ziel.baustelle} · ${ziel.empfaenger} » DU ${ziel.wann} EST PEUT-ETRE STORNEE, et le materiel compte au Lager alors qu il est sur la Baustelle. Le pupitre doit verifier cette ligne et, si elle porte le Storno, cliquer « ↺ Storno aufheben » (Material-QR › 🕓 Journal).`) };
    }

    const antwortStorno = await antwortAbwarten(page, marke);
    const storniert = await aufFaktWarten(page, async () => {
      const l = await zeileVon(ziel.sig);
      return l && l.chip ? l : null;
    }, 180, 1500);
    const neuStorno = antwortStorno.toasts;
    // UN REFUS CITE : la porte n a rien ecrit, la ligne est intacte.
    if (!storniert.ok && antwortStorno.refus) {
      // Le drapeau se DERIVE de la ligne relue, il ne se declare pas : un refus
      // cite dit que la porte a rendu la main, pas que la ligne est intacte.
      const lRefus = await zeileVon(ziel.sig);
      const intaktRefus = !!(lRefus && !lRefus.chip);
      return { statut: intaktRefus ? "BLOCKED" : "FAIL",
        lu: { horloge: jetzt, monat, ziel, toasts: neuStorno, gewartet_s: storniert.sekunden,
          zeile_jetzt: lRefus, wiederhergestellt: intaktRefus },
        grund: `la porte a refuse le Storno : « ${antwortStorno.refus} »`
          + (intaktRefus
            ? ` — la ligne « ${ziel.material} · ${ziel.baustelle} » (${ziel.wann}) se relit SANS le jeton .mv-storno : elle n a pas bouge`
            : ` — MAIS LA LIGNE « ${ziel.material} · ${ziel.menge} · ${ziel.baustelle} · ${ziel.empfaenger} » DU ${ziel.wann} NE SE RELIT PAS INTACTE (${lRefus ? "elle porte le jeton .mv-storno" : "sa signature ne se retrouve plus dans le Journal"}) : le refus et l ecran se contredisent, le materiel est peut-etre compte au Lager alors qu il est sur la Baustelle. Le pupitre doit cliquer « ↺ Storno aufheben » sur cette ligne (Material-QR › 🕓 Journal)`) };
    }
    if (!storniert.ok) {
      // 23.09.2026 — ON NE PART PAS SANS AVOIR REGARDE UNE SECONDE FOIS. La
      // boite a ete confirmee et rien ne l a refusee : le Storno peut etre
      // encore EN FILE. Partir maintenant, c est le laisser se poser derriere
      // nous sans que personne ne le leve — la faute du 17.09, a l identique.
      await schreibungenAbwarten(page, 240);
      const spaet = await aufFaktWarten(page, async () => {
        const l = await zeileVon(ziel.sig);
        return l && l.chip ? l : null;
      }, 60, 1500);
      if (!spaet.ok) {
        const l = await zeileVon(ziel.sig);
        return { statut: "FAIL",
          lu: { horloge: jetzt, monat, ziel, toasts: neuStorno, gewartet_s: storniert.sekunden,
            zeile_jetzt: l, wiederhergestellt: !!(l && !l.chip) },
          grund: `la ligne « ${ziel.material} · ${ziel.baustelle} » (${ziel.wann}) ne porte pas le jeton « storniert » (.mv-storno) apres ${storniert.sekunden} s, puis apres une seconde attente ecritures retombees · ${antwortWort(antwortStorno)}`
            + (l && !l.chip
              ? " — la ligne se relit SANS jeton, donc le Storno n a pas pris et le monde est intact."
              : ` — ET LA LIGNE NE SE RELIT PLUS (${l ? "jeton present" : "signature introuvable dans le Journal"}) : le Storno a PEUT-ETRE pris. Le pupitre doit verifier cette ligne et, si elle porte « storniert », cliquer « ↺ Storno aufheben » (Material-QR › 🕓 Journal).`) };
      }
      storniert.ok = true; storniert.wert = spaet.wert; storniert.sekunden += spaet.sekunden;
    }

    // ------------------------------------------------------------
    //  ON LEVE LE STORNO : le materiel repart sur la Baustelle.
    //
    //  23.09.2026 — CE RETOUR EST CE QUI COMPTE LE PLUS DANS CE GESTE, et il
    //  etait le plus presse de tous : un `neuerToast(…, 5)` pour le mot de la
    //  porte et 60 s pour la relecture. Sous le balayage, huit profils ecrivent
    //  en meme temps et une ecriture met une a trois minutes (lecon B) : ces
    //  deux durees jugeaient une ecriture ENCORE EN FILE, et le FAIL laissait
    //  le materiel compte au Lager. La guette est donc armee AVANT le clic, on
    //  attend la REPONSE de la porte, la relecture a 180 s, et un echec qui
    //  n est pas un refus CITE se rejoue UNE fois apres que les ecritures en
    //  vol sont retombees.
    // ------------------------------------------------------------
    let aufheben = { ok: false, grund: "aucun bouton « ↺ » sur la ligne stornierte" };
    for (let versuch = 1; versuch <= 2 && !aufheben.ok; versuch++) {
      if (versuch === 2) await schreibungenAbwarten(page, 180);
      const marke = await toastWache(page);
      const cAuf = await stornoKlick(ziel.sig, "↺");
      if (!cAuf.ok) { aufheben = { ok: false, versuch, grund: cAuf.grund }; continue; }
      const fa = await frageJa(page, { anker: "chefin-material-admin",
        eingabe: MOTIF("Storno aufgehoben — der Vorbefund wird unverändert wiederhergestellt") });
      if (!fa.ok) { aufheben = { ok: false, versuch, grund: fa.grund, frage: fa.frage }; continue; }
      const antwort = await antwortAbwarten(page, marke);
      const r = await aufFaktWarten(page, async () => {
        const l = await zeileVon(ziel.sig);
        return l && !l.chip ? l : null;
      }, 180, 1500);
      aufheben = { ok: !!r.ok, versuch, lu: r.wert, gewartet_s: r.sekunden,
        knopf: cAuf.label, toasts: antwort.toasts, antwort_nach_s: antwort.nach_s,
        refus: antwort.refus || null,
        grund: r.ok ? null : `la ligne porte toujours le jeton « storniert » (.mv-storno) apres ${r.sekunden} s · ${antwortWort(antwort)}` };
      // Un refus CITE est la reponse de la porte, pas une lenteur : le rejouer
      // ne ferait que le redire, et un second Storno n est pas en jeu ici.
      if (antwort.refus) break;
    }

    // L Audit des actions administratives — il n existe que pour l admin.
    const audit = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const d = [...document.querySelectorAll("details.hint")].find((x) => /\(\d+\)/.test(n((x.querySelector("summary") || {}).innerText || "")));
      if (!d) return null;
      d.open = true;
      const s = d.querySelector("summary");
      if (s) s.scrollIntoView({ block: "center", behavior: "instant" });
      return { summary: n(s ? s.innerText : ""), zeilen: [...d.querySelectorAll(".fns")].map((x) => n(x.innerText)).slice(0, 8) };
    });

    // Le dernier mot est celui de la LIGNE, pas celui de la boucle qui vient de
    // cliquer : `wiederhergestellt` se relit (lecon H).
    const zeileEnde = await zeileVon(ziel.sig);
    const lu = {
      horloge: jetzt,
      rueckweg_vorher_geprueft: { monat: monat.monat, geschlossen: monat.geschlossen, chip: monat.chip,
        warum: "« ↺ Storno aufheben » passe par monatSperrePruefen(storniertTs) — material/repository.js#stornoAufheben — alors que le Storno lui-meme n en a aucun (#ausgabeStornieren)" },
      werkzeuge: vorher.werkzeuge,
      zeile: { material: ziel.material, menge: ziel.menge, baustelle: ziel.baustelle, empfaenger: ziel.empfaenger, wann: ziel.wann },
      nach_storno: storniert.wert,
      toasts_storno: neuStorno,
      storno_aufgehoben: aufheben,
      zeile_am_ende: zeileEnde,
      wiederhergestellt: !!(zeileEnde && !zeileEnde.chip),
      audit,
      rest: "le mouvement de retour que le Storno a ajoute au Journal, et celui que sa levee y ajoute, restent : le Journal est en ajout seul (material/repository.js#ausgabeStornieren)",
      nicht_gespielt: "« 🗑 » (suppression d une ligne du Journal) et « Material-Dashboard zurücksetzen » : deux effacements sans retour, que ce lot s interdit — la fiche offre « ↩ Storno SUR UNE LIGNE, OU 🗑 »",
    };
    if (!lu.wiederhergestellt) {
      return { statut: "FAIL", lu,
        grund: `le Storno a bien ete pose et relu, MAIS IL N A PAS PU ETRE LEVE : ${aufheben.grund || (aufheben.refus ? `la porte a refuse « ${aufheben.refus} »` : "la ligne porte toujours le jeton storniert")}`
          + (zeileEnde ? "" : " (et la ligne ne se retrouve plus par sa signature dans le Journal)")
          + `. L AUSGABE « ${ziel.material} · ${ziel.menge} · ${ziel.baustelle} · ${ziel.empfaenger} » DU ${ziel.wann} RESTE STORNEE : le materiel est compte au Lager alors qu il est sur la Baustelle. Le pupitre doit cliquer « ↺ Storno aufheben » sur cette ligne (Material-QR › 🕓 Journal).` };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S50 · Bestätigungen › repondre stellvertretend
  //
  //  La fiche : ecran Bestätigungen (unbest) → carte du Mitarbeiter → reponse
  //  tri-etat a sa place ; motif ET source requis sur le chemin
  //  « stellvertretend » (tauschAntwortFehler, App.jsx l.2277-2294).
  //
  //  CE QUE L ECRAN FAIT VRAIMENT. « Rückmeldung erfassen » n applique RIEN au
  //  plan : elle depose la reponse dans la file « WHATSAPP-RÜCKMELDUNGEN —
  //  VALIDIERUNG EINSATZLEITUNG », qui attend le visa de l Einsatzleitung.
  //  C est donc LA que le fait se relit : une carte `.ub-rk` de plus.
  //
  //  LA SCHICHT SE CHOISIT PAR SON ETAT, PAS PAR SON RANG. `UnbestaetigtBoard`
  //  l.430 rend une ligne `.ub-erf-s` pour CHAQUE Schicht de la semaine de
  //  l homme (`alleVon(z.name)`), confirmee ou non : prendre `mini[0]` posait
  //  une Rückmeldung sur une Schicht arbitraire, et c est un AUTRE lot qui
  //  viserait cette carte-la. Les Schichten REELLEMENT en attente sont
  //  nommees, une par ligne « • », dans le texte pre-rempli du lien WhatsApp
  //  de la carte (`erinnerText`, l.164-166 : `[...offen, ...pendeln,
  //  ...geaendert]`) — le meme `schichtLabel` des deux cotes, et rien a
  //  traduire. On croise, et sans croisement on rend BLOCKED.
  //
  //  ON NE POSE QU UNE REPONSE POSITIVE : un refus stellvertretend retirerait
  //  un homme d une Schicht que le sol du monde lui donne (§7.10).
  // ==========================================================
  "chefin-bestaetigung-stellvertretend": async (page, o) => {
    const nav = await zuAnsicht(page, o, "KOMMUNIKATION", "Bestätigungen", "unbest");
    if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv }, grund: nav.grund };

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return {
        refus: (() => { const h = [...document.querySelectorAll(".ub .hint")].find((x) => n(x.innerText).startsWith("⛔")); return h ? n(h.innerText) : null; })(),
        zeilen: [...document.querySelectorAll(".ub-row")].map((el, i) => {
          // Les Schichten encore EN ATTENTE, telles que la carte les nomme
          // elle-meme dans le texte pre-rempli de son lien WhatsApp.
          const wa = el.querySelector("a.btn-wa");
          let offene = [];
          try {
            const h = wa ? String(wa.getAttribute("href") || "") : "";
            const q = h.includes("?") ? h.slice(h.indexOf("?") + 1) : "";
            const txt = decodeURIComponent((new URLSearchParams(q).get("text") || "").replace(/\+/g, " "));
            offene = txt.split("\n").map((l) => n(l)).filter((l) => l.startsWith("•")).map((l) => n(l.slice(1)));
          } catch { offene = []; }
          return {
            i,
            name: n((el.querySelector(".ub-name b") || {}).innerText || ""),
            kopf: n((el.querySelector(".ub-name") || {}).innerText || ""),
            chips: [...el.querySelectorAll(".ub-name .ub-chip")].map((x) => n(x.innerText)),
            meta: n((el.querySelector(".ub-meta") || {}).innerText || "").slice(0, 200),
            offene_schichten: offene,
            kannErfassen: !!(el.querySelector(".ub-btns button.btn-ghost.sm") && !el.querySelector(".ub-btns button.btn-ghost.sm").disabled),
          };
        }),
        // 400 et non 220 : la carte rend le MOTIF (`<span class="bst-grund">
        // „…“`, UnbestaetigtBoard.jsx), et c est la seule marque par laquelle
        // ce lot reconnait son propre depot d un tour precedent. A 220 le
        // motif etait coupe sur les noms longs, et le tour suivant empilait
        // une seconde Rückmeldung au nom du meme homme.
        rueckmeldungen: [...document.querySelectorAll(".ub-rk")].map((el) => n(el.innerText).slice(0, 400)),
        sektionen: [...document.querySelectorAll(".sec-t")].map((x) => n(x.innerText)).slice(0, 10),
      };
    });

    const vorher = await lesen();

    // ------------------------------------------------------------
    //  ⓪ LE DEPOT DE CE LOT, S IL EST DEJA LA — IDEMPOTENCE.
    //
    //  23.09.2026. Ce geste CREE : il pose une Rückmeldung positive dans la
    //  file de validation de l Einsatzleitung. Il n y a pas de porte de
    //  retour, et il n en faut pas — la seule qui existe, « ✕ Verwerfen »,
    //  l app la declare elle-meme irreversible, et rejeter la reponse d un
    //  homme serait un second degat, pas une reparation.
    //
    //  MAIS UN GESTE QUI CREE DOIT SE RECONNAITRE AU TOUR SUIVANT, sinon le
    //  conducteur — qui rejoue tout ce qui n est pas PASS — empile une
    //  seconde, une troisieme reponse au nom du meme homme. La carte de la
    //  file rend le MOTIF (`<span class="bst-grund"> „…“`, UnbestaetigtBoard
    //  .jsx), donc la marque de ce lot : on la relit, et on ne repose rien.
    // ------------------------------------------------------------
    const schonGelegt = (vorher.rueckmeldungen || []).find((t) => String(t).includes(MARKE));
    if (schonGelegt) {
      return { statut: "PASS",
        lu: { ausTourVorher: true, karte: schonGelegt,
          rueckmeldungen_gelesen: vorher.rueckmeldungen.length,
          anmerkung: "la Rückmeldung posee stellvertretend par ce lot a un tour precedent est relue dans la file de validation, avec son motif marque : le fait est ecrit a l ecran, et RIEN N A ETE POSE ce tour-ci (une seconde reponse au nom du meme homme serait un depot de plus, pas une preuve de plus).",
          rest: "elle attend toujours le visa de l Einsatzleitung (section « VALIDIERUNG EINSATZLEITUNG »), qui est le geste d un autre profil. Ce lot ne la retire pas : la seule porte, « ✕ Verwerfen », est declaree irreversible par l app elle-meme." } };
    }

    if (!vorher.zeilen.length) {
      return { statut: "BLOCKED", lu: vorher,
        grund: `l ecran Bestätigungen ne rend aucune carte de Mitarbeiter (.ub-row)${vorher.refus ? ` — l ecran dit : « ${vorher.refus} »` : " : tous les hommes planifies ont confirme leur semaine, il n y a personne a qui repondre stellvertretend"}` };
    }
    // La carte doit se RETROUVER apres coup : on ne retient donc que celle
    // dont le NOM est unique a l ecran (doctrine ⑤ de l en-tete — la reponse
    // posee fait bouger et rerendre les cartes, et une Rückmeldung posee sur
    // la mauvaise carte engage un AUTRE homme).
    const ziel = vorher.zeilen.find((z) => z.kannErfassen && z.offene_schichten.length
      && vorher.zeilen.filter((x) => x.name === z.name).length === 1);
    if (!ziel) {
      const erfassbar = vorher.zeilen.filter((z) => z.kannErfassen);
      const doppelt = vorher.zeilen.filter((z) => z.kannErfassen && z.offene_schichten.length
        && vorher.zeilen.filter((x) => x.name === z.name).length > 1);
      if (doppelt.length) {
        return { statut: "BLOCKED", lu: { ...vorher, doppelte_namen: doppelt.map((z) => z.name) },
          grund: `les ${doppelt.length} carte(s) jouables portent un NOM partage par une autre carte (« ${doppelt.map((z) => z.name).join(" · ")} ») : la cible ne se retrouverait pas apres l ouverture du panneau, et une Rückmeldung stellvertretend posee sur la mauvaise carte engage un AUTRE homme` };
      }
      return { statut: "BLOCKED", lu: vorher,
        grund: !erfassbar.length
          ? `aucune des ${vorher.zeilen.length} cartes n offre « 💬 Rückmeldung erfassen » actif${vorher.refus ? ` — l ecran dit : « ${vorher.refus} »` : " : le domaine « bestaetigung » ne porte pas ce profil"}`
          : `les ${erfassbar.length} carte(s) ouvertes a la saisie ne NOMMENT aucune Schicht en attente (aucun lien WhatsApp, donc wartend = 0 : elles ne sont la que pour un refus deja recu). Poser une Rückmeldung sur une Schicht prise au rang armerait le visa d un autre lot sur une Schicht arbitraire : ce lot s y refuse.` };
    }

    // ------------------------------------------------------------
    //  23.09.2026 — ON N ADRESSE RIEN PAR SON RANG, PAS MEME ICI.
    //
    //  Les quatre gestes de cette fonction (ouvrir le panneau, l attendre, y
    //  poser le motif, cliquer la Schicht) visaient
    //  `[...document.querySelectorAll(".ub-row")][ziel.i]`, c est-a-dire le
    //  RANG lu AVANT l ouverture du panneau — contre la doctrine ⑤ de
    //  l en-tete de ce fichier, et seule de tout le lot a le faire. Une carte
    //  qui disparait (l homme confirme sa semaine depuis son telephone
    //  pendant le balayage) ou qui se reordonne entre `lesen()` et le clic
    //  fait poser une Rückmeldung stellvertretend au nom d un AUTRE homme —
    //  et c est un autre lot qui viserait cette carte-la. On passe donc par
    //  le NOM, dont l unicite vient d etre exigee ci-dessus.
    // ------------------------------------------------------------
    //  La recherche est RECOPIEE dans chaque `page.evaluate` plutot que passee
    //  en source a `eval` : la politique de la maison (public/_headers) ne
    //  laisse pas le navigateur compiler du texte, et un `eval` bloque se lit
    //  comme une carte introuvable — un faux rouge de plus.
    const ouvre = await page.evaluate((nm) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const els = [...document.querySelectorAll(".ub-row")].filter((x) =>
        n((x.querySelector(".ub-name b") || {}).innerText || "") === nm);
      if (els.length !== 1) return { ok: false, grund: els.length ? `${els.length} cartes portent le nom « ${nm} »` : `la carte de « ${nm} » a disparu de l ecran entre la lecture et le clic` };
      const b = els[0].querySelector(".ub-btns button.btn-ghost.sm");
      if (!b || b.disabled) return { ok: false, grund: `la carte de « ${nm} » n offre plus « 💬 Rückmeldung erfassen » actif` };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, ziel.name);
    if (!ouvre.ok) return { statut: "BLOCKED", lu: { ziel }, grund: ouvre.grund };

    const panneau = await aufFaktWarten(page, (p) => p.evaluate((nm) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const els = [...document.querySelectorAll(".ub-row")].filter((x) =>
        n((x.querySelector(".ub-name b") || {}).innerText || "") === nm);
      return els.length === 1 && !!els[0].querySelector(".ub-erf");
    }, ziel.name), 15, 400);
    if (!panneau.ok) {
      return { statut: "FAIL", lu: { ziel, schirm: await schirmText(page, 800) },
        grund: `le panneau de saisie (.ub-erf) ne s ouvre pas sur la carte de ${ziel.name}` };
    }

    // Source et motif : les deux que la porte exige sur le chemin stellvertretend.
    // Le motif porte la marque, l ANCRE et le JOUR JOUE : la carte de la file
    // rend ce texte (`span.bst-grund`), et c est par lui que le tour suivant
    // reconnait SON depot au lieu d en empiler un second.
    const tag = await tagImBild(page);
    const grund = MOTIF("stellvertretend erfasst, Rückmeldung des Mitarbeiters")
      + ` · chefin-bestaetigung-stellvertretend${tag ? ` · ${tag}` : ""}`;
    const felder = await page.evaluate(({ nm, g }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const els = [...document.querySelectorAll(".ub-row")].filter((x) =>
        n((x.querySelector(".ub-name b") || {}).innerText || "") === nm);
      if (els.length !== 1) return { ok: false, grund: els.length ? `${els.length} cartes portent le nom « ${nm} »` : `la carte de « ${nm} » a disparu entre l ouverture du panneau et la frappe du motif` };
      const el = els[0];
      const erf = el.querySelector(".ub-erf");
      if (!erf) return { ok: false, grund: "panneau .ub-erf absent" };
      const sel = erf.querySelector("select.inp");
      const ta = erf.querySelector("textarea.inp");
      if (!ta) return { ok: false, grund: "le champ de motif (textarea) est absent du panneau" };
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      ta.focus(); setter.call(ta, String(g));
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
      // Audit lot 1 : la Quelle est une JosanWahl (UnbestaetigtBoard.jsx l.476) :
      // son libelle se lit sur le bouton, la liste reste inconnue (null).
      const jw = sel ? null : erf.querySelector(".ub-erf-q .jw-wert");
      return { ok: true, quelle: sel ? n(sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : "") : (jw ? n(jw.innerText) : null),
        quellen: sel ? [...sel.options].map((x) => n(x.text)) : null };
    }, { nm: ziel.name, g: grund });
    if (!felder.ok) return { statut: "FAIL", lu: { ziel, panneau: await schirmText(page, 600) }, grund: felder.grund };
    await warten(400);

    // LA SCHICHT NOMMEE PAR LA CARTE, et elle seule. Effet le plus etroit :
    // une seule Schicht, celle que l homme doit encore confirmer.
    const t0 = await toasts(page);
    const clic = await page.evaluate(({ nm, offene }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const els = [...document.querySelectorAll(".ub-row")].filter((x) =>
        n((x.querySelector(".ub-name b") || {}).innerText || "") === nm);
      if (els.length !== 1) return { ok: false, grund: els.length ? `${els.length} cartes portent le nom « ${nm} » : le clic engagerait peut-etre un AUTRE homme` : `la carte de « ${nm} » a disparu entre la frappe du motif et le clic` };
      const erf = els[0].querySelector(".ub-erf");
      if (!erf) return { ok: false, grund: "panneau .ub-erf absent" };
      const reihen = [...erf.querySelectorAll(".ub-erf-s")].map((r) => ({
        r, text: n((r.querySelector("span") || {}).innerText || ""),
        knopf: r.querySelector("button.bst-ok.mini"),
      }));
      // Le libelle de la ligne est `schichtLabel(e)`, eventuellement suivi de
      // « · vorbei » — la MEME fonction que le texte de la relance.
      const treffer = reihen.filter((x) => offene.some((o) => x.text === o || x.text.startsWith(o + " ·")));
      const gut = treffer.find((x) => x.knopf && !x.knopf.disabled);
      if (!gut) {
        return { ok: false,
          grund: treffer.length
            ? `les ${treffer.length} Schicht(en) que la carte annonce en attente ont leur bouton « ✓ » eteint (le motif manque, ou la saisie est en cours)`
            : "aucune ligne .ub-erf-s du panneau ne correspond a une Schicht que la carte annonce en attente",
          gelesen: reihen.map((x) => x.text), erwartet: offene };
      }
      gut.knopf.scrollIntoView({ block: "center", behavior: "instant" }); gut.knopf.click();
      return { ok: true, umfang: "schicht", schicht: gut.text, label: n(gut.knopf.innerText),
        gelesen: reihen.map((x) => x.text) };
    }, { nm: ziel.name, offene: ziel.offene_schichten });
    if (!clic.ok) {
      return { statut: "BLOCKED", lu: { ziel, panneau: clic.gelesen, erwartet: clic.erwartet }, grund: clic.grund };
    }

    // Le FAIT, ce n est pas le clic : c est la carte de plus dans la file de
    // validation. On attend qu elle paraisse, et qu elle soit NOUVELLE.
    const deja = vorher.rueckmeldungen.length;
    const eingetragen = await aufFaktWarten(page, async (p) => {
      const jetzt = await p.evaluate(() => [...document.querySelectorAll(".ub-rk")]
        .map((el) => String(el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400)));
      const neuf = jetzt.filter((t) => !vorher.rueckmeldungen.includes(t));
      return jetzt.length > deja && neuf.length ? neuf : null;
    }, 60, 1000);
    const neu = await neuerToast(page, t0, 5);
    const nach = await lesen();

    const lu = {
      mitarbeiter: ziel.name, karte: ziel.kopf, chips: ziel.chips, meta: ziel.meta,
      offene_schichten: ziel.offene_schichten,
      quelle: felder.quelle, quellen: felder.quellen, motif: grund,
      umfang: clic.umfang, schicht: clic.schicht, knopf: clic.label, panneau: clic.gelesen,
      rueckmeldungen_vorher: deja, rueckmeldungen_nachher: nach.rueckmeldungen.length,
      neue_rueckmeldung: eingetragen.ok ? eingetragen.wert : null,
      toasts: neu, gewartet_s: eingetragen.sekunden,
      rest: `la Rückmeldung reste EN ATTENTE du visa de l Einsatzleitung (section « VALIDIERUNG EINSATZLEITUNG »). Ce visa est le geste d un AUTRE profil et ce lot ne le pose pas : la carte laissee dans la file est « ${ziel.name} · ${clic.schicht} », positive. Le lot einsatzleiter du meme lauf peut la viser — c est la seule ecriture que ce geste arme sans la faire.`,
    };
    if (!eingetragen.ok) {
      const fehler = neu.filter((t) => t.typ === "err").map((t) => t.text).join(" · ");
      return { statut: fehler ? "BLOCKED" : "FAIL", lu,
        grund: fehler
          ? `la porte a refuse la reponse stellvertretend pour ${ziel.name} : ${fehler}`
          : `aucune carte nouvelle dans la file de validation (.ub-rk) apres ${eingetragen.sekunden} s — la reponse posee au nom de ${ziel.name} pour « ${clic.schicht} » ne se relit nulle part` };
    }
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen).
//
//  ORDRE DE LE PROPRIÉTAIRE (24.09) : « fais tout pour avoir 100 % ». L ordre du
//  13.09 (« ne pas effacer les donnees de test ») est leve pour UNE fenetre,
//  staging seulement : photo A (master-backup-herunterladen), puis les gestes
//  irreversibles ou destructeurs, puis la restauration de A
//  (master-backup-restaurer). Dans cette fenetre, ce que ce lot refusait
//  « par conception » devient jouable : la restauration rend tout ce qui vit
//  dans le magasin (BACKUP_KEYS, src/lib/backup.js). Le PASS tombe sur la
//  RELECTURE DU FAIT, sans retrait : le retrait, c est la restauration.
//
//  CHAQUE BRANCHE ARMEE DE CE BLOC :
//   · ne joue que sous SCHLUSS_PHASE === "spielen" (convention de
//     verwaltung-1/-2) ; sans la variable, la fonction d aujourd hui (le
//     « Kern ») joue seule et son verdict ne change pas ;
//   · refuse de jouer hors du staging (`stagingWache` de
//     _master-gemeinsam.mjs, lue sur l URL de la PAGE) : rien n est touche ;
//   · arme la guette des toasts AVANT chaque clic, attend chaque element
//     240 s au plus (SCHLUSS_S), ne recharge jamais la page, lit un statut
//     sur une CLASSE ou un pictogramme, jamais sur un mot traduit ;
//   · dit dans `lu.schluss` ce qu elle ecrit, la clef de BACKUP_KEYS qui le
//     couvre, et ce que la restauration ne rendra PAS.
//
//  CE QUE LA RESTAURATION NE REND PAS, POUR TOUT CE BLOC :
//   · `backup:vor_monat_oeffnen:latest` (VOR_MONAT_OEFFNEN_KEY, hors
//     BACKUP_KEYS) : une REOUVERTURE de mois la reecrit des que la photo du
//     moment pese au moins autant (`sicherungAblegen`). Aucune branche de ce
//     bloc ne rouvre ; mais la cloture jouee ici n a de sens qu avec la
//     reouverture de chefin-monat-oeffnen qui la suit — c est elle qui la
//     reecrit. D ou l ordre du fragment : jamais entre master-mois-reouvrir
//     et master-backup-mois-reouvert ;
//   · le journal du NAVIGATEUR (localStorage `spiegel:*`, file des ecritures
//     en attente) : une voie qui porte encore des ecritures en vol au moment
//     de la restauration les REJOUE apres elle (doctrine B) ;
//   · rien ne SORT de la maison : les cloches restent dans `state:notifv2`
//     (le miroir `tables` est coupe par defaut, `dualSchreiben()` de
//     lib/storage.js), aucun fichier n est telecharge.
// ============================================================

/** 240 s par element : la regle absolue de la sequence. */
const SCHLUSS_S = 240;

/** La garde de toute branche armee : l hote de la PAGE, puis le mode
 *  d ecriture du profil. Rend null quand la branche peut jouer, sinon le
 *  BLOCKED tout fait — rien n a ete touche. Le miroir serveur (localStorage
 *  `v2:write_to` = « tables », `dualSchreiben()` de lib/storage.js) ecrirait
 *  des lignes et des cloches que la restauration du magasin ne rend pas. */
async function schlussTor(page, anker) {
  const w = stagingWache(page);
  if (!w.ok) {
    return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache: w } },
      grund: `${anker} · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ${w.grund}` };
  }
  const ziel = await page.evaluate(() => { try { return localStorage.getItem("v2:write_to"); } catch { return null; } }).catch(() => null);
  if (ziel === "tables") {
    return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache: w, write_to: ziel } },
      grund: `${anker} · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ce profil Chrome ecrit aussi dans les tables serveur (localStorage v2:write_to = « tables ») — ces lignes ne seraient pas rendues par la restauration de la photo A` };
  }
  return null;
}

/** Ce que `lu.schluss` porte pour chaque branche armee : l ecriture, sa clef
 *  de sauvegarde, et ce qui restera apres la restauration. */
const schlussLu = (schreibt, backupKeys, bleibt) => ({
  phase: SCHLUSS_PHASE, schreibt, backup_keys: backupKeys,
  retrait: "aucun dans la recette : la restauration de la photo A (master-backup-restaurer) rend l etat d avant",
  nicht_rueckgaengig: bleibt,
});

/** Le bandeau « ⚖ … » du Lohn-Monat : un cas de Klärung encore ouvert sur le
 *  mois affiche retient TOUTES les Freigaben de ce mois (lohn/repository.js,
 *  `freigeben` → `klaerungSperre` → `offeneFaelleImMonat`). Lu sur son
 *  pictogramme, jamais sur sa phrase. */
const klaerungsSperreLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const h = [...document.querySelectorAll(".hint.rot")].find((x) => n(x.innerText).startsWith("⚖"));
  return h ? n(h.innerText).slice(0, 400) : null;
});

/** Les cas de Klärung du mois `monat` encore OUVERTS (la liste libre de
 *  l onglet ne montre qu eux), lus par leur numero « K-AAAA-MM-NNN »
 *  (`.klr-nr`, decision 26b) : la clef du mois y est ecrite en chiffres. */
const klaerungFaelleLesen = (page, monat) => page.evaluate((m) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const w = document.querySelector(".kf-lt.lohn-klr");
  if (!w) return null;
  return [...w.querySelectorAll(".uk-karte.klr-fall")].map((k) => ({
    nummer: n((k.querySelector(".klr-nr") || {}).innerText),
    name: n((k.querySelector(".uk-name") || {}).innerText),
    verwerfbar: [...k.querySelectorAll(".klr-akt button.linkbtn")].some((b) => n(b.innerText).startsWith("✕") && !b.disabled),
  })).filter((f) => f.nummer.startsWith(`K-${m}-`));
}, monat);

/**
 * ECARTER LES CAS DE KLÄRUNG OUVERTS D UN MOIS (« ✕ Fall verwerfen »).
 *
 * Seulement dans la fenetre, et seulement parce que le Lohn-Monat le demande :
 * tant qu un cas du mois n est ni « für Lohn freigegeben » ni ecarte, la porte
 * `freigeben` refuse TOUTE Freigabe de ce mois (`klaerungSperre`). Le monde
 * VT2609 en porte un depuis le tour 4 : K-2026-10-002 (M03, « Frage
 * gesendet »), le cas de lohn-klaerung-fragen. Le bouton « ✕ » est garde par
 * le domaine « abschluss » (KlaerungTab.jsx, `darfZuruecknehmen`), que la
 * Geschäftsführung porte ; le motif est obligatoire (`fallVerwerfen`), le
 * bouton d envoi est `button.btn-mini` de la MEME carte.
 * Ecrit : `state:lohnklaerung` (ZUSATZ_BACKUP_KEYS) — verworfen, verwerfGrund,
 * verworfenVon/Ts —, une ligne de Verlauf. Rend { ok, verworfen, grund }.
 */
async function klaerungenVerwerfen(page, o, monat) {
  const nav = await zuAnsicht(page, o, "VERWALTUNG", "Lohn (automatisch)", "lohnauto");
  if (!nav.ok) return { ok: false, verworfen: [], grund: nav.grund };
  const r = await lohnReiter(page, 5);              // 5 = Klärung
  if (!r.ok) return { ok: false, verworfen: [], grund: r.grund };
  const da = await aufFaktWarten(page, async () => (await klaerungFaelleLesen(page, monat)) || null, 40, 800);
  if (!da.ok) return { ok: false, verworfen: [], grund: "l onglet Klärung ne rend pas sa liste (.kf-lt.lohn-klr) en 40 s" };
  const verworfen = [];
  for (let runde = 0; runde < 8; runde++) {
    const liste = (await klaerungFaelleLesen(page, monat)) || [];
    const ziel = liste.find((f) => f.verwerfbar && !verworfen.some((v) => v.nummer === f.nummer));
    if (!ziel) break;
    const auf = await page.evaluate((nr) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-lt.lohn-klr .uk-karte.klr-fall")]
        .find((x) => n((x.querySelector(".klr-nr") || {}).innerText) === nr);
      const b = k && [...k.querySelectorAll(".klr-akt button.linkbtn")].find((x) => n(x.innerText).startsWith("✕") && !x.disabled);
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return true;
    }, ziel.nummer);
    if (!auf) return { ok: false, verworfen, grund: `le « ✕ Fall verwerfen » du cas ${ziel.nummer} ne se clique pas` };
    const feld = await aufFaktWarten(page, (p) => p.evaluate((nr) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-lt.lohn-klr .uk-karte.klr-fall")]
        .find((x) => n((x.querySelector(".klr-nr") || {}).innerText) === nr);
      return !!(k && k.querySelector(".klr-form textarea"));
    }, ziel.nummer), 15, 400);
    if (!feld.ok) return { ok: false, verworfen, grund: `le champ de motif du cas ${ziel.nummer} ne s ouvre pas en 15 s` };
    const motif = MOTIF(`Schlusssequenz · Fall ${ziel.nummer} verworfen, damit die Lohn-Freigabe spielbar wird`);
    const getippt = await page.evaluate(({ nr, g }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-lt.lohn-klr .uk-karte.klr-fall")]
        .find((x) => n((x.querySelector(".klr-nr") || {}).innerText) === nr);
      const ta = k && k.querySelector(".klr-form textarea");
      if (!ta) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      ta.focus(); setter.call(ta, String(g));
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, { nr: ziel.nummer, g: motif });
    if (!getippt) return { ok: false, verworfen, grund: `le motif du cas ${ziel.nummer} n a pas pu etre tape` };
    const knopf = await knopfAbwarten(page, (p) => p.evaluate((nr) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-lt.lohn-klr .uk-karte.klr-fall")]
        .find((x) => n((x.querySelector(".klr-nr") || {}).innerText) === nr);
      const b = k && k.querySelector("button.btn-mini");
      return b ? { da: true, aus: !!b.disabled, label: n(b.innerText), titel: b.title || "" } : { da: false };
    }, ziel.nummer), 60);
    if (!knopf.ok) return { ok: false, verworfen, grund: `le cas ${ziel.nummer} : ${knopf.grund}` };
    const marke = await toastWache(page);
    const gesendet = await page.evaluate((nr) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-lt.lohn-klr .uk-karte.klr-fall")]
        .find((x) => n((x.querySelector(".klr-nr") || {}).innerText) === nr);
      const b = k && k.querySelector("button.btn-mini");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return true;
    }, ziel.nummer);
    if (!gesendet) return { ok: false, verworfen, grund: `le bouton d envoi du cas ${ziel.nummer} s est referme avant le clic` };
    const antwort = await antwortAbwarten(page, marke, { sekunden: 60, nachlauf: 20 });
    if (antwort.refus) return { ok: false, verworfen, grund: `la porte refuse d ecarter ${ziel.nummer} : « ${antwort.refus} »` };
    const weg = await aufFaktWarten(page, async () => {
      const l = await klaerungFaelleLesen(page, monat);
      return l && !l.some((f) => f.nummer === ziel.nummer) ? l : null;
    }, SCHLUSS_S, 1000);
    if (!weg.ok) return { ok: false, verworfen, grund: `le cas ${ziel.nummer} est encore dans la liste libre ${weg.sekunden} s apres l envoi · ${antwortWort(antwort)}` };
    verworfen.push({ nummer: ziel.nummer, name: ziel.name, motif, antwort: antwort.antwort });
  }
  return { ok: true, verworfen };
}

/** Une ligne du Lohn-Monat, visee par son NOM (jamais par son rang), et le
 *  bouton de sa cellule d action : `frei` libere (`button.btn-prim.sm`),
 *  `zurueck` reprend (`button.btn-ghost.sm`). C est l outil retire le 23.09
 *  HORS sequence (voir plus haut « lohnZeileKlick A ETE RETIREE ») : il ne
 *  revient QUE derriere la garde de la sequence finale. */
const schlussLohnZeileKlick = (page, name, rolle) => page.evaluate(({ name, rolle }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const trs = [...document.querySelectorAll("tr.lm-row")].filter((tr) => {
    const td = tr.querySelector("td");
    return n((td || {}).innerText || "").split("\n")[0] === name;
  });
  if (!trs.length) return { ok: false, grund: `aucune ligne « ${name} » dans le tableau du mois` };
  if (trs.length > 1) return { ok: false, grund: `${trs.length} lignes portent le nom « ${name} » : la cible ne se designe pas sans ambiguite` };
  const akt = trs[0].querySelector("td.lohn-zeile-akt");
  const b = akt ? akt.querySelector(rolle === "frei" ? "button.btn-prim.sm" : "button.btn-ghost.sm") : null;
  if (!b || b.disabled) return { ok: false, grund: `la ligne « ${name} » n offre pas le bouton « ${rolle} »` };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, label: n(b.innerText) };
}, { name, rolle });

/**
 * POSER UNE FREIGABE, DANS LA FENETRE.
 *
 * Le mois est celui de l HORLOGE (2026-10) et il doit etre OUVERT (📋) : un
 * mois clos refuse la Freigabe (`monatZu`). Le bandeau « ⚖ » dit si une
 * Klärung retient le mois ; si oui, ses cas sont ecartes d abord
 * (`klaerungenVerwerfen`). La ligne est la premiere dont le NOM est unique, qui
 * n a pas de jeton vert, qui offre « 💶 Lohn freigeben » et qui ne porte pas le
 * cadenas documentaire ; une porte qui REFUSE (Satz manquant, document) fait
 * passer a la suivante, trois au plus. Le fait se relit sur le jeton vert
 * `span.wchip.green` de la cellule.
 * Ecrit : `state:lohnfreigabe` (ZUSATZ_BACKUP_KEYS) — status, freigegebenVon,
 * freigabeTs, et ECRASE le premier auteur si la ligne avait une Freigabe
 * reprise —, `state:notifv2` (cloche `lohn-freigabe:<clef>` au Mitarbeiter),
 * `state:eventlog` (`lohn_freigegeben`).
 */
async function schlussFreigabePosieren(page, o, anker) {
  const monat = await monatJetzt(page);
  const auf = await lohnMonatOeffnen(page, o, monat);
  if (!auf.ok) return { ok: false, statut: "BLOCKED", monat, grund: auf.grund };
  const lage = await aufFaktWarten(page, abschlussLage, 40, 900);
  if (lage.ok && lage.wert.geschlossen) {
    return { ok: false, statut: "BLOCKED", monat,
      grund: `${monat} est clos (🔒) : la porte refuse toute Freigabe (lohn/repository.js#freigeben, monatZu). Ordre de la fenetre : les ancres de paie AVANT chefin-monat-schliessen et lohn-abschluss-erzwungen` };
  }
  let sperre = await klaerungsSperreLesen(page);
  let verworfen = null;
  if (sperre) {
    verworfen = await klaerungenVerwerfen(page, o, monat);
    const zurueck = await lohnMonatOeffnen(page, o, monat);
    if (!zurueck.ok) return { ok: false, statut: "FAIL", monat, verworfen, grund: `retour au Lohn-Monat ${monat} impossible apres l ecart des Klärungen : ${zurueck.grund}` };
    const wieder = await aufFaktWarten(page, async () => ((await klaerungsSperreLesen(page)) ? null : true), 60, 1500);
    sperre = wieder.ok ? null : await klaerungsSperreLesen(page);
    if (sperre) {
      return { ok: false, statut: verworfen && verworfen.ok ? "FAIL" : "BLOCKED", monat, verworfen,
        grund: `le Lohn-Monat ${monat} porte toujours le bandeau « ${sperre} »${verworfen && !verworfen.ok ? ` — l ecart des cas a echoue : ${verworfen.grund}` : " alors que les cas ouverts du mois ont ete ecartes"}` };
    }
  }
  const zeilen = await lohnZeilen(page);
  const kandidaten = zeilen.filter((z) => z.name && !z.freigegeben && z.kannFreigeben && !z.dokumentSperre
    && zeilen.filter((x) => x.name === z.name).length === 1);
  if (!kandidaten.length) {
    return { ok: false, statut: "BLOCKED", monat, verworfen,
      grund: `aucune ligne de ${monat} n offre « 💶 Lohn freigeben » sans jeton vert ni cadenas documentaire (${zeilen.length} ligne(s) lues)` };
  }
  const versuche = [];
  for (const ziel of kandidaten.slice(0, 3)) {
    const marke = await toastWache(page);
    const clic = await schlussLohnZeileKlick(page, ziel.name, "frei");
    if (!clic.ok) { versuche.push({ name: ziel.name, grund: clic.grund }); continue; }
    const f = await frageJa(page, { anker });
    if (!f.ok) { versuche.push({ name: ziel.name, grund: `la question n a pas pu etre confirmee : ${f.grund}` }); continue; }
    const antwort = await antwortAbwarten(page, marke, { sekunden: 60, nachlauf: 20 });
    const da = await aufFaktWarten(page, async (p) => {
      const z = (await lohnZeilen(p)).find((x) => x.name === ziel.name);
      return z && z.freigegeben ? z : null;
    }, antwort.refus ? 5 : SCHLUSS_S, 1000);
    if (da.ok) return { ok: true, monat, ziel, nachher: da.wert, frage: f.frage, antwort: antwort.antwort, versuche, verworfen };
    versuche.push({ name: ziel.name, refus: antwort.refus || null, grund: antwort.refus ? `la porte refuse : « ${antwort.refus} »` : `aucun jeton vert apres ${da.sekunden} s` });
    // Un silence n est pas un refus : la Freigabe a PEUT-ETRE ete ecrite. On
    // ne pose pas une seconde Freigabe sur un autre homme par-dessus un doute.
    if (!antwort.refus) {
      return { ok: false, statut: "FAIL", monat, versuche, verworfen,
        grund: `la Freigabe de ${ziel.name} a ete confirmee et la ligne ne porte pas le jeton vert apres ${da.sekunden} s · ${antwortWort(antwort)}` };
    }
  }
  return { ok: false, statut: "BLOCKED", monat, versuche, verworfen,
    grund: `la porte refuse la Freigabe sur les ${versuche.length} ligne(s) essayees : ${versuche.map((v) => `${v.name} — ${v.grund}`).join(" · ")}` };
}

// ------------------------------------------------------------
//  S48 · chefin-lohn-freigeben — DANS LA FENETRE.
//  Hors fenetre : BLOCKED (l ecran ne separe pas une ligne vierge d une ligne
//  reprise, et poser ecraserait l histoire d une Freigabe). Dans la fenetre,
//  `state:lohnfreigabe` est dans la photo : l ecrasement est defait par la
//  restauration. PASS sur le jeton vert relu ; aucun retrait — la reprise est
//  la fonction de l ancre suivante, qui lit le carnet.
// ------------------------------------------------------------
const kernLohnFreigeben = GESTE["chefin-lohn-freigeben"];
GESTE["chefin-lohn-freigeben"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernLohnFreigeben(page, o, g);
  const tor = await schlussTor(page, "chefin-lohn-freigeben");
  if (tor) return tor;
  const r = await schlussFreigabePosieren(page, o, "chefin-lohn-freigeben");
  const schluss = schlussLu(
    "state:lohnfreigabe (status FREIGEGEBEN, freigegebenVon, freigabeTs), state:notifv2 (cloche lohn-freigabe:<clef> au Mitarbeiter), state:eventlog (lohn_freigegeben)"
      + (r.verworfen && r.verworfen.verworfen && r.verworfen.verworfen.length ? ", state:lohnklaerung (cas du mois ecartes : verworfen, verwerfGrund, verworfenVon/Ts)" : ""),
    ["state:lohnfreigabe", "state:notifv2", "state:eventlog"].concat(r.verworfen && r.verworfen.verworfen && r.verworfen.verworfen.length ? ["state:lohnklaerung"] : []),
    "rien du magasin ; la cloche n est vue par l homme que s il ouvre l app pendant la fenetre");
  const lu = { monat: r.monat || null, klaerungen_verworfen: r.verworfen || null, versuche: r.versuche || [], schluss };
  if (!r.ok) return { statut: r.statut || "FAIL", lu, grund: `SEQUENCE FINALE · ${r.grund}` };
  const carnet = schlussNotizSchreiben("chefin-lohn-freigeben", { gespielt: true, monat: r.monat, name: r.ziel.name });
  return { statut: "PASS", lu: { ...lu, mitarbeiter: r.ziel.name, brutto: r.ziel.brutto, auszahlung: r.ziel.auszahlung,
    frage: r.frage, antwort: r.antwort, nachher: { freigegeben: r.nachher.freigegeben, jeton: r.nachher.freiChip, kannZurueck: r.nachher.kannZurueck },
    carnet, fuer: "chefin-lohn-freigabe-zurueck reprend CETTE Freigabe (carnet) dans la meme fenetre" } };
};

// ------------------------------------------------------------
//  S48 · chefin-lohn-freigabe-zurueck — DANS LA FENETRE.
//  La Freigabe reprise est, dans l ordre : celle que chefin-lohn-freigeben a
//  posee (carnet `schluss-chefin-lohn-freigeben.json`), sinon une Freigabe du
//  monde (jeton vert + « ↩ »), sinon une Freigabe posee ici meme. Motif
//  obligatoire, PASS sur la disparition du jeton vert.
// ------------------------------------------------------------
const kernLohnFreigabeZurueck = GESTE["chefin-lohn-freigabe-zurueck"];
GESTE["chefin-lohn-freigabe-zurueck"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernLohnFreigabeZurueck(page, o, g);
  const tor = await schlussTor(page, "chefin-lohn-freigabe-zurueck");
  if (tor) return tor;
  const notiz = schlussNotizLesen("chefin-lohn-freigeben");
  const jetzt = await monatJetzt(page);
  const monat = (notiz && notiz.monat) || jetzt;
  const schluss = schlussLu(
    "state:lohnfreigabe (status ZURUECKGENOMMEN, freigabeZurueckVon/Ts/Grund), state:notifv2 (cloche lohn-freigabe-zurueck:<clef>), state:eventlog (lohn_freigabe_zurueckgenommen)",
    ["state:lohnfreigabe", "state:notifv2", "state:eventlog"], "rien du magasin");
  const auf = await lohnMonatOeffnen(page, o, monat);
  if (!auf.ok) return { statut: "BLOCKED", lu: { monat, schluss }, grund: `SEQUENCE FINALE · ${auf.grund}` };
  let zeilen = await lohnZeilen(page);
  const einzig = (z) => zeilen.filter((x) => x.name === z.name).length === 1;
  let ziel = notiz && notiz.gespielt ? zeilen.find((z) => z.name === notiz.name && z.freigegeben && z.kannZurueck) : null;
  let vorbedingung = ziel ? `la Freigabe posee par chefin-lohn-freigeben dans la fenetre (carnet, ${notiz.name})` : null;
  if (!ziel) {
    ziel = zeilen.find((z) => z.name && z.freigegeben && z.kannZurueck && einzig(z)) || null;
    if (ziel) vorbedingung = `une Freigabe trouvee dans le monde (${ziel.name}) — reprise dans la fenetre, rendue par la restauration`;
  }
  let posee = null;
  if (!ziel) {
    posee = await schlussFreigabePosieren(page, o, "chefin-lohn-freigabe-zurueck · Vorbedingung");
    if (!posee.ok) return { statut: posee.statut || "BLOCKED", lu: { monat, carnet: notiz, vorbedingung: posee, schluss }, grund: `SEQUENCE FINALE · aucune Freigabe a reprendre, et la precondition ne se pose pas : ${posee.grund}` };
    zeilen = await lohnZeilen(page);
    ziel = zeilen.find((z) => z.name === posee.ziel.name) || { name: posee.ziel.name };
    vorbedingung = `Freigabe posee par ce geste sur ${posee.ziel.name}, pour la reprendre`;
  }
  const marke = await toastWache(page);
  const clic = await schlussLohnZeileKlick(page, ziel.name, "zurueck");
  if (!clic.ok) return { statut: "FAIL", lu: { monat, ziel, vorbedingung, schluss }, grund: `SEQUENCE FINALE · ${clic.grund}` };
  const grund = MOTIF("Schlusssequenz — Freigabe zurückgenommen (Nachweis der Funktion)");
  const f = await frageJa(page, { eingabe: grund, anker: "chefin-lohn-freigabe-zurueck" });
  if (!f.ok) return { statut: "FAIL", lu: { monat, ziel, vorbedingung, frage: f.frage, schluss }, grund: `SEQUENCE FINALE · la question « Lohn-Freigabe zurücknehmen » n a pas pu etre confirmee : ${f.grund}` };
  const antwort = await antwortAbwarten(page, marke, { sekunden: 60, nachlauf: 20 });
  const weg = await aufFaktWarten(page, async (p) => {
    const z = (await lohnZeilen(p)).find((x) => x.name === ziel.name);
    return z && !z.freigegeben ? z : null;
  }, antwort.refus ? 5 : SCHLUSS_S, 1000);
  const lu = { monat, mitarbeiter: ziel.name, vorbedingung, motif: grund, frage: f.frage, antwort: antwort.antwort,
    nachher: weg.wert ? { freigegeben: weg.wert.freigegeben, kannFreigeben: weg.wert.kannFreigeben } : null, gewartet_s: weg.sekunden, schluss };
  if (!weg.ok) {
    return { statut: antwort.refus ? "BLOCKED" : "FAIL", lu,
      grund: `SEQUENCE FINALE · ${antwort.refus ? `la porte refuse la reprise : « ${antwort.refus} »` : `le jeton vert est toujours sur la ligne de ${ziel.name} apres ${weg.sekunden} s · ${antwortWort(antwort)}`}` };
  }
  return { statut: "PASS", lu };
};

// ------------------------------------------------------------
//  S48 · chefin-lohn-abzuege — DANS LA FENETRE.
//  Hors fenetre : BLOCKED (aucune proposition marquee, et « refaire » ecrit
//  « storniert »). Dans la fenetre, `state:fuelreq` est dans la photo : la
//  confirmation, sa bewegung `lohnabzug` et la cloche `ks-lohnabzug-ma:<id>`
//  sont defaites par la restauration.
//  LE CHOIX, DIT DANS `lu.wahl` : les propositions « vorgeschlagen » (bouton
//  « 💶 Abzug bestätigen », `button.btn-prim.sm`) ; parmi elles celles de
//  l homme de la chaine S (m01, kraftstoff-2.mjs `S_MITARBEITER`) si
//  kraftstoff-lohnabzug-vorschlagen en a pose une ; puis la PLUS RECENTE par
//  la trace de la proposition (`.kf-bew-d`, « vorgeschlagen von … · <heure> »,
//  `tsLabel`) ; a defaut d heure lisible, la premiere de la section.
// ------------------------------------------------------------
const ksZeilenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💶");
  if (!sec) return null;
  return [...sec.querySelectorAll(".kf-saldozeile")].map((el) => {
    const chip = el.querySelector(".kf-chip");
    const fns = [...el.querySelectorAll("span.fns")].map((x) => n(x.innerText));
    const spuren = [...el.querySelectorAll(".kf-bew-d")].map((x) => n(x.innerText).slice(0, 160));
    const name = n((el.querySelector(".kf-saldozeile-n") || {}).innerText);
    return {
      name, betrag: n((el.querySelector(".kf-bew-b") || {}).innerText),
      monat: fns[0] || "", anlass: fns[1] || "", spuren,
      key: [name, fns[0] || "", fns[1] || "", spuren[0] || ""].join("|"),
      chipKlasse: chip ? [...chip.classList].filter((c) => c !== "kf-chip").join(" ") : "",
      chipText: chip ? n(chip.innerText) : null,
      kannBestaetigen: !!el.querySelector("button.btn-prim.sm"),
      rechtEntzogen: (() => { const s = el.querySelector('[data-recht="lohn_abzuege"]'); return s ? n(s.innerText) : null; })(),
    };
  });
});
const ksZeileVon = (page, key) => page.evaluate((k) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💶");
  if (!sec) return null;
  const el = [...sec.querySelectorAll(".kf-saldozeile")].find((z) => {
    const fns = [...z.querySelectorAll("span.fns")].map((x) => n(x.innerText));
    const sp = [...z.querySelectorAll(".kf-bew-d")].map((x) => n(x.innerText).slice(0, 160));
    return [n((z.querySelector(".kf-saldozeile-n") || {}).innerText), fns[0] || "", fns[1] || "", sp[0] || ""].join("|") === k;
  });
  if (!el) return null;
  const chip = el.querySelector(".kf-chip");
  return { chipKlasse: chip ? [...chip.classList].filter((c) => c !== "kf-chip").join(" ") : "", chipText: chip ? n(chip.innerText) : null,
    betrag: n((el.querySelector(".kf-bew-b") || {}).innerText), spuren: [...el.querySelectorAll(".kf-bew-d")].map((x) => n(x.innerText).slice(0, 160)) };
}, key);

/**
 * LA PROPOSITION DE LA CHEFIN, AU LEITSTAND — seulement dans la fenetre, et
 * seulement quand aucune proposition n attend dans « 💶 KRAFTSTOFF-ABZÜGE ».
 *
 * Kraftstoff › volet « 🧾 Belege & Konten » › section « € MITARBEITER-KONTEN »
 * (reperee par son pictogramme) › la ligne d un compte NEGATIF qui offre
 * « 💶 Vom Lohn abziehen » et ne porte pas deja la pastille ambre d une
 * proposition. L homme est, dans l ordre : celui dont lohn-abzuege-kraftstoff-
 * storno vient de rouvrir la dette (carnet), m01 (la chaine S), le premier
 * compte negatif. Le montant n est pas saisi : il EST la dette du moment
 * (`schuldVon`, kraftstoff/repository.js). Le fait se relit sur la pastille
 * ambre qui remplace le bouton. Ecrit : state:fuelreq (proposition
 * « vorgeschlagen », vorgeschlagenVon/Am), state:notifv2 (cloche
 * ks-lohnabzug-ma:<id> a l homme), state:eventlog — rendus par la restauration.
 */
async function schlussSelbstVorschlagen(page, o) {
  const nav = await zuAnsicht(page, o, "PLANUNG", "Kraftstoff", "fuel");
  if (!nav.ok) return { ok: false, grund: `ecran « Kraftstoff » (fuel) non atteint : ${nav.grund}` };
  const volet = await aufFaktWarten(page, (p) => p.evaluate(() => {
    const bs = [...document.querySelectorAll(".seg2.wide[role=tablist] button[role=tab]")];
    const b = bs.find((x) => String(x.innerText || "").trim().startsWith("🧾"));
    if (!b) return null;
    if (b.getAttribute("aria-selected") === "true") return { aktiv: true };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return null;
  }), 20, 700);
  if (!volet.ok) return { ok: false, grund: "le volet « 🧾 Belege & Konten » du Leitstand ne devient pas actif en 20 s (.seg2.wide[role=tablist])" };
  const kontenLesen = () => page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const betrag = (t) => {
      const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
      return m ? Number(m[1].replace(/\./g, "").replace(",", ".")) : null;
    };
    const sek = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "€");
    if (!sek) return null;
    return [...sek.querySelectorAll(".kf-saldozeile")].map((z) => {
      const chip = z.querySelector(".kf-chip.amber");
      return {
        name: n((z.querySelector(".kf-saldozeile-n") || {}).innerText),
        saldo: betrag((z.querySelector(".kf-bew-b") || {}).innerText),
        saldoText: n((z.querySelector(".kf-bew-b") || {}).innerText),
        chip: chip ? n(chip.innerText) : null,
        knopf: [...z.querySelectorAll("button")].some((b) => n(b.innerText).startsWith("💶") && !b.disabled),
      };
    }).filter((x) => x.name);
  });
  const da = await aufFaktWarten(page, async () => (await kontenLesen()) || null, 40, 800);
  if (!da.ok) return { ok: false, grund: "la section « € MITARBEITER-KONTEN » du Leitstand ne se rend pas en 40 s" };
  const frei = da.wert.filter((k) => k.saldo != null && k.saldo < 0 && k.knopf && !k.chip);
  const notiz = schlussNotizLesen("lohn-abzuege-kraftstoff-storno");
  const ausCarnet = notiz && notiz.dette_rouverte ? frei.find((k) => k.name === notiz.dette_rouverte) : null;
  const ziel = ausCarnet || frei.find((k) => k.name === maName("m01")) || frei[0] || null;
  if (!ziel) {
    return { ok: false, negative: da.wert.filter((k) => k.saldo != null && k.saldo < 0).map((k) => ({ name: k.name, saldo: k.saldoText, chip: k.chip })),
      grund: "aucun compte carburant NEGATIF n offre « 💶 Vom Lohn abziehen » sans proposition deja en cours" };
  }
  const marke = await toastWache(page);
  const clic = await page.evaluate((name) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "€");
    const z = sek && [...sek.querySelectorAll(".kf-saldozeile")].filter((x) => n((x.querySelector(".kf-saldozeile-n") || {}).innerText) === name);
    if (!z || z.length !== 1) return { ok: false, grund: `${z ? z.length : 0} ligne(s) de compte au nom de « ${name} »` };
    const b = [...z[0].querySelectorAll("button")].find((x) => n(x.innerText).startsWith("💶") && !x.disabled);
    if (!b) return { ok: false, grund: `la ligne de « ${name} » n offre plus « 💶 Vom Lohn abziehen »` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText) };
  }, ziel.name);
  if (!clic.ok) return { ok: false, grund: clic.grund };
  const boite = await aufFaktWarten(page, frageDa, 3, 300);
  if (boite.ok) {
    const f = await frageJa(page, { anker: "chefin-lohn-abzuege · Vorbereitung" });
    if (!f.ok) return { ok: false, grund: `la boite de la proposition n a pas pu etre confirmee : ${f.grund}` };
  }
  const antwort = await antwortAbwarten(page, marke, { sekunden: 60, nachlauf: 20 });
  const chip = await aufFaktWarten(page, async () => {
    const l = await kontenLesen();
    const k = l && l.find((x) => x.name === ziel.name);
    return k && k.chip ? k : null;
  }, antwort.refus ? 5 : SCHLUSS_S, 1000);
  if (!chip.ok) {
    return { ok: false, grund: antwort.refus ? `la porte refuse la proposition : « ${antwort.refus} »`
      : `la ligne de « ${ziel.name} » ne porte pas la pastille ambre d une proposition ${chip.sekunden} s apres « 💶 » · ${antwortWort(antwort)}` };
  }
  return { ok: true, name: ziel.name, saldo: ziel.saldoText, pastille: chip.wert.chip,
    herkunft: ausCarnet ? "la dette rouverte par lohn-abzuege-kraftstoff-storno (carnet)" : (ziel.name === maName("m01") ? "m01, l homme de la chaine S" : "le premier compte negatif du Leitstand") };
}

const kernLohnAbzuege = GESTE["chefin-lohn-abzuege"];
GESTE["chefin-lohn-abzuege"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernLohnAbzuege(page, o, g);
  const tor = await schlussTor(page, "chefin-lohn-abzuege");
  if (tor) return tor;
  const schluss = schlussLu(
    "state:fuelreq (si aucune proposition n attendait : la proposition de la chefin au Leitstand, « vorgeschlagen » ; puis la retenue : status bestaetigt, bestaetigtVon/Am, ausgleichId, monat, betrag eventuellement plafonne ; bewegung « lohnabzug » au compte carburant de l homme), state:notifv2 (cloche ks-lohnabzug-ma:<id> REMPLACEE par son issue), state:eventlog",
    ["state:fuelreq", "state:notifv2", "state:eventlog"], "rien du magasin");
  const nav = await zuAnsicht(page, o, "VERWALTUNG", "Lohn (automatisch)", "lohnauto");
  if (!nav.ok) return { statut: "BLOCKED", lu: { aktiv: nav.aktiv, schluss }, grund: `SEQUENCE FINALE · ${nav.grund}` };
  const reiter = await lohnReiter(page, 4);          // 4 = Abzüge
  if (!reiter.ok) return { statut: "BLOCKED", lu: { reiter, schluss }, grund: `SEQUENCE FINALE · ${reiter.grund}` };
  const bereit = await aufFaktWarten(page, async () => (await ksZeilenLesen(page)) || null, 40, 800);
  const zeilen = bereit.ok ? bereit.wert : [];
  if (!bereit.ok) return { statut: "BLOCKED", lu: { schluss }, grund: "SEQUENCE FINALE · la section « 💶 KRAFTSTOFF-ABZÜGE » ne se rend pas en 40 s" };
  const refus = zeilen.find((z) => z.rechtEntzogen);
  if (refus) return { statut: "BLOCKED", lu: { zeilen, schluss }, grund: `SEQUENCE FINALE · l onglet Abzüge refuse l ecriture a ce profil : « ${refus.rechtEntzogen} »` };
  let offen = zeilen.filter((z) => z.kannBestaetigen);
  let vorbereitung = null;
  if (!offen.length) {
    // LA PREPARATION DE LA FENETRE : aucune proposition n attend (la semence S
    // du profil kraftstoff a ete consommee par lohn-abzuege-kraftstoff-decide,
    // puis reprise par lohn-abzuege-kraftstoff-storno, qui a ROUVERT la dette
    // de l homme). La Geschäftsführung porte le domaine « kraftstoff »
    // (SCHREIB_BEREICHE.kraftstoff : master, chefin, kraftstoff) : elle
    // propose elle-meme la retenue au Leitstand, puis l inscrit ici.
    vorbereitung = await schlussSelbstVorschlagen(page, o);
    if (!vorbereitung.ok) {
      return { statut: "BLOCKED", lu: { zeilen: zeilen.map((z) => ({ name: z.name, betrag: z.betrag, klasse: z.chipKlasse })), vorbereitung, schluss },
        grund: `SEQUENCE FINALE · aucune proposition « vorgeschlagen » a inscrire (${zeilen.length} ligne(s), pastilles ${zeilen.map((z) => z.chipKlasse).join(", ") || "aucune"}), et la chefin n a pas pu en proposer une au Leitstand : ${vorbereitung.grund}. PRECONDITION DANS LA FENETRE : une dette carburant OUVERTE — lohn:lohn-abzuege-kraftstoff-storno (rang 21) en rouvre une en reprenant une retenue confirmee` };
    }
    const nav2 = await zuAnsicht(page, o, "VERWALTUNG", "Lohn (automatisch)", "lohnauto");
    const reiter2 = nav2.ok ? await lohnReiter(page, 4) : { ok: false, grund: nav2.grund };
    if (!reiter2.ok) return { statut: "FAIL", lu: { vorbereitung, schluss }, grund: `SEQUENCE FINALE · la proposition de ${vorbereitung.name} a ete posee au Leitstand, mais l onglet Abzüge ne se rouvre pas : ${reiter2.grund}` };
    const da = await aufFaktWarten(page, async () => {
      const l = await ksZeilenLesen(page);
      return l && l.some((z) => z.kannBestaetigen && z.name === vorbereitung.name) ? l : null;
    }, SCHLUSS_S, 1000);
    if (!da.ok) return { statut: "FAIL", lu: { vorbereitung, schluss }, grund: `SEQUENCE FINALE · la proposition posee au Leitstand pour ${vorbereitung.name} ne parait pas dans « 💶 KRAFTSTOFF-ABZÜGE » avec « 💶 Abzug bestätigen » en ${da.sekunden} s` };
    offen = da.wert.filter((z) => z.kannBestaetigen && z.name === vorbereitung.name);
  }
  const kette = maName("m01");
  const vonKette = offen.filter((z) => z.name === kette);
  const pool = vonKette.length ? vonKette : offen;
  const uhr = await seitenMinute(page).catch(() => null);
  const minuteVon = (z) => (uhr ? zeileMinute(z.spuren[0] || "", uhr.tag) : null);
  const mitZeit = pool.map((z) => ({ z, t: minuteVon(z) })).filter((x) => x.t != null).sort((a, b) => b.t - a.t);
  const ziel = mitZeit.length ? mitZeit[0].z : pool[0];
  const wahl = {
    kandidaten: offen.map((z) => ({ name: z.name, betrag: z.betrag, monat: z.monat, spur: z.spuren[0] || null })),
    kette_s: vonKette.length ? `${vonKette.length} proposition(s) de ${kette}, l homme de la chaine S` : `aucune proposition de ${kette} (chaine S absente) : choix parmi toutes`,
    regel: mitZeit.length ? "la plus recente par l heure de sa trace « vorgeschlagen … »" : "aucune heure lisible dans les traces : la premiere de la section",
    gewaehlt: { name: ziel.name, betrag: ziel.betrag, monat: ziel.monat, spur: ziel.spuren[0] || null },
  };
  const marke = await toastWache(page);
  const clic = await page.evaluate((k) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "💶");
    const treffer = sec ? [...sec.querySelectorAll(".kf-saldozeile")].filter((z) => {
      const fns = [...z.querySelectorAll("span.fns")].map((x) => n(x.innerText));
      const sp = [...z.querySelectorAll(".kf-bew-d")].map((x) => n(x.innerText).slice(0, 160));
      return [n((z.querySelector(".kf-saldozeile-n") || {}).innerText), fns[0] || "", fns[1] || "", sp[0] || ""].join("|") === k;
    }) : [];
    if (treffer.length !== 1) return { ok: false, grund: `${treffer.length} ligne(s) portent la clef de la proposition choisie : on ne clique pas` };
    const b = treffer[0].querySelector("button.btn-prim.sm");
    if (!b || b.disabled) return { ok: false, grund: "le bouton « 💶 Abzug bestätigen » est absent ou ferme sur la ligne choisie" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText) };
  }, ziel.key);
  if (!clic.ok) return { statut: "FAIL", lu: { wahl, schluss }, grund: `SEQUENCE FINALE · ${clic.grund}` };
  // LA BOITE NOMME L HOMME (LohnabzuegeTab.jsx, « Abzug vom Lohn bestätigen? ») :
  // on la lit AVANT de confirmer ; si elle en nomme un autre, on annule.
  const boite = await aufFaktWarten(page, (p) => p.evaluate(() => {
    const b = document.querySelector(".frage-box");
    return b ? String(b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null;
  }), 15, 300);
  if (!boite.ok) return { statut: "FAIL", lu: { wahl, schluss }, grund: "SEQUENCE FINALE · « 💶 Abzug bestätigen » n a ouvert aucune boite" };
  if (!boite.wert.includes(ziel.name)) {
    const zu = await frageNein(page);
    return { statut: "FAIL", lu: { wahl, frage: boite.wert, abgebrochen: zu, schluss }, grund: `SEQUENCE FINALE · la boite ne nomme pas « ${ziel.name} » (« ${boite.wert.slice(0, 160)} ») : ${zu ? "annulee" : "ET ELLE N A PAS PU ETRE ANNULEE"}, rien n est confirme` };
  }
  const f = await frageJa(page, { anker: "chefin-lohn-abzuege" });
  if (!f.ok) return { statut: "FAIL", lu: { wahl, frage: boite.wert, schluss }, grund: `SEQUENCE FINALE · la boite n a pas pu etre confirmee : ${f.grund}` };
  const antwort = await antwortAbwarten(page, marke, { sekunden: 60, nachlauf: 20 });
  const gruen = await aufFaktWarten(page, async () => {
    const z = await ksZeileVon(page, ziel.key);
    return z && /\bgruen\b/.test(z.chipKlasse) ? z : null;
  }, antwort.refus ? 5 : SCHLUSS_S, 1000);
  const lu = { wahl, vorbereitung, frage: f.frage, antwort: antwort.antwort, nachher: gruen.wert || (await ksZeileVon(page, ziel.key)), gewartet_s: gruen.sekunden, schluss };
  if (!gruen.ok) {
    return { statut: antwort.refus ? "BLOCKED" : "FAIL", lu,
      grund: `SEQUENCE FINALE · ${antwort.refus ? `la porte refuse l inscription : « ${antwort.refus} » (mois de la retenue clos — monatsTor —, ou dette deja soldee)` : `la retenue de ${ziel.name} ne porte pas la pastille verte (.kf-chip.gruen) apres ${gruen.sekunden} s · ${antwortWort(antwort)}`}` };
  }
  if (gruen.wert.betrag && gruen.wert.betrag !== ziel.betrag) lu.gekuerzt = `propose ${ziel.betrag}, retenu ${gruen.wert.betrag} : le plafond du disponible a mordu`;
  schlussNotizSchreiben("chefin-lohn-abzuege", { gespielt: true, key: ziel.key, name: ziel.name, monat: ziel.monat });
  return { statut: "PASS", lu };
};

// ------------------------------------------------------------
//  S49 · chefin-monat-schliessen — DANS LA FENETRE : 2026-10 SE FERME POUR
//  DE VRAI.
//  Le mois est celui de l HORLOGE, trouve OUVERT (📋) ; s il est deja clos,
//  c est que l ordre de la fenetre n a pas ete tenu — BLOCKED, rien n est
//  rouvert ici (la reouverture est la fonction de chefin-monat-oeffnen, qui
//  SUIT cette ancre). Le bouton est celui que le panneau offre, reconnu a son
//  « 🔒 » : « Trotzdem schließen » tant que 2026-10 porte des points ouverts
//  (162 au tour 4), « Monat schließen » s il est pret. La boite exige le MOT
//  (« SCHLIESSEN ») : il est lu dans le placeholder du champ, jamais ecrit
//  ici. PASS sur le 🔒 relu dans le panneau APRES la reponse de la porte ;
//  les lignes de Verlauf `lohn_monat_geschlossen` et
//  `dokumentation_monat_archiviert` sont MESUREES (plancher avant / apres),
//  elles ne tranchent pas.
//  Ecrit : state:monatsabschluss (status, geschlossenVon/Am, erzwungen,
//  schnappschuss, verlauf, herkunftFelder), state:dokumentationen (le livre
//  du mois de CHAQUE Abteilung archive « endgueltig », numero et version au
//  registre), file:<id> + state:fileindex (les PDF deposes), state:notifv2
//  (deux cloches `lohn-monat-geschlossen:2026-10:dispo:chefin|lohn`),
//  state:eventlog. Tout est dans BACKUP_KEYS ; les binaires nes apres la
//  photo sont effaces par la restauration (S94, `blobsDerFamilie`). Les
//  NUMEROS de registre consommes redeviennent libres : le prochain
//  archivage apres la restauration les reprendra — c est voulu, aucune
//  piece numerotee ne survit a la fenetre.
// ------------------------------------------------------------
const kernMonatSchliessen = GESTE["chefin-monat-schliessen"];
GESTE["chefin-monat-schliessen"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernMonatSchliessen(page, o, g);
  const tor = await schlussTor(page, "chefin-monat-schliessen");
  if (tor) return tor;
  const schluss = schlussLu(
    "state:monatsabschluss (cloture, photo, erzwungen), state:dokumentationen (livres du mois « endgueltig », numeros), file:<id> + state:fileindex (PDF des livres), state:notifv2 (2 cloches), state:eventlog (lohn_monat_geschlossen, dokumentation_archiviert, dokumentation_monat_archiviert)",
    ["state:monatsabschluss", "state:dokumentationen", "state:fileindex", "file:<id>", "state:notifv2", "state:eventlog"],
    "rien du magasin — mais le mois RESTE CLOS jusqu a chefin-monat-oeffnen (ou jusqu a la restauration) : toute ecriture datee de ce mois est refusee entre-temps");
  const monat = await monatJetzt(page);
  const spurVorher = await verlaufZaehlen(page, o, ["lohn_monat_geschlossen", "dokumentation_monat_archiviert"]);
  const auf = await lohnMonatOeffnen(page, o, monat);
  if (!auf.ok) return { statut: "BLOCKED", lu: { monat, schluss }, grund: `SEQUENCE FINALE · ${auf.grund}` };
  const l0 = await aufFaktWarten(page, abschlussLage, 40, 900);
  if (!l0.ok) return { statut: "BLOCKED", lu: { monat, schluss }, grund: `SEQUENCE FINALE · le panneau MONATSABSCHLUSS de ${monat} ne se rend pas en 40 s` };
  const vorher = l0.wert;
  if (vorher.geschlossen) {
    return { statut: "BLOCKED", lu: { monat, vorher: { chip: vorher.chip, erzwungen: vorher.erzwungen }, schluss },
      grund: `SEQUENCE FINALE · ${monat} est DEJA clos (🔒, « ${vorher.chip} ») : l ordre de la fenetre veut ce mois OUVERT a l arrivee de cette ancre (chefin-monat-oeffnen ou lohn-abschluss-oeffnen d abord). Rien n est rouvert ici` };
  }
  if (!vorher.schliessbar) {
    return { statut: "BLOCKED", lu: { monat, vorher, schluss }, grund: `SEQUENCE FINALE · le panneau de ${monat} n offre aucun bouton « 🔒 » : le domaine « abschluss » ne porte pas ce profil, ou le mois est en lecture seule` };
  }
  const marke = await toastWache(page);
  const clic = await abschlussKlick(page, "zu");
  if (!clic.ok) return { statut: "FAIL", lu: { monat, vorher, schluss }, grund: `SEQUENCE FINALE · ${clic.grund}` };
  const f = await frageJa(page, { wortAusPlatzhalter: true, anker: "chefin-monat-schliessen" });
  if (!f.ok) return { statut: "FAIL", lu: { monat, vorher, knopf: clic.label, frage: f.frage, schluss }, grund: `SEQUENCE FINALE · la question « Monat … endgültig schließen? » n a pas pu etre confirmee : ${f.grund}` };
  const antwort = await antwortAbwarten(page, marke, { sekunden: 120, nachlauf: 20 });
  const zu = await aufFaktWarten(page, async (p) => {
    const l = await abschlussLage(p);
    return l && l.geschlossen ? l : null;
  }, antwort.refus ? 5 : SCHLUSS_S, 1500);
  const nachher = zu.wert || (await abschlussLage(page));
  const spurNachher = await verlaufZaehlen(page, o, ["lohn_monat_geschlossen", "dokumentation_monat_archiviert"]);
  const lu = {
    monat, knopf: clic.label, frage: f.frage, gefuellt: f.gefuellt, antwort: antwort.antwort, antwort_nach_s: antwort.nach_s,
    vorher: { geschlossen: vorher.geschlossen, chip: vorher.chip, titel: vorher.titel, schliessKnopf: vorher.schliessKnopf },
    nachher: nachher && { geschlossen: nachher.geschlossen, chip: nachher.chip, erzwungen: nachher.erzwungen, text: String(nachher.text || "").slice(0, 400) },
    gewartet_s: zu.sekunden,
    verlauf: {
      lohn_monat_geschlossen: spurVorher.ok && spurNachher.ok ? spurDelta(spurVorher.zahl, spurNachher.zahl, "lohn_monat_geschlossen") : null,
      dokumentation_monat_archiviert: spurVorher.ok && spurNachher.ok ? spurDelta(spurVorher.zahl, spurNachher.zahl, "dokumentation_monat_archiviert") : null,
      lecture: "mesure, pas verdict : un plancher qui monte prouve la ligne neuve de la cloture et celle de l archivage des livres",
    },
    fuer: "chefin-monat-oeffnen (sans variable) rouvre ce mois juste apres ; lohn-abschluss-erzwungen le referme ensuite a son tour",
    schluss,
  };
  if (!zu.ok) {
    return { statut: antwort.refus ? "BLOCKED" : "FAIL", lu,
      grund: `SEQUENCE FINALE · ${antwort.refus ? `la porte refuse la cloture de ${monat} : « ${antwort.refus} »` : `le panneau de ${monat} porte toujours 📋 apres ${zu.sekunden} s · ${antwortWort(antwort)}`}` };
  }
  schlussNotizSchreiben("chefin-monat-schliessen", { gespielt: true, monat, erzwungen: !!(nachher && nachher.erzwungen) });
  return { statut: "PASS", lu };
};

// ------------------------------------------------------------
//  S50 · chefin-bestaetigung-stellvertretend — DANS LA FENETRE.
//  Le Kern joue d abord : il PASSE quand une carte nomme une Schicht en
//  attente, ou quand le depot marque du lot est deja dans la file. Il ne rend
//  la main a la branche armee que sur son BLOCKED de conception : « les
//  cartes ouvertes a la saisie ne nomment aucune Schicht en attente ».
//
//  LE CHOIX LE PLUS SUR, ET POURQUOI. Deux voies etaient offertes : une
//  Rückmeldung sur une Schicht FUTURE du monde, ou un Kasten seme pour le lot.
//  La premiere ecrit UNE entree dans `state:warueck` (file de validation de
//  l Einsatzleitung) et rien d autre : `rueckmeldungErfassen` n applique RIEN
//  au plan (bestaetigung/befehle.js), aucune cloche ne part. Semer un Kasten
//  ecrirait `plan:week:*`, `state:conf` et deux cloches par homme, sous un
//  profil qui n est pas celui du Plan. On prend donc la Rückmeldung POSITIVE
//  (jamais un refus : §7.10), sur une Schicht qui n est pas passee.
//  « PASSEE » SE LIT SANS MOT : avant que le motif soit tape, le bouton « ✓ »
//  d une Schicht passee est FERME et porte un `title` (UnbestaetigtBoard.jsx,
//  `sperre = busy || (nach && fehltGrund)`) ; celui d une Schicht a venir est
//  ouvert, sans title. La ligne est retenue sur cet etat, puis le motif est
//  tape, puis elle seule est cliquee. PASS sur la carte `.ub-rk` NOUVELLE qui
//  porte la marque du lot.
// ------------------------------------------------------------
const kernStellvertretend = GESTE["chefin-bestaetigung-stellvertretend"];
GESTE["chefin-bestaetigung-stellvertretend"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernStellvertretend(page, o, g);
  const tor = await schlussTor(page, "chefin-bestaetigung-stellvertretend");
  if (tor) return tor;
  const kern = await kernStellvertretend(page, o, g);
  if (!kern || kern.statut !== "BLOCKED") return kern;
  const schluss = schlussLu("state:warueck (une Rückmeldung « bestaetigt », umfang « schicht », quelle, grund marque du lot, erfasstVon)",
    ["state:warueck"], "rien : aucune cloche, aucun plan touche tant que l Einsatzleitung ne valide pas");
  const nav = await zuAnsicht(page, o, "KOMMUNIKATION", "Bestätigungen", "unbest");
  if (!nav.ok) return { statut: "BLOCKED", lu: { kern, schluss }, grund: `SEQUENCE FINALE · ${nav.grund}` };
  const lesen = () => page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return {
      karten: [...document.querySelectorAll(".ub-row")].map((el) => ({
        name: n((el.querySelector(".ub-name b") || {}).innerText || ""),
        kannErfassen: !!(el.querySelector(".ub-btns button.btn-ghost.sm") && !el.querySelector(".ub-btns button.btn-ghost.sm").disabled),
        chips: [...el.querySelectorAll(".ub-name .ub-chip")].map((x) => n(x.innerText)),
      })),
      rueckmeldungen: [...document.querySelectorAll(".ub-rk")].map((el) => n(el.innerText).slice(0, 400)),
    };
  });
  const vorher = await lesen();
  const kandidaten = vorher.karten.filter((k) => k.name && k.kannErfassen && vorher.karten.filter((x) => x.name === k.name).length === 1);
  if (!kandidaten.length) return { statut: "BLOCKED", lu: { kern, vorher, schluss }, grund: `SEQUENCE FINALE · aucune carte a nom unique n offre « 💬 Rückmeldung erfassen » actif (${vorher.karten.length} carte(s))` };
  const versuche = [];
  for (const k of kandidaten) {
    const ouvre = await page.evaluate((nm) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const els = [...document.querySelectorAll(".ub-row")].filter((x) => n((x.querySelector(".ub-name b") || {}).innerText || "") === nm);
      if (els.length !== 1) return false;
      if (els[0].querySelector(".ub-erf")) return true;
      const b = els[0].querySelector(".ub-btns button.btn-ghost.sm");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return true;
    }, k.name);
    if (!ouvre) { versuche.push({ name: k.name, grund: "le panneau ne s ouvre pas" }); continue; }
    const reihen = await aufFaktWarten(page, (p) => p.evaluate((nm) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const els = [...document.querySelectorAll(".ub-row")].filter((x) => n((x.querySelector(".ub-name b") || {}).innerText || "") === nm);
      const erf = els.length === 1 ? els[0].querySelector(".ub-erf") : null;
      if (!erf) return null;
      return [...erf.querySelectorAll(".ub-erf-s")].map((r) => {
        const b = r.querySelector("button.bst-ok.mini");
        return { text: n((r.querySelector("span") || {}).innerText || ""), da: !!b, zu: !!(b && b.disabled), titel: b ? String(b.title || "") : "" };
      });
    }, k.name), 15, 400);
    const kommend = (reihen.wert || []).filter((r) => r.da && !r.zu && !r.titel && r.text);
    if (!reihen.ok || !kommend.length) {
      versuche.push({ name: k.name, reihen: reihen.wert || null, grund: "aucune Schicht a venir (bouton « ✓ » ouvert et sans title avant le motif) dans le panneau" });
      await page.evaluate((nm) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const el = [...document.querySelectorAll(".ub-row")].find((x) => n((x.querySelector(".ub-name b") || {}).innerText || "") === nm);
        const b = el && el.querySelector(".ub-btns button.btn-ghost.sm");
        if (b && el.querySelector(".ub-erf")) b.click();
      }, k.name).catch(() => null);
      continue;
    }
    const schicht = kommend[0].text;
    const tag = await tagImBild(page);
    const grund = MOTIF("Schlusssequenz · stellvertretend erfasst, positive Rückmeldung auf eine kommende Schicht")
      + ` · chefin-bestaetigung-stellvertretend${tag ? ` · ${tag}` : ""}`;
    const feld = await page.evaluate(({ nm, g }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const el = [...document.querySelectorAll(".ub-row")].find((x) => n((x.querySelector(".ub-name b") || {}).innerText || "") === nm);
      const ta = el && el.querySelector(".ub-erf textarea.inp");
      if (!ta) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      ta.focus(); setter.call(ta, String(g));
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, { nm: k.name, g: grund });
    if (!feld) return { statut: "FAIL", lu: { kern, karte: k, schluss }, grund: "SEQUENCE FINALE · le champ de motif du panneau (.ub-erf textarea) est absent" };
    await warten(400);
    const marke = await toastWache(page);
    const clic = await page.evaluate(({ nm, s }) => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const el = [...document.querySelectorAll(".ub-row")].find((x) => n((x.querySelector(".ub-name b") || {}).innerText || "") === nm);
      const r = el && [...el.querySelectorAll(".ub-erf .ub-erf-s")].find((x) => n((x.querySelector("span") || {}).innerText || "") === s);
      const b = r && r.querySelector("button.bst-ok.mini");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return true;
    }, { nm: k.name, s: schicht });
    if (!clic) return { statut: "FAIL", lu: { kern, karte: k, schicht, schluss }, grund: `SEQUENCE FINALE · le « ✓ » de « ${schicht} » s est ferme entre la lecture et le clic` };
    const antwort = await antwortAbwarten(page, marke, { sekunden: 60, nachlauf: 20 });
    const neu = await aufFaktWarten(page, async () => {
      const jetzt = (await lesen()).rueckmeldungen;
      const neuf = jetzt.filter((t) => !vorher.rueckmeldungen.includes(t) && t.includes(MARKE));
      return neuf.length ? neuf : null;
    }, antwort.refus ? 5 : SCHLUSS_S, 1000);
    const lu = { kern_grund: kern.grund, mitarbeiter: k.name, chips: k.chips, schicht, motif: grund, versuche,
      rueckmeldungen_vorher: vorher.rueckmeldungen.length, neue_rueckmeldung: neu.wert || null, antwort: antwort.antwort, gewartet_s: neu.sekunden,
      wahl: "Rückmeldung positive sur une Schicht a venir du monde, plutot qu un Kasten seme : une seule entree dans state:warueck, rien au plan",
      schluss };
    if (!neu.ok) {
      return { statut: antwort.refus ? "BLOCKED" : "FAIL", lu,
        grund: `SEQUENCE FINALE · ${antwort.refus ? `la porte refuse : « ${antwort.refus} »` : `aucune carte nouvelle portant « ${MARKE} » dans la file de validation apres ${neu.sekunden} s · ${antwortWort(antwort)}`}` };
    }
    return { statut: "PASS", lu };
  }
  return { statut: "BLOCKED", lu: { kern, versuche, schluss },
    grund: `SEQUENCE FINALE · aucune des ${kandidaten.length} carte(s) n offre une Schicht a venir : ${versuche.map((v) => `${v.name} — ${v.grund}`).join(" · ")}` };
};

// ------------------------------------------------------------
//  S49 · chefin-monat-oeffnen — DANS LA FENETRE, LA MOITIE « ROUVRIR » DE LA
//  PAIRE.
//  Hors fenetre, le mois de l horloge est OUVERT et la fonction n a rien a
//  rouvrir (BLOCKED au tour 5 : « mois ouvert, rien a rouvrir »). Dans la
//  fenetre, chefin-monat-schliessen le ferme juste avant (rang 90 du
//  fragment gf) : le Kern trouve alors 2026-10 clos et joue sa fonction
//  entiere — lien « Monat wieder öffnen », motif obligatoire, « Öffnen »,
//  📋 relu. Cette enveloppe n ajoute que la garde d hote et `lu.schluss` ;
//  elle ne rouvre JAMAIS un autre mois que celui de l horloge (le Kern le
//  refuse deja : septembre appartient a master-mois-reouvrir).
//  Ecrit : state:monatsabschluss (status offen, wiedergeoeffnetVon/Am/Grund,
//  sicherungVorOeffnenVom, verlauf), state:eventlog
//  (lohn_monat_wieder_geoeffnet), state:notifv2 (les deux cloches de la
//  cloture REMPLACEES par celles de la reouverture). HORS BACKUP_KEYS :
//  `backup:vor_monat_oeffnen:latest`, que `monatOeffnenSicherung` reecrit si
//  la photo du moment pese au moins autant — la restauration de A NE LA REND
//  PAS. C est pourquoi ce fragment se joue AVANT master-mois-reouvrir (regle
//  du conducteur : les gestes precedent les destructeurs) : la reouverture de
//  septembre, plus tard et plus lourde, reprend ce point de retour pour elle.
// ------------------------------------------------------------
const kernMonatOeffnen = GESTE["chefin-monat-oeffnen"];
GESTE["chefin-monat-oeffnen"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernMonatOeffnen(page, o, g);
  const tor = await schlussTor(page, "chefin-monat-oeffnen");
  if (tor) return tor;
  const notiz = schlussNotizLesen("chefin-monat-schliessen");
  const r = (await kernMonatOeffnen(page, o, g)) || {};
  const schluss = schlussLu(
    "state:monatsabschluss (reouverture de 2026-10), state:eventlog (lohn_monat_wieder_geoeffnet), state:notifv2 (cloches remplacees)",
    ["state:monatsabschluss", "state:eventlog", "state:notifv2"],
    "backup:vor_monat_oeffnen:latest (hors BACKUP_KEYS) : le point de retour « ↶ » du mois porte cette reouverture jusqu a la suivante plus lourde — master-mois-reouvrir, joue apres, le reprend");
  return { ...r, lu: { ...(r.lu || {}), schluss, paire: notiz
    ? `cloture de ${notiz.monat} jouee par chefin-monat-schliessen dans la meme fenetre (carnet du ${notiz.geschrieben || "?"})`
    : "aucun carnet de chefin-monat-schliessen : le mois a ete trouve clos par une autre main, ou il est ouvert (BLOCKED du Kern)" } };
};
