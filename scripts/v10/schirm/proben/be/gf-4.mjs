// ============================================================
//  BLOC BE · gf · lot 4 — 3 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S50  chefin-ma-ansicht  Mitarbeiter-Ansicht › regarder par les yeux d'un salarié
//   S50  chefin-kosten-zuordnung  Kosten-Zuordnung / Kostenmodell — lire et corriger la répartition
//   S51  chefin-rentab-defizit  Rentabilität je Baustelle / Defizit-Analyse — lecture
// ============================================================
//
//  LA REGLE QUI COMMANDE TOUT CE FICHIER (ordre de Wilfrid du 13.09 : « ne pas
//  effacer les donnees de test »). Le staging porte la campagne VT2609 jouee
//  sur quatorze jours. Une recette a le droit de defaire CE QU ELLE A FABRIQUE
//  ELLE-MEME. Elle n a PAS le droit de decider, defaire, ecraser ni rouvrir un
//  objet TROUVE dans le monde — ni pour jouer la fonction, ni pour se fabriquer
//  une precondition. Quand la precondition ne peut pas naitre sans toucher au
//  monde, ce lot rend BLOCKED en nommant ce qui manque. Un BLOCKED honnete vaut
//  mieux qu un vert paye par une donnee detruite.
//
//  CE QUE CE LOT MESURE, ET POURQUOI DE CETTE FACON.
//
//  1) « chefin-ma-ansicht » ne se prouve pas par un clic sur un nom. La fiche
//     nomme quatre faits : le groupe « Mitarbeiter-Ansicht » existe pour la GF
//     (`.side-grp.mvs-grp`), la vue montee porte le mot de la maison
//     (`.ma-nurlesen`, MA_ANSICHT_SPERRWORT), les commandes d ecriture sont
//     INERTES, et la sortie REND LA MAIN a la Disposition au lieu de
//     deconnecter (n°297). L inertie est relue sur DEUX temoins : le selecteur
//     de langue de l en-tete (`select.ma-lang[disabled]`, App.jsx l.13479) et
//     le bouton de depot d un Antrag libre
//     (`[data-testid=antrag-sonstige][disabled]`, App.jsx l.14868) — la fiche
//     nomme les Anträge parmi les ~60 commandes desarmees.
//
//     LE N°302 SE MESURE SANS RIEN ECRIRE. Le fait est « ouvrir la vue n ecrit
//     AUCUN accuse de lecture ». Le drapeau qui le porte est UNIQUE :
//     `quittiert = maAnsichtLesequittung(viewAs).quittiert` (App.jsx l.14751).
//     Ce meme drapeau commande deux choses — l effet qui marque les messages
//     « lus » au passage sur le segment « Disposition » (l.14758-14761) ET la
//     presence des boutons de signature du Schwarzes Brett
//     (MaAnschlaege.jsx l.134-140). Le premier chemin ECRIT, et il ecrit sur un
//     homme de la campagne, sans retour possible : ce lot n y touche jamais.
//     Le second ne fait que RENDRE : ouvrir l onglet Chat sans quitter le
//     segment par defaut (« Schichten ») n appelle aucune ecriture — l effet
//     est garde par `seg==="dispo"`, et `chatRepository.alsGelesen` de
//     MaChatSchichten est garde par `nurLesen` et par l ouverture d une
//     conversation. On lit donc le drapeau la ou il se voit sans cout : sous
//     `quittiert === false`, AUCUN `.ma-an-f .linkbtn` n existe dans les
//     annonces. Sans annonce affichee, le fait n est pas mesurable sur cet
//     homme : le lot rend BLOCKED au lieu de rendre un vert.
//
//  2) « chefin-kosten-zuordnung » porte DEUX gestes dans la fiche : le reglage
//     du Kostenmodell (les deux boites « Kostenmodell ändern? » et « Auf
//     Standard zurücksetzen? ») et la decision sur un Vorschlag.
//
//     A. LE KOSTENMODELL est joue, parce qu il se joue sans detruire : le
//        reglage d une categorie s ecrit dans `einstellungen.kostenmodell` et
//        le retour au standard EFFACE la clef (repository.js l.203-206), donc
//        la categorie retrouve exactement l etat d avant. Mais le montant
//        affiche par `.ki-betrag` ne vaut QUE pour la periode affichee
//        (`kostenInventar` filtre par `inPeriode`, logic.js l.283-285) alors
//        que le reglage porte sur TOUS LES TEMPS : un « 0,00 € » lu sur
//        « Tag » ou « Woche » ne protege rien. La periode est donc posee
//        explicitement sur « Jahr » AVANT de lire l inventaire, et la ligne
//        n est retenue que si elle ne porte AUCUNE position sur cette annee
//        (sous-ligne `.ki-kat-sub` sans le moindre chiffre, KostenInventar.jsx
//        l.147-151). Sans une telle ligne, BLOCKED. Le retour au standard est
//        tente SUR TOUS LES CHEMINS DE SORTIE, y compris les FAIL.
//        CE QUI NE REVIENT PAS EN ARRIERE, ET QU IL FAUT SAVOIR : les deux
//        ecritures laissent chacune leur ligne au Verlauf, et
//        `herkunftFelder(akteur)` repose sur `einstellungen` le nom de la sonde
//        et l heure du jour (repository.js l.193, l.207). Le REGLAGE ressort
//        identique ; le tampon « qui a touche ces reglages en dernier », non.
//        Ce fichier ne promet donc pas une maison intacte : il promet un
//        reglage rendu, et il nomme ce qui reste.
//     B. LA FILE DES VORSCHLAEGE N EST PAS JOUEE, ET C EST LA REPARATION.
//        « Vorschlag annehmen » sur une carte trouvee colle definitivement le
//        montant sur la Baustelle du Vorschlag (repository.js l.243-248, puis
//        la RPC `kosten_zuordnung_bestaetigen`) : la Rentabilität, la
//        Defizit-Analyse et le Gewinn de ce chantier changent pour de bon — les
//        trois ecrans que « chefin-rentab-defizit » relit dans le meme lot. Et
//        « Zurücksetzen » n est pas un retour : il fait `delete
//        zuordnungen[kostenId]` (l.240-241), donc il DETRUIT le `ts` et les
//        `herkunftFelder` que le Wortlaut 24.07 impose, et un second clic les
//        recree au nom de la sonde. Aucun de ces deux chemins n appartient a
//        un instrument. La file est donc LUE (comptes, pastilles par leur
//        classe, boutons armes), et le geste rend BLOCKED : la recette n a
//        fabrique aucune Kostenposition qu elle aurait le droit de trancher.
//     NOTE POUR LE PUPITRE : la fiche place les deux boites sur l ecran
//     « Kostenmodell (statkosten) ». Au code, elles vivent dans
//     KostenInventar.jsx, qui n est rendu QUE sur `statzuord`
//     (StatistikBereich.jsx l.1838) ; `statkosten` rend KostenTab, qui n a ni
//     l une ni l autre. La recette va donc la ou le geste existe.
//
//  3) « chefin-rentab-defizit » est une LECTURE : on relit ce que la fiche
//     annonce (erloes, kosten, marge, le drapeau defizit porte par `tr.st-neg`)
//     puis on ouvre l analyse d un chantier. Deux assertions tranchent, la ou
//     le lot se contentait de relever. D abord la CIBLE : `analyse(r)` passe la
//     Baustelle par `sessionStorage` dans un try/catch muet, et DefizitTab
//     retombe sur `zeilen.find(r => r.defizit)` ou `zeilen[0]` des que la clef
//     manque (StatistikBereich.jsx l.1605-1614) — un `.st-verdict` existe donc
//     SANS aucun clic. Le nom lu dans le selecteur de la Defizit-Analyse doit
//     redire la ligne cliquee, sinon FAIL. Ensuite le TROISIEME ETAT du n°46
//     que la fiche nomme dans ses « Bords » : la classe de `.st-verdict` doit
//     valoir `neg` quand la ligne portait `st-neg`, `warn` quand l Erlös relu
//     vaut 0,00 € avec des couts (`erloesFehlt`, logic.js l.1240-1242), `pos`
//     sinon. Le Zahlen-Cockpit est relu en prime, parce que la fiche nomme le
//     double calcul historique du n°46 ; il est MESURE, il ne tranche pas (il
//     ne filtre aucune periode et ne compte ni Material ni Pauschal-Umlage :
//     un ecart y serait legitime).
//
//  AUCUN LIBELLE TRADUIT NE SERT DE CIBLE. Les ecrans se visent par
//  `data-view`, les pastilles par leur CLASSE (`gruen`/`grau`/`gold`), les
//  boutons d une carte de Zuordnung par leur classe (`btn ok`, `btn ghost`),
//  les sections par leur pictogramme (`📥`, `✅`, `🧮`), la periode par sa
//  PLACE dans PERIODEN et par la valeur ecrite dans `sessionStorage`, une
//  categorie vide par l ABSENCE DE CHIFFRE dans sa sous-ligne. Aucune date
//  ecrite n est comparee a un gabarit : `dateLabel` passe par
//  `toLocaleDateString(activeLocale())` (src/lib/dates.js l.9) et change de
//  separateur et d ordre avec la langue. La GF joue en allemand, mais
//  l instrument n en depend pas.
// ============================================================
import { maName, warten, zahl } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT (locaux exprès : un lot ne modifie aucun fichier
//  partage, et n en depend que pour ce qui existe deja).
// ------------------------------------------------------------

/** Relit la page jusqu a ce que `fn` rende quelque chose de vrai, ou jusqu au
 *  cap. Une navigation en cours tue un evaluate (« Execution context was
 *  destroyed ») : ce n est pas un resultat, c est une page qui bouge — on
 *  reessaie au lieu de conclure. */
async function abwarten(page, fn, arg = null, sekunden = 15) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    if (r) return r;
    if (Date.now() > fin) return null;
    await warten(400);
  }
}

/** Ce que les toasts de la maison disent en ce moment (App.jsx l.1892). Un
 *  refus de porte (mois clos, droit retire) passe par la, et par rien d autre. */
const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts [data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) })));

/** La boite de la maison (components/Bestaetigen.jsx) : son titre, son motif
 *  s il en faut un, et sa validation. On rend ce qu on a LU dans la boite :
 *  un geste qui passe par une question ne se prouve pas sans elle. */
async function frageBestaetigen(page, grund = null) {
  const offen = await abwarten(page, () => {
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    if (!b) return null;
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return {
      titel: n((b.querySelector(".modal-h") || {}).innerText).slice(0, 160),
      text: n((b.querySelector(".frage-t") || {}).innerText).slice(0, 200),
      eingabe: !!b.querySelector(".frage-voll"),
    };
  }, null, 8);
  if (!offen) return { boite: null, valide: false, grund: "aucune boite frage() ne s est ouverte" };
  if (offen.eingabe) {
    await page.evaluate((g) => {
      const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
      const f = b && b.querySelector("textarea.frage-voll, input.frage-voll");
      if (!f) return;
      const proto = f.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      f.focus(); setter.call(f, String(g || "VT2609 · bloc BE"));
      f.dispatchEvent(new Event("input", { bubbles: true }));
      f.dispatchEvent(new Event("change", { bubbles: true }));
    }, grund);
    await warten(400);
  }
  // Le bouton de droite (`.btn-prim`) porte un libelle traduit ; sa PLACE et sa
  // classe, elles, ne le sont pas. Un bouton ferme n est jamais « clique » :
  // il dirait pourquoi dans son `title`, et on le rapporte.
  const valide = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim") || document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton .btn-prim dans la boite" };
    if (b.disabled) return { ok: false, grund: `bouton ferme : ${b.getAttribute("title") || "sans motif"}` };
    b.click(); return { ok: true };
  });
  await warten(900);
  const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  return { boite: offen, valide: !!valide.ok, grund: valide.ok ? "" : valide.grund, boite_reste: reste };
}

/** Atteindre un ecran du menu lateral. `naviZu` conclut sur l EGALITE du
 *  libelle actif, qui est traduit ; quand il refuse, on relit `data-view`, le
 *  seul nom unique du menu (App.jsx l.3072) — un rouge d instrument ne doit
 *  pas se lire comme un ecran absent. */
async function zumBereich(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  if (r.ok) return { ok: true, wie: "libelle actif", aktiv: r.aktiv };
  const parVue = await abwarten(page, (v) => {
    const b = document.querySelector(".side-grp-items button.on");
    if (!b) return null;
    return b.getAttribute("data-view") === v ? { view: v } : null;
  }, vue, 8);
  if (parVue) return { ok: true, wie: "data-view", aktiv: r.aktiv, hinweis: r.grund || "" };
  return { ok: false, grund: r.grund || `entree « ${eintrag} » (vue ${vue}) non atteinte`, aktiv: r.aktiv };
}

/** La vue empruntee couvre toute l app : tant qu elle est montee, il n y a pas
 *  de barre laterale. Les gestes suivants commencent donc par en sortir. */
async function zurDisposition(page) {
  const etat = await page.evaluate(() => ({ ma: !!document.querySelector(".maapp"), nav: !!document.querySelector(".side-nav") }));
  if (etat.nav) return { wo: "disposition" };
  if (!etat.ma) return { wo: "inconnu" };
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".mahead-r button.iconbtn")].pop();
    if (b) b.click();
  });
  const revenu = await abwarten(page, () => (document.querySelector(".side-nav") ? { nav: true } : null), null, 15);
  return { wo: revenu ? "disposition" : "vue empruntee, sortie sans effet" };
}

/** La periode de l ecran Statistik, telle que l ONGLET la porte
 *  (`PERIODE_MERK_KEY = "statistik:periode"`, logic.js l.68). C est une VALEUR,
 *  jamais un libelle : elle ne se traduit pas. */
const periodeLesen = (page) => page.evaluate(() => {
  try { return sessionStorage.getItem("statistik:periode"); } catch { return null; }
});

/** Poser la periode sur « Jahr » — la seule fenetre qui couvre les quatorze
 *  jours de la campagne d un seul regard, donc la seule ou « 0,00 € » et
 *  « aucune position » veulent dire quelque chose. La barre de periode ne vit
 *  pas sur `statzuord` : elle est rendue par RentabilitaetTab et par DefizitTab
 *  (StatistikBereich.jsx l.1059, l.1687), et le choix voyage par l onglet. On
 *  va donc la poser la ou elle existe, puis on revient. La periode se choisit
 *  par la PLACE du bouton : PERIODEN = [tag, woche, monat, jahr]. */
async function periodeAufJahr(page, o) {
  const vorher = await periodeLesen(page);
  if (vorher === "jahr") return { ok: true, wie: "deja posee par l onglet", vorher };
  const nav = await zumBereich(page, o, "STATISTIK", "Rentabilität je Baustelle", "rentab");
  if (!nav.ok) return { ok: false, vorher, grund: `ecran Rentabilität (rentab) non atteint pour y poser la periode : ${nav.grund}` };
  const barre = await abwarten(page, () => (document.querySelectorAll(".st-period .seg button").length >= 4 ? { da: true } : null), null, 25);
  if (!barre) return { ok: false, vorher, grund: "l ecran rentab ne rend pas la barre de periode (.st-period .seg button) en 25 s" };
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".st-period .seg button")][3];
    if (b && !/\bon\b/.test(b.className)) b.click();
  });
  await warten(2000);
  const nachher = await periodeLesen(page);
  if (nachher !== "jahr") {
    return { ok: false, vorher, nachher, grund: `le quatrieme bouton de periode a ete clique et l onglet porte toujours « ${nachher || "rien"} » au lieu de « jahr »` };
  }
  return { ok: true, wie: "posee depuis rentab", vorher, nachher };
}

/** Les lignes de l inventaire des couts (KostenInventar.jsx).
 *  `leer` : la sous-ligne ne porte AUCUN chiffre. Le composant y ecrit
 *  « {anzahl} Position(en) » ou « noch keine Position » (l.147-151) — la
 *  presence d un chiffre dit `anzahl > 0` dans toutes les langues. */
const inventarLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".ki-zeile")].map((z, i) => {
    const sel = z.querySelector("select.ki-wahl");
    const sub = n((z.querySelector(".ki-kat-sub") || {}).innerText);
    return {
      i,
      kategorie: n((z.querySelector(".ki-kat b") || {}).innerText),
      positionen: sub,
      leer: !/\d/.test(sub),
      betrag: n((z.querySelector(".ki-betrag") || {}).innerText),
      wirkung: sel ? sel.value : null,
      optionen: sel ? [...sel.options].map((x) => x.value) : [],
      gesperrt: sel ? !!sel.disabled : null,
      standard: !z.querySelector("button.ki-reset"),
      eigene_regel: !!z.querySelector(".ki-status .wchip.amber"),
      ergebnis: n((z.querySelector(".ki-wirkt-t") || {}).innerText),
    };
  });
});

/** COMBIEN de categories s ecartent du standard, selon la maison elle-meme.
 *  La pastille `.wchip.gold` de l en-tete de l inventaire porte `geregelt`
 *  (KostenInventar.jsx l.253-254) : un compte que la sonde n a pas ecrit, et
 *  qui ne depend d aucune valeur posee sur un `<select>`. Rend `null` quand la
 *  section 🧮 n est pas montee, `0` quand aucune categorie n est reglee. */
const angepasstLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  for (const sec of document.querySelectorAll("section.sec")) {
    if (n((sec.querySelector(".sec-n") || {}).innerText) !== "🧮") continue;
    const g = sec.querySelector(".sec-h .wchip.gold");
    if (!g) return 0;
    const m = n(g.innerText).match(/\d+/);
    return m ? +m[0] : 0;
  }
  return null;
});

/** Les cartes de la Kosten-Zuordnung, rangees par la SECTION qui les porte.
 *  Les deux sections se reconnaissent a leur pictogramme (`📥` la file des
 *  Vorschläge, `✅` ce qui est deja decide) : le titre, lui, est traduit.
 *  LECTURE SEULE — ce lot ne tranche aucune de ces cartes (voir l en-tete). */
const zuordnungLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const carte = (k) => {
    const chip = k.querySelector(".kf-item-h .kf-chip");
    const z = [...k.querySelectorAll(".kf-item-z span")].map((x) => n(x.innerText));
    return {
      titel: n((k.querySelector(".kf-item-t") || {}).innerText),
      chip_text: chip ? n(chip.innerText) : null,
      chip_klasse: chip ? String(chip.className) : null,
      karte_klasse: String(k.className),
      betrag: z[0] || null,
      kategorie: z[1] || null,
      datum: z[2] || null,
      quelle: z[3] || null,
      vorschlag: n((k.querySelector(".kf-item-g") || {}).innerText).slice(0, 200),
      knoepfe: [...k.querySelectorAll(".st-actions button")].map((b) => ({ klasse: String(b.className), text: n(b.innerText), zu: !!b.disabled })),
    };
  };
  const out = { offen: [], erledigt: [], kopf: {} };
  for (const sec of document.querySelectorAll("section.sec")) {
    const ic = n((sec.querySelector(".sec-n") || {}).innerText);
    const titel = n((sec.querySelector(".sec-t") || {}).innerText);
    const cartes = [...sec.querySelectorAll(".kf-liste .kf-item")].map(carte);
    if (ic === "📥") { out.offen = cartes; out.kopf.vorschlaege = titel; }
    if (ic === "✅") { out.erledigt = cartes; out.kopf.erledigt = titel; }
    if (ic === "🧮") { out.kopf.inventar = titel; out.kopf.inventar_chips = [...sec.querySelectorAll(".sec-h .wchip")].map((w) => n(w.innerText)); }
  }
  return out;
});

/** Le retour au standard d une categorie, tente sur TOUS les chemins de
 *  sortie. Un changement reussi dont le retour a echoue laisse le monde
 *  change : la sortie de secours reessaie, et DIT ce qu elle a obtenu. */
async function standardWiederherstellen(page, i) {
  const noetig = await page.evaluate((k) => {
    const z = document.querySelectorAll(".ki-zeile")[k];
    if (!z) return { zeile: false };
    return { zeile: true, reset_da: !!z.querySelector("button.ki-reset") };
  }, i);
  if (!noetig.zeile) return { noetig: null, ok: false, grund: "la ligne d inventaire n est plus montee : impossible de verifier le retour au standard" };
  if (!noetig.reset_da) return { noetig: false, ok: true, grund: "la categorie est deja au standard (aucun bouton ↺)" };
  const geklickt = await page.evaluate((k) => {
    const z = document.querySelectorAll(".ki-zeile")[k];
    const b = z && z.querySelector("button.ki-reset");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, i);
  if (!geklickt) return { noetig: true, ok: false, grund: "le bouton ↺ Standard n a pas pu etre clique" };
  const boite = await frageBestaetigen(page);
  if (!boite.valide) return { noetig: true, ok: false, boite: boite.boite, grund: `la boite « Auf Standard zurücksetzen? » n a pas pu etre confirmee : ${boite.grund}` };
  const weg = await abwarten(page, (k) => {
    const z = document.querySelectorAll(".ki-zeile")[k];
    if (!z) return null;
    return z.querySelector("button.ki-reset") ? null : { standard: true };
  }, i, 25);
  return weg
    ? { noetig: true, ok: true, grund: "le bouton ↺ a disparu : la categorie est revenue au standard" }
    : { noetig: true, ok: false, grund: "le bouton ↺ Standard est toujours la 25 s apres la confirmation : le magasin porte encore un reglage, A REMETTRE A LA MAIN" };
}

export const GESTE = {
  // ============================================================
  //  S50 · Mitarbeiter-Ansicht : regarder par les yeux d un salarie.
  //
  //  Le geste complet de la fiche : ouvrir le groupe, choisir l homme NOMME
  //  (jamais un autre), lire la vue montee (le mot, deux temoins d inertie),
  //  lire le drapeau du n°302 la ou il se voit SANS ECRIRE, puis SORTIR — et
  //  prouver que la sortie est un retour, pas une deconnexion.
  // ============================================================
  "chefin-ma-ansicht": async (page, o) => {
    await zurDisposition(page);

    // 1. LE PREALABLE DE LA FICHE : le groupe n existe que pour master/chefin,
    //    et seulement s il y a des Mitarbeiter en Stammdaten.
    const gruppe = await page.evaluate(() => {
      const grp = document.querySelector(".side-grp.mvs-grp");
      if (!grp) return { da: false };
      const h = grp.querySelector(".side-grp-h");
      const sichtbar = () => [...grp.querySelectorAll(".side-grp-items button")].some((b) => b.getClientRects().length > 0);
      if (!sichtbar() && h) { h.scrollIntoView({ block: "center", behavior: "instant" }); h.click(); }
      return { da: true, kopf: String((h && h.innerText) || "").replace(/\s+/g, " ").trim() };
    });
    if (!gruppe || !gruppe.da) {
      return { statut: "BLOCKED", lu: { gruppe: null },
        grund: "aucun groupe « Mitarbeiter-Ansicht » dans la barre laterale (.side-grp.mvs-grp absent) : istAdmin(drole) faux pour ce compte, ou aucun Mitarbeiter en Stammdaten (App.jsx l.3075)" };
    }
    await warten(700);
    const namen = await page.evaluate(() => [...document.querySelectorAll(".side-grp.mvs-grp .side-grp-items button")]
      .map((b) => String(b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
    if (!namen.length) {
      return { statut: "BLOCKED", lu: { gruppe }, grund: "le groupe « Mitarbeiter-Ansicht » est la mais ne rend aucun nom (.side-grp.mvs-grp .side-grp-items button) : le groupe ne s est pas deplie, ou la liste des Mitarbeiter est vide" };
    }
    // AUCUN REPLI SUR `namen[0]`. Emprunter l identite d un salarie que la
    // recette n a pas choisi, c est ouvrir le dossier d un homme de la
    // campagne au hasard — et le rapport nommerait alors un autre que celui
    // qu il croit nommer. Sans l homme demande, on le DIT.
    const gewollt = maName("m01");
    const ziel = namen.find((x) => x.includes(gewollt)) || null;
    if (!ziel) {
      return { statut: "BLOCKED", lu: { gruppe, namen, angefragt: gewollt },
        grund: `l homme « ${gewollt} » n est pas dans le groupe « Mitarbeiter-Ansicht » ; entrees trouvees : ${namen.slice(0, 12).join(" · ")}${namen.length > 12 ? " …" : ""}. Ce lot n emprunte pas l identite d un autre salarie a sa place` };
    }

    // 2. LE GESTE : onPick(name) → setViewAsMa(name).
    const geklickt = await page.evaluate((z) => {
      const b = [...document.querySelectorAll(".side-grp.mvs-grp .side-grp-items button")]
        .find((x) => String(x.innerText || "").replace(/\s+/g, " ").trim() === z);
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, ziel);
    if (!geklickt) return { statut: "FAIL", lu: { namen, ziel }, grund: `le nom « ${ziel} » etait dans la liste et n a plus ete trouve au clic` };

    // 3. LA RELECTURE : la coquille du Mitarbeiter, montee en vue empruntee.
    const ansicht = await abwarten(page, () => {
      const app = document.querySelector(".maapp");
      if (!app) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const austritt = [...document.querySelectorAll(".mahead-r button.iconbtn")].pop() || null;
      const tabs = [...document.querySelectorAll("nav.tabbar button")];
      const chat = tabs[2] || null;
      const band = app.querySelector(".ma-nurlesen");
      const lang = app.querySelector("select.ma-lang");
      return {
        name: n((app.querySelector(".ma-name") || {}).innerText),
        nurlesen_band: !!band,
        nurlesen_text: band ? n(band.innerText).slice(0, 220) : null,
        sprache_gesperrt: !!(lang && lang.disabled),
        // Le mot qui dit POURQUOI (n°303) : sous nurLesen le `title` du
        // selecteur porte MA_ANSICHT_SPERRWORT, sinon « Sprache / Language ».
        // On releve qu il n est pas vide ; sa langue ne nous regarde pas.
        sprache_titel: lang ? String(lang.getAttribute("title") || "") : null,
        inerte_bedienelemente: app.querySelectorAll("[disabled]").length,
        austritt_titel: austritt ? austritt.getAttribute("title") : null,
        tabs: tabs.map((b) => n(b.innerText)),
        chat_glocke: chat && chat.querySelector(".tab-badge") ? n(chat.querySelector(".tab-badge").innerText) : null,
      };
    }, null, 20);
    if (!ansicht) {
      return { statut: "FAIL", lu: { namen, ziel }, grund: `le nom « ${ziel} » a ete clique et aucune coquille Mitarbeiter (.maapp) ne s est montee en 20 s` };
    }

    // 4. LE SECOND TEMOIN D INERTIE. Le selecteur de langue vit dans l en-tete
    //    et pourrait etre le seul controle desarme de la maison. La fiche nomme
    //    les Anträge parmi les ~60 commandes : l onglet est ouvert (lecture
    //    pure — MaAntraege ne lit que ses propres demandes) et le bouton du
    //    huitieme depot, vise par son `data-testid`, doit etre ferme.
    await page.evaluate(() => { const t = [...document.querySelectorAll("nav.tabbar button")][4]; if (t) t.click(); });
    const antraege = await abwarten(page, () => {
      const b = document.querySelector("[data-testid=antrag-sonstige]");
      if (!b) return null;
      return { da: true, zu: !!b.disabled, titel: String(b.getAttribute("title") || "") };
    }, null, 20) || { da: false, zu: null, titel: null };

    // 5. LE N°302, MESURE SANS RIEN ECRIRE. `quittiert` est UN seul drapeau :
    //    il commande l effet qui marque les messages « lus » sur le segment
    //    « Disposition » ET la presence des boutons de signature du Schwarzes
    //    Brett. Le premier chemin ECRIT sur un homme de la campagne, sans
    //    retour : ce lot n y va jamais. Le second ne fait que rendre. On ouvre
    //    donc l onglet Chat, on NE TOUCHE PAS au segment (« Schichten » par
    //    defaut), et on compte les boutons de `.ma-an-f` : sous
    //    `quittiert === false` il n y en a AUCUN (MaAnschlaege.jsx l.134-140).
    await page.evaluate(() => { const t = [...document.querySelectorAll("nav.tabbar button")][2]; if (t) t.click(); });
    const brett = await abwarten(page, () => {
      const w = document.querySelector(".ma-anschlaege");
      if (!w) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return {
        anschlaege: w.querySelectorAll(".ma-an-item").length,
        signaturknoepfe: w.querySelectorAll(".ma-an-item .ma-an-f .linkbtn").length,
        kopf: n((w.querySelector(".ma-an-head") || {}).innerText).slice(0, 120),
      };
    }, null, 12);
    const glockeNachher = await page.evaluate(() => {
      const t = [...document.querySelectorAll("nav.tabbar button")][2];
      const b = t && t.querySelector(".tab-badge");
      return b ? String(b.innerText).replace(/\s+/g, " ").trim() : null;
    });
    const quittung = brett && brett.anschlaege > 0
      ? { messbar: true, anschlaege: brett.anschlaege, signaturknoepfe: brett.signaturknoepfe,
        glocke_vorher: ansicht.chat_glocke, glocke_nachher: glockeNachher,
        glocke_unveraendert: glockeNachher === ansicht.chat_glocke }
      : { messbar: false, glocke_vorher: ansicht.chat_glocke, glocke_nachher: glockeNachher,
        glocke_unveraendert: glockeNachher === ansicht.chat_glocke,
        grund: brett
          ? "le Schwarzes Brett est monte mais ne porte aucune annonce pour cet homme (.ma-an-item = 0)"
          : "aucun Schwarzes Brett (.ma-anschlaege) sur l onglet Chat de cet homme : aucune annonce ne le vise" };

    // 6. LA SORTIE (n°297) : « Zurück zur Disposition », pas une deconnexion.
    const raus = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".mahead-r button.iconbtn")].pop();
      if (!b) return false; b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    const zurueck = await abwarten(page, () => {
      const nav = !!document.querySelector(".side-nav");
      const ma = !!document.querySelector(".maapp");
      const pw = !!document.querySelector("input[type=password]");
      return (nav && !ma) || pw ? { nav, ma, passwortfeld: pw } : null;
    }, null, 20);

    const lu = { gewaehlt: ziel, angefragt: gewollt, namen_im_menue: namen.length, ansicht,
      antraege_gesperrt: antraege, quittung, austritt: { geklickt: raus, zurueck } };
    if (!raus || !zurueck) {
      return { statut: "FAIL", lu, grund: "la vue empruntee ne s est pas refermee : aucune barre laterale relue en 20 s apres le clic sur la sortie (.mahead-r .iconbtn)" };
    }
    if (zurueck.passwortfeld) {
      return { statut: "FAIL", lu, grund: "la sortie de la vue empruntee a rendu un formulaire de mot de passe : elle DECONNECTE au lieu de rendre la main a la Disposition (n°297, maAnsichtAustritt)" };
    }
    if (!ansicht.nurlesen_band) {
      return { statut: "FAIL", lu, grund: "la vue empruntee ne porte pas le bandeau « 👁 Nur-Ansicht » (.ma-nurlesen) : le mot qui dit pourquoi les commandes sont inertes manque (n°303, MA_ANSICHT_SPERRWORT)" };
    }
    if (!ansicht.sprache_gesperrt) {
      return { statut: "FAIL", lu, grund: "le selecteur de langue de la vue empruntee (select.ma-lang) n est pas ferme : une commande ecrit encore au nom du salarie (maAnsichtSchreibrecht(true).darfSchreiben doit etre faux)" };
    }
    if (antraege.da && antraege.zu === false) {
      return { statut: "FAIL", lu, grund: "le bouton « Sonstiger Antrag » ([data-testid=antrag-sonstige]) est ARME dans la vue empruntee : la fiche nomme les Anträge parmi les commandes desarmees, et deux des huit portes touchent de l argent (Vorschuss, Kraftstoff)" };
    }
    if (quittung.messbar && quittung.signaturknoepfe > 0) {
      return { statut: "FAIL", lu, grund: `la vue empruntee offre ${quittung.signaturknoepfe} bouton(s) de signature sur le Schwarzes Brett (.ma-an-f .linkbtn) alors que ${quittung.anschlaege} annonce(s) sont affichees : maAnsichtLesequittung(true).quittiert n est pas faux — des yeux etrangers peuvent signer « il l a lu » (n°302), et c est le MEME drapeau qui marque les messages non lus au passage sur le segment « Disposition »` };
    }
    if (!quittung.glocke_unveraendert) {
      return { statut: "FAIL", lu, grund: `ouvrir les onglets de la vue empruntee a change la cloche du chat du salarie : elle est passee de ${quittung.glocke_vorher} a ${quittung.glocke_nachher}, alors qu aucun geste d ecriture n a ete pose (n°302)` };
    }
    if (!antraege.da) {
      return { statut: "BLOCKED", lu, grund: "le second temoin d inertie n a pas pu etre lu : l onglet « Anträge » de cet homme ne rend pas [data-testid=antrag-sonstige] en 20 s. Le bandeau et le selecteur de langue, eux, sont relus corrects" };
    }
    if (!quittung.messbar) {
      return { statut: "BLOCKED", lu, grund: `le n°302 n est pas mesurable sur cet homme : ${quittung.grund}. Le seul autre chemin qui porte ce drapeau est le segment « Disposition » du chat, et il ECRIT — il marquerait « lus » les messages non lus d un salarie de la campagne, sans retour possible (App.jsx l.14758-14761). Ce lot n y va pas : il faut un compte de sonde portant une annonce, ou un homme fabrique par la recette` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S50 · Kosten-Zuordnung / Kostenmodell : lire et corriger la repartition.
  //
  //   A. le Kostenmodell d une categorie VIDE sur l annee : on change, on relit,
  //      on remet au standard — les deux boites que la fiche nomme sont
  //      ouvertes et confirmees, et le reglage ressort tel qu il est entre (ce
  //      qui NE revient pas : deux lignes de Verlauf et le tampon d herkunft
  //      pose sur `einstellungen`) ;
  //   B. la file des Vorschläge est LUE, jamais tranchee : trancher une carte
  //      trouvee collerait un montant sur la Baustelle d un chantier de la
  //      campagne, et « Zurücksetzen » detruirait l auteur et la date de la
  //      decision d un autre. Le geste rend donc BLOCKED en nommant ce qui
  //      manque : une Kostenposition fabriquee par la recette.
  // ============================================================
  "chefin-kosten-zuordnung": async (page, o) => {
    await zurDisposition(page);

    // La periode AVANT tout : un montant lu sur « Tag » ou « Woche » ne dit
    // rien de ce que le reglage va deplacer, qui porte sur tous les temps.
    const per = await periodeAufJahr(page, o);
    if (!per.ok) return { statut: "BLOCKED", lu: { periode: per }, grund: `la periode n a pas pu etre posee sur « Jahr » : ${per.grund}. Sans elle, « 0,00 € » ne protege aucune Baustelle` };

    const nav = await zumBereich(page, o, "STATISTIK", "Kosten-Zuordnung", "statzuord");
    if (!nav.ok) return { statut: "BLOCKED", lu: { periode: per, nav }, grund: `ecran Kosten-Zuordnung (statzuord) non atteint : ${nav.grund}` };
    const bereit = await abwarten(page, () => (document.querySelector(".ki-zeile") || document.querySelector("section.sec .kf-liste") ? { da: true } : null), null, 25);
    if (!bereit) return { statut: "BLOCKED", lu: { periode: per, nav }, grund: "l ecran statzuord est actif mais ne rend ni ligne d inventaire (.ki-zeile) ni liste de cartes en 25 s" };
    const periodeHier = await periodeLesen(page);
    if (periodeHier !== "jahr") {
      return { statut: "BLOCKED", lu: { periode: { ...per, auf_statzuord: periodeHier } },
        grund: `l ecran statzuord porte la periode « ${periodeHier || "rien"} » et non « jahr » : les montants de l inventaire ne couvrent pas les quatorze jours de la campagne, aucune ligne ne peut etre declaree sans risque` };
    }

    const lu = { periode: { ...per, auf_statzuord: periodeHier }, nav: nav.wie, kostenmodell: null, zuordnung: null };

    // ---------- A. LE KOSTENMODELL D UNE CATEGORIE ----------
    const inventar0 = await inventarLesen(page);
    const angepasst0 = await angepasstLesen(page);
    lu.kostenmodell = { zeilen: inventar0.length, angepasst_vorher: angepasst0, kopf: (await zuordnungLesen(page)).kopf };
    if (!inventar0.length) {
      return { statut: "BLOCKED", lu, grund: "l inventaire des couts ne rend aucune ligne (.ki-zeile) : KostenInventar n est pas monte sur cet ecran" };
    }
    const offenZumStellen = inventar0.filter((z) => z.wirkung && !z.gesperrt);
    if (!offenZumStellen.length) {
      lu.kostenmodell.beispiel = inventar0[0];
      return { statut: "BLOCKED", lu, grund: "tous les selecteurs .ki-wahl de l inventaire sont fermes : darfSchreiben(\"kosten\", chefin, schreibRechte) a dit non, alors que SCHREIB_BEREICHE.kosten nomme chefin" };
    }
    // LA SEULE LIGNE QU ON A LE DROIT DE TOUCHER : deja au standard (la
    // remettre au standard la rend a son etat d avant), VIDE sur l annee
    // affichee (aucune position, donc aucun euro a deplacer) et sans position a
    // regle propre. `betrag === 0` seul ne suffisait pas : il ne parle que de
    // la periode affichee, alors que le reglage porte sur tous les temps.
    const zeile = offenZumStellen.find((z) => z.standard && z.leer && zahl(z.betrag) === 0 && !z.eigene_regel) || null;
    if (!zeile) {
      lu.kostenmodell.kandidaten = offenZumStellen.map((z) => ({ kategorie: z.kategorie, wirkung: z.wirkung, standard: z.standard, leer: z.leer, betrag: z.betrag, eigene_regel: z.eigene_regel }));
      return { statut: "BLOCKED", lu,
        grund: "aucune categorie de l inventaire n est a la fois au standard ET vide sur l annee (sous-ligne sans chiffre, 0,00 €, sans position a regle propre). Regler une categorie qui porte des positions rebascule TOUTES ses positions, toutes dates confondues (repository.js l.189-195) : la Rentabilität de chantiers de la campagne changerait le temps de la mesure, et le verrou du mois clos est inerte hors periode « monat » (KostenInventar.jsx l.223-224)" };
    }
    // « direkt » et « aufteilen » reclament une cible (A-Nr. ou Baustelle) :
    // on regle sur une clef pauschale, qui ne demande rien.
    const neu = zeile.optionen.find((w) => w !== zeile.wirkung && !["direkt", "aufteilen"].includes(w));
    if (!neu) {
      return { statut: "BLOCKED", lu, grund: `la ligne « ${zeile.kategorie} » n offre aucune autre Wirkung sans cible dans son selecteur (${zeile.optionen.join(", ")})` };
    }
    lu.kostenmodell.ziel = { kategorie: zeile.kategorie, betrag: zeile.betrag, positionen: zeile.positionen, von: zeile.wirkung, nach: neu };

    // Le corps de la partie A rend un verdict OU rien ; quoi qu il rende, la
    // sortie de secours ci-dessous reessaie le retour au standard. C est la
    // seule facon de tenir la promesse sur TOUS les chemins, FAIL compris.
    let geaendert = false;
    let verdikt = null;
    {
      const gestellt = await page.evaluate(({ i, w }) => {
        const z = document.querySelectorAll(".ki-zeile")[i];
        const sel = z && z.querySelector("select.ki-wahl");
        if (!sel || sel.disabled) return false;
        sel.scrollIntoView({ block: "center", behavior: "instant" });
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
        setter.call(sel, w);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, { i: zeile.i, w: neu });
      if (!gestellt) {
        verdikt = { statut: "FAIL", grund: `le selecteur .ki-wahl de « ${zeile.kategorie} » n a pas accepte la valeur ${neu}` };
      }

      if (!verdikt) {
        const boite1 = await frageBestaetigen(page);
        lu.kostenmodell.aendern = { boite: boite1.boite, valide: boite1.valide };
        if (!boite1.boite) {
          verdikt = { statut: "FAIL", grund: "changer le Kostenmodell d une categorie n a ouvert AUCUNE boite « Kostenmodell ändern? » : le seul select de l app qui deplace de l argent au onChange ne demande plus rien (KostenInventar.jsx, aendern)" };
        } else if (!boite1.valide) {
          verdikt = { statut: "FAIL", grund: `la boite « Kostenmodell ändern? » s est ouverte et n a pas pu etre confirmee : ${boite1.grund}` };
        }
      }

      if (!verdikt) {
        // LA PREUVE DU CHANGEMENT N EST PAS LA VALEUR DU `<select>` : c est la
        // sonde qui l a posee, et KostenInventar la repose lui-meme sur le
        // champ en cas de refus (l.85, l.102). Ce que React seul peut rendre,
        // c est le bouton « ↺ Standard » (il n existe que si `!istStandard`)
        // et le compte de la pastille `.wchip.gold`.
        const nachAenderung = await abwarten(page, ({ i }) => {
          const z = document.querySelectorAll(".ki-zeile")[i];
          if (!z || !z.querySelector("button.ki-reset")) return null;
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const sel = z.querySelector("select.ki-wahl");
          return { wirkung: sel ? sel.value : null, reset_da: true, ergebnis: n((z.querySelector(".ki-wirkt-t") || {}).innerText) };
        }, { i: zeile.i }, 25);
        if (!nachAenderung) {
          const t = await toastsLesen(page);
          lu.kostenmodell.toasts = t;
          const refus = t.find((x) => x.typ === "err");
          verdikt = { statut: refus ? "BLOCKED" : "FAIL",
            grund: refus ? `la porte a refuse le reglage du Kostenmodell : « ${refus.text} »` : `la categorie « ${zeile.kategorie} » a ete confirmee a ${neu} et aucun bouton « ↺ Standard » (.ki-reset) n est apparu en 25 s : l ecran ne dit pas qu elle s ecarte du standard, donc rien ne prouve que le magasin a pris le reglage` };
        } else {
          geaendert = true;
          lu.kostenmodell.nach_aenderung = nachAenderung;
          const angepasst1 = await angepasstLesen(page);
          lu.kostenmodell.angepasst_nach_aenderung = angepasst1;
          if (angepasst0 != null && angepasst1 !== angepasst0 + 1) {
            verdikt = { statut: "FAIL", grund: `la pastille « angepasst » de l inventaire comptait ${angepasst0} categorie(s) hors standard et en compte ${angepasst1} apres le reglage, au lieu de ${angepasst0 + 1} : l ecran et le magasin ne disent pas la meme chose` };
          }
        }
      }

      if (!verdikt && geaendert) {
        // Le retour au standard, c est-a-dire la SECONDE boite de la fiche.
        const resetGeklickt = await page.evaluate(({ i }) => {
          const z = document.querySelectorAll(".ki-zeile")[i];
          const b = z && z.querySelector("button.ki-reset");
          if (!b || b.disabled) return false;
          b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
        }, { i: zeile.i });
        if (!resetGeklickt) {
          verdikt = { statut: "FAIL", grund: "le bouton « ↺ Standard » (.ki-reset) etait relu et n a pas pu etre clique" };
        } else {
          const boite2 = await frageBestaetigen(page);
          lu.kostenmodell.zuruecksetzen = { boite: boite2.boite, valide: boite2.valide };
          if (!boite2.boite || !boite2.valide) {
            verdikt = { statut: "FAIL", grund: `la boite « Auf Standard zurücksetzen? » n a pas pu etre confirmee : ${boite2.grund || "aucune boite ouverte"}` };
          } else {
            // LE RETOUR SE PROUVE PAR LA DISPARITION DU BOUTON, pas par la
            // valeur du `<select>`.
            const nachReset = await abwarten(page, ({ i }) => {
              const z = document.querySelectorAll(".ki-zeile")[i];
              if (!z || z.querySelector("button.ki-reset")) return null;
              const sel = z.querySelector("select.ki-wahl");
              return { reset_da: false, wirkung: sel ? sel.value : null };
            }, { i: zeile.i }, 25);
            if (!nachReset) {
              lu.kostenmodell.toasts = await toastsLesen(page);
              verdikt = { statut: "FAIL", grund: `« ${zeile.kategorie} » porte encore son bouton « ↺ Standard » 25 s apres la confirmation : le magasin garde le reglage pose par la sonde` };
            } else {
              geaendert = false;
              lu.kostenmodell.nach_reset = nachReset;
              const angepasst2 = await angepasstLesen(page);
              lu.kostenmodell.angepasst_nachher = angepasst2;
              if (angepasst0 != null && angepasst2 !== angepasst0) {
                verdikt = { statut: "FAIL", grund: `la pastille « angepasst » comptait ${angepasst0} categorie(s) hors standard avant la mesure et en compte ${angepasst2} apres le retour au standard : le lot laisse un reglage derriere lui` };
              }
            }
          }
        }
      }
    }
    // SORTIE DE SECOURS — sur TOUS les chemins, y compris les FAIL.
    if (geaendert) {
      lu.kostenmodell.notreparatur = await standardWiederherstellen(page, zeile.i);
      lu.kostenmodell.angepasst_nachher = await angepasstLesen(page);
    }
    if (verdikt) return { statut: verdikt.statut, lu, grund: verdikt.grund };

    // ---------- B. LA FILE DES VORSCHLAEGE : LECTURE SEULE ----------
    const z0 = await zuordnungLesen(page);
    const grau = z0.offen.filter((c) => /grau/.test(String(c.chip_klasse || "")) && c.knoepfe.some((b) => /\bok\b/.test(b.klasse) && !b.zu));
    lu.zuordnung = {
      offen: z0.offen.length,
      erledigt: z0.erledigt.length,
      entscheidbar: grau.length,
      kopf: z0.kopf,
      entscheidung: "non jouee — voir le motif du BLOCKED",
      proben: z0.offen.slice(0, 3).concat(z0.erledigt.slice(0, 3)),
    };
    return { statut: "BLOCKED", lu,
      grund: `aucune position fabriquee par la recette : trancher un Vorschlag trouve dans le monde changerait la Rentabilität d une Baustelle de la campagne. « Vorschlag annehmen » ecrit zuordnungen[kostenId] = {status:"bestaetigt", …} puis appelle la RPC kosten_zuordnung_bestaetigen (repository.js l.243-248, l.726-727), sans retour ; et « Zurücksetzen » fait delete zuordnungen[kostenId] (l.240-241), ce qui DETRUIT le ts et les herkunftFelder que le Wortlaut 24.07 impose, sans RPC serveur (l.746-749). L ecran est relu et rendu dans « lu » : ${z0.offen.length} Vorschlag(s) ouvert(s) dont ${grau.length} decidable(s), ${z0.erledigt.length} decision(s) deja prise(s). Le reglage du Kostenmodell, lui, a ete joue et rendu. Pour jouer la decision il faut une Kostenposition creee par la recette sous une marque qui n appartient qu a elle` };
  },

  // ============================================================
  //  S51 · Rentabilität je Baustelle / Defizit-Analyse : lecture.
  //
  //  Une fonction de LECTURE se joue comme les autres : on va a l ecran, on
  //  relit ce que la fiche annonce, et `lu` porte ce qu on a lu. Deux choses
  //  sont ASSERTEES, pas seulement relevees : que l analyse ouverte porte bien
  //  sur la ligne cliquee, et que le verdict rend le BON des trois etats du
  //  n°46 (neg / warn / pos).
  // ============================================================
  "chefin-rentab-defizit": async (page, o) => {
    await zurDisposition(page);
    const nav = await zumBereich(page, o, "STATISTIK", "Rentabilität je Baustelle", "rentab");
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: `ecran Rentabilität je Baustelle (rentab) non atteint : ${nav.grund}` };
    const bereit = await abwarten(page, () => (document.querySelector("table.tbl.st-rent") || document.querySelector(".sec-b .empty") ? { da: true } : null), null, 30);
    if (!bereit) return { statut: "BLOCKED", lu: { nav }, grund: "l ecran rentab est actif mais ne rend ni tableau (table.tbl.st-rent) ni etat vide en 30 s" };

    // La periode se choisit par la PLACE du bouton, jamais par son mot :
    // PERIODEN = [tag, woche, monat, jahr] (statistik/logic.js l.56). L annee
    // couvre les quatorze jours de la campagne d un seul regard.
    await page.evaluate(() => {
      const b = [...document.querySelectorAll(".st-period .seg button")][3];
      if (b && !/\bon\b/.test(b.className)) b.click();
    });
    await warten(2500);

    const rent = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector("table.tbl.st-rent");
      const per = [...document.querySelectorAll(".st-period .seg button")].find((b) => /\bon\b/.test(b.className));
      const zeitraum = document.querySelector(".st-nav b");
      const hinweise = [...document.querySelectorAll("section.sec .sec-b .hint")].map((h) => n(h.innerText)).filter(Boolean);
      const pausch = document.querySelector(".st-pausch");
      if (!t) return { tabelle: null, periode: per ? n(per.innerText) : null, zeitraum: zeitraum ? n(zeitraum.innerText) : null, hinweise, leer: n((document.querySelector(".sec-b .empty") || {}).innerText) };
      const kopf = [...t.querySelectorAll("thead th")].map((th) => n(th.innerText));
      const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => {
        const td = [...tr.querySelectorAll("td")].map((x) => n(x.innerText));
        return { baustelle: td[0], kunde: td[1], erloes: td[2], lohn: td[3], kosten: td[8], gewinn: td[9], marge: td[10], defizit: /st-neg/.test(String(tr.className)) };
      });
      return {
        periode: per ? n(per.innerText) : null,
        zeitraum: zeitraum ? n(zeitraum.innerText) : null,
        tabelle: { kopf, spalten: kopf.length, zeilen },
        summe: [...t.querySelectorAll("tfoot td")].map((x) => n(x.innerText)),
        pauschal_umlage: pausch ? n(pausch.innerText).slice(0, 300) : null,
        hinweise,
      };
    });
    const lu = { nav: nav.wie, rentabilitaet: rent };
    if (!rent.tabelle || !rent.tabelle.zeilen.length) {
      return { statut: "BLOCKED", lu, grund: `l ecran Rentabilität ne rend aucune ligne de chantier sur la periode « ${rent.periode || "?"} » (${rent.zeitraum || "?"}) : rien a lire, le monde n a aucune Baustelle avec activite comptante dans cette fenetre` };
    }
    lu.rentabilitaet.defizitaer = rent.tabelle.zeilen.filter((z) => z.defizit).map((z) => z.baustelle);

    // Ouvrir l analyse : un chantier defizitaire d abord (c est le cas que la
    // fiche nomme), sinon le premier — `defizitAnalyse` se rend pour toute
    // ligne, et le verdict dit alors lequel des TROIS etats s applique.
    const idx = rent.tabelle.zeilen.findIndex((z) => z.defizit);
    const zeile = idx >= 0 ? idx : 0;
    // Le nom est relu DANS LA LIGNE AU MOMENT DU CLIC : entre la photo du
    // tableau et le clic, un rendu peut avoir reordonne les lignes, et le
    // rapport nommerait alors un chantier que personne n a ouvert.
    const geoeffnet = await page.evaluate((i) => {
      const tr = [...document.querySelectorAll("table.tbl.st-rent tbody tr")][i];
      const b = tr && tr.querySelector("td:last-child button");
      if (!b || b.disabled) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const td = [...tr.querySelectorAll("td")].map((x) => n(x.innerText));
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { baustelle: td[0], erloes: td[2], kosten: td[8], defizit: /st-neg/.test(String(tr.className)) };
    }, zeile);
    if (!geoeffnet) {
      return { statut: "FAIL", lu, grund: `la ligne n°${zeile + 1} (« ${rent.tabelle.zeilen[zeile].baustelle} ») ne porte aucun bouton d analyse arme dans sa derniere colonne (« Analysieren » / « Details »)` };
    }
    lu.analysiert = geoeffnet.baustelle;
    lu.geklickte_zeile = geoeffnet;

    const an = await abwarten(page, () => {
      const v = document.querySelector(".st-verdict");
      if (!v) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = document.querySelector("table.tbl.tbl-karten");
      const sel = document.querySelector("section.sec .sec-act select.inp");
      return {
        verdikt: n(v.innerText).slice(0, 300),
        verdikt_klasse: String(v.className),
        gewaehlt: sel && sel.options[sel.selectedIndex] ? n(sel.options[sel.selectedIndex].text) : null,
        kopfchips: [...document.querySelectorAll(".st-defz-kopf .kf-chip")].map((c) => n(c.innerText)),
        verlust_karten: document.querySelectorAll(".kf-item-btn.rot").length,
        posten_kopf: t ? [...t.querySelectorAll("thead th")].map((th) => n(th.innerText)) : null,
        posten: t ? [...t.querySelectorAll("tbody tr")].map((tr) => {
          const td = [...tr.querySelectorAll("td")].map((x) => n(x.innerText));
          return { posten: td[0], betrag: td[1], anteil: td[2], median: td[3], abweichung: td[4], ueber_median: /st-neg/.test(String(tr.className)) };
        }) : [],
        massnahmen: [...document.querySelectorAll(".kf-item.orange .kf-item-t")].map((m) => n(m.innerText)).slice(0, 6),
      };
    }, null, 30);
    if (!an) {
      return { statut: "FAIL", lu, grund: `le bouton d analyse de « ${lu.analysiert} » a ete clique et l ecran Defizit-Analyse n a rendu aucun verdict (.st-verdict) en 30 s` };
    }
    lu.defizit_analyse = an;

    // LA CIBLE. `analyse(r)` ecrit la Baustelle dans sessionStorage puis change
    // de vue, le tout dans un try/catch qui avale l echec ; DefizitTab retombe
    // alors sur `zeilen.find(r => r.defizit)` ou `zeilen[0]`. Un `.st-verdict`
    // existe donc SANS aucun clic : sans cette assertion, le lot publierait le
    // verdict d un chantier et le NOM d un autre.
    if (!an.gewaehlt || !String(an.gewaehlt).includes(lu.analysiert)) {
      return { statut: "FAIL", lu, grund: `l analyse ouverte porte sur « ${an.gewaehlt || "?"} » et non sur la ligne cliquee « ${lu.analysiert} » : le passage de la Baustelle (sessionStorage + goto, StatistikBereich.jsx l.1023-1026) n a pas abouti et l ecran est retombe sur sa cible par defaut` };
    }

    // LES TROIS ETATS DU N°46, que la fiche nomme dans ses « Bords ». La classe
    // du verdict est calculee par `row.defizit ? "neg" : row.erloesFehlt ?
    // "warn" : "pos"` (l.1711), et `erloesFehlt = erloesCt === 0 && kostenCt > 0`
    // (logic.js l.1242) : un chantier sans AUCUNE recette n est ni + ni −.
    const erl = zahl(geoeffnet.erloes);
    const kos = zahl(geoeffnet.kosten);
    const erwartet = geoeffnet.defizit ? "neg" : (erl === 0 && kos > 0) ? "warn" : "pos";
    lu.verdikt_erwartet = { klasse: erwartet, erloes: geoeffnet.erloes, kosten: geoeffnet.kosten, defizit_flagge: geoeffnet.defizit };
    if (!new RegExp(`(^|\\s)${erwartet}(\\s|$)`).test(an.verdikt_klasse)) {
      return { statut: "FAIL", lu, grund: `le verdict de « ${lu.analysiert} » porte la classe « ${an.verdikt_klasse} » alors que sa ligne annonce ${erwartet} (Erlös ${geoeffnet.erloes}, Kosten ${geoeffnet.kosten}, drapeau defizit ${geoeffnet.defizit}) : le troisieme etat du n°46 — un chantier sans recette saisie n est ni « + » ni « − » — n est pas rendu` };
    }

    if (!an.posten || !an.posten.length) {
      return { statut: "FAIL", lu, grund: `la Defizit-Analyse de « ${lu.analysiert} » rend son verdict mais aucune ligne de decomposition par poste (table.tbl.tbl-karten) : la part de chaque poste et son ecart a la mediane sont introuvables` };
    }

    // EN PRIME, ET JAMAIS COMME VERDICT : le Zahlen-Cockpit de la GF, ou le
    // n°46 a ete corrige une SECONDE fois. Il ne filtre aucune periode et ne
    // compte ni Material ni Pauschal-Umlage : un ecart avec le tableau
    // ci-dessus serait legitime. On le LIT, on ne le juge pas.
    try {
      const navC = await zumBereich(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", "gfcockpit");
      if (navC.ok) {
        lu.zahlen_cockpit = await abwarten(page, () => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const k = [...document.querySelectorAll(".kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).startsWith("📊"));
          if (!k) return null;
          return {
            titel: n((k.querySelector(".kf-item-t") || {}).innerText),
            haupt: n((k.querySelector(".gf-kachel-haupt") || {}).innerText),
            metriken: [...k.querySelectorAll(".gf-metrik")].map((m) => n(m.innerText)),
          };
        }, null, 20) || { grund: "aucune carte « 📊 » sur le Zahlen-Cockpit en 20 s" };
      } else {
        lu.zahlen_cockpit = { grund: `Zahlen-Cockpit non atteint : ${navC.grund}` };
      }
    } catch (e) {
      lu.zahlen_cockpit = { grund: `lecture du Zahlen-Cockpit interrompue : ${String((e && e.message) || e).slice(0, 120)}` };
    }

    return { statut: "PASS", lu };
  },
};
