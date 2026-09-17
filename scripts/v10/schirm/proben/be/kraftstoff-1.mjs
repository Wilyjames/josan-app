// ============================================================
//  BLOC BE · kraftstoff · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S122  kraftstoff-annehmen  Leitstand › Anfragen › ✓ Annehmen
//   S122  kraftstoff-ablehnen  Leitstand › Anfragen › ✕ Ablehnen
//   S123  kraftstoff-wieder-oeffnen  Leitstand › Anfragen › ↩ Entscheidung zurücknehmen (rouvrir un refus)
//   S123  kraftstoff-freigabe-korrigieren  Leitstand › Anfragen › ✎ Freigegeben — Korrigieren
//   S124  kraftstoff-tankbeleg-pruefen  Leitstand › Belege & Konten › Prüfung (Eingabe behalten / OCR übernehmen / Korrigieren)
//   S124  kraftstoff-pruefung-wieder-oeffnen  Leitstand › Belege › ↩ Prüfung wieder öffnen
//   S125  kraftstoff-erinnern  Leitstand › Belege › 🔔 Erinnern
//   S125  kraftstoff-belegverlust  Leitstand › Belege › 🚫 Beleg verloren (Belegverlust erfassen)
//   S125  kraftstoff-belegverlust-zuruecknehmen  Leitstand › Belege › ↩ Belegverlust zurücknehmen
//   S126  kraftstoff-buchung-zuruecknehmen  Leitstand › Belege › ↩ Buchung zurücknehmen (dette « argent manquant » posée par erreur)
// ============================================================
//
//  UN SEUL ECRAN, DEUX BARRES D ONGLETS SUPERPOSEES, ET C EST LE PIEGE N° 1.
//
//  L entree « Kraftstoff » du menu rend `KraftstoffFuelView` (src/legacy/
//  App.jsx l.9691-9713), qui porte SA PROPRE barre `.seg2.wide` a deux
//  boutons : « ⛽ Leitstand (Anfragen & Belege) » et « 📊 Auswertung ».
//  DEDANS, `KraftstoffLeitstand` (l.70-82 de son fichier) rend une SECONDE
//  barre `.seg2.wide`, celle des cinq volets : ⛽ Anfragen · 🧾 Belege &
//  Konten · 🛠 Zuordnung · ↩ Rückzahlungen · Σ Bericht.
//
//  Viser `.seg2.wide button` attrape donc les DEUX barres, et
//  `document.querySelector(".seg2.wide button.on")` rend TOUJOURS le bouton
//  de la barre du dessus (« ⛽ Leitstand … »), jamais le volet courant. Une
//  recette qui lit l onglet actif par la conclut « l onglet 🧾 n est pas
//  devenu actif » alors qu il l est. Seule la barre INTERIEURE porte
//  `role="tablist"` et des boutons `role="tab"` avec `aria-selected` : c est
//  par la, et seulement par la, que ce lot choisit et verifie son volet.
//
//  CE QUI DISTINGUE UNE CARTE D UNE AUTRE, ET POURQUOI ON NE LIT PAS LE MOT.
//   · Le volet Anfragen rend une `AnfrageKarte` par demande. Son statut vit
//     dans la PREMIERE pastille de son en-tete (`.kf-item-h > .kf-chip`) et
//     la classe de couleur dit tout : orange = eingereicht, gruen =
//     angenommen, rot = abgelehnt, grau = abgeschlossen (logic.js#statusInfo
//     l.171-181). Le LIBELLE de la pastille passe par `tt()` : il change de
//     langue, la classe non. Les pastilles suivantes sont celles du score de
//     plausibilite et du TÜV : on ne lit jamais « la pastille », on lit LA
//     PREMIERE.
//   · Une carte du volet Anfragen se reconnait a ses deux montants cote a
//     cote (`.kf-lt-betraege`). Le bloc « Zusammen bearbeiten » du meme volet
//     rend lui aussi des `.kf-item` : sans ce filtre, on compte des groupes
//     pour des demandes.
//   · Le volet Belege rend une `TransaktionsKarte` par transaction, dans
//     quatre sections dont la phase est donnee par la classe de la carte :
//     orange = freigegeben (Beleg fehlt), blau = beleg_erhalten (Prüfung
//     ouverte), grau = abgeschlossen. La corbeille des Tankbelege rend, elle
//     aussi, des `.kf-item` (classe `kf-papierkorb`) : ecartee.
//   · Trois blocs differents partagent la classe `.kf-belegok` dans la meme
//     carte : la perte reconnue, l argent manquant, et le controle fait. Le
//     mot qui les nomme est traduit ; le SIGNE en tete, non : « 🚫 » pour la
//     perte, « ✗ » pour la dette, « ✓ » pour le controle. Ce lot range les
//     blocs par leur signe, jamais par leur phrase.
//   · ET CE SIGNE SE LIT PAR POINT DE CODE, JAMAIS PAR `slice(0, 1)`.
//     « ✓ » (U+2713) et « ✗ » (U+2717) tiennent sur une unite UTF-16 ; « 🚫 »
//     (U+1F6AB) en occupe DEUX. `t.slice(0, 1)` n en rendait que la premiere
//     moitie (« \uD83D »), donc `zeichen === "🚫"` etait TOUJOURS faux : la
//     recette ne reconnaissait jamais la perte qu elle venait de poser, la
//     posait sur la carte suivante, puis sur la suivante — et le controle du
//     retrait (« le bloc 🚫 a disparu ») etait vrai AVANT meme le geste.
//     `[...t][0]` lit le caractere entier. La meme prudence vaut pour « 🔎 »
//     et « 🔔 », qui ne sont ici compares que par `startsWith`.
//   · Les montants se lisent PAR POSITION, jamais par leur etiquette :
//     « Vorschlag », « Freigegeben », « Gesendet » passent tous par `tt()`.
//     L ordre des `span` de la ligne `.kf-item-z`, lui, est ecrit dans le
//     JSX et ne change avec aucune langue.
//
//  IDENTIFIER LA MEME CARTE APRES UN RE-RENDU. Une carte n a ni id ni
//  data-attribut, et la liste se retrie a chaque ecriture (`leitstandSortiert` :
//  les demandes ouvertes d abord). On fabrique donc une CLEF a partir de trois
//  textes qui ne bougent pas quand le statut change : le nom
//  (`.kf-item-t`), la ligne de mission (`.kf-item-g`) et l horodatage
//  (`.kf-item-d`). Chaque geste relit la carte PAR SA CLEF, jamais par son
//  rang dans le DOM.
//
//  CE QUE CE LOT NE FAIT PLUS : JOUER SUR UN OBJET TROUVE (revue 2-3).
//  Le staging porte la campagne des quatorze jours JOUEE JUSQU AU BOUT : le
//  gros des demandes y est « abgeschlossen ». Aucune des dix fonctions de ce
//  lot n a donc son objet tout pret, et le profil `kraftstoff` ne peut PAS
//  deposer une Anfrage (c est le Mitarbeiter qui le fait, KraftstoffAnfrage.jsx).
//  La version d avant fabriquait ses preconditions par les portes de RETOUR du
//  module, c est-a-dire sur les dossiers de Wilfrid : une demande VT2609
//  encore ouverte refusee au nom de la recette, un refus de campagne rouvert
//  (et son « ✕ Ablehnungsgrund » efface de l ecran, l effacement servant meme
//  de critere de vert), un Tankbeleg controle rouvert puis laisse a mi-chemin,
//  une Freigabe corrigee de +1,00 € sans que le retour soit une condition, et
//  de l argent envoye sur un dossier clos. Rien de tout cela n etait repris a
//  la fin du lauf, et un FAIL en cours de route laissait la maison dans un
//  etat que personne ne connaissait.
//
//  LA REGLE POSEE ICI. Un geste qui SUPPRIME, ANNULE, DEFAIT, ECRASE ou
//  ROUVRE ne se joue que sur un objet que CETTE recette a fabrique,
//  reconnaissable au mot `BE-KS1` dans un texte VISIBLE de sa carte (motif de
//  Besonderheit, Ablehnungsgrund, Notiz, motif d un bloc « 🚫 » ou « ✗ »,
//  ligne d historique). A defaut, l ancre rend BLOCKED en nommant la semence
//  qui manque. On ne se paie pas non plus d un « on remettra en place
//  apres » : la remise en place n est garantie sur AUCUN chemin de FAIL.
//
//  CE QUI RESTE JOUABLE SUR UN OBJET TROUVE, ET POURQUOI. Deux gestes seuls,
//  parce qu ils ne defont rien :
//   · « 🔔 Erinnern » incremente un compteur et renvoie une cloche a id
//     deterministe (`beleg-fehlt:<belegId>`), qui REMPLACE la precedente au
//     lieu de s empiler. Rien n est perdu, rien n est ferme (§2.3).
//   · « ✓ Eingabe behalten » ferme une Prüfung en retenant EXACTEMENT le
//     montant saisi par le Mitarbeiter. Le magasin ne rebooke que le DELTA
//     entre l ecart deja passe (`verbuchtDifferenz`, pose AU DEPOT par
//     `belegEinreichen`, repository.js l.616) et le nouvel ecart
//     (repository.js l.1366-1372). Ce lot n accepte toutefois une Prüfung
//     TROUVEE que si l ecran montre deja « 🧾 Beleg » EGAL a « Gesendet » : le
//     delta vaut alors zero dans les DEUX lectures possibles du champ, y
//     compris sur un Beleg seme a la main avec `verbuchtDifferenz: 0`. Et le
//     solde du Mitarbeiter, relu avant et apres et attendu jusqu a sa
//     convergence, DOIT etre inchange : ce n est plus une remarque au
//     rapport, c est la CONDITION du PASS.
//
//  LES HUIT AUTRES ANCRES rendent donc BLOCKED sur ce staging, chacune en
//  nommant sa semence. Elles gardent tout leur mecanisme : le jour ou une
//  Anfrage marquee `BE-KS1` est semee cote Mitarbeiter (semis P-*), elles se
//  jouent sans qu une ligne change ici.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE :
//   · LeitstandAnfragen.jsx l.98-183 (les quatre gestes), l.258-271 (les deux
//     montants), l.274-289 (le motif du refus et l historique des revisions),
//     l.292-323 (la porte de retour sur la carte tranchee), l.331-398 (les
//     deux decisions d argent et leurs formulaires).
//   · LeitstandBelege.jsx l.35-163 (la Prüfung et ses trois chemins),
//     l.166-333 (la carte de transaction, la perte, la dette, le controle),
//     l.336-341 (les quatre phases), l.463-516 (les soldes).
//   · RevisionKnopf.jsx : bouton `button.btn-ghost.sm` « ↩ … », puis un bloc
//     `.kf-lt-form.kf-revision` avec son `textarea` et son `.bst-ok` ferme
//     tant que le motif est vide.
//   · Bestaetigen.jsx l.72-150 : la boite de la maison, `.modal.frage-box`,
//     son champ `.frage-voll` et ses deux boutons de `.m-actions`.
//   · LeitstandRueckzahlungen.jsx l.44-69 et l.192-198 : la seule porte qui
//     ecrit une bewegung `storno_vorschuss`, c est-a-dire la seule facon de
//     fabriquer l objet de « ↩ Buchung zurücknehmen » — et elle fait DEUX
//     ecritures quand la porte de retour n en defait qu une. C est pourquoi ce
//     lot ne la joue plus : il attend un objet seme.
//
//  DEUX FAITS DE L APPLICATION RELEVES EN CHEMIN, NON CORRIGES ICI (ils sont
//  au rapport) :
//   ① `monatDerAnfrage` (repository.js l.271-275) coupe les sept premiers
//     caracteres de `schichtInfo.datum` et attend « 2026-10 ». Or ce champ est
//     ecrit par `dateLabel()` (KraftstoffAnfrage.jsx l.288), qui rend
//     « 07.10.26 ». Le test `/^\d{4}-\d{2}$/` echoue, `monatsTor` sort sans
//     rien verifier : la serrure du mois clos est INERTE pour toute Anfrage
//     rattachee a une Schicht. Ce lot ne s appuie pas dessus : il prefere
//     octobre quand le choix existe, et rend BLOCKED en citant le refus si le
//     magasin refuse quand meme.
//   ② Le motif d une « Prüfung wieder öffnen » n est lisible qu une fois la
//     Prüfung REFERMEE : l historique `beleg.revisionen` n est rendu que dans
//     le bloc « ✓ » de la phase abgeschlossen (LeitstandBelege.jsx l.312-318).
//     Entre les deux, l ecran ne dit ni qui a rouvert ni pourquoi. La preuve
//     de la reouverture serait donc le DEPLACEMENT de la carte vers la section
//     « 🔍 » avec sa Prüfung ouverte — c est ce que relit l ancre
//     `kraftstoff-pruefung-wieder-oeffnen`, le jour ou elle aura un Tankbeleg
//     a elle a rouvrir.
// ============================================================
import { warten, eur, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT. Tout ce que ce lot ecrit porte le prefixe
//  `BE-KS1` et le jour du lauf : deux laufs de jours differents ne se
//  marchent pas dessus, et un rejeu du meme jour se reconnait au lieu de
//  fabriquer un second exemplaire (REZEPTE §7.17).
// ------------------------------------------------------------
const PRAEFIX = "BE-KS1";
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
/** Le motif de CE geste, de CE jour. Il se relit sur la carte et ne
 *  ressemble a aucun texte du monde joue. */
const motiv = (g, was) => `${PRAEFIX} ${was} ${tagVon(g)}`;

/** LA MARQUE QUI N APPARTIENT QU A CE LOT. Une carte est « a nous » quand le
 *  mot `BE-KS1` se lit quelque part dans son texte VISIBLE : motif de
 *  Besonderheit de la semence, Ablehnungsgrund, Bearbeitungs-Notiz, motif d un
 *  bloc « 🚫 » ou « ✗ », ligne d historique. Tout geste qui defait, ecrase ou
 *  rouvre passe par ce filtre — jamais par « la premiere carte de la liste ». */
const istUnsere = (c) => !!c && String(c.txt || "").includes(PRAEFIX);

/** Le motif de BLOCKED quand il n y a pas d objet a nous. Il nomme la
 *  semence, parce qu un pupitre qui lit « rien a l ecran » cherche au mauvais
 *  endroit : ce qui manque n est pas une carte, c est une DONNEE SEMEE. */
const saatFehlt = (was) => `${was} — ce lot ne joue plus ce geste sur un dossier de la campagne VT2609 `
  + `(il le supprimerait, l ecraserait ou le rouvrirait sans pouvoir le remettre en etat sur un chemin de FAIL). `
  + `Il faut une semence portant « ${PRAEFIX} » dans un texte visible de la carte : une Kraftstoff-Anfrage deposee `
  + `COTE MITARBEITER (le profil kraftstoff ne peut pas en deposer, KraftstoffAnfrage.jsx), `
  + `par exemple en Besonderheit dont le motif contient « ${PRAEFIX} ».`;

/** Les cinq volets du Leitstand, par leur signe (jamais par leur mot). */
const VOLET = {
  anfragen: "⛽",
  belege: "🧾",
  zuordnung: "🛠",
  rueckzahlungen: "↩",
  bericht: "Σ",
};

/** Le premier montant d un texte, en nombre. « 50,00 € » → 50.
 *  On ne se sert PAS de `zahl()` du module commun : elle retire toutes les
 *  lettres de la chaine entiere et recolle les chiffres de ce qui reste, ce
 *  qui melange un montant avec la date d un motif. */
function betragAus(txt) {
  const m = String(txt || "").replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
  if (!m) return null;
  const v = Number(m[1].replace(/\./g, "").replace(",", "."));
  return Number.isFinite(v) ? v : null;
}

// ============================================================
//  1. ATTEINDRE L ECRAN, ET LE BON VOLET
// ============================================================

/** La barre interieure des cinq volets est-elle rendue ? */
const voletBarreDa = (page) => page.evaluate(
  () => !!document.querySelector(".seg2.wide[role=tablist] button[role=tab]"));

/** Clique, dans la barre EXTERIEURE, le bouton « ⛽ Leitstand … ». */
const zurueckZumLeitstandKnopf = (page) => page.evaluate(() => {
  const barres = [...document.querySelectorAll(".seg2.wide")]
    .filter((s) => s.getAttribute("role") !== "tablist");
  for (const s of barres) {
    const b = [...s.querySelectorAll("button")]
      .find((x) => String(x.innerText || "").trim().startsWith("⛽"));
    if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true; }
  }
  return false;
});

/** Le Leitstand Kraftstoff, quel que soit l ecran d ou l on vient.
 *  Rend { ok, wo, grund }. */
async function zumLeitstand(page, o) {
  if (await voletBarreDa(page)) return { ok: true, wo: "deja sur le Leitstand" };

  // La barre EXTERIEURE a pu rester sur « 📊 Auswertung » : on revient sur
  // « ⛽ Leitstand … » sans repasser par le menu (moins de rechargement).
  if (await zurueckZumLeitstandKnopf(page)) {
    for (let i = 0; i < 20; i++) {
      if (await voletBarreDa(page)) return { ok: true, wo: "barre exterieure" };
      await warten(400);
    }
  }

  // Un SEUL groupe porte cette entree : ["PLANUNG", … ["fuel","Kraftstoff"] …]
  // (App.jsx l.2059). L essai d un groupe « KRAFTSTOFF » ne pouvait pas
  // reussir, et il ecrivait dans le motif de BLOCKED le nom d un groupe que le
  // pupitre aurait cherche en vain dans la barre laterale.
  const nav = await naviZu(page, o, "PLANUNG", "Kraftstoff");
  if (!nav.ok) return { ok: false, grund: "l entree « Kraftstoff » du groupe PLANUNG est absente de la barre laterale (c est le seul groupe qui la porte, App.jsx l.2059) : le compte joue ne voit pas ce module" };
  for (let i = 0; i < 40; i++) {
    if (await voletBarreDa(page)) return { ok: true, wo: "menu lateral" };
    if (i === 10) await zurueckZumLeitstandKnopf(page);
    await warten(500);
  }
  // L ecran est bien la, mais sans `kann` (App.jsx l.9702) KraftstoffFuelView
  // rend KraftstoffView : ni barre exterieure, ni barre des cinq volets. Ce
  // n est pas un ecran lent, c est un DROIT absent — et c est cela qu il faut
  // dire au pupitre.
  return { ok: false, grund: "l entree « Kraftstoff » est atteinte mais NI la barre exterieure (« ⛽ Leitstand … ») NI la barre des cinq volets ne se rendent en 20 s : le compte joue n a pas le droit du Leitstand Kraftstoff, l ecran retombe sur la vue Mitarbeiter (KraftstoffFuelView rend KraftstoffView sans `kann`, App.jsx l.9702)" };
}

/** Choisit un volet par son signe et ATTEND qu il soit reellement actif.
 *  Un clic d onglet n est pas une bascule : React refait la liste apres. */
async function volet(page, zeichen, sekunden = 12) {
  const lire = () => page.evaluate(() => {
    const bs = [...document.querySelectorAll(".seg2.wide[role=tablist] button[role=tab]")];
    const aktiv = bs.find((b) => b.getAttribute("aria-selected") === "true");
    return {
      volets: bs.length,
      aktiv: aktiv ? String(aktiv.innerText || "").replace(/\s+/g, " ").trim() : null,
      alle: bs.map((b) => String(b.innerText || "").replace(/\s+/g, " ").trim()),
    };
  });
  const cliquer = () => page.evaluate((z) => {
    const b = [...document.querySelectorAll(".seg2.wide[role=tablist] button[role=tab]")]
      .find((x) => String(x.innerText || "").trim().startsWith(z));
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, zeichen);

  let etat = await lire();
  if (etat.aktiv && etat.aktiv.startsWith(zeichen)) return { ok: true, ...etat };
  if (!(await cliquer()))
    return { ok: false, ...etat, grund: `aucun volet dont le libelle commence par « ${zeichen} » dans la barre interieure (volets vus : ${JSON.stringify(etat.alle)})` };
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    etat = await lire();
    if (etat.aktiv && etat.aktiv.startsWith(zeichen)) { await warten(800); return { ok: true, ...etat }; }
    if (Date.now() >= fin) break;
    await warten(400);
    await cliquer();
  }
  return { ok: false, ...etat, grund: `le volet « ${zeichen} » n est pas devenu actif en ${sekunden} s (actif : « ${etat.aktiv || "aucun"} »)` };
}

/** Le retour a l ecran apres un rechargement (REZEPTE §7.14 et §7.16 :
 *  on attend que les ecritures en vol soient parties AVANT de recharger). */
async function nachladenUndZurueck(page, o, zeichen) {
  await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  await warten(1500);
  await toastsHorchen(page);
  const ecran = await zumLeitstand(page, o);
  if (!ecran.ok) return { ok: false, grund: ecran.grund };
  const v = await volet(page, zeichen);
  return v.ok ? { ok: true } : { ok: false, grund: v.grund };
}

// ============================================================
//  2. LIRE LES CARTES
//
//  Deux lecteurs, un par volet. Chacun rend une liste d objets plats, avec
//  la CLEF qui permet de retrouver la meme carte apres un re-rendu.
// ============================================================

/** Les cartes du volet Anfragen (celles qui portent les deux montants). */
const anfragenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
  const FARBEN = ["orange", "gruen", "rot", "blau", "grau"];
  const betrag = (t) => {
    const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    if (!m) return null;
    const v = Number(m[1].replace(/\./g, "").replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  return [...document.querySelectorAll(".kf-item")]
    .filter((c) => !!c.querySelector(".kf-lt-betraege"))
    .map((c) => {
      const kopf = c.querySelector(".kf-item-h");
      const chip = kopf ? kopf.querySelector(".kf-chip") : null;
      const boxen = [...c.querySelectorAll(".kf-lt-betraege .kf-lt-b")];
      const akt = c.querySelector(".kf-lt-akt.no-print");
      const annehmen = akt ? akt.querySelector(":scope > button.bst-ok") : null;
      const ablehnen = akt ? akt.querySelector(":scope > button.bst-nein") : null;
      const name = q(c, ".kf-item-t");
      const gruppe = q(c, ".kf-item-g");
      const zeit = q(c, ".kf-item-d");
      const dateien = [...c.querySelectorAll(".kf-datei button.linkbtn")];
      const hinweise = [...c.querySelectorAll(".hint")].map((h) => n(h.innerText)).filter(Boolean);
      return {
        schluessel: [name, gruppe, zeit].join(" ¦ "),
        name, gruppe, zeit,
        pastille: chip ? (FARBEN.find((f) => chip.classList.contains(f)) || "") : "",
        pastilleWort: chip ? n(chip.innerText) : "",
        klasse: String(c.className || ""),
        txt: n(c.innerText).slice(0, 1200),
        vorschlag: boxen[0] ? betrag(boxen[0].innerText) : null,
        freigegeben: boxen[1] ? betrag(boxen[1].innerText) : null,
        hatBetragFeld: !!c.querySelector(".kf-lt-betraege input.kf-betrag"),
        hatAnnehmen: !!annehmen,
        annehmenOffen: !!annehmen && !annehmen.disabled,
        hatAblehnen: !!ablehnen,
        ablehnenOffen: !!ablehnen && !ablehnen.disabled,
        formOffen: !!c.querySelector(".kf-lt-form"),
        // Les boutons de REVISION de la carte tranchee (« ↩ … », « ✎ … »).
        revKnopf: akt ? [...akt.querySelectorAll(":scope > button.btn-ghost.sm")]
          .map((b) => n(b.innerText)).filter(Boolean) : [],
        gesperrt: !!(akt && /🔒/.test(n(akt.innerText))),
        ablehnungsgrund: q(c, ".kf-abl"),
        hinweise,
        // L historique des revisions : les `.hint` qui commencent par « ↩ ».
        historie: hinweise.filter((h) => h.startsWith("↩")),
        dateien: dateien.length,
        dateienZuOeffnen: dateien.length > 0 && !!annehmen && annehmen.disabled,
      };
    });
});

/** Les cartes du volet Belege (hors corbeille des Tankbelege). */
const belegeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
  const PHASEN = { orange: "freigegeben", blau: "beleg_erhalten", grau: "abgeschlossen" };
  const betrag = (t) => {
    const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    if (!m) return null;
    const v = Number(m[1].replace(/\./g, "").replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  return [...document.querySelectorAll(".kf-item")]
    .filter((c) => !c.classList.contains("kf-papierkorb")
      && !c.querySelector(".kf-lt-betraege")
      && !!c.querySelector(".kf-item-z"))
    .map((c) => {
      const name = q(c, ".kf-item-t");
      const gruppe = q(c, ".kf-item-g");
      const zeit = q(c, ".kf-item-d");
      const phase = Object.keys(PHASEN).find((f) => c.classList.contains(f)) || "";
      // La ligne des montants : PAR POSITION (Vorschlag · Freigegeben ·
      // Gesendet · Beleg), parce que les trois etiquettes sont traduites.
      const zeile = c.querySelector(".kf-item-z");
      const spans = zeile ? [...zeile.children] : [];
      // Le bloc d actions de la carte elle-meme, jamais celui d un
      // `.kf-belegok` (qui porte le RevisionKnopf d une autre fonction).
      const akt = [...c.querySelectorAll(".kf-lt-akt.no-print")]
        .find((x) => !x.closest(".kf-belegok")) || null;
      const knoepfe = akt ? [...akt.querySelectorAll(":scope > button")]
        .map((b) => ({ txt: n(b.innerText), zu: !!b.disabled })) : [];
      const erinnernKnopf = (knoepfe.find((k) => k.txt.startsWith("🔔")) || {}).txt || "";
      const mErinnert = erinnernKnopf.match(/(\d+)\s*×/);
      return {
        schluessel: [name, gruppe, zeit].join(" ¦ "),
        name, gruppe, zeit,
        phase: PHASEN[phase] || "",
        klasse: String(c.className || ""),
        txt: n(c.innerText).slice(0, 1200),
        vorschlag: spans[0] ? betrag(spans[0].innerText) : null,
        freigegeben: spans[1] ? betrag(spans[1].innerText) : null,
        gesendet: spans[2] ? betrag(spans[2].innerText) : null,
        belegBetrag: spans[3] ? betrag(spans[3].innerText) : null,
        pruefungOffen: !!c.querySelector(".kf-pruef"),
        pruefKnoepfe: [...c.querySelectorAll(".kf-pruef .kf-lt-akt button")]
          .map((b) => ({ txt: n(b.innerText), zu: !!b.disabled })),
        knoepfe: knoepfe.map((k) => k.txt),
        erinnertN: mErinnert ? Number(mErinnert[1]) : 0,
        hatErinnern: !!erinnernKnopf,
        hatVerlustKnopf: knoepfe.some((k) => k.txt.startsWith("🚫")),
        verlustFormOffen: !!(akt && akt.querySelector("textarea")),
        // Les trois blocs `.kf-belegok`, ranges par leur SIGNE.
        bloecke: [...c.querySelectorAll(".kf-belegok")].map((b) => {
          const t = n(b.innerText);
          return {
            // PAR POINT DE CODE. « 🚫 » (U+1F6AB) occupe deux unites UTF-16 :
            // `t.slice(0, 1)` rendait « \uD83D », et toute comparaison a
            // « 🚫 » etait fausse pour toujours. `[...t][0]` lit le caractere.
            zeichen: [...t][0] || "",
            txt: t.slice(0, 400),
            revKnopf: [...b.querySelectorAll("button.btn-ghost.sm")].map((x) => n(x.innerText)),
            revFormOffen: !!b.querySelector(".kf-revision"),
          };
        }),
      };
    });
});

/** Les soldes des Mitarbeiter, section « € » du volet Belege. Le lecteur
 *  est borne a CETTE section : la consommation reelle emprunte la meme
 *  classe `.kf-saldozeile` juste au-dessus. */
const saldenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "€");
  if (!sek) return null;
  const betrag = (t) => {
    const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    if (!m) return null;
    const v = Number(m[1].replace(/\./g, "").replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  return [...sek.querySelectorAll(".kf-saldozeile")].map((z) => ({
    name: n((z.querySelector(".kf-saldozeile-n") || {}).innerText),
    saldo: betrag((z.querySelector(".kf-bew-b") || {}).innerText),
  })).filter((x) => x.name);
});

/** Les cartes d une section du volet Rückzahlungen, choisie par son signe
 *  (« 🔎 » les cas reconnus, « ⏳ » les remboursements ouverts).
 *
 *  LECTURE SEULE. Il exista ici un `rueckKlick` qui visait une carte par son
 *  RANG dans la section — la seule cible du lot qui ne fut jamais visee par
 *  clef, alors que cette liste est alimentee par une requete vivante et se
 *  refait a chaque ecriture. Entre la lecture et le clic, un retri ou une
 *  ligne disparue faisaient tomber « ✗ Nicht zurückgezahlt → fehlendes Geld »
 *  sur le VOISIN : une dette au compte carburant du mauvais homme, qui remonte
 *  ensuite en coupure de salaire. Et la boite de confirmation, qui nomme
 *  pourtant l homme et le montant, etait confirmee sans etre relue.
 *  Le clic est retire avec le chemin qui l appelait (voir
 *  `kraftstoff-buchung-zuruecknehmen`) ; la garde qui manquait vit desormais
 *  dans `frageBestaetigen({ erwarte })`, pour tous les gestes du lot. */
const rueckLesen = (page, zeichen) => page.evaluate((z) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === z);
  if (!sek) return null;
  return [...sek.querySelectorAll(".kf-item")].map((c, i) => ({
    i,
    name: n((c.querySelector(".kf-item-t") || {}).innerText),
    txt: n(c.innerText).slice(0, 400),
    knoepfe: [...c.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)),
  }));
}, zeichen);

/** Retrouve une carte par sa CLEF dans la derniere lecture. */
const parSchluessel = (liste, k) => (liste || []).find((c) => c.schluessel === k) || null;

// ============================================================
//  3. AGIR DANS UNE CARTE
//
//  Deux primitives seulement, toutes deux visees par la CLEF de la carte :
//  un clic et une ecriture. Le clic vise la FEUILLE (un element qui n en
//  contient aucun autre du meme lot) et ecarte les boutons desactives : un
//  bouton ferme « clique » sans effet est le faux vert n° 1 de cette maison.
// ============================================================

/** `art` vaut "anfrage" ou "beleg" ; `selektor` est cherche DANS la carte.
 *  `block` (facultatif) borne la recherche au bloc `.kf-belegok` dont le
 *  texte commence par ce signe. `text` filtre sur le libelle. */
const karteKlick = (page, art, schluessel, selektor, { text = null, nth = 0, block = null } = {}) =>
  page.evaluate(({ art, schluessel, selektor, text, nth, block }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
    const karten = [...document.querySelectorAll(".kf-item")].filter((c) => art === "anfrage"
      ? !!c.querySelector(".kf-lt-betraege")
      : (!c.classList.contains("kf-papierkorb") && !c.querySelector(".kf-lt-betraege") && !!c.querySelector(".kf-item-z")));
    const c = karten.find((x) => [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === schluessel);
    if (!c) return { ok: false, grund: "carte absente de l ecran" };
    let wurzel = c;
    if (block) {
      wurzel = [...c.querySelectorAll(".kf-belegok")].find((b) => n(b.innerText).startsWith(block));
      if (!wurzel) return { ok: false, grund: `aucun bloc .kf-belegok commencant par « ${block} » dans la carte` };
    }
    let els = [...wurzel.querySelectorAll(selektor)]
      .filter((e) => e.getClientRects().length > 0 && !e.disabled && e.getAttribute("aria-disabled") !== "true");
    if (text) els = els.filter((e) => n(e.innerText).includes(n(text)));
    // La feuille, jamais l emballage.
    const feuilles = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
    const el = (feuilles.length ? feuilles : els)[nth];
    if (!el) {
      const tous = [...wurzel.querySelectorAll(selektor)].map((e) => ({ t: n(e.innerText).slice(0, 60), zu: !!e.disabled }));
      return { ok: false, grund: `aucun « ${selektor} »${text ? ` portant « ${text} »` : ""} ouvert dans la carte`, gesehen: tous.slice(0, 8) };
    }
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    el.click();
    return { ok: true, libelle: n(el.innerText).slice(0, 80),
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
  }, { art, schluessel, selektor, text, nth, block });

/** Pose une valeur dans un champ controle par React, dans la carte visee. */
const karteSchreiben = (page, art, schluessel, selektor, wert, { nth = 0, block = null } = {}) =>
  page.evaluate(({ art, schluessel, selektor, wert, nth, block }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
    const karten = [...document.querySelectorAll(".kf-item")].filter((c) => art === "anfrage"
      ? !!c.querySelector(".kf-lt-betraege")
      : (!c.classList.contains("kf-papierkorb") && !c.querySelector(".kf-lt-betraege") && !!c.querySelector(".kf-item-z")));
    const c = karten.find((x) => [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === schluessel);
    if (!c) return { ok: false, grund: "carte absente de l ecran" };
    let wurzel = c;
    if (block) {
      wurzel = [...c.querySelectorAll(".kf-belegok")].find((b) => n(b.innerText).startsWith(block));
      if (!wurzel) return { ok: false, grund: `aucun bloc .kf-belegok commencant par « ${block} » dans la carte` };
    }
    const el = [...wurzel.querySelectorAll(selektor)].filter((e) => e.getClientRects().length > 0)[nth];
    if (!el) return { ok: false, grund: `champ « ${selektor} » absent ou invisible dans la carte` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { art, schluessel, selektor, wert, nth, block });

/** La boite de la maison (Bestaetigen.jsx) : ce qu elle dit, et si son
 *  bouton d action est ouvert. */
const frageLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ok = m.querySelector(".m-actions .btn-prim");
  return {
    txt: n(m.innerText).slice(0, 700),
    hatEingabe: !!m.querySelector(".frage-voll"),
    okOffen: !!ok && !ok.disabled,
    okLabel: ok ? n(ok.innerText) : null,
  };
});

/** Attend la boite, y ecrit `text` si elle demande une saisie, VERIFIE qu elle
 *  parle bien de l objet vise (`erwarte`), et CONFIRME.
 *  Un geste arrete sur une boite de dialogue ne rend ni erreur ni compte :
 *  c est ici que se perdent les faux verts. On mesure l EFFET du clic (la
 *  boite se referme), jamais le clic.
 *
 *  UNE BOITE QUI DISPARAIT N EST PAS UNE CONFIRMATION (revue 2-3).
 *  Dans Bestaetigen.jsx, le SEUL chemin qui appelle la porte est
 *  `onClick={() => frei && onOk && onOk(freitext)}` sur `.m-actions .btn-prim`
 *  (l.143-150). Le « × » de l en-tete, le clic sur le fond `.modal-bg` et la
 *  touche Echap appellent tous `onAbbrechen` : la boite se ferme et RIEN n est
 *  ecrit. Rendre `ok: true` dans ce cas livrait a l appelant l assurance que
 *  la question avait ete tranchee, et le pupitre lisait ensuite « la carte ne
 *  passe pas angenommen » au lieu de « la question a ete annulee ».
 *
 *  `erwarte` : les textes que la boite DOIT contenir (le nom de l homme, par
 *  exemple). La boite nomme l objet ; confirmer sans la relire, c est signer
 *  sans lire. On n y met jamais un montant : `eur()` pose une espace
 *  insecable que l ecran n ecrit pas toujours de la meme facon. */
async function frageBestaetigen(page, { text = null, sekunden = 15, erwarte = [] } = {}) {
  const fin = Date.now() + sekunden * 1000;
  let boite = null;
  for (;;) {
    boite = await frageLesen(page);
    if (boite) break;
    if (Date.now() >= fin) return { ok: false, grund: "la boite de la maison (.modal.frage-box) ne s est pas ouverte" };
    await warten(300);
  }
  if (boite.hatEingabe) {
    const pose = await page.evaluate((t) => {
      const el = document.querySelector(".modal.frage-box .frage-voll");
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(t || ""));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, text || "");
    if (!pose) return { ok: false, boite, grund: "la boite demande une saisie mais son champ (.frage-voll) est introuvable" };
    await warten(300);
  }
  const manque = (erwarte || []).filter((t) => t && !String(boite.txt || "").includes(String(t)));
  if (manque.length)
    return { ok: false, boite, abgebrochen: true,
      grund: `la boite ne nomme pas l objet vise (${JSON.stringify(manque)} absent(s) de son texte) : on n a PAS confirme — une boite qui parle d une autre ligne ferait signer sur le voisin` };
  let dernier = boite;
  for (;;) {
    dernier = await frageLesen(page);
    if (!dernier)
      return { ok: false, boite, abgebrochen: true,
        grund: "la boite s est fermee SANS le clic de confirmation : dans Bestaetigen.jsx seul « .m-actions .btn-prim » appelle la porte (l.143-150) — le « × », le fond .modal-bg et la touche Echap sont des ANNULATIONS. Rien n a ete pose" };
    if (dernier.okOffen) break;
    if (Date.now() >= fin) return { ok: false, boite: dernier, grund: `le bouton d action de la boite reste ferme (« ${dernier.okLabel || "?"} ») : un champ obligatoire n est pas rempli` };
    await warten(300);
  }
  const clique = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  if (!clique) return { ok: false, boite: dernier, grund: "le bouton d action de la boite n a pas pu etre clique" };
  for (let i = 0; i < 40; i++) {
    await warten(300);
    if (!(await frageLesen(page))) return { ok: true, boite };
  }
  return { ok: false, boite, grund: "la boite est restee ouverte apres le clic de confirmation" };
}

/** Relit une carte jusqu a ce que `pruefung(carte)` soit vrai, ou jusqu au
 *  cap. Une ecriture Kraftstoff passe par le journal puis l archive : la
 *  carte peut mettre des dizaines de secondes a se refermer (REZEPTE §7.14). */
async function warteAufKarte(page, art, schluessel, pruefung, { sekunden = 45 } = {}) {
  const lecteur = art === "anfrage" ? anfragenLesen : belegeLesen;
  const depart = Date.now();
  let carte = null;
  for (;;) {
    carte = parSchluessel(await lecteur(page), schluessel);
    if (carte && pruefung(carte)) return { ok: true, carte, dauer_s: Math.round((Date.now() - depart) / 100) / 10 };
    if (Date.now() - depart > sekunden * 1000) break;
    await warten(700);
  }
  return { ok: false, carte, dauer_s: Math.round((Date.now() - depart) / 100) / 10 };
}

/** Les toasts depuis le dernier releve, en une phrase lisible. Un refus du
 *  magasin ne laisse rien dans le champ : il ne vit QUE la. */
async function toastsWort(page) {
  const l = await toastsHolen(page);
  return (l || []).map((t) => `${t.typ}: ${t.text}`).join(" | ");
}

// ============================================================
//  4. LES PRECONDITIONS, FABRIQUEES A L ECRAN
// ============================================================

/** Un mois d octobre plutot que septembre, quand le choix existe. Le libelle
 *  de la date sur la carte vient de `dateLabel()` : « 07.10.26 ». On accepte
 *  aussi la forme a quatre chiffres, qu une autre langue pourrait rendre. */
const istOktober = (carte) => /\.10\.(?:26|2026)\b/.test(`${carte.gruppe || ""} ${carte.txt || ""}`);

/** Trie des candidats : octobre d abord, puis l ordre de l ecran. */
const oktoberZuerst = (liste) => [...liste].sort((a, b) => (istOktober(b) ? 1 : 0) - (istOktober(a) ? 1 : 0));

/** Ouvre toutes les pieces jointes d une carte : sans elles, « ✓ Annehmen »
 *  et « ✕ Ablehnen » restent desactives (dateiGeprueft, LeitstandAnfragen.jsx
 *  l.69-77). Rend ce qui a ete ouvert et si les boutons se sont liberes. */
async function dokumenteOeffnen(page, schluessel) {
  const combien = await page.evaluate((k) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
    const c = [...document.querySelectorAll(".kf-item")].filter((x) => !!x.querySelector(".kf-lt-betraege"))
      .find((x) => [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === k);
    if (!c) return -1;
    const bs = [...c.querySelectorAll(".kf-datei button.linkbtn")];
    bs.forEach((b) => { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); });
    return bs.length;
  }, schluessel);
  if (combien <= 0) return { geoeffnet: Math.max(0, combien), knoepfeOffen: null };
  // L ouverture passe par `getFile` : elle est asynchrone. On attend le FAIT.
  const r = await warteAufKarte(page, "anfrage", schluessel,
    (c) => c.annehmenOffen || c.ablehnenOffen, { sekunden: 20 });
  return { geoeffnet: combien, knoepfeOffen: r.ok };
}

/** Une Anfrage au statut « eingereicht » QUI PORTE NOTRE MARQUE.
 *  Rend { ok, schluessel, carte, vorbedingung, grund }.
 *
 *  CE QUE CETTE FONCTION NE FAIT PLUS. Elle prenait la premiere demande
 *  ouverte de la file — c est-a-dire une demande de la campagne, que l ancre
 *  appelante allait ensuite trancher, accepter ou corriger — et, a defaut, elle
 *  ROUVRAIT un refus de la campagne (effacant son « ✕ Ablehnungsgrund » de
 *  l ecran) pour s en fabriquer une. Les deux chemins consommaient un dossier
 *  de Wilfrid. Elle ne retient desormais qu une carte marquee `BE-KS1`.
 *
 *  Les deux gestes de retour restent ecrits plus bas (`wiederOeffnenTun`,
 *  `ablehnenTunIntern`, `annehmenTun`, `korrigierenTunIntern`) : ils sont
 *  exacts, ils ont juste besoin d un objet a nous. */
async function sorgeFuerEingereichte(page, o, g, { motifWas = "Vorbedingung wieder geoeffnet" } = {}) {
  let liste = await anfragenLesen(page);
  const unsere = liste.filter(istUnsere);
  const offene = oktoberZuerst(unsere.filter((c) => c.pastille === "orange" && (c.hatAnnehmen || c.hatAblehnen)));
  if (offene.length) {
    const c = offene[0];
    const doc = c.dateienZuOeffnen ? await dokumenteOeffnen(page, c.schluessel) : { geoeffnet: 0, knoepfeOffen: null };
    liste = await anfragenLesen(page);
    const frisch = parSchluessel(liste, c.schluessel) || c;
    if (!frisch.annehmenOffen && !frisch.ablehnenOffen)
      return { ok: false, grund: `la carte « ${c.name} » est bien « eingereicht » mais ses deux boutons restent fermes (${c.dateien} piece(s) jointe(s), ouverture tentee : ${JSON.stringify(doc)}) : l ecran exige d avoir ouvert TOUS les documents avant de decider` };
    return { ok: true, schluessel: c.schluessel, carte: frisch,
      vorbedingung: `une demande marquee « ${PRAEFIX} » attendait dans la file (« ${c.name} ») : aucun dossier de la campagne n a ete touche`,
      dokumente: doc };
  }

  // Un refus A NOUS peut encore etre rouvert : c est defaire ce que la recette
  // a fait elle-meme, ce qui est permis. Un refus de la campagne, jamais.
  const refusees = oktoberZuerst(unsere.filter((c) => c.pastille === "rot" && c.revKnopf.some((t) => t.startsWith("↩"))));
  if (!refusees.length)
    return { ok: false, grund: `${saatFehlt("aucune Anfrage marquee « " + PRAEFIX + " » au statut « eingereicht » ni « abgelehnt »")} `
      + `Vu au volet Anfragen : ${liste.length} carte(s), dont ${unsere.length} portant la marque.` };

  const cible = refusees[0];
  const grundText = motiv(g, motifWas);
  const r = await wiederOeffnenTun(page, cible.schluessel, grundText);
  if (!r.ok) return { ok: false, grund: `la porte « ↩ Entscheidung zurücknehmen » n a pas rendu a la file la demande marquee de « ${cible.name} » : ${r.grund}` };
  const doc = r.carte.dateienZuOeffnen ? await dokumenteOeffnen(page, cible.schluessel) : { geoeffnet: 0, knoepfeOffen: null };
  const frisch = parSchluessel(await anfragenLesen(page), cible.schluessel);
  if (!frisch || (!frisch.annehmenOffen && !frisch.ablehnenOffen))
    return { ok: false, grund: `la demande de « ${cible.name} » est revenue a la file mais ses boutons restent fermes (${frisch ? frisch.dateien : "?"} piece(s) jointe(s))` };
  return { ok: true, schluessel: cible.schluessel, carte: frisch,
    vorbedingung: `un refus DE LA RECETTE sur « ${cible.name} » a ete rouvert pour fabriquer une demande decidable (motif « ${grundText} »)`,
    dokumente: doc };
}

/** Le geste « ↩ Entscheidung zurücknehmen », isole pour servir aussi de
 *  precondition. */
async function wiederOeffnenTun(page, schluessel, grundText) {
  const ouvre = await karteKlick(page, "anfrage", schluessel, "button.btn-ghost.sm", { text: "↩" });
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ↩ … » de la carte tranchee est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  const pose = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-form textarea", grundText);
  if (!pose.ok) return { ok: false, grund: `le champ « Grund (Pflicht) » ne s est pas ouvert (${pose.grund})` };
  await warten(400);
  const envoi = await karteKlick(page, "anfrage", schluessel, ".kf-lt-form button.bst-ok");
  if (!envoi.ok) return { ok: false, grund: `le bouton « ↩ Wieder öffnen » du formulaire est introuvable ou ferme (${envoi.grund})` };
  const attendu = await warteAufKarte(page, "anfrage", schluessel,
    (c) => c.pastille === "orange" && c.historie.some((h) => h.includes(grundText)), { sekunden: 45 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s,
    grund: `la carte ne redevient pas « eingereicht » avec la ligne « ↩ … ${grundText} » en ${attendu.dauer_s} s (pastille lue : « ${attendu.carte ? attendu.carte.pastille : "carte absente"} »)` };
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s };
}

/** Le geste « ✓ Annehmen », isole : il sert aussi a fabriquer une carte
 *  « freigegeben » quand le volet Belege n en porte aucune. */
async function annehmenTun(page, schluessel, { betrag = null, notizText, name = null }) {
  const ouvre = await karteKlick(page, "anfrage", schluessel, "button.bst-ok");
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ✓ Annehmen » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  if (betrag != null) {
    const b = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-betraege input.kf-betrag", betrag.toFixed(2));
    if (!b.ok) return { ok: false, grund: `le champ « Freigegeben » est introuvable (${b.grund})` };
    await warten(300);
  }
  const notiz = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-form textarea", notizText);
  if (!notiz.ok) return { ok: false, grund: `le champ de la Bearbeitungs-Notiz ne s est pas ouvert (${notiz.grund})` };
  await warten(400);
  const envoi = await karteKlick(page, "anfrage", schluessel, ".kf-lt-form button.bst-ok");
  if (!envoi.ok) return { ok: false, grund: `le bouton « ✓ Annehmen & senden » est introuvable ou ferme (${envoi.grund})` };
  // La boite nomme l homme, la mission et le montant (LeitstandAnfragen.jsx
  // l.108-119). On exige d y relire le NOM avant de signer — pas le montant :
  // `eur()` pose une espace insecable que l ecran n ecrit pas toujours ainsi.
  const boite = await frageBestaetigen(page, { erwarte: name ? [name] : [] });
  if (!boite.ok) return { ok: false, grund: `la question « Anfrage freigeben? » : ${boite.grund}`, boite: boite.boite };
  const attendu = await warteAufKarte(page, "anfrage", schluessel,
    (c) => c.pastille === "gruen" && c.hinweise.some((h) => h.includes(notizText)), { sekunden: 45 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite,
    grund: `la carte ne passe pas « angenommen » avec sa Notiz « ${notizText} » en ${attendu.dauer_s} s (pastille lue : « ${attendu.carte ? attendu.carte.pastille : "carte absente"} »)` };
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite };
}

/** Une carte du volet Belege en phase « freigegeben » sans perte reconnue :
 *  trouvee, ou fabriquee en acceptant une demande.
 *
 *  `nurEigene` : quand le geste appelant DEFAIT quelque chose sur cette carte
 *  (« 🚫 Beleg verloren » arrete la chasse au justificatif, pose
 *  `anfrage.belegVerlust=true` et consomme le quota du mois de cet homme),
 *  une transaction TROUVEE ne convient pas — seule une transaction nee d une
 *  Freigabe de la recette convient. Pour « 🔔 Erinnern », qui n incremente
 *  qu un compteur et remplace sa propre cloche, une carte trouvee convient.
 *
 *  La carte du volet Belege ne rend PAS la Bearbeitungs-Notiz : une
 *  transaction a nous ne se reconnait donc que si la recette vient de la
 *  creer, dans CE lauf, par la branche de fabrication ci-dessous. */
async function sorgeFuerFehlendenBeleg(page, o, g, { was = "Vorbedingung Freigabe", nurEigene = false } = {}) {
  let liste = await belegeLesen(page);
  const offene = liste.filter((c) => c.phase === "freigegeben" && c.hatErinnern
    && !c.bloecke.some((b) => b.zeichen === "🚫"));
  if (offene.length && !nurEigene)
    return { ok: true, schluessel: offene[0].schluessel, carte: offene[0],
      vorbedingung: "aucune : une transaction attendait deja son Tankbeleg (geste additif, rien n est defait sur elle)" };

  // Rien d utilisable a l ecran : on en fabrique une en acceptant une demande
  // A NOUS. On ECARTE (on ne se contente plus de signaler) un Mitarbeiter dont
  // le solde est negatif : l Aufrechnung, si elle est deverrouillee pour lui,
  // deduirait sa dette du versement — la recette ecrirait alors sur une dette
  // de campagne sans l avoir voulu.
  const salden = await saldenLesen(page);
  const negatifs = new Set((salden || []).filter((s) => s.saldo != null && s.saldo < 0).map((s) => s.name));

  const vAnf = await volet(page, VOLET.anfragen);
  if (!vAnf.ok) return { ok: false, grund: `aucune transaction « Beleg fehlt » utilisable, et le volet Anfragen n a pas pu etre ouvert pour en fabriquer une : ${vAnf.grund}` };
  const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: `${was} wieder geoeffnet` });
  if (!pret.ok) return { ok: false, grund: `aucune transaction « Beleg fehlt » utilisable, et aucune demande decidable pour en fabriquer une : ${pret.grund}` };
  if (negatifs.has(pret.carte.name))
    return { ok: false, grund: `la demande marquee est celle de « ${pret.carte.name} », dont le solde carburant est NEGATIF dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » : `
      + "une Freigabe partirait diminuee d une Aufrechnung et toucherait une dette de la campagne. Il faut semer la demande sur un homme au solde non negatif" };

  // Le Vorschlag exactement : un ecart imposerait une justification d ecart
  // et changerait l argent d une campagne close. Sans Vorschlag, zero euro,
  // qui est un montant que la porte accepte explicitement (betrag >= 0).
  const betrag = pret.carte.vorschlag != null ? pret.carte.vorschlag : 0;
  const notizText = motiv(g, was);
  const acc = await annehmenTun(page, pret.schluessel, { betrag, notizText, name: pret.carte.name });
  if (!acc.ok) return { ok: false, grund: `la Freigabe de fabrication a echoue : ${acc.grund}` };

  const vBel = await volet(page, VOLET.belege);
  if (!vBel.ok) return { ok: false, grund: `la demande a bien ete liberee mais le volet Belege n a pas pu etre rouvert : ${vBel.grund}` };
  const depart = Date.now();
  for (;;) {
    liste = await belegeLesen(page);
    const neuves = liste.filter((c) => c.phase === "freigegeben" && c.hatErinnern
      && c.name === pret.carte.name && !c.bloecke.some((b) => b.zeichen === "🚫"));
    const exacte = neuves.find((c) => c.freigegeben != null && Math.abs(c.freigegeben - betrag) < 0.005) || neuves[0];
    if (exacte) return { ok: true, schluessel: exacte.schluessel, carte: exacte,
      vorbedingung: `${pret.vorbedingung} ; puis la demande de « ${pret.carte.name} » a ete liberee a ${eur(betrag)} (Notiz « ${notizText} ») pour creer la transaction en attente de Tankbeleg` };
    if (Date.now() - depart > 45000) break;
    await warten(1000);
  }
  return { ok: false, grund: `la demande de « ${pret.carte.name} » a bien ete liberee, mais aucune carte « FREIGEGEBEN — BELEG FEHLT » a son nom n apparait au volet Belege en 45 s` };
}

/** Une carte dont la Prüfung est OUVERTE, ET SUR LAQUELLE « ✓ Eingabe
 *  behalten » ne peut pas deplacer un euro.
 *
 *  CE QUI A CHANGE, ET POURQUOI. Cette fonction rouvrait le controle d un
 *  Tankbeleg deja verifie quand aucune Prüfung n etait ouverte — c est-a-dire
 *  qu elle ROUVRAIT un dossier clos de la campagne pour s en servir. Ce chemin
 *  est retire : un objet trouve ne se rouvre pas, et l ancre
 *  `kraftstoff-pruefung-wieder-oeffnen` rend BLOCKED pour la meme raison.
 *
 *  CE QUI RESTE, ET POURQUOI C EST SUR. Fermer une Prüfung TROUVEE par
 *  « ✓ Eingabe behalten » est un pas EN AVANT (rien n est defait) ; encore
 *  faut-il qu aucun euro ne bouge. Le magasin rebooke
 *  `delta = min(final − gesendet, 0) − verbuchtDifferenz` (repository.js
 *  l.1366-1372). Quand l ecran montre deja « 🧾 Beleg » EGAL a « Gesendet »,
 *  `min(final − gesendet, 0)` vaut zero, et `verbuchtDifferenz` vaut zero lui
 *  aussi — que le Beleg vienne de `belegEinreichen` (l.616 : `min(diff, 0)`,
 *  donc zero ici) ou d une semence posee a la main avec `verbuchtDifferenz: 0`.
 *  Le delta est nul dans les deux lectures. C est la SEULE forme acceptee. */
async function sorgeFuerOffenePruefung(page, o, g, { was = "Vorbedingung Pruefung" } = {}) {
  const liste = await belegeLesen(page);
  const offene = liste.filter((c) => c.pruefungOffen);
  // D abord la Prüfung MARQUEE, s il en existe une ; sinon une Prüfung trouvee
  // dont l ecart est deja nul.
  const ohneAbweichung = (c) => c.belegBetrag != null && c.gesendet != null
    && Math.abs(c.belegBetrag - c.gesendet) < 0.005;
  const unsere = offene.filter((c) => istUnsere(c) && ohneAbweichung(c));
  const neutre = offene.filter(ohneAbweichung);
  const cible = unsere[0] || neutre[0];
  if (cible)
    return { ok: true, schluessel: cible.schluessel, carte: cible,
      vorbedingung: `un Tankbeleg attendait deja son controle et son ecart est DEJA nul `
        + `(🧾 Beleg ${eur(cible.belegBetrag)} = Gesendet ${eur(cible.gesendet)}) : `
        + "« ✓ Eingabe behalten » y rebooke un delta de zero, aucun euro ne bouge"
        + (istUnsere(cible) ? ` ; de plus cette carte porte la marque « ${PRAEFIX} »` : "") };

  if (offene.length)
    return { ok: false, grund: `les ${offene.length} Prüfung(en) ouverte(s) du volet Belege portent toutes un ECART entre « 🧾 Beleg » et « Gesendet » `
      + `(${JSON.stringify(offene.map((c) => ({ ma: c.name, beleg: c.belegBetrag, gesendet: c.gesendet })))}) : `
      + "« ✓ Eingabe behalten » y rebookerait un delta au compte carburant d un homme de la campagne, qui remonterait ensuite en Lohnabzug. "
      + `Il faut un Tankbeleg seme par la recette (marque « ${PRAEFIX} »), ou une Prüfung dont l ecart est deja nul` };

  return { ok: false, grund: `aucune Prüfung ouverte (.kf-pruef) parmi les ${liste.length} carte(s) du volet Belege. `
    + "Ce lot ne rouvre plus le controle d un Tankbeleg deja « ✓ geprüft » de la campagne pour s en fabriquer une : "
    + "la reouverture laisse le dossier a mi-chemin (Beleg « eingereicht », Anfrage « angenommen », Zuordnung automatique retiree, Mitarbeiter prevenu) "
    + "et rien ne garantit sa refermeture sur un chemin de FAIL. "
    + `Il faut un Tankbeleg depose COTE MITARBEITER sur une Anfrage marquee « ${PRAEFIX} »` };
}

/** Le geste « ↩ Prüfung wieder öffnen », isole. */
async function pruefungWiederOeffnenTun(page, schluessel, grundText) {
  const ouvre = await karteKlick(page, "beleg", schluessel, "button.btn-ghost.sm", { text: "↩", block: "✓" });
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ↩ Prüfung wieder öffnen » du bloc « ✓ » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  const pose = await karteSchreiben(page, "beleg", schluessel, ".kf-revision textarea", grundText, { block: "✓" });
  if (!pose.ok) return { ok: false, grund: `le champ « Grund (Pflicht) » du RevisionKnopf ne s est pas ouvert (${pose.grund})` };
  await warten(400);
  const envoi = await karteKlick(page, "beleg", schluessel, ".kf-revision button.bst-ok", { block: "✓" });
  if (!envoi.ok) return { ok: false, grund: `le bouton de confirmation du RevisionKnopf est introuvable ou ferme (${envoi.grund})` };
  const attendu = await warteAufKarte(page, "beleg", schluessel,
    (c) => c.phase === "beleg_erhalten" && c.pruefungOffen, { sekunden: 45 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s,
    grund: `la carte ne revient pas dans « 🔍 BELEG ERHALTEN — PRÜFUNG » en ${attendu.dauer_s} s (phase lue : « ${attendu.carte ? attendu.carte.phase : "carte absente"} », Prüfung ouverte : ${attendu.carte ? attendu.carte.pruefungOffen : "?"})` };
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s };
}

/** Le refus de QUOTA du magasin, et lui seul : « bereits 1× in 2026-09 —
 *  Grenze 1/Monat » (plausibilitaet.js l.213-233). C est le seul refus qui
 *  prouve qu AUCUNE ecriture n a eu lieu et qu on peut donc regarder ailleurs. */
const istQuotenAbsage = (toast) => /Grenze\s*1\s*\/\s*Monat/i.test(String(toast || ""))
  || (/bereits\s*1\s*×/i.test(String(toast || "")) && /Monat/i.test(String(toast || "")));

/** Le geste « 🚫 Beleg verloren », isole.
 *
 *  POURQUOI CETTE BOUCLE NE COURT PLUS. Elle enchainait les candidats des que
 *  la carte ne relisait pas son bloc « 🚫 » en 30 s. Or la lecture du signe
 *  etait fausse (demi-surrogat, voir l en-tete) : la relecture echouait
 *  TOUJOURS, alors meme que l ecriture avait eu lieu. Un seul lauf posait donc
 *  « Beleg verloren » sur autant de transactions de campagne qu il y avait de
 *  candidats, consommait le quota mensuel de chacun de ces hommes, arretait
 *  chez chacun la chasse au justificatif — puis rendait BLOCKED, sans que rien
 *  ne soit repris ni personne prevenu.
 *
 *  Desormais : on ne passe au candidat suivant QUE si le magasin a dit son
 *  refus de quota dans son toast. Toute autre issue arrete la boucle, parce
 *  qu on ne sait pas si l ecriture a eu lieu — et une ecriture inconnue sur un
 *  homme interdit d en toucher un second.
 *
 *  Les selecteurs visent des ENFANTS DIRECTS du bloc d actions : le
 *  RevisionKnopf d un autre bloc porte les memes classes. */
async function belegverlustTun(page, candidats, grundText) {
  const essais = [];
  for (const c of candidats) {
    const ouvre = await karteKlick(page, "beleg", c.schluessel, ".kf-lt-akt.no-print > button.btn-ghost.sm", { text: "🚫" });
    if (!ouvre.ok) { essais.push({ mitarbeiter: c.name, grund: ouvre.grund }); continue; }
    await warten(500);
    const pose = await karteSchreiben(page, "beleg", c.schluessel, ".kf-lt-akt.no-print label textarea", grundText);
    if (!pose.ok) { essais.push({ mitarbeiter: c.name, grund: `le champ « Grund des Verlusts » ne s est pas ouvert (${pose.grund})` }); continue; }
    await warten(400);
    const envoi = await karteKlick(page, "beleg", c.schluessel, ".kf-lt-akt.no-print > button.bst-ok");
    if (!envoi.ok) { essais.push({ mitarbeiter: c.name, grund: `le bouton « ✓ Verlust erfassen » est introuvable ou ferme (${envoi.grund})` }); continue; }
    const attendu = await warteAufKarte(page, "beleg", c.schluessel,
      (x) => x.bloecke.some((b) => b.zeichen === "🚫"), { sekunden: 30 });
    if (attendu.ok) return { ok: true, schluessel: c.schluessel, carte: attendu.carte, dauer_s: attendu.dauer_s, essais };
    const toast = await toastsWort(page);
    essais.push({ mitarbeiter: c.name, toast: toast || null,
      grund: toast || `aucun bloc « 🚫 Belegverlust erfasst » sur la carte en ${attendu.dauer_s} s` });
    if (!istQuotenAbsage(toast))
      return { ok: false, essais, ungewiss: true,
        grund: `le Belegverlust a ete envoye sur la transaction de « ${c.name} » et la carte n a pas relu son bloc « 🚫 » en ${attendu.dauer_s} s, `
          + `sans que le magasin ait dit son refus de quota (toast lu : « ${toast || "aucun"} »). `
          + "ON S ARRETE ICI : l ecriture a peut-etre eu lieu, et on ne pose pas un second Belegverlust sur un AUTRE homme pour le savoir. "
          + "A verifier au pupitre sur cette transaction" };
    // Refus de quota : rien n a ete ecrit. On referme le formulaire et on
    // regarde le candidat suivant.
    await karteKlick(page, "beleg", c.schluessel, ".kf-lt-akt.no-print > button.btn-ghost.sm", { text: "✕" });
    await warten(400);
  }
  return { ok: false, essais,
    grund: `les ${candidats.length} transaction(s) candidate(s) ont toutes vu leur Belegverlust refuse par la limite « 1 par mois et par Mitarbeiter » : ${JSON.stringify(essais).slice(0, 500)}` };
}

// ============================================================
//  5. LA TABLE DES GESTES
//
//  L ordre de la table est l ordre utile : rouvrir avant de decider,
//  decider avant de corriger, corriger avant de relancer. Chaque fonction
//  reste toutefois AUTONOME et refabrique ce qu il lui faut.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S123 · Leitstand › Anfragen › ↩ Entscheidung zurücknehmen
  //
  //  « Nur eine abgelehnte Anfrage wird wieder geöffnet ». Le magasin
  //  n efface rien : il ajoute une ligne dans `revisionen[]`, qui reste
  //  lisible sous la carte pour toujours. La preuve est TRIPLE : la pastille
  //  repasse a l orange, l historique compte une ligne « ↩ » DE PLUS qu avant
  //  (un rejeu ne peut donc pas se faire passer pour un geste neuf), et le
  //  « ✕ Ablehnungsgrund » a disparu de la carte (il n est rendu que pour
  //  `status === "abgelehnt"`, LeitstandAnfragen.jsx l.274-275 ; il descend
  //  dans `revisionen[].ablehnungsgrundAlt` et reste lisible).
  //
  //  LE REFUS ROUVERT EST LE NOTRE, JAMAIS CELUI DE LA CAMPAGNE (revue 2-3).
  //  Cette ancre prenait le premier refus rouge de l ecran, c est-a-dire un
  //  refus pose pendant les quatorze jours. Elle le ramenait a « eingereicht »,
  //  faisait disparaitre le motif de Wilfrid de la carte, sonnait chez le
  //  Mitarbeiter — et s arretait la : la demande restait ouverte apres le lauf
  //  et la decision VT2609 n existait plus a l ecran. Pire, l assertion du
  //  « ✕ Ablehnungsgrund disparu » faisait de cet effacement la CONDITION du
  //  vert. On ne retient plus qu un refus portant la marque de la recette.
  // ------------------------------------------------------------
  "kraftstoff-wieder-oeffnen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.anfragen);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const liste = await anfragenLesen(page);
    // La marque se lit dans le MOTIF DU REFUS, pas ailleurs dans la carte : ce
    // qu on va defaire, c est ce refus-la, et c est lui qui doit etre a nous.
    let refusees = oktoberZuerst(liste.filter((c) => c.pastille === "rot"
      && String(c.ablehnungsgrund || "").includes(PRAEFIX)
      && c.revKnopf.some((t) => t.startsWith("↩"))));
    let vorbedingung = `aucune : un refus marque « ${PRAEFIX} » attendait deja sa porte de retour`;

    // Pas un seul refus A NOUS : on en fabrique un par la porte voisine
    // (✕ Ablehnen), qui est elle aussi une fonction de ce lot — sur une
    // demande marquee, jamais sur une demande de la campagne.
    if (!refusees.length) {
      const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Wiedereroeffnung" });
      if (!pret.ok)
        return { statut: "BLOCKED", lu: { karten: liste.length, pastillen: liste.map((c) => c.pastille),
          abgelehnte_gesamt: liste.filter((c) => c.pastille === "rot").length,
          abgelehnte_von_uns: 0 },
          grund: `aucune Anfrage « abgelehnt » PORTANT LA MARQUE « ${PRAEFIX} » a rouvrir `
            + "(les refus rouges de l ecran sont ceux de la campagne VT2609 : les rouvrir efface leur motif de la carte et laisse la demande ouverte apres le lauf), "
            + `et aucune demande marquee pour en fabriquer un : ${pret.grund}` };
      const grundAbl = motiv(g, "Vorbedingung Ablehnung");
      const abl = await ablehnenTunIntern(page, pret.schluessel, grundAbl, { name: pret.carte.name });
      if (!abl.ok)
        return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung },
          grund: `impossible de fabriquer un refus a rouvrir : ${abl.grund}` };
      vorbedingung = `${pret.vorbedingung} ; puis la demande de « ${pret.carte.name} » a ete refusee (motif « ${grundAbl} ») pour offrir une decision a reprendre`;
      refusees = [parSchluessel(await anfragenLesen(page), pret.schluessel)].filter(Boolean);
      if (!refusees.length)
        return { statut: "FAIL", lu: { vorbedingung }, grund: "le refus fabrique n est plus a l ecran juste apres avoir ete pose" };
    }

    const cible = refusees[0];
    const avant = cible.historie.length;
    const grundText = motiv(g, "Entscheidung zurueckgenommen");
    const r = await wiederOeffnenTun(page, cible.schluessel, grundText);
    const toast = await toastsWort(page);
    if (!r.ok)
      return { statut: r.carte ? "FAIL" : "BLOCKED",
        lu: { vorbedingung, carte: r.carte ? r.carte.txt : null, toasts: toast },
        grund: `${r.grund}${toast ? ` ; toasts : ${toast}` : ""}` };

    const apres = r.carte.historie.length;
    if (apres !== avant + 1)
      return { statut: "FAIL", lu: { vorbedingung, historie_vorher: avant, historie_nachher: apres, carte: r.carte.txt },
        grund: `la carte est bien redevenue « eingereicht » mais son historique ne compte pas exactement une ligne « ↩ » de plus (${avant} avant, ${apres} apres)` };
    if (r.carte.ablehnungsgrund)
      return { statut: "FAIL", lu: { vorbedingung, carte: r.carte.txt },
        grund: `la carte porte encore son « ✕ Ablehnungsgrund » (« ${r.carte.ablehnungsgrund} ») apres la reouverture` };

    return { statut: "PASS", lu: {
      vorbedingung,
      mitarbeiter: cible.name, mission: cible.gruppe,
      pastille_vorher: `rot (${cible.pastilleWort})`,
      pastille_nachher: `${r.carte.pastille} (${r.carte.pastilleWort})`,
      motif_relu: grundText,
      historie: { vorher: avant, nachher: apres, letzte_zeile: r.carte.historie[apres - 1] || null },
      ablehnungsgrund_verschwunden: true,
      wieder_entscheidbar: { annehmen: r.carte.hatAnnehmen, ablehnen: r.carte.hatAblehnen },
      karte: r.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S122 · Leitstand › Anfragen › ✕ Ablehnen
  //
  //  Le motif est Pflicht et le Mitarbeiter le voit. La question relit le
  //  motif saisi : on la CONFIRME, puis on relit la carte. Un clic sur
  //  « ✕ Ablehnen » qui s arrete sur la boite ne ferme rien du tout et ne
  //  rend aucune erreur : c est le faux vert que cette maison a paye.
  // ------------------------------------------------------------
  "kraftstoff-ablehnen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.anfragen);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Ablehnung" });
    if (!pret.ok) return { statut: "BLOCKED", grund: pret.grund };
    if (pret.carte.gesperrt)
      return { statut: "BLOCKED", lu: { carte: pret.carte.txt },
        grund: "l ecran affiche « 🔒 Kein Schreibrecht „Kraftstoff“ — Freigabe und Ablehnung sind entzogen. » : le droit du domaine a ete retire a ce compte" };

    const grundText = motiv(g, "Ablehnung");
    const r = await ablehnenTunIntern(page, pret.schluessel, grundText, { name: pret.carte.name });
    const toast = await toastsWort(page);
    if (!r.ok)
      return { statut: r.carte ? "FAIL" : "BLOCKED",
        lu: { vorbedingung: pret.vorbedingung, carte: r.carte ? r.carte.txt : null, frage: r.boite, toasts: toast },
        grund: `${r.grund}${toast ? ` ; toasts : ${toast}` : ""}` };

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: pret.carte.name, mission: pret.carte.gruppe,
      dokumente_geoeffnet: pret.dokumente,
      frage: r.boite ? r.boite.txt : null,
      pastille_nachher: `${r.carte.pastille} (${r.carte.pastilleWort})`,
      ablehnungsgrund_relu: r.carte.ablehnungsgrund,
      motif_pose: grundText,
      kein_geld: "aucune transaction, aucun mouvement d argent : c est la seule decision du module qui ne touche aucun compte",
      karte: r.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S122 · Leitstand › Anfragen › ✓ Annehmen
  //
  //  La Notiz est Pflicht, les pieces jointes doivent avoir ete OUVERTES
  //  (sinon les deux boutons restent fermes), et la boite nomme l homme, la
  //  mission et le montant. Le montant libere est pose EGAL au Vorschlag :
  //  un ecart imposerait une justification d ecart, et surtout il changerait
  //  l argent d une campagne close.
  //  La preuve ne s arrete pas a la carte : on va relire, dans le volet
  //  Belege, la transaction nee de la Freigabe avec son Beleg « fehlt ».
  //  C est « ce que voit l autre cote », et c est ce qui distingue une
  //  decision ECRITE d un simple changement de pastille.
  //
  //  CE GESTE ENVOIE DE L ARGENT, ET NE SE REPREND PAS (revue 2-3). La fiche
  //  le dit : « une Anfrage ACCEPTEE ne passe jamais par ↩ Entscheidung
  //  zurücknehmen — son argent est deja parti ». Il ne se joue donc que sur une
  //  demande marquee `BE-KS1`, et les trois gardes que l en-tete promettait
  //  sont maintenant APPLIQUEES : la marque, le solde du Mitarbeiter relu
  //  AVANT (un solde negatif fait partir la Freigabe diminuee d une
  //  Aufrechnung, qui ecrirait sur une dette de la campagne), et le Vorschlag
  //  libere exactement.
  // ------------------------------------------------------------
  "kraftstoff-annehmen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    // LES SOLDES SE LISENT D ABORD, ET AU VOLET BELEGE. Changer de volet
    // demonte la liste des Anfragen : le compteur `dateiGeprueft` de la carte
    // (l etat React qui deverrouille les deux boutons) repartirait a zero. On
    // lit donc les soldes AVANT d ouvrir les pieces jointes, puis on revient.
    const vSal = await volet(page, VOLET.belege);
    const salden = vSal.ok ? await saldenLesen(page) : null;
    const v = await volet(page, VOLET.anfragen);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Freigabe" });
    if (!pret.ok) return { statut: "BLOCKED", grund: pret.grund };
    if (pret.carte.gesperrt)
      return { statut: "BLOCKED", lu: { carte: pret.carte.txt },
        grund: "l ecran affiche « 🔒 Kein Schreibrecht „Kraftstoff“ — Freigabe und Ablehnung sind entzogen. » : le droit du domaine a ete retire a ce compte" };

    const saldoMA = (salden || []).find((s) => s.name === pret.carte.name);
    if (saldoMA && saldoMA.saldo != null && saldoMA.saldo < 0)
      return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, mitarbeiter: pret.carte.name, saldo: eur(saldoMA.saldo) },
        grund: `le solde carburant de « ${pret.carte.name} » est NEGATIF (${eur(saldoMA.saldo)}) dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » : `
          + "si l Aufrechnung est deverrouillee pour lui, la Freigabe partirait diminuee de sa dette (bewegung « aufrechnung », repository.js l.733-843) "
          + "et la recette ecrirait sur une dette de la campagne. Il faut semer la demande sur un Mitarbeiter au solde non negatif" };

    const betrag = pret.carte.vorschlag != null ? pret.carte.vorschlag : 0;
    const notizText = motiv(g, "Annahme dokumentiert");
    const r = await annehmenTun(page, pret.schluessel, { betrag, notizText, name: pret.carte.name });
    const toast = await toastsWort(page);
    if (!r.ok)
      return { statut: r.carte ? "FAIL" : "BLOCKED",
        lu: { vorbedingung: pret.vorbedingung, carte: r.carte ? r.carte.txt : null, frage: r.boite, toasts: toast },
        grund: `${r.grund}${toast ? ` ; toasts : ${toast}` : ""}` };

    if (r.carte.freigegeben == null || Math.abs(r.carte.freigegeben - betrag) >= 0.005)
      return { statut: "FAIL",
        lu: { attendu: eur(betrag), gelesen: r.carte.freigegeben == null ? null : eur(r.carte.freigegeben), carte: r.carte.txt },
        grund: `la carte est bien « angenommen » mais son montant « Freigegeben » vaut ${r.carte.freigegeben == null ? "rien" : eur(r.carte.freigegeben)} au lieu de ${eur(betrag)}` };

    let belegSeite = null;
    const vb = await volet(page, VOLET.belege);
    if (!vb.ok) belegSeite = { gefunden: false, grund: `le volet Belege n a pas pu etre ouvert : ${vb.grund}` };
    else {
      const depart = Date.now();
      for (;;) {
        const c = (await belegeLesen(page)).find((x) => x.phase === "freigegeben" && x.name === pret.carte.name
          && x.freigegeben != null && Math.abs(x.freigegeben - betrag) < 0.005);
        if (c) { belegSeite = { gefunden: true, karte: c.txt, erinnern_knopf: c.hatErinnern, gesendet: c.gesendet == null ? null : eur(c.gesendet) }; break; }
        if (Date.now() - depart > 25000) { belegSeite = { gefunden: false, grund: "aucune carte « FREIGEGEBEN — BELEG FEHLT » a ce nom et ce montant en 25 s" }; break; }
        await warten(1000);
      }
      await volet(page, VOLET.anfragen);
    }

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: pret.carte.name, mission: pret.carte.gruppe,
      dokumente_geoeffnet: pret.dokumente,
      frage: r.boite ? r.boite.txt : null,
      vorschlag: pret.carte.vorschlag == null ? null : eur(pret.carte.vorschlag),
      saldo_vorher: saldoMA && saldoMA.saldo != null ? eur(saldoMA.saldo) : null,
      keine_aufrechnung: "le solde du Mitarbeiter n est pas negatif : aucune Aufrechnung ne peut partir avec la Freigabe",
      freigegeben_relu: eur(r.carte.freigegeben),
      pastille_nachher: `${r.carte.pastille} (${r.carte.pastilleWort})`,
      notiz_relue: notizText,
      andere_seite: belegSeite,
      karte: r.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S123 · Leitstand › Anfragen › ✎ Freigegeben — Korrigieren
  //
  //  « Statut angenommen exactement », Tankbeleg pas encore controle, motif
  //  Pflicht. Le magasin NE JOURNALISE PAS un montant identique (pas de
  //  journal muet) : on corrige donc de + 1,00 €, on RELIT, puis on REMET le
  //  montant d origine par la meme porte. Les deux corrections restent
  //  lisibles sous la carte, et c est exactement ce que la fonction promet.
  //
  //  DEUX CHOSES ONT CHANGE (revue 2-3).
  //  ① LA CIBLE SE FABRIQUE D ABORD. L ancienne version prenait la premiere
  //     carte verte de l ecran — une Freigabe de la campagne — et lui ajoutait
  //     un euro. L ordre est inverse : on accepte d abord une demande MARQUEE,
  //     et on ne se rabat sur une carte trouvee que si elle porte, elle aussi,
  //     la marque de la recette.
  //  ② LE RETOUR EST UNE CONDITION. Le PASS etait rendu meme quand l euro
  //     d essai n avait PAS pu etre remis (mois clos entre-temps, ou Tankbeleg
  //     devenu geprüft : « Der Tankbeleg ist bereits geprüft — die Freigabe
  //     ist verbucht »). Il restait alors sur le staging un versement majore
  //     de 1,00 €, un `beleg.betragGesendet` majore — donc un justificatif
  //     reclame au Mitarbeiter pour un chiffre sans ticket — et deux cloches
  //     deja parties, pendant que le pupitre lisait PASS. C est un FAIL, et il
  //     nomme le montant residuel et l homme pour que la ligne se repare.
  // ------------------------------------------------------------
  "kraftstoff-freigabe-korrigieren": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.anfragen);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    let liste = await anfragenLesen(page);
    let cible = null;
    let vorbedingung = null;

    // ① D ABORD FABRIQUER : accepter une demande a nous.
    const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Korrektur" });
    if (pret.ok) {
      const betrag0 = pret.carte.vorschlag != null ? pret.carte.vorschlag : 0;
      const notizText = motiv(g, "Vorbedingung Annahme");
      const acc = await annehmenTun(page, pret.schluessel, { betrag: betrag0, notizText, name: pret.carte.name });
      if (!acc.ok)
        return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung },
          grund: `impossible de fabriquer une demande acceptee a corriger : ${acc.grund}` };
      vorbedingung = `${pret.vorbedingung} ; puis la demande de « ${pret.carte.name} » a ete liberee a ${eur(betrag0)} pour offrir une Freigabe a corriger`;
      liste = await anfragenLesen(page);
      cible = parSchluessel(liste, pret.schluessel);
      if (!cible || !cible.revKnopf.some((t) => t.startsWith("✎")))
        return { statut: "FAIL", lu: { vorbedingung, carte: cible ? cible.txt : null },
          grund: "la demande vient d etre acceptee mais sa porte « ✎ Freigegeben — Korrigieren » ne se rend pas sur la carte" };
    } else {
      // A DEFAUT : une Freigabe deja posee, mais seulement si elle est A NOUS.
      cible = oktoberZuerst(liste.filter((c) => c.pastille === "gruen" && istUnsere(c)
        && c.revKnopf.some((t) => t.startsWith("✎"))))[0] || null;
      if (!cible)
        return { statut: "BLOCKED", lu: { karten: liste.length,
          gruene_gesamt: liste.filter((c) => c.pastille === "gruen").length,
          gruene_von_uns: liste.filter((c) => c.pastille === "gruen" && istUnsere(c)).length },
          grund: `aucune Anfrage « angenommen » PORTANT LA MARQUE « ${PRAEFIX} » avec sa porte « ✎ Freigegeben — Korrigieren » `
            + "(corriger une Freigabe de la campagne change le versement ET le « Gesendet » du Beleg, et sonne deux fois chez le Mitarbeiter), "
            + `et aucune demande marquee pour en fabriquer une : ${pret.grund}` };
      vorbedingung = `une Freigabe marquee « ${PRAEFIX} » (« ${cible.name} ») portait deja sa porte « ✎ »`;
    }

    const alt = cible.freigegeben;
    if (alt == null)
      return { statut: "BLOCKED", lu: { carte: cible.txt },
        grund: "la carte acceptee n affiche aucun montant « Freigegeben » : il n y a rien a corriger" };
    const neu = Math.round((alt + 1) * 100) / 100;
    const grundHin = motiv(g, "Korrektur hoch");
    const grundZurueck = motiv(g, "Korrektur zurueck");

    const hin = await korrigierenTunIntern(page, cible.schluessel, neu, grundHin);
    const toast1 = await toastsWort(page);
    if (!hin.ok)
      return { statut: hin.carte ? "FAIL" : "BLOCKED",
        lu: { vorbedingung, carte: hin.carte ? hin.carte.txt : null, toasts: toast1 },
        grund: `${hin.grund}${toast1 ? ` ; toasts : ${toast1}` : ""}` };

    // Le retour au montant d origine : meme porte, deuxieme ligne d historique.
    const zurueck = await korrigierenTunIntern(page, cible.schluessel, alt, grundZurueck);
    const toast2 = await toastsWort(page);
    const retabli = !!(zurueck.ok && zurueck.carte && zurueck.carte.freigegeben != null
      && Math.abs(zurueck.carte.freigegeben - alt) < 0.005);
    const finale = zurueck.carte || hin.carte;

    // ② LE RETOUR EST LA CONDITION, pas une remarque a l interieur de `lu`.
    if (!retabli)
      return { statut: "FAIL", lu: {
        vorbedingung,
        mitarbeiter: cible.name, mission: cible.gruppe,
        betrag_vorher: eur(alt), betrag_gesetzt: eur(neu),
        betrag_jetzt: zurueck.carte && zurueck.carte.freigegeben != null ? eur(zurueck.carte.freigegeben) : null,
        motif_hin: grundHin, motif_zurueck: grundZurueck,
        historie: (finale.historie || []), toasts: toast2 || null,
        karte: finale.txt,
      },
        grund: `LA MAISON RESTE MODIFIEE : la Freigabe de « ${cible.name} » a ete portee de ${eur(alt)} a ${eur(neu)} `
          + `(+ ${eur(neu - alt)}) et le montant d origine n a PAS pu etre remis — ${zurueck.grund || "?"}`
          + `${toast2 ? ` ; toasts : ${toast2}` : ""}. `
          + `A REPARER A LA MAIN : volet Anfragen, carte « ${cible.name} » / « ${cible.gruppe} », `
          + `porte « ✎ Freigegeben — Korrigieren », remettre ${eur(alt)}. `
          + "Le « Gesendet » du Beleg et la cloche partie au Mitarbeiter portent eux aussi le montant majore" };

    return { statut: "PASS", lu: {
      vorbedingung,
      mitarbeiter: cible.name, mission: cible.gruppe,
      betrag_vorher: eur(alt),
      betrag_korrigiert_relu: eur(hin.carte.freigegeben),
      korrektur: `${eur(alt)} → ${eur(neu)}`,
      motif_hin: grundHin,
      historie: (finale.historie || []),
      rueckstellung: `le montant d origine ${eur(alt)} a ete remis par la meme porte (motif « ${grundZurueck} ») et RELU sur la carte : `
        + "la maison ne garde pas l euro d essai",
      karte: finale.txt, dauer_s: hin.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S124 · Leitstand › Belege › ↩ Prüfung wieder öffnen
  //
  //  « Nur ein geprüfter Tankbeleg wird wieder geöffnet ». Aucune bewegung
  //  n est ecrite ici : c est la NOUVELLE Prüfung qui rebookera la
  //  difference. La preuve est le DEPLACEMENT de la carte, de la section
  //  « ✓ ABGESCHLOSSEN » vers « 🔍 BELEG ERHALTEN — PRÜFUNG », avec sa
  //  Prüfung rouverte et ses trois boutons. Le motif, lui, ne redevient
  //  lisible qu apres le prochain controle (voir ② de l en-tete) : on le
  //  note au rapport, on ne l exige pas de l ecran.
  //
  //  CE GESTE N A PAS DE GESTE D ALLER (revue 2-3). L ancienne version prenait
  //  `fertig[0]`, c est-a-dire un dossier VT2609 CLOS, le rouvrait, et rendait
  //  PASS : apres le lauf il restait a mi-chemin (Beleg « eingereicht »,
  //  Anfrage « angenommen », rattachement automatique du justificatif au
  //  Baustellen-Postfach retire, Mitarbeiter prevenu que son ticket est
  //  re-examine). Rien dans le lot ne le refermait.
  //  Refermer ici par « ✓ Eingabe behalten » aurait ete un contournement : la
  //  refermeture n est garantie sur AUCUN chemin de FAIL, et la regle du
  //  13.09 interdit de rouvrir un objet TROUVE — c est meme le verbe exact.
  //  On ne rouvre donc plus qu un Tankbeleg MARQUE `BE-KS1`, et on rend
  //  BLOCKED sinon, en nommant la semence.
  // ------------------------------------------------------------
  "kraftstoff-pruefung-wieder-oeffnen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const liste = await belegeLesen(page);
    const fertigAlle = liste.filter((c) => c.phase === "abgeschlossen"
      && c.bloecke.some((b) => b.zeichen === "✓" && b.revKnopf.length));
    const fertig = fertigAlle.filter(istUnsere);
    if (!fertig.length)
      return { statut: "BLOCKED", lu: { karten: liste.length, phasen: liste.map((c) => c.phase),
        geprueft_gesamt: fertigAlle.length, geprueft_von_uns: 0 },
        grund: `aucun Tankbeleg « ✓ geprüft » PORTANT LA MARQUE « ${PRAEFIX} » avec sa porte « ↩ Prüfung wieder öffnen » `
          + `(${fertigAlle.length} carte(s) « ✓ geprüft » a l ecran, toutes de la campagne VT2609). `
          + "Ce lot ne rouvre plus un dossier clos qui n est pas le sien : la reouverture le laisse a mi-chemin "
          + "(Beleg « eingereicht », Anfrage « angenommen », Zuordnung automatique retiree, cloche au Mitarbeiter) "
          + "et rien ne garantit sa refermeture sur un chemin de FAIL. "
          + `Il faut un Tankbeleg depose COTE MITARBEITER sur une Anfrage marquee « ${PRAEFIX} », puis controle par ce lot` };

    const cible = fertig[0];
    const grundText = motiv(g, "Pruefung wieder geoeffnet");
    const r = await pruefungWiederOeffnenTun(page, cible.schluessel, grundText);
    const toast = await toastsWort(page);
    if (!r.ok)
      return { statut: r.carte ? "FAIL" : "BLOCKED",
        lu: { carte: r.carte ? r.carte.txt : null, toasts: toast },
        grund: `${r.grund}${toast ? ` ; toasts : ${toast}` : ""}` };

    const apres = await belegeLesen(page);
    const zaehl = (l, p) => l.filter((c) => c.phase === p).length;

    return { statut: "PASS", lu: {
      vorbedingung: `un Tankbeleg controle PORTANT LA MARQUE « ${PRAEFIX} » attendait sa porte de retour : aucun dossier de la campagne n a ete rouvert`,
      mitarbeiter: cible.name, baustelle: cible.gruppe,
      bloc_geprueft_vorher: (cible.bloecke.find((b) => b.zeichen === "✓") || {}).txt || null,
      phase_vorher: "abgeschlossen", phase_nachher: r.carte.phase,
      pruefung_offen: r.carte.pruefungOffen,
      pruef_knoepfe: r.carte.pruefKnoepfe,
      sektionen: {
        abgeschlossen: { vorher: zaehl(liste, "abgeschlossen"), nachher: zaehl(apres, "abgeschlossen") },
        pruefung: { vorher: zaehl(liste, "beleg_erhalten"), nachher: zaehl(apres, "beleg_erhalten") },
      },
      motif_pose: grundText,
      bemerkung: "le motif de la reouverture n est pas rendu tant que la Prüfung est ouverte (beleg.revisionen n est affiche que dans le bloc « ✓ » de la phase abgeschlossen, LeitstandBelege.jsx l.312-318) : consigne au rapport",
      karte: r.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S124 · Leitstand › Belege & Konten › Prüfung
  //
  //  Trois chemins : « ✓ Eingabe behalten », « 🔍 OCR übernehmen »,
  //  « ✎ Korrigieren ». On JOUE le premier — la saisie du Mitarbeiter fait
  //  foi par principe (cahier §15) — et on RELIT les deux autres sans les
  //  cliquer : ils fixeraient un montant different et rebookeraient un delta
  //  au compte d un homme, dans une campagne deja arretee.
  //  LE SOLDE INCHANGE EST LA CONDITION DU PASS (revue 2-3). L en-tete
  //  promettait cette preuve negative ; le code la CALCULAIT et rendait PASS
  //  quoi qu il arrive, avec un `unveraendert: false` range a l interieur de
  //  `lu` que personne ne lisait. Et il relisait le solde immediatement apres
  //  la bascule de la carte, sans laisser a la section « € » le temps de se
  //  refaire : meme exigee, la mesure aurait ete prise trop tot.
  //  Desormais : la cible est choisie SANS ecart (voir `sorgeFuerOffenePruefung`),
  //  le solde est attendu jusqu a sa convergence dans une boucle bornee, un
  //  ecart de plus d un centime rend FAIL en citant les deux montants, et un
  //  solde illisible rend BLOCKED. Jamais PASS.
  // ------------------------------------------------------------
  "kraftstoff-tankbeleg-pruefen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const pret = await sorgeFuerOffenePruefung(page, o, g, { was: "Vorbedingung Pruefung" });
    if (!pret.ok) return { statut: "BLOCKED", grund: pret.grund };

    const avant = pret.carte;
    const chemins = (avant.pruefKnoepfe || []).map((k) => k.txt);
    const saldenVorher = await saldenLesen(page);
    const saldeVon = (l, nom) => { const s = (l || []).find((x) => x.name === nom); return s ? s.saldo : null; };
    const sv = saldeVon(saldenVorher, avant.name);

    const clic = await karteKlick(page, "beleg", pret.schluessel, ".kf-pruef .kf-lt-akt button.bst-ok");
    if (!clic.ok)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, drei_wege: chemins, carte: avant.txt },
        grund: `le bouton « ✓ Eingabe behalten » (.kf-pruef .bst-ok) est introuvable ou ferme (${clic.grund}${clic.gesehen ? " ; vus : " + JSON.stringify(clic.gesehen) : ""})` };

    const fertig = (c) => c.phase === "abgeschlossen" && !c.pruefungOffen
      && c.bloecke.some((b) => b.zeichen === "✓");
    let attendu = await warteAufKarte(page, "beleg", pret.schluessel, fertig, { sekunden: 45 });
    let nachladen = null;
    if (!attendu.ok) {
      // Un rafraichissement manque n est pas un defaut d ecriture : on
      // recharge, on relit, et on MESURE le manque au lieu de le taire.
      nachladen = await nachladenUndZurueck(page, o, VOLET.belege);
      if (nachladen.ok) attendu = await warteAufKarte(page, "beleg", pret.schluessel, fertig, { sekunden: 20 });
    }
    const toast = await toastsWort(page);
    if (!attendu.ok)
      return { statut: "FAIL",
        lu: { vorbedingung: pret.vorbedingung, drei_wege: chemins, carte: attendu.carte ? attendu.carte.txt : null, nachladen, toasts: toast },
        grund: `la carte ne relit pas « ✓ geprüft » (bloc .kf-belegok commencant par « ✓ ») en ${attendu.dauer_s} s${nachladen ? ", ni apres rechargement de l ecran" : ""}${toast ? ` ; toasts : ${toast}` : ""}` };

    // LE SOLDE, ATTENDU JUSQU A SA CONVERGENCE. La section « € » se refait
    // apres la carte : relire tout de suite, c est mesurer l etat d avant.
    // On boucle jusqu a ce que le solde soit EGAL a celui d avant, ou jusqu au
    // cap — et c est la derniere lecture qui juge.
    let sn = null;
    const departSaldo = Date.now();
    for (;;) {
      sn = saldeVon(await saldenLesen(page), avant.name);
      if (sv != null && sn != null && Math.abs(sv - sn) < 0.005) break;
      if (Date.now() - departSaldo > 30000) break;
      await warten(1000);
    }
    const saldoLesbar = sv != null && sn != null;
    const unveraendert = saldoLesbar && Math.abs(sv - sn) < 0.005;
    const saldoBlock = { vorher: sv == null ? null : eur(sv), nachher: sn == null ? null : eur(sn), unveraendert };

    if (!saldoLesbar)
      return { statut: "BLOCKED", lu: {
        vorbedingung: pret.vorbedingung, mitarbeiter: avant.name, baustelle: avant.gruppe,
        saldo_mitarbeiter: saldoBlock, carte: attendu.carte.txt,
      },
        grund: `la Prüfung a bien ete fermee, mais le solde de « ${avant.name} » n est pas lisible dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » `
          + `(${sv == null ? "absent AVANT" : "lu avant"}, ${sn == null ? "absent APRES" : "lu apres"}) : `
          + "la preuve negative « aucun euro n a bouge » ne peut pas etre faite, et sans elle il n y a pas de PASS" };

    if (!unveraendert)
      return { statut: "FAIL", lu: {
        vorbedingung: pret.vorbedingung, mitarbeiter: avant.name, baustelle: avant.gruppe,
        gesendet: avant.gesendet == null ? null : eur(avant.gesendet),
        beleg_betrag: attendu.carte.belegBetrag == null ? null : eur(attendu.carte.belegBetrag),
        saldo_mitarbeiter: saldoBlock, toasts: toast, carte: attendu.carte.txt,
      },
        grund: `« ✓ Eingabe behalten » a DEPLACE de l argent : le solde carburant de « ${avant.name} » passe de ${eur(sv)} a ${eur(sn)} `
          + `(ecart ${eur(sn - sv)}). La cible avait pourtant « 🧾 Beleg » egal a « Gesendet » : le magasin a donc rebooke un delta `
          + "contre un `verbuchtDifferenz` qui ne valait pas zero (repository.js l.1366-1372). Une dette de campagne vient de bouger, a verifier au pupitre" };

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: avant.name, baustelle: avant.gruppe,
      drei_wege_am_schirm: chemins,
      gespielt: "✓ Eingabe behalten (la saisie du Mitarbeiter fait foi, cahier §15)",
      nicht_gespielt: "« 🔍 OCR übernehmen » et « ✎ Korrigieren » sont lus a l ecran mais non cliques : ils fixeraient un autre montant et rebookeraient un delta au compte d un homme, campagne close",
      gesendet: avant.gesendet == null ? null : eur(avant.gesendet),
      beleg_betrag: attendu.carte.belegBetrag == null ? null : eur(attendu.carte.belegBetrag),
      bloc_relu: (attendu.carte.bloecke.find((b) => b.zeichen === "✓") || {}).txt || null,
      phase_nachher: attendu.carte.phase,
      saldo_mitarbeiter: saldoBlock,
      kein_euro_bewegt: `le solde de « ${avant.name} » est le MEME avant et apres (${eur(sv)}), apres attente de sa convergence : `
        + "c est la condition du PASS, pas une remarque",
      rafraichissement: nachladen ? "la carte n a relu son etat qu apres rechargement de l ecran (defaut d ecran, consigne)" : "immediat",
      karte: attendu.carte.txt, dauer_s: attendu.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S125 · Leitstand › Belege › 🔔 Erinnern
  //
  //  « Beleg liegt bereits vor » si le justificatif est la : la relance ne
  //  vaut que pour un Beleg au statut `fehlt`. Le fait DURABLE est le
  //  compteur du bouton (« 1× erinnert »), qui vaut `erinnerungsStufe − 1` :
  //  la preuve est qu il monte d exactement un cran. Le chiffre et le « × »
  //  ne sont pas traduits ; le mot qui suit, si.
  // ------------------------------------------------------------
  "kraftstoff-erinnern": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const pret = await sorgeFuerFehlendenBeleg(page, o, g, { was: "Vorbedingung Erinnerung" });
    if (!pret.ok) return { statut: "BLOCKED", grund: pret.grund };

    const avant = pret.carte.erinnertN;
    const clic = await karteKlick(page, "beleg", pret.schluessel, ".kf-lt-akt.no-print > button.btn-ghost.sm", { text: "🔔" });
    if (!clic.ok)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, knoepfe: pret.carte.knoepfe, carte: pret.carte.txt },
        grund: `le bouton « 🔔 Erinnern » est introuvable ou ferme (${clic.grund}${clic.gesehen ? " ; vus : " + JSON.stringify(clic.gesehen) : ""})` };

    const attendu = await warteAufKarte(page, "beleg", pret.schluessel,
      (c) => c.erinnertN === avant + 1, { sekunden: 45 });
    const toast = await toastsWort(page);
    if (!attendu.ok)
      return { statut: "FAIL",
        lu: { vorbedingung: pret.vorbedingung, compteur_vorher: avant,
          compteur_nachher: attendu.carte ? attendu.carte.erinnertN : null,
          carte: attendu.carte ? attendu.carte.txt : null, toasts: toast },
        grund: `le compteur du bouton « 🔔 Erinnern » ne monte pas de ${avant} a ${avant + 1} en ${attendu.dauer_s} s (lu : ${attendu.carte ? attendu.carte.erinnertN : "carte absente"})${toast ? ` ; toasts : ${toast}` : ""}` };

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: pret.carte.name, baustelle: pret.carte.gruppe,
      gesendet: pret.carte.gesendet == null ? null : eur(pret.carte.gesendet),
      compteur_vorher: avant, compteur_nachher: attendu.carte.erinnertN,
      knopf_relu: (attendu.carte.knoepfe || []).find((t) => t.startsWith("🔔")) || null,
      toast: toast || null,
      ohne_blockade: "la carte redit « Erinnerung ohne Blockade — neue Anfragen bleiben möglich » : la relance ne ferme rien (§2.3)",
      karte: attendu.carte.txt, dauer_s: attendu.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S125 · Leitstand › Belege › 🚫 Beleg verloren
  //
  //  Reserve au Kraftstoff-Manager (ou au master), UNE fois par mois et par
  //  Mitarbeiter, motif obligatoire dans un vrai textarea (le `window.prompt`
  //  d avant faisait croire a un bouton mort). La limite mensuelle peut
  //  refuser un candidat : on lit le refus du magasin dans son toast, et c est
  //  le SEUL cas ou l on regarde une autre transaction.
  //
  //  LA TRANSACTION EST LA NOTRE, JAMAIS UNE TRANSACTION DE CAMPAGNE
  //  (revue 2-3). Reconnaitre une perte arrete la chasse au justificatif,
  //  pose `anfrage.belegVerlust = true` et CONSOMME le droit du mois de cet
  //  homme. La version d avant le posait sur la premiere carte
  //  « FREIGEGEBEN — BELEG FEHLT » venue puis, la relecture du signe « 🚫 »
  //  etant cassee, sur la suivante, et la suivante. `nurEigene: true` interdit
  //  desormais une carte trouvee ; la carte du volet Belege ne rendant pas la
  //  Bearbeitungs-Notiz, une transaction n est « a nous » que si la recette
  //  vient de la creer dans CE lauf, en liberant une Anfrage marquee.
  // ------------------------------------------------------------
  "kraftstoff-belegverlust": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const pret = await sorgeFuerFehlendenBeleg(page, o, g, { was: "Vorbedingung Belegverlust", nurEigene: true });
    if (!pret.ok) return { statut: "BLOCKED", grund: pret.grund };

    // UN SEUL candidat : celui que la recette vient de fabriquer. Le quota
    // mensuel ne peut pas le refuser (la transaction vient de naitre), et s il
    // le refusait, `belegverlustTun` n irait pas chercher un autre homme.
    const liste = await belegeLesen(page);
    const candidats = [parSchluessel(liste, pret.schluessel)].filter((c) => c && c.hatVerlustKnopf);
    if (!candidats.length)
      return { statut: "BLOCKED", lu: { carte: pret.carte.txt, knoepfe: pret.carte.knoepfe },
        grund: "aucun bouton « 🚫 Beleg verloren » sur la transaction fabriquee : l ecran le reserve au profil kraftstoff ou master (darfVerlust, LeitstandBelege.jsx l.188), le compte joue n a donc pas ce profil" };

    const grundText = motiv(g, "Beleg verloren");
    const r = await belegverlustTun(page, candidats, grundText);
    if (!r.ok)
      // Une issue INCERTAINE (l ecriture a peut-etre eu lieu) est un FAIL, pas
      // un BLOCKED : le pupitre doit aller regarder cette transaction.
      return { statut: r.ungewiss ? "FAIL" : "BLOCKED",
        lu: { vorbedingung: pret.vorbedingung, versuche: r.essais }, grund: r.grund };

    const bloc = r.carte.bloecke.find((b) => b.zeichen === "🚫");
    if (!bloc || !bloc.txt.includes(grundText))
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, bloc: bloc ? bloc.txt : null, carte: r.carte.txt },
        grund: `le bloc « 🚫 Belegverlust erfasst » est la mais ne relit pas le motif « ${grundText} »` };

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: r.carte.name, baustelle: r.carte.gruppe,
      versuche: r.essais,
      bloc_relu: bloc.txt,
      motif_pose: grundText,
      erinnern_knopf_verschwunden: !r.carte.hatErinnern,
      keine_schuld: "la carte redit « Ein Verlust erzeugt KEINE automatische Schuld » (§4.3, erzeugtSchuld:false)",
      ruecknahme_moeglich: bloc.revKnopf,
      karte: r.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S125 · Leitstand › Belege › ↩ Belegverlust zurücknehmen
  //
  //  L entree n est PAS effacee (zurueckgenommenAm / stornoGrund) et
  //  `anfrage.belegVerlust` repasse a faux : a l ecran, le bloc « 🚫 »
  //  disparait et le bouton « 🔔 Erinnern » revient. La chasse au
  //  justificatif reprend, et c est exactement la preuve attendue.
  //
  //  UNE PREUVE POSITIVE, ET UNE PERTE QUI EST LA NOTRE (revue 2-3).
  //  L unique controle etait « aucun bloc 🚫 sur la carte » — une negation que
  //  la lecture cassee du signe rendait VRAIE AVANT MEME LE GESTE. On exige
  //  desormais le bloc « 🚫 » PRESENT avant, puis ABSENT apres. Et la perte
  //  reprise doit porter notre motif : reprendre une perte reconnue par la
  //  campagne rendrait au Mitarbeiter un badge « Tankbeleg fehlt » qu on lui
  //  avait retire, et relancerait le Waechter sur un dossier arrete.
  // ------------------------------------------------------------
  "kraftstoff-belegverlust-zuruecknehmen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    let liste = await belegeLesen(page);
    // La marque se lit DANS LE BLOC de la perte (il rend `verlust.grund`,
    // LeitstandBelege.jsx l.236-238), pas ailleurs dans la carte.
    const unsereVerluste = liste.filter((c) => c.bloecke.some((b) => b.zeichen === "🚫"
      && b.revKnopf.length && String(b.txt || "").includes(PRAEFIX)));
    let cible = unsereVerluste[0] || null;
    let vorbedingung = `aucune : une perte reconnue marquee « ${PRAEFIX} » portait deja sa porte de retour`;

    if (!cible) {
      const pret = await sorgeFuerFehlendenBeleg(page, o, g, { was: "Vorbedingung Verlust-Ruecknahme", nurEigene: true });
      if (!pret.ok) {
        const fremde = liste.filter((c) => c.bloecke.some((b) => b.zeichen === "🚫" && b.revKnopf.length)).length;
        return { statut: "BLOCKED", lu: { verluste_gesamt: fremde, verluste_von_uns: 0 },
          grund: `aucune perte reconnue PORTANT LA MARQUE « ${PRAEFIX} » a reprendre `
            + `(${fremde} bloc(s) « 🚫 » a l ecran, tous de la campagne VT2609 : les reprendre rendrait au Mitarbeiter un badge « Tankbeleg fehlt » `
            + "qu on lui avait retire et relancerait le Waechter sur un dossier arrete), "
            + `et impossible d en fabriquer une : ${pret.grund}` };
      }
      liste = await belegeLesen(page);
      const candidats = [parSchluessel(liste, pret.schluessel)].filter((c) => c && c.hatVerlustKnopf);
      if (!candidats.length)
        return { statut: "BLOCKED", lu: { carte: pret.carte.txt, knoepfe: pret.carte.knoepfe },
          grund: "aucune perte reconnue a reprendre, et aucun bouton « 🚫 Beleg verloren » sur la transaction fabriquee : le compte joue n a pas le profil kraftstoff (darfVerlust, LeitstandBelege.jsx l.188)" };
      const grundVerlust = motiv(g, "Vorbedingung Verlust");
      const pose = await belegverlustTun(page, candidats, grundVerlust);
      if (!pose.ok)
        return { statut: pose.ungewiss ? "FAIL" : "BLOCKED", lu: { versuche: pose.essais },
          grund: `impossible de fabriquer une perte a reprendre : ${pose.grund}` };
      vorbedingung = `${pret.vorbedingung} ; puis un Belegverlust a ete pose sur cette transaction (motif « ${grundVerlust} ») pour offrir une perte a reprendre`;
      cible = pose.carte;
    }

    // LA PREUVE POSITIVE : le bloc « 🚫 » DOIT etre la avant le geste.
    const blocVorher = cible.bloecke.find((b) => b.zeichen === "🚫");
    if (!blocVorher)
      return { statut: "BLOCKED", lu: { vorbedingung, carte: cible.txt,
        bloecke: cible.bloecke.map((b) => b.zeichen) },
        grund: "la carte visee ne porte PAS de bloc « 🚫 Belegverlust erfasst » avant le geste : sans lui, « le bloc a disparu » serait vrai d avance et ne prouverait rien" };
    const erinnernVorher = cible.hatErinnern;
    const grundText = motiv(g, "Belegverlust zurueckgenommen");

    const ouvre = await karteKlick(page, "beleg", cible.schluessel, "button.btn-ghost.sm", { text: "↩", block: "🚫" });
    if (!ouvre.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt },
        grund: `le bouton « ↩ Belegverlust zurücknehmen » du bloc « 🚫 » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
    await warten(600);
    const pose = await karteSchreiben(page, "beleg", cible.schluessel, ".kf-revision textarea", grundText, { block: "🚫" });
    if (!pose.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt },
        grund: `le champ « Grund (Pflicht) » du RevisionKnopf ne s est pas ouvert (${pose.grund})` };
    await warten(400);
    const envoi = await karteKlick(page, "beleg", cible.schluessel, ".kf-revision button.bst-ok", { block: "🚫" });
    if (!envoi.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt },
        grund: `le bouton « ↩ Zurücknehmen » est introuvable ou ferme (${envoi.grund})` };

    const attendu = await warteAufKarte(page, "beleg", cible.schluessel,
      (c) => !c.bloecke.some((b) => b.zeichen === "🚫"), { sekunden: 45 });
    const toast = await toastsWort(page);
    if (!attendu.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: attendu.carte ? attendu.carte.txt : null, toasts: toast },
        grund: `le bloc « 🚫 Belegverlust erfasst » ne disparait pas de la carte en ${attendu.dauer_s} s${toast ? ` ; toasts : ${toast}` : ""}` };
    if (!attendu.carte.hatErinnern)
      return { statut: "FAIL", lu: { vorbedingung, carte: attendu.carte.txt },
        grund: "la perte est bien reprise mais le bouton « 🔔 Erinnern » ne revient pas : la chasse au justificatif ne repart pas a l ecran" };

    return { statut: "PASS", lu: {
      vorbedingung,
      mitarbeiter: cible.name, baustelle: cible.gruppe,
      bloc_verlust_vorher: blocVorher.txt,
      bloc_verlust_nachher: "absent de la carte (present AVANT, absent APRES : preuve positive, pas une negation vraie d avance)",
      erinnern_knopf: { vorher: erinnernVorher, nachher: attendu.carte.hatErinnern },
      motif_pose: grundText,
      toast: toast || null,
      keine_loeschung: "le magasin marque l entree zurueckgenommenAm / stornoGrund, il ne l efface pas : le compteur du mois redevient disponible pour ce Mitarbeiter",
      karte: attendu.carte.txt, dauer_s: attendu.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S126 · Leitstand › Belege › ↩ Buchung zurücknehmen
  //
  //  « Nur eine Buchung „fehlendes Geld“ wird hier storniert ». Jamais un
  //  effacement : une CONTRE-ECRITURE annule exactement le montant. La preuve
  //  est double, et la seconde est la plus dure a truquer : le bloc « ✗ »
  //  disparait de la carte, ET le solde du Mitarbeiter remonte du montant
  //  repris dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG ».
  //
  //  L objet de cette fonction ne s obtient que par la porte des
  //  Rückzahlungen (« ✗ Nicht zurückgezahlt → fehlendes Geld ») : c est la
  //  seule qui ecrive une bewegung `storno_vorschuss`.
  //
  //  ET C EST PRECISEMENT POURQUOI CE LOT NE LA JOUE PLUS EN PRECONDITION
  //  (revue 2-3). `alsFehlend` (LeitstandRueckzahlungen.jsx l.44-69) fait DEUX
  //  ecritures : `vorschussFehlend` (la dette au compte carburant) ET
  //  `rueckzahlungErledigen` (la creance soldee « fehlendes Geld gebucht »).
  //  « ↩ Buchung zurücknehmen » ne defait que la PREMIERE. La creance, elle,
  //  restait soldee pour toujours, avec sa quittance et sa cloche — sur un
  //  remboursement OUVERT de la campagne VT2609, choisi de surcroit par son
  //  RANG dans une liste vivante, alors que tout le reste du lot vise par clef.
  //  Le chemin de secours etait pire : il prenait un cas reconnu « 🔎 » TROUVE
  //  et cliquait « ↩ Rückzahlung anfordern », fabriquant contre un Mitarbeiter
  //  de campagne une demande de remboursement que rien n annulait ensuite.
  //  Les deux chemins sont retires. Cette ancre ne reprend qu une dette qui
  //  porte NOTRE motif dans son bloc « ✗ » (le bloc rend `fehlBuchung.notiz`,
  //  LeitstandBelege.jsx l.264-265). La porte d aller reste l ancre
  //  `kraftstoff-nicht-zurueckgezahlt` du lot 2 : c est a elle, ou a un semis
  //  P-*, de fabriquer l objet.
  // ------------------------------------------------------------
  "kraftstoff-buchung-zuruecknehmen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const liste = await belegeLesen(page);
    const alleSchulden = liste.filter((c) => c.bloecke.some((b) => b.zeichen === "✗" && b.revKnopf.length));
    const cible = alleSchulden.find((c) => c.bloecke.some((b) => b.zeichen === "✗"
      && b.revKnopf.length && String(b.txt || "").includes(PRAEFIX))) || null;

    if (!cible) {
      // On REGARDE le volet Rückzahlungen pour dire au pupitre ce qui s y
      // trouve — on n y clique rien.
      const vr = await volet(page, VOLET.rueckzahlungen);
      const offene = vr.ok ? await rueckLesen(page, "⏳") : null;
      const faelle = vr.ok ? await rueckLesen(page, "🔎") : null;
      return { statut: "BLOCKED", lu: {
        schulden_gesamt: alleSchulden.length, schulden_von_uns: 0,
        offene_rueckzahlungen: offene == null ? null : offene.length,
        erkannte_faelle: faelle == null ? null : faelle.length,
      },
        grund: `aucune dette « ✗ Fehlendes Geld gebucht » PORTANT LA MARQUE « ${PRAEFIX} » a reprendre `
          + `(${alleSchulden.length} bloc(s) « ✗ » a l ecran, tous de la campagne VT2609). `
          + "Ce lot ne la fabrique plus : « ✗ Nicht zurückgezahlt → fehlendes Geld » clot DEFINITIVEMENT la Rückzahlung "
          + "(deux ecritures, `vorschussFehlend` + `rueckzahlungErledigen`) alors que la porte de retour n en defait qu une, "
          + "et « ↩ Rückzahlung anfordern » sur un cas reconnu fabriquerait contre un Mitarbeiter une demande de remboursement que rien n annule. "
          + `Il faut une Rückzahlung OUVERTE semee par la recette, portee en « fehlendes Geld » avec un motif contenant « ${PRAEFIX} » `
          + "(c est l ancre `kraftstoff-nicht-zurueckgezahlt` du lot 2, ou un semis P-* dedie)" };
    }

    const vorbedingung = `une dette « fehlendes Geld » marquee « ${PRAEFIX} » attendait sa porte de retour : `
      + "aucune Rückzahlung de la campagne n a ete close pour la fabriquer";
    const bloc = cible.bloecke.find((b) => b.zeichen === "✗");
    const montant = betragAus(bloc.txt);
    const saldeVon = (l, nom) => { const s = (l || []).find((x) => x.name === nom); return s ? s.saldo : null; };
    const sv = saldeVon(await saldenLesen(page), cible.name);

    const grundText = motiv(g, "Buchung zurueckgenommen");
    const ouvre = await karteKlick(page, "beleg", cible.schluessel, "button.btn-ghost.sm", { text: "↩", block: "✗" });
    if (!ouvre.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt },
        grund: `le bouton « ↩ Buchung zurücknehmen » du bloc « ✗ » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
    await warten(600);
    const pose = await karteSchreiben(page, "beleg", cible.schluessel, ".kf-revision textarea", grundText, { block: "✗" });
    if (!pose.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt },
        grund: `le champ « Grund (Pflicht) » du RevisionKnopf ne s est pas ouvert (${pose.grund})` };
    await warten(400);
    const envoi = await karteKlick(page, "beleg", cible.schluessel, ".kf-revision button.bst-ok", { block: "✗" });
    if (!envoi.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt },
        grund: `le bouton « ↩ Zurücknehmen » est introuvable ou ferme (${envoi.grund})` };

    const attendu = await warteAufKarte(page, "beleg", cible.schluessel,
      (c) => !c.bloecke.some((b) => b.zeichen === "✗"), { sekunden: 45 });
    const toast = await toastsWort(page);
    if (!attendu.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: attendu.carte ? attendu.carte.txt : null, toasts: toast },
        grund: `le bloc « ✗ Fehlendes Geld gebucht » ne disparait pas de la carte en ${attendu.dauer_s} s${toast ? ` ; toasts : ${toast}` : ""}` };

    // LA CONTRE-ECRITURE SE LIT SUR LE COMPTE, ET C EST LA CONDITION DU PASS.
    // La disparition du bloc « ✗ » ne prouve rien du montant : `fehlBuchung`
    // n est qu un filtre sur les bewegungen cote client (LeitstandBelege.jsx
    // l.176-180), il s efface des que la contre-ecriture EXISTE. Si
    // `bewegungStornieren` ecrivait un montant faux, la carte serait
    // identique. Le rapprochement etait deja calcule ici — puis abandonne,
    // `kontoOk === false` rendant exactement le meme PASS avec une phrase
    // d excuse a l interieur de `lu`.
    let sn = null, kontoOk = false;
    const depart = Date.now();
    for (;;) {
      sn = saldeVon(await saldenLesen(page), cible.name);
      kontoOk = sv != null && sn != null && montant != null
        && Math.abs((sn - sv) - Math.abs(montant)) < 0.02;
      if (kontoOk || Date.now() - depart > 30000) break;
      await warten(1000);
    }

    const saldoBlock = { vorher: sv == null ? null : eur(sv), nachher: sn == null ? null : eur(sn),
      erwartete_bewegung: montant == null ? null : eur(Math.abs(montant)),
      gegenbuchung_gelesen: kontoOk };

    if (sv == null || sn == null || montant == null)
      return { statut: "BLOCKED", lu: { vorbedingung, mitarbeiter: cible.name, saldo: saldoBlock,
        bloc_dette_vorher: bloc.txt, karte: attendu.carte.txt },
        grund: `le bloc « ✗ » a bien disparu, mais la contre-ecriture ne peut pas etre rapprochee : `
          + `${montant == null ? "le montant n est pas lisible dans le bloc « ✗ »" : ""}`
          + `${montant == null && (sv == null || sn == null) ? " et " : ""}`
          + `${sv == null || sn == null ? `la ligne de « ${cible.name} » manque dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » (${sv == null ? "absente AVANT" : "lue avant"}, ${sn == null ? "absente APRES" : "lue apres"})` : ""}`
          + ". Sans ce rapprochement il n y a pas de preuve du MONTANT repris, seulement de l existence d une contre-ecriture" };

    if (!kontoOk)
      return { statut: "FAIL", lu: { vorbedingung, mitarbeiter: cible.name, saldo: saldoBlock,
        bloc_dette_vorher: bloc.txt, toasts: toast, karte: attendu.carte.txt },
        grund: `la contre-ecriture ne rend pas le bon montant : le solde de « ${cible.name} » passe de ${eur(sv)} a ${eur(sn)} `
          + `(${eur(sn - sv)}) alors que la dette reprise valait ${eur(Math.abs(montant))}. `
          + "Le bloc « ✗ » a pourtant disparu de la carte — ce qui montre bien qu il ne prouve que l EXISTENCE de la contre-ecriture, jamais sa valeur" };

    return { statut: "PASS", lu: {
      vorbedingung,
      mitarbeiter: cible.name, baustelle: cible.gruppe,
      bloc_dette_vorher: bloc.txt,
      bloc_dette_nachher: "absent de la carte",
      betrag: eur(Math.abs(montant)),
      saldo: { ...saldoBlock,
        bemerkung: "le solde du Mitarbeiter remonte EXACTEMENT du montant repris : c est la condition du PASS, pas une remarque" },
      motif_pose: grundText,
      toast: toast || null,
      keine_loeschung: "le magasin n efface rien : il ecrit une contre-ecriture storno_vorschuss_storno, et les deux lignes restent lisibles au Verlauf du compte",
      karte: attendu.carte.txt, dauer_s: attendu.dauer_s,
    } };
  },
};

// ============================================================
//  6. DEUX GESTES INTERNES, PARTAGES PAR PLUSIEURS ANCRES.
//
//  Ils vivent apres la table parce qu ils ne sont PAS des ancres : ce sont
//  les memes clics, reutilises comme precondition. Les declarer une seule
//  fois evite qu une copie derive de l autre (c est exactement ce qu avaient
//  coute les quatre copies du calcul de date de `tagLabelsVon`). Les
//  declarations de fonction sont hissees : la table les appelle sans
//  attendre.
// ============================================================

/** « ✕ Ablehnen » : le motif Pflicht, la boite de la maison, puis la carte
 *  qui relit son refus dans `.kf-abl`. */
async function ablehnenTunIntern(page, schluessel, grundText, { name = null } = {}) {
  const ouvre = await karteKlick(page, "anfrage", schluessel, "button.bst-nein");
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ✕ Ablehnen » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  const pose = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-form textarea", grundText);
  if (!pose.ok) return { ok: false, grund: `le champ « Ablehnungsgrund (Pflicht — der Mitarbeiter sieht ihn) » ne s est pas ouvert (${pose.grund})` };
  await warten(400);
  const envoi = await karteKlick(page, "anfrage", schluessel, ".kf-lt-form button.bst-nein");
  if (!envoi.ok) return { ok: false, grund: `le bouton « ✕ Ablehnen » du formulaire est introuvable ou ferme (${envoi.grund})` };
  const boite = await frageBestaetigen(page, { erwarte: name ? [name] : [] });
  if (!boite.ok) return { ok: false, grund: `la question « Anfrage ablehnen? » : ${boite.grund}`, boite: boite.boite };
  const attendu = await warteAufKarte(page, "anfrage", schluessel,
    (c) => c.pastille === "rot" && String(c.ablehnungsgrund || "").includes(grundText), { sekunden: 45 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite,
    grund: `la carte ne relit pas son refus avec le motif « ${grundText} » dans .kf-abl en ${attendu.dauer_s} s (pastille lue : « ${attendu.carte ? attendu.carte.pastille : "carte absente"} », motif lu : « ${attendu.carte ? attendu.carte.ablehnungsgrund : "-"} »)` };
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite };
}

/** « ✎ Freigegeben — Korrigieren » : le nouveau montant, le motif Pflicht,
 *  puis la carte qui relit le montant corrige ET sa ligne d historique.
 *  Aucune boite ici : la porte de revision de cet ecran n en pose pas. */
async function korrigierenTunIntern(page, schluessel, betragNeu, grundText) {
  const ouvre = await karteKlick(page, "anfrage", schluessel, "button.btn-ghost.sm", { text: "✎" });
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ✎ Freigegeben — Korrigieren » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  const b = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-form input.kf-betrag", betragNeu.toFixed(2));
  if (!b.ok) return { ok: false, grund: `le champ du montant de la correction est introuvable (${b.grund})` };
  await warten(300);
  const pose = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-form textarea", grundText);
  if (!pose.ok) return { ok: false, grund: `le champ « Grund (Pflicht) » ne s est pas ouvert (${pose.grund})` };
  await warten(400);
  const envoi = await karteKlick(page, "anfrage", schluessel, ".kf-lt-form button.bst-ok");
  if (!envoi.ok) return { ok: false, grund: `le bouton « ✎ Speichern » est introuvable ou ferme (${envoi.grund})` };
  const attendu = await warteAufKarte(page, "anfrage", schluessel,
    (c) => c.pastille === "gruen" && !c.formOffen
      && c.freigegeben != null && Math.abs(c.freigegeben - betragNeu) < 0.005
      && c.historie.some((h) => h.includes(grundText)), { sekunden: 45 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s,
    grund: `la carte ne relit pas « Freigegeben ${eur(betragNeu)} » avec sa ligne « ↩ Korrigieren … ${grundText} » en ${attendu.dauer_s} s (montant lu : ${attendu.carte && attendu.carte.freigegeben != null ? eur(attendu.carte.freigegeben) : "aucun"})` };
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s };
}
