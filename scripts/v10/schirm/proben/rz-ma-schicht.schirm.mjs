// ============================================================
//  VT2609 · rz-ma-schicht — la journée du Mitarbeiter sur SA Schicht du
//  jour (famille « ma-tag », pas 1 : Bestätigung, Check-in, Feierabend).
//  Jouée sous le profil Chrome du Mitarbeiter lui-même
//  (profil-vt2609-mNN, compte p-vt2609-mNN, rôle mitarbeiter) : l'écran
//  est celui de la vue Mitarbeiter (src/legacy/App.jsx, fonctions MA et
//  MaPlan), jamais celui de la Disposition. Pas de barre latérale, pas
//  de bascule Administrator : cette recette n'appelle ni naviZu ni
//  assurerAdministrator, contrairement aux sondes vt2609-* qui lisent
//  l'écran du couloir.
//
//  CE QUE LE CODE DIT (lu dans src/legacy/App.jsx, jamais deviné) :
//   . La vue Mitarbeiter est <div className="maapp"> (l.13060), avec un
//     onglet « Plan » actif par défaut (useState("plan"), l.12900) qui
//     rend MaPlan (l.13171). ProfilWahl (l.1996) ne s'affiche que « pour
//     un e-mail qui porte plusieurs rôles » : un compte mNN n'en porte
//     qu'un, cette porte n'est donc pas attendue ici.
//   . Chaque Schicht du jour est une <div className="mcard"> (l.13855) :
//     le nom de la Baustelle vit dans « .mc-t b », l'horaire dans
//     « .mc-time » (l.13856).
//   . La Bestätigung est le composant SchichtBestaetigung
//     (src/modules/bestaetigung/components/SchichtBestaetigung.jsx),
//     rendu dans « .bst » à l'intérieur de la carte : la pastille
//     « .bst-pill » lit l'état (offen, bestätigt, …) et un bouton de
//     « .bst-row » porte « Bestätigen » (ou « Neu bestätigen » si la
//     Schicht a changé) tant que l'état n'est pas déjà bestaetigt
//     (SchichtBestaetigung.jsx l.113-118).
//   . Le Check-in et le Feierabend sont les trois boutons « .anw » de
//     « .anw-btns » (App.jsx l.13891-13896), visibles uniquement le jour
//     même (isToday) : unterwegs, vorort (libellé « vor Ort ») et
//     feierabend. Chaque clic écrit anwesen[e.id] = {st, ts, name} — un
//     SEUL état à la fois (le clic suivant écrase le précédent),
//     persisté par spiegelSchreiben("state:anwesen", …) (l.1225), donc
//     relu après rechargement. Aucun horodatage n'est affiché en clair
//     sur ce bouton (ni title, ni texte) : la preuve visible qui reste
//     est l'état "on" de la classe CSS — exactement le repli que le
//     contrat autorise (« ou l'état « Feierabend » sur la Schicht »).
//
//  LA LANGUE DU MITARBEITER N'EST JAMAIS L'ALLEMAND PAR DÉFAUT. Le sol du
//  monde (datensatz.json) donne à chaque mNN sa propre langue (m01 de,
//  m02 tr, m03 fr, …) et tt() traduit CHAQUE mot du bouton. Mesuré à
//  l'écran sous m02 (tr) : la pastille rend « · beklemede », le bouton
//  « ✓ Onayla », les présences « 🚗 yolda / 🟢 sitede / 🏁 feierabend ».
//  Chercher le mot allemand aurait rendu quatorze Mitarbeiter sur quinze
//  injouables. Seuls les PICTOGRAMMES ne sont jamais traduits (littéraux
//  dans le JSX, jamais passés à tt()) : « ✓ » pour Bestätigen/Neu
//  bestätigen ET pour la pastille bestätigt (LABEL.bestaetigt=["✓",…],
//  App.jsx l.32), « 🚗 » unterwegs, « 🟢 » vorort, « 🏁 » feierabend. Cette
//  recette cible et relit donc les boutons par leur pictogramme, jamais
//  par leur mot.
//
//  Doctrine (REZEPTE.md §2.3) : PASS seulement si l'écran RELIT la
//  Bestätigung ET l'état Feierabend après les clics — jamais un clic
//  sans erreur.
//
//  Essai à la main (contrat §3.3) :
//    JOSAN_V10_KAMPAGNE=1 JOSAN_V10_UHR=2026-09-24T06:00:00+02:00 \
//    JOSAN_V10_GESTEN='[{"id":"essai|mitarbeiter|0","tag":"2026-09-24","profil":"mitarbeiter","text":"essai","params":{"maId":"m01","baustelle":"B05","von":"06:00","bis":"18:00"}}]' \
//    JOSAN_V10_SCHIRM_RAPPORT=VT2609-RZ-essai-ma.json \
//    node scripts/v10/schirm/schirm.mjs --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:/Users/wilfr/JosanV10/profil-vt2609-m01 --filtre rz-ma-schicht
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, maName, baustelleName, warten , schreibungenAbwarten } from "./_vt2609-kampagne.mjs";

/** La session est vivante ET c'est bien l'écran Mitarbeiter (.maapp) qui
 *  s'affiche, jamais la barre latérale de la Disposition. Si la porte
 *  « Profil wählen » apparaît quand même (compte à plusieurs rôles), on
 *  tente un clic sur le nom du Mitarbeiter avant de conclure. */
async function ecranMitarbeiterBereit(page, nomMitarbeiter, sekunden = 30) {
  const fin = Date.now() + sekunden * 1000;
  let tenteWahl = false;
  for (;;) {
    const etat = await page.evaluate(() => ({
      form: !!document.querySelector("input[type=password]"),
      maapp: !!document.querySelector(".maapp"),
      wahl: /Profil w[äa]hlen/i.test((document.body || {}).innerText || ""),
      sideNav: !!document.querySelector(".side-nav"),
    }));
    if (etat.maapp) return { ok: true };
    if (etat.form) return { ok: false, grund: "formulaire de connexion — la session du profil n'est pas vivante" };
    if (etat.sideNav) return { ok: false, grund: "la barre latérale de la Disposition s'affiche — ce profil ne montre pas l'écran Mitarbeiter" };
    if (etat.wahl && !tenteWahl && nomMitarbeiter) {
      tenteWahl = true;
      await page.evaluate((nom) => {
        const n = (s) => (s || "").replace(/\s+/g, " ").trim();
        const b = [...document.querySelectorAll("button, div, span")]
          .find((e) => n(e.innerText).includes(nom) && e.getBoundingClientRect().width > 0);
        if (b) b.click();
      }, nomMitarbeiter);
      await warten(1200);
      continue;
    }
    if (etat.wahl) return { ok: false, grund: `porte « Profil wählen » rencontrée (nom attendu « ${nomMitarbeiter || "?"} » non cliqué)` };
    if (Date.now() > fin) {
      const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "").replace(/\s+/g, " ").slice(0, 160));
      return { ok: false, grund: `aucun écran Mitarbeiter (.maapp) en ${sekunden}s — dernier écran lu : « ${dernier} »` };
    }
    await warten(500);
  }
}

/** Lit l'état de LA carte (Baustelle + horaire) qui correspond au geste :
 *  la pastille de Bestätigung, ses boutons, et les trois boutons de
 *  présence avec leur classe "on". Rend gefunden:false si la Schicht du
 *  jour n'est pas encore sur l'écran (dépendance à la voie 1). */
// Meme attente que pour le clic : une lecture faite pendant le rechargement
// rend « carte introuvable » sur un plan parfaitement rempli une seconde plus
// tard. La lecture et le clic doivent attendre la MEME chose.
async function lireCarte(page, baustelle, von, tag) {
  await planAbwarten(page);
  return page.evaluate(({ baustelle, von, tag }) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    // 11.09.2026 (campagne, dès le jour 2) — LA CARTE DU BON JOUR. La semaine
    // montre une carte par jour et par Schicht. Chercher seulement par
    // Baustelle et heure de début attrapait la carte d'UN AUTRE JOUR dès que le
    // même homme retournait au même chantier dans la semaine. Or la zone de
    // présence n'existe que sur la carte du jour courant : on lisait donc
    // « aucun bouton Feierabend » sur une carte qui n'était pas celle du geste.
    // Cinquante échecs, une seule cause. Les cartes vivent dans un « .mday »
    // qui porte le quantième : on s'y enferme d'abord.
    const quantieme = String(tag || "").slice(8, 10).replace(/^0/, "");
    const jours = [...document.querySelectorAll(".mday")];
    // 12.09.2026 — LE REPLI RENDAIT LE DEFAUT QU'IL AVAIT CORRIGE.
    // Le garde ci-dessus s'enferme dans le « .mday » du quantieme ; mais quand
    // cette colonne n'est PAS a l'ecran, il repliait sur `.today`, puis sur la
    // page ENTIERE — et la recherche par Baustelle + heure attrapait de nouveau
    // la carte d'un autre jour, exactement ce qu'il venait d'interdire. M06 a
    // sept cartes « B02 · 06:00-18:00 » dans la fenetre ; celle du 29.09 a ete
    // lue pour le geste du 02.10, et comme la zone de presence n'existe que le
    // jour meme (`isToday`, App.jsx:14197), le verdict a rendu « zone anw
    // absente de la carte » — sur une carte qui n'etait pas celle du geste.
    // Le repli reste (une semaine peut se rendre sans colonne nommee), mais il
    // se NOMME : l'appelant sait desormais sur quoi il a lu.
    const parQuantieme = jours.find((j) => {
      const b = j.querySelector(".mday-date b");
      return b && String(b.textContent || "").trim().replace(/^0/, "") === quantieme;
    }) || null;
    const parToday = parQuantieme ? null : (jours.find((j) => j.classList.contains("today")) || null);
    const jourQuelle = parQuantieme ? "quantieme" : parToday ? "today" : "page entiere";
    const jour = parQuantieme || parToday || document;
    const cartes = [...jour.querySelectorAll(".mcard")];
    const vues = cartes.map((k) => {
      const b = k.querySelector(".mc-t b"); const t = k.querySelector(".mc-time");
      return `${b ? n(b.textContent) : "?"} · ${t ? n(t.textContent) : "?"}`;
    });
    const cible = cartes.find((k) => {
      const b = k.querySelector(".mc-t b"); const t = k.querySelector(".mc-time");
      return b && t && n(b.textContent).includes(baustelle) && n(t.textContent).includes(von);
    });
    if (!cible) return { gefunden: false, cartes_vues: vues, jour_quelle: jourQuelle, jours_a_l_ecran: jours.length };
    const pill = cible.querySelector(".bst-pill");
    const bstBoutons = [...cible.querySelectorAll(".bst-row button")].map((b) => n(b.innerText));
    const anwBoutons = [...cible.querySelectorAll(".anw-btns button.anw")].map((b) => ({ texte: n(b.innerText), on: b.classList.contains("on") }));
    return {
      gefunden: true,
      jour_quelle: jourQuelle,
      jours_a_l_ecran: jours.length,
      baustelle_lu: n((cible.querySelector(".mc-t b") || {}).innerText),
      horaire_lu: n((cible.querySelector(".mc-time") || {}).innerText),
      bst_pill: pill ? n(pill.textContent) : null,
      bst_boutons: bstBoutons,
      anw_boutons: anwBoutons,
    };
  }, { baustelle, von, tag });
}

/** Cherche, DANS la même carte, un bouton de la zone "bst" (Bestätigung)
 *  ou "anw" (présence) dont le texte visible COMMENCE par `pictogramme`
 *  (« ✓ », « 🚗 », « 🟢 », « 🏁 » — jamais un mot, traduit selon la langue
 *  du Mitarbeiter) et clique dessus. Rend { ok:false, grund } si la
 *  carte, la zone ou le bouton manquent, ou si le bouton est désactivé. */
// ============================================================
//  13.09.2026 — LE CLIC PARTAIT PENDANT QUE LA PAGE SE RECHARGEAIT.
//
//  Cinq pas de la famille `ma-tag` rendaient « état Feierabend non relu (clic
//  impossible : carte introuvable) », et le diagnostic que la recette joint
//  disait tout : « 0 colonne(s) .mday, 0 carte(s) dans TOUT le document ;
//  onglet actif « ? » ; écran : JOSAN COCKPIT WIRD GELADEN ». Le plan n'était
//  pas absent, il n'était pas ENCORE LÀ. Et la mesure prise juste avant, dans
//  le même rapport, montre la carte trouvée avec ses trois boutons de présence
//  dont « 🏁 feierabend » : l'écran avait tout ce qu'il fallait une seconde
//  plus tôt.
//
//  La cause est le rechargement du service worker après un déploiement — il y
//  en a eu deux cet après-midi — et `cliquerDansCarte` ne faisait qu'UNE
//  tentative, sans jamais regarder si la page avait fini de se charger.
//
//  On attend donc le PLAN, pas un délai : au moins une colonne de jour à
//  l'écran, jusqu'à 30 s. C'est la même règle que partout ailleurs dans cette
//  maison, et c'est la douzième fois qu'elle se paie.
// ============================================================
async function planAbwarten(page, sekunden = 30) {
  for (let i = 0; i < sekunden * 2; i++) {
    const pret = await page.evaluate(() => document.querySelectorAll(".mday").length > 0);
    if (pret) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

async function cliquerDansCarte(page, baustelle, von, zone, pictogramme, tag) {
  await planAbwarten(page);
  return page.evaluate(({ baustelle, von, zone, pictogramme, tag }) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    // 11.09.2026 — MÊME RÈGLE QUE LA LECTURE : le clic se fait DANS LE JOUR du
    // geste. La lecture avait reçu cette correction, le clic non : il visait la
    // première carte du même chantier de la semaine, souvent déjà confirmée,
    // et rendait « bouton ✓ absent » alors que la bonne carte l'offrait.
    const quantieme = String(tag || "").slice(8, 10).replace(/^0/, "");
    const jours = [...document.querySelectorAll(".mday")];
    const jourExact = jours.find((j) => {
      const q = j.querySelector(".mday-date b");
      return q && String(q.textContent || "").trim().replace(/^0/, "") === quantieme;
    }) || null;
    // Meme repli qu'au lecteur, et meme regle : il se NOMME. Lire la carte d'un
    // autre jour et conclure « zone anw absente » est le defaut que le garde du
    // 11.09 avait corrige, et que ce repli silencieux reintroduisait.
    const parToday2 = jourExact ? null : (jours.find((j) => j.classList.contains("today")) || null);
    const quelle = jourExact ? "quantieme" : parToday2 ? "today" : "page entiere";
    const jour = jourExact || parToday2 || document;
    const cartes = [...jour.querySelectorAll(".mcard")];
    const cible = cartes.find((k) => {
      const b = k.querySelector(".mc-t b"); const t = k.querySelector(".mc-time");
      return b && t && n(b.textContent).includes(baustelle) && n(t.textContent).includes(von);
    });
    if (!cible) {
      // 13.09.2026 — « 0 JOUR A L'ECRAN » NE DIT PAS LEQUEL DES DEUX.
      //  Une semaine rendue mais VIDE et un ecran qui n'est pas la semaine
      //  donnent le meme chiffre : zero. Or la Schicht de M01 au 06.10 EXISTE
      //  (deux pas independants la confirment, la pose et la Durchfuehrung),
      //  et son propre ecran ne montrait rien. Le verdict doit donc dire ce
      //  qu'il VOIT a la place : l'onglet actif, l'en-tete de semaine, et le
      //  nombre total de cartes du document. Sans quoi on cherche un defaut
      //  d'application la ou il n'y a peut-etre qu'un ecran pas encore rendu.
      const onglet = n((document.querySelector(".mtabs .on, .seg2 button.on, .mtab.on") || {}).innerText) || null;
      // 08.10.2026 (LAUF 3) — DEUX DES TROIS NOMS N'EXISTAIENT PLUS, ET LE
      // MOTIF DISAIT « en-tête ? » SANS QU'ON SACHE POURQUOI. Balayage de toute
      // la source de l'app (.jsx, .js et les styles) : `.mwk-h` et `.mplan-h`
      // n'y sont nulle part ; seul `.mday-h` existe, et c'est l'en-tête d'une
      // COLONNE de jour, pas celui de la semaine. L'en-tête de semaine de la vue
      // Mitarbeiter est le bandeau `.bst-woche`
      // (modules/bestaetigung/components/GanzeWocheLeiste.jsx), et il ne paraît
      // que si deux Schichten attendent ou si une Schicht est arrivée après la
      // confirmation — ce qui est en soi une lecture utile au motif. On nomme
      // donc les deux, et on DIT lequel a été lu : un nom mort dans un motif de
      // refus fait chercher un défaut d'écran là où il n'y a qu'un sélecteur
      // périmé.
      const enteteEl = document.querySelector(".bst-woche .bst-woche-txt") || document.querySelector(".mday.today .mday-h") || document.querySelector(".mday-h");
      const entete = enteteEl ? `${enteteEl.className || "?"} : ${n(enteteEl.innerText).slice(0, 80)}` : null;
      const corps = n((document.querySelector(".content") || document.body || {}).innerText).slice(0, 160);
      return { ok: false, grund: `carte introuvable — colonne du jour : ${quelle} ; ${jours.length} colonne(s) « .mday », ${document.querySelectorAll(".mcard").length} carte(s) dans TOUT le document ; onglet actif « ${onglet || "?"} » ; en-tête « ${entete || "?"} » ; écran : « ${corps} »` };
    }
    const zoneEl = zone === "bst" ? cible.querySelector(".bst-row") : cible.querySelector(".anw-btns");
    if (!zoneEl) return { ok: false, grund: `zone « ${zone} » absente de la carte lue${quelle === "quantieme" ? "" : ` — ATTENTION : la colonne du ${quantieme} n'était PAS à l'écran, la carte lue vient de « ${quelle} » et n'est donc peut-être pas celle du geste ; la zone de présence n'existe que le jour même (isToday, App.jsx:14197)`}` };
    const boutons = [...zoneEl.querySelectorAll("button")];
    const bouton = boutons.find((b) => n(b.innerText).startsWith(pictogramme));
    if (!bouton) return { ok: false, grund: `bouton « ${pictogramme} » absent (boutons vus : ${boutons.map((b) => n(b.innerText)).join(" | ") || "aucun"})` };
    if (bouton.disabled) return { ok: false, grund: `bouton « ${pictogramme} » désactivé` };
    bouton.scrollIntoView({ block: "center" });
    bouton.click();
    return { ok: true, texte: n(bouton.innerText) };
  }, { baustelle, von, zone, pictogramme, tag });
}

/** La pastille de Bestätigung dit « bestätigt » par son pictogramme
 *  « ✓ », jamais par le mot qui suit (traduit). LABEL.bestaetigt=["✓",…]
 *  est le SEUL état de bestaetigung.logic.js dont le pictogramme est
 *  « ✓ » (offen="·", abgelehnt="✕", pendeln="⏳", geaendert="⚠") : le
 *  test est donc sans ambiguïté. */
const estBestaetigt = (pill) => /^✓/.test((pill || "").trim());

/** Relit la carte jusqu'à ce que `predicat` tienne, ou jusqu'au plafond
 *  `maxMs`. Un seul relevé après un clic mesure surtout la vitesse du
 *  réseau ce jour-là (essai m13, Bestätigung mesuré « clic posé » puis
 *  « · oczekuje » à 1,6 s, « ✓ potwierdzono » à un rejeu deux minutes
 *  plus tard) : l'écriture avait pris, sa relecture était juste en
 *  retard sur l'attente fixe. Un banc n'est pas un navigateur : on
 *  attend le FAIT, pas une durée devinée. */
async function lireCarteAttendue(page, baustelle, von, predicat, maxMs = 6000, pasMs = 500, tag = null) {
  const fin = Date.now() + maxMs;
  let lecture = await lireCarte(page, baustelle, von, tag);
  while (!predicat(lecture) && Date.now() < fin) {
    await warten(pasMs);
    lecture = await lireCarte(page, baustelle, von, tag);
  }
  return lecture;
}

/** Le premier login d'un compte mNN pose un modal d'accueil (FirstLogin,
 *  App.jsx l.14631 : « Willkommen, MXX! ») tant que le Mitarbeiter n'a pas
 *  de setupOk. Il ne bloque à vrai dire aucun clic direct sur les boutons
 *  qu'il recouvre (un `.click()` posé par le DOM n'est pas un clic de
 *  souris et ignore le calque), mais un vrai Mitarbeiter devrait le fermer
 *  pour toucher son écran : on joue donc le geste honnête, une seule fois
 *  par Mitarbeiter (le clic pose `setupOk:true`, App.jsx l.14637, le modal
 *  ne revient plus les jours suivants). Le skip ("Später einrichten —
 *  direkt zur App", .fl-skip, l.14675) est la voie la plus courte : la
 *  recette ne saisit ni langue ni date de naissance, la fiche personnelle
 *  n'appartient pas à ce geste-ci. */
async function fermerErstLogin(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".fl-skip");
    if (!b) return { present: false };
    b.click();
    return { present: true };
  });
}

// 08.10.2026, audit du LAUF 3 (lot 6). L'onglet se cherchait par le MOT
// « Plan », que `tt()` traduit (« Planning » en français, entre autres) :
// l'en-tête de ce fichier interdit pourtant tout mot d'écran. Et depuis le
// 30.09 l'onglet ouvert par défaut est « Heute » (App.jsx, useState("heute")),
// plus « Plan » : sans ce clic, aucune colonne `.mday` ne vient, et tout
// homme non germanophone rendait « carte introuvable ». L'onglet porte son
// ancre tirée de son id (`data-anker="ma-tab-plan"`) : on la vise.
async function surOngletPlan(page) {
  return page.evaluate(() => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector('nav.tabbar button[data-anker="ma-tab-plan"]')
      || [...document.querySelectorAll("nav.tabbar button")].find((x) => n(x.innerText).includes("Plan"));
    if (!b) return "onglet Plan introuvable";
    if (!b.classList.contains("on")) b.click();
    return "ok";
  });
}

async function capture(page, nom) {
  try { await page.screenshot({ path: `v10-rz-ma-schicht-${nom}.jpeg`, type: "jpeg", quality: 70 }); }
  catch { /* la capture est un confort de mise au point, pas une mesure */ }
}

export const probe = {
  nom: "rz-ma-schicht",
  braucht: "sitzung",
  origine: "VT2609 · famille ma-tag, pas 1 (Drehbuch, profil mNN) — Bestätigung, Check-in, Feierabend sur l'écran Mitarbeiter",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const gestes = gestenLesen();

    const premierMaId = gestes[0] && gestes[0].params && gestes[0].params.maId;
    const ecran = await ecranMitarbeiterBereit(page, premierMaId ? maName(premierMaId) : "", 30);
    o.mesure("ecran_mitarbeiter", ecran);
    o.ok(ecran.ok, `écran Mitarbeiter atteint${ecran.ok ? "" : " — " + ecran.grund}`);
    if (!ecran.ok) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", ecran, `écran Mitarbeiter non atteint : ${ecran.grund}`);
      return;
    }
    const headerNom = await page.evaluate(() => { const e = document.querySelector(".ma-name"); return e ? e.innerText : null; });
    o.mesure("ma_header_nom", headerNom);
    const erstLogin = await fermerErstLogin(page);
    o.mesure("erst_login_ferme", erstLogin);
    if (erstLogin.present) await warten(1200);
    await surOngletPlan(page);
    await warten(600);
    await capture(page, "ouverture");

    for (const g of gestes) {
      try {
        const { maId, baustelle, von, bis } = g.params || {};
        if (!maId || !baustelle || !von || !bis) {
          gesteErgebnis(o, g, "BLOCKED", g.params || null, "paramètres incomplets (maId/baustelle/von/bis attendus)");
          continue;
        }
        await surOngletPlan(page);
        const avant = await lireCarte(page, baustelle, von, g.tag);
        if (!avant.gefunden) {
          gesteErgebnis(o, g, "BLOCKED", avant,
            `la Schicht ${baustelleName(baustelle)} ${von}-${bis} de ${maName(maId)} n'apparaît pas encore sur son écran`
            + ` (cartes vues : ${JSON.stringify(avant.cartes_vues)}) — dépend de la voie 1 (rz-el-schicht)`);
          continue;
        }
        await capture(page, `${maId}-avant`);

        // (1) La Bestätigung de la Schicht. Un rejeu (essai répété, geste
        // rejoué après un BLOCKED d'un autre pas) peut la retrouver déjà
        // acquise : le bouton disparaît alors de la carte (Schicht
        // Bestaetigung.jsx l.113), ce n'est pas un échec du clic.
        const dejaBestaetigt = estBestaetigt(avant.bst_pill);
        const clicBst = dejaBestaetigt
          ? { ok: true, texte: "déjà bestätigt (rejeu)" }
          : await cliquerDansCarte(page, baustelle, von, "bst", "✓", g.tag);
        o.ok(clicBst.ok, `${g.id} · Bestätigung${dejaBestaetigt ? " déjà acquise avant ce geste" : " : clic posé"}${clicBst.ok ? "" : " — " + clicBst.grund}`);
        // 12.09.2026 — SIX SECONDES MESURAIENT LE RESEAU, PAS L'APP.
        // Le commentaire de `lireCarteAttendue` le pressentait deja (« m13 :
        // « · oczekuje » a 1,6 s, « ✓ potwierdzono » a un rejeu deux minutes
        // plus tard »). Mesure du 12.09, M09 : FAIL « Bestätigung non relue
        // (pastille « · beklemede », clic pose) » — la pastille turque de
        // l'etat OUVERT. Le clic etait pris, l'ecriture encore en vol. La
        // doctrine B de la maison dit d'attendre que la file soit partie, pas
        // de parier sur un delai : on attend l'ECRITURE, puis on relit, et on
        // ne recharge qu'ensuite. Le rafraichissement manque reste mesure a
        // part, jamais tu.
        let apresBst = dejaBestaetigt ? avant : await lireCarteAttendue(page, baustelle, von, (l) => estBestaetigt(l.bst_pill), 20000, 500, g.tag);
        if (!dejaBestaetigt && !estBestaetigt(apresBst.bst_pill)) {
          const w = await schreibungenAbwarten(page, 60);
          o.mesure(`geste:${g.id}:bst_schreibungen`, w);
          apresBst = await lireCarteAttendue(page, baustelle, von, (l) => estBestaetigt(l.bst_pill), 8000, 500, g.tag);
          if (!estBestaetigt(apresBst.bst_pill)) {
            await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
            await warten(2000);
            apresBst = await lireCarteAttendue(page, baustelle, von, (l) => estBestaetigt(l.bst_pill), 8000, 500, g.tag);
            if (estBestaetigt(apresBst.bst_pill)) o.mesure(`geste:${g.id}:bst_nur_nach_reload`, "« ✓ » relu seulement après rechargement : l'écran ne s'est pas rafraîchi seul (défaut d'écran à consigner)");
          }
        }
        const bstOk = estBestaetigt(apresBst.bst_pill);
        o.ok(bstOk, `${g.id} · la Schicht relit « ✓ bestätigt » (pastille lue : « ${apresBst.bst_pill} »)`);

        // (2) Le Check-in à l'heure von (unterwegs puis vor Ort, si présents).
        await uhrSetzen(page, berlin(g.tag, von));
        await warten(400);
        const clicUnterwegs = await cliquerDansCarte(page, baustelle, von, "anw", "🚗", g.tag);
        if (clicUnterwegs.ok) await warten(1000);
        const clicVorOrt = await cliquerDansCarte(page, baustelle, von, "anw", "🟢", g.tag);
        if (clicVorOrt.ok) await warten(1000);
        const apresCheckin = await lireCarte(page, baustelle, von, g.tag);
        const checkinJoue = clicUnterwegs.ok || clicVorOrt.ok;
        o.ok(checkinJoue, `${g.id} · Check-in joué (unterwegs ${clicUnterwegs.ok ? "oui" : "non : " + clicUnterwegs.grund}, vor Ort ${clicVorOrt.ok ? "oui" : "non : " + clicVorOrt.grund})`);
        await capture(page, `${maId}-checkin`);

        // (3) Le Feierabend à l'heure bis.
        await uhrSetzen(page, berlin(g.tag, bis));
        await warten(400);
        const clicFeierabend = await cliquerDansCarte(page, baustelle, von, "anw", "🏁", g.tag);
        const feierabendPredicat = (l) => (l.anw_boutons || []).some((b) => b.texte.startsWith("🏁") && b.on);
        const apresFeierabend = await lireCarteAttendue(page, baustelle, von, feierabendPredicat, 6000, 500, g.tag);
        const feierabendOk = feierabendPredicat(apresFeierabend);
        o.ok(feierabendOk, `${g.id} · l'état « 🏁 Feierabend » se relit sur la Schicht (boutons lus : ${JSON.stringify(apresFeierabend.anw_boutons)})`);
        await capture(page, `${maId}-feierabend`);

        const lu = {
          avant, apres_bestaetigung: apresBst, apres_checkin: apresCheckin, apres_feierabend: apresFeierabend,
          clics: { bestaetigen: clicBst, unterwegs: clicUnterwegs, vor_ort: clicVorOrt, feierabend: clicFeierabend },
        };

        if (bstOk && feierabendOk) {
          gesteErgebnis(o, g, "PASS", lu);
        } else {
          const motifs = [];
          if (!bstOk) motifs.push(`Bestätigung non relue (pastille « ${apresBst.bst_pill} », clic ${clicBst.ok ? "posé" : "impossible : " + clicBst.grund})`);
          if (!feierabendOk) motifs.push(`état Feierabend non relu (clic ${clicFeierabend.ok ? "posé" : "impossible : " + clicFeierabend.grund})`);
          gesteErgebnis(o, g, "FAIL", lu, motifs.join(" ; "));
        }
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
