// ============================================================
//  BLOC BE · verwaltung · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S87  verwaltung-abwesenheit-telefonisch  Anträge › « ☎ Abwesenheit erfassen » — un appel téléphonique reçu
//   S87  verwaltung-kosten-erfassen  Kosten › « ＋ Kostenposition »
//   S87  verwaltung-verpflegung-baustelle  Kosten › « ＋ » — Verpflegung je Baustelle
//   S87  verwaltung-kosten-loeschen-retour  Kosten › 🗑 entfernen et ↩ wiederherstellen
//   S88  verwaltung-medizinisch-hochladen  Medizinische Unterlagen › « ＋ Hochladen »
//   S88  verwaltung-medizinisch-oeffnen  Medizinische Unterlagen › « 🔓 Öffnen (protokolliert) »
//   S88  verwaltung-medizinisch-loeschen  Medizinische Unterlagen › « 🗑 löschen »
//   S88  verwaltung-psa-artikel  PSA & Kleidung › « ＋ PSA-Artikel » et sa corbeille
//   S89  verwaltung-psa-bestellung-anlegen  PSA & Kleidung › « ＋ » — commander
//   S89  verwaltung-psa-livraison  PSA & Kleidung › « ✓ Buchen » et « ↩ zurücknehmen » — la livraison
// ============================================================
//
//  CE QUI A ETE LU AVANT D ECRIRE, ET CE QUE CELA A CHANGE.
//
//  ① LE STATUT SE LIT DANS SA PASTILLE, JAMAIS DANS UN BOUTON. La ligne d une
//    PSA-Bestellung porte a la fois le bouton « 📦 geliefert » (rendu tant que
//    la commande n est PAS livree, VerwaltungBereich.jsx l.2220) et, quand elle
//    l est, la pastille « geliefert » en vert. Chercher le mot « geliefert »
//    dans le texte de la ligne attrape le BOUTON qui propose l acte, c est a
//    dire l inverse du fait. Cette recette lit donc la CLASSE de la pastille du
//    td « Status » (kf-chip gruen / blau / orange, psaStatusInfo) et rien d autre.
//
//  ② LES LIBELLES SONT TRADUITS, LES PICTOGRAMMES NE LE SONT PAS. Les titres de
//    section passent par tt() ; les emoji de `.sec-n` (💶 Kosten, 🔒 Medizinische
//    Unterlagen, 📋 Zugriffsprotokoll, 🦺 PSA-Bestand, 🛒 Bestellungen, ⚠ radar)
//    ne passent nulle part. On repere donc chaque section par son pictogramme, et
//    chaque bouton de ligne par le sien (🗑, ✎, 🔓, 📦). Les boutons de retour
//    (RueckwegKnopf) se visent par leur `data-testid`, qu aucune langue ne touche.
//    LA MEME REGLE VAUT POUR DEUX ENDROITS QUE LA PREMIERE ECRITURE AVAIT
//    OUBLIES. ① Les `<summary>` des corbeilles : « 🗑 {tt("Papierkorb — …")} »
//    et « 🗃 {tt("Archivierte Dokumente")} » — le mot passe par tt(), le
//    pictogramme non. On ouvre donc par 🗑 et par 🗃. Un `<details>` reste
//    ferme si on vise le mot, ses `.kf-item` mesurent 0×0, et la recette
//    conclurait a l absence de la piece que l app a parfaitement archivee.
//    ② Les OPTIONS des listes deroulantes : `tt(kostenKategorieLabel(k))`,
//    `tt(verteilungLabel(v))`, « 🤒 {tt("Krankmeldung (AU)")} ». On y passe
//    donc la VALEUR de l option (« ausbildung », « direkt », « krank »), que
//    `setzeWert` reconnait par son dernier repli et qu aucune langue ne touche.
//
//  ③ LE FORMAT DE DATE DE CET ECRAN EST A DEUX CHIFFRES D ANNEE. `tag()` de
//    VerwaltungBereich.jsx appelle `dateLabel` (lib/dates.js l.9), qui demande
//    `year: "2-digit"` : l ecran ecrit « 07.10.26 », pas « 07.10.2026 ». Chercher
//    la forme longue se lirait comme une absence. On accepte les deux graphies
//    (`tagLabelsVon`), et la date n est jamais seule a trancher.
//
//  ④ LES MONTANTS PORTENT LEUR ESPACE. `euro()` ecrit « 12,34 € » ; `hatBetrag`
//    lit la virgule allemande quel que soit le blanc devant l euro.
//
//  ⑤ UN GESTE QUI PASSE PAR UNE QUESTION N EST PAS FINI AU CLIC. Retrait d une
//    Kostenposition, retrait d un PSA-Artikel, retour d une livraison, suppression
//    d un document medical : tous passent par la `frage()` de la maison. La
//    recette repond DANS la boite (motif obligatoire, ou mot « LÖSCHEN » a
//    retaper) puis relit la liste. Un clic sur 🗑 sans reponse ne fait rien, et
//    ne rend aucune erreur.
//
//  ⑥ CHAQUE GESTE FABRIQUE SA PROPRE PRECONDITION A L ECRAN. Le lanceur classe
//    les fonctions par page (be-lauf.mjs), mais aucune ancre ne suppose qu une
//    autre a deja tourne : celle qui doit supprimer commence par creer, celle qui
//    doit livrer commence par commander. Rien n est jamais seme par la base.
//
//  ⑦ UNE PIECE TROUVEE NE SE DEFAIT JAMAIS. Le staging porte la campagne des
//    quatorze jours. Ce lot n a le droit de retirer, d archiver ou de rendre
//    que ce qu il a FABRIQUE LUI-MEME, et il doit pouvoir le prouver ligne par
//    ligne. Deux gestes n avaient aucune preuve de ce genre, et sont refaits :
//      · « 🗑 löschen » d une piece MEDICALE reprenait la carte trouvee qui
//        portait l echeance d essai. Le formulaire medical n offre AUCUN champ
//        libre (Mitarbeiter, Dokumenttyp, Ausgestellt am, Ablaufdatum) : la
//        seule marque possible est l ECHEANCE. Le geste choisit donc, dans une
//        serie connue (07 au 31 octobre 2028), la premiere echeance que
//        PERSONNE ne porte encore, depose SA carte dessus, et ne clique 🗑 que
//        sur celle-la. Si la serie entiere est prise, il rend BLOCKED : une
//        piece medicale trouvee ne se supprime pas, jamais, pour aucune preuve.
//      · « ＋ Verpflegung » ecrit un vrai montant sur un vrai chantier du
//        cahier (kategorie verpflegung, direkt, rentabilite du Statistiker).
//        Le geste ne peut pas s en passer : c est la fonction meme. Il le pose
//        donc sous un montant propre a CE lauf (0,11 a 0,99 €), le relit, PUIS
//        LE RETIRE — sur tous les chemins de sortie, FAIL compris. Si le
//        retrait echoue, le verdict le dit en toutes lettres au lieu de rendre
//        un PASS qui laisserait de l argent derriere lui.
//
//  ⑧ UNE LISTE TRIEE PAR DATE REND LA PIECE DU PREMIER LAUF. Les Kosten et les
//    Bestellungen se trient `localeCompare` sur `datum`, et tous les laufs
//    ecrivent le meme jour : `zeilen[0]` est la ligne du PREMIER passage, pas
//    celle qu on vient de poser. La mesure devenait vraie AVANT le geste. Tout
//    ce que ce lot pose et relit porte donc `LAUF`, un jeton pris a l horloge
//    au chargement du module : suffixe de la designation pour la Kostenposition,
//    nom du Lieferant pour la Bestellung, montant pour la Verpflegung. La
//    relecture cherche CE jeton, jamais le nom de famille de la piece.
//
//  ⑨ CE QUE CE LOT LAISSE DERRIERE LUI, EXACTEMENT. Il faut le lire comme une
//    dette, pas comme une propriete :
//      · une Kostenposition « VT2609-BE Ausbildung … #<lauf> » de 12,34 €,
//        globale (aucun chantier, aucun vehicule), datee du jour du lauf ;
//      · un article PSA « VT2609-BE Schutzhandschuhe » et un « VT2609-BE
//        Warnweste », et les Bestellungen posees sur eux (Lieferant
//        « VT2609-BE Lieferant <lauf> ») ;
//      · une piece medicale sur M15 par lauf, d echeance en octobre 2027 pour
//        « hochladen » ; et, pour « löschen », une piece d octobre 2028
//        aussitot archivee. Ces deux-la ne portent AUCUNE marque de texte :
//        le formulaire n en offre pas. C est leur ECHEANCE qui les nomme, et
//        c est par elle que le pupitre les retrouvera.
//      · une saisie telephonique par lauf, hors des quatorze jours (16.11.2026).
//    Aucune Schicht, aucun jour de paie, aucune rentabilite de chantier du
//    cahier n est deplacee de façon durable : la seule ecriture qui touchait la
//    rentabilite (Verpflegung) est reprise avant la fin du geste.
// ============================================================
import {
  warten, tagLabelsVon, hatBetrag, zahl, eur,
  maName, baustelleName, schreibungenAbwarten,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";

// ---------- les pieces que ce lot pose, toutes marquees ----------
const MARKE = "VT2609-BE";

/** LE JETON DE CE LAUF (point ⑧ de l en-tete). Il est pris une fois, au
 *  chargement du module, a l horloge du poste — jamais a celle de la page, que
 *  la campagne deplace. Tout ce que ce lot pose et doit RELIRE le porte :
 *  sans lui, la relecture d une liste triee par date rend la piece du premier
 *  lauf et la mesure est vraie avant meme le geste. */
const LAUF = String(Date.now()).slice(-9);

const KOST_BEZ = `${MARKE} Ausbildung (Kostenposition)`;
const KOST_BEZ_LAUF = `${KOST_BEZ} #${LAUF}`;        // ce que CE lauf ecrit et relit
const KOST_BETRAG = 12.34;
const KORB_BEZ = `${MARKE} Kostenposition zum Entfernen`;
const KORB_BETRAG = 9.99;
/** Le montant de Verpflegung est la SEULE marque possible de cette ligne : sa
 *  designation (« Verpflegung <chantier> ») est fabriquee par l app, pas par
 *  nous. Il tient sous l euro, et il est propre a ce lauf — c est par lui que
 *  le geste retrouve SA position pour la reprendre. */
const VPF_BETRAG = Number((0.11 + (Number(LAUF) % 89) / 100).toFixed(2));
const VPF_CENT = VPF_BETRAG.toFixed(2).replace(".", ",");  // « 0,47 », tel que l ecrit euro()
const ART_KORB = `${MARKE} Schutzhandschuhe`;        // l article du geste « corbeille »
const ART_LIEFER = `${MARKE} Warnweste`;             // l article du geste « livraison »
const LIEFERANT = `${MARKE} Lieferant ${LAUF}`;      // la marque de la commande de CE lauf
const BEST_BETRAG = 55.5;                            // la commande simple
const LIEFER_MENGE = 5;
const LIEFER_BETRAG = 99;
const MED_MA = "m15";                                // le porteur des pieces medicales d essai

/** LES DEUX SERIES D ECHEANCES D ESSAI (point ⑦). Le formulaire medical n offre
 *  aucun champ libre : l echeance est la seule marque qu une piece puisse
 *  porter. Les gestes prennent dans leur serie la premiere date que PERSONNE ne
 *  porte encore ; quand la serie est epuisee, ils rendent BLOCKED plutot que de
 *  reprendre une carte trouvee. Vingt-cinq jours d octobre : la borne est aussi
 *  un signal au pupitre (« viens ramasser les pieces d essai de M15 »). */
const ablaufReihe = (jahr) => Array.from({ length: 25 }, (_, i) => `${jahr}-10-${String(7 + i).padStart(2, "0")}`);
const MED_REIHE_LESEN = ablaufReihe(2027);           // les pieces qu on depose et qu on ouvre
const MED_REIHE_LOESCHEN = ablaufReihe(2028);        // la piece qu on retire (elle part a l archive)
const ABW_MA = "m15";
const ABW_START = "2026-11-16";                      // hors des quatorze jours du cahier

// Les pictogrammes de section : le seul nom qu aucune traduction ne touche.
const Z_KOSTEN = { zeichen: "💶" };
const Z_KOSTEN_FORM = { zeichen: "💶", inneres: ".kf-item.blau" };
const Z_MED = { zeichen: "🔒" };
const Z_MED_FORM = { zeichen: "🔒", inneres: ".kf-item.blau" };
const Z_PROTOKOLL = { zeichen: "📋" };
const Z_RADAR = { zeichen: "⚠" };
const Z_BESTAND = { zeichen: "🦺" };
const Z_BESTAND_FORM = { zeichen: "🦺", inneres: ".kf-item.blau" };
const Z_BESTELL = { zeichen: "🛒" };
const Z_BESTELL_FORM = { zeichen: "🛒", inneres: ".kf-item.blau" };
const Z_TELEFON = { zeichen: "☎" };
// L Unterlagenkasten (ecran « Dokumente & Scheine ») : son titre est
// `tt("UNTERLAGENKASTEN — JE MITARBEITER")`, donc traduit ; son pictogramme,
// non (VerwaltungBereich.jsx l.241). C est la que l archive se lit.
const Z_KASTEN = { zeichen: "🗄️" };

// ============================================================
//  L OUTIL : UN SEUL POINT D ENTREE DANS LA PAGE.
//
//  Toutes les mesures et tous les gestes passent par `op()`. Ecrire dix
//  `page.evaluate` recopiant chacun son resolveur de section, c est dix
//  occasions de les ecrire differemment ; la maison a deja paye ce prix
//  ailleurs (RueckwegKnopf, en tete de son fichier). Un seul aiguillage, lu
//  une fois, et chaque commande nomme ce qu elle n a pas trouve.
// ============================================================
function op(page, b) {
  return page.evaluate((b) => {
    const N = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };

    /** La racine d une commande : un selecteur CSS, ou la section reperee par
     *  le pictogramme de son en-tete (`.sec-n`), eventuellement restreinte a
     *  un descendant (`inneres`). */
    // Un pictogramme peut porter un selecteur de variante (U+FE0F : « 🗄️ »
    // contre « 🗄 ») selon la police et le systeme. Il se compare sans lui.
    const Z = (s) => N(s).replace(/️/g, "");
    const wurzel = (spec) => {
      const s = spec || {};
      if (s.sel) return document.querySelector(s.sel);
      const sections = [...document.querySelectorAll("section.sec")];
      const sec = sections.find((x) => {
        const z = x.querySelector(".sec-n");
        const t = x.querySelector(".sec-t");
        if (s.zeichen && Z(z && z.innerText) === Z(s.zeichen)) return true;
        if (s.titel && N(t && t.innerText).toUpperCase().includes(String(s.titel).toUpperCase())) return true;
        return false;
      });
      if (!sec) return null;
      return s.inneres ? sec.querySelector(s.inneres) : sec;
    };

    const sektionsListe = () => [...document.querySelectorAll("section.sec")].map((x) => ({
      zeichen: N((x.querySelector(".sec-n") || {}).innerText),
      titel: N((x.querySelector(".sec-t") || {}).innerText).slice(0, 60),
    })).slice(0, 40);

    /** Les pastilles d un element : leur CLASSE porte le statut, pas leur mot. */
    const chipsVon = (e) => [...e.querySelectorAll(".kf-chip")].map((c) => ({
      klasse: N(c.className).replace(/^kf-chip\s*/, "").replace(/\s*tnum\s*/, " ").trim(),
      text: N(c.innerText).slice(0, 60),
    }));

    const zeileVon = (e) => ({
      text: N(e.innerText).slice(0, 320),
      // L IDENTITE de la ligne quand le magasin la donne : la carte du
      // Papierkorb porte `data-papierkorb`, celle de l archive `data-archiv`.
      // Un identifiant ne se traduit pas, ne se trie pas et ne se confond pas
      // avec la carte voisine du meme type — c est par lui qu on prouve qu une
      // piece NEUVE est arrivee la, et non qu il y en avait deja une.
      datenId: e.getAttribute ? (e.getAttribute("data-archiv") || e.getAttribute("data-papierkorb") || null) : null,
      // Le titre de la ligne : le nom de la carte (`.kf-item-t`) ou la première
      // cellule. C est lui qui nomme la pièce quand le reste de la ligne
      // porte des pastilles et des boutons.
      titel: N(((e.querySelector(".kf-item-t") || e.querySelector("td") || {}).innerText) || "")
        .replace(/^[^\p{L}\p{N}]+/u, "").slice(0, 80),
      knoepfe: [...e.querySelectorAll("button")].filter(sichtbar).map((b2) => N(b2.innerText).slice(0, 40)),
      testids: [...e.querySelectorAll("[data-testid]")].map((b2) => b2.getAttribute("data-testid")),
      chips: chipsVon(e),
      statusChip: (() => {
        const td = [...e.querySelectorAll("td")].find((x) => x.querySelector(".kf-chip"));
        const alle = [...e.querySelectorAll("td .kf-chip")];
        const c = alle.length ? alle[alle.length - 1] : (td ? td.querySelector(".kf-chip") : null);
        return c ? { klasse: N(c.className).replace(/^kf-chip\s*/, "").trim(), text: N(c.innerText) } : null;
      })(),
    });

    const zeilenVon = (w, sel) => [...w.querySelectorAll(sel || "tbody tr")].filter(sichtbar);

    /** LE FILTRE D UNE LIGNE : le texte principal, ET les temoins qu on exige
     *  EN PLUS. Une cible choisie sur deux criteres doit se relire sur les
     *  deux : chercher « l echeance seule » dans une liste qui rend les pieces
     *  de TOUS les salaries tient un geste rouge pour la carte d un voisin. */
    const passt = (e, treffer, auch) => {
      const t = N(e.innerText);
      if (treffer && !t.includes(treffer)) return false;
      return (auch || []).every((a) => t.includes(a));
    };

    /** Le clic vise la FEUILLE, jamais l emballage, et jamais un bouton ferme. */
    const klickFeuille = (kandidaten) => {
      const feuilles = kandidaten.filter((e) => !kandidaten.some((o) => o !== e && e.contains(o)));
      const el = (feuilles.length ? feuilles : kandidaten)
        .sort((a, c) => N(a.innerText).length - N(c.innerText).length)[0];
      if (!el) return null;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const r = el.getBoundingClientRect();
      // Un element hors de la fenetre reste « clique » sans effet : on mesure
      // ou tombe le clic avant de conclure quoi que ce soit.
      el.click();
      return { text: N(el.innerText).slice(0, 60), rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
    };

    const boutons = (w) => [...w.querySelectorAll("button, a[role=button], .linkbtn")]
      .filter((e) => sichtbar(e) && !(e.disabled || e.getAttribute("aria-disabled") === "true"));

    const setzeWert = (el, wert) => {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      if (el.tagName === "SELECT") {
        const opts = [...el.options];
        const o = opts.find((x) => N(x.text) === N(wert))
          || opts.find((x) => N(x.text).toLowerCase().includes(String(wert).toLowerCase()))
          || opts.find((x) => x.value === String(wert));
        if (!o) return { ok: false, grund: `option « ${wert} » absente`, offert: opts.map((x) => N(x.text)).slice(0, 20) };
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, o.value);
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, gewaehlt: N(o.text) };
      }
      if (el.type === "checkbox" || el.type === "radio") {
        if (!!el.checked !== !!wert) el.click();
        return { ok: true, gewaehlt: !!el.checked };
      }
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, gelesen: el.value };
    };

    const frageBox = () => document.querySelector(".frage-box");

    switch (b.op) {
      // ---------- lectures ----------
      case "sektionen":
        return sektionsListe();

      case "sektion": {
        const w = wurzel(b.spec);
        if (!w) return { da: false, sektionen: sektionsListe() };
        return { da: true, titel: N((w.querySelector(".sec-t") || {}).innerText), text: N(w.innerText).slice(0, b.max || 2000) };
      }

      case "zeilen": {
        const w = wurzel(b.spec);
        if (!w) return { da: false, grund: "section absente", sektionen: sektionsListe() };
        let zs = zeilenVon(w, b.zeilenSel);
        // Le compte se fait DANS la page, avant toute troncature : `n` est le
        // nombre reel de lignes qui repondent, `zeilen` n en est qu un extrait.
        // Compter sur un extrait ferait lire une absence la ou la liste est
        // seulement plus longue que le plafond.
        if (b.treffer || (b.auch || []).length) zs = zs.filter((e) => passt(e, b.treffer, b.auch));
        return { da: true, n: zs.length, zeilen: zs.map(zeileVon).slice(0, b.max || 12) };
      }

      case "labels": {
        const w = wurzel(b.spec);
        if (!w) return { da: false };
        return {
          da: true,
          labels: [...w.querySelectorAll("label")].map((l) => N(l.innerText).slice(0, 48)),
          felder: [...w.querySelectorAll("input, textarea, select")].filter(sichtbar).length,
          knoepfe: boutons(w).map((x) => N(x.innerText).slice(0, 40)),
          gesperrt: [...w.querySelectorAll("button")].filter((x) => x.disabled)
            .map((x) => ({ text: N(x.innerText).slice(0, 40), titel: N(x.getAttribute("title")) })),
        };
      }

      case "frageLesen": {
        const f = frageBox();
        if (!f) return { da: false };
        const wortB = [...f.querySelectorAll(".frage-lbl b")].map((x) => N(x.innerText)).filter(Boolean);
        const ok = f.querySelector(".m-actions button.btn-prim");
        return {
          da: true, text: N(f.innerText).slice(0, 700),
          wort: wortB[0] || null,
          hatEingabe: !!f.querySelector(".frage-voll"),
          knoepfe: [...f.querySelectorAll(".m-actions button")].map((x) => N(x.innerText)),
          okOffen: !!ok && !ok.disabled,
        };
      }

      case "toasts":
        return [...document.querySelectorAll('[data-testid="toast"]')]
          .map((t) => ({ text: N(t.innerText).slice(0, 200), typ: t.getAttribute("data-typ") || "" }));

      // ---------- gestes ----------
      case "knopf": {
        const w = wurzel(b.spec);
        if (!w) return { ok: false, grund: "section absente", sektionen: sektionsListe() };
        const tous = boutons(w);
        const kand = tous.filter((e) => (b.genau ? N(e.innerText) === b.txt : N(e.innerText).includes(b.txt)));
        const r = klickFeuille(kand);
        if (!r) return { ok: false, grund: `aucun bouton actif « ${b.txt} »`, gesehen: tous.map((x) => N(x.innerText).slice(0, 40)).slice(0, 30) };
        return { ok: true, ...r };
      }

      case "zeileKnopf": {
        const w = wurzel(b.spec);
        if (!w) return { ok: false, grund: "section absente", sektionen: sektionsListe() };
        let zs = zeilenVon(w, b.zeilenSel).filter((e) => passt(e, b.treffer, b.auch));
        if (!zs.length) return { ok: false, grund: `aucune ligne ne porte « ${[b.treffer, ...(b.auch || [])].filter(Boolean).join(" » et « ")} »`, gesehen: zeilenVon(w, b.zeilenSel).map((e) => N(e.innerText).slice(0, 90)).slice(0, 12) };
        // Deux corbeilles voisines peuvent porter le même nom d article (celle
        // des PSA-Artikel et celle des Bestellungen) : quand la cible se nomme
        // par son `data-testid`, seules les lignes qui le portent comptent.
        if (b.testidPraefix && zs.length > 1) {
          const mitId = zs.filter((e) => [...e.querySelectorAll("[data-testid]")]
            .some((x) => String(x.getAttribute("data-testid") || "").startsWith(b.testidPraefix)));
          if (mitId.length) zs = mitId;
        }
        if (zs.length > 1 && !b.mehrfachOk) return { ok: false, grund: `${zs.length} lignes portent « ${[b.treffer, ...(b.auch || [])].filter(Boolean).join(" » et « ")} » : la cible n est pas unique`, gesehen: zs.map((e) => N(e.innerText).slice(0, 90)) };
        const z = zs[0];
        const tous = boutons(z);
        const kand = b.testidPraefix
          ? tous.filter((e) => String(e.getAttribute("data-testid") || "").startsWith(b.testidPraefix))
          : tous.filter((e) => (b.genau ? N(e.innerText) === b.txt : N(e.innerText).includes(b.txt)));
        const r = klickFeuille(kand);
        if (!r) return { ok: false, grund: `la ligne n offre pas « ${b.testidPraefix || b.txt} »`, knoepfe: tous.map((x) => N(x.innerText).slice(0, 40)), testids: tous.map((x) => x.getAttribute("data-testid")).filter(Boolean), zeile: N(z.innerText).slice(0, 200) };
        return { ok: true, ...r, zeile: N(z.innerText).slice(0, 200) };
      }

      case "feld": {
        const w = wurzel(b.spec);
        if (!w) return { ok: false, grund: "formulaire absent", sektionen: sektionsListe() };
        const labs = [...w.querySelectorAll("label")];
        const lab = labs.find((l) => N(l.innerText).toLowerCase().startsWith(String(b.label).toLowerCase()));
        let el = lab ? lab.querySelector("input, textarea, select") : null;
        let wegen = "label";
        if (!el && b.nth != null) {
          // La langue de l ecran n est pas toujours l allemand : quand le
          // libelle ne repond pas, on prend le champ a SA PLACE dans le
          // formulaire, et on le DIT.
          el = [...w.querySelectorAll("input, textarea, select")].filter(sichtbar)[b.nth] || null;
          wegen = "position";
        }
        if (!el) return { ok: false, grund: `champ « ${b.label} » absent`, labels: labs.map((l) => N(l.innerText).slice(0, 48)) };
        return { ...setzeWert(el, b.wert), wegen };
      }

      case "feldSel": {
        const w = wurzel(b.spec);
        if (!w) return { ok: false, grund: "section absente" };
        const el = [...w.querySelectorAll(b.sel)].filter(sichtbar)[b.nth || 0];
        if (!el) return { ok: false, grund: `aucun champ « ${b.sel} » dans la section` };
        return setzeWert(el, b.wert);
      }

      case "detailsAuf": {
        const w = wurzel(b.spec) || document;
        const ds = [...w.querySelectorAll("details")];
        const ziel = b.treffer ? ds.filter((d) => N((d.querySelector("summary") || {}).innerText).includes(b.treffer)) : ds;
        for (const d of ziel) d.open = true;
        return { n: ziel.length, summaries: ds.map((d) => N((d.querySelector("summary") || {}).innerText).slice(0, 80)) };
      }

      case "frageGrund": {
        const f = frageBox();
        if (!f) return { ok: false, grund: "aucune boîte de question n est ouverte" };
        const el = f.querySelector(".frage-voll");
        if (!el) return { ok: false, grund: "la boîte n offre pas de champ (.frage-voll)", text: N(f.innerText).slice(0, 300) };
        setzeWert(el, b.wert);
        return { ok: true, gelesen: el.value };
      }

      case "frageWort": {
        const f = frageBox();
        if (!f) return { ok: false, grund: "aucune boîte de question n est ouverte" };
        const wortB = [...f.querySelectorAll(".frage-lbl b")].map((x) => N(x.innerText)).filter(Boolean)[0];
        if (!wortB) return { ok: false, grund: "la boîte ne demande aucun mot de sécurité", text: N(f.innerText).slice(0, 300) };
        const el = f.querySelector(".frage-voll");
        if (!el) return { ok: false, grund: "la boîte demande un mot mais n offre aucun champ" };
        setzeWert(el, wortB);
        return { ok: true, wort: wortB, gelesen: el.value };
      }

      case "frageOk": {
        const f = frageBox();
        if (!f) return { ok: false, grund: "aucune boîte de question n est ouverte" };
        const btn = f.querySelector(".m-actions button.btn-prim");
        if (!btn) return { ok: false, grund: "la boîte n offre pas de bouton de validation" };
        if (btn.disabled) return { ok: false, grund: `le bouton de validation reste fermé : ${N(btn.getAttribute("title")) || "sans motif affiché"}`, text: N(f.innerText).slice(0, 300) };
        btn.scrollIntoView({ block: "center", behavior: "instant" });
        btn.click();
        return { ok: true, label: N(btn.innerText) };
      }

      case "frageAbbrechen": {
        const f = frageBox();
        if (!f) return { ok: false, grund: "aucune boîte ouverte" };
        const btn = f.querySelector(".m-actions button.btn-ghost");
        if (btn) btn.click();
        return { ok: !!btn };
      }

      // ---------- le bloc « Verpflegung je Baustelle », qui n a pas de <label> ----------
      case "vpfZeilen":
        return [...document.querySelectorAll(".kos-vpf-z")].map((z) => {
          const chip = z.querySelector(".kf-chip");
          const inp = z.querySelector("input");
          return {
            name: N((z.querySelector(".kos-vpf-n") || {}).innerText),
            chip: chip ? N(chip.innerText) : null,
            wert: inp ? inp.value : null,
          };
        });

      case "vpfSetzen": {
        const z = [...document.querySelectorAll(".kos-vpf-z")]
          .find((x) => N((x.querySelector(".kos-vpf-n") || {}).innerText) === b.name);
        if (!z) return { ok: false, grund: `aucune ligne de chantier « ${b.name} »` };
        const inp = z.querySelector("input");
        if (!inp) return { ok: false, grund: "la ligne n offre pas de champ de montant" };
        return setzeWert(inp, b.wert);
      }

      case "vpfKnopf": {
        const z = [...document.querySelectorAll(".kos-vpf-z")]
          .find((x) => N((x.querySelector(".kos-vpf-n") || {}).innerText) === b.name);
        if (!z) return { ok: false, grund: `aucune ligne de chantier « ${b.name} »` };
        const kand = [...z.querySelectorAll("button")].filter((e) => sichtbar(e) && !e.disabled);
        const r = klickFeuille(kand);
        return r ? { ok: true, ...r } : { ok: false, grund: "la ligne n offre aucun bouton actif" };
      }

      // ---------- l ecran Anträge (legacy) ----------
      case "antragZeilen": {
        const zs = [...document.querySelectorAll(".antrag-row")];
        const ziel = b.treffer ? zs.filter((z) => N(z.innerText).includes(b.treffer)) : zs;
        return {
          n_gesamt: zs.length,
          n: ziel.length,
          zeilen: ziel.slice(0, 6).map((z) => {
            const sec = z.closest("section.sec");
            return {
              text: N(z.innerText).slice(0, 300),
              gruppeZeichen: sec ? N((sec.querySelector(".sec-n") || {}).innerText) : null,
              gruppeTitel: sec ? N((sec.querySelector(".sec-t") || {}).innerText) : null,
            };
          }),
          gruppen: [...document.querySelectorAll("section.sec")]
            .filter((s) => s.querySelector(".antrag-row") || /\(\d+\)\s*$/.test(N((s.querySelector(".sec-t") || {}).innerText)))
            .map((s) => ({ zeichen: N((s.querySelector(".sec-n") || {}).innerText), titel: N((s.querySelector(".sec-t") || {}).innerText) }))
            .slice(0, 10),
        };
      }

      default:
        return { ok: false, grund: `commande inconnue « ${b.op} »` };
    }
  }, b);
}

// ---------- les petits noms, pour que les gestes se lisent ----------
const sektion = (page, spec, max) => op(page, { op: "sektion", spec, max });
const sektionen = (page) => op(page, { op: "sektionen" });
const zeilen = (page, spec, treffer, zeilenSel, max, auch) => op(page, { op: "zeilen", spec, treffer, zeilenSel, max, auch });
const knopf = (page, spec, txt, extra) => op(page, { op: "knopf", spec, txt, ...(extra || {}) });
const zeileKnopf = (page, spec, treffer, txt, extra) => op(page, { op: "zeileKnopf", spec, treffer, txt, ...(extra || {}) });
const feld = (page, spec, label, wert, nth) => op(page, { op: "feld", spec, label, wert, nth });
const labels = (page, spec) => op(page, { op: "labels", spec });
const detailsAuf = (page, spec, treffer) => op(page, { op: "detailsAuf", spec, treffer });
const frageLesen = (page) => op(page, { op: "frageLesen" });
const frageOk = (page) => op(page, { op: "frageOk" });
const toasts = (page) => op(page, { op: "toasts" });

/** Repond a la `frage()` de la maison : le motif d abord, la validation ensuite.
 *  Un motif obligatoire laisse le bouton FERME tant qu il est vide ; le refus
 *  nomme alors ce qui manque, au lieu de dire « rien ne s est passé ». */
async function frageMitGrund(page, grund) {
  const box = await frageLesen(page);
  if (!box.da) return { ok: false, grund: "aucune boîte de question ne s est ouverte après le clic" };
  const pose = await op(page, { op: "frageGrund", wert: grund });
  if (!pose.ok) return { ok: false, grund: pose.grund, box };
  await warten(250);
  const ok = await frageOk(page);
  return { ok: ok.ok, grund: ok.grund || "", box, okLabel: ok.label };
}

/** Repond a une `frage()` protegee par un MOT a retaper (« LÖSCHEN »). Le mot
 *  se LIT dans la boite : il est traduit avec elle (« SİL » en turc). */
async function frageMitWort(page) {
  const box = await frageLesen(page);
  if (!box.da) return { ok: false, grund: "aucune boîte de question ne s est ouverte après le clic" };
  const pose = await op(page, { op: "frageWort" });
  if (!pose.ok) return { ok: false, grund: pose.grund, box };
  await warten(250);
  const ok = await frageOk(page);
  return { ok: ok.ok, grund: ok.grund || "", box, wort: pose.wort };
}

/** Attend un FAIT, jamais une duree : `lire()` doit rendre une valeur vraie.
 *  Le temps reellement attendu fait partie de la preuve. */
async function bisFakt(lire, sekunden = 30, pas = 800) {
  const t0 = Date.now();
  for (;;) {
    let w = null;
    try { w = await lire(); } catch { w = null; }
    if (w) return { ok: true, wert: w, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert: w, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** Atteint un ecran par le menu lateral, PUIS attend que sa section se rende.
 *  Une navigation pendant une lecture tue la mesure : on ne mesure rien tant
 *  que la page n est pas posee. */
async function zumSchirm(page, o, gruppe, eintrag, spec) {
  const n = await naviZu(page, o, gruppe, eintrag);
  if (!n.ok) return { ok: false, grund: `écran « ${eintrag} » hors d atteinte : ${n.grund || "entrée active : " + n.aktiv}` };
  const da = await bisFakt(async () => ((await sektion(page, spec, 1)).da ? true : null), 25, 600);
  if (!da.ok) return { ok: false, grund: `« ${eintrag} » est l entrée active, mais sa section ${spec.zeichen || spec.titel} ne se rend pas en 25 s`, sektionen: await sektionen(page) };
  return { ok: true, sekunden: da.sekunden };
}

/** Les deux graphies de date que cet ecran peut ecrire (l annee y tient sur
 *  DEUX chiffres : `dateLabel`, lib/dates.js). */
const datumDrin = (txt, iso) => tagLabelsVon(iso).some((l) => String(txt || "").includes(l));

/** Le texte d une ligne (ou null) : ce que la liste redit apres le geste.
 *
 *  ATTENTION, ET C EST LE PIEGE DE TOUT CE LOT : cette fonction rend la
 *  PREMIERE ligne qui repond, et les deux grandes listes de l ecran (Kosten,
 *  Bestellungen) se trient par date decroissante. Tous les laufs ecrivant le
 *  meme jour, la premiere ligne est celle du PREMIER passage. Elle ne sert
 *  donc qu a deux choses : chercher une piece dont on sait qu elle est UNIQUE
 *  (le jeton `LAUF` la rend telle), ou constater une presence dont l identite
 *  n entre pas dans le verdict. Jamais a prouver qu on vient d ecrire. */
async function zeileSuchen(page, spec, treffer, zeilenSel, auch) {
  const r = await zeilen(page, spec, treffer, zeilenSel, 12, auch);
  return r.da && r.n ? r.zeilen[0] : null;
}

// ============================================================
//  LES PIECES D APPUI : elles se FABRIQUENT a l ecran, jamais par la base.
// ============================================================

/** Ouvre le formulaire « ＋ Kostenposition », le remplit, l enregistre, et rend
 *  la ligne relue dans le tableau (ou null). Sert a la saisie ET aux deux
 *  gestes qui ont besoin d une position a eux. */
async function kostenAnlegen(page, { bezeichnung, betrag, datum }) {
  const spur = { bezeichnung, betrag };
  const ouvre = await knopf(page, Z_KOSTEN, "Kostenposition");
  if (!ouvre.ok) return { ok: false, grund: `l écran n offre pas « ＋ Kostenposition » : ${ouvre.grund}`, spur, gesehen: ouvre.gesehen };
  await warten(700);
  spur.formular = await labels(page, Z_KOSTEN_FORM);
  // LES DEUX LISTES DEROULANTES PRENNENT LEUR VALEUR, PAS LEUR LIBELLE. Les
  // options s ecrivent `tt(kostenKategorieLabel(k))` et `tt(verteilungLabel(v))` :
  // « Ausbildung » et « Direkt (Baustelle/global) » n existent qu en allemand,
  // et le dernier repli de `setzeWert` (`option.value`) ne rattrape rien quand
  // on lui a passe un libelle. Les valeurs, elles, sont « ausbildung » et
  // « direkt » dans les six langues (logic.js, KOSTEN_KATEGORIEN/_VERTEILUNG).
  spur.felder = {
    kategorie: await feld(page, Z_KOSTEN_FORM, "Kategorie", "ausbildung", 0),
    bezeichnung: await feld(page, Z_KOSTEN_FORM, "Bezeichnung", bezeichnung, 1),
    betrag: await feld(page, Z_KOSTEN_FORM, "Betrag", String(betrag), 2),
    datum: await feld(page, Z_KOSTEN_FORM, "Datum", datum, 3),
    verteilung: await feld(page, Z_KOSTEN_FORM, "Verteilung", "direkt", 4),
  };
  spur.gewaehlt = { kategorie: spur.felder.kategorie.gewaehlt || null, verteilung: spur.felder.verteilung.gewaehlt || null };
  const fehlt = Object.entries(spur.felder).filter(([, v]) => !v.ok).map(([k, v]) => `${k} (${v.grund})`);
  if (fehlt.length) return { ok: false, grund: `le formulaire de coût n a pas reçu : ${fehlt.join(" ; ")}`, spur };
  await warten(300);
  const speichern = await knopf(page, Z_KOSTEN_FORM, "Speichern");
  if (!speichern.ok) return { ok: false, grund: `le formulaire n offre pas « Speichern » : ${speichern.grund}`, spur };
  const attente = await bisFakt(() => zeileSuchen(page, Z_KOSTEN, bezeichnung), 45);
  spur.sekunden = attente.sekunden;
  spur.toasts = await toasts(page);
  if (!attente.ok) return { ok: false, grund: `la ligne « ${bezeichnung} » ne se relit pas dans le tableau des coûts après ${attente.sekunden} s`, spur };
  return { ok: true, zeile: attente.wert, spur };
}

/** REPREND LA POSITION DE VERPFLEGUNG QUE CE GESTE VIENT DE POSER.
 *
 *  POURQUOI CE RETRAIT EXISTE. `vpfSpeichern` (VerwaltungBereich.jsx l.1590)
 *  ecrit une vraie Kostenposition, kategorie « verpflegung », verteilung
 *  « direkt », SUR UN CHANTIER DU CAHIER : l argent entre dans la rentabilite
 *  que le Statistiker calcule, et chaque rejeu en rajoutait. La designation
 *  (« Verpflegung <chantier> ») est fabriquee par l app : le lot ne peut pas y
 *  glisser sa marque, et la date est `heuteIso()`, pas `g.tag`.
 *
 *  COMMENT LA CIBLE EST SURE. On exige le chantier ET le montant du lauf, et
 *  `zeileKnopf` refuse de lui-meme une cible non unique. Si deux lignes
 *  repondent — un rejeu tombe sur le meme centime — la recette ne touche a
 *  RIEN et le dit : mieux vaut un residu nomme qu une ligne d argent trouvee
 *  qui part a la corbeille. */
async function verpflegungZuruecknehmen(page, name) {
  const treffer = `Verpflegung ${name}`;
  // Rien a reprendre, rien a dire : quand la porte a refuse (montant vide,
  // erreur de la maison), le tableau ne porte aucune ligne au montant du lauf.
  // On l ecrit APRES avoir laissé les ecritures en vol se poser, sinon une
  // absence lue trop tot ferait sortir la sonde en laissant la piece arriver.
  const vorher = await zeilen(page, Z_KOSTEN, treffer, null, 6, [VPF_CENT]);
  if (vorher.da && vorher.n === 0) return { ok: true, nichts: true, grund: "" };
  const klick = await zeileKnopf(page, Z_KOSTEN, treffer, "🗑", { auch: [VPF_CENT] });
  if (!klick.ok) return { ok: false, klick, grund: `la ligne « ${treffer} · ${VPF_CENT} € » ne se laisse pas viser : ${klick.grund}` };
  await warten(700);
  const antwort = await frageMitGrund(page, `${MARKE} reprise de la position posée par la sonde (verwaltung-verpflegung-baustelle, lauf ${LAUF})`);
  if (!antwort.ok) return { ok: false, box: antwort.box, grund: `la question du retrait n a pas abouti : ${antwort.grund}` };
  const weg = await bisFakt(async () => {
    const r = await zeilen(page, Z_KOSTEN, treffer, null, 6, [VPF_CENT]);
    return r.da && r.n === 0 ? true : null;
  }, 45);
  return weg.ok
    ? { ok: true, sekunden: weg.sekunden }
    : { ok: false, sekunden: weg.sekunden, grund: `la position est encore au tableau ${weg.sekunden} s après le retrait confirmé` };
}

/** L article PSA `name` existe-t-il au stock ? Sinon on le cree a l ecran. */
async function psaArtikelSichern(page, name, { bestand, mindest }) {
  const da = await zeileSuchen(page, Z_BESTAND, name);
  if (da) return { ok: true, zeile: da, schon_da: true };
  const ouvre = await knopf(page, Z_BESTAND, "PSA-Artikel");
  if (!ouvre.ok) return { ok: false, grund: `l écran n offre pas « ＋ PSA-Artikel » : ${ouvre.grund}`, gesehen: ouvre.gesehen };
  await warten(700);
  const form = await labels(page, Z_BESTAND_FORM);
  const felder = {
    bezeichnung: await feld(page, Z_BESTAND_FORM, "Bezeichnung", name, 0),
    groesse: await feld(page, Z_BESTAND_FORM, "Größe", "L", 1),
    einheit: await feld(page, Z_BESTAND_FORM, "Einheit", "Stück", 2),
    bestand: await feld(page, Z_BESTAND_FORM, "Bestand", String(bestand), 3),
    mindest: mindest == null ? { ok: true, gelesen: "" } : await feld(page, Z_BESTAND_FORM, "Mindestbestand", String(mindest), 4),
  };
  const fehlt = Object.entries(felder).filter(([, v]) => !v.ok).map(([k, v]) => `${k} (${v.grund})`);
  if (fehlt.length) return { ok: false, grund: `le formulaire d article n a pas reçu : ${fehlt.join(" ; ")}`, form, felder };
  await warten(300);
  const speichern = await knopf(page, Z_BESTAND_FORM, "Speichern");
  if (!speichern.ok) return { ok: false, grund: `le formulaire d article n offre pas « Speichern » : ${speichern.grund}`, form };
  const attente = await bisFakt(() => zeileSuchen(page, Z_BESTAND, name), 45);
  if (!attente.ok) return { ok: false, grund: `l article « ${name} » ne se relit pas au stock après ${attente.sekunden} s`, form, felder, toasts: await toasts(page) };
  return { ok: true, zeile: attente.wert, sekunden: attente.sekunden, form, felder };
}

/** Le nombre nu d une cellule de stock (« 8 Stück » → 8). */
const bestandVon = (zeile) => {
  const m = String((zeile && zeile.text) || "").match(/(\d+)\s*(Stück|Paar|St\.)/);
  return m ? Number(m[1]) : null;
};

/** Ouvre le formulaire de commande, le remplit, l enregistre, et rend la ligne. */
async function bestellungAnlegen(page, { artikel, menge, lieferant, betrag, datum }) {
  const ouvre = await knopf(page, Z_BESTELL, "Bestellung");
  if (!ouvre.ok) return { ok: false, grund: `l écran n offre pas « ＋ Bestellung » : ${ouvre.grund}`, gesehen: ouvre.gesehen };
  await warten(700);
  const form = await labels(page, Z_BESTELL_FORM);
  // Le formulaire de commande et celui de l article sont DEUX boîtes bleues sur
  // le même écran : on vérifie qu on tient bien celle qui porte « Menge » avant
  // d y écrire quoi que ce soit.
  const nachMenge = (form.labels || []).some((l) => l.toLowerCase().startsWith("menge"));
  if (!nachMenge && (form.felder || 0) < 6)
    return { ok: false, grund: `la boîte ouverte sous 🛒 ne ressemble pas au formulaire de commande : ${form.felder} champ(s), libellés lus « ${(form.labels || []).join(", ")} »`, form };
  const felder = {
    artikel: await feld(page, Z_BESTELL_FORM, "Artikel", artikel, 0),
    menge: await feld(page, Z_BESTELL_FORM, "Menge", String(menge), 1),
    lieferant: await feld(page, Z_BESTELL_FORM, "Lieferant", lieferant, 2),
    betrag: await feld(page, Z_BESTELL_FORM, "Betrag", String(betrag), 3),
    datum: await feld(page, Z_BESTELL_FORM, "Datum", datum, 4),
    status: await feld(page, Z_BESTELL_FORM, "Status", "bestellt", 5),
  };
  const fehlt = Object.entries(felder).filter(([, v]) => !v.ok).map(([k, v]) => `${k} (${v.grund})`);
  if (fehlt.length) return { ok: false, grund: `le formulaire de commande n a pas reçu : ${fehlt.join(" ; ")}`, form, felder };
  await warten(300);
  const speichern = await knopf(page, Z_BESTELL_FORM, "Speichern");
  if (!speichern.ok) return { ok: false, grund: `le formulaire de commande n offre pas « Speichern » : ${speichern.grund}`, form };
  // LA RELECTURE CHERCHE LA COMMANDE DE CE LAUF, PAS UNE COMMANDE DU MEME NOM.
  // `bestRows` se trie `localeCompare` sur `datum` et tous les laufs ecrivent
  // le meme jour : chercher l article rendait la ligne du PREMIER passage — une
  // mesure deja vraie AVANT le clic, et un statut relu sur une ligne que le
  // geste n a pas creee. Le Lieferant, lui, porte le jeton du lauf : aucune
  // autre ligne de la maison ne peut l ecrire.
  const attente = await bisFakt(async () => {
    const r = await zeilen(page, Z_BESTELL, lieferant, null, 6, [artikel]);
    const z = r.da && r.n === 1 ? r.zeilen[0] : null;
    return z && hatBetrag(z.text, betrag) ? z : null;
  }, 45);
  if (!attente.ok) return { ok: false, grund: `la commande « ${artikel} · ${lieferant} · ${eur(betrag)} » ne se relit pas dans la liste après ${attente.sekunden} s`, form, felder, toasts: await toasts(page) };
  return { ok: true, zeile: attente.wert, sekunden: attente.sekunden, form, felder };
}

/** LES CARTES MEDICALES QUI PORTENT CETTE ECHEANCE, COMPTEES DANS LA PAGE.
 *
 *  Deux raisons de ne pas relever la liste puis de la filtrer ici. ① Le compte
 *  doit preceder la troncature : au-dela du plafond, un filtre applique apres
 *  coup lit une absence la ou la liste est seulement plus longue. ② La section
 *  🔒 rend les pieces medicales de TOUS les salaries (`docs` ne filtre que sur
 *  la categorie, VerwaltungBereich.jsx l.1946-1954) : deux hommes peuvent
 *  porter la meme echeance, et `auch` sert a exiger le porteur EN PLUS.
 *  L ecran date sur deux chiffres d annee : on essaie les deux graphies. */
async function medKartenMitDatum(page, ablauf, auch) {
  let da = false, n = 0, gefunden = [];
  for (const l of tagLabelsVon(ablauf)) {
    const r = await zeilen(page, Z_MED, l, ".kf-liste > .kf-item", 6, auch);
    if (!r.da) continue;
    da = true;
    if (r.n > n) { n = r.n; gefunden = r.zeilen || []; }
  }
  return { da, n, zeilen: gefunden };
}

/** La carte medicale de M15 qui porte CETTE echeance, ou null. */
async function medKarteSuchen(page, ablauf) {
  const r = await medKartenMitDatum(page, ablauf, [maName(MED_MA)]);
  return r.n ? r.zeilen[0] : null;
}

/** LA PREMIERE ECHEANCE DE LA SERIE QUE PERSONNE NE PORTE ENCORE.
 *
 *  Le formulaire medical n offre aucun champ libre : l echeance est la seule
 *  marque qu une piece d essai puisse porter. Reprendre la carte TROUVEE qui
 *  porte deja la date d essai, c est archiver un G25 ou un Bahnarzt du monde —
 *  et rendre M15 nicht planbar sans que rien ne le dise. On prend donc une date
 *  que la liste entiere ignore, ou on ne prend rien du tout. */
async function freieAblauf(page, reihe) {
  const belegt = [];
  for (const iso of reihe) {
    const r = await medKartenMitDatum(page, iso);
    if (!r.da) return { ok: false, belegt, grund: "la section 🔒 MEDIZINISCHE UNTERLAGEN ne se rend pas" };
    if (!r.n) return { ok: true, ablauf: iso, belegt };
    belegt.push(iso);
  }
  return { ok: false, belegt,
    grund: `les ${reihe.length} échéances d essai (${reihe[0]} à ${reihe[reihe.length - 1]}) sont toutes portées par une pièce déjà présente. Une pièce médicale TROUVÉE ne se supprime pas et ne se réutilise pas : il faut que le pupitre ramasse les pièces d essai de ${maName(MED_MA)} avant de rejouer` };
}

/** Depose un document medical sur M15 avec l echeance donnee, et rend la carte
 *  relue. Le formulaire s ouvre VIDE depuis S21 : Mitarbeiter et Dokumenttyp
 *  doivent etre explicitement choisis, sinon la porte refuse avant d ecrire. */
async function medDokumentAnlegen(page, { ablauf, datum }) {
  const spur = {};
  const ouvre = await knopf(page, Z_MED, "Hochladen");
  if (!ouvre.ok) {
    const s = await sektion(page, Z_MED, 1200);
    return { ok: false, blockiert: true, spur: { ...spur, sektion: s },
      grund: `l écran n offre pas « ＋ Hochladen » : ${ouvre.grund}. Le bouton n existe que si un Dokumenttyp de catégorie « medizinisch » est enregistré (VerwaltungBereich.jsx, medTypen.length > 0)` };
  }
  await warten(800);
  spur.formular = await labels(page, Z_MED_FORM);
  // La garde S21/S38 se LIT : tant que Mitarbeiter et Typ manquent, le bouton
  // « Speichern » est fermé et son `title` nomme celui des deux qui manque.
  spur.garde_vor_wahl = (spur.formular.gesperrt || []).filter((x) => /speichern/i.test(x.text) || x.titel);
  const ma = await feld(page, Z_MED_FORM, "Mitarbeiter", maName(MED_MA), 0);
  if (!ma.ok) return { ok: false, spur, grund: `le choix du Mitarbeiter a échoué : ${ma.grund}${ma.offert ? " — offert : " + ma.offert.join(", ") : ""}` };
  await warten(250);
  // Le type medical n est pas devine : on prend le premier que l ecran OFFRE.
  const typ = await op(page, { op: "feldSel", spec: Z_MED_FORM, sel: "select", nth: 1, wert: "__erste__" });
  let typWahl = typ;
  if (!typ.ok) {
    const offert = (typ.offert || []).filter((t) => t && !/^—/.test(t));
    if (!offert.length) return { ok: false, blockiert: true, spur, grund: "le sélecteur « Dokumenttyp (medizinisch) » n offre aucun type : aucun Dokumenttyp de catégorie « medizinisch » n est enregistré" };
    typWahl = await op(page, { op: "feldSel", spec: Z_MED_FORM, sel: "select", nth: 1, wert: offert[0] });
    if (!typWahl.ok) return { ok: false, spur, grund: `le choix du Dokumenttyp a échoué : ${typWahl.grund}` };
  }
  spur.typ = typWahl.gewaehlt || null;
  await feld(page, Z_MED_FORM, "Ausgestellt am", datum, 2);
  await feld(page, Z_MED_FORM, "Ablaufdatum", ablauf, 3);
  await warten(300);
  spur.garde_nach_wahl = (await labels(page, Z_MED_FORM)).gesperrt;
  const speichern = await knopf(page, Z_MED_FORM, "Speichern");
  if (!speichern.ok) return { ok: false, spur, grund: `« Speichern » reste hors d atteinte après un choix complet : ${speichern.grund}` };
  // La carte se reconnaît à SON échéance, pas au nom seul : M15 peut déjà
  // porter une autre pièce médicale, et prendre « la première du porteur »
  // relirait la voisine au lieu de celle qu on vient de déposer.
  const attente = await bisFakt(() => medKarteSuchen(page, ablauf), 45);
  spur.sekunden = attente.sekunden;
  spur.toasts = await toasts(page);
  if (!attente.ok) return { ok: false, spur, grund: `la pièce médicale de ${maName(MED_MA)} (échéance ${ablauf}) ne se relit pas dans « MEDIZINISCHE UNTERLAGEN » après ${attente.sekunden} s` };
  return { ok: true, karte: attente.wert, spur };
}

/** OUVRE L ARCHIVE DU DOSSIER DE M15, sur l ecran « Dokumente & Scheine ».
 *
 *  Deux pieges y sont tendus, et les deux avaient ete pris. ① La section se
 *  nommait par son TITRE, `tt("UNTERLAGENKASTEN — JE MITARBEITER")` : traduit
 *  comme le reste, donc introuvable hors allemand — et la recette rendait
 *  alors FAIL, c est a dire qu elle accusait l app d un defaut d archivage pour
 *  une porte d entree que la sonde n avait pas su ouvrir. On vise le
 *  pictogramme (VerwaltungBereich.jsx l.241). ② Le `<summary>` de l archive
 *  s ecrit « 🗃 {tt("Archivierte Dokumente")} » : meme regle, on vise 🗃. */
async function archivOeffnen(page, o) {
  const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Dokumente & Scheine", Z_KASTEN);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const wahl = await op(page, { op: "feldSel", spec: Z_KASTEN, sel: "select.w-text", wert: maName(MED_MA) });
  if (!wahl.ok) return { ok: false, wahl, grund: `le tiroir de ${maName(MED_MA)} ne se choisit pas dans l Unterlagenkasten : ${wahl.grund}` };
  await warten(1500);
  const auf = await detailsAuf(page, Z_KASTEN, "🗃");
  await warten(500);
  return { ok: true, wahl, auf };
}

/** Les cartes de l archive du dossier ouvert : leur IDENTITE (`data-archiv`)
 *  et leur texte. Le `<details>` se rouvre a chaque lecture — un rendu de React
 *  le referme, et un `details` ferme rend ses cartes a 0×0, donc invisibles. */
async function archivZeilen(page) {
  await detailsAuf(page, Z_KASTEN, "🗃");
  const r = await zeilen(page, Z_KASTEN, null, "details .kf-item[data-archiv]", 200);
  return { da: !!r.da, n: r.da ? r.n : 0, zeilen: r.zeilen || [],
    ids: (r.zeilen || []).map((z) => z.datenId).filter(Boolean) };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre suit la creation puis la modification puis la
//  suppression, mais AUCUN geste ne suppose que son voisin a tourne.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S87 · Anträge › « ☎ Abwesenheit erfassen »
  //
  //  CE QUE LA FICHE PROMET, ET QUI EST LE VRAI FAIT A MESURER : sous le profil
  //  Verwaltung, `darfEntscheiden` ne rend JAMAIS vrai (App.jsx l.8086-8088, ni
  //  pour « krank » ni pour les autres), donc `sofort` vaut faux et l entree
  //  NAIT « eingereicht ». Le geste ne se prouve donc pas en voyant une ligne
  //  quelque part : il se prouve en lisant DANS QUEL GROUPE elle est nee. Le
  //  groupe « Offen » est le seul dont le pictogramme de section vaut « ! »
  //  (App.jsx l.8445) — un reperage qu aucune traduction ne deplace.
  //
  //  LA PERIODE EST HORS DU CAHIER (16.11.2026) : une absence posee dans les
  //  quatorze jours deplacerait une Schicht, un jour de paie et l oracle. Sur
  //  un rejeu, la porte refuserait le chevauchement avec l entree du lauf
  //  precedent : on decale alors d un jour, jusqu a quatre fois, et on le dit.
  // ------------------------------------------------------------
  "verwaltung-abwesenheit-telefonisch": async (page, o, g) => {
    const lu = {};
    const nav = await zumSchirm(page, o, "KOMMUNIKATION", "Anträge", Z_TELEFON);
    if (!nav.ok) return { statut: "BLOCKED", lu: { ...lu, sektionen: await sektionen(page) }, grund: nav.grund };

    const versuche = [];
    for (let i = 0; i < 4; i++) {
      const tag = new Date(Date.UTC(2026, 10, 16 + i)).toISOString().slice(0, 10);
      const notiz = `${MARKE} verwaltung-abwesenheit-telefonisch ${tag}`;

      // Une entree deja posee par un lauf precedent se relit, mais elle ne vaut
      // pas preuve de CE lauf : on passe au jour suivant et on le note.
      const schon = await op(page, { op: "antragZeilen", treffer: notiz });
      if (schon.n) { versuche.push({ tag, ausgang: "déjà posée par un lauf précédent", zeile: schon.zeilen[0].text }); continue; }

      const ouvre = await knopf(page, Z_TELEFON, "Abwesenheit erfassen");
      if (!ouvre.ok) return { statut: "BLOCKED", lu: { ...lu, versuche, sektion: await sektion(page, Z_TELEFON, 900) },
        grund: `la section ☎ n offre pas « Abwesenheit erfassen » : ${ouvre.grund}` };
      await warten(700);

      const form = { sel: ".tel-form" };
      // « Art » est une liste deroulante dont les options s ecrivent
      // « 🤒 {tt("Krankmeldung (AU)")} » : le libelle change de langue, la
      // valeur non (App.jsx l.8452). On passe donc « krank », que le dernier
      // repli de `setzeWert` reconnait partout.
      const felder = {
        mitarbeiter: await feld(page, form, "Mitarbeiter", maName(ABW_MA), 0),
        art: await feld(page, form, "Art", "krank", 1),
        von: await feld(page, form, "von", tag, 2),
        bis: await feld(page, form, "bis", tag, 3),
        notiz: await feld(page, form, "Notiz", notiz, 4),
      };
      const fehlt = Object.entries(felder).filter(([, v]) => !v.ok).map(([k, v]) => `${k} (${v.grund})`);
      if (fehlt.length) return { statut: "BLOCKED", lu: { ...lu, versuche, felder, formular: await labels(page, form) },
        grund: `le formulaire téléphonique n a pas reçu : ${fehlt.join(" ; ")}` };
      await warten(300);

      const erfassen = await knopf(page, { sel: ".tel-akt" }, "Erfassen");
      if (!erfassen.ok) return { statut: "BLOCKED", lu: { ...lu, versuche, felder },
        grund: `le formulaire n offre pas « ☎ Erfassen » : ${erfassen.grund}` };

      const attente = await bisFakt(async () => {
        const r = await op(page, { op: "antragZeilen", treffer: notiz });
        return r.n ? r : null;
      }, 40);
      const meldung = await toasts(page);
      versuche.push({ tag, sekunden: attente.sekunden, toasts: meldung, gefunden: attente.ok });

      if (attente.ok) {
        const z = attente.wert.zeilen[0];
        lu.notiz = notiz;
        lu.art = felder.art.gewaehlt || null;   // le libelle REELLEMENT choisi, dans la langue de l ecran
        lu.periode = tag;
        lu.zeile = z.text;
        lu.gruppe = { zeichen: z.gruppeZeichen, titel: z.gruppeTitel };
        lu.gruppen = attente.wert.gruppen;
        lu.antraege_gesamt = attente.wert.n_gesamt;
        lu.versuche = versuche;
        lu.toasts = meldung;
        // Le VERDICT : née « eingereicht », jamais « genehmigt ». Le groupe
        // Offen est le seul dont la section porte « ! » pour pictogramme.
        if (z.gruppeZeichen !== "!")
          return { statut: "FAIL", lu, grund: `la saisie téléphonique est née dans le groupe « ${z.gruppeTitel} » (pictogramme « ${z.gruppeZeichen} »), pas dans « Offen » (« ! ») : pour la Verwaltung, darfEntscheiden est faux et le statut doit être « eingereicht »` };
        if (!String(z.text).includes(maName(ABW_MA)))
          return { statut: "FAIL", lu, grund: `la ligne posée ne nomme pas ${maName(ABW_MA)} : « ${String(z.text).slice(0, 140)} »` };
        return { statut: "PASS", lu };
      }

      // Refus de la porte : la boîte le dit dans un toast d erreur et le
      // formulaire reste ouvert. On lit le motif et on décale d un jour.
      const fehler = (meldung || []).filter((t) => t.typ === "err");
      if (!fehler.length) {
        lu.versuche = versuche;
        return { statut: "FAIL", lu, grund: `« Erfassen » cliqué, aucune ligne portant « ${notiz} » en ${attente.sekunden} s, et aucun message d erreur à l écran` };
      }
      await knopf(page, { sel: ".tel-akt" }, "Abbrechen");
      await warten(400);
    }
    lu.versuche = versuche;
    return { statut: "BLOCKED", lu, grund: `quatre périodes essayées (16 au 19.11.2026) : chacune est soit déjà posée par un lauf précédent, soit refusée pour chevauchement. La porte abwesenheitUeberschneidung fait son travail ; il faut une période libre pour rejouer ce geste` };
  },

  // ------------------------------------------------------------
  //  S87 · Kosten › « ＋ Kostenposition »
  //  La position est GLOBALE (aucune Baustelle, aucun vehicule) et datee du jour
  //  du lauf : elle n entre dans la rentabilite d aucun chantier du cahier.
  //
  //  LA DESIGNATION PORTE LE JETON DU LAUF, ET CE N EST PAS UN DETAIL. `rows`
  //  se trie `localeCompare` sur `datum` ; tous les laufs ecrivent la meme
  //  designation, le meme jour et le meme montant, si bien que `zeilen[0]`
  //  etait la position du PREMIER passage : l attente rendait vrai en zero
  //  seconde, et les deux assertions de montant et de date portaient sur une
  //  ligne que ce geste n avait pas posee. Le jeton rend la ligne unique, donc
  //  la mesure porte sur ce qu on vient d ecrire — et `vorher_n` vaut zero.
  // ------------------------------------------------------------
  "verwaltung-kosten-erfassen": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    const lu = { bezeichnung: KOST_BEZ_LAUF };
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Kosten", Z_KOSTEN);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    const vorher = await zeilen(page, Z_KOSTEN, KOST_BEZ_LAUF);
    lu.vorher_n = vorher.n;
    lu.marke_gesamt = (await zeilen(page, Z_KOSTEN, KOST_BEZ)).n;   // ce que les laufs precedents ont laisse
    if (vorher.n) return { statut: "BLOCKED", lu, grund: `une ligne porte déjà « ${KOST_BEZ_LAUF} » : le jeton de ce lauf n est pas neuf, la mesure ne prouverait rien` };

    const pose = await kostenAnlegen(page, { bezeichnung: KOST_BEZ_LAUF, betrag: KOST_BETRAG, datum: tag });
    lu.saisie = pose.spur;
    if (!pose.ok) return { statut: pose.spur && pose.spur.formular ? "FAIL" : "BLOCKED", lu, grund: pose.grund };

    const nach = await zeilen(page, Z_KOSTEN, KOST_BEZ_LAUF);
    lu.nachher_n = nach.n;
    lu.zeile = pose.zeile.text;
    lu.kategorie_chip = (pose.zeile.chips || [])[0] || null;
    lu.gesamt = (await sektion(page, Z_KOSTEN, 400)).text;

    const manque = [];
    if (nach.n !== vorher.n + 1) manque.push(`le tableau porte ${nach.n} ligne(s) « ${KOST_BEZ_LAUF} » au lieu de ${vorher.n + 1}`);
    if (!String(pose.zeile.text).includes(LAUF)) manque.push(`la ligne relue ne porte pas le jeton de ce lauf (#${LAUF}) : « ${String(pose.zeile.text).slice(0, 160)} »`);
    if (!hatBetrag(pose.zeile.text, KOST_BETRAG)) manque.push(`la ligne n écrit pas ${eur(KOST_BETRAG)} : « ${String(pose.zeile.text).slice(0, 160)} »`);
    if (!datumDrin(pose.zeile.text, tag)) manque.push(`la ligne ne porte pas la date du ${tag} (ni « ${tagLabelsVon(tag)[0]} » ni « ${tagLabelsVon(tag)[1]} »)`);
    return manque.length
      ? { statut: "FAIL", lu, grund: manque.join(" ; ") }
      : { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S87 · Kosten › « ＋ » — Verpflegung je Baustelle
  //  Le fait se lit sur la MEME ligne : la pastille verte porte le total deja
  //  saisi pour ce chantier. On mesure donc l ECART de cette pastille, pas la
  //  presence d un bouton ni un toast.
  //
  //  CE GESTE EST LE SEUL DU LOT QUI ECRIT DE L ARGENT SUR UN OBJET DU CAHIER,
  //  ET IL LE REPREND. `vpfSpeichern` ecrit une Kostenposition « verpflegung /
  //  direkt » sur le chantier : elle entre dans la rentabilite que le
  //  Statistiker calcule, sa designation est fabriquee par l app (donc pas de
  //  marque possible) et sa date est `heuteIso()`, pas `g.tag`. Trois decisions
  //  en decoulent, et elles tiennent ensemble :
  //    ① le montant est propre a CE lauf (0,11 a 0,99 €) — c est la seule
  //       marque disponible, et c est par elle que la reprise vise juste ;
  //    ② le chantier est B01 ou RIEN. L ancien repli `|| rows[0]` envoyait
  //       l argent sur le premier chantier venu, choisi par l ordre de la
  //       liste, quand B01 n etait pas active : un objet du monde touche au
  //       hasard. Sans B01, le geste rend BLOCKED et nomme ce qui manque ;
  //    ③ la position est REPRISE sur TOUS les chemins de sortie qui suivent le
  //       clic, FAIL compris. Un PASS paye par de l argent laisse sur un
  //       chantier du cahier n est pas un PASS : quand la reprise echoue, le
  //       verdict le dit et nomme le residu, au lieu de se taire.
  // ------------------------------------------------------------
  "verwaltung-verpflegung-baustelle": async (page, o, g) => {
    const lu = { betrag_des_laufs: VPF_BETRAG };
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Kosten", Z_KOSTEN);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    const rows = await op(page, { op: "vpfZeilen" });
    lu.baustellen = (rows || []).map((r) => r.name).slice(0, 12);
    if (!rows || !rows.length)
      return { statut: "BLOCKED", lu: { ...lu, sektion: (await sektion(page, Z_KOSTEN, 1200)).text },
        grund: "le bloc « 🍽 VERPFLEGUNG JE BAUSTELLE » ne rend aucune ligne de chantier (aktiveBaustellenNamen est vide) : l écran n offre pas ce geste" };

    const bevorzugt = baustelleName("B01");
    const ziel = rows.find((r) => r.name === bevorzugt) || null;
    if (!ziel)
      return { statut: "BLOCKED", lu,
        grund: `le chantier d essai « ${bevorzugt} » n est pas dans le bloc Verpflegung (aktiveBaustellenNamen : ${lu.baustellen.join(", ") || "aucun"}). Ce geste écrit un vrai montant dans la rentabilité d un chantier : il ne le pose pas sur un chantier choisi au hasard par l ordre de la liste` };
    lu.baustelle = ziel.name;
    lu.chip_vorher = ziel.chip;
    const v0 = zahl(ziel.chip) || 0;

    // Le bord annonce par la fiche : un champ vide est refusé, rien n est écrit.
    // `zahl("")` rend null et `!(null >= 0)` ferme la porte : cet essai ne pose
    // donc rien, et la pastille relue le prouve.
    const leer = await op(page, { op: "vpfKnopf", name: ziel.name });
    lu.leerer_versuch = { klick: leer, toasts: leer.ok ? (await warten(600), await toasts(page)) : null,
      chip: leer.ok ? ((await op(page, { op: "vpfZeilen" })).find((r) => r.name === ziel.name) || {}).chip : null };

    const setzen = await op(page, { op: "vpfSetzen", name: ziel.name, wert: String(VPF_BETRAG) });
    lu.feld = setzen;
    if (!setzen.ok) return { statut: "BLOCKED", lu, grund: `la ligne « ${ziel.name} » n accepte pas de montant : ${setzen.grund}` };
    await warten(300);

    const plus = await op(page, { op: "vpfKnopf", name: ziel.name });
    lu.klick = plus;
    // AVANT ce clic, rien n est ecrit : un refus ici ne laisse rien derriere.
    if (!plus.ok) return { statut: "BLOCKED", lu, grund: `la ligne « ${ziel.name} » n offre pas le bouton « ＋ » : ${plus.grund}` };

    // ---- A PARTIR D ICI, DE L ARGENT PEUT ETRE POSE : chaque sortie passe
    //      par `fertig`, qui reprend la position avant de rendre son verdict.
    const attente = await bisFakt(async () => {
      const r = (await op(page, { op: "vpfZeilen" })).find((x) => x.name === ziel.name);
      return r && Math.abs((zahl(r.chip) || 0) - (v0 + VPF_BETRAG)) < 0.005 ? r : null;
    }, 45);
    lu.sekunden = attente.sekunden;
    lu.toasts = await toasts(page);
    const jetzt = (await op(page, { op: "vpfZeilen" })).find((x) => x.name === ziel.name) || {};
    lu.chip_nachher = jetzt.chip;
    lu.tabellenzeile = (await zeileSuchen(page, Z_KOSTEN, `Verpflegung ${ziel.name}`, null, [VPF_CENT]) || {}).text || null;

    /** Le verdict ne sort jamais sans avoir tenté la reprise, et la reprise
     *  ratée change le verdict : une position laissée dans la rentabilité d un
     *  chantier du cahier est un défaut de la recette, pas un détail de trace. */
    const fertig = async (statut, grund) => {
      // Une ecriture en vol abandonnee arrive quand meme : on la laisse se
      // poser AVANT de decider s il y a quelque chose a reprendre.
      lu.schreibungen = await schreibungenAbwarten(page, 60);
      lu.ruecknahme = await verpflegungZuruecknehmen(page, ziel.name);
      lu.chip_nach_ruecknahme = ((await op(page, { op: "vpfZeilen" })).find((x) => x.name === ziel.name) || {}).chip || null;
      lu.bilanz = { chip: [lu.chip_vorher, lu.chip_nachher, lu.chip_nach_ruecknahme] };
      if (!lu.ruecknahme.ok)
        return { statut: "FAIL", lu,
          grund: `${statut === "PASS" ? "le fait mesuré est juste" : grund} — MAIS la sonde n a pas pu reprendre SA position « Verpflegung ${ziel.name} · ${VPF_CENT} € » : ${lu.ruecknahme.grund}. ${eur(VPF_BETRAG)} restent dans la rentabilité de ce chantier et attendent le pupitre` };
      return statut === "PASS" ? { statut: "PASS", lu } : { statut, lu, grund };
    };

    if (!attente.ok)
      return fertig("FAIL", `la pastille de « ${ziel.name} » lit « ${jetzt.chip || "aucune"} » au lieu de ${eur(v0 + VPF_BETRAG)} après ${attente.sekunden} s`);
    if (!lu.tabellenzeile || !hatBetrag(lu.tabellenzeile, VPF_BETRAG))
      return fertig("FAIL", `la pastille a bougé mais le tableau des coûts ne porte pas la ligne « Verpflegung ${ziel.name} » à ${eur(VPF_BETRAG)}`);
    return fertig("PASS", "");
  },

  // ------------------------------------------------------------
  //  S87 · Kosten › 🗑 entfernen et ↩ wiederherstellen
  //  Deux moitiés, et le PASS exige les deux. Le geste pose d abord SA PROPRE
  //  position (datée d octobre, mois ouvert : le retour vérifie le mois de la
  //  pièce, pas le jour du clic), la retire avec motif, la relit dans la
  //  corbeille, la rend avec motif, et la relit dans le tableau.
  // ------------------------------------------------------------
  "verwaltung-kosten-loeschen-retour": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    const lu = {};
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Kosten", Z_KOSTEN);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    // ① la pièce à retirer : on la fabrique si elle n est pas là.
    let ziel = await zeileSuchen(page, Z_KOSTEN, KORB_BEZ);
    if (!ziel) {
      const pose = await kostenAnlegen(page, { bezeichnung: KORB_BEZ, betrag: KORB_BETRAG, datum: tag });
      lu.vorbereitung = pose.spur;
      if (!pose.ok) return { statut: "BLOCKED", lu, grund: `la pièce à retirer n a pas pu être posée : ${pose.grund}` };
      ziel = pose.zeile;
    }
    lu.zeile_vorher = ziel.text;

    // ② le retrait : la question nomme la pièce et exige son motif.
    const korb = await zeileKnopf(page, Z_KOSTEN, KORB_BEZ, "🗑");
    lu.klick_entfernen = korb;
    if (!korb.ok) return { statut: "BLOCKED", lu, grund: `la ligne n offre pas 🗑 : ${korb.grund}` };
    await warten(700);
    const antwort = await frageMitGrund(page, `${MARKE} retrait d essai (bloc BE, fonction verwaltung-kosten-loeschen-retour)`);
    lu.frage_entfernen = antwort.box;
    if (!antwort.ok) return { statut: "BLOCKED", lu, grund: `la question du retrait n a pas abouti : ${antwort.grund}` };
    if (antwort.box && !String(antwort.box.text).includes(KORB_BEZ))
      lu.frage_nennt_die_piece = false;

    const weg = await bisFakt(async () => ((await zeilen(page, Z_KOSTEN, KORB_BEZ)).n === 0 ? true : null), 45);
    lu.verschwunden_sekunden = weg.sekunden;
    if (!weg.ok) return { statut: "FAIL", lu, grund: `la ligne « ${KORB_BEZ} » est encore dans le tableau ${weg.sekunden} s après le retrait confirmé`, toasts: await toasts(page) };

    // ③ la corbeille : la pièce y est lisible, avec son montant.
    // LE SUMMARY EST TRADUIT, SON PICTOGRAMME NON : « 🗑 {tt("Papierkorb —
    // entfernte Kostenpositionen")} ». Viser le mot laissait le <details>
    // FERMÉ hors allemand — ses `.kf-item` mesurent alors 0×0, `sichtbar` les
    // rejette, et la recette accusait l app de ne pas archiver une pièce
    // qu elle avait parfaitement rangée.
    lu.papierkorb_details = await detailsAuf(page, Z_KOSTEN, "🗑");
    await warten(500);
    const imKorb = await bisFakt(() => zeileSuchen(page, Z_KOSTEN, KORB_BEZ, "details .kf-item"), 25);
    lu.im_papierkorb = imKorb.wert ? imKorb.wert.text : null;
    if (!imKorb.ok)
      return { statut: "FAIL", lu, grund: `la pièce a quitté le tableau mais ne se relit pas dans « Papierkorb — entfernte Kostenpositionen »` };
    if (!hatBetrag(imKorb.wert.text, KORB_BETRAG))
      return { statut: "FAIL", lu, grund: `la pièce est dans la corbeille mais son montant ne s y lit pas : attendu ${eur(KORB_BETRAG)}, lu « ${String(imKorb.wert.text).slice(0, 140)} »` };

    // ④ le retour : le bouton n existe QUE pour un rôle habilité.
    lu.testids_im_korb = imKorb.wert.testids;
    const retour = await zeileKnopf(page, Z_KOSTEN, KORB_BEZ, null, { zeilenSel: "details .kf-item", testidPraefix: "kosten-zurueck-" });
    lu.klick_retour = retour;
    if (!retour.ok)
      return { statut: "BLOCKED", lu,
        grund: `la corbeille n offre aucun bouton « ↩ Wiederherstellen » (data-testid « kosten-zurueck-… ») : RueckwegKnopf ne rend RIEN quand le rôle de la session n est pas dans VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung). Détail : ${retour.grund}` };
    await warten(700);
    const antwort2 = await frageMitGrund(page, `${MARKE} retour d essai (bloc BE, fonction verwaltung-kosten-loeschen-retour)`);
    lu.frage_retour = antwort2.box;
    if (!antwort2.ok) return { statut: "BLOCKED", lu, grund: `la question du retour n a pas abouti : ${antwort2.grund}` };

    const zurueck = await bisFakt(async () => {
      const z = await zeileSuchen(page, Z_KOSTEN, KORB_BEZ);
      return z && hatBetrag(z.text, KORB_BETRAG) ? z : null;
    }, 45);
    lu.retour_sekunden = zurueck.sekunden;
    lu.zeile_nachher = zurueck.wert ? zurueck.wert.text : null;
    lu.toasts = await toasts(page);
    if (!zurueck.ok)
      return { statut: "FAIL", lu, grund: `le retour a été confirmé mais la ligne « ${KORB_BEZ} » à ${eur(KORB_BETRAG)} ne revient pas dans le tableau après ${zurueck.sekunden} s` };
    return { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S88 · Medizinische Unterlagen › « ＋ Hochladen »
  //  La garde S21/S38 fait partie de la fonction : le formulaire s ouvre VIDE et
  //  « Speichern » reste fermé tant que Mitarbeiter ET Dokumenttyp manquent. On
  //  le LIT avant de choisir, puis on dépose et on relit la carte.
  //
  //  CHAQUE LAUF DEPOSE SUR SA PROPRE ECHEANCE, ET C EST CE QUI REND LA
  //  FONCTION VOISINE JOUABLE. L ancienne écriture déposait sans condition sur
  //  le 07.10.2027 : dès le deuxième lauf, deux cartes portaient cette date,
  //  et « 🔓 Öffnen » — qui visait la date seule — tombait sur la règle de
  //  `zeileKnopf` (« la cible n est pas unique ») et rendait BLOCKED à
  //  perpétuité. Un rouge de recette, pas un défaut de l app. L échéance est
  //  maintenant la première LIBRE de la série (octobre 2027) : elle prouve le
  //  dépôt de CE lauf, et elle ne masque aucune pièce du monde.
  // ------------------------------------------------------------
  "verwaltung-medizinisch-hochladen": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    const lu = {};
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    const vorher = await zeilen(page, Z_MED, null, ".kf-liste > .kf-item");
    lu.karten_vorher = vorher.n;
    lu.kopf_vorher = (await sektion(page, Z_MED, 200)).titel;

    const frei = await freieAblauf(page, MED_REIHE_LESEN);
    lu.echeances_prises = frei.belegt;
    if (!frei.ok) return { statut: "BLOCKED", lu, grund: frei.grund };
    lu.ablauf = frei.ablauf;

    const pose = await medDokumentAnlegen(page, { ablauf: frei.ablauf, datum: tag });
    lu.saisie = pose.spur;
    if (!pose.ok) return { statut: pose.blockiert ? "BLOCKED" : "FAIL", lu, grund: pose.grund };

    const nach = await zeilen(page, Z_MED, null, ".kf-liste > .kf-item");
    lu.karten_nachher = nach.n;
    lu.karte = pose.karte.text;
    lu.kopf_nachher = (await sektion(page, Z_MED, 200)).titel;
    // La carte déposée est-elle SEULE à porter cette échéance ? Si deux y
    // répondent, la mesure ne dit plus laquelle on vient d écrire.
    lu.karten_mit_ablauf = (await medKartenMitDatum(page, frei.ablauf)).n;

    const manque = [];
    if (!String(pose.karte.text).includes(maName(MED_MA))) manque.push(`la carte ne nomme pas ${maName(MED_MA)}`);
    if (!datumDrin(pose.karte.text, frei.ablauf)) manque.push(`la carte ne porte pas l échéance ${frei.ablauf}`);
    if (lu.karten_mit_ablauf !== 1) manque.push(`${lu.karten_mit_ablauf} carte(s) portent l échéance ${frei.ablauf} alors que le lauf vient d en poser UNE sur une date que personne ne portait`);
    if (!String(pose.karte.text).includes("🔒")) manque.push("la carte n est pas rendue cadenassée (🔒)");
    if (nach.n <= vorher.n) manque.push(`la liste porte ${nach.n} carte(s) contre ${vorher.n} avant le dépôt`);
    return manque.length ? { statut: "FAIL", lu, grund: manque.join(" ; ") } : { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S88 · Medizinische Unterlagen › « 🔓 Öffnen (protokolliert) »
  //  L effet de cet acte n est pas le fichier : c est LA LIGNE DE PLUS au
  //  ZUGRIFFSPROTOKOLL (Art. 9 DSGVO). C est elle qu on relit, sur le même
  //  écran, avec le nom du porteur et celui de qui a ouvert.
  //
  //  OUVRIR N EST PAS DEFAIRE : ce geste est le seul du lot qui a le droit de
  //  viser une carte TROUVÉE. L acte n enlève rien et ne change rien — il
  //  ajoute une ligne au registre — et la fiche ne demande pas QUELLE pièce est
  //  ouverte, seulement que l accès soit journalisé au nom du porteur. La cible
  //  est donc « une carte de M15 », plusieurs réponses admises (`mehrfachOk`) :
  //  viser une DATE, elle, rendait le geste BLOCKED dès qu une seconde carte
  //  portait la même échéance.
  // ------------------------------------------------------------
  "verwaltung-medizinisch-oeffnen": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    const lu = {};
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    // La pièce à ouvrir : n importe quelle carte de M15, ou une pièce fabriquée
    // ici s il n en a aucune. Le dépôt prend alors la première échéance LIBRE
    // de la série : il ne recouvre jamais une pièce du monde.
    const seine = await zeilen(page, Z_MED, maName(MED_MA), ".kf-liste > .kf-item", 6);
    lu.karten_des_traegers = seine.da ? seine.n : null;
    let karte = seine.da && seine.n ? seine.zeilen[0] : null;
    if (!karte) {
      const frei = await freieAblauf(page, MED_REIHE_LESEN);
      lu.echeances_prises = frei.belegt;
      if (!frei.ok) return { statut: "BLOCKED", lu, grund: `${maName(MED_MA)} ne porte aucune pièce médicale à ouvrir, et aucune échéance d essai n est libre pour en déposer une : ${frei.grund}` };
      const pose = await medDokumentAnlegen(page, { ablauf: frei.ablauf, datum: tag });
      lu.vorbereitung = pose.spur;
      if (!pose.ok) return { statut: "BLOCKED", lu, grund: `aucune pièce médicale à ouvrir, et le dépôt d essai a échoué : ${pose.grund}` };
      karte = pose.karte;
    }
    lu.karte = karte.text;

    const protoVor = await zeilen(page, Z_PROTOKOLL, null, "tbody tr");
    if (!protoVor.da)
      return { statut: "BLOCKED", lu: { ...lu, sektionen: await sektionen(page) },
        grund: "la section 📋 ZUGRIFFSPROTOKOLL ne se rend pas : l écran n offre pas le registre où cet acte se prouve" };
    lu.protokoll_vorher = protoVor.n;
    lu.protokoll_erste_vorher = protoVor.n ? protoVor.zeilen[0].text : null;

    // LA CIBLE EST LE PORTEUR, PAS UNE DATE. Chercher l échéance rendait le
    // geste injouable dès que deux cartes la portaient — et la date est un
    // piège de plus : cet écran date sur DEUX chiffres d année (« 07.10.27 »),
    // la forme longue s y lirait comme une absence. Le nom de M15 est sur
    // chaque carte du porteur (pastille « 👤 »), plusieurs réponses sont
    // admises, et ce geste n a pas besoin de choisir laquelle : il prouve que
    // l ACCÈS est journalisé, pas quel document a été ouvert.
    const marke = maName(MED_MA);
    lu.cible = marke;
    const klick = await zeileKnopf(page, Z_MED, marke, "🔓", { zeilenSel: ".kf-liste > .kf-item", mehrfachOk: true });
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: `la carte n offre pas « 🔓 Öffnen (protokolliert) » : ${klick.grund}` };

    const attente = await bisFakt(async () => {
      const p = await zeilen(page, Z_PROTOKOLL, null, "tbody tr");
      return p.da && p.n > protoVor.n ? p : null;
    }, 45);
    lu.sekunden = attente.sekunden;
    lu.toasts = await toasts(page);
    const jetzt = await zeilen(page, Z_PROTOKOLL, null, "tbody tr");
    lu.protokoll_nachher = jetzt.n;
    lu.protokoll_erste_nachher = jetzt.n ? jetzt.zeilen[0].text : null;

    if (!attente.ok)
      return { statut: "FAIL", lu,
        grund: `« 🔓 Öffnen » cliqué, mais le ZUGRIFFSPROTOKOLL compte toujours ${jetzt.n} ligne(s) après ${attente.sekunden} s : l accès n a pas été journalisé` };
    if (!String(lu.protokoll_erste_nachher || "").includes(maName(MED_MA)))
      return { statut: "FAIL", lu,
        grund: `la ligne neuve du protocole ne nomme pas ${maName(MED_MA)} : « ${String(lu.protokoll_erste_nachher).slice(0, 160)} »` };
    return { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S88 · Medizinische Unterlagen › « 🗑 löschen »
  //
  //  CE GESTE NE TOUCHE QU A UNE PIECE QU IL A LUI-MEME DEPOSEE, ET IL DOIT
  //  POUVOIR LE PROUVER. L ancienne écriture annonçait « ce geste dépose SA
  //  PROPRE pièce » et ne déposait que si AUCUNE carte ne portait déjà
  //  l échéance d essai. Or le formulaire médical n offre aucun champ libre
  //  (Mitarbeiter, Dokumenttyp, Ausgestellt am, Ablaufdatum) : la marque
  //  « VT2609-BE » ne peut s écrire nulle part, et le seul discriminant était
  //  le 07.10.2028 — une échéance parfaitement plausible pour un G25 ou un
  //  Bahnarzt du monde VT2609. Une pièce trouvée était donc archivée
  //  (`dokumentLoeschen` pose `deletedAt` et envoie la cloche au salarié) et
  //  jamais restituée ; si son type était un Voraussetzungstyp, M15 devenait
  //  nicht planbar et ses Schichten du cahier basculaient.
  //
  //  CE QUI LE REMPLACE, EN QUATRE TEMPS :
  //   ① l échéance est la PREMIÈRE LIBRE de la série (octobre 2028) : personne
  //      ne la porte, donc rien de trouvé ne peut être visé. Série épuisée →
  //      BLOCKED, jamais un geste sur une pièce du monde ;
  //   ② la pièce est déposée ICI, toujours, et un garde vérifie qu UNE SEULE
  //      carte porte cette échéance avant qu un 🗑 soit cliqué ;
  //   ③ la disparition se relit sur LES DEUX critères qui ont choisi la cible
  //      (échéance ET porteur), et le compte se fait dans la page : la section
  //      🔒 rend les pièces de TOUS les salariés, et une carte de M07 à la même
  //      échéance tenait le geste rouge pendant 45 s ;
  //   ④ l ARCHIVE est relevée AVANT le retrait. Le fait à prouver est une carte
  //      NEUVE dans « 🗃 Archivierte Dokumente » — une carte quelconque du même
  //      type y était déjà dès le deuxième lauf, et le PASS était acquis même
  //      si l archivage du jour avait échoué.
  // ------------------------------------------------------------
  "verwaltung-medizinisch-loeschen": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    const lu = {};
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    // ① l échéance de CE lauf : la première que personne ne porte.
    const frei = await freieAblauf(page, MED_REIHE_LOESCHEN);
    lu.echeances_prises = frei.belegt;
    if (!frei.ok)
      return { statut: "BLOCKED", lu,
        grund: `la pièce à retirer ne peut pas être fabriquée sans toucher au monde : ${frei.grund}` };
    lu.ablauf = frei.ablauf;

    // ② la pièce est DÉPOSÉE ICI. Aucune carte trouvée n est jamais reprise.
    const pose = await medDokumentAnlegen(page, { ablauf: frei.ablauf, datum: tag });
    lu.vorbereitung = pose.spur;
    if (!pose.ok) return { statut: pose.blockiert ? "BLOCKED" : "FAIL", lu, grund: `la pièce à retirer n a pas pu être déposée : ${pose.grund}` };
    lu.karte = pose.karte.text;
    lu.typ = (pose.spur && pose.spur.typ) || pose.karte.titel || null;

    const mit = await medKartenMitDatum(page, frei.ablauf);
    lu.karten_mit_ablauf = mit.n;
    if (mit.n !== 1)
      return { statut: "BLOCKED", lu,
        grund: `${mit.n} carte(s) portent l échéance ${frei.ablauf} après le dépôt, alors que cette date était libre : la sonde ne peut plus prouver que le 🗑 tomberait sur SA pièce, et une pièce médicale trouvée ne se supprime pas` };

    const vorher = await zeilen(page, Z_MED, null, ".kf-liste > .kf-item");
    lu.karten_vorher = vorher.n;

    // La graphie que la carte écrit VRAIMENT (l écran date sur deux chiffres
    // d année) : c est elle qui servira de cible et de témoin.
    const cible = tagLabelsVon(frei.ablauf).find((m) => String(pose.karte.text).includes(m)) || null;
    if (!cible)
      return { statut: "BLOCKED", lu,
        grund: `la carte déposée n écrit son échéance dans aucune des graphies connues (« ${String(pose.karte.text).slice(0, 160)} ») : sans elle, le 🗑 ne peut pas viser à coup sûr LA pièce de la sonde` };
    lu.cible = cible;

    // ③ l archive AVANT le geste : la preuve sera une carte qui n y est pas.
    const archivVor = await archivOeffnen(page, o);
    if (!archivVor.ok)
      return { statut: "BLOCKED", lu: { ...lu, archiv_vorher: archivVor },
        grund: `l écran « Dokumente & Scheine » n a pas pu être atteint pour relever l archive AVANT le retrait : ${archivVor.grund}. Sans cet état d avant, un retrait ne se prouve pas — une carte archivée par un lauf précédent suffirait à rendre PASS` };
    const vorArchiv = await archivZeilen(page);
    lu.archiv_vorher = { n: vorArchiv.n, ids: vorArchiv.ids.slice(0, 60) };
    const bekannt = new Set(vorArchiv.ids);

    const zurueckMed = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
    if (!zurueckMed.ok) return { statut: "BLOCKED", lu, grund: `retour sur « Medizin. Unterlagen » impossible après la lecture de l archive : ${zurueckMed.grund}` };

    // ④ le retrait : la cible porte l échéance ET le porteur.
    const klick = await zeileKnopf(page, Z_MED, cible, "🗑", { zeilenSel: ".kf-liste > .kf-item", auch: [maName(MED_MA)] });
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: `la carte médicale n offre pas 🗑 : ${klick.grund}` };
    await warten(700);

    const antwort = await frageMitWort(page);
    lu.frage = antwort.box;
    lu.wort = antwort.wort;
    if (!antwort.ok) return { statut: "BLOCKED", lu, grund: `la confirmation forte n a pas abouti : ${antwort.grund}` };

    // ⑤ la disparition, relue sur LES DEUX critères de la sélection, et comptée
    //    dans la page (aucun plafond ne peut faire lire une absence).
    const weg = await bisFakt(async () => {
      const r = await zeilen(page, Z_MED, cible, ".kf-liste > .kf-item", 6, [maName(MED_MA)]);
      return r.da && r.n === 0 ? r : null;
    }, 45);
    lu.sekunden = weg.sekunden;
    lu.karten_nachher = (await zeilen(page, Z_MED, null, ".kf-liste > .kf-item")).n;
    lu.toasts = await toasts(page);
    if (!weg.ok)
      return { statut: "FAIL", lu,
        grund: `le mot de sécurité a été saisi et validé, mais la carte de ${maName(MED_MA)} d échéance ${frei.ablauf} est encore dans « MEDIZINISCHE UNTERLAGEN » après ${weg.sekunden} s` };

    // ⑥ la seconde moitié du fait : la pièce est ARCHIVÉE, pas détruite — et
    //    c est LA NÔTRE qui est arrivée là, sur une identité que l archive ne
    //    portait pas avant le clic.
    const navDok = await archivOeffnen(page, o);
    if (!navDok.ok) {
      lu.archiv = `hors d atteinte : ${navDok.grund}`;
      return { statut: "BLOCKED", lu,
        grund: `la carte a bien disparu de la liste médicale, mais l écran « Dokumente & Scheine » n a pas pu être atteint pour prouver qu elle est archivée : ${navDok.grund}. L écran de preuve est hors d atteinte — ce n est pas un défaut d archivage de l app` };
    }
    const archiv = await bisFakt(async () => {
      const r = await archivZeilen(page);
      return (r.zeilen || []).find((z) => z.datenId && !bekannt.has(z.datenId) && String(z.text).includes(cible)) || null;
    }, 25);
    const jetztArchiv = await archivZeilen(page);
    lu.archiv_nachher = { n: jetztArchiv.n, ids: jetztArchiv.ids.slice(0, 60) };
    lu.archiv_zeile = archiv.wert ? archiv.wert.text : null;
    lu.archiv_neue_id = archiv.wert ? archiv.wert.datenId : null;
    if (!archiv.ok)
      return { statut: "FAIL", lu,
        grund: `la carte a quitté la liste médicale, mais aucune carte NEUVE portant l échéance ${cible} ne se relit dans « 🗃 Archivierte Dokumente » du dossier de ${maName(MED_MA)} (${vorArchiv.n} carte(s) avant, ${jetztArchiv.n} après) : un retrait doit archiver, jamais détruire` };
    return { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S88 · PSA & Kleidung › « ＋ PSA-Artikel » et sa corbeille
  //  Trois faits, trois relectures : l article naît au stock avec son chiffre,
  //  il part à la corbeille avec son motif, il revient avec SON stock exact.
  //  Le seuil est posé BAS (Mindest 2 pour un Bestand de 8) afin que ce geste
  //  ne laisse jamais une alerte orange derrière lui au radar.
  // ------------------------------------------------------------
  "verwaltung-psa-artikel": async (page, o, g) => {
    const lu = {};
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung", Z_BESTAND);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    lu.radar_vorher = (await sektion(page, Z_RADAR, 400)).titel;

    // ① l article
    const art = await psaArtikelSichern(page, ART_KORB, { bestand: 8, mindest: 2 });
    lu.artikel = { schon_da: !!art.schon_da, zeile: art.zeile && art.zeile.text, form: art.form, felder: art.felder, sekunden: art.sekunden };
    if (!art.ok) return { statut: art.form ? "FAIL" : "BLOCKED", lu, grund: art.grund };
    const b0 = bestandVon(art.zeile);
    lu.bestand_vorher = b0;
    if (b0 == null) return { statut: "FAIL", lu, grund: `la ligne de stock de « ${ART_KORB} » n écrit aucun chiffre lisible : « ${String(art.zeile.text).slice(0, 160)} »` };
    // Le formulaire d article doit être refermé : tant qu il est ouvert, il est
    // la boîte bleue de sa section et c est LUI qu on remplirait ensuite.
    const offen = await labels(page, Z_BESTAND_FORM);
    if (offen.da) { await knopf(page, Z_BESTAND_FORM, "Abbrechen"); await warten(500); }

    // ② le retrait, motif obligatoire
    const korb = await zeileKnopf(page, Z_BESTAND, ART_KORB, "🗑");
    lu.klick_entfernen = korb;
    if (!korb.ok) return { statut: "BLOCKED", lu, grund: `la ligne de stock n offre pas 🗑 : ${korb.grund}` };
    await warten(700);
    const a1 = await frageMitGrund(page, `${MARKE} retrait d essai (bloc BE, fonction verwaltung-psa-artikel)`);
    lu.frage_entfernen = a1.box;
    if (!a1.ok) return { statut: "BLOCKED", lu, grund: `la question du retrait n a pas abouti : ${a1.grund}` };

    const weg = await bisFakt(async () => ((await zeilen(page, Z_BESTAND, ART_KORB)).n === 0 ? true : null), 45);
    lu.verschwunden_sekunden = weg.sekunden;
    if (!weg.ok) return { statut: "FAIL", lu, grund: `« ${ART_KORB} » est encore au stock ${weg.sekunden} s après le retrait confirmé`, toasts: await toasts(page) };

    // Le pictogramme, jamais le mot (les deux corbeilles du volet PSA portent
    // toutes deux « 🗑 » ; les ouvrir toutes les deux ne coûte rien).
    lu.korb_details = await detailsAuf(page, Z_BESTELL, "🗑");
    await warten(500);
    const imKorb = await bisFakt(() => zeileSuchen(page, Z_BESTELL, ART_KORB, "details .kf-item"), 25);
    lu.im_papierkorb = imKorb.wert ? imKorb.wert.text : null;
    if (!imKorb.ok)
      return { statut: "FAIL", lu, grund: `l article a quitté le stock mais ne se relit pas dans « Papierkorb — entfernte PSA-Artikel »` };

    // ③ le retour : l article revient avec SON stock
    const retour = await zeileKnopf(page, Z_BESTELL, ART_KORB, null, { zeilenSel: "details .kf-item", testidPraefix: "psa-artikel-zurueck-" });
    lu.klick_retour = retour;
    if (!retour.ok)
      return { statut: "BLOCKED", lu,
        grund: `la corbeille n offre aucun bouton « ↩ Wiederherstellen » (data-testid « psa-artikel-zurueck-… ») : RueckwegKnopf ne rend RIEN hors des rôles VERWALTUNG_RUECKWEG_ROLLEN. Détail : ${retour.grund}` };
    await warten(700);
    const a2 = await frageMitGrund(page, `${MARKE} retour d essai (bloc BE, fonction verwaltung-psa-artikel)`);
    lu.frage_retour = a2.box;
    if (!a2.ok) return { statut: "BLOCKED", lu, grund: `la question du retour n a pas abouti : ${a2.grund}` };

    const zurueck = await bisFakt(async () => {
      const z = await zeileSuchen(page, Z_BESTAND, ART_KORB);
      return z && bestandVon(z) === b0 ? z : null;
    }, 45);
    lu.retour_sekunden = zurueck.sekunden;
    const jetzt = await zeileSuchen(page, Z_BESTAND, ART_KORB);
    lu.zeile_nachher = jetzt && jetzt.text;
    lu.bestand_nachher = bestandVon(jetzt);
    lu.radar_nachher = (await sektion(page, Z_RADAR, 400)).titel;
    lu.toasts = await toasts(page);
    if (!zurueck.ok)
      return { statut: "FAIL", lu,
        grund: `le retour a été confirmé, mais « ${ART_KORB} » lit un stock de ${lu.bestand_nachher} au lieu de ${b0} après ${zurueck.sekunden} s` };
    return { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S89 · PSA & Kleidung › « ＋ » — commander
  //  LE PIÈGE DE CETTE LIGNE : elle porte le bouton « 📦 geliefert » ET, quand
  //  elle l est, la pastille « geliefert ». Le statut se lit dans la CLASSE de
  //  la pastille du td Status, jamais dans le texte de la ligne. Une commande
  //  neuve ne doit JAMAIS naître verte.
  //
  //  LE SECOND PIÈGE, PLUS DISCRET, ÉTAIT DANS LA RELECTURE. `bestRows` se trie
  //  par `datum` décroissant, tous les laufs écrivent le même jour et le même
  //  montant, le tri est stable : chercher l article rendait la commande du
  //  PREMIER lauf. L attente devenait vraie en zéro seconde même si
  //  « Speichern » n avait rien écrit, et la pastille — le SEUL fait que cette
  //  ancre doit prouver — était lue sur une ligne que le geste n avait pas
  //  créée. Une commande neuve qui naîtrait verte aurait rendu PASS. Le
  //  Lieferant porte donc le jeton du lauf, et c est par lui qu on relit.
  // ------------------------------------------------------------
  "verwaltung-psa-bestellung-anlegen": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    const lu = {};
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung", Z_BESTELL);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    const art = await psaArtikelSichern(page, ART_KORB, { bestand: 8, mindest: 2 });
    lu.artikel = { schon_da: !!art.schon_da, zeile: art.zeile && art.zeile.text };
    if (!art.ok) return { statut: "BLOCKED", lu, grund: `aucun article à commander, et sa création a échoué : ${art.grund}` };
    const offen = await labels(page, Z_BESTAND_FORM);
    if (offen.da) { await knopf(page, Z_BESTAND_FORM, "Abbrechen"); await warten(500); }

    const vorher = await zeilen(page, Z_BESTELL, ART_KORB);
    lu.bestellungen_vorher = vorher.n;
    lu.lieferant = LIEFERANT;
    lu.mit_marke_vorher = (await zeilen(page, Z_BESTELL, LIEFERANT)).n;
    lu.summen_vorher = (await sektion(page, Z_BESTELL, 300)).text;
    if (lu.mit_marke_vorher)
      return { statut: "BLOCKED", lu, grund: `une commande porte déjà le Lieferant « ${LIEFERANT} » : le jeton de ce lauf n est pas neuf, et la pastille relue ne prouverait pas ce que le geste vient de faire` };

    const best = await bestellungAnlegen(page, { artikel: ART_KORB, menge: 3, lieferant: LIEFERANT, betrag: BEST_BETRAG, datum: tag });
    lu.saisie = { form: best.form, felder: best.felder, sekunden: best.sekunden };
    if (!best.ok) return { statut: best.form ? "FAIL" : "BLOCKED", lu, grund: best.grund };

    const nach = await zeilen(page, Z_BESTELL, ART_KORB);
    lu.bestellungen_nachher = nach.n;
    lu.mit_marke_nachher = (await zeilen(page, Z_BESTELL, LIEFERANT)).n;
    lu.zeile = best.zeile.text;
    // La pastille relue est celle de la ligne qui porte le jeton de CE lauf.
    lu.status_chip = best.zeile.statusChip;
    lu.summen_nachher = (await sektion(page, Z_BESTELL, 300)).text;

    const manque = [];
    if (lu.mit_marke_nachher !== 1) manque.push(`${lu.mit_marke_nachher} ligne(s) portent le Lieferant « ${LIEFERANT} » au lieu d une seule : la commande de ce lauf n est plus identifiable`);
    if (!String(best.zeile.text).includes(LAUF)) manque.push(`la ligne relue ne porte pas le jeton de ce lauf (${LAUF}) : « ${String(best.zeile.text).slice(0, 160)} »`);
    if (nach.n !== vorher.n + 1) manque.push(`la liste porte ${nach.n} commande(s) « ${ART_KORB} » au lieu de ${vorher.n + 1}`);
    if (!hatBetrag(best.zeile.text, BEST_BETRAG)) manque.push(`la ligne n écrit pas ${eur(BEST_BETRAG)}`);
    const klasse = String((lu.status_chip || {}).klasse || "");
    if (!klasse) manque.push("la ligne ne porte aucune pastille de statut : le statut est illisible");
    else if (/gruen/.test(klasse)) manque.push(`la commande naît « geliefert » (pastille ${klasse}) : aucune commande ne doit être créée livrée`);
    else if (!/blau|orange/.test(klasse)) manque.push(`la pastille de statut porte la classe inattendue « ${klasse} » (attendu blau « bestellt » ou orange « offen »)`);
    return manque.length ? { statut: "FAIL", lu, grund: manque.join(" ; ") } : { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S89 · PSA & Kleidung › « ✓ Buchen » et « ↩ zurücknehmen »
  //  La livraison fait DEUX gestes d argent : elle monte le stock de l article
  //  et crée une Kostenposition « PSA & Kleidung ». Le retour défait
  //  EXACTEMENT les deux. On mesure donc les deux, des deux côtés : le stock
  //  sur l écran PSA, la ligne de coût sur l écran Kosten.
  // ------------------------------------------------------------
  "verwaltung-psa-livraison": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    const lu = {};
    const kostenZeile = `PSA-Bestellung: ${ART_LIEFER}`;
    const kostenLesen = async () => {
      const n = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Kosten", Z_KOSTEN);
      if (!n.ok) return { ok: false, grund: n.grund };
      const r = await zeilen(page, Z_KOSTEN, kostenZeile);
      return { ok: true, n: r.n, zeilen: (r.zeilen || []).map((z) => z.text).slice(0, 4) };
    };
    const zurueckZuPsa = async () => zumSchirm(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung", Z_BESTELL);

    let nav = await zurueckZuPsa();
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    // ① l article et la commande à livrer : fabriqués ici s ils manquent.
    const art = await psaArtikelSichern(page, ART_LIEFER, { bestand: 0, mindest: null });
    lu.artikel = { schon_da: !!art.schon_da, zeile: art.zeile && art.zeile.text };
    if (!art.ok) return { statut: "BLOCKED", lu, grund: `aucun article à livrer, et sa création a échoué : ${art.grund}` };
    const offenForm = await labels(page, Z_BESTAND_FORM);
    if (offenForm.da) { await knopf(page, Z_BESTAND_FORM, "Abbrechen"); await warten(500); }
    const b0 = bestandVon(art.zeile);
    lu.bestand_vorher = b0;

    let zeile = await zeileSuchen(page, Z_BESTELL, ART_LIEFER);
    const liefernOffen = zeile && !/gruen/.test(String((zeile.statusChip || {}).klasse || ""));
    if (!liefernOffen) {
      // Le Lieferant porte le jeton du lauf : sans lui, la relecture de la
      // commande neuve tomberait sur celle d un passage precedent (meme article,
      // meme jour, meme montant), et la livraison se jouerait sur une autre ligne.
      const best = await bestellungAnlegen(page, { artikel: ART_LIEFER, menge: LIEFER_MENGE, lieferant: LIEFERANT, betrag: LIEFER_BETRAG, datum: tag });
      lu.vorbereitung = { form: best.form, felder: best.felder };
      if (!best.ok) return { statut: "BLOCKED", lu, grund: `aucune commande ouverte à livrer, et sa création a échoué : ${best.grund}` };
      zeile = best.zeile;
    }
    lu.zeile_vorher = zeile.text;
    lu.status_vorher = zeile.statusChip;

    lu.kosten_vorher = await kostenLesen();
    nav = await zurueckZuPsa();
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: `retour sur « PSA & Kleidung » impossible : ${nav.grund}` };

    // ② la livraison : une question SANS motif, bouton « Buchen ».
    const buchen = await zeileKnopf(page, Z_BESTELL, ART_LIEFER, "📦");
    lu.klick_buchen = buchen;
    if (!buchen.ok) return { statut: "BLOCKED", lu, grund: `la ligne n offre pas « 📦 geliefert » : ${buchen.grund}` };
    await warten(700);
    const frage = await frageLesen(page);
    lu.frage_buchen = frage;
    if (!frage.da) return { statut: "BLOCKED", lu, grund: "le clic sur « 📦 geliefert » n a ouvert aucune boîte de confirmation : le geste s arrête sans rien poser ni rien dire" };
    const ok = await frageOk(page);
    if (!ok.ok) return { statut: "BLOCKED", lu, grund: `la confirmation « Buchen » n a pas abouti : ${ok.grund}` };

    const geliefert = await bisFakt(async () => {
      const z = await zeileSuchen(page, Z_BESTAND, ART_LIEFER);
      const bz = await zeileSuchen(page, Z_BESTELL, ART_LIEFER);
      const grun = bz && /gruen/.test(String((bz.statusChip || {}).klasse || ""));
      return z && bestandVon(z) === (b0 || 0) + LIEFER_MENGE && grun ? { stock: z, best: bz } : null;
    }, 60);
    lu.lieferung_sekunden = geliefert.sekunden;
    const nachStock = await zeileSuchen(page, Z_BESTAND, ART_LIEFER);
    const nachBest = await zeileSuchen(page, Z_BESTELL, ART_LIEFER);
    lu.bestand_nach_lieferung = bestandVon(nachStock);
    lu.status_nach_lieferung = nachBest && nachBest.statusChip;
    lu.toasts_lieferung = await toasts(page);
    if (!geliefert.ok)
      return { statut: "FAIL", lu,
        grund: `après « Buchen » : stock ${lu.bestand_nach_lieferung} (attendu ${(b0 || 0) + LIEFER_MENGE}), pastille de statut « ${JSON.stringify(lu.status_nach_lieferung)} » (attendue gruen) après ${geliefert.sekunden} s` };

    lu.kosten_nach_lieferung = await kostenLesen();
    nav = await zurueckZuPsa();
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: `retour sur « PSA & Kleidung » impossible après la livraison : ${nav.grund}` };
    if (!lu.kosten_nach_lieferung.ok || lu.kosten_nach_lieferung.n <= (lu.kosten_vorher.n || 0))
      return { statut: "FAIL", lu,
        grund: `la livraison a monté le stock mais aucune Kostenposition « ${kostenZeile} » n apparaît à l écran Kosten (${(lu.kosten_vorher || {}).n} avant, ${(lu.kosten_nach_lieferung || {}).n} après)` };
    if (!(lu.kosten_nach_lieferung.zeilen || []).some((t) => hatBetrag(t, LIEFER_BETRAG)))
      return { statut: "FAIL", lu, grund: `la Kostenposition créée par la livraison n écrit pas ${eur(LIEFER_BETRAG)} : ${JSON.stringify(lu.kosten_nach_lieferung.zeilen)}` };

    // ③ le retour : les deux gestes se défont, et rien de plus.
    const storno = await zeileKnopf(page, Z_BESTELL, ART_LIEFER, null, { testidPraefix: "psa-lieferung-zurueck-" });
    lu.klick_storno = storno;
    if (!storno.ok)
      return { statut: "BLOCKED", lu,
        grund: `la livraison est posée mais la ligne n offre aucun « ↩ Lieferung zurücknehmen » (data-testid « psa-lieferung-zurueck-… ») : RueckwegKnopf ne rend RIEN hors des rôles VERWALTUNG_RUECKWEG_ROLLEN. Détail : ${storno.grund}` };
    await warten(700);
    const a3 = await frageMitGrund(page, `${MARKE} retour de livraison d essai (bloc BE, fonction verwaltung-psa-livraison)`);
    lu.frage_storno = a3.box;
    if (!a3.ok) return { statut: "BLOCKED", lu, grund: `la question du retour de livraison n a pas abouti : ${a3.grund}` };

    const zurueck = await bisFakt(async () => {
      const z = await zeileSuchen(page, Z_BESTAND, ART_LIEFER);
      const bz = await zeileSuchen(page, Z_BESTELL, ART_LIEFER);
      const nichtGruen = bz && !/gruen/.test(String((bz.statusChip || {}).klasse || ""));
      return z && bestandVon(z) === b0 && nichtGruen ? { stock: z, best: bz } : null;
    }, 60);
    lu.storno_sekunden = zurueck.sekunden;
    const endStock = await zeileSuchen(page, Z_BESTAND, ART_LIEFER);
    const endBest = await zeileSuchen(page, Z_BESTELL, ART_LIEFER);
    lu.bestand_nach_storno = bestandVon(endStock);
    lu.status_nach_storno = endBest && endBest.statusChip;
    lu.toasts_storno = await toasts(page);
    lu.kosten_nach_storno = await kostenLesen();
    await zurueckZuPsa();

    const manque = [];
    if (!zurueck.ok) manque.push(`stock ${lu.bestand_nach_storno} au lieu de ${b0}, pastille « ${JSON.stringify(lu.status_nach_storno)} » (attendue blau/orange) après ${zurueck.sekunden} s`);
    if (lu.kosten_nach_storno.ok && lu.kosten_nach_storno.n !== (lu.kosten_vorher.n || 0))
      manque.push(`les lignes de coût « ${kostenZeile} » comptent ${lu.kosten_nach_storno.n} au lieu de ${lu.kosten_vorher.n} : le retour n a pas retiré la position créée`);
    lu.bilanz = {
      bestand: [b0, lu.bestand_nach_lieferung, lu.bestand_nach_storno],
      kosten: [(lu.kosten_vorher || {}).n, (lu.kosten_nach_lieferung || {}).n, (lu.kosten_nach_storno || {}).n],
    };
    // Avant de rendre la main, on laisse la page finir d écrire : une écriture
    // en vol abandonnée avec l onglet ne part qu au prochain chargement, ou jamais.
    lu.schreibungen = await schreibungenAbwarten(page, 60);
    return manque.length ? { statut: "FAIL", lu, grund: manque.join(" ; ") } : { statut: "PASS", lu };
  },
};
