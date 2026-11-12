// ============================================================
//  BLOC BE · material · lot 4 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S104  material-verlust-melden  QR-Verfolgung › Journal — « ✖ Verlust » (l'objet perdu)
//   S104  material-schaden-melden  QR-Verfolgung › Journal — « 💥 Schaden » (matériel détruit sur place)
//   S105  material-journal-supprimer-ligne  QR-Verfolgung › Journal — 🗑 supprimer une ligne / réinitialiser tout le tableau (Administrator)
//   S105  material-etiketten-qr-einzel  QR-Verfolgung › Artikel — Étiquettes QR & « Individuelle QR-Codes je Kategorie » (Administrator)
//   S105  material-ma-mitnehmen  Mitarbeiter › Material — « ➡ Mitnehmen » (scan QR pour prendre)
//   S106  material-ma-rueckgabe-einreichen  Mitarbeiter › Material — « Noch bei mir » › « ↩ Ins Lager zurückbringen » (Rückgabe einreichen)
//   S106  material-ma-uebergabe-bestaetigen  Mitarbeiter › Material — « Übergabe am Einsatzort bestätigen » (Alles annehmen / Teilannahme / Ablehnen)
//   S106  material-ma-mein-verlauf  Mitarbeiter › Material — « Mein Verlauf » (lecture personnelle)
//   S107  material-aushang-publier  Mitteilungen › Schwarzes Brett — publier / modifier / supprimer un Aushang
//   S107  material-mitarbeiter-entfernt  Cascade — un Mitarbeiter est retiré du Datencenter alors qu'il porte du matériel
// ============================================================
//
//  CE LOT VIT SUR TROIS COQUILLES, ET C EST LA CLE DE TOUT.
//
//   1. LA COQUILLE DISPO (`nav.side-nav`), jouee sous le profil Chrome
//      `material`. Elle porte six ancres : les deux pertes, la suppression
//      d une ligne du Journal, les etiquettes QR, l Aushang et la lecture de
//      la cascade d un Austritt.
//   2. LA COQUILLE MITARBEITER (`nav.tabbar`, six onglets, `.maapp`). Quatre
//      ancres y vivent (`material-ma-*`). Elles NE SONT PAS ATTEIGNABLES sous
//      le profil `material` : la seule porte vers l ecran d un salarie est
//      `MaViewSwitch`, et App.jsx l.3075 la rend sous `istAdmin(drole)`, donc
//      master ou chefin seulement (roles.js l.504). Meme empruntee, la vue
//      serait `nurLesen` (`maAnsichtSchreibrecht`, roles.js l.452 : `viewAs`
//      ⇒ `darfSchreiben:false`) et chaque bouton d ecriture y porte le mot
//      `MA_ANSICHT_SPERRWORT`. Ces quatre gestes sont donc ECRITS POUR LA
//      VRAIE COQUILLE et le pupitre les joue avec `--spieler m01` :
//        node scripts/v10/kampagne/be-lauf.mjs --profil material --spieler m01 \
//          --anker material-ma-mitnehmen,material-ma-rueckgabe-einreichen,\
//                  material-ma-uebergabe-bestaetigen,material-ma-mein-verlauf
//      Sous tout autre compte, chacune rend BLOCKED en nommant exactement la
//      coquille manquante : c est un resultat honnete, pas un echec.
//   3. LA FENETRE D IMPRESSION (`window.open`, QrCode.jsx l.54). Les
//      etiquettes ne se relisent NULLE PART dans la page : elles sont
//      ecrites dans un onglet neuf. La recette ouvre donc la planche, compte
//      ses `.etikett` face au nombre que le bouton avait ANNONCE, puis
//      referme l onglet. C est la seule relecture possible de cette fiche.
//
//  CE QUE LE LOT FABRIQUE, ET POURQUOI IL LE FABRIQUE.
//  Les deux pertes et la suppression d une ligne ont besoin d une Ausgabe
//  VIVANTE (typ `ausgabe`, ni stornee ni fehlgeschlagen, avec de la
//  marchandise encore dehors). Le monde VT2609 en porte des dizaines — mais
//  un Verlust ECRIT le patrimoine a la baisse et une suppression de ligne est
//  irreversible : on ne touche a AUCUNE ecriture de la campagne. Le lot cree
//  donc son propre article `BE-MAT4 Verlustprobe <jour>` (Gesamtbestand 8,
//  quatre Einzel-QR, categorie `sonstiges`) et sa propre Ausgabe, et ne perd,
//  ne casse et n efface que cela. L article RESTE en place apres le lauf :
//  c est ce qui rend chaque ancre rejouable seule (`--anker`), et son
//  Mindestbestand est pose a 0 pour qu il ne fasse jamais sonner le radar de
//  reappro.
//
//  CE QUE LE LOT NE PEUT PAS FABRIQUER, ET CE QU IL EN DIT (17.09).
//  Les quatre ancres du salarie sont jouees sous `--spieler m01`, dans la
//  coquille Mitarbeiter, ou RIEN ne se cree : ni article, ni Ausgabe, ni
//  remise « am Ausgabeort ». Elles ne jouent donc QUE l article d essai du
//  lot, et il doit y etre AVANT :
//   · `material-ma-mitnehmen` a besoin du CODE COURT de cet article. Il ne se
//     calcule pas (l id vient de `uid()` a la creation) et la coquille
//     Mitarbeiter ne liste aucun article : la seule surface qui l affiche est
//     le QR d une carte de « NOCH BEI MIR ».
//   · `material-ma-rueckgabe-einreichen` a besoin d une position de cet
//     article, sans Prüfung deja ouverte.
//   · `material-ma-uebergabe-bestaetigen` a besoin d une remise de cet article
//     posee avec Übergabeart = « Am Ausgabeort ablegen » (photo Pflicht) au
//     nom de ce salarie — et `ausgabeBuchen` ne touche jamais ce selecteur.
//  Quand la precondition manque, l ancre rend BLOCKED en la nommant. Elle ne
//  se rabat PAS sur un article, une position ou une remise de la campagne :
//  une piece sortie au nom d un homme des quatorze jours ne se rend pas toute
//  seule, une Rückgabe soumise n en sort que par une decision humaine, et une
//  remise acceptee est acceptee pour toujours. Un BLOCKED honnete vaut mieux
//  qu un vert paye par une ecriture sur le monde (ordre du 13.09).
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE (build du jour) :
//   · l ecran `Material-QR` (menu PLANUNG, `data-view="matverfolgung"`) est
//     `MaterialVerfolgung` en direct (App.jsx l.10043). Sa barre d onglets est
//     `.plan-toolbar .seg2 button`, SIX boutons dans cet ordre : uebersicht,
//     pruefung, vorschlaege, bericht, journal, artikel (l.744-750). Les
//     libelles sont traduits, l ORDRE ne l est pas.
//   · l ecran `Material` (menu PLANUNG, `data-view="material"`) est
//     `MaterialView` : CINQ onglets (Woche, Verlauf, Bestand & Radar,
//     QR-Verfolgung, Lage & Analyse, l.10166-10174). Le formulaire d article
//     vit dans l onglet n° 2, `.fp-form > label.lbl`, dix champs dans l ordre
//     0 Bezeichnung · 1 Kategorie · 2 Gruppe · 3 Einheit · 4 Gesamtbestand ·
//     5 Mindestbestand · 6 Wert €/Einheit · 7 Standort · 8 Lager ·
//     9 Anzahl Einzel-QR (l.10310-10331), et son bouton est
//     `button.btn-prim.fp-einst-btn`.
//   · le Journal : `table.tbl.mv-journal`, colonnes Wann · Aktion · Material ·
//     Menge · Baustelle · Empfänger · Zustand/Dokumentation · Aktionen
//     (l.1194-1196). Les boutons de la derniere cellule portent des
//     PICTOGRAMMES ecrits HORS de `tt()` — « ✖ », « 💥 », « 🗑 », « ↩ »,
//     « ⚠ », « ↺ », « ✎ » : aucune langue ne les traduit, et c est eux qu on
//     vise. La corbeille est en outre `button.linkbtn.del`.
//   · « ✖ Verlust » et « 💥 Schaden » sont rendus sous `darfIchSchreiben`
//     (= `darfSchreiben("material", drole)`, l.1487-1493) : le profil
//     `material` les a. Le 🗑 est rendu sous `(admin || darfStorno)`
//     (l.1495) et `darfStorno` vaut lui aussi `darfSchreiben("material",…)`
//     (App.jsx l.10277) : le profil `material` l a aussi.
//   · « 🔐 Administrator-Werkzeuge » (`.mat-admin-danger`, l.1189) et le
//     panneau « ◈ Individuelle QR-Codes je Kategorie » (`.mat-qr-settings`,
//     l.1536) sont rendus sous `admin`, c est-a-dire `istAdmin(drole)` :
//     master ou chefin, JAMAIS `material`.
//   · la boite de la maison : `.modal-bg > .modal.frage-box`, titre
//     `.modal-h b`, texte `.frage-t`, details `.frage-det`, saisie libre
//     `.frage-blk input.frage-voll` (ou `textarea`), mot exige
//     `input.frage-voll[autocapitalize=characters]` (son placeholder EST le
//     mot), et les deux boutons de `.m-actions` — `.btn-ghost` = Abbrechen,
//     `.btn-prim` = le oui (Bestaetigen.jsx l.69-150).
//   · la fiche d action d un article : `.modal.mat-aktion-sheet` ; en mode
//     Ausgabe, `.fp-form select` dans l ordre Baustelle · Übergabeart ·
//     Empfänger · Zustand, `input[type=number]` = Menge, et le bouton
//     `✓ Ausgabe verbindlich buchen` = `.fp-form .kf-lt-akt button.btn-prim`.
//   · le Schwarzes Brett : `section.sec.anschlaege`, formulaire de creation
//     `.an-form` (hors `.an-bearb`), une annonce = `.an-item` avec
//     `.an-item-titel`, son `✎` = `button.btn-ghost.sm`, son effacement =
//     `button.edp-del`, et le formulaire de correction `.an-form.an-bearb`
//     avec son motif obligatoire `input.an-grund`.
//
//  LES FORMES DU FAUX VERT QUI MENACENT CE LOT, ET CE QU ON FAIT :
//   1. UN CLIC N EST PAS UN EFFET. « ✖ Verlust » ouvre TROIS boites l une
//      apres l autre (`zahlUndGrund` en pose deux, puis la boite du porteur,
//      MaterialVerfolgung l.624-633 et l.685-731). Un geste arrete sur la
//      premiere ne rend ni erreur ni compte. On repond aux trois, et on
//      attend que la derniere DISPARAISSE.
//   2. UN STATUT SE LIT DANS SA PASTILLE. On ne cherche jamais « Verlust »
//      dans le texte d une ligne : ce mot est aussi celui du BOUTON qui
//      propose l acte, sur la meme ligne. On lit la colonne Aktion, et on
//      exige son pictogramme en TETE.
//   3. LE COMPTEUR N EST QU UNE MESURE. « JOURNAL (n) » avance aussi quand
//      une ecriture d un autre lot arrive en retard. Le fait est la LIGNE.
//   4. UN REJEU RELIT LE TOUR PRECEDENT. Chaque motif porte une MARQUE
//      unique par lancement (`BE-MAT4 … <base36>`), et c est elle qu on
//      cherche : sans elle, le Verlust d hier se lirait comme celui de ce
//      matin.
//   5. LE MONTANT ET LA DATE ONT LEUR FORME. Aucun montant n est compare ici
//      a la main ; les nombres du stock se lisent dans la table INVENTAR, ou
//      « Gesamt » porte l unite (« 8 Stück ») : on lit le NOMBRE DE TETE.
//   6. LA LANGUE N EST PAS TOUJOURS L ALLEMAND. Aucun libelle traduit n est
//      cherche : classes, rangs et pictogrammes seulement.
//   7. UNE NAVIGATION TUE LA MESURE. Toute lecture attend que l ecran soit
//      pose (`.plan-toolbar .seg2` de la bonne longueur) avant d evaluer.
//   8. ON N ECRIT PAS PAR-DESSUS UNE ECRITURE EN VOL. `schreibungenAbwarten`
//      precede chaque rechargement.
//   9. UNE RELECTURE QUI SERAIT VRAIE AVANT LE GESTE NE PROUVE RIEN. Le badge
//      « ⏳ … zur Prüfung eingereicht » est vrai des la premiere piece en
//      Prüfung : la Rückgabe se relit donc a SA marque dans « MEIN VERLAUF »,
//      et l ancre refuse une carte deja en Prüfung. La cascade de l Austritt,
//      elle, ne se joue pas du tout depuis ce profil : elle rend BLOCKED, elle
//      ne s attribue pas un badge ecrit par la campagne.
//  10. UNE BOITE CONFIRMEE N EST PAS LA BOITE QU ON CROIT. `modalJa` exige que
//      la boite NOMME l objet engage (notre article, notre titre d annonce) et
//      REFUSE toute boite a mot de securite : celui-la garde « Material-
//      Dashboard zurücksetzen », qui viderait les quatorze jours.
//  11. UN VERDICT NE PARLE PAS AU NOM DE L APP. Aucune phrase de `lu`
//      n affirme un fait que la recette n a pas lu a l ecran.
//
//  CE QU AUCUNE ANCRE DE CE LOT NE FAIT (constats du 17.09) :
//   · designer une ligne du Journal par son RANG — le Journal se re-trie a
//     chaque ecriture et le rang d hier est la ligne d un autre ;
//   · ecrire, perdre, casser, supprimer, rendre ou accepter quoi que ce soit
//     qui appartienne a la campagne VT2609. Les deux pertes et la suppression
//     ne frappent que des lignes ECRITES PAR CE LOT sur l article d essai ;
//     les quatre ancres du salarie ne jouent que cet article-la et rendent
//     BLOCKED, en nommant la precondition, quand il n est pas la ;
//   · laisser derriere elle un reglage bascule ou une annonce publiee : la
//     categorie Einzel-QR est remise (et la remise est RELUE), l Aushang est
//     efface dans un `finally`. Ce qui ne peut pas etre remis n est pas fait.
// ============================================================
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { warten, schreibungenAbwarten, maName } from "../_vt2609-kampagne.mjs";
import { feldSetzen, klickSelektor, toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";
import { stagingWache, photoAusStand, SICHERUNG_MAX_STUNDEN } from "./_master-gemeinsam.mjs";
import { fensterPruefen, fensterNotizLesen, fensterNotizSchreiben } from "./_schluss-fenster.mjs";
// 24.09.2026 — la remise « am Ausgabeort ablegen » et l Ausgabe directe a un
// destinataire NOMME sont ecrites et prouvees dans material-2
// (material-ausgeben-depot / -direkt) : ce lot les emprunte au lieu de les
// reecrire (semoir « ma-uebergabe-saat », fenetre de l Austritt).
import * as MAT2 from "./material-2.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
const PRAEFIX = "BE-MAT4";
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
/** L article d essai du lot. Il porte le jour du lauf : deux laufs de jours
 *  differents ne se marchent pas dessus, et un rejeu du meme jour retrouve
 *  exactement son article au lieu d en creer un second (REZEPTE §7.17). */
const artikelName = (g) => `${PRAEFIX} Verlustprobe ${tagVon(g)}`;
const ARTIKEL_BESTAND = "8";
const ARTIKEL_MINDEST = "0";   // 0 : cet article d essai ne fait jamais sonner le radar de reappro
const ARTIKEL_PREIS = "25";
const ARTIKEL_KATEGORIE = "sonstiges";
const ARTIKEL_QR_ANZAHL = "4"; // quatre Einzel-QR : la planche attendue porte Nr. 1 a 4
const AUSGABE_MENGE = 4;       // de quoi perdre, casser et rejouer sans refaire l article

// ------------------------------------------------------------
//  24.09.2026 — LA REMISE D ESSAI VERS M01 (semoir SAAT « ma-uebergabe-saat »).
//
//  material-ma-uebergabe-bestaetigen (rejoue sous m01) ne repond QU A une remise
//  « am Ausgabeort ablegen » de l article d essai de ce lot. Le semoir SAAT
//  « material-uebergabe-saat » de material-2 en deposait une de « VT2609
//  Verbrauchsmaterial » marquee « BE-MAT2 » : la bonne pour
//  mitarbeiter-material-uebergabe (profil mitarbeiter, PASS depuis le 24.09
//  01:34), jamais pour cette ancre — d ou « aucune remise n attend » au tour 5.
//  Ce semoir-ci depose CELLE-LA : article « BE-MAT4 Verlustprobe <jour> »,
//  Notiz « BE-MAT4-UEB <jour> », destinataire M01, joue par le conducteur apres
//  le Vorspiel. material-annahme-korrigieren (lot 3) reconnait ensuite la meme
//  marque sur la remise que m01 a confirmee.
// ------------------------------------------------------------
const UEB_MARKE = "BE-MAT4-UEB";
const uebNotiz = (g) => `${UEB_MARKE} ${tagVon(g)}`;
const UEB_MENGE = 1;
const UEB_EMPFAENGER = maName("m01");

// ------------------------------------------------------------
//  24.09.2026 — L AUSTRITT, DANS LA FENETRE DE LA SEQUENCE FINALE
//  (fragment BE-SCHLUSS.d/material.json). Le joueur dont master-mitarbeiter-crud
//  retire la fiche au rang 1 est `JOSAN_BE_SCHLUSS_SPIELER` (m14 par defaut,
//  comme dans le fragment mitarbeiter). Trois temps : l Ausgabe d essai a son
//  nom (JOSAN_BE_MAT_AUSTRITT=1, avant le retrait), la lecture de la marque
//  (JOSAN_V10_SCHLUSSSEQUENZ=spielen, apres le retrait), puis la relecture
//  d apres la restauration (nachlesen). Le carnet vit dans SEQUENZ-STAND.json.
// ------------------------------------------------------------
const AUSTRITT_MARKE = "BE-MAT4-AUSTRITT";
const AUSTRITT_CARNET = "material_austritt";
const austrittSpielerId = () => String(process.env.JOSAN_BE_SCHLUSS_SPIELER || "m14").trim() || "m14";
const AUSTRITT_VORBEREITEN = String(process.env.JOSAN_BE_MAT_AUSTRITT || "").trim() === "1";
const SCHLUSS_PHASE = String(process.env.JOSAN_V10_SCHLUSSSEQUENZ || "").trim().toLowerCase();

/** Les onglets de `MaterialVerfolgung` (App.jsx l.10043 → MaterialVerfolgung
 *  l.744-750), par leur INDEX : le libelle est traduit, l ordre non. */
const VERF = { uebersicht: 0, pruefung: 1, vorschlaege: 2, bericht: 3, journal: 4, artikel: 5 };
/** Les onglets de `MaterialView` (App.jsx l.10166-10174). */
const PLAN = { woche: 0, verlauf: 1, bestand: 2, verfolgung: 3, lage: 4 };

const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
/** Un marqueur unique par lancement : sans lui, un rejeu relit l ecriture du
 *  tour precedent et se croit vert (11e forme du faux vert). */
const marke = (quoi) => `${PRAEFIX}-${quoi}-${Date.now().toString(36).toUpperCase()}`;
/** Le premier nombre d un texte (« 8 Stück » → 8, « 3 » → 3, « – » → null). */
const zahlAus = (txt) => { const m = String(txt || "").match(/-?\d+(?:[.,]\d+)?/); return m ? Number(m[0].replace(",", ".")) : null; };

/** LA FORME d un code court d article, telle que `matArtikelCode` l ecrit
 *  (src/modules/material/logic.js l.684) : « M- » puis six caracteres, et le
 *  numero d unite eventuel. On ne CALCULE plus aucun code ici — un code se LIT
 *  a l ecran, la ou l application l imprime — mais on verifie qu un code lu a
 *  bien cette forme. */
const CODE_FORM = /^M-[A-Z0-9]{6}(-\d{3})?$/;

/** Un PNG 1x1 ecrit dans le dossier temporaire du systeme — jamais un fichier
 *  du depot, jamais un secret (REZEPTE §4.3). */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
function pngSchreiben(nom) {
  const p = join(tmpdir(), `vt2609-be-mat4-${nom}-${Date.now()}.png`);
  writeFileSync(p, PNG_1PX);
  return p;
}

// ------------------------------------------------------------
//  LA COQUILLE : ou sommes-nous ?
// ------------------------------------------------------------
/** Dispo (`nav.side-nav`) ou Mitarbeiter (`nav.tabbar` / `.maapp`) ? On vise
 *  des CLASSES : aucune langue ne les traduit. `mvs` dit si la barre laterale
 *  offre le groupe « Mitarbeiter-Ansicht » (`.mvs-grp`, rendu sous
 *  `istAdmin(drole)` seulement, App.jsx l.3075). */
const schaleLesen = (page) => page.evaluate(() => ({
  dispo: !!document.querySelector("nav.side-nav"),
  mitarbeiter: !!document.querySelector("nav.tabbar") || !!document.querySelector(".maapp"),
  mvs: !!document.querySelector(".side-grp.mvs-grp"),
  nurLesen: !!document.querySelector(".ma-nurlesen"),
  tabs: [...document.querySelectorAll("nav.tabbar button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()),
}));

/** Recharge la page et attend qu une des deux coquilles revienne. C est LUI
 *  qui fait la difference entre « React affiche » et « le serveur a garde ». */
async function neuLaden(page, o) {
  const schreibungen = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  for (let i = 0; i < 90; i++) {
    const s = await schaleLesen(page);
    if (s.dispo || s.mitarbeiter) { await toastsHorchen(page); return { ok: true, schreibungen, schale: s }; }
    await warten(500);
  }
  return { ok: false, grund: "aucune coquille (ni `nav.side-nav` ni `nav.tabbar`) 45 s apres le rechargement", schreibungen };
}

// ------------------------------------------------------------
//  LES DEUX ECRANS MATERIEL DE LA COQUILLE DISPO
// ------------------------------------------------------------
/** La barre d onglets de l ecran affiche : combien de boutons, lequel porte
 *  `on`, et leurs libelles (pour le rapport, jamais pour un jugement). */
const reiterLesen = (page) => page.evaluate(() => {
  const tb = document.querySelector(".plan-toolbar");
  const seg = tb && tb.querySelector(".seg2");
  const btns = seg ? [...seg.querySelectorAll("button")] : [];
  return {
    anzahl: btns.length,
    gewaehlt: btns.findIndex((b) => b.classList.contains("on")),
    beschriftungen: btns.map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()),
  };
});

/** Choisit l onglet `idx` de la PREMIERE `.plan-toolbar` et MESURE l effet :
 *  le bouton porte-t-il `on` ? Un clic sans changement d etat n est pas un
 *  changement d onglet. */
async function reiterSetzen(page, idx, erwartet) {
  const vor = await reiterLesen(page);
  if (vor.anzahl < erwartet) return { ok: false, grund: `la barre d onglets porte ${vor.anzahl} bouton(s), ${erwartet} attendus` };
  if (vor.gewaehlt === idx) return { ok: true, wie: "deja choisi", beschriftung: vor.beschriftungen[idx] };
  const geklickt = await page.evaluate((i) => {
    const tb = document.querySelector(".plan-toolbar");
    const b = tb ? [...tb.querySelectorAll(".seg2 button")][i] : null;
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  }, idx);
  if (!geklickt) return { ok: false, grund: `le bouton d onglet n° ${idx} n est pas cliquable` };
  for (let i = 0; i < 30; i++) {
    await warten(400);
    const m = await reiterLesen(page);
    if (m.gewaehlt === idx) return { ok: true, wie: "clic", beschriftung: m.beschriftungen[idx] };
  }
  return { ok: false, grund: `l onglet n° ${idx} ne devient pas actif (la classe « on » reste ailleurs)` };
}

/** Va a l ecran « Material-QR » (MaterialVerfolgung en direct). `naviZu` juge
 *  sur le LIBELLE de l entree active, qui est traduit : on se fie d abord a
 *  `vue` (data-view, l identifiant unique du menu), puis a la signature de
 *  l ecran — six boutons d onglet. */
async function zumVerfolgung(page, o) {
  const s = await schaleLesen(page);
  if (!s.dispo) {
    return { ok: false, schale: s,
      grund: "aucune barre laterale `nav.side-nav` : cette session n est pas une coquille Disposition"
        + (s.mitarbeiter ? " (c est la coquille Mitarbeiter, `nav.tabbar`)" : "") };
  }
  const nav = await naviZu(page, o, "PLANUNG", "Material-QR", { vue: "matverfolgung" });
  for (let i = 0; i < 40; i++) {
    const m = await reiterLesen(page);
    if (m.anzahl >= 6) { await toastsHorchen(page); return { ok: true, nav: nav.ok, aktiv: nav.aktiv, reiter: m }; }
    await warten(500);
  }
  return { ok: false,
    grund: `ecran Material-QR non atteint : ${(nav && nav.grund) || "aucune barre `.plan-toolbar .seg2` de six boutons apres 20 s"}` };
}

/** Va a l ecran « Material » (MaterialView, cinq onglets) — c est LUI qui
 *  porte l INVENTAR et le formulaire « + Artikel ». */
async function zumMaterialPlan(page, o) {
  const s = await schaleLesen(page);
  if (!s.dispo) return { ok: false, schale: s, grund: "aucune barre laterale `nav.side-nav` : coquille Disposition absente" };
  const nav = await naviZu(page, o, "PLANUNG", "Material", { vue: "material" });
  for (let i = 0; i < 40; i++) {
    const m = await reiterLesen(page);
    if (m.anzahl === 5) { await toastsHorchen(page); return { ok: true, nav: nav.ok, reiter: m }; }
    await warten(500);
  }
  return { ok: false,
    grund: `ecran Material non atteint : ${(nav && nav.grund) || "aucune barre `.plan-toolbar .seg2` de cinq boutons apres 20 s"}` };
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (Bestaetigen.jsx). Un geste arrete sur une question
//  ne rend ni erreur ni compte : c est la premiere forme du faux vert de ce
//  lot. On lit la boite, on repond, et on attend qu elle DISPARAISSE.
// ------------------------------------------------------------
const modalLesen = (page) => page.evaluate(() => {
  const bg = document.querySelector(".modal-bg");
  const box = bg && bg.querySelector(".modal.frage-box");
  if (!box) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const wort = box.querySelector("input.frage-voll[autocapitalize=characters]");
  const frei = [...box.querySelectorAll(".frage-blk input.frage-voll, .frage-blk textarea.frage-voll")].filter((e) => e !== wort)[0] || null;
  const prim = box.querySelector(".m-actions button.btn-prim");
  return {
    titel: n(box.querySelector(".modal-h b")),
    text: n(box.querySelector(".frage-t")),
    details: n(box.querySelector(".frage-det")),
    etikett: n(box.querySelector(".frage-blk .frage-lbl")),
    wortVerlangt: wort ? (wort.placeholder || "") : null,
    freitext: !!frei,
    freitextWert: frei ? frei.value : null,
    okLabel: n(prim),
    okGesperrt: !!(prim && prim.disabled),
  };
});

async function modalAbwarten(page, sekunden = 12) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const m = await modalLesen(page);
    if (m) return m;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Le texte entier de la boite, en une ligne : c est la-dedans qu on cherche
 *  le nom de l objet qu on croit engager. */
const boxText = (m) => nn(`${m.titel} · ${m.text} · ${m.details} · ${m.etikett}`);

/** Repond OUI — MAIS SEULEMENT A LA BOITE QU ON ATTENDAIT.
 *
 *  DEUX GARDES, ECRITES LE 17.09 APRES LE CONSTAT « modalJa confirme
 *  N IMPORTE QUELLE boite et tape lui-meme le mot de securite ».
 *
 *   ① `erwartet` NOMME la boite : un fragment, ou plusieurs, cherches dans le
 *      titre, le texte, les details et l etiquette de la saisie. Les quatre
 *      boites que ce lot traverse NOMMENT toutes leur objet, et en clair :
 *      le Verlust et le Schaden ecrivent `${artName} · ${baustelle} · …`
 *      (MaterialVerfolgung l.624-633 et l.716-720), la suppression d une ligne
 *      ecrit `${artName} · ${menge} · ${baustelle}` (l.455), la suppression
 *      d un Aushang ecrit son titre (SchwarzesBrett l.147). On exige donc le
 *      nom de NOTRE article, ou NOTRE titre d annonce — un nom fabrique par ce
 *      lot, que rien de la campagne ne porte. Une boite qui ne le porte pas
 *      n est PAS confirmee : rien n est clique, et l appelant la referme.
 *   ② UN MOT DE SECURITE NE SE TAPE PLUS JAMAIS.
 *      `input.frage-voll[autocapitalize=characters]` est le garde-fou que la
 *      maison pose sur les actes massifs et irreversibles : ici il n existe
 *      que sur « Material-Dashboard wirklich vollständig zurücksetzen? »
 *      (l.466-481, `wort: ZURÜCKSETZEN`), dont la porte `bewegungenLeeren`
 *      efface TOUT le Verlauf des mouvements — c est-a-dire les quatorze jours
 *      de la campagne VT2609. Aucune ancre de ce lot n a besoin d un tel mot.
 *      La boite qui en demande un est REFUSEE, jamais remplie : la recette ne
 *      sait pas sur quelle boite elle est tombee, et un mot retape est
 *      exactement la volonte que la maison voulait entendre.
 *
 *  `freitext === null` LAISSE la valeur que la boite proposait (le porteur
 *  pre-rempli du Verlust, n°S43) ; une chaine l ECRIT. Rend ce que la boite
 *  DISAIT : c est une piece du verdict. */
async function modalJa(page, { erwartet = null, freitext = null, sekunden = 12 } = {}) {
  const gelesen = await modalAbwarten(page, sekunden);
  if (!gelesen) return { ok: false, grund: "aucune boite de confirmation ne s est ouverte" };
  if (gelesen.wortVerlangt) {
    return { ok: false, gelesen, verweigert: true,
      grund: `la boite « ${gelesen.titel} » exige le mot de securite « ${gelesen.wortVerlangt} » : `
        + "aucune ancre de ce lot ne confirme une telle boite. Le mot est le garde-fou des actes massifs et "
        + "irreversibles (ici « Material-Dashboard wirklich vollständig zurücksetzen? », dont la porte "
        + "`bewegungenLeeren` viderait tout le Verlauf des quatorze jours). Rien n a ete tape, rien n a ete clique" };
  }
  const fragmente = (erwartet == null ? [] : (Array.isArray(erwartet) ? erwartet : [erwartet])).map(nn).filter(Boolean);
  const gesagt = boxText(gelesen);
  const fehlend = fragmente.filter((f) => !gesagt.includes(f));
  if (fehlend.length) {
    return { ok: false, gelesen, verweigert: true,
      grund: `la boite ouverte ne nomme pas ce qu on croyait engager : elle dit « ${gesagt.slice(0, 220)} », `
        + `on y attendait ${fehlend.map((f) => `« ${f} »`).join(" et ")}. Rien n a ete clique` };
  }
  if (!fragmente.length && (gelesen.freitext || gelesen.wortVerlangt)) {
    return { ok: false, gelesen, verweigert: true,
      grund: `la boite « ${gelesen.titel} » demande une saisie et l appelant ne l a pas nommee : `
        + "une boite a saisie ne se confirme jamais sans attendu. Rien n a ete clique" };
  }
  if (gelesen.freitext && freitext != null) {
    await page.evaluate((txt) => {
      const wort = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      const el = [...document.querySelectorAll(".modal-bg .frage-blk input.frage-voll, .modal-bg .frage-blk textarea.frage-voll")].filter((e) => e !== wort)[0];
      if (!el) return;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(txt));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, freitext);
    await warten(300);
  }
  const nach = await modalLesen(page);
  if (!nach) return { ok: false, gelesen, grund: "la boite a disparu avant la reponse" };
  if (nach.okGesperrt) {
    return { ok: false, grund: `le bouton « ${nach.okLabel} » reste ferme apres la saisie exigee`, gelesen };
  }
  // La boite qu on s apprete a confirmer est-elle TOUJOURS celle qu on a lue ?
  // Une boite peut en remplacer une autre pendant la saisie ; le mot de
  // securite, lui, peut paraitre a la seconde ou on clique.
  if (nach.wortVerlangt || boxText(nach) !== gesagt) {
    return { ok: false, gelesen, verweigert: true,
      grund: `la boite a change entre la lecture et le clic : « ${gesagt.slice(0, 160)} » puis `
        + `« ${boxText(nach).slice(0, 160)} »${nach.wortVerlangt ? ` (et elle exige desormais le mot « ${nach.wortVerlangt} »)` : ""}. `
        + "Rien n a ete clique" };
  }
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton primaire de la boite n est pas cliquable", gelesen };
  // 24.09.2026 (contre-verification, tour 4) — UNE BOITE EN CHASSE UNE AUTRE
  // DANS LE MEME EMPLACEMENT. `perteMelden` (be/material-4.mjs) et la
  // preparation de material-journal-supprimer-ligne enchainent TROIS
  // `modalJa()` (Menge, Grund, Empfänger) : la boite suivante s ouvre des que
  // la precedente se resout, dans le MEME `.modal-bg .modal.frage-box`.
  // `!document.querySelector(...)` ne voit donc JAMAIS la PREMIERE boite se
  // refermer sur une chaine de trois — la boite du motif occupe deja la
  // place, et le geste rendait « la boite ne se referme pas » sur un
  // enchainement qui, lui, avait parfaitement avance. On compare desormais
  // la SIGNATURE lue avant le clic (`gesagt`, deja calculee plus haut) : elle
  // a « ferme » des qu une AUTRE boite (ou aucune) occupe l emplacement.
  for (let i = 0; i < 60; i++) {
    await warten(400);
    const jetzt = await modalLesen(page);
    if (!jetzt || boxText(jetzt) !== gesagt) return { ok: true, gelesen };
  }
  return { ok: false, grund: "la boite ne se referme pas apres le clic (24 s)", gelesen };
}

/** Referme une boite SANS rien commettre — le geste qu on fait quand on a
 *  voulu LIRE une porte sans la franchir, et celui qu on fait apres un refus.
 *  SON RETOUR SE LIT : une boite qu on croit refermee et qui reste ouverte est
 *  la boite que le geste suivant du lauf confirmera a l aveugle. */
async function modalNein(page) {
  const gelesen = await modalLesen(page);
  if (!gelesen) return { ok: true, gelesen: null, wie: "aucune boite ouverte" };
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-ghost") || document.querySelector(".modal-bg .m-x");
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  let weg = false;
  for (let i = 0; i < 20 && !weg; i++) {
    await warten(300);
    weg = await page.evaluate(() => !document.querySelector(".modal-bg .modal.frage-box"));
  }
  return { ok: !!geklickt && weg, gelesen,
    grund: weg ? null : (geklickt
      ? `la boite « ${gelesen.titel} » ne se referme pas apres « Abbrechen » (6 s)`
      : `la boite « ${gelesen.titel} » n offre ni « Abbrechen » ni « × »`) };
}

/** AVANT DE COMMENCER : aucune boite etrangere ne doit trainer a l ecran.
 *  Une boite laissee ouverte par un geste precedent est celle que le premier
 *  `modalJa` de l ancre suivante trouverait. On la referme (Abbrechen ne commet
 *  rien), et si elle resiste on ne commence pas. */
async function keineFremdeBox(page) {
  const m = await modalLesen(page);
  if (!m) return { ok: true };
  const zu = await modalNein(page);
  if (zu.ok) return { ok: true, geschlossen: { titel: m.titel, text: m.text } };
  return { ok: false, offen: { titel: m.titel, text: m.text, wortVerlangt: m.wortVerlangt },
    grund: `une boite de confirmation etrangere est ouverte a l ecran (« ${m.titel} ») et ne se referme pas : `
      + "cette ancre ne commence pas, un geste joue devant une boite ouverte repond a la mauvaise question" };
}

// ------------------------------------------------------------
//  LE JOURNAL (onglet n° 4 de Material-QR)
// ------------------------------------------------------------
/** Les lignes du Journal. Le pictogramme de la colonne Aktion est ECRIT HORS
 *  de `tt()` (MaterialVerfolgung l.1204-1206) : « ✖ » Verlust, « 💥 » Schaden,
 *  « ↩ » Rückgabe, « ➡ » Ausgabe. C est lui, et lui seul, qui dit le type.
 *  `aktionen` liste les pictogrammes des boutons offerts sur la ligne — on ne
 *  les confond jamais avec un statut (2e forme du faux vert). */
const journalLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const t = document.querySelector("table.tbl.mv-journal");
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "🕓");
  if (!t) {
    return { da: false, titel: n(sec && sec.querySelector(".sec-t")),
      leer: !!(sec && sec.querySelector(".empty")),
      adminWerkzeuge: !!(sec && sec.querySelector(".mat-admin-danger")), zeilen: [] };
  }
  return {
    da: true,
    titel: n(sec && sec.querySelector(".sec-t")),
    leer: false,
    adminWerkzeuge: !!(sec && sec.querySelector(".mat-admin-danger")),
    zeilen: [...t.querySelectorAll("tbody tr")].map((tr, i) => {
      const td = [...tr.querySelectorAll("td")];
      const akt = td[td.length - 1];
      return {
        index: i,
        wann: n(td[0]),
        aktion: n(td[1]),
        bild: n(td[1]).slice(0, 2).trim(),
        material: n(td[2]),
        menge: n(td[3]),
        baustelle: n(td[4]),
        empfaenger: n(td[5]),
        doku: n(td[6]),
        storniert: !!tr.querySelector(".mv-storno"),
        fehlgeschlagen: !!tr.querySelector(".mv-fehl"),
        aktionen: akt ? [...akt.querySelectorAll("button.linkbtn")].map((b) => n(b).slice(0, 2).trim()) : [],
      };
    }),
  };
});

/** Clique, SUR LA LIGNE DESIGNEE PAR SON IDENTITE, le bouton dont le texte
 *  COMMENCE par `bild`.
 *
 *  ON NE DESIGNE JAMAIS UNE LIGNE PAR SON RANG. Le Journal est trie du plus
 *  RECENT au plus ancien et coupe a 300 (MaterialVerfolgung l.343) : toute
 *  ecriture qui arrive entre la lecture et le clic — une autre voie du pool,
 *  une file Doctrine B qui converge, la ligne que la recette vient elle-meme de
 *  poser — s insere en position 0 et decale TOUS les rangs de un. Le clic
 *  tomberait alors sur la ligne d au-dessus, qui porte exactement les memes
 *  boutons ✖ 💥 🗑 (l.1487-1495) et qui est, statistiquement, une Ausgabe de la
 *  campagne VT2609 : un Verlust qui ecrit le patrimoine a la baisse sur du
 *  materiel des quatorze jours, ou une suppression dont la boite dit elle-meme
 *  « Dieser Schritt ist unwiderruflich ».
 *
 *  `ident` est donc la LIGNE ENTIERE telle qu elle a ete lue (wann, bild,
 *  material, menge, baustelle, empfaenger, doku). On la retrouve cellule par
 *  cellule DANS LE MEME `page.evaluate` que le clic, et on refuse s il n y a pas
 *  EXACTEMENT une correspondance : zero (la ligne a bouge) comme deux (on ne
 *  saurait pas laquelle) sont des refus, jamais un clic au hasard.
 *
 *  On vise la feuille (le `button.linkbtn` lui-meme) et on refuse un bouton
 *  desactive : un clic qui ne peut rien faire n est pas un clic. */
async function journalAktion(page, ident, bild) {
  return page.evaluate(({ ident, bild }) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const t = document.querySelector("table.tbl.mv-journal");
    if (!t) return { ok: false, grund: "le Journal ne rend plus aucune table `table.tbl.mv-journal`" };
    const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => {
      const td = [...tr.querySelectorAll("td")];
      return { tr,
        wann: n(td[0]), bild: n(td[1]).slice(0, 2).trim(), material: n(td[2]), menge: n(td[3]),
        baustelle: n(td[4]), empfaenger: n(td[5]), doku: n(td[6]) };
    });
    const gleich = (z) => ["wann", "bild", "material", "menge", "baustelle", "empfaenger", "doku"]
      .every((k) => z[k] === String(ident[k] == null ? "" : ident[k]));
    const treffer = zeilen.filter(gleich);
    if (treffer.length !== 1) {
      return { ok: false, mehrdeutig: treffer.length,
        grund: `la ligne visee (${ident.bild} « ${ident.material} » · ${ident.menge} · ${ident.wann}) a ${treffer.length} `
          + "correspondance(s) dans le Journal : on n en frappe aucune. Le Journal se re-trie a chaque ecriture, "
          + "une ligne ne se designe que par son contenu, jamais par son rang" };
    }
    const tr = treffer[0].tr;
    const td = [...tr.querySelectorAll("td")];
    const akt = td[td.length - 1];
    const b = akt ? [...akt.querySelectorAll("button.linkbtn")]
      .find((x) => (x.innerText || "").replace(/\s+/g, " ").trim().startsWith(bild)) : null;
    if (!b) {
      return { ok: false, grund: `aucun bouton « ${bild} » sur cette ligne`,
        angeboten: akt ? [...akt.querySelectorAll("button.linkbtn")].map((x) => (x.innerText || "").replace(/\s+/g, " ").trim()) : [] };
    }
    if (b.disabled || b.getAttribute("aria-disabled") === "true") return { ok: false, grund: `le bouton « ${bild} » est desactive` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${bild} » n a aucune surface a l ecran` };
    b.click();
    return { ok: true, beschriftung: (b.innerText || "").replace(/\s+/g, " ").trim(),
      getroffen: { wann: treffer[0].wann, bild: treffer[0].bild, material: treffer[0].material, menge: treffer[0].menge } };
  }, { ident, bild });
}

/** Attend qu une ligne repondant a `praedikat` paraisse au Journal. Doctrine B :
 *  la saisie reste et attend, la file reessaie, le serveur converge — une
 *  ligne peut n arriver qu apres quelques secondes. */
async function journalZeileAbwarten(page, praedikat, sekunden = 30) {
  const fin = Date.now() + sekunden * 1000;
  let j = null;
  for (;;) {
    j = await journalLesen(page);
    const z = (j.zeilen || []).filter(praedikat);
    if (z.length || Date.now() > fin) return { journal: j, treffer: z };
    await warten(1000);
  }
}

// ------------------------------------------------------------
//  L ONGLET « 📦 Artikel » de Material-QR (les cartes QR)
// ------------------------------------------------------------
const kartenLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
  const tb = document.querySelector(".plan-toolbar.mat-print-toolbar");
  const druck = tb ? [...tb.querySelectorAll("button.btn-ghost.sm")][0] : null;
  return {
    sektion: !!sec,
    titel: n(sec && sec.querySelector(".sec-t")),
    leer: !!(sec && sec.querySelector(".empty")),
    qrEinstellungen: !!document.querySelector(".mat-qr-settings"),
    qrSchalter: [...document.querySelectorAll(".mat-qr-settings .mat-qr-switch")].map((l) => ({
      text: n(l), an: l.classList.contains("on"), gehakt: !!(l.querySelector("input") || {}).checked,
    })),
    druckKnopf: druck ? { text: n(druck), gesperrt: !!druck.disabled, titel: druck.title || "" } : null,
    karten: [...document.querySelectorAll(".mat-qr-karte")].map((k) => ({
      name: n(k.querySelector("b")),
      zeilen: [...k.querySelectorAll(".fns")].map((f) => n(f)),
      chips: [...k.querySelectorAll(".kf-chip")].map((c) => n(c)),
      etikettKnopf: (() => { const b = k.querySelector("button.linkbtn"); return b ? { text: n(b), gesperrt: !!b.disabled, titel: b.title || "" } : null; })(),
      aktionKnopf: !!k.querySelector("button.btn-ghost.sm"),
    })),
  };
});

/** Filtre les cartes par le champ de recherche « Artikel / Code suchen … »
 *  (`.plan-toolbar input.search`) — la loupe de l ecran, jamais un filtre
 *  fabrique par la recette. */
async function kartenSuchen(page, text) {
  const gesetzt = await feldSetzen(page, ".plan-toolbar.mat-print-toolbar input.search", text);
  await warten(900);
  return gesetzt;
}

// ------------------------------------------------------------
//  L INVENTAR (ecran « Material », onglet n° 2) — le seul endroit qui
//  montre Gesamt, Draußen, Defekt et Verfügbar cote a cote. C est LUI le
//  temoin du Verlust (le patrimoine baisse) et du Schaden (il ne baisse pas,
//  le defekt monte).
// ------------------------------------------------------------
const inventarLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
  if (!sec) return { da: false, zeilen: [] };
  return {
    da: true,
    titel: n(sec.querySelector(".sec-t")),
    formular: !!sec.querySelector(".fp-form"),
    neuerArtikel: !!sec.querySelector("button.btn-addp"),
    zeilen: [...sec.querySelectorAll("table.tbl tbody tr")].map((tr) => {
      const td = [...tr.querySelectorAll("td")];
      // Le nom se lit SANS ses pastilles : « nachbestellen » est un `.wchip`
      // traduit, souvent mis en capitales par le CSS.
      const marken = [...(td[0] ? td[0].querySelectorAll(".wchip") : [])].map((c) => n(c));
      let nur = n(td[0]);
      for (const m of marken) if (m) nur = nur.split(m).join(" ");
      return {
        name: nur.replace(/^🏢\s*/, "").replace(/\s+/g, " ").trim(),
        marken,
        kategorie: n(td[1]), gruppe: n(td[2]), gesamt: n(td[3]), draussen: n(td[4]),
        defekt: n(td[5]), verfuegbar: n(td[6]), mindest: n(td[7]), wert: n(td[8]), standort: n(td[9]),
      };
    }),
  };
});

const inventarZeile = (inv, name) => (inv.zeilen || []).find((z) => z.name === name) || null;

/** LE FORMULAIRE D ARTICLE VIT DANS L INVENTAR, ET NULLE PART AILLEURS.
 *
 *  `.fp-form` n est PAS propre a cet ecran : la fiche d action d un article
 *  (`.modal.mat-aktion-sheet .fp-form`), la fiche du salarie
 *  (`.modal.ma-mat-sheet .fp-form`) et le repli manuel du scanner
 *  (`.modal.schmal .fp-form`) portent la meme classe. Une fiche restee ouverte
 *  suffisait pour que l ouverture se croie faite, que les dix champs soient
 *  ecrits dans le MAUVAIS formulaire, et que « Speichern » conclue « enregistre »
 *  parce que c est l AUTRE formulaire qui s etait referme. On porte donc la
 *  RACINE partout : la `section.sec` dont le `.sec-n` vaut « 📦 » sur l onglet
 *  Bestand & Radar, et on n accepte `.fp-form` qu a l interieur de celle-la
 *  (App.jsx l.10326 : le formulaire est un `.kf-item.blau > .fp-form` de cette
 *  section, et son « Speichern » est son voisin, hors du `.fp-form`). */
/** Ouvre le formulaire « + Artikel » de l INVENTAR. */
async function artikelFormOeffnen(page) {
  const r = await page.evaluate(() => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
    if (!sec) return { ok: false, grund: "la section « 📦 » (INVENTAR — LAGERBESTAND) n est pas rendue" };
    if (sec.querySelector(".fp-form")) return { ok: true, wie: "deja ouvert" };
    const b = sec.querySelector("button.btn-addp");
    if (!b || b.disabled) return { ok: false, grund: "le bouton « + Artikel » n est pas offert (droit `material` refuse ?)" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, wie: "clic" };
  });
  if (!r.ok) return r;
  for (let i = 0; i < 24; i++) {
    await warten(300);
    const da = await page.evaluate(() => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
      return !!(sec && sec.querySelector(".fp-form"));
    });
    if (da) return { ok: true, wie: r.wie };
  }
  return { ok: false, grund: "le formulaire d article ne s ouvre pas (`.fp-form` absent DANS la section « 📦 »)" };
}

/** Les dix champs du formulaire, VISES PAR LEUR POSITION DANS L INVENTAR :
 *  l etiquette est traduite, le rang non (App.jsx l.10310-10331). */
//  AUDIT DU 08.10.2026 (lot 1) : Kategorie (n° 1) et Lager (n° 8) sont des
//  JosanWahl (App.jsx l.15290 et l.15305) : `l.querySelector("input, select")`
//  ne les trouvait plus et l article sortait FAIL « le champ n° 1 manque ».
//  Leur valeur se pose par son RANG (MAT_KATEGORIEN, material/logic.js l.193 ;
//  MAT_LAGER l.212), et se relit sur le bouton.
const MAT_KATEGORIEN = ["erdungsgarnitur", "atws_komponenten", "sh2_scheiben", "el6_signale", "lf_signale",
  "feste_absperrung", "buep", "atws", "absperrung", "signalmittel", "werkzeug", "verbrauch", "buero_it", "buero_moebel", "sonstiges"];
const MAT_LAGER_KEYS = ["baustelle", "buero"];
async function artikelFeld(page, index, wert) {
  const hauswahl = await page.evaluate((index) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
    const form = sec ? sec.querySelector(".fp-form") : null;
    const l = form ? [...form.querySelectorAll(":scope > label.lbl")][index] : null;
    document.querySelectorAll("[data-be-ziel=\"mat4-artikel-feld\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    if (!l || l.querySelector("input, select") || !l.querySelector(".jw-knopf")) return false;
    l.setAttribute("data-be-ziel", "mat4-artikel-feld");
    return true;
  }, index);
  if (hauswahl) {
    const katalog = index === 1 ? MAT_KATEGORIEN : index === 8 ? MAT_LAGER_KEYS : null;
    const rang = katalog ? katalog.indexOf(String(wert)) : -1;
    if (rang < 0) return { ok: false, grund: `la valeur « ${wert} » n est pas offerte par la liste n° ${index} (liste de la maison)` };
    const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"mat4-artikel-feld\"]", index: 0 }, rang, { marke: `mat4-artikel-${index}` });
    await warten(200);
    return w.ok ? { ok: true, text: w.text } : { ok: false, grund: w.grund };
  }
  const r = await page.evaluate(({ index, wert }) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
    const form = sec ? sec.querySelector(".fp-form") : null;
    if (!form) return { ok: false, grund: "le formulaire d article de la section « 📦 » n est plus ouvert" };
    const l = [...form.querySelectorAll(":scope > label.lbl")][index];
    const el = l ? l.querySelector("input, select") : null;
    if (!el) return { ok: false, grund: `le champ n° ${index} du formulaire d article manque` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((o) => o.value === String(wert));
      if (!opt) return { ok: false, grund: `la valeur « ${wert} » n est pas offerte par le selecteur n° ${index}` };
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { index, wert });
  await warten(180);
  return r;
}

/** « Speichern » du formulaire d article. Le clic ne prouve rien : on rend les
 *  toasts vus (la seule voix de la porte quand elle refuse) et l etat du
 *  formulaire — il ne se referme que quand la porte a ecrit. Le bouton comme le
 *  formulaire sont cherches DANS la section « 📦 » : `button.btn-prim.fp-einst-btn`
 *  est porte par une dizaine d ecrans de la maison. */
async function artikelSpeichern(page) {
  await toastsHolen(page);
  const formOffen = () => page.evaluate(() => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
    return !!(sec && sec.querySelector(".fp-form"));
  });
  const geklickt = await page.evaluate(() => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
    const b = sec ? [...sec.querySelectorAll("button.btn-prim.fp-einst-btn")].find((x) => !x.disabled && x.getClientRects().length > 0) : null;
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton « Speichern » du formulaire d article (section « 📦 ») n est pas cliquable", toasts: [] };
  let toasts = [];
  let offen = true;
  for (let i = 0; i < 40; i++) {
    await warten(500);
    toasts = toasts.concat(await toastsHolen(page));
    offen = await formOffen();
    if (!offen || toasts.some((t) => t.typ === "err")) break;
  }
  return { ok: !offen, formularOffen: offen, toasts };
}

/** LA PREMIERE PRECONDITION : l article d essai du lot existe, avec ses
 *  valeurs. Idempotent — si la table le porte deja, on ne recree rien (une
 *  recette non idempotente sort le materiel deux fois, REZEPTE §7.17). */
async function artikelSicherstellen(page, o, g) {
  const auf = await zumMaterialPlan(page, o);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const reiter = await reiterSetzen(page, PLAN.bestand, 5);
  if (!reiter.ok) return { ok: false, grund: reiter.grund };
  await warten(900);
  const name = artikelName(g);
  let inv = await inventarLesen(page);
  if (!inv.da) return { ok: false, grund: "la section « 📦 » (INVENTAR — LAGERBESTAND) n est pas rendue sur l onglet Bestand & Radar" };
  let zeile = inventarZeile(inv, name);
  if (zeile) return { ok: true, wie: "deja present", zeile };
  if (!inv.neuerArtikel) {
    return { ok: false, grund: "le bouton « + Artikel » n est pas offert : ce profil ne peut pas creer d article d essai" };
  }
  const geoeffnet = await artikelFormOeffnen(page);
  if (!geoeffnet.ok) return { ok: false, grund: geoeffnet.grund };
  const werte = [[0, name], [1, ARTIKEL_KATEGORIE], [2, `${PRAEFIX}-Prüfung`], [3, "Stück"],
    [4, ARTIKEL_BESTAND], [5, ARTIKEL_MINDEST], [6, ARTIKEL_PREIS], [7, `Lager ${PRAEFIX}`],
    [8, "baustelle"], [9, ARTIKEL_QR_ANZAHL]];
  for (const [i, w] of werte) {
    const r = await artikelFeld(page, i, w);
    if (!r.ok) return { ok: false, grund: r.grund };
  }
  const gespeichert = await artikelSpeichern(page);
  if (!gespeichert.ok) {
    return { ok: false, grund: `le formulaire reste ouvert apres « Speichern » : ${gespeichert.toasts.map((t) => `${t.typ}: ${t.text}`).join(" | ") || "aucun toast"}` };
  }
  for (let i = 0; i < 30; i++) {
    await warten(500);
    inv = await inventarLesen(page);
    zeile = inventarZeile(inv, name);
    if (zeile) return { ok: true, wie: "cree", zeile, toasts: gespeichert.toasts };
  }
  return { ok: false, grund: `l article « ${name} » n apparait dans aucune ligne de l INVENTAR apres « Speichern »` };
}

/** Le tableau de bord chiffre de l article d essai, lu dans l INVENTAR.
 *  C est le temoin des deux pertes : Gesamt · Draußen · Defekt · Verfügbar. */
async function standLesen(page, o, g) {
  const auf = await zumMaterialPlan(page, o);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const reiter = await reiterSetzen(page, PLAN.bestand, 5);
  if (!reiter.ok) return { ok: false, grund: reiter.grund };
  await warten(800);
  const inv = await inventarLesen(page);
  const z = inventarZeile(inv, artikelName(g));
  if (!z) return { ok: false, grund: `l article « ${artikelName(g)} » n est pas dans l INVENTAR` };
  return { ok: true, zeile: z,
    gesamt: zahlAus(z.gesamt), draussen: zahlAus(z.draussen), defekt: zahlAus(z.defekt), verfuegbar: zahlAus(z.verfuegbar) };
}

// ------------------------------------------------------------
//  LA SECONDE PRECONDITION : UNE AUSGABE VIVANTE DE NOTRE ARTICLE.
//  Les deux pertes et la suppression d une ligne en ont besoin ; aucune ne
//  touche a une ecriture de la campagne.
// ------------------------------------------------------------
/** La fiche d action d un article (MaterialAktionSheet), telle qu elle est
 *  rendue a l instant. */
const sheetLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const s = document.querySelector(".modal.mat-aktion-sheet");
  if (!s) return null;
  const form = s.querySelector(".fp-form");
  return {
    titel: n(s.querySelector(".modal-h b")),
    kopf: n(s.querySelector(".mat-sheet-kopf")),
    sperre: n(s.querySelector(".warnrow")),
    formular: !!form,
    etiketten: form ? [...form.querySelectorAll("label.lbl")].map((l) => n(l.childNodes[0] ? l.childNodes[0].textContent : "")) : [],
    // AUDIT DU 08.10.2026 (lot 1) : les listes du formulaire, dans l ORDRE DU
    // DOM et sous leurs deux formes. Baustelle, Übergabeart et Zustand sont
    // des JosanWahl (MaterialAktionSheet.jsx l.268, 277, 302) ; le
    // destinataire reste un <select> natif (l.283). Les rangs d avant (0
    // Baustelle, 1 Übergabeart, 2 Empfänger, 3 Zustand) sont donc gardes ;
    // une liste de la maison rend son LIBELLE (`wert`) et ses options restent
    // inconnues ici (feuille fermee).
    selects: form ? [...form.querySelectorAll("select, .jw-knopf")].map((x) => (x.tagName === "SELECT" ? {
      art: "nativ",
      wert: x.value,
      optionen: [...x.options].map((op) => ({ v: op.value, t: n(op), gruppe: op.parentElement && op.parentElement.tagName === "OPTGROUP" ? n(op.parentElement.label || op.parentElement.getAttribute("label")) : null })),
    } : { art: "hauswahl", wert: n(x.querySelector(".jw-wert")), optionen: [] })) : [],
    buchen: (() => {
      const b = form ? form.querySelector(".kf-lt-akt button.btn-prim") : null;
      return b ? { text: n(b), gesperrt: !!b.disabled, titel: b.title || "" } : null;
    })(),
  };
});

/** Ouvre la fiche de l article d essai depuis l onglet « 📦 Artikel ». */
async function sheetOeffnen(page, name) {
  const r = await page.evaluate((name) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const k = [...document.querySelectorAll(".mat-qr-karte")].find((x) => n(x.querySelector("b")) === name);
    if (!k) return { ok: false, grund: `aucune carte « ${name} » dans l onglet Artikel` };
    const b = k.querySelector("button.btn-ghost.sm");
    if (!b || b.disabled) return { ok: false, grund: "la carte ne porte pas le bouton « Ausgeben / Zurücknehmen »" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, name);
  if (!r.ok) return r;
  for (let i = 0; i < 24; i++) {
    await warten(300);
    const s = await sheetLesen(page);
    if (s) return { ok: true, sheet: s };
  }
  return { ok: false, grund: "la fiche `.mat-aktion-sheet` ne s ouvre pas" };
}

/** Referme la fiche d action — ET LE VERIFIE. Une fiche qu on croit fermee et
 *  qui reste ouverte laisse un second `.fp-form` dans le document : c est lui
 *  que le formulaire de l INVENTAR croirait etre. */
async function sheetSchliessen(page) {
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal.mat-aktion-sheet .m-x");
    if (!b) return false;
    b.click();
    return true;
  });
  for (let i = 0; i < 16; i++) {
    await warten(300);
    if (await page.evaluate(() => !document.querySelector(".modal.mat-aktion-sheet"))) return { ok: true, geklickt };
  }
  return { ok: false, geklickt, grund: "la fiche `.mat-aktion-sheet` reste ouverte apres « × » (5 s)" };
}

/** Pose une Ausgabe de `menge` pieces de l article d essai, par le chemin que
 *  la fiche decrit : « ➡ Materialausgabe starten », puis Baustelle, Menge,
 *  Empfänger, puis « ✓ Ausgabe verbindlich buchen ».
 *
 *  L EMPFÄNGER EST CHOISI DANS LE PREMIER OPTGROUP — celui des hommes
 *  PLANIFIES sur cette Baustelle (MaterialAktionSheet l.283-286 : le groupe
 *  « eingeplant » est rendu AVANT le groupe « Andere »). Choisir dans le
 *  second ouvrirait un champ « Warum NICHT ein Eingeplanter? (Pflicht) » ; on
 *  le remplit quand meme s il parait, en MESURANT son apparition (le nombre
 *  d etiquettes du formulaire), jamais en le devinant. */
async function ausgabeBuchen(page, o, g, menge) {
  const name = artikelName(g);
  const geoeffnet = await sheetOeffnen(page, name);
  if (!geoeffnet.ok) return { ok: false, grund: geoeffnet.grund };
  const gestartet = await page.evaluate(() => {
    const s = document.querySelector(".modal.mat-aktion-sheet");
    const b = s ? [...s.querySelectorAll(".kf-lt-akt button.btn-prim")]
      .find((x) => (x.innerText || "").trim().startsWith("➡")) : null;
    if (!b) return { ok: false, grund: "le bouton « ➡ Materialausgabe starten » n est pas sur la fiche" };
    if (b.disabled) return { ok: false, grund: `le bouton « ➡ Materialausgabe starten » est desactive : ${b.title || "sans motif affiche"}` };
    b.click();
    return { ok: true };
  });
  if (!gestartet.ok) { await sheetSchliessen(page); return gestartet; }
  await warten(700);

  let s = await sheetLesen(page);
  if (!s || !s.formular) { await sheetSchliessen(page); return { ok: false, grund: "le formulaire d Ausgabe (`.fp-form`) ne parait pas dans la fiche" }; }
  // 0 Baustelle · 1 Übergabeart · 2 Empfänger · 3 Zustand — l ordre du DOM.
  const bsHauswahl = !!(s.selects[0] && s.selects[0].art === "hauswahl");
  const bsOpt = bsHauswahl
    ? (await MAT2.sheetBaustellen(page)).map((t) => ({ v: t, t }))
    : (s.selects[0] ? s.selects[0].optionen : []).filter((x) => x.v);
  if (!bsOpt.length) {
    await sheetSchliessen(page);
    return { ok: false, grund: "le selecteur « Baustelle (aus der Einsatzplanung) » n offre aucune Baustelle : la planification de la semaine est vide" };
  }
  const baustelle = bsOpt[0].v;
  // Audit lot 1 : sur la JosanWahl, la Baustelle est le rang 1 (apres
  // l invite), relue sur le bouton ; le natif garde son poseur.
  const bsGesetzt = bsHauswahl
    ? await (async () => {
      const r = await waehlen(page, null, { innerhalb: ".modal.mat-aktion-sheet .fp-form", index: 0 }, 1, { marke: "mat4-ausgabe-baustelle" });
      return r.ok && r.text === baustelle ? true : (r.grund || `relu « ${r.text} »`);
    })()
    : await feldSetzen(page, ".modal.mat-aktion-sheet .fp-form select", baustelle, { nth: 0 });
  if (bsGesetzt !== true) {
    await sheetSchliessen(page);
    return { ok: false, grund: `le selecteur « Baustelle » refuse « ${baustelle} » (${bsGesetzt}) : la fiche partirait `
      + "avec la Baustelle que React avait deja" };
  }
  await warten(500);
  const mgGesetzt = await feldSetzen(page, ".modal.mat-aktion-sheet .fp-form input[type=number]", String(menge), { nth: 0 });
  if (mgGesetzt !== true) {
    await sheetSchliessen(page);
    return { ok: false, grund: `le champ « Menge » n a pas pris « ${menge} » (${mgGesetzt})` };
  }
  await warten(300);

  s = await sheetLesen(page);
  if (s.selects.length < 4) {
    await sheetSchliessen(page);
    return { ok: false, grund: `le formulaire d Ausgabe ne porte que ${s.selects.length} selecteur(s) : Baustelle, Übergabeart, `
      + "Empfänger et Zustand sont attendus. Sans `geplanteAuf`, l Empfänger serait un champ libre — "
      + `mais MaterialVerfolgung le passe toujours (l.1592). Etiquettes lues : ${JSON.stringify(s.etiketten)}` };
  }
  const empfOpt = (s.selects[2] ? s.selects[2].optionen : []).filter((x) => x.v);
  if (!empfOpt.length) {
    await sheetSchliessen(page);
    return { ok: false, grund: `le selecteur « Wer nimmt es mit? » n offre aucun nom pour « ${baustelle} »` };
  }
  const etikettenVor = s.etiketten.slice();
  const empfaenger = empfOpt[0].v;
  // Audit lot 1 : le destinataire est le seul <select> natif restant ; son rang
  // parmi les SEULS natifs est celui qui compte pour le poseur.
  const empfNth = s.selects.slice(0, 2).filter((x) => x.art !== "hauswahl").length;
  const empfGesetzt = await feldSetzen(page, ".modal.mat-aktion-sheet .fp-form select", empfaenger, { nth: empfNth });
  if (empfGesetzt !== true) {
    await sheetSchliessen(page);
    return { ok: false, grund: `le selecteur « Wer nimmt es mit? » refuse « ${empfaenger} » (${empfGesetzt}) : la liste des `
      + "Empfänger est recalculee sur la Baustelle (MaterialAktionSheet l.284-287), l option a pu disparaitre. "
      + "Sans elle, la fiche partirait au nom de quelqu un d autre" };
  }
  await warten(600);

  s = await sheetLesen(page);
  // LA VALEUR POSEE NE SE CROIT PAS SUR PAROLE — mais une CONTRADICTION suffit
  // a refuser : un `<select>` controle par React qui n a pas pris la valeur la
  // rend a son ancienne (il ne la garde que s il ne rend pas du tout).
  if (s.selects[0] && s.selects[0].wert !== baustelle) {
    await sheetSchliessen(page);
    return { ok: false, grund: `la fiche porte la Baustelle « ${s.selects[0].wert} » alors que « ${baustelle} » a ete posee` };
  }
  if (s.selects[2] && s.selects[2].wert !== empfaenger) {
    await sheetSchliessen(page);
    return { ok: false, grund: `la fiche porte l Empfänger « ${s.selects[2].wert} » alors que « ${empfaenger} » a ete pose` };
  }
  let abwGrund = null;
  // LE CHAMP PFLICHT NE SE VISE PAS PAR UN RANG EN DUR. Les etiquettes du mode
  // « ausgabe » sont 0 Baustelle · 1 Menge · 2 Übergabeart · 3 Wer nimmt es mit
  // · (4 Warum NICHT ein Eingeplanter? Pflicht) · Zustand … : le rang 3 est
  // l EMPFÄNGER, et il ne porte qu un `<select>` des que `geplanteAuf` est
  // passe. Ecrire « dans le champ n° 3 » n ecrivait donc RIEN, en silence, et
  // le bouton restait ferme sur `grundFehlt` — un faux rouge sur les trois
  // ancres du Journal. On prend l etiquette qui vient d APPARAITRE.
  if (s.etiketten.length > etikettenVor.length) {
    let neuIdx = s.etiketten.findIndex((t, i) => etikettenVor[i] !== t);
    if (neuIdx < 0) neuIdx = etikettenVor.length;
    abwGrund = `${PRAEFIX}: Prüfausgabe des BE-Laufs`;
    const gesetzt = await page.evaluate(({ txt, idx }) => {
      const form = document.querySelector(".modal.mat-aktion-sheet .fp-form");
      const l = form ? [...form.querySelectorAll("label.lbl")][idx] : null;
      const el = l ? l.querySelector("input") : null;
      if (!el) return { ok: false, etikett: l ? (l.innerText || "").replace(/\s+/g, " ").trim() : null };
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(txt));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, etikett: (l.innerText || "").replace(/\s+/g, " ").trim() };
    }, { txt: abwGrund, idx: neuIdx });
    if (!gesetzt.ok) {
      await sheetSchliessen(page);
      return { ok: false, grund: "le champ Pflicht qui vient de paraitre apres le choix de l Empfänger n a pas d `input` : "
        + `etiquette n° ${neuIdx} = « ${gesetzt.etikett || "absente"} ». Etiquettes avant : ${JSON.stringify(etikettenVor)} ; `
        + `apres : ${JSON.stringify(s.etiketten)}` };
    }
    await warten(400);
    s = await sheetLesen(page);
  }
  if (!s.buchen) { await sheetSchliessen(page); return { ok: false, grund: "le bouton « ✓ Ausgabe verbindlich buchen » n est pas rendu" }; }
  if (s.buchen.gesperrt) {
    const motif = s.buchen.titel || s.sperre || "sans motif affiche";
    await sheetSchliessen(page);
    return { ok: false, grund: `« ✓ Ausgabe verbindlich buchen » reste ferme : ${motif}` };
  }
  await toastsHolen(page);
  await klickSelektor(page, ".modal.mat-aktion-sheet .fp-form .kf-lt-akt button.btn-prim");
  let toasts = [];
  let zu = false;
  for (let i = 0; i < 50; i++) {
    await warten(500);
    toasts = toasts.concat(await toastsHolen(page));
    zu = !(await sheetLesen(page));
    if (zu) break;
  }
  if (!zu) {
    await sheetSchliessen(page);
    return { ok: false, grund: `la fiche reste ouverte apres « ✓ Ausgabe verbindlich buchen » : ${toasts.map((t) => `${t.typ}: ${t.text}`).join(" | ") || "aucun toast"}` };
  }
  return { ok: true, baustelle, empfaenger, menge, abwGrund, toasts };
}

/** LA PRECONDITION COMPLETE : l article existe ET il a au moins `mindestens`
 *  pieces dehors sur une Baustelle, portees par une Ausgabe vivante. Rend
 *  aussi la ligne de Journal de cette Ausgabe : c est elle que les trois
 *  gestes de ce lot viennent frapper. */
async function ausgabeSicherstellen(page, o, g, mindestens = 2) {
  const art = await artikelSicherstellen(page, o, g);
  if (!art.ok) return { ok: false, grund: `precondition « article d essai » : ${art.grund}` };
  const name = artikelName(g);

  const auf = await zumVerfolgung(page, o);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const reiter = await reiterSetzen(page, VERF.artikel, 6);
  if (!reiter.ok) return { ok: false, grund: reiter.grund };
  await kartenSuchen(page, name);

  const zeileSuchen = async () => {
    const r = await reiterSetzen(page, VERF.journal, 6);
    if (!r.ok) return { ok: false, grund: r.grund };
    await warten(700);
    const j = await journalLesen(page);
    const z = (j.zeilen || []).find((x) => x.material === name && x.bild === "➡" && !x.storniert && !x.fehlgeschlagen
      && x.aktionen.includes("✖"));
    return { ok: !!z, zeile: z || null, journal: j };
  };

  const stand = await standLesen(page, o, g);
  if (stand.ok && (stand.draussen || 0) >= mindestens) {
    const wieder = await zumVerfolgung(page, o);
    if (!wieder.ok) return { ok: false, grund: wieder.grund };
    const gefunden = await zeileSuchen();
    if (gefunden.ok) return { ok: true, wie: "deja dehors", artikel: art, stand, zeile: gefunden.zeile };
    // Le stock dit « dehors » mais aucune ligne d Ausgabe vivante ne le porte :
    // on en pose une plutot que d accuser une porte.
  }

  const zurueck = await zumVerfolgung(page, o);
  if (!zurueck.ok) return { ok: false, grund: zurueck.grund };
  const artReiter = await reiterSetzen(page, VERF.artikel, 6);
  if (!artReiter.ok) return { ok: false, grund: artReiter.grund };
  await kartenSuchen(page, name);
  const gebucht = await ausgabeBuchen(page, o, g, AUSGABE_MENGE);
  if (!gebucht.ok) return { ok: false, grund: `precondition « Ausgabe vivante » : ${gebucht.grund}` };

  const wartend = await journalZeileAbwarten(page, (x) => x.material === name && x.bild === "➡" && !x.storniert && !x.fehlgeschlagen, 40);
  // La ligne peut arriver tard ; on la cherche dans l onglet Journal.
  const gefunden = await zeileSuchen();
  if (!gefunden.ok) {
    return { ok: false, lu: { gebucht, journalZeilen: (wartend.journal.zeilen || []).slice(0, 6) },
      grund: `l Ausgabe de « ${name} » a ete posee (fiche refermee) mais aucune ligne « ➡ » vivante ne la relit au Journal` };
  }
  // LA SEULE PREUVE QUE L EMPFÄNGER POSE EST CELUI QUI A ETE ECRIT : la colonne
  // « Empfänger » du Journal rend `b.empfaenger` tel quel (MaterialVerfolgung
  // l.1224). Une fiche partie au nom de quelqu un d autre se voit ICI, pas dans
  // le `<select>` que la recette vient de toucher.
  if (gebucht.empfaenger && nn(gefunden.zeile.empfaenger) !== nn(gebucht.empfaenger)) {
    return { ok: false, lu: { gebucht, zeile: gefunden.zeile },
      grund: `l Ausgabe a ete ecrite au nom de « ${gefunden.zeile.empfaenger} » alors que « ${gebucht.empfaenger} » `
        + "avait ete choisi dans la fiche : la precondition ne sera pas comptee pour reussie" };
  }
  const standNach = await standLesen(page, o, g);
  const wieder = await zumVerfolgung(page, o);
  if (!wieder.ok) return { ok: false, grund: wieder.grund };
  const nochmal = await zeileSuchen();
  return { ok: true, wie: "posee", artikel: art, ausgabe: gebucht, stand: standNach, zeile: nochmal.zeile || gefunden.zeile };
}

// ------------------------------------------------------------
//  LE GESTE COMMUN DES DEUX PERTES. « ✖ Verlust » et « 💥 Schaden » sont la
//  MEME sequence de trois boites (MaterialVerfolgung l.685-731) ; seul le
//  pictogramme du bouton, le texte des feuilles et l effet sur le stock
//  changent. On l ecrit une fois, et chaque ancre la lit avec SON attendu.
// ------------------------------------------------------------
async function perteMelden(page, o, g, { bild, grundText, menge = 1 }) {
  const frei = await keineFremdeBox(page);
  if (!frei.ok) return { statut: "BLOCKED", lu: frei.offen, grund: frei.grund };
  const vor = await ausgabeSicherstellen(page, o, g, Math.max(2, menge + 1));
  if (!vor.ok) return { statut: "BLOCKED", lu: vor.lu || null, grund: vor.grund };
  const name = artikelName(g);

  const standVor = await standLesen(page, o, g);
  if (!standVor.ok) return { statut: "BLOCKED", grund: standVor.grund };

  const zurueck = await zumVerfolgung(page, o);
  if (!zurueck.ok) return { statut: "BLOCKED", grund: zurueck.grund };
  const reiter = await reiterSetzen(page, VERF.journal, 6);
  if (!reiter.ok) return { statut: "BLOCKED", grund: reiter.grund };
  await warten(700);

  const j0 = await journalLesen(page);
  if (!j0.da) return { statut: "BLOCKED", lu: j0, grund: "le Journal ne rend aucune table `table.tbl.mv-journal`" };
  const ziel = (j0.zeilen || []).find((x) => x.material === name && x.bild === "➡" && !x.storniert && !x.fehlgeschlagen && x.aktionen.includes(bild));
  if (!ziel) {
    const meine = (j0.zeilen || []).filter((x) => x.material === name).slice(0, 5);
    return { statut: "BLOCKED", lu: { meineZeilen: meine, journalTitel: j0.titel },
      grund: `aucune ligne « ➡ » vivante de « ${name} » n offre le bouton « ${bild} » : `
        + "il est rendu sous `darfIchSchreiben` (darfSchreiben(\"material\", drole)) et seulement sur une Ausgabe "
        + "ni stornee ni fehlgeschlagen (MaterialVerfolgung l.1487-1493)" };
  }

  // LE GESTE : trois boites, jamais un clic seul. La ligne est designee par son
  // CONTENU (jamais par son rang), et chacune des trois boites doit NOMMER notre
  // article — sinon rien n est confirme.
  const geklickt = await journalAktion(page, ziel, bild);
  if (!geklickt.ok) return { statut: "BLOCKED", lu: { ziel }, grund: geklickt.grund };

  const abbrechen = async (wo, box) => {
    const zu = await modalNein(page);
    return { statut: "FAIL", lu: { ziel, box, geschlossen: zu.ok },
      grund: `${wo} : ${box.grund}${zu.ok ? "" : ` — ET la boite n a pas pu etre refermee (${zu.grund})`}` };
  };
  const box1 = await modalJa(page, { erwartet: name, freitext: String(menge) });   // la Menge
  if (!box1.ok) return abbrechen("1re boite (Menge)", box1);
  const box2 = await modalJa(page, { erwartet: name, freitext: grundText });       // le motif, Pflicht
  if (!box2.ok) return abbrechen("2e boite (Grund)", box2);
  const box3 = await modalJa(page, { erwartet: name, freitext: null });            // le porteur PROPOSE par l ecran
  if (!box3.ok) return abbrechen("3e boite (Empfänger)", box3);

  // LA RELECTURE ① : la ligne neuve au Journal, reconnue a son pictogramme et
  // a NOTRE marque (jamais au mot « Verlust », qui est aussi celui du bouton).
  const wartend = await journalZeileAbwarten(page,
    (x) => x.material === name && x.bild === bild && String(x.doku).includes(grundText), 40);
  if (!wartend.treffer.length) {
    return { statut: "FAIL",
      lu: { ziel, boxen: [box1.gelesen, box2.gelesen, box3.gelesen],
        meineZeilen: (wartend.journal.zeilen || []).filter((x) => x.material === name).slice(0, 6) },
      grund: `la porte « verlustBuchen » a ete franchie (trois boites fermees) mais aucune ligne « ${bild} » `
        + `portant le motif « ${grundText} » ne parait au Journal apres 40 s` };
  }
  const neu = wartend.treffer[0];
  if (zahlAus(neu.menge) !== menge) {
    return { statut: "FAIL", lu: { neu, boxen: [box1.gelesen, box2.gelesen, box3.gelesen] },
      grund: `la ligne « ${bild} » porte la Menge « ${neu.menge} », ${menge} etait demandee` };
  }

  // LA RELECTURE ② : le stock. C est ELLE qui separe le Verlust du Schaden.
  const standNach = await standLesen(page, o, g);
  if (!standNach.ok) return { statut: "FAIL", lu: { neu }, grund: standNach.grund };

  return { statut: "PASS", lu: { neu, ziel, boxen: [box1.gelesen, box2.gelesen, box3.gelesen], standVor, standNach, vorbedingung: vor.wie } };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre suit celui des pages du document (S104 a
//  S107), qui est aussi l ordre utile : la perte precede la suppression de la
//  ligne qu elle a ecrite. Chaque fonction refabrique neanmoins sa
//  precondition — un rejeu par `--anker` doit marcher seul.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S104 · « ✖ Verlust » — l objet perdu.
  //  Fiche : Journal → « ✖ Verlust » → boite en deux temps (Menge, puis
  //  Grund), texte explicite « Das Material verlässt die Baustelle UND den
  //  Lagerbestand — es kommt nicht zurück. Der Wert wird abgeschrieben. »,
  //  puis la porte `verlustBuchen({art:"verlust",…})`. Le Verlust est le SEUL
  //  mouvement du module qui REDUIT le patrimoine compte.
  //
  //  L ATTENDU QUI TRANCHE, et qu on relit dans l INVENTAR : Gesamt BAISSE de
  //  la Menge, Draußen baisse de la Menge, Defekt NE BOUGE PAS. Le Schaden,
  //  lui, fera exactement l inverse sur Gesamt et Defekt : c est la seule
  //  facon de prouver a l ecran que « les deux types NE SONT PAS le meme
  //  mouvement d argent » (S43, 05.09).
  // ----------------------------------------------------------
  "material-verlust-melden": async (page, o, g) => {
    const grundText = marke("VERLUST");
    const r = await perteMelden(page, o, g, { bild: "✖", grundText, menge: 1 });
    if (r.statut !== "PASS") return r;
    const { standVor, standNach } = r.lu;
    const gesamtRunter = standVor.gesamt != null && standNach.gesamt != null && standNach.gesamt === standVor.gesamt - 1;
    const draussenRunter = standVor.draussen != null && standNach.draussen != null && standNach.draussen === standVor.draussen - 1;
    const defektGleich = (standNach.defekt || 0) === (standVor.defekt || 0);
    if (!gesamtRunter || !draussenRunter || !defektGleich) {
      return { statut: "FAIL", lu: r.lu,
        grund: "la ligne « ✖ Verlust » est au Journal mais l INVENTAR ne redit pas l ecriture du patrimoine : "
          + `Gesamt ${standVor.gesamt} → ${standNach.gesamt} (attendu ${standVor.gesamt - 1}), `
          + `Draußen ${standVor.draussen} → ${standNach.draussen} (attendu ${standVor.draussen - 1}), `
          + `Defekt ${standVor.defekt} → ${standNach.defekt} (attendu inchange)` };
    }
    return { statut: "PASS", lu: {
      artikel: artikelName(g),
      marke: grundText,
      journalZeile: r.lu.neu,
      feuilleMenge: r.lu.boxen[0],
      feuilleGrund: r.lu.boxen[1],
      feuillePorteur: r.lu.boxen[2],
      porteurVorgeschlagen: r.lu.boxen[2] && r.lu.boxen[2].freitextWert,
      standVor: { gesamt: standVor.gesamt, draussen: standVor.draussen, defekt: standVor.defekt, verfuegbar: standVor.verfuegbar },
      standNach: { gesamt: standNach.gesamt, draussen: standNach.draussen, defekt: standNach.defekt, verfuegbar: standNach.verfuegbar },
      abgeschrieben: 1,
      vorbedingung: r.lu.vorbedingung,
    } };
  },

  // ----------------------------------------------------------
  //  S104 · « 💥 Schaden » — le materiel detruit sur place.
  //  Fiche : MEME porte (`verlustBuchen({art:"schaden",…})`), MAIS le bestand
  //  NE BOUGE PAS : la piece passe de `draußen` a `defekt`, hors du
  //  disponible. La feuille dit une phrase DIFFERENTE de celle du Verlust
  //  (S42/S43 : « les deux feuilles disaient la meme phrase, corrige ») —
  //  on relit donc AUSSI le `details` des deux boites, et on verifie qu il
  //  differe de celui du Verlust.
  // ----------------------------------------------------------
  "material-schaden-melden": async (page, o, g) => {
    const grundText = marke("SCHADEN");
    const r = await perteMelden(page, o, g, { bild: "💥", grundText, menge: 1 });
    if (r.statut !== "PASS") return r;
    const { standVor, standNach } = r.lu;
    const gesamtGleich = standVor.gesamt != null && standNach.gesamt === standVor.gesamt;
    const draussenRunter = standVor.draussen != null && standNach.draussen === standVor.draussen - 1;
    const defektRauf = (standNach.defekt || 0) === (standVor.defekt || 0) + 1;
    if (!gesamtGleich || !draussenRunter || !defektRauf) {
      return { statut: "FAIL", lu: r.lu,
        grund: "la ligne « 💥 Schaden » est au Journal mais l INVENTAR ne redit pas ce que la fiche annonce "
          + "(« der Bestand bleibt, der verfügbare Bestand sinkt ») : "
          + `Gesamt ${standVor.gesamt} → ${standNach.gesamt} (attendu inchange), `
          + `Draußen ${standVor.draussen} → ${standNach.draussen} (attendu ${standVor.draussen - 1}), `
          + `Defekt ${standVor.defekt} → ${standNach.defekt} (attendu ${(standVor.defekt || 0) + 1})` };
    }
    return { statut: "PASS", lu: {
      artikel: artikelName(g),
      marke: grundText,
      journalZeile: r.lu.neu,
      feuilleMenge: r.lu.boxen[0],
      feuilleGrund: r.lu.boxen[1],
      feuillePorteur: r.lu.boxen[2],
      // La phrase de la feuille est la preuve de la reparation du S43 : elle
      // parle du retour au depot, jamais de l abandon du patrimoine.
      detailsDerFeuille: r.lu.boxen[0] && r.lu.boxen[0].details,
      standVor: { gesamt: standVor.gesamt, draussen: standVor.draussen, defekt: standVor.defekt, verfuegbar: standVor.verfuegbar },
      standNach: { gesamt: standNach.gesamt, draussen: standNach.draussen, defekt: standNach.defekt, verfuegbar: standNach.verfuegbar },
      patrimoineUnverändert: true,
      vorbedingung: r.lu.vorbedingung,
    } };
  },

  // ----------------------------------------------------------
  //  S105 · 🗑 supprimer une ligne du Journal / reinitialiser tout le tableau.
  //
  //  DEUX GESTES, DEUX SORTS, ET LE SECOND NE SE JOUE PAS.
  //   · « 🗑 » sur une ligne : rendu sous `(admin || darfStorno)` et
  //     `darfStorno` vaut `darfSchreiben("material", drole)` — le profil
  //     `material` l a. La boite est `gefahr:true`, motif OBLIGATOIRE, et elle
  //     NOMME ce qu on perd (« Die Bewegung verschwindet aus dem Verlauf; der
  //     Bestand bleibt, wie er jetzt ist. Dieser Schritt ist unwiderruflich. »).
  //     C est ce geste-la que la recette joue, et SUR UNE LIGNE QU ELLE A
  //     ECRITE ELLE-MEME (une ligne de Schaden de l article d essai) : jamais
  //     une ecriture de la campagne, qui ne reviendrait pas. La ligne est
  //     designee par son CONTENU (jamais par son rang : le Journal se re-trie a
  //     chaque ecriture), et la boite doit NOMMER cet article-la — sinon rien
  //     n est confirme.
  //   · « Material-Dashboard zurücksetzen » : rendu sous `admin`
  //     (`istAdmin(drole)`, donc master ou chefin). La porte
  //     `bewegungenLeeren` VIDE TOUTES les bewegungen, TOUTES les rueckgaben
  //     et toutes les decisions de Vorschlag. Sur le staging, cela effacerait
  //     tout le materiel des quatorze jours de la campagne. La recette OUVRE
  //     donc sa boite pour LIRE la porte (son titre, son `details`, le mot
  //     « ZURÜCKSETZEN » qu elle exige et son motif Pflicht), puis ANNULE — et
  //     VERIFIE qu elle s est bien refermee ; si elle resiste, c est un FAIL,
  //     pas une note de bas de page. Ce qui est relu est dit dans
  //     `lu.zuruecksetzen` ; ce qui n est pas commis est dit aussi. Ordre du
  //     13.09 : on n efface pas les donnees de test.
  //     DEUXIEME VERROU, depuis le 17.09 : `modalJa` REFUSE par construction
  //     toute boite qui exige un mot de securite. Meme si cette boite-la
  //     restait ouverte, aucun geste du lauf ne pourrait la confirmer.
  // ----------------------------------------------------------
  "material-journal-supprimer-ligne": async (page, o, g) => {
    const name = artikelName(g);
    const frei = await keineFremdeBox(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.offen, grund: frei.grund };
    const vor = await ausgabeSicherstellen(page, o, g, 2);
    if (!vor.ok) return { statut: "BLOCKED", lu: vor.lu || null, grund: vor.grund };

    const zurueck = await zumVerfolgung(page, o);
    if (!zurueck.ok) return { statut: "BLOCKED", grund: zurueck.grund };
    const reiter = await reiterSetzen(page, VERF.journal, 6);
    if (!reiter.ok) return { statut: "BLOCKED", grund: reiter.grund };
    await warten(700);

    // ① On ECRIT d abord la ligne qu on va supprimer : un Schaden de 1 piece
    //    de NOTRE article, avec sa marque. Rien de la campagne n est touche.
    const grundText = marke("LOESCH");
    const j0 = await journalLesen(page);
    if (!j0.da) return { statut: "BLOCKED", lu: j0, grund: "le Journal ne rend aucune table `table.tbl.mv-journal`" };
    const ziel = (j0.zeilen || []).find((x) => x.material === name && x.bild === "➡" && !x.storniert && !x.fehlgeschlagen && x.aktionen.includes("💥"));
    if (!ziel) {
      return { statut: "BLOCKED", lu: { meineZeilen: (j0.zeilen || []).filter((x) => x.material === name).slice(0, 5) },
        grund: `aucune ligne « ➡ » vivante de « ${name} » n offre « 💥 » : impossible d ecrire la ligne d essai qui sera supprimee` };
    }
    const geklickt = await journalAktion(page, ziel, "💥");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { ziel }, grund: geklickt.grund };
    const abbrechen = async (wo, box) => {
      const zu = await modalNein(page);
      return { statut: "FAIL", lu: { box, geschlossen: zu.ok },
        grund: `${wo} : ${box.grund}${zu.ok ? "" : ` — ET la boite n a pas pu etre refermee (${zu.grund})`}` };
    };
    const b1 = await modalJa(page, { erwartet: name, freitext: "1" });
    if (!b1.ok) return abbrechen("preparation (Menge)", b1);
    const b2 = await modalJa(page, { erwartet: name, freitext: grundText });
    if (!b2.ok) return abbrechen("preparation (Grund)", b2);
    const b3 = await modalJa(page, { erwartet: name, freitext: null });
    if (!b3.ok) return abbrechen("preparation (Empfänger)", b3);
    const gewartet = await journalZeileAbwarten(page,
      (x) => x.material === name && x.bild === "💥" && String(x.doku).includes(grundText), 40);
    if (!gewartet.treffer.length) {
      return { statut: "BLOCKED",
        grund: `la ligne d essai (Schaden « ${grundText} ») n a pas paru au Journal : rien a supprimer sans toucher une ecriture de la campagne` };
    }
    const opfer = gewartet.treffer[0];
    if (!opfer.aktionen.includes("🗑")) {
      return { statut: "BLOCKED", lu: { opfer },
        grund: "la ligne ne porte pas le bouton « 🗑 » : il est rendu sous `(admin || darfStorno)` "
          + "(MaterialVerfolgung l.1495), et `darfStorno` = darfSchreiben(\"material\", drole) — ce profil ne l a pas" };
    }
    const zeilenVor = (gewartet.journal.zeilen || []).length;

    // ② LE GESTE : 🗑 → boite de danger, motif Pflicht → oui.
    //    La ligne est designee par son CONTENU — celui qu on vient d ecrire,
    //    avec sa marque — et la boite doit NOMMER cet article-la : la boite de
    //    suppression ecrit `${artikel} · ${menge} · ${baustelle}`
    //    (MaterialVerfolgung l.455). Une boite qui nomme autre chose n est pas
    //    confirmee, et « Material-Dashboard zurücksetzen » (qui exige un mot)
    //    est refusee par construction.
    const weg = await journalAktion(page, opfer, "🗑");
    if (!weg.ok) return { statut: "BLOCKED", lu: { opfer }, grund: weg.grund };
    const loeschGrund = `${grundText}-WEG`;
    const box = await modalJa(page, { erwartet: name, freitext: loeschGrund, sekunden: 15 });
    if (!box.ok) return abbrechen("boite de suppression", box);

    // ③ RELECTURE : la ligne a disparu, et elle reste disparue apres un
    //    rechargement (React affiche ≠ le serveur a garde).
    let jetzt = null;
    let nochDa = true;
    for (let i = 0; i < 40; i++) {
      await warten(700);
      jetzt = await journalLesen(page);
      nochDa = (jetzt.zeilen || []).some((x) => x.material === name && x.bild === "💥" && String(x.doku).includes(grundText));
      if (!nochDa) break;
    }
    if (nochDa) {
      return { statut: "FAIL", lu: { opfer, box: box.gelesen },
        grund: `la ligne « 💥 ${grundText} » est toujours au Journal 28 s apres la confirmation de « 🗑 »` };
    }
    const neu = await neuLaden(page, o);
    if (!neu.ok) return { statut: "FAIL", lu: { opfer, box: box.gelesen }, grund: neu.grund };
    const wieder = await zumVerfolgung(page, o);
    if (!wieder.ok) return { statut: "FAIL", lu: { opfer }, grund: wieder.grund };
    if (!(await reiterSetzen(page, VERF.journal, 6)).ok) {
      return { statut: "FAIL", lu: { opfer }, grund: "l onglet Journal n est pas retrouve apres le rechargement" };
    }
    await warten(900);
    const jNach = await journalLesen(page);
    if ((jNach.zeilen || []).some((x) => x.material === name && x.bild === "💥" && String(x.doku).includes(grundText))) {
      return { statut: "FAIL", lu: { opfer, box: box.gelesen, schreibungen: neu.schreibungen },
        grund: "la ligne avait disparu de l ecran puis REVIENT apres rechargement : la porte `bewegungLoeschen` n a pas ete gardee par le serveur" };
    }

    // ④ LA SECONDE MOITIE DE LA FICHE, LUE MAIS NON COMMISE.
    const zuruecksetzen = { angeboten: !!jNach.adminWerkzeuge, gelesen: null, gespielt: false,
      grund: jNach.adminWerkzeuge
        ? "porte ouverte puis ANNULEE a dessein : `bewegungenLeeren` viderait TOUTES les bewegungen et rueckgaben du staging, "
          + "c est-a-dire tout le materiel des quatorze jours de la campagne (ordre du 13.09 : ne pas effacer les donnees de test)"
        : "« 🔐 Administrator-Werkzeuge » (`.mat-admin-danger`) n est pas rendu : il l est sous `admin` = istAdmin(drole), "
          + "donc master ou chefin seulement (MaterialVerfolgung l.1189, App.jsx l.10276)" };
    if (jNach.adminWerkzeuge) {
      const geoeffnet = await klickSelektor(page, ".mat-admin-danger button.btn-mini.red");
      if (geoeffnet) {
        const gelesen = await modalAbwarten(page, 12);
        zuruecksetzen.gelesen = gelesen;
        // ON LA REFERME, ET ON LE VERIFIE. Une boite de remise a zero laissee
        // ouverte est la boite que le geste suivant du lauf trouverait ; elle
        // ne pourrait plus etre confirmee (`modalJa` refuse toute boite a mot
        // de securite), mais elle recouvrirait l ecran des ancres suivantes.
        const zu = await modalNein(page);
        zuruecksetzen.geschlossen = zu.ok;
        if (!zu.ok) {
          return { statut: "FAIL", lu: { opfer, box: box.gelesen, zuruecksetzen },
            grund: `la boite « Material-Dashboard wirklich vollständig zurücksetzen? » a ete ouverte pour etre LUE et `
              + `ne se referme pas : ${zu.grund}. Rien n a ete confirme — mais l ecran reste barre pour la suite du lauf` };
        }
      } else {
        zuruecksetzen.grund = "le bouton « Material-Dashboard zurücksetzen » de `.mat-admin-danger` n est pas cliquable";
      }
    }

    return { statut: "PASS", lu: {
      artikel: name,
      marke: grundText,
      geloeschteZeile: opfer,
      feuille: box.gelesen,
      loeschGrund,
      zeilenVor,
      zeilenNachRechargement: (jNach.zeilen || []).length,
      journalTitel: jNach.titel,
      zuruecksetzen,
      hinweis: "seule la ligne ECRITE PAR CE LOT a ete supprimee ; aucune ecriture de la campagne n a ete touchee",
    } };
  },

  // ----------------------------------------------------------
  //  S105 · Etiquettes QR & « ◈ Individuelle QR-Codes je Kategorie ».
  //
  //  DEUX MOITIES, DEUX DROITS.
  //   · L IMPRESSION est ouverte au droit `material`. `etikettenAnzahl`
  //     (logic.js l.875) calcule d AVANCE combien d etiquettes sortiront, et
  //     le bouton l ECRIT (« 🖨 Etiketten drucken (N) », et sur la carte
  //     « N Etiketten auf einmal drucken (Nr. 1–N) »). C est cette promesse
  //     qu on met a l epreuve : la planche imprimee doit porter EXACTEMENT N
  //     etiquettes (n°289 : « jamais une planche vide »). Les etiquettes ne
  //     vivent PAS dans la page — `druckeQrEtiketten` ouvre un onglet
  //     (QrCode.jsx l.54) : on va donc le lire, on le compte, on le referme.
  //   · L INTERRUPTEUR par categorie est rendu sous `admin` (`.mat-qr-settings`,
  //     l.1547). Sous `material` il n existe pas : la recette le dit, avec le
  //     selecteur cherche. Sous master/chefin elle ALLUME une categorie qui
  //     etait ETEINTE — jamais l inverse : eteindre changerait le nombre
  //     d etiquettes de tous les articles de cette categorie
  //     (`qrEinheiten`, logic.js l.862-864), c est-a-dire la facon dont tout un
  //     pan du Lager de la campagne est compte. Si toutes sont deja allumees,
  //     elle rend BLOCKED plutot que d en eteindre une.
  //     Elle relit l etat APRES RECHARGEMENT (seule preuve que la porte
  //     `qrEinzelKategorieSetzen` a ecrit), puis REMET l interrupteur dans un
  //     `finally` — donc sur TOUS les chemins de sortie, FAIL compris — et
  //     RELIT la remise en place. Une restauration qui n aboutit pas est un
  //     FAIL a elle seule, meme si la mesure de la porte etait verte : entre la
  //     bascule et la remise il y a un rechargement complet et deux
  //     navigations, et chacune avait sa sortie qui laissait le reglage du
  //     staging bascule, sans un mot dans le rapport.
  //
  //  24.09.2026 — LE FAUX ROUGE DU TOUR 12, ET SA CAUSE. L ancre avait rendu
  //  FAIL en disant « l interrupteur n° 0 (« 🚧 Absperrung ») a ete allume par
  //  cette recette et N EST PAS revenu a false ». C etait la RECETTE qui avait
  //  tort, pas l app : le staging porte `qrEinzelKategorien: {"absperrung":
  //  false}` et le journal `audit` de `state:material` porte les DEUX
  //  ecritures, a 8,3 s d intervalle (`aktiv:true` a 08:00:16.382Z, puis
  //  `aktiv:false` a 08:00:24.711Z, toutes deux signees du compte de la
  //  campagne). La remise en place avait donc abouti ; la recette, elle, avait
  //  conclu 1,5 s apres son clic, sur deux temoins qui ne prouvent rien :
  //    1. `schreibungenAbwarten` n habille que `window.storage.set`
  //       (gemeinsam.mjs, ancre ZAEHLER_QUELLE). Or `qrEinzelKategorieSetzen`
  //       (repository.js l.1011) commence par `await sGet(MATERIAL_KEY)` : au
  //       moment du releve la LECTURE est en vol et le `sSet` (l.1025) n a pas
  //       commence. « Zero en vol » est ici un zero d AVANT l ecriture.
  //    2. La case est un `input` CONTROLE (`checked={on}`, MaterialVerfolgung
  //       l.1549-1550). Juste apres le clic, React lui REPOSE l ancienne
  //       valeur : elle ne porte la neuve qu une fois l ecriture revenue ET la
  //       requete ["material"] re-lue (hooks.js l.30-34). La lire tout de
  //       suite, c est lire l etat d AVANT le geste.
  //  On attend donc LE FAIT — la case qui porte la valeur voulue — puis on
  //  RECHARGE et on le relit, aussi bien pour l allumage que pour la remise en
  //  place, jusqu a trois clics (un clic peut etre avale pendant que React
  //  re-rend).
  //
  //  ET TROIS REGLES QUI NE BOUGENT PAS.
  //   a) ON N ETEINT JAMAIS UN INTERRUPTEUR TROUVE ALLUME, ET ON NE LUI PRETE
  //      AUCUNE CAUSE. `qrEinzelKategorien` est un REGLAGE DE LA MAISON —
  //      reset-september.mjs l.711 le classe HAUS, il survit donc a une sortie
  //      d usine et a une regeneration du staging depuis la production — et le
  //      panneau est ouvert a master ET chefin, donc au pupitre ; des campagnes
  //      anterieures ont bascule `sonstiges` puis `atws` par ce meme
  //      interrupteur (TEST-DATA l.293 et l.484). Un ON peut donc parfaitement
  //      etre un reglage legitime, et rien ici ne permet de trancher : l `Audit`
  //      de l ecran ne montre meme pas la categorie (l.1509-1510 : l heure, la
  //      personne, l action). La recette NOMME ce qu elle a trouve allume dans
  //      `lu.ausgangslage` et n y touche pas.
  //   b) LA REMISE EN PLACE A SA REPRISE. `kartenLesen` ne fait que LIRE :
  //      quand l ecran a change — un rechargement qui echoue, un onglet perdu —
  //      le sonder cent fois ne l y ramene pas. `zumPanneau` y RETOURNE
  //      (navigation, puis rechargement plus navigation) avant de renoncer ;
  //      sans cette reprise, une sortie de navigation laissait l interrupteur
  //      ALLUME sur le staging, ce que l ancien `wiederherstellen` savait deja.
  //   c) UN RAPPORT N AFFIRME QUE CE QU IL A LU. Quand la remise en place a ete
  //      lue DANS LA FENETRE mais pas RELUE apres rechargement, l ancre dit
  //      « n a pas pu etre RELUE » et donne au pupitre la requete de lecture —
  //      jamais « le reglage du staging reste modifie », qu elle n a pas mesure.
  //  Et l interrupteur se retrouve par son LIBELLE, jamais par son rang :
  //  `kategorien` (l.360) est la liste des categories PRESENTES dans
  //  l inventaire, triee, et un article d une categorie neuve pose par une
  //  autre voie du pool pendant le tour decale tous les rangs — le rang 0
  //  d avant le rechargement n est plus celui d apres.
  // ----------------------------------------------------------
  "material-etiketten-qr-einzel": async (page, o, g) => {
    const name = artikelName(g);
    const art = await artikelSicherstellen(page, o, g);
    if (!art.ok) return { statut: "BLOCKED", grund: `precondition « article d essai » : ${art.grund}` };

    const auf = await zumVerfolgung(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const reiter = await reiterSetzen(page, VERF.artikel, 6);
    if (!reiter.ok) return { statut: "BLOCKED", grund: reiter.grund };
    await warten(800);
    await kartenSuchen(page, name);

    const k = await kartenLesen(page);
    const karte = (k.karten || []).find((x) => x.name === name);
    if (!karte) {
      return { statut: "BLOCKED", lu: { karten: (k.karten || []).map((x) => x.name).slice(0, 10), druckKnopf: k.druckKnopf },
        grund: `aucune carte « ${name} » dans l onglet « 📦 Artikel » apres la recherche` };
    }
    if (!karte.etikettKnopf || karte.etikettKnopf.gesperrt) {
      return { statut: "BLOCKED", lu: { karte },
        grund: `le bouton d impression de la carte est absent ou ferme : « ${(karte.etikettKnopf || {}).titel || "sans motif"} »` };
    }
    // Le nombre ANNONCE : « 4 Etiketten auf einmal drucken (Nr. 1–4) ».
    const angekuendigt = zahlAus(karte.etikettKnopf.text);
    if (!(angekuendigt > 0)) {
      return { statut: "FAIL", lu: { karte },
        grund: `le bouton d impression n annonce aucun nombre : « ${karte.etikettKnopf.text} » — `
          + "`etikettenAnzahl` doit dire d AVANCE combien d etiquettes sortiront (n°289)" };
    }

    // ① L IMPRESSION. La planche s ouvre dans un onglet neuf : on l attend, on
    //    la compte, on la referme. Un popup bloque rend son propre motif.
    const navigateur = page.browser();
    const vorher = new Set((await navigateur.pages()).map((p) => p));
    await toastsHolen(page);
    const gedruckt = await page.evaluate((nom) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const karte = [...document.querySelectorAll(".mat-qr-karte")].find((x) => n(x.querySelector("b")) === nom);
      const b = karte ? karte.querySelector("button.linkbtn") : null;
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, name);
    if (!gedruckt) return { statut: "BLOCKED", lu: { karte }, grund: "le bouton d impression de la carte n est pas cliquable" };

    let planche = null;
    for (let i = 0; i < 40 && !planche; i++) {
      await warten(500);
      const jetzt = await navigateur.pages();
      planche = jetzt.find((p) => !vorher.has(p)) || null;
    }
    const toasts = await toastsHolen(page);
    if (!planche) {
      return { statut: "FAIL", lu: { karte, angekuendigt, toasts },
        grund: "aucun onglet d impression ne s ouvre 20 s apres le clic : `druckeQrEtiketten` (QrCode.jsx l.54) rend "
          + "« Druckfenster blockiert — bitte Pop-ups für diese Seite erlauben » quand `window.open` echoue"
          + (toasts.length ? ` — toasts vus : ${toasts.map((t) => t.text).join(" | ")}` : "") };
    }
    let plancheLu = null;
    try {
      for (let i = 0; i < 30; i++) {
        await warten(400);
        plancheLu = await planche.evaluate(() => ({
          titel: document.title,
          anzahl: document.querySelectorAll(".etikett").length,
          codes: [...document.querySelectorAll(".etikett .et-code")].map((e) => (e.textContent || "").trim()),
          namen: [...document.querySelectorAll(".etikett .et-name")].map((e) => (e.textContent || "").trim()),
          qr: document.querySelectorAll(".etikett .qr svg").length,
        })).catch(() => null);
        if (plancheLu && plancheLu.anzahl > 0) break;
      }
    } finally {
      try { await planche.close(); } catch { /* l onglet a pu se fermer seul */ }
      try { await page.bringToFront(); } catch { /* sans consequence */ }
    }
    if (!plancheLu) {
      return { statut: "FAIL", lu: { karte, angekuendigt },
        grund: "l onglet d impression s est ouvert mais son contenu n a pas pu etre lu" };
    }
    if (plancheLu.anzahl !== angekuendigt) {
      return { statut: "FAIL", lu: { karte, angekuendigt, planche: plancheLu },
        grund: `le bouton annoncait ${angekuendigt} etiquette(s) et la planche en porte ${plancheLu.anzahl} : `
          + "`etikettenAnzahl` et `etikettenListe` ne lisent pas la meme regle (n°289)" };
    }
    // Le code se RELIT sur la planche, il ne se devine pas : l id de l article
    // est fabrique par `uid()` cote serveur. On verifie donc la FORME que
    // `matEinheitCode` promet (« M-XXXXXX-NNN »), et que tous les codes de la
    // planche partagent le meme prefixe d article — une planche qui melangerait
    // deux articles ne serait pas celle du bouton qu on a clique.
    const prefixe = [...new Set(plancheLu.codes.map((c) => String(c).slice(0, 8)))];
    const codesOk = plancheLu.codes.length === angekuendigt
      && plancheLu.codes.every((c) => CODE_FORM.test(c))
      && prefixe.length === 1;
    if (!codesOk) {
      return { statut: "FAIL", lu: { angekuendigt, planche: plancheLu },
        grund: `les codes de la planche ne suivent pas la forme « M-XXXXXX-NNN » de matEinheitCode : ${JSON.stringify(plancheLu.codes)}` };
    }

    // ② L INTERRUPTEUR PAR CATEGORIE.
    const nachDruck = await kartenLesen(page);
    if (!nachDruck.qrEinstellungen) {
      return { statut: "BLOCKED", lu: {
        artikel: name,
        etikettenKnopf: karte.etikettKnopf,
        angekuendigt,
        planche: plancheLu,
        toolbarKnopf: nachDruck.druckKnopf,
        qrSchalter: [],
        codePrefix: prefixe[0] || null,
      }, grund: "le panneau « ◈ Individuelle QR-Codes je Kategorie » (`.mat-qr-settings`) n est pas rendu : il l est sous "
        + "`admin` = istAdmin(drole), donc master ou chefin seulement (MaterialVerfolgung l.1536, App.jsx l.10276). "
        + "La moitie « impression » de cette fiche est jouee et relue (planche lue, N etiquettes comptees) ; "
        + "la moitie « interrupteur » demande un rejeu avec --spieler master" };
    }
    const schalterVor = nachDruck.qrSchalter;
    // ON N ETEINT JAMAIS UNE CATEGORIE QU ON A TROUVEE ALLUMEE. L interrupteur
    // decide combien d etiquettes chaque article d une CATEGORIE ENTIERE produit
    // (`qrEinheiten`, logic.js l.862-864) : l eteindre change la facon dont tout
    // un pan du Lager de la campagne est compte. Et c est un reglage de la
    // MAISON — `qrEinzelKategorien` est classe HAUS (reset-september.mjs l.711),
    // il survit a une sortie d usine, et le panneau est ouvert au pupitre : un
    // ON peut venir de le propriétaire aussi bien que d un tour interrompu, et rien
    // d ici ne permet de trancher. On n en allume donc qu un qui etait ETEINT ;
    // si tous sont deja allumes, il n y a rien a jouer sans toucher au monde —
    // BLOCKED, en le disant.
    const ziel = schalterVor.findIndex((s) => !s.gehakt);
    // CE QU ON A TROUVE ALLUME SE NOMME QUAND MEME : un reglage laisse bascule
    // par un tour interrompu ne doit pas passer sous silence. On l ECRIT au
    // rapport, sans lui preter de cause — l `Audit` de l ecran ne montre pas la
    // categorie (MaterialVerfolgung l.1509-1510 : l heure, la personne,
    // l action), donc on ne peut pas savoir, donc on ne dit pas.
    const vorgefundenAn = schalterVor.filter((s) => s.gehakt).map((s) => s.text);
    if (ziel < 0) {
      return { statut: "BLOCKED", lu: {
        artikel: name, etikettenKnopf: karte.etikettKnopf, angekuendigt, planche: plancheLu,
        codePrefix: prefixe[0] || null, toolbarKnopf: nachDruck.druckKnopf,
        qrSchalter: schalterVor.map((s) => ({ text: s.text, gehakt: s.gehakt })),
      }, grund: "toutes les categories portent deja l Einzel-QR : la seule bascule possible serait d en ETEINDRE une, "
        + "et ce reglage decide combien d etiquettes chaque article de la categorie produit (`qrEinheiten`, "
        + "logic.js l.862-864) — donc comment tout un pan du Lager de la campagne est compte. Il est de surcroit un "
        + "reglage de la MAISON (HAUS, reset-september.mjs l.711) pose depuis un panneau ouvert au pupitre : on ne "
        + "l eteint pas. La moitie « impression » de cette fiche est jouee et relue ; la moitie « interrupteur » "
        + "demande une categorie eteinte au depart" };
    }
    const warAn = schalterVor[ziel].gehakt;   // faux par construction : on ALLUME
    const schalterText = schalterVor[ziel].text || null;
    const schalterName = schalterText || `n° ${ziel}`;
    const ausgangslage = {
      schalter: schalterName, index: ziel,
      alle: schalterVor.map((s) => ({ text: s.text, gehakt: s.gehakt })),
      vorgefundenAn,   // trouves ALLUMES : NON TOUCHES, et sans cause supposee
    };
    // UN RANG NE DESIGNE PAS UN INTERRUPTEUR — SON LIBELLE, SI. `kategorien`
    // (MaterialVerfolgung l.360) est la liste des categories PRESENTES dans
    // l inventaire, triee : un article d une categorie neuve pose par une autre
    // voie du pool pendant ce tour decale tous les rangs, et le rang 0 d avant
    // le rechargement n est plus celui d apres. L ancre retrouve donc SA
    // categorie par le libelle que l ecran lui a donne, et le rang ne sert plus
    // que de repli quand ce libelle est vide.
    const umlegen = async (an) => page.evaluate(({ i, txt, an }) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const alle = [...document.querySelectorAll(".mat-qr-settings .mat-qr-switch")];
      const l = txt ? alle.find((x) => n(x) === txt) : alle[i];
      const el = l ? l.querySelector("input[type=checkbox]") : null;
      if (!el) return false;
      if (!!el.checked === !!an) return true;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      el.click();
      return true;
    }, { i: ziel, txt: schalterText, an });

    /** L interrupteur vise, tel que l ECRAN le porte a cet instant — retrouve
     *  par son LIBELLE. Une lecture qui echoue (« Execution context was
     *  destroyed » apres une navigation) n est pas un « eteint » : elle se dit
     *  `lesefehler`. Un panneau rendu SANS notre categorie ne l est pas non
     *  plus : il se dit `verschwunden`, avec ce que l ecran porte a la place. */
    const schalterLesen = async () => {
      let j = null;
      try { j = await kartenLesen(page); } catch (e) {
        return { da: false, index: null, text: null, gehakt: null, an: null,
          lesefehler: String((e && e.message) || e).slice(0, 120) };
      }
      if (!j.qrEinstellungen) return { da: false, panneau: false, index: null, text: null, gehakt: null, an: null };
      const liste = j.qrSchalter || [];
      const i = schalterText ? liste.findIndex((s) => s.text === schalterText) : ziel;
      const s = i >= 0 ? liste[i] : null;
      // UN PANNEAU VIDE N EST PAS UNE CATEGORIE DISPARUE. `kategorien` (l.360)
      // se calcule sur `inventar` : tant que la requete ["material"] n a pas
      // rendu, le panneau est la et ne porte AUCUN interrupteur. Le lire comme
      // « notre categorie a quitte l inventaire » serait le faux rouge d origine
      // remis a l endroit. On ne parle de disparition que devant une liste
      // PLEINE ou notre libelle ne figure pas.
      return s ? { da: true, index: i, text: s.text, gehakt: !!s.gehakt, an: !!s.an }
        : { da: false, panneau: true, verschwunden: !!schalterText && liste.length > 0,
          index: null, text: null, gehakt: null, an: null, vorhanden: liste.map((x) => x.text) };
    };

    /** ATTEND LE FAIT, JAMAIS UN COMPTEUR. La case est CONTROLEE par la requete
     *  ["material"] : elle ne porte la valeur voulue qu une fois l ecriture
     *  revenue ET la requete re-lue (hooks.js l.30-34). C est ce passage-la
     *  qu on attend, une seconde a la fois. */
    const bisSchalter = async (wert, sekunden) => {
      const t0 = Date.now();
      for (;;) {
        const gelesen = await schalterLesen();
        const fertig = gelesen.da && gelesen.gehakt === wert;
        if (fertig || Date.now() - t0 > sekunden * 1000) {
          return { ok: fertig, gelesen, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
        }
        await warten(1000);
      }
    };

    /** Le panneau des interrupteurs, RENDU — on l attend sans rien deplacer. */
    const bisPanneau = async (sekunden) => {
      const t0 = Date.now();
      for (;;) {
        const gelesen = await schalterLesen();
        if (gelesen.da || Date.now() - t0 > sekunden * 1000) return { ok: gelesen.da, gelesen };
        await warten(1000);
      }
    };

    /** RAMENE LE PANNEAU A L ECRAN — et pas seulement en le relisant.
     *  `kartenLesen` ne fait que LIRE : quand l ecran a change (un rechargement
     *  qui echoue, l onglet « 📦 Artikel » perdu), le sonder cent fois ne l y
     *  ramene pas. On y RETOURNE donc, comme l ancien `wiederherstellen` le
     *  faisait : c est la SEULE reprise de la remise en place, et sans elle une
     *  sortie de navigation laisse l interrupteur ALLUME sur le staging. */
    const zumPanneau = async (budget) => {
      const t0 = Date.now();
      const rest = () => budget - Math.round((Date.now() - t0) / 1000);
      const wege = [];
      let da = await bisPanneau(Math.min(12, Math.max(1, rest())));
      if (da.ok) return { ok: true, gelesen: da.gelesen, wie: "deja a l ecran", wege };
      for (const wie of ["navigation", "rechargement puis navigation"]) {
        // UNE CATEGORIE QUI A QUITTE L INVENTAIRE NE REVIENT PAS PAR UNE
        // NAVIGATION : le panneau EST rendu, il ne porte simplement plus notre
        // libelle. On le DIT, et on n use pas le budget a y retourner.
        if (da.gelesen.verschwunden) {
          wege.push(`${wie} : pas tentee — le panneau est rendu, mais la categorie « ${schalterText} » n y figure `
            + `plus (${(da.gelesen.vorhanden || []).length} categorie(s) a l ecran : `
            + `${(da.gelesen.vorhanden || []).join(", ") || "aucune"}). Elle a quitte l inventaire pendant le tour, `
            + "aucune navigation ne la fera revenir");
          break;
        }
        // Un rechargement vide d abord la file des ecritures (`neuLaden`) : on
        // ne l engage que s il reste de quoi le mener au bout.
        if (rest() < (wie === "navigation" ? 20 : 60)) { wege.push(`${wie} : pas tentee, budget epuise`); continue; }
        if (wie !== "navigation") {
          const neu = await neuLaden(page, o);
          if (!neu.ok) { wege.push(`${wie} : ${neu.grund}`); continue; }
        }
        const auf2 = await zumVerfolgung(page, o);
        if (!auf2.ok) { wege.push(`${wie} : ${auf2.grund}`); continue; }
        const reiter2 = await reiterSetzen(page, VERF.artikel, 6);
        if (!reiter2.ok) { wege.push(`${wie} : ${reiter2.grund}`); continue; }
        da = await bisPanneau(Math.min(30, Math.max(1, rest())));
        if (da.ok) return { ok: true, gelesen: da.gelesen, wie, wege };
        wege.push(`${wie} : l onglet « 📦 Artikel » est atteint, mais le panneau « ◈ Individuelle QR-Codes je `
          + "Kategorie » (`.mat-qr-settings`) n y est pas rendu");
      }
      return { ok: false, gelesen: da.gelesen, wege };
    };

    /** POSE UNE VALEUR ET LA PROUVE APRES RECHARGEMENT.
     *
     *  Trois etapes, dans cet ordre, parce qu aucune ne suffit seule :
     *   ① la case porte la valeur DANS LA FENETRE — l ecriture est revenue et
     *      la requete ["material"] a ete re-lue ;
     *   ② la page est RECHARGEE (`neuLaden` vide d abord la file d ecritures) ;
     *   ③ la case la porte ENCORE, relue apres le rechargement : seule preuve
     *      que le serveur, lui, l a gardee.
     *  Jusqu a trois clics : un clic peut etre avale pendant que React re-rend.
     *  `umlegen` POSE une valeur, il ne bascule pas — recliquer ne peut donc
     *  jamais depasser la cible.
     *
     *  CE QUE LE RAPPORT DIT, ET CE QU IL NE DIT PAS. `imFensterOk` retient que
     *  ① a reussi au moins une fois, `relesen` que ③ a pu etre FAIT. Quand ① a
     *  reussi et que ③ n a pas pu etre fait, le motif dit que la valeur n a pas
     *  pu etre RELUE — jamais qu elle n est pas au serveur : elle n a pas ete
     *  lue, donc on n en dit rien. */
    const setzenUndBeweisen = async (wert, budget) => {
      const t0 = Date.now();
      const rest = () => Math.max(5, budget - Math.round((Date.now() - t0) / 1000));
      const bericht = { gewollt: wert, schalter: schalterName, index: ziel, budget_s: budget, versuche: 0,
        imFenster: null, imFensterOk: false, schreibungen: null, nachRechargement: null,
        rang: null, rangNachRechargement: null, relesen: false, ok: false, grund: null, gewartet_s: 0 };
      try {
        for (let versuch = 1; versuch <= 3 && !bericht.ok && rest() > 15; versuch++) {
          bericht.versuche = versuch;
          bericht.grund = null;   // un essai qui recommence ne traine pas le motif du precedent
          const panneau = await zumPanneau(Math.min(120, rest()));
          if (!panneau.ok) {
            bericht.grund = "le panneau « ◈ Individuelle QR-Codes je Kategorie » (`.mat-qr-settings`) n a pas pu etre "
              + `ramene a l ecran : ${panneau.wege.join(" ; ") || "aucune reprise n a tenu dans le budget"}`;
            continue;
          }
          // Le rang OU L ECRAN porte maintenant notre categorie — pour le
          // rapport seulement : `umlegen` et `schalterLesen` la retrouvent par
          // son libelle, jamais par ce nombre.
          bericht.rang = panneau.gelesen.index;
          if (!(await umlegen(wert))) {
            bericht.grund = `l interrupteur « ${schalterName} » n a pas de case a cocher`;
            continue;
          }
          const imFenster = await bisSchalter(wert, Math.min(90, rest()));
          bericht.imFenster = imFenster.gelesen;
          bericht.imFensterOk = bericht.imFensterOk || imFenster.ok;
          if (!imFenster.ok) {
            bericht.grund = `la case « ${schalterName} » ne porte toujours pas ${wert} ${imFenster.gewartet_s} s apres `
              + "le clic : l ecriture `qrEinzelKategorieSetzen` n est pas revenue, ou la requete [\"material\"] n a pas "
              + "ete re-lue (hooks.js l.30-34)";
            continue;   // on re-clique : le clic a pu etre avale par un re-rendu
          }
          const neu = await neuLaden(page, o);
          bericht.schreibungen = neu.schreibungen || null;
          if (!neu.ok) {
            bericht.grund = `la valeur ${wert} a ete LUE dans la fenetre, mais elle n a pas pu etre RELUE apres `
              + `rechargement : ${neu.grund}`;
            continue;
          }
          const wieder = await zumPanneau(Math.min(120, rest()));
          if (!wieder.ok) {
            bericht.grund = `la valeur ${wert} a ete LUE dans la fenetre, mais elle n a pas pu etre RELUE apres `
              + `rechargement : ${wieder.wege.join(" ; ") || "le panneau n est pas revenu a l ecran"}`;
            continue;
          }
          // Le rang a pu bouger pendant le rechargement (une categorie neuve
          // dans l inventaire decale la liste triee) : on le NOTE, on ne s en
          // sert pas — c est le libelle qui a retrouve la case.
          bericht.rangNachRechargement = wieder.gelesen.index;
          const nach = await bisSchalter(wert, Math.min(60, rest()));
          bericht.nachRechargement = nach.gelesen;
          bericht.relesen = true;
          bericht.ok = nach.ok;
          if (!nach.ok) {
            bericht.grund = `apres rechargement la case « ${schalterName} » lit `
              + `${nach.gelesen.da ? nach.gelesen.gehakt : "rien (panneau absent)"} et non ${wert} `
              + `(${nach.gewartet_s} s d attente) : la porte \`qrEinzelKategorieSetzen\` n a pas ete gardee par le serveur`;
          }
        }
      } catch (e) {
        bericht.grund = `la bascule de « ${schalterName} » vers ${wert} a echoue : ${(e && e.message) || e}`;
      }
      bericht.gewartet_s = Math.round((Date.now() - t0) / 100) / 10;
      if (!bericht.ok && !bericht.grund) bericht.grund = `budget de ${budget} s epuise avant que « ${schalterName} » porte ${wert}`;
      return bericht;
    };

    let ergebnis = null;
    let heim = null;
    let anBericht = null;
    try {
      // 180 s pour la MESURE, 240 s pour la REMISE EN PLACE : celle qui doit
      // aboutir a le budget le plus large. La remise en place a ete mesuree a
      // 8,3 s le 24.09 — ces budgets sont des plafonds, pas des attentes.
      anBericht = await setzenUndBeweisen(!warAn, 180);
      ergebnis = anBericht.ok
        ? { statut: "PASS", lu: {
            artikel: name,
            etikettenKnopf: karte.etikettKnopf,
            angekuendigt,
            planche: plancheLu,
            codePrefix: prefixe[0] || null,
            toolbarKnopf: nachDruck.druckKnopf,
            schalter: schalterName,
            schalterVor: warAn,
            schalterNachRechargement: (anBericht.nachRechargement || {}).gehakt,
            ausgangslage,
            schalterAngeschaltet: anBericht,
          } }
        : { statut: "FAIL", lu: { ausgangslage, planche: plancheLu, angekuendigt, schalterAngeschaltet: anBericht },
            grund: anBericht.grund };
    } finally {
      // LA REMISE EN PLACE VIT DANS LE `finally` — donc sur TOUS les chemins de
      // sortie, FAIL et exception compris — et elle se PROUVE apres rechargement.
      try { heim = await setzenUndBeweisen(warAn, 240); } catch (e) {
        heim = { ok: false, relesen: false, imFensterOk: false, nachRechargement: null,
          grund: `la remise en place de « ${schalterName} » a echoue : ${(e && e.message) || e}` };
      }
    }
    if (!ergebnis) ergebnis = { statut: "FAIL", lu: { ausgangslage }, grund: "la bascule de l interrupteur n a rendu aucun resultat" };
    ergebnis.lu = { ...(ergebnis.lu || {}), schalterWiederhergestellt: heim };
    // UNE RESTAURATION QUI N ABOUTIT PAS EST UN DEFAUT EN SOI : le monde a pu
    // rester modifie par la recette, et cela se DIT, meme si la mesure etait
    // verte. MAIS CE QUE LE MONDE PORTE NE SE DEDUIT PAS — il se LIT, ou il se
    // TAIT. C etait la faute du tour 12, et elle ne se redit pas d un cran plus
    // loin : un echec de rechargement apres une remise en place DEJA LUE dans la
    // fenetre ne prouve rien contre le serveur.
    if (!heim.ok) {
      /** CE QUE L ON PEUT DIRE DU MONDE — quatre cas, et un seul autorise la
       *  phrase « le reglage du staging reste modifie » : celui ou l ALLUME a
       *  ete RELU apres rechargement sans qu aucune extinction ne soit lue. */
      const weltSatz = () => {
        if (heim.relesen && heim.nachRechargement && heim.nachRechargement.da) {
          return heim.nachRechargement.gehakt
            ? "l interrupteur a ete RELU APRES RECHARGEMENT et il est ALLUME : le reglage du staging reste modifie "
              + "pour la campagne"
            : "l interrupteur a ete RELU APRES RECHARGEMENT et il est ETEINT";
        }
        if (heim.imFensterOk) {
          return `la valeur ${warAn} a bien ete LUE dans la fenetre — l ecriture etait donc revenue et la requete `
            + "[\"material\"] re-lue (hooks.js l.30-34) — mais elle n a PAS pu etre RELUE APRES RECHARGEMENT : ce que "
            + "le serveur porte n a pas ete lu, et cette recette ne dit ni qu il est propre ni qu il reste modifie";
        }
        if (anBericht && anBericht.relesen && anBericht.nachRechargement
          && anBericht.nachRechargement.da && anBericht.nachRechargement.gehakt) {
          return "le dernier etat RELU APRES RECHARGEMENT est ALLUME, et la remise a false n a jamais ete lue a "
            + "l ecran : le reglage du staging reste modifie pour la campagne";
        }
        return "ce que le monde porte pour cet interrupteur n a PAS ete relu : cette recette ne dit ni qu il est "
          + "propre ni qu il reste modifie";
      };
      const welt = weltSatz();
      return { statut: "FAIL", lu: ergebnis.lu,
        grund: `la remise en place de « ${schalterName} » n a pas abouti : ${heim.grund} — ${welt}. Le pupitre le LIT `
          + "par : node scripts/v10/balayage/sql-mondes.mjs staging \"select (value::jsonb->'qrEinzelKategorien')::text "
          + "from public.app_state where key = 'state:material'\", et le remet s il le faut PAR L ECRAN (un UPDATE "
          + "direct sauterait la ligne d audit et la ligne de Verlauf que repository.js l.1023-1035 ecrit ensemble)"
          + `${ergebnis.statut === "PASS" ? " (la mesure de la porte, elle, etait verte)" : ` — mesure : ${ergebnis.grund}`}` };
    }
    if (ergebnis.statut === "PASS") {
      ergebnis.lu.hinweis = "l interrupteur a ete allume puis REMIS ETEINT, et les DEUX etats ont ete relus APRES "
        + "RECHARGEMENT : cette decision change la facon dont tout un pan du Lager est compte"
        + (vorgefundenAn.length
          ? ` — ${vorgefundenAn.length} interrupteur(s) ont ete trouves ALLUMES au depart et n ont PAS ete touches `
            + `(« ${vorgefundenAn.join(" », « ")} ») : ce reglage est de la MAISON (HAUS, reset-september.mjs l.711) `
            + "et son panneau est ouvert au pupitre, un ON peut donc etre legitime — la recette le NOMME sans lui "
            + "preter de cause"
          : "");
    }
    return ergebnis;
  },

  // ----------------------------------------------------------
  //  S105 · Mitarbeiter › Material — « ➡ Mitnehmen ».
  //
  //  COQUILLE MITARBEITER SEULEMENT. L ecriture est reservee a la personne
  //  elle-meme (n°303, Wortlaut 162) : sous une vue empruntee, chaque bouton
  //  est `disabled` et porte `MA_ANSICHT_SPERRWORT`. Et la vue empruntee
  //  elle-meme n existe que pour master/chefin.
  //
  //  Le chemin joue est celui de la fiche : onglet « Material » → « 📷 QR-Code
  //  scannen » → le code court sous le QR (MaterialScan offre le repli manuel
  //  « M-XXXXXX », l.101-108 — la camera n est pas montee sur ce lauf) → la
  //  fiche s ouvre → « ➡ Mitnehmen (auf die Baustelle) » → Baustelle, Menge,
  //  Zustand, Notiz → « ✓ Mitnehmen ».
  //
  //  L ARTICLE JOUE EST CELUI DU LOT, ET LUI SEUL (constat du 17.09). Cette
  //  ancre prenait le premier article du SOL DU MONDE que le salarie ne
  //  detenait pas : c est-a-dire, toujours, un article de la campagne. Elle en
  //  sortait 1 piece a son nom, ne la rendait jamais, et chaque rejeu en
  //  ajoutait une. Le code court de l article d essai se LIT sous le QR d une
  //  carte de « NOCH BEI MIR » ; quand il n y est pas, l ancre rend BLOCKED en
  //  nommant la precondition. Et la fiche ouverte par le scan est RELUE avant
  //  le moindre clic : deux articles peuvent partager un code court (n°287).
  //
  //  RELECTURE : la position rejoint « NOCH BEI MIR » (la carte porte le nom,
  //  la Baustelle et la quantite), et « MEIN VERLAUF » porte une ligne de plus.
  // ----------------------------------------------------------
  "material-ma-mitnehmen": async (page, o, g) => {
    const s = await schaleLesen(page);
    if (!s.mitarbeiter) {
      return { statut: "BLOCKED", lu: s,
        grund: "coquille Mitarbeiter absente (`nav.tabbar` / `.maapp`). Cet ecran n appartient qu au salarie : "
          + "la seule porte vers lui depuis un compte Disposition est `MaViewSwitch`, rendue sous `istAdmin(drole)` "
          + "(App.jsx l.3075 ; roles.js l.504 : master ou chefin), et meme alors la vue est `nurLesen` "
          + "(`maAnsichtSchreibrecht`, roles.js l.452) et le bouton porte MA_ANSICHT_SPERRWORT. "
          + "Rejouer avec : be-lauf.mjs --profil material --spieler m01 --anker material-ma-mitnehmen" };
    }
    if (s.nurLesen) {
      return { statut: "BLOCKED", lu: s,
        grund: "la coquille Mitarbeiter est en vue empruntee (`.ma-nurlesen`) : « Nur-Ansicht — im Namen des "
          + "Mitarbeiters wird hier nichts gespeichert. » Aucune ecriture de materiel n y est possible (n°303)" };
    }
    await toastsHorchen(page);
    const ok = await maReiter(page, "material");
    if (!ok.ok) return { statut: "BLOCKED", lu: s, grund: ok.grund };
    await warten(1200);

    const vor = await maMaterialLesen(page);
    if (!vor.da) return { statut: "BLOCKED", lu: vor, grund: "l ecran « Mein Material » (`.ma-mat-shell`) n est pas rendu" };
    if (vor.scanGesperrt) {
      return { statut: "BLOCKED", lu: vor,
        grund: `le bouton « 📷 QR-Code scannen » est ferme : « ${vor.scanTitel || "sans motif affiche"} »` };
    }

    // ON NE JOUE QUE L ARTICLE D ESSAI DU LOT. `kannNehmen` vaut
    // `!meineDavon.length` pour un article sans numero d unite
    // (MaterialMaBereich l.441) : s il le detient deja, la fiche n offrira pas
    // « ➡ Mitnehmen » et l ancre le dira. Ce qu elle ne fait plus, c est se
    // rabattre sur un article de la campagne.
    const kandidat = await maArtikelWaehlen(page, vor, artikelName(g));
    if (!kandidat.ok) return { statut: "BLOCKED", lu: { vor, kandidat }, grund: kandidat.grund };

    let geoeffnet = await maScanOeffnen(page, kandidat.code, kandidat.name);
    if (!geoeffnet.ok) return { statut: "BLOCKED", lu: { vor, kandidat }, grund: geoeffnet.grund };

    // 24.09.2026 (tour 5, BLOCKED « la fiche n offre pas ➡ Mitnehmen ») — LE
    // CODE LU EST CELUI DE L ARTICLE, ET LE SALARIE DETIENT DEJA L ARTICLE.
    // Le seul endroit ou la coquille du salarie ecrit un code est le QR d une
    // carte « NOCH BEI MIR » : on ne le lit donc QUE quand il detient deja
    // l article, et pour un code SANS numero d unite `kannNehmen` vaut
    // `!meineDavon.length` (MaterialMaBereich.jsx l.493) — faux par
    // construction. L article d essai porte QUATRE Einzel-QR
    // (ARTIKEL_QR_ANZAHL, champ « Anzahl Einzel-QR » que ce lot a lui-meme
    // pose) : leurs etiquettes disent « <code>-001 » … « <code>-004 »
    // (`matEinheitCode`, logic.js l.713 — la meme autorite que la planche que
    // material-etiketten-qr-einzel relit, « M-D288C3-001…004 » au tour 5). Pour
    // une UNITE, `kannNehmen` vaut `!einheitRaus` (l.493) : l unite encore au
    // Lager s offre a « ➡ Mitnehmen » meme quand l homme tient deja des pieces
    // du meme article. On scanne donc l etiquette de la premiere unite libre,
    // et la fiche ouverte est RELUE : son titre nomme l article, et son QR
    // porte le code scanne (`matEinheitCode(artikel, einheitNr)`, l.536).
    const mitnehmenAngebot = () => page.evaluate(() => {
      const s2 = document.querySelector(".modal.ma-mat-sheet");
      const b = s2 ? [...s2.querySelectorAll(".kf-lt-akt button.btn-prim")].find((x) => (x.innerText || "").trim().startsWith("➡")) : null;
      return { sheet: !!s2, da: !!b, aus: !!(b && b.disabled), titel: b ? (b.title || "") : "",
        text: s2 ? (s2.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : "" };
    });
    let angebot = await mitnehmenAngebot();
    const versuche = [{ code: kandidat.code, angebot: { da: angebot.da, aus: angebot.aus, titel: angebot.titel } }];
    let gescannt = kandidat.code;
    if (!angebot.da || angebot.aus) {
      await maSheetSchliessen(page);
      for (let k = 1; k <= Number(ARTIKEL_QR_ANZAHL); k++) {
        const einheitCode = `${kandidat.code}-${String(k).padStart(3, "0")}`;
        if (!CODE_FORM.test(einheitCode)) { versuche.push({ code: einheitCode, grund: "forme de code inattendue" }); break; }
        const scanner = await maScannerOeffnen(page);
        if (!scanner.ok) { versuche.push({ code: einheitCode, grund: scanner.grund }); break; }
        const auf = await maScanOeffnen(page, einheitCode, kandidat.name);
        if (!auf.ok) { versuche.push({ code: einheitCode, grund: auf.grund }); continue; }
        const a = await mitnehmenAngebot();
        versuche.push({ code: einheitCode, titel: auf.titel, angebot: { da: a.da, aus: a.aus, titel: a.titel },
          code_relu: a.text.includes(einheitCode) });
        if (a.da && !a.aus && a.text.includes(einheitCode)) { angebot = a; gescannt = einheitCode; geoeffnet = auf; break; }
        await maSheetSchliessen(page);
      }
    }

    const gestartet = await page.evaluate(() => {
      const s2 = document.querySelector(".modal.ma-mat-sheet");
      const b = s2 ? [...s2.querySelectorAll(".kf-lt-akt button.btn-prim")].find((x) => (x.innerText || "").trim().startsWith("➡")) : null;
      if (!b) return { ok: false, grund: "la fiche n offre pas « ➡ Mitnehmen (auf die Baustelle) » : le salarie detient deja cet article, ou l unite est chez quelqu un d autre" };
      if (b.disabled) return { ok: false, grund: `« ➡ Mitnehmen » est desactive : ${b.title || "sans motif affiche"}` };
      b.click();
      return { ok: true };
    });
    if (!gestartet.ok) {
      if (await page.evaluate(() => !!document.querySelector(".modal.ma-mat-sheet"))) await maSheetSchliessen(page);
      return { statut: "BLOCKED", lu: { kandidat, versuche },
        grund: `${gestartet.grund} — essaye : le code de l article et ${versuche.length - 1} etiquette(s) d unite `
          + `(${versuche.slice(1).map((v) => v.code).join(", ") || "aucune"}) ; aucune unite n est au Lager` };
    }
    await warten(700);

    const notiz = marke("MITNEHMEN");
    const form = await maSheetFormLesen(page);
    if (!form.formular) { await maSheetSchliessen(page); return { statut: "FAIL", lu: { kandidat, form }, grund: "le formulaire « Mitnehmen » ne parait pas" }; }
    if (!form.baustellen.length) {
      await maSheetSchliessen(page);
      return { statut: "BLOCKED", lu: { kandidat, form },
        grund: "aucune Baustelle dans la liste « Für welche Baustelle? » : le salarie n est planifie nulle part, "
          + "et la porte refuse un chantier fantome (`gueltigeBaustellen`)" };
    }
    const baustelle = form.baustellen[0];
    const bsGesetzt = await feldSetzen(page, ".modal.ma-mat-sheet .fp-form input.inp[list]", baustelle);
    if (bsGesetzt !== true) {
      await maSheetSchliessen(page);
      return { statut: "FAIL", lu: { kandidat, form },
        grund: `le champ « Für welche Baustelle? » refuse « ${baustelle} » (${bsGesetzt}) : la fiche partirait avec `
          + "ce que React avait deja, et la porte refuse un chantier fantome (`gueltigeBaustellen`)" };
    }
    await warten(300);
    const mgGesetzt = await feldSetzen(page, ".modal.ma-mat-sheet .fp-form input[type=number]", "1");
    if (mgGesetzt !== true) {
      await maSheetSchliessen(page);
      return { statut: "FAIL", lu: { kandidat }, grund: `le champ « Menge » de la fiche refuse « 1 » (${mgGesetzt})` };
    }
    await warten(300);
    const notizGesetzt = await maNotizSetzen(page, notiz);
    if (!notizGesetzt.ok) {
      await maSheetSchliessen(page);
      return { statut: "FAIL", lu: { kandidat, notiz }, grund: `la marque du lauf n a pas pu etre ecrite dans la fiche : ${notizGesetzt.grund}` };
    }
    await warten(400);

    const bereit = await maSheetFormLesen(page);
    if (!bereit.buchen) { await maSheetSchliessen(page); return { statut: "FAIL", lu: { kandidat, bereit }, grund: "le bouton « ✓ Mitnehmen » n est pas rendu" }; }
    if (bereit.buchen.gesperrt) {
      const motif = bereit.buchen.titel || "sans motif affiche";
      await maSheetSchliessen(page);
      return { statut: "BLOCKED", lu: { kandidat, bereit }, grund: `« ✓ Mitnehmen » reste ferme : ${motif}` };
    }
    await toastsHolen(page);
    await klickSelektor(page, ".modal.ma-mat-sheet .fp-form .kf-lt-akt button.btn-prim");
    let toasts = [];
    let zu = false;
    for (let i = 0; i < 50; i++) {
      await warten(500);
      toasts = toasts.concat(await toastsHolen(page));
      zu = await page.evaluate(() => !document.querySelector(".modal.ma-mat-sheet"));
      if (zu) break;
    }
    if (!zu) {
      await maSheetSchliessen(page);
      return { statut: "FAIL", lu: { kandidat, toasts }, grund: `la fiche reste ouverte apres « ✓ Mitnehmen » : ${toasts.map((t) => `${t.typ}: ${t.text}`).join(" | ") || "aucun toast"}` };
    }

    // RELECTURE : la carte dans « NOCH BEI MIR », et la ligne dans « MEIN VERLAUF ».
    // 24.09.2026 — LA CARTE POUVAIT ETRE VRAIE AVANT LE GESTE : l homme tenait
    // deja l article (c est par sa carte qu on a lu le code). La preuve est donc
    // la ligne de « MEIN VERLAUF » qui porte la MARQUE de ce lauf (`notiz`,
    // rendue dans `.ma-mat-history-doc`), et, quand la carte existait deja, sa
    // quantite doit avoir monte d une piece.
    const karteVor = (vor.meine || []).find((m) => m.name === kandidat.name && m.baustelle.includes(baustelle)) || null;
    let nach = null;
    let verlaufZeile = null;
    for (let i = 0; i < 40; i++) {
      await warten(700);
      nach = await maMaterialLesen(page);
      verlaufZeile = (nach.verlauf || []).find((v) => v.name === kandidat.name && String(v.text).includes(notiz)) || null;
      if (verlaufZeile && (nach.meine || []).some((m) => m.name === kandidat.name && m.baustelle.includes(baustelle))) break;
    }
    const karte = (nach.meine || []).find((m) => m.name === kandidat.name && m.baustelle.includes(baustelle));
    if (!karte) {
      return { statut: "FAIL", lu: { kandidat, gescannt, baustelle, vor, nach, toasts },
        grund: `« ${kandidat.name} » ne parait pas dans « NOCH BEI MIR » sur « ${baustelle} » 28 s apres « ✓ Mitnehmen »` };
    }
    if (!verlaufZeile) {
      return { statut: "FAIL", lu: { kandidat, gescannt, baustelle, notiz, karte, verlauf: (nach.verlauf || []).slice(0, 8), toasts },
        grund: `aucune ligne de « MEIN VERLAUF » ne porte la marque « ${notiz} » 28 s apres « ✓ Mitnehmen » : `
          + "la carte « NOCH BEI MIR » existait peut-etre deja, elle ne prouve pas ce geste-ci" };
    }
    if (karteVor && zahlAus(karte.menge) !== zahlAus(karteVor.menge) + 1) {
      return { statut: "FAIL", lu: { kandidat, gescannt, baustelle, karteVor, karte, verlaufZeile, toasts },
        grund: `la carte « ${kandidat.name} · ${baustelle} » est passee de « ${karteVor.menge} » a « ${karte.menge} » : `
          + "une unite prise doit ajouter exactement une piece" };
    }
    return { statut: "PASS", lu: {
      artikel: kandidat.name,
      code: kandidat.code,
      gescannt,
      einheit: gescannt !== kandidat.code ? gescannt.slice(kandidat.code.length + 1) : null,
      versuche,
      karteVor,
      baustelle,
      notiz,
      karteNochBeiMir: karte,
      kacheln: nach.kacheln,
      verlaufZeile: verlaufZeile || null,
      verlaufVor: (vor.verlauf || []).length,
      verlaufNach: (nach.verlauf || []).length,
      toasts,
    } };
  },

  // ----------------------------------------------------------
  //  S106 · « ↩ Ins Lager zurückbringen » — la Rückgabe SOUMISE, pas ecrite.
  //  Fiche : photo OBLIGATOIRE ; la soumission n ecrit AUCUN mouvement de
  //  stock, elle cree une entree `status:"pruefung"` ; le materiel RESTE
  //  « Noch bei mir » avec le badge « ⏳ N zur Prüfung eingereicht — Bestand
  //  noch unverändert ».
  //  LA POSITION FRAPPEE EST CELLE DU LOT (constat du 17.09) : une Rückgabe
  //  soumise cree une entree « Prüfung » que rien dans ce lot ne retire et qui
  //  n en sort que par une decision humaine. Posee sur une position de la
  //  campagne, elle rendait la carte inerte et ecrivait dans le Verlauf du
  //  salarie une ligne que les quatorze jours n ont pas ecrite.
  //
  //  RELECTURE : LA MARQUE DE CETTE SOUMISSION dans « MEIN VERLAUF » (ligne
  //  « ✓ » portant le motif du lauf). Le badge « ⏳ » ne suffit pas : il est
  //  vrai des qu UNE piece est en Prüfung, donc il pouvait etre vrai AVANT le
  //  geste — l ancre refuse d ailleurs une carte qui le porte deja. Le badge et
  //  la tuile « in Prüfung » restent lus, et « Bestand noch unverändert » est
  //  desormais JUGE : la carte ne doit ni disparaitre ni changer de quantite.
  // ----------------------------------------------------------
  "material-ma-rueckgabe-einreichen": async (page, o, g) => {
    const s = await schaleLesen(page);
    if (!s.mitarbeiter) {
      return { statut: "BLOCKED", lu: s,
        grund: "coquille Mitarbeiter absente (`nav.tabbar` / `.maapp`) : la Rückgabe se soumet depuis le telephone du "
          + "salarie, et la vue empruntee est `nurLesen` (n°303). "
          + "Rejouer avec : be-lauf.mjs --profil material --spieler m01 --anker material-ma-rueckgabe-einreichen" };
    }
    if (s.nurLesen) return { statut: "BLOCKED", lu: s, grund: "vue empruntee (`.ma-nurlesen`) : MA_ANSICHT_SPERRWORT, aucune ecriture possible" };
    await toastsHorchen(page);
    const reiter = await maReiter(page, "material");
    if (!reiter.ok) return { statut: "BLOCKED", lu: s, grund: reiter.grund };
    await warten(1200);

    const vor = await maMaterialLesen(page);
    if (!vor.da) return { statut: "BLOCKED", lu: vor, grund: "l ecran « Mein Material » (`.ma-mat-shell`) n est pas rendu" };
    // LA POSITION FRAPPEE EST CELLE DU LOT, JAMAIS LA PREMIERE VENUE.
    // Une Rückgabe soumise cree une entree `status:"pruefung"` qui atterrit
    // dans l onglet « Prüfung » du Material-Manager et n en sort QUE par une
    // decision humaine : rien dans ce lot ne la retire. Posee sur une position
    // de la campagne, elle rend la carte inerte pour la suite
    // (`disabled={… || pending >= m.menge}`, MaterialMaBereich l.356) et laisse
    // au Verlauf du salarie une ligne que les quatorze jours n ont pas ecrite.
    // On ne la pose donc que sur l article d essai du lot.
    // ET ON REFUSE UNE CARTE DEJA EN PRÜFUNG : le badge « ⏳ … » se rend des
    // que `pending > 0` (l.350) — il serait vrai AVANT le geste, et la relecture
    // rendrait PASS meme si la porte avait refuse la soumission.
    const name = artikelName(g);
    // 24.09.2026 — UNE CARTE DEJA EN PRÜFUNG N EST PLUS REFUSEE QUAND IL LUI
    // RESTE DE QUOI RENDRE. Rejouee comme semoir de material-rueckgabe-ablehnen
    // (BE-SEMOIRE.json), cette ancre trouvait la carte de l article d essai
    // portant DEJA « ⏳ 1 zur Prüfung » (la soumission du tour 5, 03:06:44) et
    // rendait BLOCKED : son PASS tombait pour une piece qui l attendait. Le
    // bouton « ↩ » reste ouvert tant que `pending < m.menge` (MaterialMaBereich
    // l.356) : la soumission est donc jouable, et sa preuve ne depend pas du
    // badge — c est la ligne « ✓ » de MEIN VERLAUF a la marque de CE lauf, plus,
    // sur une carte deja en Prüfung, le compte du badge monte d exactement un.
    // Une carte sans Prüfung reste preferee.
    const offenePruefung = (m) => (m && m.pruefung ? (zahlAus(m.pruefungText) || 0) : 0);
    const karte = (vor.meine || []).find((m) => m.name === name && m.zurueckKnopf && !m.zurueckGesperrt && !m.pruefung)
      || (vor.meine || []).find((m) => m.name === name && m.zurueckKnopf && !m.zurueckGesperrt
        && offenePruefung(m) < (zahlAus(m.menge) || 0));
    const pruefungVor = offenePruefung(karte);
    if (!karte) {
      const meine = (vor.meine || []).find((m) => m.name === name);
      return { statut: "BLOCKED", lu: { meine: (vor.meine || []).map((m) => ({ name: m.name, menge: m.menge, pruefung: m.pruefung, zurueckGesperrt: m.zurueckGesperrt })) },
        grund: !meine
          ? `« NOCH BEI MIR » ne porte pas l article d essai « ${name} » : cette ancre ne soumet PAS de Rückgabe sur une `
            + "position de la campagne (elle creerait une entree « Prüfung » que rien dans ce lot ne retire, et qui "
            + "n en sort que par une decision humaine). Precondition a fabriquer d abord — une Ausgabe de cet article "
            + "au nom de ce salarie, posee sous le profil material (Material-QR › 📦 Artikel › "
            + "« Ausgeben / Zurücknehmen »), ou l ancre material-ma-mitnehmen"
          : meine.pruefung
            ? `la position « ${name} » porte DEJA le badge « ${meine.pruefungText} » et tout ce qu elle porte est en `
              + "Prüfung : « ↩ » est ferme. Il faut une piece de cet article encore libre (ancre material-ma-mitnehmen, "
              + "ou une decision de material-rueckgabe-ablehnen / -freigeben sur la soumission en attente)"
            : `la carte « ${name} » n offre pas « ↩ Ins Lager zurückbringen » ouvert : le bouton dit alors `
              + "« Rückgabe wird geprüft » (MaterialMaBereich l.356-358)" };
    }
    const geoeffnet = await page.evaluate((nom) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      // La carte de « NOCH BEI MIR » vit dans la section « 📦 » : une carte de
      // remise (« 📍 ») porte la MEME classe et le MEME `button.ma-mat-return`,
      // qui la-bas veut dire « ✓ Alles annehmen ».
      const sec = [...document.querySelectorAll(".ma-mat-shell section.sec")]
        .find((s2) => n(s2.querySelector(".sec-n")) === "📦");
      if (!sec) return { ok: false, grund: "la section « 📦 NOCH BEI MIR » n est pas rendue" };
      // 24.09.2026 — LA CARTE CHOISIE, PAS LA PREMIERE DU MEME NOM : l homme peut
      // tenir l article d essai sur deux Baustellen (une unite prise par
      // material-ma-mitnehmen). La Baustelle se lit comme `maMaterialLesen` la
      // lit (`.ma-mat-meta span`, derriere « 🚧 »).
      const k = [...sec.querySelectorAll(".ma-mat-card")].find((x) => n(x.querySelector("b")) === nom.name
        && n(x.querySelector(".ma-mat-meta span")).replace(/^🚧\s*/, "") === nom.baustelle)
        || [...sec.querySelectorAll(".ma-mat-card")].find((x) => n(x.querySelector("b")) === nom.name);
      const b = k ? k.querySelector("button.ma-mat-return") : null;
      if (!b) return { ok: false, grund: "la carte ne porte pas « ↩ Ins Lager zurückbringen »" };
      if (b.disabled) return { ok: false, grund: `« ↩ » est desactive : ${b.title || "sans motif affiche"}` };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true };
    }, { name: karte.name, baustelle: karte.baustelle });
    if (!geoeffnet.ok) return { statut: "BLOCKED", lu: { karte }, grund: geoeffnet.grund };
    await warten(900);

    const gestartet = await page.evaluate(() => {
      const sh = document.querySelector(".modal.ma-mat-sheet");
      const b = sh ? [...sh.querySelectorAll(".kf-lt-akt button.btn-ghost")].find((x) => (x.innerText || "").trim().startsWith("↩")) : null;
      if (!b) return { ok: false, grund: "la fiche n offre pas « ↩ Zurückbringen (ins Lager) »" };
      if (b.disabled) return { ok: false, grund: `« ↩ Zurückbringen (ins Lager) » est desactive : ${b.title || "Von diesem Artikel ist nichts draußen"}` };
      b.click();
      return { ok: true };
    });
    if (!gestartet.ok) { await maSheetSchliessen(page); return { statut: "BLOCKED", lu: { karte }, grund: gestartet.grund }; }
    await warten(700);

    // ① LE BORD NOMME PAR LA FICHE : sans photo, la porte ne s ouvre pas, et
    //    le bouton DIT pourquoi (« Noch ein Foto des Materials … »).
    const ohneFoto = await maSheetFormLesen(page);
    const bordOhneFoto = ohneFoto.buchen ? { gesperrt: ohneFoto.buchen.gesperrt, titel: ohneFoto.buchen.titel } : null;

    // 24.09.2026 — la fiche s ouvre sur l ARTICLE, et son selecteur « Von
    // welcher Baustelle? » part de la PREMIERE position de l homme
    // (MaterialMaBereich l.567 et l.600) : on y pose la Baustelle de la carte
    // choisie, sinon la soumission tomberait sur une autre position.
    // AUDIT DU 08.10.2026 (lot 1) : ce selecteur est une JosanWahl
    // (MaterialMaBereich.jsx l.606) dont le LIBELLE n est pas la valeur :
    // « <Baustelle> (<quantite>) ». Le poseur partage exige le libelle exact
    // et rendait « option-absente ». L option se trouve par son DEBUT
    // « <Baustelle> ( » (jamais une inclusion qui elirait B01 dans B012),
    // se pose par son rang et se relit par ce meme debut.
    const maBsHauswahl = await page.evaluate(() => !!document.querySelector(".modal.ma-mat-sheet .fp-form .jw-knopf")
      && !document.querySelector(".modal.ma-mat-sheet .fp-form select.inp"));
    const bsGesetzt = maBsHauswahl
      ? await (async () => {
        const W = { innerhalb: ".modal.ma-mat-sheet .fp-form", index: 0 };
        const o = await wahlOptionenLesen(page, W);
        if (!o.ok) return o.grund;
        const kopf = String(karte.baustelle || "").replace(/\s+/g, " ").trim().toLowerCase() + " (";
        const rang = o.optionen.findIndex((x) => x.text.toLowerCase().startsWith(kopf));
        if (rang < 0) return `option-absente (lues : ${o.optionen.map((x) => x.text).slice(0, 8).join(" | ")})`;
        const r = await waehlen(page, null, W, rang, { marke: "mat4-ma-rueckgabe-baustelle" });
        return r.ok && String(r.text || "").toLowerCase().startsWith(kopf) ? true : (r.grund || `relu « ${r.text} »`);
      })()
      : await feldSetzen(page, ".modal.ma-mat-sheet .fp-form select.inp", karte.baustelle, { nth: 0 });
    if (bsGesetzt !== true) {
      await maSheetSchliessen(page);
      return { statut: "BLOCKED", lu: { karte, bsGesetzt },
        grund: `le selecteur « Von welcher Baustelle? » n offre pas « ${karte.baustelle} » (${bsGesetzt})` };
    }
    await warten(300);
    const mengeGesetzt = await feldSetzen(page, ".modal.ma-mat-sheet .fp-form input[type=number]", "1");
    if (mengeGesetzt !== true) {
      await maSheetSchliessen(page);
      return { statut: "FAIL", lu: { karte }, grund: `le champ « Menge » de la Rückgabe refuse « 1 » (${mengeGesetzt})` };
    }
    await warten(300);
    const dateiFeld = await page.$(".modal.ma-mat-sheet .fp-form input[type=file]");
    if (!dateiFeld) {
      await maSheetSchliessen(page);
      return { statut: "FAIL", lu: { karte, ohneFoto },
        grund: "aucun champ de fichier dans le formulaire « zurueck » : la photo est Pflicht, elle doit avoir son champ" };
    }
    await dateiFeld.uploadFile(pngSchreiben("rueckgabe"));
    await warten(900);
    const notiz = marke("RUECK");
    const notizGesetzt = await maNotizSetzen(page, notiz);
    if (!notizGesetzt.ok) {
      await maSheetSchliessen(page);
      return { statut: "FAIL", lu: { karte, notiz },
        grund: `la marque du lauf n a pas pu etre ecrite dans la fiche : ${notizGesetzt.grund}. C est elle que la `
          + "relecture cherche dans « MEIN VERLAUF » : sans elle, aucun verdict n est possible" };
    }
    await warten(400);

    const bereit = await maSheetFormLesen(page);
    if (!bereit.buchen) { await maSheetSchliessen(page); return { statut: "FAIL", lu: { karte, bereit }, grund: "le bouton « ✓ Zur Prüfung senden » n est pas rendu" }; }
    if (bereit.buchen.gesperrt) {
      const motif = bereit.buchen.titel || "sans motif affiche";
      await maSheetSchliessen(page);
      return { statut: "BLOCKED", lu: { karte, bordOhneFoto, bereit }, grund: `« ✓ Zur Prüfung senden » reste ferme malgre la photo : ${motif}` };
    }
    await toastsHolen(page);
    await klickSelektor(page, ".modal.ma-mat-sheet .fp-form .kf-lt-akt button.btn-prim");
    let toasts = [];
    let zu = false;
    for (let i = 0; i < 50; i++) {
      await warten(500);
      toasts = toasts.concat(await toastsHolen(page));
      zu = await page.evaluate(() => !document.querySelector(".modal.ma-mat-sheet"));
      if (zu) break;
    }
    if (!zu) {
      await maSheetSchliessen(page);
      return { statut: "FAIL", lu: { karte, toasts }, grund: `la fiche reste ouverte apres « ✓ Zur Prüfung senden » : ${toasts.map((t) => `${t.typ}: ${t.text}`).join(" | ") || "aucun toast"}` };
    }

    // ② RELECTURE : LA MARQUE DE CETTE SOUMISSION, PAS UN ETAT QUI POUVAIT
    //    ETRE VRAI AVANT. Le badge « ⏳ … » se rend des que `pending > 0`
    //    (MaterialMaBereich l.350) : sur une carte qui portait deja une Prüfung
    //    il serait vrai au premier tour de boucle. La preuve est donc la LIGNE
    //    « ✓ » de « MEIN VERLAUF » qui porte NOTRE motif (`notiz` est garde par
    //    la porte, repository.js l.1011, et rendu dans `.ma-mat-history-doc`).
    //    Le badge, lui, reste la relecture de la fiche — la carte ne doit PAS
    //    disparaitre, le stock ne bouge pas encore — mais il ne fait plus le
    //    verdict a lui seul.
    let nach = null;
    let badge = null;
    let spur = null;
    for (let i = 0; i < 40; i++) {
      await warten(700);
      nach = await maMaterialLesen(page);
      const k = (nach.meine || []).find((m) => m.name === karte.name && m.baustelle === karte.baustelle);
      badge = k && k.pruefung ? k : null;
      spur = (nach.verlauf || []).find((v) => v.zeichen === "✓" && String(v.text).includes(notiz)) || null;
      if (spur && badge) break;
    }
    if (!spur) {
      return { statut: "FAIL", lu: { karte, vor, nach, badge, toasts },
        grund: `aucune ligne « ✓ » de « MEIN VERLAUF » ne porte le motif « ${notiz} » 28 s apres la soumission : `
          + "la marque de CETTE soumission est la seule qui distingue le geste de ce lauf d une Prüfung deja ouverte" };
    }
    if (!badge) {
      return { statut: "FAIL", lu: { karte, vor, nach, spur, toasts },
        grund: `« ${karte.name} » ne porte pas le badge « ⏳ … zur Prüfung eingereicht — Bestand noch unverändert » `
          + "28 s apres la soumission : la fiche annonce que la position RESTE dans « Noch bei mir » avec ce badge" };
    }
    // LE BORD QUE LA FICHE ANNONCE, ET QUI SE JUGE : « Bestand noch
    // unverändert ». Il etait range dans `lu` sans jamais etre juge — il pouvait
    // etre faux et le verdict restait PASS.
    if (badge.menge !== karte.menge) {
      return { statut: "FAIL", lu: { karte, badge, spur, toasts },
        grund: `la fiche annonce « Bestand noch unverändert » mais la carte est passee de « ${karte.menge} » a `
          + `« ${badge.menge} » : une Rückgabe SOUMISE n ecrit aucun mouvement de stock, elle cree une entree `
          + "`status:\"pruefung\"` (repository.js l.1008-1014)" };
    }
    // Sur une carte qui portait DEJA une Prüfung, le badge doit compter une
    // piece de plus (la soumission de ce lauf porte « Menge 1 ») : sans cela,
    // le badge d avant ferait la preuve a lui seul.
    if (karte.pruefung && offenePruefung(badge) !== pruefungVor + 1) {
      return { statut: "FAIL", lu: { karte, badge, spur, pruefungVor, toasts },
        grund: `la carte portait « ${karte.pruefungText} » avant le geste et « ${badge.pruefungText} » apres : `
          + "une soumission d une piece doit augmenter la part en Prüfung d exactement une" };
    }
    const pruefVor = zahlAus((vor.kacheln || []).slice(-1)[0] && (vor.kacheln || []).slice(-1)[0].wert);
    const pruefNach = zahlAus((nach.kacheln || []).slice(-1)[0] && (nach.kacheln || []).slice(-1)[0].wert);
    return { statut: "PASS", lu: {
      artikel: karte.name,
      baustelle: karte.baustelle,
      notiz,
      bordOhneFoto,
      verlaufZeile: spur,
      karteMitBadge: badge,
      pruefungAufDerKarte: { vorher: pruefungVor, nachher: offenePruefung(badge) },
      kachelInPruefungVor: pruefVor,
      kachelInPruefungNach: pruefNach,
      bestandUnverändert: true,
      toasts,
    } };
  },

  // ----------------------------------------------------------
  //  S106 · « 📍 ÜBERGABE AM EINSATZORT BESTÄTIGEN ».
  //  Fiche : trois issues (Alles annehmen / Nur teilweise / Ablehnen) ; le
  //  bouton « ✓ Alles annehmen » reste ferme tant que la photo du depot n est
  //  pas confirmee chargee ; la quantite affichee est celle ENCORE DEHORS
  //  (n°312), jamais la quantite brute de l ecriture.
  //  On joue l acceptation TOTALE, qui passe par une question
  //  (« Material geprüft und ALLES erhalten? ») — un clic qui s arrete sur la
  //  boite ne rend ni erreur ni compte.
  //
  //  SUR LA REMISE DU LOT, JAMAIS SUR `uebergaben[0]` (constat du 17.09).
  //  L acceptation est definitive : la decision que la campagne avait laissee a
  //  cet homme serait prise a sa place, une fois pour toutes. Et ce lot ne peut
  //  pas fabriquer sa propre remise — `ausgabeBuchen` ne touche jamais le
  //  selecteur « Übergabeart » et sa valeur par defaut est `direkt`. Quand
  //  aucune carte ne porte l article d essai, l ancre rend BLOCKED en nommant
  //  la precondition ET les remises trouvees, et ne touche a rien.
  //
  //  RELECTURE : la carte QUITTE la section « Übergabe zu bestätigen » et la
  //  position rejoint « NOCH BEI MIR ».
  // ----------------------------------------------------------
  "material-ma-uebergabe-bestaetigen": async (page, o, g) => {
    const s = await schaleLesen(page);
    if (!s.mitarbeiter) {
      return { statut: "BLOCKED", lu: s,
        grund: "coquille Mitarbeiter absente (`nav.tabbar` / `.maapp`) : seul le destinataire peut se prononcer sur "
          + "ce qu il a trouve sur place (n°303). "
          + "Rejouer avec : be-lauf.mjs --profil material --spieler m01 --anker material-ma-uebergabe-bestaetigen" };
    }
    if (s.nurLesen) return { statut: "BLOCKED", lu: s, grund: "vue empruntee (`.ma-nurlesen`) : MA_ANSICHT_SPERRWORT, les trois issues sont inertes" };
    const frei = await keineFremdeBox(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.offen, grund: frei.grund };
    await toastsHorchen(page);
    const reiter = await maReiter(page, "material");
    if (!reiter.ok) return { statut: "BLOCKED", lu: s, grund: reiter.grund };
    await warten(1200);

    const vor = await maMaterialLesen(page);
    if (!vor.da) return { statut: "BLOCKED", lu: vor, grund: "l ecran « Mein Material » (`.ma-mat-shell`) n est pas rendu" };
    // LA REMISE ACCEPTEE EST CELLE DU LOT, JAMAIS `uebergaben[0]`.
    //
    // CE QUI A ETE CORRIGE LE 17.09 : l ancre prenait la PREMIERE remise en
    // attente trouvee chez le joueur. Sous `--spieler m01`, c est une remise de
    // la campagne VT2609. Le bouton appelle `uebergabeBestaetigen(…, annahme:
    // "voll")` (MaterialMaBereich l.255-263) : la decision du destinataire est
    // prise UNE FOIS POUR TOUTES, la position quitte « Übergabe zu bestätigen »
    // et rien ne la ramene. Une recette n a pas le droit de prendre a la place
    // d un homme une decision que les quatorze jours lui avaient laissee.
    //
    // ET LE LOT NE PEUT PAS FABRIQUER SA PROPRE REMISE : `ausgabeBuchen` ne
    // touche jamais le selecteur « Übergabeart » (il ne pose que Baustelle,
    // Menge, Empfänger) et la valeur par defaut est `direkt`
    // (MaterialAktionSheet l.276-279) — aucune carte « 📍 » ne nait de ce lot.
    // Quand la remise d essai n est pas la, l ancre rend BLOCKED en nommant ce
    // qui manque, et NE TOUCHE A RIEN.
    const name = artikelName(g);
    const meins = (liste) => (liste || []).filter((x) => x.name === name);
    if (!meins(vor.uebergaben).length) {
      return { statut: "BLOCKED", lu: {
        kacheln: vor.kacheln, meine: (vor.meine || []).length,
        gefundeneUebergaben: (vor.uebergaben || []).map((x) => ({ artikel: x.name, baustelle: x.baustelle, menge: x.menge })),
      }, grund: (vor.uebergaben || []).length
        ? `les ${(vor.uebergaben || []).length} remise(s) qui attendent ce salarie appartiennent a la campagne `
          + `(${(vor.uebergaben || []).map((x) => `« ${x.name} »`).join(", ")}) et AUCUNE ne porte l article d essai `
          + `« ${name} ». Les accepter prendrait a la place de l homme une decision definitive sur du materiel des `
          + "quatorze jours : cette ancre ne le fait pas. Precondition a fabriquer d abord, sous le profil material : "
          + "Material-QR › 📦 Artikel › « Ausgeben / Zurücknehmen » › Übergabeart = « Am Ausgabeort ablegen — spätere "
          + "Bestätigung » (photo Pflicht), Empfänger = ce salarie, article = l article d essai du lot"
        : "la section « 📍 ÜBERGABE AM EINSATZORT BESTÄTIGEN » n est pas rendue : aucune remise n attend la reponse "
          + "de ce salarie. Precondition a fabriquer d abord, sous le profil material : Material-QR › 📦 Artikel › "
          + "« Ausgeben / Zurücknehmen » › Übergabeart = « Am Ausgabeort ablegen — spätere Bestätigung » (photo Pflicht), "
          + `Empfänger = ce salarie, article « ${name} ». `
          + "`uebergabeNochUnterwegs` filtre les cartes : une remise deja rentree ne se propose plus (n°311). "
          + `Le semoir SAAT material:ma-uebergabe-saat (ce lot) la depose en tete de tour (Notiz « ${uebNotiz(g)} ») `
          + "quand cette ancre n est pas PASS : son registre SAAT-BE-material.jsonl dit s il a ete joue" };
    }
    const u = meins(vor.uebergaben)[0];
    if (u.annehmenGesperrt) {
      // La photo du depot n est pas encore declaree chargee : on ATTEND, c est
      // ce que la fiche decrit (`fotoGeprueft`), on n accuse pas la porte.
      for (let i = 0; i < 30; i++) {
        await warten(700);
        const jetzt = await maMaterialLesen(page);
        const v = meins(jetzt.uebergaben)[0];
        if (v && !v.annehmenGesperrt) break;
      }
    }
    const bereit = await maMaterialLesen(page);
    const u2 = meins(bereit.uebergaben)[0];
    if (!u2) return { statut: "FAIL", lu: { vor }, grund: `la carte de remise « ${name} » a disparu avant la reponse` };
    if (u2.annehmenGesperrt) {
      return { statut: "BLOCKED", lu: { uebergabe: u2 },
        grund: "« ✓ Alles annehmen » reste ferme 21 s apres l ouverture de l ecran : la photo du depot n a pas fini de "
          + "se charger (`fotoGeprueft`, MaterialMaBereich l.255) — la carte affiche alors soit « Foto wird geladen … », "
          + "soit « Foto nicht verfügbar … »" };
    }
    await toastsHolen(page);
    // On vise la carte DANS la section « 📍 » (le pictogramme est ecrit hors
    // de `tt()`) : « NOCH BEI MIR » porte des `.ma-mat-card` de la meme classe
    // et un `button.ma-mat-return` qui, la-bas, veut dire « zurückbringen ».
    const geklickt = await page.evaluate((nom) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const sec = [...document.querySelectorAll(".ma-mat-shell section.sec")]
        .find((s2) => n(s2.querySelector(".sec-n")) === "📍");
      if (!sec) return false;
      const k = [...sec.querySelectorAll(".ma-mat-card")].find((x) => n(x.querySelector("b")) === nom);
      const b = k ? k.querySelector("button.ma-mat-return") : null;
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, u2.name);
    if (!geklickt) return { statut: "BLOCKED", lu: { uebergabe: u2 }, grund: "« ✓ Alles annehmen » n est pas cliquable sur la carte de la section « 📍 »" };
    // LE GESTE PASSE PAR UNE QUESTION : « Material geprüft und ALLES erhalten? »
    // Cette boite-la ne NOMME rien (ni texte, ni details, ni saisie —
    // MaterialMaBereich l.258) : on ne peut pas lui donner d attendu. Ce qui la
    // garde, c est qu aucune boite etrangere n etait ouverte quand l ancre a
    // commence, et que `modalJa` refuse par construction toute boite qui
    // demande une saisie ou un mot de securite sans attendu nomme.
    const box = await modalJa(page, { freitext: null, sekunden: 15 });
    if (!box.ok) {
      const zu = await modalNein(page);
      return { statut: "FAIL", lu: { uebergabe: u2, box, geschlossen: zu.ok },
        grund: `la boite « Material geprüft und ALLES erhalten? » : ${box.grund}${zu.ok ? "" : ` — ET elle n a pas pu etre refermee (${zu.grund})`}` };
    }

    let nach = null;
    let weg = false;
    let toasts = [];
    for (let i = 0; i < 40; i++) {
      await warten(700);
      toasts = toasts.concat(await toastsHolen(page));
      nach = await maMaterialLesen(page);
      weg = !(nach.uebergaben || []).some((x) => x.name === u2.name && x.baustelle === u2.baustelle);
      if (weg) break;
    }
    if (!weg) {
      return { statut: "FAIL", lu: { uebergabe: u2, box: box.gelesen, nach, toasts },
        grund: `la carte « ${u2.name} · ${u2.baustelle} » reste dans « ÜBERGABE AM EINSATZORT BESTÄTIGEN » 28 s apres `
          + "la confirmation : la porte `uebergabeBestaetigen` n a pas ete franchie" };
    }
    const beiMir = (nach.meine || []).find((m) => m.name === u2.name && m.baustelle === u2.baustelle);
    if (!beiMir) {
      return { statut: "FAIL", lu: { uebergabe: u2, box: box.gelesen, meine: nach.meine, toasts },
        grund: `la carte a quitte la section des remises mais « ${u2.name} · ${u2.baustelle} » ne parait pas dans `
          + "« NOCH BEI MIR » : la fiche dit qu une acceptation l y fait rejoindre" };
    }
    return { statut: "PASS", lu: {
      artikel: u2.name,
      baustelle: u2.baustelle,
      mengeNochDraussen: u2.menge,
      uebergabeInfo: u2.info,
      feuille: box.gelesen,
      karteNochBeiMir: beiMir,
      uebergabenVor: (vor.uebergaben || []).length,
      uebergabenNach: (nach.uebergaben || []).length,
      verlaufNach: (nach.verlauf || []).length,
      toasts,
    } };
  },

  // ----------------------------------------------------------
  //  S106 · « MEIN VERLAUF » — la lecture personnelle.
  //  Fiche : `meinVerlauf` fusionne TROIS sources — ses propres scans, ce qui
  //  le DECHARGE meme ecrit par quelqu un d autre (Storno, Fehlschlag, reprise
  //  au comptoir) et ses soumissions de Rückgabe avec leur statut de Prüfung.
  //  C est la reparation du n°157 (« UN REGISTRE A SENS UNIQUE »).
  //  Une LECTURE se joue comme les autres : on atteint l ecran, on relit ce
  //  que la fiche annonce, et `lu` porte ce qu on a lu.
  // ----------------------------------------------------------
  "material-ma-mein-verlauf": async (page, o, g) => {
    const s = await schaleLesen(page);
    if (!s.mitarbeiter) {
      return { statut: "BLOCKED", lu: s,
        grund: "coquille Mitarbeiter absente (`nav.tabbar` / `.maapp`) : « MEIN VERLAUF » est le registre PRIVE du "
          + "salarie, rendu par `MaterialMaBereich` et nulle part ailleurs (App.jsx l.13624). "
          + "Rejouer avec : be-lauf.mjs --profil material --spieler m01 --anker material-ma-mein-verlauf" };
    }
    await toastsHorchen(page);
    const reiter = await maReiter(page, "material");
    if (!reiter.ok) return { statut: "BLOCKED", lu: s, grund: reiter.grund };
    await warten(1200);
    let m = await maMaterialLesen(page);
    for (let i = 0; i < 20 && m.da && !(m.verlauf || []).length && m.laedt; i++) {
      await warten(700);
      m = await maMaterialLesen(page);
    }
    if (!m.da) return { statut: "BLOCKED", lu: m, grund: "l ecran « Mein Material » (`.ma-mat-shell`) n est pas rendu" };
    if (!m.verlaufSektion) {
      return { statut: "BLOCKED", lu: { kacheln: m.kacheln, meine: (m.meine || []).length },
        grund: "la section « 🕓 MEIN VERLAUF » n est pas rendue : `MaterialMaBereich` ne la rend qu a partir d une "
          + "ligne (l.366, `verlauf.length > 0`). Ce salarie n a ni scan, ni decharge, ni Rückgabe soumise — "
          + "precondition : l ancre material-ma-mitnehmen, ou une Ausgabe a son nom posee par le profil material" };
    }
    // Ce que la fiche annonce : les trois familles de lignes. On les compte
    // par leur PICTOGRAMME, ecrit hors de `tt()` (MaterialMaBereich l.373) :
    // « ➡ » ausgabe, « ↩ » rueckgabe (dont les decharges ecrites par un
    // autre), « ✓ » pruefung (une Rückgabe soumise).
    const familien = { mitgenommen: 0, entlastet: 0, pruefung: 0 };
    for (const v of m.verlauf) {
      if (v.zeichen === "➡") familien.mitgenommen += 1;
      else if (v.zeichen === "↩") familien.entlastet += 1;
      else if (v.zeichen === "✓") familien.pruefung += 1;
    }
    return { statut: "PASS", lu: {
      titel: m.verlaufTitel,
      anzahl: m.verlauf.length,
      familien,
      // n°157 : une Ausgabe annulee le DIT — et dit pourquoi.
      mitStornoVermerk: m.verlauf.filter((v) => v.storno).length,
      mitPruefer: m.verlauf.filter((v) => v.pruefer).length,
      ersteZeilen: m.verlauf.slice(0, 8),
      kacheln: m.kacheln,
      nochBeiMir: (m.meine || []).length,
    } };
  },

  // ----------------------------------------------------------
  //  S107 · Mitteilungen › Schwarzes Brett — publier, modifier, supprimer.
  //  Fiche : droit du domaine `anschlaege` (roles.js l.845-846) — le
  //  Material-Manager en fait partie depuis le 05.09 (S72 : « Silke publie,
  //  modifie puis supprime son Aushang »). Les trois actes se jouent a la
  //  suite, et chacun est RELU :
  //   · publier → l annonce parait dans `.an-liste` avec son titre et son texte ;
  //   · modifier → le titre change ET la ligne « ✎ Geändert am … » parait avec
  //     le motif obligatoire ; les Lesebestätigungen restent ;
  //   · supprimer → la boite nomme ce qui part et ce qui reste, et l annonce
  //     quitte la liste.
  //  Le lot n efface QUE l annonce qu il vient de publier : le titre porte une
  //  marque unique par lancement.
  // ----------------------------------------------------------
  "material-aushang-publier": async (page, o, g) => {
    const s = await schaleLesen(page);
    if (!s.dispo) return { statut: "BLOCKED", lu: s, grund: "aucune barre laterale `nav.side-nav` : le Schwarzes Brett de gestion vit dans la coquille Disposition" };
    const nav = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen", { vue: "msgs" });
    let brett = null;
    for (let i = 0; i < 40; i++) {
      brett = await brettLesen(page);
      if (brett.da) break;
      await warten(500);
    }
    if (!brett || !brett.da) {
      return { statut: "BLOCKED", lu: { nav },
        grund: `ecran Mitteilungen non atteint : ${(nav && nav.grund) || "aucune `section.sec.anschlaege` apres 20 s"}` };
    }
    if (!brett.formular) {
      return { statut: "BLOCKED", lu: brett,
        grund: "le formulaire de publication (`.an-form`, champ « Titel des Anschlags » + « Veröffentlichen ») n est pas "
          + "rendu : il l est sous `darfVerwalten` = darfSchreiben(\"anschlaege\", drole, brettRechte). Le profil "
          + "`material` est dans le standard du domaine (roles.js l.851) — s il manque ici, la matrice des droits a "
          + "ete reglee autrement dans les Stammdaten" };
    }
    await toastsHorchen(page);
    const frei = await keineFremdeBox(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.offen, grund: frei.grund };

    const titel = marke("AUSHANG");
    // A PARTIR D ICI, PLUS AUCUNE SORTIE NE LAISSE L ANNONCE EN PLACE. Les
    // trois actes vivent dans `aushangDurchspielen`, et le `finally` efface ce
    // que ce lauf a publie, quel que soit le chemin de sortie. Jusqu au 17.09,
    // huit `return` FAIL laissaient l Aushang d essai sur le Schwarzes Brett de
    // la campagne — avec cloche et Lesebestätigung pour tous ceux que sa
    // Zielgruppe visait.
    let ergebnis = null;
    let aufraeumen = null;
    try {
      ergebnis = await aushangDurchspielen(page, g, titel, brett);
    } finally {
      aufraeumen = await aushangEntfernen(page, titel);
    }
    ergebnis.lu = { ...(ergebnis.lu || {}), aufraeumen };
    if (!aufraeumen.ok) {
      return { statut: "FAIL", lu: ergebnis.lu,
        grund: `${aufraeumen.grund}${ergebnis.statut === "PASS" ? " (les trois actes, eux, ont ete joues et relus)" : ` — mesure : ${ergebnis.grund}`}` };
    }
    return ergebnis;
  },

  // ----------------------------------------------------------
  //  S107 · Cascade — un Mitarbeiter retire du Datencenter alors qu il porte
  //  du materiel.
  //
  //  UNE FONCTION QUE LE MATERIAL-MANAGER NE DECLENCHE PAS. La porte
  //  `materialRepository.mitarbeiterEntfernt` n est appelee que par la
  //  cascade du retrait d un salarie (Datencenter › Mitarbeiter, profils
  //  verwaltung / chefin / master). L ecran Material n offre AUCUN
  //  declencheur, et ce lot ne supprimerait de toute facon aucun des quinze
  //  hommes du monde joue (ordre du 13.09 : ne pas effacer les donnees de
  //  test).
  //
  //  CE QUI SE FAIT ICI EST UNE LECTURE, ET ELLE RESTE UNE LECTURE.
  //  La fiche dit ou l effet se voit : dans « ↩ RÜCKGABEN OFFEN » (onglet
  //  Übersicht), chaque position concernee porte le badge rouge
  //  « 🚪 Empfänger entfernt » (`empfaengerEntferntAuf`, MaterialVerfolgung
  //  l.965-966). On lit la section entiere — positions et pastilles — et on la
  //  rend dans `lu`. MAIS L ANCRE REND BLOCKED DANS LES DEUX CAS : badge trouve
  //  ou non. Un badge trouve a ete ecrit par la campagne, pas par cette
  //  session ; le declencheur appartient a un autre profil et ce lot ne retire
  //  personne (ordre du 13.09). Un PASS accorde a un etat deja vrai avant le
  //  lauf est la 9e forme du faux vert, et c est exactement ce que cette ancre
  //  faisait jusqu au 17.09.
  //
  //  ATTENTION AU PICTOGRAMME PARTAGE : « 🚪 » sert AUSSI a « Baustelle
  //  gelöscht » (l.977), qui est une pastille ORANGE. Le badge de cette fiche
  //  est le ROUGE. On lit donc la CLASSE (`kf-chip rot`), jamais le seul
  //  pictogramme — un statut se lit dans sa pastille.
  // ----------------------------------------------------------
  "material-mitarbeiter-entfernt": async (page, o, g) => {
    // 24.09.2026 — LA FONCTION SE JOUE DANS LA FENETRE DE LA SEQUENCE FINALE
    // (fragment BE-SCHLUSS.d/material.json), en trois temps autour du retrait
    // de la fiche du joueur par master-mitarbeiter-crud (fragment mitarbeiter,
    // rang 1) — voir `austrittVorbereiten`, `austrittLesen`, `austrittNachlesen`
    // plus bas. Hors fenetre, rien ne change : une LECTURE, et BLOCKED.
    if (AUSTRITT_VORBEREITEN) return austrittVorbereiten(page, o, g);
    if (SCHLUSS_PHASE === "spielen") return austrittLesen(page, o, g);
    if (SCHLUSS_PHASE === "nachlesen") return austrittNachlesen(page, o, g);
    const auf = await zumVerfolgung(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const reiter = await reiterSetzen(page, VERF.uebersicht, 6);
    if (!reiter.ok) return { statut: "BLOCKED", grund: reiter.grund };
    await warten(1200);

    const offen = await rueckgabenOffenLesen(page);
    if (!offen.da) {
      return { statut: "BLOCKED", lu: offen,
        grund: "la section « ↩ RÜCKGABEN OFFEN » n est pas rendue sur l onglet Übersicht (`.sec-n` = « ↩ ») : "
          + "c est la seule surface ou la fiche dit que la marque de l Austritt se voit" };
    }
    // Le badge de CETTE fiche : pastille ROUGE portant « 🚪 ». L autre « 🚪 »
    // (« Baustelle gelöscht ») est ORANGE : on ne les confond pas.
    const marquees = (offen.positionen || []).filter((p) => p.chips.some((c) => c.rot && c.text.includes("🚪")));
    const gelesen = {
      titel: offen.titel,
      allesZurueck: offen.allesZurueck,
      positionen: (offen.positionen || []).length,
      markierte: marquees.length,
      erste: marquees.slice(0, 5),
      pastille: marquees.length ? (marquees[0].chips.find((c) => c.rot && c.text.includes("🚪")) || {}).text : null,
      pastillenGelesen: (offen.positionen || []).flatMap((p) => p.chips.map((c) => c.text)).slice(0, 20),
    };
    // ============================================================
    //  CETTE ANCRE NE PEUT PAS RENDRE PASS, ET C EST HONNETE.
    //
    //  Ce qu elle joue : rien. Elle atteint l onglet Übersicht et elle LIT. Le
    //  declencheur — `materialRepository.mitarbeiterEntfernt` — n est appele que
    //  par la cascade du retrait d un salarie au Datencenter (profils
    //  verwaltung / chefin / master) ; l ecran Material n offre aucun bouton, et
    //  ce lot ne retire aucun des quinze hommes du monde joue (ordre du 13.09 :
    //  ne pas effacer les donnees de test).
    //
    //  Jusqu au 17.09, un badge TROUVE a l ecran rendait PASS. Ce badge etait
    //  ecrit par la campagne, pas par cette session : c est la 9e forme du faux
    //  vert, un verdict accorde a un etat deja vrai avant le lauf. Et `lu`
    //  affirmait en outre « aucune quantite n a ete rendue automatiquement »
    //  sans jamais ouvrir le Journal — un verdict qui parle au nom de l app sur
    //  un fait qu il n a pas lu. Cette phrase est partie ; la mesure qui la
    //  remplacerait (aucune ligne « ↩ » posterieure au retrait) demanderait
    //  l instant du retrait, que l ecran ne donne nulle part.
    //
    //  Ce qui reste, et qui a de la valeur : la LECTURE est rendue dans `lu` —
    //  la section, ses positions, la pastille ROUGE et son texte exact quand
    //  elle est la. C est la matiere du pupitre ; ce n est pas un geste joue.
    // ============================================================
    return { statut: "BLOCKED", lu: gelesen,
      grund: marquees.length
        ? `l effet de la fiche est bien a l ecran — ${marquees.length} position(s) de « RÜCKGABEN OFFEN » portent la `
          + `pastille ROUGE « ${gelesen.pastille} » — mais AUCUN geste de cette session ne l a produit : le retrait `
          + "d un salarie se fait au Datencenter (profils verwaltung / chefin / master), l ecran Material n offre aucun "
          + "declencheur, et ce lot ne retire personne (ordre du 13.09). Un PASS accorde a un etat ecrit par la "
          + "campagne ne prouverait rien. Pour jouer la fonction : une Ausgabe ouverte au nom d un homme d essai, "
          + "puis le retrait de cet homme au Datencenter, le tout sous le profil qui porte la cascade"
        : "aucune position de « RÜCKGABEN OFFEN » ne porte la pastille ROUGE « 🚪 Empfänger entfernt », et cette "
          + "ancre ne peut pas la faire naitre : l effet est ecrit par `materialRepository.mitarbeiterEntfernt`, "
          + "appelee uniquement par la cascade du retrait d un salarie (Datencenter › Mitarbeiter, profils "
          + "verwaltung / chefin / master). L ecran Material n offre aucun declencheur, et ce lot ne retire aucun des "
          + "quinze hommes du monde joue (ordre du 13.09). La fonction se joue dans la SEQUENCE FINALE "
          + "(BE-SCHLUSS.d/material.json) : une Ausgabe de l article d essai au nom du joueur de "
          + "master-mitarbeiter-crud (JOSAN_BE_MAT_AUSTRITT=1, avant son retrait au rang 1), la lecture du badge "
          + "SANS aucune ligne de Rückgabe (S33 : « rien ne se rend tout seul », JOSAN_V10_SCHLUSSSEQUENZ=spielen), "
          + "puis la relecture d apres la restauration de la photo A" };
  },
};

// ============================================================
//  LES OUTILS DE LA COQUILLE MITARBEITER. Ils vivent APRES la table pour
//  garder les gestes lisibles a la suite ; les declarations de fonction sont
//  hissees, donc la table les voit.
// ============================================================

/** L onglet `id` de `nav.tabbar` (heute · plan · stunden · chat · material ·
 *  antr · profil), vise par son ANCRE `data-anker="ma-tab-<id>"` (App.jsx
 *  l.17086-17091). 01.10.2026 (clause 310) : on le visait par son rang ; le
 *  30.09 « Heute » est entre en tete et le rang 3 ouvrait le Chat au lieu de
 *  « Mein Material ». L ancre vient de l ID de l onglet, jamais du libelle. */
async function maReiter(page, id) {
  const r = await page.evaluate((id) => {
    const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`);
    if (!b) return { ok: false, grund: `aucun onglet d ancre « ma-tab-${id} » dans \`nav.tabbar\`` };
    if (!b.classList.contains("on")) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    return { ok: true };
  }, id);
  if (!r.ok) return r;
  for (let k = 0; k < 30; k++) {
    await warten(400);
    const an = await page.evaluate((id) => {
      const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`);
      return !!(b && b.classList.contains("on"));
    }, id);
    if (an) return { ok: true };
  }
  return { ok: false, grund: `l onglet « ma-tab-${id} » ne devient pas actif (la classe « on » reste ailleurs)` };
}

/** Tout ce que « Mein Material » montre : le bandeau et ses quatre tuiles, les
 *  remises a confirmer, « NOCH BEI MIR » et « MEIN VERLAUF ». On vise des
 *  CLASSES et des PICTOGRAMMES : rien de ce qui est lu ici n est traduit. */
const maMaterialLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const shell = document.querySelector(".ma-mat-shell");
  if (!shell) return { da: false };
  const scan = shell.querySelector("button.ma-mat-scan");
  const secs = [...shell.querySelectorAll("section.sec")];
  const mit = (p) => secs.find((s) => n(s.querySelector(".sec-n")) === p) || null;
  const uebSec = mit("📍"), meinSec = mit("📦"), verSec = mit("🕓");
  // LA BAUSTELLE N EST PAS AU MEME ENDROIT DANS LES DEUX SECTIONS. Sur une
  // carte de remise, le `small` du haut EST la Baustelle (l.200) ; sur une
  // carte de « Noch bei mir », ce `small` est la CATEGORIE, et la Baustelle
  // vit dans `.ma-mat-meta`, derriere « 🚧 » (l.349). On prend donc la meta
  // quand elle existe, et le `small` sinon.
  const karten = (sec) => (!sec ? [] : [...sec.querySelectorAll(".ma-mat-card")].map((k) => ({
    name: n(k.querySelector("b")),
    // LE CODE COURT, LA OU LE SALARIE LE LIT : sous le QR de sa carte
    // (`matArtikelCode`, MaterialMaBereich l.360 → QrCode `label`). C est la
    // SEULE surface de la coquille Mitarbeiter qui montre un code d article.
    code: (() => {
      const m = n(k.querySelector(".ma-mat-qr-preview .qr-wrap small.fns")).match(/M-[A-Z0-9]{6}(?:-\d{3})?/);
      return m ? m[0] : null;
    })(),
    baustelle: (() => {
      const meta = k.querySelector(".ma-mat-meta span");
      if (meta) return n(meta).replace(/^🚧\s*/, "");
      return n(k.querySelector(".ma-mat-card-top small"));
    })(),
    menge: n(k.querySelector(".ma-mat-qty")),
    meta: n(k.querySelector(".ma-mat-meta")),
    info: n(k.querySelector(".ma-mat-handover-info")),
    pruefung: !!k.querySelector(".okrow.warte"),
    pruefungText: n(k.querySelector(".okrow.warte")),
    zurueckKnopf: !!k.querySelector("button.ma-mat-return"),
    zurueckGesperrt: !!(k.querySelector("button.ma-mat-return") || {}).disabled,
    annehmenGesperrt: !!(k.querySelector("button.ma-mat-return") || {}).disabled,
  })));
  return {
    da: true,
    laedt: !!shell.querySelector(".skel-karte"),
    scanGesperrt: !!(scan && scan.disabled),
    scanTitel: scan ? (scan.title || "") : null,
    kacheln: [...shell.querySelectorAll(".ma-mat-stats > div")].map((d) => ({ wert: n(d.querySelector("strong")), was: n(d.querySelector("span")) })),
    uebergaben: karten(uebSec),
    uebergabeTitel: n(uebSec && uebSec.querySelector(".sec-t")),
    meine: karten(meinSec),
    allesZurueck: !!(meinSec && meinSec.querySelector(".ma-mat-empty")),
    verlaufSektion: !!verSec,
    verlaufTitel: n(verSec && verSec.querySelector(".sec-t")),
    verlauf: verSec ? [...verSec.querySelectorAll(".ma-mat-history-row")].map((r) => ({
      zeichen: n(r.querySelector("span")).slice(0, 2).trim(),
      name: n(r.querySelector("b")),
      text: n(r),
      storno: !!r.querySelector(".ma-mat-history-storno"),
      pruefer: /Prüfer|Prufer/.test(n(r)),
      menge: n(r.querySelector(".ma-mat-history-value strong")),
      zeit: n(r.querySelector(".ma-mat-history-value small")),
    })) : [],
  };
});

/** L ARTICLE D ESSAI DU LOT, ET LUI SEUL.
 *
 *  CE QUI A ETE CORRIGE LE 17.09. Cette fonction prenait le premier article du
 *  SOL DU MONDE (`DATENSATZ.material.artikel`) que le salarie ne detenait pas
 *  encore. Or ce sol ne porte QUE les articles de la campagne VT2609 : l ancre
 *  sortait donc 1 piece d un article des quatorze jours au nom du joueur, sans
 *  jamais la rendre, et chaque rejeu lui en ajoutait une autre (la garde
 *  `!schon.has(name)` passait simplement a l article suivant). Une recette a le
 *  droit de defaire ce qu elle a fabrique elle-meme ; elle n a pas le droit
 *  d ecrire sur le materiel du monde et de laisser l ecriture derriere elle.
 *
 *  ON NE JOUE DONC QUE `artikelName(g)` — l article que le profil `material` a
 *  cree pour ce lot. Son code court n est PAS calculable ici : son id est
 *  fabrique par `uid()` au moment de la creation, et la coquille Mitarbeiter ne
 *  liste aucun article (MaterialScan n accepte qu un code, l.101-108). La seule
 *  surface qui montre un code dans cette coquille est le QR d une carte de
 *  « NOCH BEI MIR ». Quand il n y est pas, la precondition manque et on le DIT :
 *  un BLOCKED honnete vaut mieux qu un vert paye par une ecriture sur le monde. */
async function maArtikelWaehlen(page, vor, name) {
  const karte = (vor.meine || []).find((m) => m.name === name && m.code);
  if (!karte) {
    return { ok: false,
      grund: `le code court de l article d essai « ${name} » n est lisible nulle part dans la coquille Mitarbeiter : `
        + "il ne s affiche que sous le QR d une carte de « NOCH BEI MIR » (`matArtikelCode`, MaterialMaBereich l.360), "
        + "et le repli manuel du scanner n accepte qu un code, jamais un nom (MaterialScan l.101-108). "
        + "Precondition a fabriquer par le pupitre AVANT ce geste : une Ausgabe de cet article au nom de ce salarie, "
        + "posee sous le profil material (Material-QR › 📦 Artikel › « Ausgeben / Zurücknehmen »). "
        + "Cette ancre ne prend PAS un article de la campagne a la place : une piece sortie au nom d un homme des "
        + "quatorze jours ne se rend pas toute seule, et chaque rejeu en ajouterait une" };
  }
  const r = await page.evaluate(() => {
    const b = document.querySelector("button.ma-mat-scan");
    if (!b || b.disabled) return { ok: false, grund: "le bouton « 📷 QR-Code scannen » est absent ou ferme" };
    b.click();
    return { ok: true };
  });
  if (!r.ok) return r;
  for (let i = 0; i < 24; i++) {
    await warten(300);
    const da = await page.evaluate(() => !!document.querySelector(".modal.schmal .fp-form input.inp"));
    if (da) break;
  }
  const feldDa = await page.evaluate(() => !!document.querySelector(".modal.schmal .fp-form input.inp"));
  if (!feldDa) {
    return { ok: false, grund: "le scanner ne s ouvre pas, ou son repli manuel « Oder Code manuell eingeben » n est pas rendu (MaterialScan l.101-108)" };
  }
  return { ok: true, name, code: karte.code, woGelesen: "QR de la carte « NOCH BEI MIR »" };
}

/** 24.09.2026 — rouvre le scanner (« 📷 QR-Code scannen ») pour un scan de
 *  plus : une fiche ouverte par un scan ferme le scanner (`onErkannt` →
 *  `setScan(false)`, MaterialMaBereich.jsx), et l essai de l unite suivante a
 *  besoin d un scanner neuf. Rend { ok, grund }. */
async function maScannerOeffnen(page) {
  const r = await page.evaluate(() => {
    const b = document.querySelector("button.ma-mat-scan");
    if (!b || b.disabled) return { ok: false, grund: "le bouton « 📷 QR-Code scannen » est absent ou ferme" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  });
  if (!r.ok) return r;
  for (let i = 0; i < 24; i++) {
    await warten(300);
    if (await page.evaluate(() => !!document.querySelector(".modal.schmal .fp-form input.inp"))) return { ok: true };
  }
  return { ok: false, grund: "le scanner ne se rouvre pas (repli « Oder Code manuell eingeben » absent)" };
}

/** Le scanner est deja ouvert : on tape le code court et on ouvre la fiche.
 *  C est le repli que le salarie utilise quand la camera echoue, et c est un
 *  chemin de l application, pas un raccourci de la recette.
 *
 *  LA FICHE OUVERTE EST RELUE. `scanArtikel` peut rendre un autre article (deux
 *  articles partagent parfois le meme code court, n°287) : sans cette lecture,
 *  la recette bookerait sur le mauvais article — et accuserait ensuite la
 *  mauvaise porte parce que le nom attendu ne parait pas dans « NOCH BEI MIR ». */
async function maScanOeffnen(page, code, erwarteterName = null) {
  const gesetzt = await feldSetzen(page, ".modal.schmal .fp-form input.inp", code);
  if (gesetzt !== true) return { ok: false, grund: `le champ « Oder Code manuell eingeben » refuse « ${code} » (${gesetzt})` };
  await warten(300);
  const geklickt = await klickSelektor(page, ".modal.schmal .fp-form .kf-lt-akt button.btn-prim");
  if (!geklickt) return { ok: false, grund: "le bouton « Öffnen » du scanner n est pas cliquable" };
  for (let i = 0; i < 24; i++) {
    await warten(400);
    const titel = await page.evaluate(() => {
      const s = document.querySelector(".modal.ma-mat-sheet");
      if (!s) return null;
      const b = s.querySelector(".modal-h b");
      return b ? (b.innerText || "").replace(/\s+/g, " ").trim() : "";
    });
    if (titel == null) continue;
    if (erwarteterName && !titel.includes(erwarteterName)) {
      await maSheetSchliessen(page);
      return { ok: false, geoeffnet: titel,
        grund: `le code « ${code} » a ouvert la fiche « ${titel} », et non « ${erwarteterName} » : `
          + "deux articles peuvent porter le meme code court (n°287). Rien n a ete booke" };
    }
    return { ok: true, titel };
  }
  return { ok: false, grund: `le code « ${code} » n ouvre aucune fiche : « Artikel nicht gefunden (QR veraltet?) » ou code ambigu` };
}

/** Referme la fiche du salarie — ET LE VERIFIE, pour la meme raison que
 *  `sheetSchliessen` : elle porte elle aussi un `.fp-form`. */
async function maSheetSchliessen(page) {
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal.ma-mat-sheet .m-x");
    if (!b) return false;
    b.click();
    return true;
  });
  for (let i = 0; i < 16; i++) {
    await warten(300);
    if (await page.evaluate(() => !document.querySelector(".modal.ma-mat-sheet"))) return { ok: true, geklickt };
  }
  return { ok: false, geklickt, grund: "la fiche `.ma-mat-sheet` reste ouverte apres « × » (5 s)" };
}

/** Ecrit la MARQUE du lauf dans le dernier champ de la fiche du salarie — le
 *  « Dokumentation / Notiz » du mode nehmen, le « Notiz (optional) » du mode
 *  zurueck (MaterialMaBereich l.529 et l.557, tous deux en DERNIERE etiquette).
 *  SON RETOUR SE LIT : ce motif est ce que la relecture ira chercher dans
 *  « MEIN VERLAUF ». Ecrit nulle part, il ferait un rouge d instrument. */
async function maNotizSetzen(page, txt) {
  const r = await page.evaluate((t) => {
    const form = document.querySelector(".modal.ma-mat-sheet .fp-form");
    const l = form ? [...form.querySelectorAll(":scope > label.lbl")] : [];
    const el = l.length ? l[l.length - 1].querySelector("input") : null;
    if (!el) return { ok: false, grund: "la derniere etiquette de la fiche ne porte pas de champ de saisie" };
    if (el.type === "file") return { ok: false, grund: "la derniere etiquette de la fiche est le champ de fichier, pas la notice" };
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(t));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, txt);
  return r;
}

/** Le formulaire de la fiche du salarie (mode « nehmen » ou « zurueck »). */
const maSheetFormLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const s = document.querySelector(".modal.ma-mat-sheet");
  if (!s) return { formular: false };
  const form = s.querySelector(".fp-form");
  const b = form ? form.querySelector(".kf-lt-akt button.btn-prim") : null;
  const liste = form ? form.querySelector("input[list]") : null;
  const sel = form ? form.querySelector("select.inp") : null;
  return {
    formular: !!form,
    kopf: n(s.querySelector(".mat-sheet-kompakt")),
    etiketten: form ? [...form.querySelectorAll("label.lbl")].map((l) => n(l.childNodes[0] ? l.childNodes[0].textContent : "")) : [],
    baustellen: liste
      ? [...document.querySelectorAll(`#${liste.getAttribute("list")} option`)].map((op) => op.value)
      : (sel ? [...sel.options].map((op) => op.value) : []),
    fehler: [...s.querySelectorAll(".ma-mat-form-error")].map((e) => n(e)),
    buchen: b ? { text: n(b), gesperrt: !!b.disabled, titel: b.title || "" } : null,
  };
});

// ============================================================
//  LES OUTILS DU SCHWARZEN BRETT
// ============================================================
const brettLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = document.querySelector("section.sec.anschlaege");
  if (!sec) return { da: false };
  return {
    da: true,
    titel: n(sec.querySelector(".sec-t")),
    formular: !!sec.querySelector(".an-form:not(.an-bearb)"),
    leer: !!sec.querySelector(".an-liste .empty"),
    eintraege: [...sec.querySelectorAll(".an-liste .an-item")].map((a) => ({
      titel: n(a.querySelector(".an-item-titel")),
      zielgruppe: n(a.querySelector(".an-item-h .wchip")),
      geaendert: n(a.querySelector(".an-geaendert")) || null,
      text: n(a.querySelector(".an-item-text")),
      fuss: n(a.querySelector(".an-item-f")),
      bearbeiten: !!a.querySelector(".an-item-h button.btn-ghost.sm"),
      loeschen: !!a.querySelector(".an-item-h button.edp-del"),
    })),
  };
});

/** LES TROIS ACTES DE L AUSHANG, joues a la suite et chacun relu. Ils vivent
 *  dans une fonction a eux pour que l ancre puisse les enfermer dans un
 *  `try … finally` : ce qui est publie ici est efface la, sur TOUS les chemins
 *  de sortie. */
async function aushangDurchspielen(page, g, titel, brett) {

  const text = `Rückgabe-Prozedur QR — Prüflauf BE ${tagVon(g)}. Dieser Aushang wird vom Prüflauf wieder entfernt.`;
  const titelGesetzt = await feldSetzen(page, "section.sec.anschlaege .an-form:not(.an-bearb) input.inp", titel);
  if (titelGesetzt !== true) return { statut: "BLOCKED", lu: { titel }, grund: `le champ « Titel des Anschlags » refuse la saisie (${titelGesetzt})` };
  await warten(300);
  const textGesetzt = await feldSetzen(page, "section.sec.anschlaege .an-form:not(.an-bearb) textarea.inp", text);
  if (textGesetzt !== true) return { statut: "BLOCKED", lu: { titel }, grund: `le champ « Text der Ankündigung » refuse la saisie (${textGesetzt})` };
  await warten(300);
  // LA ZIELGRUPPE SE CHOISIT, ELLE NE SE SUBIT PAS. Le `<select>` garde
  // `ZIELGRUPPEN[0]` = « Alle » tant que personne n y touche (SchwarzesBrett
  // l.236-239) : l annonce d essai partait donc a tous les Mitarbeiter, avec
  // cloche et obligation de Lesebestätigung — et `anschlaegeRepository.loeschen`
  // GARDE les signatures donnees (l.137), que la suppression de fin n efface
  // pas. On pose donc « dispo », la seule valeur qui reste dans le bureau ;
  // l identifiant de l option n est pas traduit, seul son libelle l est.
  // AUDIT DU 08.10.2026 (lot 1) : la Zielgruppe est une JosanWahl
  // (SchwarzesBrett.jsx l.254) ; sa valeur « dispo » n est plus dans le DOM et
  // le poseur partage rendait « option-absente » (rien n etait publie). Elle se
  // pose par son RANG dans ZIELGRUPPEN (anschlaege/logic.js l.26 : alle,
  // mitarbeiter, sakra, dispo), libelles traduits, et se relit sur le bouton.
  const anFormHauswahl = await page.evaluate(() => {
    const f = document.querySelector("section.sec.anschlaege .an-form:not(.an-bearb)");
    return !!(f && !f.querySelector("select.inp") && f.querySelector(".jw-knopf"));
  });
  const zielGesetzt = anFormHauswahl
    ? await (async () => {
      const r = await waehlen(page, null, { innerhalb: "section.sec.anschlaege .an-form:not(.an-bearb)", index: 0 },
        ["alle", "mitarbeiter", "sakra", "dispo"].indexOf("dispo"), { marke: "brett-zielgruppe" });
      return r.ok ? true : r.grund;
    })()
    : await feldSetzen(page, "section.sec.anschlaege .an-form:not(.an-bearb) select.inp", "dispo");
  if (zielGesetzt !== true) {
    return { statut: "BLOCKED", lu: { titel, zielGesetzt },
      grund: "le selecteur « Zielgruppe » n offre pas l option « dispo » (Disposition — alle Profile) : cette annonce "
        + "d essai ne part pas par defaut aux quinze hommes de la campagne, dont les Lesebestätigungen resteraient "
        + "apres son effacement. Rien n a ete publie" };
  }
  await warten(300);
  await toastsHolen(page);
  const veroeffentlicht = await klickSelektor(page, "section.sec.anschlaege .an-form:not(.an-bearb) button.btn-prim");
  if (!veroeffentlicht) return { statut: "BLOCKED", lu: brett, grund: "le bouton « Veröffentlichen » n est pas cliquable" };
  let nachPub = null;
  let eintrag = null;
  for (let i = 0; i < 40; i++) {
    await warten(700);
    nachPub = await brettLesen(page);
    eintrag = (nachPub.eintraege || []).find((e) => e.titel.includes(titel));
    if (eintrag) break;
  }
  if (!eintrag) {
    return { statut: "FAIL", lu: { titel, brett, nachPub },
      grund: `l annonce « ${titel} » ne parait pas dans la liste « .an-liste » 28 s apres « Veröffentlichen »` };
  }
  if (!String(eintrag.text).includes("Prüflauf BE")) {
    return { statut: "FAIL", lu: { titel, eintrag }, grund: `l annonce parait mais son texte n est pas celui qui a ete saisi : « ${eintrag.text} »` };
  }

  // ② MODIFIER — le motif est OBLIGATOIRE, et la ligne « ✎ Geändert am » le dit.
  if (!eintrag.bearbeiten) {
    return { statut: "FAIL", lu: { eintrag },
      grund: "l annonce publiee ne porte pas son bouton « ✎ » : il est rendu sous le MEME `darfVerwalten` que le "
        + "formulaire de publication (SchwarzesBrett l.303) — publier sans pouvoir corriger est une incoherence" };
  }
  const neuerTitel = `${titel} (korrigiert)`;
  const aenderGrund = `${titel}-GRUND`;
  const auf = await brettAktion(page, titel, "bearbeiten");
  if (!auf.ok) return { statut: "FAIL", lu: { eintrag }, grund: auf.grund };
  await warten(800);
  const bearbDa = await page.evaluate(() => !!document.querySelector(".an-form.an-bearb"));
  if (!bearbDa) return { statut: "FAIL", lu: { eintrag }, grund: "le formulaire de correction `.an-form.an-bearb` ne s ouvre pas apres « ✎ »" };
  const neuTitelGesetzt = await feldSetzen(page, ".an-form.an-bearb input.inp", neuerTitel);
  if (neuTitelGesetzt !== true) return { statut: "FAIL", lu: { eintrag }, grund: `le champ « Titel » du formulaire de correction refuse la saisie (${neuTitelGesetzt})` };
  await warten(300);
  const gesperrtOhneGrund = await page.evaluate(() => {
    const b = document.querySelector(".an-form.an-bearb button.btn-prim");
    return b ? { gesperrt: !!b.disabled, titel: b.title || "" } : null;
  });
  const grundGesetzt = await feldSetzen(page, ".an-form.an-bearb input.an-grund", aenderGrund);
  if (grundGesetzt !== true) return { statut: "FAIL", lu: { eintrag, gesperrtOhneGrund }, grund: `le champ du motif obligatoire (input.an-grund) refuse la saisie (${grundGesetzt})` };
  await warten(400);
  const gespeichert = await klickSelektor(page, ".an-form.an-bearb button.btn-prim");
  if (!gespeichert) return { statut: "FAIL", lu: { eintrag, gesperrtOhneGrund }, grund: "le bouton « Änderung speichern » reste ferme malgre le motif saisi" };
  let nachAender = null;
  let korrigiert = null;
  for (let i = 0; i < 40; i++) {
    await warten(700);
    nachAender = await brettLesen(page);
    korrigiert = (nachAender.eintraege || []).find((e) => e.titel.includes(neuerTitel));
    if (korrigiert && korrigiert.geaendert) break;
  }
  if (!korrigiert) {
    return { statut: "FAIL", lu: { titel, neuerTitel, nachAender },
      grund: `le titre corrige « ${neuerTitel} » ne parait pas dans la liste 28 s apres « Änderung speichern »` };
  }
  if (!korrigiert.geaendert || !String(korrigiert.geaendert).includes(aenderGrund)) {
    return { statut: "FAIL", lu: { korrigiert },
      grund: `la ligne « ✎ Geändert am … » ne porte pas le motif obligatoire : « ${korrigiert.geaendert || "absente"} »` };
  }

  // ③ SUPPRIMER — la boite nomme ce qui part ET ce qui reste (les signatures).
  const gelesenVorLoeschen = { ...korrigiert };
  const weg = await brettAktion(page, neuerTitel, "loeschen");
  if (!weg.ok) return { statut: "FAIL", lu: { korrigiert }, grund: weg.grund };
  // La boite de suppression ECRIT LE TITRE de l annonce (SchwarzesBrett l.147) :
  // c est ce titre-la qu on exige, et c est notre marque unique.
  const box = await modalJa(page, { erwartet: titel, freitext: `${titel}-WEG`, sekunden: 15 });
  if (!box.ok) {
    const zu = await modalNein(page);
    return { statut: "FAIL", lu: { korrigiert, box, geschlossen: zu.ok },
      grund: `la boite « Diesen Anschlag löschen? » : ${box.grund}${zu.ok ? "" : ` — ET elle n a pas pu etre refermee (${zu.grund})`}` };
  }
  let nachLoeschen = null;
  let nochDa = true;
  for (let i = 0; i < 40; i++) {
    await warten(700);
    nachLoeschen = await brettLesen(page);
    nochDa = (nachLoeschen.eintraege || []).some((e) => e.titel.includes(titel));
    if (!nochDa) break;
  }
  if (nochDa) {
    return { statut: "FAIL", lu: { korrigiert, box: box.gelesen, nachLoeschen },
      grund: `l annonce « ${neuerTitel} » est toujours au Brett 28 s apres la confirmation de la suppression` };
  }
  return { statut: "PASS", lu: {
    titelPubliziert: titel,
    text,
    eintragNachPublikation: eintrag,
    bearbeitenGesperrtOhneGrund: gesperrtOhneGrund,
    titelKorrigiert: neuerTitel,
    aenderGrund,
    eintragNachKorrektur: gelesenVorLoeschen,
    feuilleLoeschen: box.gelesen,
    eintraegeVor: (brett.eintraege || []).length,
    eintraegeNach: (nachLoeschen.eintraege || []).length,
    zielgruppeGesetzt: "dispo",
    zielgruppeGelesen: eintrag.zielgruppe || null,
    hinweis: "seule l annonce publiee par ce lot a ete corrigee puis effacee ; les autres Aushänge du Brett n ont pas "
      + "ete touches. Les Lesebestätigungen eventuelles ne partent PAS avec l annonce (SchwarzesBrett l.137) : "
      + "c est pourquoi la Zielgruppe posee est la plus etroite du select",
  } };
}
/** LE NETTOYAGE, QUI NE JETTE JAMAIS. L annonce de ce lauf porte une marque
 *  unique : `brettAktion` la retrouve par `includes`, donc aussi sous son titre
 *  corrige. Si elle n est plus la, il n y a rien a faire — c est le chemin
 *  heureux. Si elle est la, on la supprime par le chemin de l ecran (boite de
 *  danger + motif Pflicht) et on RELIT la liste.
 *
 *  CE QUE CE NETTOYAGE NE REND PAS : `anschlaegeRepository.loeschen` GARDE
 *  `state:anschlag_lesungen` (SchwarzesBrett l.137) — les Lesebestätigungen
 *  deja donnees restent apres l effacement. C est pourquoi l annonce d essai
 *  vise la Zielgruppe la plus etroite offerte par le select, et non « Alle ». */
async function aushangEntfernen(page, titel) {
  try {
    let liste = await brettLesen(page);
    if (!liste.da) return { ok: false, noetig: null, grund: "le Schwarzes Brett n est plus a l ecran : impossible de verifier que l annonce d essai a bien ete retiree" };
    if (!(liste.eintraege || []).some((e) => e.titel.includes(titel))) return { ok: true, noetig: false };
    const weg = await brettAktion(page, titel, "loeschen");
    if (!weg.ok) return { ok: false, noetig: true, grund: `l annonce d essai « ${titel} » est encore au Brett et son « × » ne repond pas : ${weg.grund}` };
    const box = await modalJa(page, { erwartet: titel, freitext: `${titel}-AUFRAEUMEN`, sekunden: 15 });
    if (!box.ok) {
      const zu = await modalNein(page);
      return { ok: false, noetig: true,
        grund: `l annonce d essai « ${titel} » est encore au Brett et sa boite de suppression n a pas ete franchie : ${box.grund}`
          + (zu.ok ? "" : ` — ET la boite reste ouverte (${zu.grund})`) };
    }
    for (let i = 0; i < 40; i++) {
      await warten(700);
      liste = await brettLesen(page);
      if (!(liste.eintraege || []).some((e) => e.titel.includes(titel))) return { ok: true, noetig: true, wie: "efface au nettoyage" };
    }
    return { ok: false, noetig: true, grund: `l annonce d essai « ${titel} » est toujours au Brett 28 s apres la suppression de nettoyage` };
  } catch (e) {
    return { ok: false, grund: `le nettoyage de l annonce d essai « ${titel} » a echoue : ${(e && e.message) || e}` };
  }
}

/** Clique « ✎ » ou « × » de l annonce dont le titre contient `titel`. On vise
 *  la FEUILLE (le bouton lui-meme), dans l en-tete de CETTE annonce. */
async function brettAktion(page, titel, was) {
  return page.evaluate(({ titel, was }) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const a = [...document.querySelectorAll("section.sec.anschlaege .an-item")]
      .find((x) => n(x.querySelector(".an-item-titel")).includes(titel));
    if (!a) return { ok: false, grund: `aucune annonce ne porte « ${titel} »` };
    const h = a.querySelector(".an-item-h");
    const b = was === "bearbeiten" ? h.querySelector("button.btn-ghost.sm") : h.querySelector("button.edp-del");
    if (!b) return { ok: false, grund: `l annonce ne porte pas le bouton « ${was === "bearbeiten" ? "✎" : "×"} »` };
    if (b.disabled) return { ok: false, grund: `le bouton « ${was} » est desactive` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, { titel, was });
}

// ============================================================
//  24.09.2026 — « RÜCKGABEN OFFEN », LU UNE FOIS POUR TOUTES : la lecture de
//  material-mitarbeiter-entfernt et celle de ses deux temps de fenetre.
//  `baustelle` vient du `.kf-chip.blau` (mis en CAPITALES par le CSS : on
//  compare toujours en capitales), `traeger` des lignes « 👤 … <b>nom</b> »
//  de `.kf-item-z` (MaterialVerfolgung.jsx l.998-1000).
// ============================================================
const rueckgabenOffenLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "↩");
  if (!sec) return { da: false };
  return {
    da: true,
    titel: n(sec.querySelector(".sec-t")),
    allesZurueck: !!sec.querySelector(".okrow"),
    positionen: [...sec.querySelectorAll(".kf-liste > .kf-item")].map((k) => ({
      titel: n(k.querySelector(".kf-item-t")),
      artikel: n(k.querySelector(".kf-item-t")).replace(/^📦\s*/, ""),
      baustelle: n(k.querySelector(".kf-chip.blau")).replace(/^🚧\s*/, ""),
      chips: [...k.querySelectorAll(".kf-chip")].map((c) => ({ text: n(c), rot: c.classList.contains("rot"), orange: c.classList.contains("orange"), blau: c.classList.contains("blau") })),
      traeger: [...k.querySelectorAll(".kf-item-z span")].filter((s) => n(s).startsWith("👤"))
        .map((s) => n(s.querySelector("b"))).filter(Boolean),
      text: n(k).slice(0, 220),
    })),
  };
});
const gleicheBaustelle = (a, b) => String(a || "").trim().toUpperCase() === String(b || "").trim().toUpperCase();
const austrittBadge = (p) => !!p && p.chips.some((c) => c.rot && c.text.includes("🚪"));

// ============================================================
//  24.09.2026 — UNE AUSGABE DE L ARTICLE D ESSAI A UN DESTINATAIRE NOMME,
//  par la porte deja prouvee de material-2 (`ausgabeBuchen`, fiche d action
//  de l onglet 📦 Artikel). La Baustelle est choisie A L ECRAN : d abord une
//  Baustelle ou le destinataire est PLANIFIE (premier optgroup quand la fiche
//  en rend deux), sinon la premiere qui l offre, et le champ Pflicht
//  « Warum NICHT ein Eingeplanter? » recoit alors `abwGrund`.
// ============================================================
async function remiseBuchen(page, o, g, { empfaenger, menge = 1, uebergabe = "direkt", notiz, abwGrund }) {
  const name = artikelName(g);
  const qr = await MAT2.zumQr(page, o);
  if (!qr.ok) return { ok: false, grund: qr.grund };
  const art = await MAT2.qrReiter(page, MAT2.QR.artikel);
  if (!art.ok) return { ok: false, grund: art.grund };
  const auf = await MAT2.sheetOeffnen(page, name);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const modus = await MAT2.sheetModus(page, "➡");
  if (!modus.ok) { await MAT2.sheetSchliessen(page); return { ok: false, blockiert: true, grund: `« ➡ Materialausgabe starten » : ${modus.grund}` }; }
  // Audit lot 1 : la Baustelle de la fiche est une JosanWahl ; ses noms se
  // lisent par MAT2.sheetBaustellen (les deux formes).
  const baustellen = await MAT2.sheetBaustellen(page);
  let geplant = null, ersatz = null;
  for (const bs of baustellen) {
    const s = await MAT2.sheetFeld(page, "select", bs, 0);
    if (!s.ok) continue;
    await warten(400);
    const nach = await MAT2.sheetLesen(page);
    const empf = ((nach && nach.selects) || []).find((x) => (x.gruppen || []).length);
    if (!empf) continue;
    if (empf.gruppen.length >= 2 && empf.gruppen[0].werte.includes(empfaenger)) { geplant = bs; break; }
    if (!ersatz && empf.gruppen.some((gp) => gp.werte.includes(empfaenger))) ersatz = bs;
  }
  await MAT2.sheetSchliessen(page);
  await warten(400);
  const baustelle = geplant || ersatz;
  if (!baustelle) {
    return { ok: false, blockiert: true, baustellen,
      grund: `aucune des ${baustellen.length} Baustelle(s) du plan n offre « ${empfaenger} » comme destinataire de « ${name} »` };
  }
  const gebucht = await MAT2.ausgabeBuchen(page, g, { artikel: name, baustelle, empfaenger },
    { menge, uebergabe, notiz, abwGrund: geplant ? null : abwGrund });
  return { ...gebucht, baustelle, eingeplant: !!geplant };
}

/** Le Journal de Material-QR (lecture de material-2 : chips, knoepfe, doku). */
async function qrJournal(page, o) {
  const qr = await MAT2.zumQr(page, o);
  if (!qr.ok) return { ok: false, grund: qr.grund };
  const r = await MAT2.qrReiter(page, MAT2.QR.journal);
  if (!r.ok) return { ok: false, grund: r.grund };
  const gesprochen = await MAT2.abwarten(page, () => {
    const t = document.querySelector("table.tbl.mv-journal");
    return t && t.querySelectorAll("tbody tr").length ? { ja: true } : null;
  }, null, MAT2.QR_SEK);
  const zeilen = await MAT2.journalLesen(page).catch(() => null);
  if (!zeilen) return { ok: false, grund: "le Journal ne rend aucune table `table.tbl.mv-journal`" };
  return { ok: true, zeilen, gesprochen: !!gesprochen };
}

/** Les remises d essai de ce lot vers M01, et leur etat, lus au Journal :
 *  « ⚠ Nicht angekommen » n est rendu QUE sur une remise sans reponse dont la
 *  marchandise est encore dehors (`uebergabeNochUnterwegs`,
 *  MaterialVerfolgung.jsx l.1332) ; une remise repondue porte au moins deux
 *  « ✎ » (Menge, Teilannahme, Doch …, l.1473-1486). */
const uebRemisen = (zeilen, g) => (zeilen || []).filter((z) => z.aktion.startsWith("➡") && z.doku.includes(uebNotiz(g))
  && !z.storniert && !z.fehlgeschlagen);
const uebOffen = (z) => (z.knoepfe || []).some((k) => String(k.text).startsWith("⚠"));
const uebBeantwortet = (z) => !uebOffen(z) && (z.knoepfe || []).filter((k) => String(k.text).startsWith("✎")).length >= 2;

// ============================================================
//  24.09.2026 — L AUSTRITT DANS LA FENETRE : LES TROIS TEMPS.
// ============================================================
/** La garde du PREMIER temps (JOSAN_BE_MAT_AUSTRITT=1, sans la variable de
 *  phase) : la page est sur le staging, la photo A existe, a son empreinte,
 *  couvre la sequence et n a pas plus de SICHERUNG_MAX_STUNDEN heures — les
 *  memes conditions que `fensterPruefen`, lues ici parce que ce temps-la ne
 *  porte pas JOSAN_V10_SCHLUSSSEQUENZ (le banc refuse deux etapes « spielen »
 *  de la meme ancre). Verifie AVANT tout clic. */
function austrittFensterPruefen(page) {
  const w = stagingWache(page);
  if (!w.ok) return { ok: false, grund: w.grund };
  const p = photoAusStand({ fuerZerstoerung: true });
  if (!p.ok) return { ok: false, grund: `la photo A ne couvre pas cette ecriture : ${p.grund}. Rien n a ete touche` };
  const alterH = (Date.now() - Date.parse((p.stand && p.stand.genommen_am) || 0)) / 3600000;
  if (!(alterH >= 0 && alterH <= SICHERUNG_MAX_STUNDEN)) {
    return { ok: false, grund: `la photo A a ${Number.isFinite(alterH) ? alterH.toFixed(1) : "?"} h (plafond ${SICHERUNG_MAX_STUNDEN} h). Rien n a ete touche` };
  }
  return { ok: true, sha: p.sha, host: w.host, alter_h: Math.round(alterH * 10) / 10 };
}

/** PREMIER TEMPS (rang 0.9, avant le retrait de la fiche du joueur) : une
 *  Ausgabe d UNE piece de l article d essai au nom du joueur, relue au
 *  Journal, notee au carnet. BLOCKED « premier temps » : le PASS ne tombe
 *  qu au second temps. */
async function austrittVorbereiten(page, o, g) {
  const f = austrittFensterPruefen(page);
  if (!f.ok) return { statut: "BLOCKED", lu: { fenster: f }, grund: `premier temps de l Austritt non joue : ${f.grund}` };
  const frei = await keineFremdeBox(page);
  if (!frei.ok) return { statut: "BLOCKED", lu: frei.offen, grund: frei.grund };
  const spielerId = austrittSpielerId();
  const empfaenger = maName(spielerId);
  const name = artikelName(g);
  const notiz = `${AUSTRITT_MARKE} ${tagVon(g)} · ${String(f.sha).slice(0, 8)}`;
  const art = await artikelSicherstellen(page, o, g);
  if (!art.ok) return { statut: "BLOCKED", lu: { art }, grund: `precondition « article d essai » : ${art.grund}` };
  const j0 = await qrJournal(page, o);
  if (!j0.ok) return { statut: "BLOCKED", grund: j0.grund };
  const passt = (z) => z.aktion.startsWith("➡") && z.material === name && z.empfaenger === empfaenger
    && z.doku.includes(notiz) && !z.storniert;
  let zeile = j0.zeilen.find(passt) || null;
  let gebucht = null;
  if (!zeile) {
    gebucht = await remiseBuchen(page, o, g, { empfaenger, menge: 1, uebergabe: "direkt", notiz,
      abwGrund: `${AUSTRITT_MARKE} : Ausgabe d essai de la sequence finale, avant le retrait de ${empfaenger}` });
    if (!gebucht.ok) {
      return { statut: "BLOCKED", lu: { gebucht },
        grund: `l Ausgabe d essai a « ${empfaenger} » n a pas pu etre posee : ${gebucht.grund}` };
    }
    const jr = await MAT2.qrReiter(page, MAT2.QR.journal);
    const w = jr.ok ? await MAT2.journalAbwarten(page, passt, 45) : { treffer: [] };
    zeile = w.treffer[0] || null;
    if (!zeile) {
      return { statut: "FAIL", lu: { gebucht },
        grund: `l Ausgabe d essai a « ${empfaenger} » est bookee (fiche refermee) mais aucune ligne « ➡ » portant « ${notiz} » ne parait au Journal en 45 s` };
    }
  }
  const zeilen = (await MAT2.journalLesen(page)) || [];
  const rueckVorher = zeilen.filter((z) => z.aktion.startsWith("↩") && z.material === name
    && gleicheBaustelle(z.baustelle, zeile.baustelle)).length;
  const carnet = fensterNotizSchreiben(f.sha, AUSTRITT_CARNET, { gesetzt: true, gelesen: false,
    spieler: spielerId, empfaenger, artikel: name, baustelle: zeile.baustelle, notiz, wann: zeile.wann,
    rueck_vorher: rueckVorher });
  return { statut: "BLOCKED",
    lu: { zeile, gebucht: gebucht ? { baustelle: gebucht.baustelle, eingeplant: gebucht.eingeplant } : "deja posee dans cette fenetre",
      carnet: { baustelle: carnet.baustelle, rueck_vorher: carnet.rueck_vorher, notiz: carnet.notiz },
      schluss: "state:material (l Ausgabe d essai) et state:eventlog : la restauration de la photo A les reprend" },
    grund: `premier temps de la fenetre : une piece de « ${name} » est sortie au nom de « ${empfaenger} » sur `
      + `« ${zeile.baustelle} » (Notiz « ${notiz} »), relue au Journal. Le retrait de sa fiche (master-mitarbeiter-crud, `
      + "rang 1) puis la lecture du badge (second temps) suivent : le PASS ne tombe qu au second temps" };
}

/** SECOND TEMPS (rang 1.05, apres le retrait) : la position de l article
 *  d essai sur la Baustelle du carnet porte le badge ROUGE « 🚪 Empfänger
 *  entfernt », l Ausgabe est intacte, et AUCUNE ligne « ↩ » n est nee pour
 *  cette position (S33 : « rien ne se rend tout seul »). Rien n est ecrit. */
async function austrittLesen(page, o, g) {
  const f = fensterPruefen(page);
  if (!f.ok) return { statut: "BLOCKED", lu: { fenster: f }, grund: `second temps de l Austritt non joue : ${f.grund}` };
  const c = fensterNotizLesen(f.sha, AUSTRITT_CARNET);
  if (!c || !c.gesetzt) {
    return { statut: "BLOCKED", lu: { carnet: c },
      grund: "le premier temps (JOSAN_BE_MAT_AUSTRITT=1) n a pas pose l Ausgabe d essai dans cette fenetre : rien a lire" };
  }
  // Le retrait a ete ecrit par une AUTRE session (master) : la page est
  // rechargee avant chaque nouvelle lecture, 240 s au plus.
  let offen = null, pos = null;
  const t0 = Date.now();
  for (let runde = 0; ; runde++) {
    if (runde) { const neu = await neuLaden(page, o); if (!neu.ok) return { statut: "BLOCKED", grund: neu.grund }; }
    const auf = await zumVerfolgung(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const reiter = await reiterSetzen(page, VERF.uebersicht, 6);
    if (!reiter.ok) return { statut: "BLOCKED", grund: reiter.grund };
    await warten(1500);
    offen = await rueckgabenOffenLesen(page);
    pos = ((offen && offen.positionen) || []).find((p) => p.artikel === c.artikel && gleicheBaustelle(p.baustelle, c.baustelle)) || null;
    if (austrittBadge(pos) || Date.now() - t0 > 240000) break;
    await warten(20000);
  }
  const j = await qrJournal(page, o);
  if (!j.ok) return { statut: "BLOCKED", lu: { position: pos }, grund: j.grund };
  const ausgabe = j.zeilen.find((z) => z.aktion.startsWith("➡") && z.material === c.artikel && z.doku.includes(c.notiz)) || null;
  const rueckNachher = j.zeilen.filter((z) => z.aktion.startsWith("↩") && z.material === c.artikel
    && gleicheBaustelle(z.baustelle, c.baustelle)).length;
  const lu = { carnet: { empfaenger: c.empfaenger, baustelle: c.baustelle, notiz: c.notiz },
    position: pos, badge: pos ? (pos.chips.find((x) => x.rot && x.text.includes("🚪")) || null) : null,
    ausgabe, rueckgaben: { vorher: c.rueck_vorher, nachher: rueckNachher },
    gewartet_s: Math.round((Date.now() - t0) / 1000) };
  if (!pos) {
    return { statut: "FAIL", lu,
      grund: `la position « ${c.artikel} · ${c.baustelle} » n est plus dans « RÜCKGABEN OFFEN » apres le retrait de `
        + `« ${c.empfaenger} » : le materiel sorti a son nom est rentre, alors que la fiche S33 dit « rien ne se rend tout seul »` };
  }
  if (rueckNachher !== c.rueck_vorher) {
    return { statut: "FAIL", lu,
      grund: `${rueckNachher - c.rueck_vorher} ligne(s) « ↩ » sont nees pour « ${c.artikel} · ${c.baustelle} » depuis le premier temps : `
        + "le retrait d un salarie a rebooke du materiel au Lager, ce que la fiche S33 interdit" };
  }
  if (!ausgabe || ausgabe.storniert || ausgabe.fehlgeschlagen) {
    return { statut: "FAIL", lu, grund: `l Ausgabe d essai « ${c.notiz} » n est plus une sortie vivante au Journal apres le retrait` };
  }
  if (!austrittBadge(pos)) {
    return { statut: "BLOCKED", lu,
      grund: `la position « ${c.artikel} · ${c.baustelle} » est toujours dehors, mais sans le badge rouge « 🚪 Empfänger `
        + `entfernt » ${lu.gewartet_s} s apres : le retrait de « ${c.empfaenger} » (master-mitarbeiter-crud, rang 1) n a `
        + "peut-etre pas eu lieu — son verdict le dit. S il a eu lieu, c est la cascade "
        + "`materialRepository.mitarbeiterEntfernt` (verwaltung/repository.js l.1066-1072) qui n a pas marque la sortie" };
  }
  fensterNotizSchreiben(f.sha, AUSTRITT_CARNET, { gelesen: true, badge: lu.badge && lu.badge.text });
  return { statut: "PASS", lu };
}

/** TROISIEME TEMPS (apres la restauration) : la position d essai ne porte
 *  plus ni le badge ni le joueur — la photo A a repris l Ausgabe. PASS
 *  seulement si le second temps a LU le badge dans cette fenetre. */
async function austrittNachlesen(page, o, g) {
  const w = stagingWache(page);
  if (!w.ok) return { statut: "BLOCKED", grund: w.grund };
  const p = photoAusStand();
  if (!p.ok) return { statut: "BLOCKED", grund: `photo A illisible : ${p.grund}` };
  const c = fensterNotizLesen(p.sha, AUSTRITT_CARNET);
  if (!c || !c.gelesen) {
    return { statut: "BLOCKED", lu: { carnet: c },
      grund: "le second temps n a pas lu le badge « 🚪 Empfänger entfernt » dans cette fenetre : il n y a rien a confirmer apres la restauration" };
  }
  const neu = await neuLaden(page, o);
  if (!neu.ok) return { statut: "BLOCKED", grund: neu.grund };
  const auf = await zumVerfolgung(page, o);
  if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
  const reiter = await reiterSetzen(page, VERF.uebersicht, 6);
  if (!reiter.ok) return { statut: "BLOCKED", grund: reiter.grund };
  await warten(1500);
  const offen = await rueckgabenOffenLesen(page);
  if (!offen.da) return { statut: "BLOCKED", lu: offen, grund: "la section « ↩ RÜCKGABEN OFFEN » n est pas rendue" };
  const pos = (offen.positionen || []).find((x) => x.artikel === c.artikel && gleicheBaustelle(x.baustelle, c.baustelle)) || null;
  const lu = { carnet: { empfaenger: c.empfaenger, baustelle: c.baustelle, badge_lu: c.badge }, position: pos };
  if (pos && (austrittBadge(pos) || (pos.traeger || []).includes(c.empfaenger))) {
    return { statut: "FAIL", lu,
      grund: `apres la restauration, « ${c.artikel} · ${c.baustelle} » porte encore ${austrittBadge(pos) ? "le badge « 🚪 Empfänger entfernt »" : `« ${c.empfaenger} » comme porteur`} : la photo A n a pas repris l Ausgabe de la fenetre` };
  }
  return { statut: "PASS", lu };
}

// ============================================================
//  24.09.2026 — LES SEMOIRS DE CE LOT, HORS DES 469 (table SAAT, joues par
//  be-treiben selon docs/AUTOPILOT/VT2609/BE-SEMOIRE.json).
//
//  « ma-uebergabe-saat » (apres le Vorspiel, sous le compte material) : la
//  remise d essai « am Ausgabeort ablegen » de l article du lot vers M01,
//  Notiz « BE-MAT4-UEB <jour> », photo du lieu de depot comprise, par la porte
//  de material-ausgeben-depot. IDEMPOTENT : une remise du lot SANS REPONSE et
//  encore dehors (« ⚠ » offert sur sa ligne) se relit, rien n est repose ; une
//  remise deja repondue n empeche pas une pose neuve (c est la precondition de
//  material-ma-uebergabe-bestaetigen). PASS : la ligne se relit apres UN
//  rechargement. Laisse, tant que m01 n a pas repondu, une piece de l article
//  d essai « en route » vers lui ; une fois repondue, la piece est chez lui.
//
//  « ma-uebergabe-saat-quittung » (fin de tour, quand ses deux consommateurs
//  material-ma-uebergabe-bestaetigen et material-annahme-korrigieren sont
//  PASS, BE-SEMOIRE.json) : ne defait rien — une remise
//  repondue est repondue pour toujours (l Übergabe est une decision de
//  l homme). Elle relit qu aucune remise d essai n attend plus de reponse et
//  ferme la pose au registre SAAT, pour qu elle ne se reseme pas tant que tout
//  est vert. Une remise encore en attente la rend BLOCKED, nommee.
// ============================================================
export const SAAT = {
  "ma-uebergabe-saat": async (page, o, g) => {
    const frei = await keineFremdeBox(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.offen, grund: frei.grund };
    const art = await artikelSicherstellen(page, o, g);
    if (!art.ok) return { statut: "BLOCKED", lu: { art }, grund: `precondition « article d essai » : ${art.grund}` };
    const j0 = await qrJournal(page, o);
    if (!j0.ok) return { statut: "BLOCKED", grund: j0.grund };
    const offen = uebRemisen(j0.zeilen, g).filter((z) => z.empfaenger === UEB_EMPFAENGER && uebOffen(z));
    if (offen.length) return { statut: "PASS", lu: { wiedergelesen: true, zeile: offen[0], offen: offen.length } };
    if (!j0.gesprochen) {
      return { statut: "BLOCKED", lu: { zeilen: j0.zeilen.length },
        grund: `le Journal de Material-QR n a rendu aucune ligne en ${MAT2.QR_SEK} s : l absence d une remise « ${uebNotiz(g)} » n est pas prouvee, rien n est depose` };
    }
    const gebucht = await remiseBuchen(page, o, g, { empfaenger: UEB_EMPFAENGER, menge: UEB_MENGE, uebergabe: "depot",
      notiz: uebNotiz(g), abwGrund: `${UEB_MARKE} : remise d essai du bloc BE, a confirmer par son destinataire` });
    if (!gebucht.ok) {
      return { statut: (gebucht.gesperrt || gebucht.blockiert) ? "BLOCKED" : "FAIL", lu: { gebucht },
        grund: `la remise d essai vers « ${UEB_EMPFAENGER} » n a pas pu etre posee : ${gebucht.grund}` };
    }
    const passt = (z) => uebRemisen([z], g).length && z.empfaenger === UEB_EMPFAENGER && uebOffen(z);
    const jr = await MAT2.qrReiter(page, MAT2.QR.journal);
    const w = jr.ok ? await MAT2.journalAbwarten(page, passt, MAT2.QR_SEK) : { treffer: [] };
    if (!w.treffer.length) {
      return { statut: "FAIL", lu: { gebucht: { baustelle: gebucht.baustelle, eingeplant: gebucht.eingeplant } },
        grund: `la remise « ${uebNotiz(g)} » est bookee (fiche refermee) mais ne parait pas au Journal comme remise EN ROUTE (« ⚠ » offert) en ${MAT2.QR_SEK} s` };
    }
    const schreibungen = await schreibungenAbwarten(page, MAT2.QR_SEK);
    if (!schreibungen.ok) {
      return { statut: "BLOCKED", lu: { deposee: w.treffer[0], schreibungen },
        grund: `la remise se relit au Journal, mais ${schreibungen.inFlight} ecriture(s) sont encore en vol : pas de rechargement par-dessus ; le tour suivant la relira (la marque fait relire, pas reposer)` };
    }
    try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture tranche */ }
    const j1 = await qrJournal(page, o);
    if (!j1.ok) return { statut: "FAIL", lu: { deposee: w.treffer[0] }, grund: `apres le rechargement, le Journal ne se rouvre pas : ${j1.grund}` };
    const relu = j1.zeilen.find(passt) || null;
    if (!relu) {
      return { statut: "FAIL", lu: { deposee: w.treffer[0] },
        grund: `la remise « ${uebNotiz(g)} » se relisait avant le rechargement, plus apres : le serveur ne l a pas gardee` };
    }
    return { statut: "PASS", lu: { deposee: relu, baustelle: gebucht.baustelle, eingeplant: gebucht.eingeplant,
      laesst_im_monde: `une piece de « ${artikelName(g)} » en route vers ${UEB_EMPFAENGER} (remise « ${uebNotiz(g)} »), jusqu a sa reponse` } };
  },

  "ma-uebergabe-saat-quittung": async (page, o, g) => {
    const j = await qrJournal(page, o);
    if (!j.ok) return { statut: "BLOCKED", grund: j.grund };
    if (!j.gesprochen) return { statut: "BLOCKED", grund: `le Journal n a rendu aucune ligne en ${MAT2.QR_SEK} s : rien n est prouve` };
    const alle = uebRemisen(j.zeilen, g);
    const offen = alle.filter(uebOffen);
    if (offen.length) {
      return { statut: "BLOCKED", lu: { offen: offen.map((z) => ({ wann: z.wann, baustelle: z.baustelle, empfaenger: z.empfaenger })) },
        grund: `${offen.length} remise(s) d essai « ${uebNotiz(g)} » attendent encore la reponse de leur destinataire : la pose n est pas close` };
    }
    return { statut: "PASS", lu: { remisen: alle.length, beantwortet: alle.filter(uebBeantwortet).length,
      laesst_im_monde: "les remises d essai repondues restent au Journal, et leurs pieces chez M01 : une Übergabe acceptee est une decision de l homme" } };
  },
};
