// ============================================================
//  SCHIRM · R01 · A9 (L'ECRAN), poursuite du n°382 — LE CHROME DU
//  TELEPHONE, MESURE AILLEURS QUE DANS LE LOHN.
//
//  POURQUOI CETTE SONDE EXISTE. Le n°382 a ete constate sur deux
//  ecrans du Lohn, et corrige dans styles.js — mais ce qu'il touche
//  (le tiroir de menu, la barre du haut, les onglets, les fleches de
//  mois, les liens d'action) n'appartient PAS au Lohn : c'est le
//  chrome de TOUTE l'app. Un correctif pose sur un ecran et prouve
//  sur ce seul ecran n'est pas prouve : une frontiere se traverse,
//  jamais seulement se nomme (Wortlaut 176). Cette sonde rejoue donc
//  la meme largeur (375 px, handy) sur QUATRE modules etrangers au
//  Lohn : Wochenplan, Material, Fahrzeugliste, Unterkunft.
//
//  CE QU'ELLE JUGE (assertions, donc verdict) :
//    · L1 — aucun defilement horizontal du corps de page. C'est le
//      RISQUE PROPRE du correctif : quatre boutons carres ont grandi
//      (le menu 42->44, la cloche 40->44, les outils 40->44, les
//      fleches 40->44), et une barre qui deborde se lit tout de suite.
//    · LES FAMILLES CORRIGEES — chaque instance visible des selecteurs
//      que le correctif du n°382 a releves fait bien >=44 px, sur ces
//      quatre ecrans-la aussi. Ce qui a ete repare dans le Lohn doit
//      etre repare partout, ou le correctif ment.
//
//    · L2, LA LOI DU POUCE ELLE-MEME, sur les quatre ecrans du n°385
//      (Wochenplan, Material, Fahrzeugliste, Unterkunft) : plus une
//      seule cible interactive sous 44 px, quelle que soit sa famille.
//
//  L'HISTOIRE DE CETTE ASSERTION, PARCE QU'ELLE EXPLIQUE SA FORME.
//  Au premier lauf (27.08), ce balayage etait une MESURE SANS VERDICT :
//  ces ecrans n'avaient jamais ete balayes, et ce qu'il y trouverait
//  serait du fait NEUF, pas une regression du tick qui posait la sonde.
//  Rougir la aurait fait porter a la Porte — donc a tout deploiement a
//  venir — le poids d'un constat que personne n'avait encore instruit.
//  Le moteur numerote un fait avant de le policer. Il en est sorti
//  TRENTE cibles (n°385, K-0054), corrigees le 28.08 ; l'assertion
//  bascule alors, ECRAN PAR ECRAN, a mesure que chaque famille tombe.
//  Un ecran ajoute ici plus tard entre donc en MESURE (verdikt absent)
//  et n'en sort que le jour ou son fait a ete instruit et clos.
//
//  ADAPTATION DU 03.09.2026 (nuit des 32 mesureurs / 45 reparateurs,
//  K-1452..K-1524, dossier des regles clos par K-1542). Ce qui a change
//  ICI, et pourquoi :
//    · LA TRAVERSEE ETAIT ANNONCEE, PAS FAITE. Le paragraphe ci-dessous
//      promettait de relire .sendbtn / .btn-prim.fp-einst-btn /
//      .btn-addp / .k2-in « la ou elles habitent AUSSI » — et
//      FAMILLES_CORRIGEES ne les portait pas. Trois ecrans (Mitteilungen,
//      Antraege, Stammdaten) etaient donc ouverts, redimensionnes,
//      photographies, pour ne rien juger du correctif n°385. Un
//      instrument qui dit traverser sans traverser ment plus fort qu'un
//      instrument muet. Les familles du n°385 entrent dans la liste.
//    · LE SOL N'ETAIT PAS RENDU EN CAS DE CHUTE. Le retour a 1440x900
//      etait la DERNIERE ligne du `joue` : une seule erreur au milieu de
//      la boucle (un evaluate qui casse, un ecran qui ne se rend pas) et
//      la sonde suivante de la volee heritait d'un navigateur a 375 px.
//      La restauration passe en `finally`.
//    · LES DORMANCES FIXES DEVIENNENT DES ATTENTES NOMMEES. `attendre(3000)`
//      puis lire, c'est tomber juste ou faux au hasard sous charge (lecon
//      inscrite en tete de gemeinsam.mjs) ; on attend le FAIT, avec un
//      plafond, via `wartenAuf`/`wartenAufMenue` — jamais une copie locale.
//    · Q06/Q41 : un profil inconnu n'ouvre PAS le menu master, il ouvre
//      « konto » avec KEIN_PROFIL_TEXT. Le rouge de `assurerAdministrator`
//      disait « role absent » sans jamais dire ce cas-la ; il le nomme.
//    · Q27 : les <select> de Kfz-Kosten/Versicherung/Ereignisse portent
//      desormais « — ⚠ TÜV abgelaufen » dans leurs options. Le `texte`
//      d'un <select> est la concatenation de TOUTES ses options : coupe a
//      40 signes, il rendait une bouillie. On lit l'option CHOISIE.
//  Ce que cette sonde ne touche pas : elle ne lit aucun mois, donc ni
//  date en dur ni cecite de mois ne la concernent (lohn-monat-suchen.mjs
//  n'a rien a faire ici) ; elle n'ecrit rien en base, donc aucun temoin
//  a rendre ; son profil Chrome vient de gemeinsam.mjs (profilPfad), donc
//  jamais d'un chemin relatif (K-0997).
// ============================================================
import { klickText, wartenAuf, wartenAufMenue } from "../../gemeinsam.mjs";

// Les ecrans, par le libelle exact de leur entree de menu
// (src/legacy/App.jsx, NAVG — l.1259-1305 au 03.09.2026 ; le bloc avait
// glisse de ~60 lignes depuis que cette sonde citait « l.1201-1213 »,
// une reference qui envoyait le lecteur sur les Stammdaten-Extras).
// Les sept libelles ont ete relus dans NAVG cette nuit-la : « Wochenplan »,
// « Material » (a distinguer de « Material-QR » — d'ou genau), « Unterkunft »,
// « Mitteilungen », « Anträge », « Stammdaten » et « Fahrzeugliste ».
//
//   verdikt: true  — le balayage L2 de cet ecran est JUGE (assertion).
//   verdikt absent — il est MESURE et nomme, jamais juge : l'ecran
//                    n'a pas encore ete instruit, et une Porte ne
//                    doit pas rougir pour un fait que personne n'a lu.
//
// Les trois derniers sont la TRAVERSEE du correctif n°385 (Wortlaut
// 176) : les familles qu'il releve (.sendbtn, .btn-prim.fp-einst-btn,
// .btn-addp, .k2-in) ne sont pas des boutons du Wochenplan ni du
// Material — elles vivent dans la moitie de l'app. On va donc les
// relire la ou elles habitent AUSSI : les Mitteilungen (le bouton
// d'envoi), les Antraege (le Speichern de .fp-einst-btn), les
// Stammdaten (le « + Mitarbeiter » de .btn-addp).
const ECRANS = [
  { nom: "wochenplan", klick: "Wochenplan", verdikt: true },
  { nom: "material", klick: "Material", genau: true, verdikt: true },
  { nom: "fahrzeugliste", klick: "Fahrzeugliste", verdikt: true },
  { nom: "unterkunft", klick: "Unterkunft", genau: true, verdikt: true },
  { nom: "mitteilungen", klick: "Mitteilungen", genau: true },
  { nom: "antraege", klick: "Anträge", genau: true },
  { nom: "stammdaten", klick: "Stammdaten", genau: true },
];

// Les selecteurs que le correctif du n°382 a releves a 44 px dans
// styles.js (bloc « loi du pouce », fin de fichier).
const FAMILLES_CORRIGEES = [
  ".side-close", ".side-foot .ui-tgl button", ".side-foot .lang-sel",
  ".side-foot .side-out", ".mvs-grp button.side-grp-h",
  ".burger", ".mbt", ".mbt-lang", ".nbell",
  ".seg2 button", ".mp button", ".wp button", ".linkbtn",
  // n411 (02.09) : la croix de fermeture des modales (.m-x), 27x26 a 375px,
  // relevee a 44x44 dans styles.js — 20 modales dans 15 fichiers, une regle.
  ".m-x",
  // n386 (28.08) : les trois croix « Stufe entfernen » de la
  // Pausenregel, relevees de 25x21 a 44x44 dans les Stammdaten. Elles
  // entrent ICI et pas ailleurs, parce que l'ecran des Stammdaten ne
  // peut pas etre juge par son balayage : il porte 1746 cibles de
  // tableau qui attendent une decision de forme (Q21). Une famille
  // corrigee sur un ecran en mesure seule serait sinon gardee par
  // rien, et une croix qui DISPARAIT sort du balayage exactement
  // comme une croix qui grandit — la lecon du n385, ou dix boutons
  // etaient invisibles et pourtant cliquables. Compter les « vus »
  // est la seule facon de distinguer les deux.
  ".pause-row .edp-del",
  // ── n°385 (28.08, releve dans src/styles.js sous @media(max-width:640px)),
  // ENTRE ICI LE 03.09.2026. Le paragraphe de tete promettait de relire ces
  // familles-la sur les Mitteilungen, les Antraege et les Stammdaten ; la
  // liste ne les portait pas, et les trois ecrans etaient donc visites pour
  // rien. Chaque ligne est le selecteur EXACT pose dans styles.js :
  //   .btn-addp            « + Material », « + Mitarbeiter », une ligne
  //                        d'Inventar ou de Zuschlag-Regel  (94x34 avant)
  //   .btn-prim.sendbtn    l'envoi de TOUS les fils de l'app (50x18 avant)
  //   .btn-prim.fp-einst-btn  le « Speichern » du Fuhrpark, des Antraege et
  //                        des roles                        (111x37 avant)
  //   .k2-in / .k2-dayh .k2-in  les champs du Kasten        (187x35 avant)
  //   .wm-del / .wm-add    la croix qui vide un jour, « + Schicht »
  //   .fsearch-bar input / .fsearch-fbtn / .fsearch-x  la barre de recherche
  // Sur les quatre premiers ecrans, L2 les couvrait deja (balayage_nb === 0
  // les contient) ; ce qu'elles ajoutent la, c'est le COMPTE des « vus » —
  // une cible qui disparait sort du balayage exactement comme une cible qui
  // grandit, et seul le compte separe les deux (lecon du n°385).
  ".btn-addp",
  ".btn-prim.sendbtn, .sendbtn",
  ".btn-prim.fp-einst-btn",
  ".k2-in",
  ".wm-del", ".wm-add",
  ".fsearch-bar input", ".fsearch-fbtn", ".fsearch-x",
  // La dette du n°382 que la traversee a revelee : .linkbtn avait 44 px de
  // HAUTEUR et 41 de large sur trois « Reset » des Stammdaten ; styles.js y a
  // ajoute min-width:44px. La loi porte sur la PLUS PETITE des deux
  // dimensions, et `unterSchwelle` la lit ainsi — la ligne ".linkbtn" plus
  // haut garde donc deja cette dette.
];

// Le role actif est un etat CLIENT persistant qui peut etre plus etroit que
// ce que la session permet (lecon A5, 27.08 soir).
//
// 03.09.2026 — CE GESTE DORMAIT AU LIEU D'ATTENDRE. Il posait `attendre(1200)`
// puis `attendre(1500)` et lisait : sous charge (huit couloirs), 1,2 s ne
// suffit pas a repeindre le tiroir, et la sonde declarait « role absent » pour
// une lecture trop tot. On attend le FAIT, avec un plafond, par `wartenAuf` —
// et l'attente vient de gemeinsam.mjs, jamais d'une copie locale.
//
// Q06/Q41 (03.09.2026) — ET SI LE PROFIL EST INCONNU. L'app n'ouvre alors PAS
// le menu master : elle ouvre « konto » et y ecrit KEIN_PROFIL_TEXT
// (src/lib/roles.js:501, « Kein Profil hinterlegt — bitte bei der Disposition
// melden. »). Le rouge d'avant disait « le groupe PROTOKOLL n'est pas la »
// sans jamais distinguer ce cas d'un simple retard de rendu. Il le nomme.
const KEIN_PROFIL_MARQUE = "Kein Profil hinterlegt";

async function assurerAdministrator(page, o) {
  const aProtokoll = () => page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())));
  if (await aProtokoll()) return true;

  const sansProfil = () => page.evaluate((m) => (document.body.innerText || "").includes(m),
    KEIN_PROFIL_MARQUE);
  if (await sansProfil()) {
    o.mesure("daumen_diag_kein_profil", `l'app ouvre « konto » avec KEIN_PROFIL_TEXT`
      + ` — le compte de ce couloir ne porte aucun profil (Q06/Q41). Ce n'est pas`
      + ` un defaut du chrome : aucun ecran n'est atteignable, la mesure ne peut`
      + ` pas avoir lieu.`);
    return false;
  }

  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) {
    const bascule = await klickText(page, "Profil wechseln");
    if (!bascule) { o.mesure("daumen_diag_profil_bascule_absente", true); return false; }
    // Le tiroir doit avoir REMPLACE le menu par la page de choix avant qu'on
    // vise « Administrator » : sinon le clic tombe dans le vide.
    await wartenAuf(page, () => !document.querySelector(".side-nav"), 15);
  }
  await klickText(page, "Administrator");
  // Le menu est FINI de se rendre quand son dernier groupe (TEAM) est la ;
  // PROTOKOLL, qui precede, l'est donc aussi s'il doit l'etre.
  await wartenAufMenue(page, 25);
  if (await sansProfil()) {
    o.mesure("daumen_diag_kein_profil", `« Administrator » clique, et l'app repond`
      + ` KEIN_PROFIL_TEXT (Q06/Q41) : le profil n'existe pas pour ce compte.`);
    return false;
  }
  return aProtokoll();
}

// Mesure DANS la page. isMobile/hasTouch deliberement omis : leur
// bascule fait recharger l'app en production (lecon inscrite en tete
// de lohn-ecran-oeil.schirm.mjs).
const MESURE = (familles) => `(() => {
  const doc = document.scrollingElement || document.documentElement;
  const L1 = doc.scrollWidth <= doc.clientWidth + 1;
  const visibles = (sel) => [...document.querySelectorAll(sel)].filter((e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  });
  // n°385 : un balayage qui rend « input, 21 px, classe vide » ne nomme
  // rien. On ne peut corriger que ce qu'on sait retrouver dans le code :
  // le type, l'id, et la LIGNEE des trois parents portent l'element
  // jusqu'a son gabarit. Le tick qui a juge le n°385 a perdu une mesure
  // entiere a chercher a quel ecran appartenait un input sans classe.
  const lignee = (e) => {
    const out = [];
    let p = e.parentElement;
    for (let i = 0; i < 3 && p; i++, p = p.parentElement) {
      out.push(p.tagName.toLowerCase() + (p.className ? "." + String(p.className).trim().split(/\\s+/).slice(0, 2).join(".") : ""));
    }
    return out.join(" < ").slice(0, 110);
  };
  // Q22 (tranchee par le propriétaire le 02.09.2026) — LA LOI DU POUCE SE MESURE SUR
  // CE QUE LE DOIGT VISE. Une case a cocher ou un bouton radio natif fait
  // 13x13 dans tous les navigateurs ; quand il vit DANS son <label>, c'est le
  // label qui l'active sur toute sa surface, et c'est donc le label qu'on
  // vise. Les deux radios de la Sperrregel mesuraient 13x13 pour un label de
  // 321x56 : la sonde criait sur une cible que personne ne rate.
  // Le compte BRUT reste dit a cote (…_roh) : un chiffre qui baisse parce que
  // l'instrument a change d'avis ne prouve rien, il doit pouvoir se relire.
  const zielRect = (e) => {
    const l = e.closest("label");
    return l && l.contains(e) ? l.getBoundingClientRect() : e.getBoundingClientRect();
  };
  const unterSchwelle = (e) => { const r = zielRect(e); return Math.min(r.width, r.height) < 44; };
  const decrire = (e) => {
    const r = e.getBoundingClientRect();
    return {
      balise: e.tagName.toLowerCase(),
      type: e.getAttribute("type") || "",
      id: (e.id || "").slice(0, 40),
      // Q27 (03.09.2026) : les <select> de Kfz-Kosten, Versicherung et
      // Ereignisse portent desormais « — ⚠ TÜV abgelaufen » dans leurs
      // options. Le innerText d'un <select> est la concatenation de TOUTES
      // ses options : coupe a 40 signes, il rendait une bouillie de plaques
      // ou personne ne reconnaissait le champ — et la Fahrzeugliste est
      // justement un des quatre ecrans JUGES. On lit l'option CHOISIE.
      texte: ((e.tagName === "SELECT" && e.selectedOptions && e.selectedOptions[0]
        ? e.selectedOptions[0].text
        : (e.innerText || e.value || e.getAttribute("aria-label") || e.title || "")) || "").trim().slice(0, 40),
      px: Math.round(Math.min(r.width, r.height)),
      wh: Math.round(r.width) + "x" + Math.round(r.height),
      classe: String(e.className || "").slice(0, 60),
      tab: !!e.closest("table"),
      // n386 : une case a cocher ou un bouton radio natif fait 13x13 dans
      // TOUS les navigateurs, et ce n'est pas lui qu'on vise — c'est son
      // <label>, qui l'active en entier. Le balayage continue de le
      // COMPTER (un chiffre qui baisse parce que l'instrument a change
      // d'avis ne prouve rien), mais il dit desormais la taille du label
      // qui le porte : le lecteur voit d'un coup si le doigt avait, oui
      // ou non, une cible.
      label_wh: (() => { const l = e.closest("label"); if (!l) return ""; const q = l.getBoundingClientRect();
        return Math.round(q.width) + "x" + Math.round(q.height); })(),
      lignee: lignee(e),
    };
  };
  // (a) LES FAMILLES CORRIGEES — jugees.
  const familles = {};
  for (const sel of ${JSON.stringify(familles)}) {
    const vus = visibles(sel);
    familles[sel] = { vus: vus.length, sous44: vus.filter(unterSchwelle).map(decrire),
      sous44_roh: vus.filter((e) => { const r = e.getBoundingClientRect();
        return Math.min(r.width, r.height) < 44; }).length };
  }
  const sous44 = Object.values(familles).reduce((n, f) => n + f.sous44.length, 0);
  // (b) LE BALAYAGE COMPLET de la loi du pouce sur cet ecran.
  //     Le doigt qui traverse (pointer-events:none) n'est pas une cible —
  //     mais il est COMPTE et NOMME (lecon du n°382), pour que le jour ou
  //     quelqu'un rendra inerte un bouton qui devait agir, la mesure le
  //     dise encore.
  const balayage = [], hors_cible = [];
  let balayage_roh_nb = 0;
  for (const e of visibles("button, a[href], input, select, textarea, [role=button]")) {
    const r = e.getBoundingClientRect();
    if (Math.min(r.width, r.height) < 44) balayage_roh_nb += 1;
    if (!unterSchwelle(e)) continue;
    if (getComputedStyle(e).pointerEvents === "none") { hors_cible.push(decrire(e)); continue; }
    balayage.push(decrire(e));
  }
  // n386 (28.08) - LE NOMBRE SEUL NE SE JUGE PAS. Le constat du n386
  // portait << 1751 cibles >> et, pour toute composition, l'echantillon
  // des 60 premiers : trois pour cent d'une liste rendue dans l'ordre du
  // DOM, c'est-a-dire les trois premieres lignes d'un tableau qui en
  // compte SOIXANTE-QUINZE, jamais l'ensemble (03.09.2026 : le chiffre
  // disait « soixante-neuf » ici et « soixante-quinze » dans le bloc n386
  // de src/styles.js, qui porte le recensement complet — 1751 cibles, dont
  // 1746 dans le tableau et 5 hors de lui ; c'est celui-la qui fait foi).
  // On RECENSE donc tout, par
  // gabarit (balise, type, classe, dimensions) et selon que la cible vit
  // DANS un tableau ou HORS de lui. Cette coupure-la n'est pas cosmetique :
  // ce qui est dans le tableau appartient a la question de FORME que le
  // n386 pose et qu'un worker ne tranche pas ; ce qui est hors de lui
  // releve de la loi du pouce ordinaire, celle que les n382 et n385 ont
  // deja tranchee, et se corrige.
  // Et le gabarit porte la taille du LABEL quand il y en a un. Sans
  // elle, la ligne du rapport dit << input radio 13x13 >> et laisse
  // croire que rien ne se vise la : une case native fait 13 px dans
  // tous les navigateurs, et ce que le doigt touche est le <label>
  // qui l'active en entier. Le compte, lui, ne bouge pas : un chiffre
  // qui baisse parce que l'instrument a change d'avis ne prouve rien.
  const cle = (d) => [d.balise, d.type || "-", d.classe || "(sans classe)",
    d.wh + (d.label_wh ? " (label " + d.label_wh + ")" : "")].join(" | ");
  const recense = (arr) => {
    const n = {};
    for (const d of arr) n[cle(d)] = (n[cle(d)] || 0) + 1;
    return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([gabarit, nb]) => ({ gabarit, nb }));
  };
  const dansTab = balayage.filter((d) => d.tab);
  const horsTab = balayage.filter((d) => !d.tab);
  const sous44_roh = Object.values(familles).reduce((n2, f) => n2 + (f.sous44_roh || 0), 0);
  return { L1, familles, familles_sous44: sous44, familles_sous44_roh: sous44_roh,
           regel: "cible effective : le <label> qui active, sinon l'element (Q22, 02.09.2026)",
           balayage_roh_nb, balayage_nb: balayage.length, balayage: balayage.slice(0, 60),
           tabelle_nb: dansTab.length, ausser_tabelle_nb: horsTab.length,
           gabarite_tabelle: recense(dansTab).slice(0, 25),
           gabarite_ausser_tabelle: recense(horsTab).slice(0, 40),
           hors_cible_nb: hors_cible.length, hors_cible: hors_cible.slice(0, 20) };
})()`;

export const probe = {
  nom: "chrome-handy-daumen",
  braucht: "sitzung",
  origine: "n°382 (poursuite) — le chrome du telephone hors du Lohn",
  // 05.09 (S32, nuit des 100 scenarios) : la fonction serveur `admin-accounts`
  // repond 401 a un master dont la session lit et ecrit app_state sans faute —
  // cause SERVEUR (supabase/functions/admin-accounts), redeploiement = geste
  // de le propriétaire. L'ecran ne ment plus (la liste des acces n'est plus videe),
  // mais le navigateur journalise toute reponse non-2xx : ce 401 est ATTENDU
  // ici, et compte pour un, jamais plus.
  konsoleErwartet: {
    muster: [/Failed to load resource.*status of 401.*admin-accounts|admin-accounts.*401/],
    warum: "S32 : admin-accounts repond 401 (cause serveur, a redeployer par le propriétaire) — l'ecran le porte sans mentir",
    hoechstens: 1,
  },
  joue: async (page, o) => {
    // 03.09.2026 — LA RESTAURATION DU SOL PASSE EN `finally`. Cette sonde
    // RESSERRE le navigateur a 375 px, et le rendait a 1440x900 par la
    // DERNIERE ligne de `joue` : une seule chute au milieu de la boucle (un
    // evaluate qui casse parce que l'app renavigue, un ecran qui ne se rend
    // pas) et la sonde SUIVANTE de la volee heritait d'un telephone sans
    // jamais l'avoir demande — un rouge chez le voisin, pour une faute d'ici.
    // Ce qu'on deplace, on le remet, quoi qu'il arrive.
    try {
      await joueOhneSaal(page, o);
    } finally {
      await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
        .catch(() => { /* le navigateur est deja parti : rien a rendre. */ });
    }
  },
};

async function joueOhneSaal(page, o) {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    // 03.09.2026 — on n'attend plus 3 s « pour voir », on attend le FAIT : ou
    // le menu est rendu, ou le formulaire de connexion est la. Un sommeil fixe
    // tombe juste ou faux au hasard sous charge, et un instrument qui rougit
    // au hasard rend aussi VERT au hasard (lecon en tete de gemeinsam.mjs).
    await wartenAuf(page, () => !!document.querySelector("input[type=password]")
      || (document.body.innerText || "").includes("Mein Konto"), 30);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecte (aucun formulaire de connexion)");
    if (!surLaMaison) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif (groupe PROTOKOLL visible)");

    for (const e of ECRANS) {
      await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
      await o.attendre(400);
      await klickText(page, e.klick, e.genau ? { genau: true } : undefined);
      // Premier lauf ROUGE, et ce n'etait pas l'app : « section.sec » est le
      // gabarit des ecrans du Lohn, pas une loi de l'app. Le Wochenplan se
      // rend dans sa propre barre d'outils (.plan-toolbar) sans une seule
      // <section class=sec> — un instrument qui ne connait qu'un gabarit
      // declare absent tout ce qui est bati autrement. On demande donc au
      // CONTENU d'etre la, pas a une classe precise d'y etre.
      // 03.09.2026 — la boucle bornee « 10 x 600 ms » est exactement ce que
      // `wartenAuf` fait deja pour toute la maison : meme plafond, meme pas,
      // meme absence NOMMEE. On cesse de la reecrire ici. `.content` et
      // `.main` ont ete relus dans src/legacy/App.jsx (l.1662 et l.1708) :
      // les deux classes existent toujours cette nuit.
      const rendu = await wartenAuf(page, () => {
        const c = document.querySelector(".content") || document.querySelector(".main");
        return !!c && c.querySelectorAll("button, table, input, select").length > 2;
      }, 12);
      o.ok(rendu, `l'ecran « ${e.klick} » se rend (contenu interactif dans .content)`);
      if (!rendu) continue;

      await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
      await o.attendre(700);
      const m = await page.evaluate(MESURE(FAMILLES_CORRIGEES));
      o.mesure(`${e.nom}_handy`, m);
      o.ok(m.L1, `${e.nom} @ handy (375px) — L1 : pas de defilement horizontal du corps de page`);
      o.ok(m.familles_sous44 === 0,
        `${e.nom} @ handy — les familles relevees par les correctifs n°382/385/386/411 font >=44px ICI AUSSI`
        + ` — ${m.familles_sous44} sous le seuil : ${JSON.stringify(Object.entries(m.familles)
          .filter(([, f]) => f.sous44.length).map(([sel, f]) => ({ sel, ex: f.sous44.slice(0, 3) })))}`);
      // L2, LA LOI DU POUCE, SUR TOUT L'ECRAN. Le nombre AVANT
      // l'echantillon, et l'echantillon nomme pour ce qu'il est
      // (lecon du n°383 : un plafond muet se lit comme une fin de
      // liste). Juge la ou le fait a ete instruit, mesure ailleurs.
      const ech = m.balayage.slice(0, 6).map((b) => `${b.texte || b.balise} [${b.classe || b.lignee}] ${b.wh}`);
      const phrase = `${e.nom} @ handy — L2 : ${m.balayage_nb} cible(s) interactive(s) sous 44 px`
        + (m.balayage_nb ? ` — dont ${m.tabelle_nb} DANS un tableau et ${m.ausser_tabelle_nb} hors tableau ; gabarits hors tableau : ${JSON.stringify(m.gabarite_ausser_tabelle)}` : "")
        + (m.balayage_nb ? ` — echantillon des ${Math.min(6, m.balayage_nb)} premiers sur ${m.balayage_nb} : ${JSON.stringify(ech)}` : "")
        + ` — et ${m.hors_cible_nb} hors cible (le doigt les traverse)`;
      if (e.verdikt) o.ok(m.balayage_nb === 0, phrase);
      else o.mesure(`${e.nom}_handy_L2_mesure_seule`, phrase);
      await page.screenshot({ path: `v10-n382-chrome-${e.nom}-handy.jpeg`, type: "jpeg", quality: 70 });
    }
  // La remise a 1440x900 n'est plus ici : elle est dans le `finally` de
  // `joue`, pour qu'une chute au milieu de la boucle ne laisse pas le
  // navigateur a 375 px pour la sonde suivante (03.09.2026).
}
