// ============================================================
//  SCHIRM · TEST 43 (GRUNDLOHN ET FUNKTIONSZUSATZ) — LE CALCUL, SON
//  HÉRITAGE, SA PROVENANCE VISIBLE.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.748-756 — « Vérifie le
//  calcul, l'héritage d'un taux, et que la provenance est visible —
//  hérité ou saisi. » Wortlaut 37 (montants réglés dans l'app, par
//  Mitarbeiter) et 122 (le Funktionszusatz dépend de l'homme, pas
//  seulement de la fonction).
//
//  OÙ VIT L'ÉCRAN (relu le 03.09.2026, tick d'adaptation) : le tableau
//  mesuré ici est `LohnSaetze` dans src/legacy/App.jsx l.5876-6050 —
//  section « STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION »,
//  et sa voisine « FUNKTIONSZUSATZ (€/H) — AUSGANGSWERT, KEIN
//  ALLGEMEINER FALL ». Le module moderne src/modules/lohn/components/
//  LohnBereich.jsx l.1077-1098 porte un tableau HOMONYME mais AUTRE
//  (« STUNDENSÄTZE … », 2 colonnes de tête, ni ± Zusätze ni badge) :
//  une sonde qui viserait celui-là lirait la mauvaise colonne. Le
//  chemin de clic (Lohn → Stundenlöhne) mène bien au legacy.
//
//  CE QUE LA SONDE PROUVE :
//    · le taux d'un Mitarbeiter pour une fonction, quand rien n'est saisi
//      pour CETTE fonction, HÉRITE de Grundlohn + Funktionszusatz — lu
//      dans src/lib/lohn.js `rateFor` (l.345-362) / `zusatzFuer` (l.374-379) ;
//    · la provenance de ce taux hérité est VISIBLE à l'écran, pas
//      seulement calculée en coulisse : le placeholder porte le montant,
//      le title porte la décomposition « 15 € + 3,5 € = 18,5 €/h » ;
//    · un Funktionszusatz réglé pour UN Mitarbeiter (P-R01-VOLLZEIT, code
//      325 BÜP) n'affecte que lui — le compteur « N× eigen » sous le
//      code compte au moins lui.
//
//  RÉ-EXÉCUTION (SCHIRM = preuve REJOUABLE) : le semis (Wortlaut 174+175)
//  RESTE d'un lauf à l'autre — la sonde ne suppose donc jamais un état
//  vierge. Premier passage : elle POSE 3,50 €/h et le mesure. Passages
//  suivants : elle LIT ce qui est déjà là et vérifie que le calcul tient
//  toujours pour CETTE valeur — la preuve porte sur le MÉCANISME, pas
//  sur un compteur qui ne peut plus repartir de zéro une fois le semis
//  posé. Le code choisi (325 BÜP) portait « — » avant le tout premier
//  passage : la sonde ne touche AUCUN barème global (les 13 AUSGANGSWERT
//  — FUNKTIONS_KATALOG compte bien 13 codes, src/lib/funktionen.js
//  l.31-43 — restent vides) et ne dérange donc aucun Mitarbeiter réel.
//  Le petit outil qui avait relevé cet état, scripts/v10/tmp/
//  test43-lire-etat.mjs, N'EXISTE PLUS (tmp/ est gitignore) : la mesure
//  tient, l'outil est parti — on le dit au lieu d'effacer la phrase.
//
//  POURQUOI CETTE SONDE N'APPELLE PAS lohn-monat-suchen.mjs (K-1414,
//  K-1417 — vérifié le 03.09) : l'écran mesuré ici est un écran de
//  STAMMDATEN. Il ne porte aucune barre des mois `.mp` et aucune
//  `tr.lm-row` — il n'y a pas de mois à choisir avant de lire, donc pas
//  de cécité de mois possible. La règle s'applique aux sondes du LOHN-
//  MONAT, pas au barème. Aucune date n'est écrite ici (banc
//  v10.keine-sonde-friert-ein-datum-ein).
//
//  03.09.2026 — CORRECTIONS D'INSTRUMENT DE CE TICK (détail au fil du
//  code) : la décomposition se lisait SANS SON SIGNE (un Zusatz négatif
//  faisait rougir à faux), un code absent de l'en-tête faisait mesurer
//  la colonne « Std. » à la place de la sienne, le panneau « ± Zusätze »
//  restait ouvert après l'écriture, et la capture manquait dès qu'une
//  assertion tombait avant elle.
//
//  ── MATIN DU 03.09.2026 · LES 31 RÈGLES SONT POSÉES ───────────────────
//  La campagne est FINIE (245 défauts mesurés, 194 réparés, 69 des 73 clefs
//  closes ; 7 « expected fail » dans ~790 fichiers et ~10 975 tests verts —
//  un expected fail n'est PAS un rouge). Trois des règles tranchées en bloc
//  par le propriétaire touchent CE TERRAIN, et aucune ne change le calcul mesuré ici :
//
//   · Q15 — LE €/h NOMINATIF EST UNE PERMISSION. `lohnsatz.select` naît par la
//     migration 20260903091000 : les taux par Mitarbeiter restent aux TROIS
//     profils du Lohnbüro d'hier (master · chefin · lohn —
//     src/lib/lohnsaetze.js#darfLohnsaetze), l'Einsatzleitung garde les EUROS
//     DU SUIVI mais pas les taux. CONSÉQUENCE POUR L'INSTRUMENT : un écran
//     Stundenlöhne qui ne se rend pas peut être un DROIT et non un défaut —
//     l'échec le dit désormais (voir l'assertion « sections vues »). Le profil
//     du couloir V10 est Administrator, donc la sonde reste jouable.
//   · Q16 — la barre d'onglets du module Lohn ne montre « Lohn-Monat /
//     Mitarbeiter-Verlauf / Nachweis » qu'aux profils qui ne sont pas en
//     « suivi seul » (LohnBereich.jsx l.1319-1324). Sans effet ici : cette
//     sonde passe par l'entrée LEGACY « Stundenlöhne », pas par ces onglets.
//   · Q31 — UN STUNDENLOHN ORPHELIN SE RETIRE À LA MAIN (rien ne le nettoie
//     tout seul). C'est la contrepartie exacte de la ré-exécution décrite
//     plus haut : le Funktionszusatz de 3,50 €/h que cette sonde pose une
//     fois sur P-R01-VOLLZEIT/325 RESTE, par décision, et c'est pour cela que
//     la sonde LIT ce qui est là au lieu de supposer un état vierge. Le jour
//     où l'on voudra remettre le compteur à « — », c'est un geste humain,
//     jamais un geste de sonde.
//  Q49 (l'arrondi ne touche que l'Auszahlung) et Q11 (la ligne née d'une
//  seule retenue) vivent au LOHN-MONAT, pas au barème : le Grundlohn et le
//  Funktionszusatz mesurés ici sont des taux, jamais des versements.
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
//  Le Grundlohn canonique ne se retape pas ici : il se lit au seul endroit
//  du dépôt qui le porte (K-1443, semis-soll.mjs). La sonde LIT le taux à
//  l'écran — c'est lui la matière de la preuve — mais elle vérifie que le
//  sol sous elle est bien le sol du semis avant d'en tirer un calcul.
import { sollGrundlohn } from "../../semis-soll.mjs";

const MA = "P-R01-VOLLZEIT";
const CODE = "325";
const ZUSATZ_PAR_DEFAUT = 3.5;

//  Miroir EXACT de `eurKurz` (src/legacy/App.jsx l.5874-5875) : c'est cette
//  écriture-là que l'écran met dans le placeholder et dans le title. Elle est
//  recopiée ici — 2 lignes — au lieu d'être devinée par `String(n)`, qui ne
//  tombait juste que par chance sur les valeurs du semis.
const eurKurz = (n) => {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return (v % 1 === 0 ? String(v) : v.toFixed(2).replace(/0$/, "")).replace(".", ",");
};

const zahl = (t) => {
  const n = Number(String(t ?? "").trim().replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

// ------------------------------------------------------------
//  03.09.2026 — LA DÉCOMPOSITION SE LIT AVEC SON SIGNE.
//
//  L'app écrit le title ainsi (App.jsx l.6030) :
//    `${eurKurz(std)} € ${zu<0?"−":"+"} ${eurKurz(Math.abs(zu))} € = ${eurKurz(erbt)} €/h`
//  — le moins est le MOINS TYPOGRAPHIQUE U+2212, et le montant qui suit est
//  une VALEUR ABSOLUE. Les deux lectures de l'ancienne sonde jetaient le
//  signe : `/\+ ([\d,]+) €/` ne trouvait rien du tout sur un Zusatz négatif
//  (elle retombait alors sur « 0 » et recalculait le Grundlohn nu), et
//  `/[+−]\s*([\d,]+)\s*€/` prenait la magnitude puis l'ADDITIONNAIT. Dans les
//  deux cas un barème négatif — parfaitement légal : « ± je Zeile » — rendait
//  ROUGE un écran juste. Une seule lecture, ici, rend les TROIS nombres et le
//  signe ; les deux branches (semis neuf / déjà posé) s'en servent.
// ------------------------------------------------------------
// 05.09 (nuit des 100 scenarios, Q15 « la provenance visible ») : le title
// NOMME chaque part — « 15 € geerbt + 3,5 € eigen = 18,5 €/h », ou
// « … + 0 € Ausgangswert … » pour une part qui vient du catalogue. Un mot
// entre le montant et le signe ne change ni les trois nombres ni le signe :
// la lecture les tolere, sans les exiger.
const ZERLEGUNG = /(-?[\d.,]+)\s*€(?:\s*\p{L}+)?\s*([+−-])\s*([\d.,]+)\s*€(?:\s*\p{L}+)?\s*=\s*(-?[\d.,]+)\s*€\/h/u;
function zerlegungLesen(title) {
  const m = ZERLEGUNG.exec(String(title ?? ""));
  if (!m) return null;
  const grundlohn = zahl(m[1]);
  const betrag = zahl(m[3]);
  const total = zahl(m[4]);
  if (grundlohn == null || betrag == null || total == null) return null;
  return { grundlohn, zusatz: (m[2] === "+" ? 1 : -1) * betrag, total };
}

// ------------------------------------------------------------
//  03.09.2026 — UN CODE ABSENT NE SE MESURE PAS SUR LA COLONNE D'À CÔTÉ.
//
//  L'ancienne lecture faisait `headCodes.indexOf(code)` puis
//  `tr.querySelectorAll("td")[4 + idx]`. Si le code manquait, `idx` valait -1
//  et la sonde lisait `td[3]` — la case « Std. », c'est-à-dire le GRUNDLOHN
//  lui-même. Elle aurait alors comparé le Grundlohn à un héritage et accusé
//  l'application d'un calcul faux, sans jamais dire que sa colonne n'existait
//  pas. Chaque lecture rend désormais un `motif` qui NOMME ce qui manque, et
//  les codes réellement présents à l'en-tête.
//
//  Cette fonction part ENTIÈRE dans le navigateur (page.evaluate) : elle ne
//  peut donc rien emprunter au module — d'où les quatre lignes redites.
// ------------------------------------------------------------
const LESEN = (ma, code) => {
  const secs = [...document.querySelectorAll("section.sec")];
  const titre = (s) => ((s.querySelector(".sec-t") || {}).innerText || "").trim();
  const titres = secs.map(titre).filter(Boolean);
  const secZ = secs.find((s) => /FUNKTIONSZUSATZ/.test(titre(s)));
  const secS = secs.find((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test(titre(s)));
  if (!secZ) return { motif: `section FUNKTIONSZUSATZ absente — sections vues : ${titres.join(" | ")}` };
  if (!secS) return { motif: `section STUNDENLÖHNE … JE MITARBEITER absente — sections vues : ${titres.join(" | ")}` };

  const codeDe = (th) => (th.innerText || "").trim().split("\n")[0];
  const headZ = [...secZ.querySelectorAll("thead th")].map(codeDe);
  const idxZ = headZ.indexOf(code);
  if (idxZ < 0) return { motif: `code ${code} absent de l'en-tête FUNKTIONSZUSATZ — codes : ${headZ.join(",")}` };
  const ligneEigen = secZ.querySelectorAll("tbody tr")[1];
  if (!ligneEigen) return { motif: "la ligne « N× eigen » (2e ligne du FUNKTIONSZUSATZ) n'est pas rendue" };
  const celluleEigen = ligneEigen.querySelectorAll("td")[idxZ];
  if (!celluleEigen) return { motif: `la ligne « N× eigen » n'a pas de cellule à l'index ${idxZ}` };
  const eigen = (celluleEigen.innerText || "").trim();

  //  4 colonnes de tête AVANT les fonctions : Mitarbeiter · Vertrag · StKl. ·
  //  Std. (App.jsx l.5990-5994). Le décalage est VÉRIFIÉ, pas supposé.
  const TETE = 4;
  const headCodes = [...secS.querySelectorAll("thead th")].slice(TETE).map(codeDe);
  const idx = headCodes.indexOf(code);
  if (idx < 0) return { motif: `code ${code} absent de l'en-tête STUNDENLÖHNE — codes : ${headCodes.join(",")}` };

  const rows = [...secS.querySelectorAll("tbody tr")];
  const rang = rows.findIndex((r) => ((r.querySelector("td.b") || {}).innerText || "").startsWith(ma));
  if (rang < 0) {
    const noms = rows.map((r) => ((r.querySelector("td.b") || {}).innerText || "").split("\n")[0]).filter(Boolean);
    return { motif: `${ma} n'a pas de ligne — Mitarbeiter vus : ${noms.slice(0, 12).join(", ")}` };
  }
  const tr = rows[rang];
  const tds = [...tr.querySelectorAll("td")];
  const inputStd = tds[3] ? tds[3].querySelector("input") : null;
  const cell = tds[TETE + idx] ? tds[TETE + idx].querySelector("input") : null;
  if (!inputStd) return { motif: `la ligne de ${ma} ne porte pas de champ Grundlohn (colonne Std.)` };
  if (!cell) return { motif: `la ligne de ${ma} ne porte pas de champ pour le code ${code} (colonne ${TETE + idx})` };

  return {
    motif: null, rang, idx, idxZ, eigen,
    std: inputStd.value,
    badge: (tr.querySelector("span.wchip") || {}).innerText || null,
    valeur: cell.value,
    placeholder: cell.placeholder,
    title: cell.title,
  };
};

//  Le panneau « ± Zusätze » est un INTERRUPTEUR (App.jsx l.5995 :
//  `setZOffen(zOffen===m.id?null:m.id)`). L'ouvrir et le fermer, c'est le
//  même bouton — d'où un seul geste, appelé deux fois.
const BASCULER = (ma) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test(((s.querySelector(".sec-t") || {}).innerText || "")));
  if (!secS) return false;
  const tr = [...secS.querySelectorAll("tbody tr")]
    .find((r) => ((r.querySelector("td.b") || {}).innerText || "").startsWith(ma));
  const btn = tr && tr.querySelector("button.linkbtn");
  if (!btn) return false;
  btn.click();
  return true;
};

export const probe = {
  nom: "lohn-grundlohn-berechnung",
  braucht: "sitzung",
  origine: "R01 · TEST 43 (GRUNDLOHN ET FUNKTIONSZUSATZ), socle du scénario",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);

    //  03.09.2026 — Q06/Q41 : L'ABSENCE DE MOT DE PASSE NE PROUVE PAS L'ACCÈS.
    //  Un profil inconnu n'affiche PAS le formulaire de connexion : il ouvre
    //  « konto » sur KEIN_PROFIL_TEXT (src/lib/roles.js l.501), jamais le menu
    //  master. L'ancienne sonde y voyait « arrivé connecté », puis mourait 40
    //  lignes plus bas sur une section absente — une rougeur qui ne disait rien
    //  de l'application. Les deux faits se lisent donc ensemble.
    const porte = await page.evaluate(() => ({
      formulaire: !!document.querySelector("input[type=password]"),
      keinProfil: /Kein Profil hinterlegt/i.test(document.body.innerText || ""),
    }));
    o.mesure("porte", porte);
    o.ok(!porte.formulaire, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    o.ok(!porte.keinProfil,
      "le profil V10 porte un rôle (l'écran n'est pas « Kein Profil hinterlegt » — Q06/Q41)");
    if (porte.formulaire || porte.keinProfil) return;

    //  Tout ce qui suit peut tomber sur une assertion : le panneau ouvert doit
    //  se refermer et la capture doit exister QUAND MÊME — c'est la seule pièce
    //  qui reste d'un lauf rouge. D'où le `finally` (03.09.2026).
    let panneauOuvert = false;
    try {
      await klickText(page, "Lohn");
      await o.attendre(1200);
      await klickText(page, "Stundenlöhne", { genau: true });

      // La section peut rendre après le clic (fetch async) : on attend le
      // fait, pas une durée fixe — la leçon du n°327bis (ne pas mesurer
      // depuis un DOM pas encore réel). Borne : 8 tours × 700 ms = 5,6 s,
      // très en-deçà du plafond de navigation (90 s, K-0395).
      let vu = { pret: false, titres: [] };
      for (let i = 0; i < 8 && !vu.pret; i++) {
        await o.attendre(700);
        vu = await page.evaluate(() => {
          const titres = [...document.querySelectorAll("section.sec .sec-t")]
            .map((t) => (t.innerText || "").trim()).filter(Boolean);
          return { pret: titres.some((t) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test(t)), titres };
        });
      }
      o.mesure("sections_vues", vu.titres);
      //  Un échec NOMME ce qu'il a vu : sans cela, « la section n'est pas
      //  rendue » se lit comme un défaut de l'app alors que le clic a pu
      //  simplement mener ailleurs (leçon K-1414, transposée).
      //  03.09.2026 · Q15 — un écran de TAUX absent peut être une PERMISSION.
      //  `lohnsatz.select` (migration 20260903091000) réserve les €/h nominatifs
      //  aux trois profils du Lohnbüro. Un échec qui ne nomme pas cette
      //  possibilité se relit comme un défaut de l'application.
      o.ok(vu.pret, `la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue`
        + `${vu.pret ? "" : ` — sections vues : ${vu.titres.join(" | ") || "aucune"}`
          + ` ; si le profil de la session n'a pas « lohnsatz.select » (Q15 : master · chefin · lohn),`
          + ` cet écran ne lui est pas ouvert — c'est un droit, pas un défaut`}`);
      if (!vu.pret) return;

      const etat = await page.evaluate(LESEN, MA, CODE);
      o.mesure("etat_avant_semis", etat);
      o.ok(!etat.motif, `l'écran se laisse lire (${etat.motif || "ok"})`);
      if (etat.motif) return;

      o.ok(!!etat.std, `la ligne de ${MA} existe et porte un Grundlohn (lu: ${etat.std})`);
      if (!etat.std) return;
      const grundlohn = zahl(etat.std);
      o.ok(grundlohn != null && grundlohn > 0, `le Grundlohn de ${MA} est un nombre (lu: ${etat.std})`);
      if (grundlohn == null) return;

      //  Le sol AVANT le calcul : si le semis a été altéré, tout ce qui suit
      //  mesurerait un autre écran que celui qu'on croit — et le dirait faux.
      const soll = zahl(sollGrundlohn(MA));
      o.ok(grundlohn === soll,
        `le sol du semis tient : Grundlohn de ${MA} = ${soll} €/h (lu: ${grundlohn})`);

      //  03.09.2026 — LA PRÉCONDITION SE DIT, ELLE NE SE DÉGUISE PAS EN 4
      //  ROUGEURS. Un taux EXPLICITE dans la case du code 325 (posé à la main,
      //  ou par un autre lauf) coupe l'héritage à la racine : `rateFor` rend le
      //  taux saisi, le placeholder redevient « · » et le title n'est plus que
      //  le nom de la fonction. L'ancienne sonde enchaînait alors quatre
      //  assertions fausses sans jamais nommer la cause.
      if (etat.valeur !== "") {
        o.mesure("precondition_taux_explicite", etat.valeur);
        o.ok(false, `PRÉCONDITION D'INSTRUMENT non tenue : ${MA} porte un taux EXPLICITE`
          + ` de ${etat.valeur} € pour le code ${CODE} — il n'y a plus d'héritage à mesurer.`
          + ` Vider cette case (écran Lohn › Stundenlöhne) rend la sonde jouable.`);
        return;
      }
      o.ok(true, `${MA}, code ${CODE} : aucun taux explicite saisi (héritage attendu)`);

      const dejaPose = etat.eigen !== "—";
      o.mesure("deja_pose_par_un_run_precedent", dejaPose);
      if (dejaPose) {
        // Le semis a déjà été posé par un passage antérieur (Wortlaut
        // 174+175 : il RESTE). On lit sa valeur au lieu d'en supposer une —
        // avec son SIGNE (voir zerlegungLesen).
        const z = zerlegungLesen(etat.title);
        o.ok(!!z, `le title porte la décomposition avant relecture (lu: "${etat.title}")`);
        if (z) {
          const attendu = Math.round((grundlohn + z.zusatz) * 100) / 100;
          o.ok(etat.placeholder === eurKurz(attendu),
            `héritage DÉJÀ SEMÉ = Grundlohn ${grundlohn} € ${z.zusatz < 0 ? "−" : "+"} `
            + `${Math.abs(z.zusatz)} € (lu: ${etat.placeholder}, recalculé: ${eurKurz(attendu)})`);
        }
      } else {
        o.ok(etat.eigen === "—", `code ${CODE} : zéro Mitarbeiter avec barème propre avant le semis (lu: ${etat.eigen})`);
        o.ok(etat.placeholder === eurKurz(grundlohn),
          `héritage AVANT semis = seul le Grundlohn (lu: ${etat.placeholder}, attendu: ${eurKurz(grundlohn)})`);
      }

      if (!dejaPose) {
        const ouvert = await page.evaluate(BASCULER, MA);
        panneauOuvert = ouvert;
        o.ok(ouvert, `le bouton « ± Zusätze » de ${MA} existe et se clique`);
        await o.attendre(600);

        const pose = await page.evaluate((ma, code, valeur) => {
          const secS = [...document.querySelectorAll("section.sec")]
            .find((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test(((s.querySelector(".sec-t") || {}).innerText || "")));
          if (!secS) return { ok: false, motif: "section STUNDENLÖHNE disparue entre-temps" };
          const rows = [...secS.querySelectorAll("tbody tr")];
          const i = rows.findIndex((r) => ((r.querySelector("td.b") || {}).innerText || "").startsWith(ma));
          const detailRow = i >= 0 ? rows[i + 1] : null;
          if (!detailRow || !detailRow.classList.contains("lm-det")) return { ok: false, motif: "pas de ligne de détail après la ligne du Mitarbeiter" };
          const headCodes = [...secS.querySelectorAll("thead th")].slice(4)
            .map((th) => (th.innerText || "").trim().split("\n")[0]);
          const idx = headCodes.indexOf(code);
          if (idx < 0) return { ok: false, motif: `code ${code} absent de l'en-tête — codes : ${headCodes.join(",")}` };
          //  La ligne de détail a UNE cellule de titre (colSpan=5) puis une
          //  cellule par fonction (App.jsx l.6033-6039) : d'où 1 + idx.
          const tdCell = detailRow.querySelectorAll("td")[1 + idx];
          const cell = tdCell ? tdCell.querySelector("input") : null;
          if (!cell) return { ok: false, motif: "cellule de Zusatz introuvable" };
          const setI = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setI.call(cell, String(valeur));
          cell.dispatchEvent(new Event("input", { bubbles: true }));
          cell.dispatchEvent(new Event("change", { bubbles: true }));
          cell.dispatchEvent(new Event("blur", { bubbles: true }));
          return { ok: true, valeurEcrite: cell.value };
        }, MA, CODE, ZUSATZ_PAR_DEFAUT);
        o.mesure("pose_zusatz", pose);
        o.ok(pose.ok, `le Funktionszusatz individuel (code ${CODE}, ${ZUSATZ_PAR_DEFAUT} €) s'écrit dans le champ (${pose.motif || "ok"})`);
        await o.attendre(2500);
      }

      // ---------- LA RELECTURE : calcul, provenance, compteur — vrai dans
      // les DEUX cas (semis neuf ou déjà posé) ----------
      const apres = await page.evaluate(LESEN, MA, CODE);
      o.mesure("apres", apres);
      o.ok(!apres.motif, `l'écran se relit après l'écriture (${apres.motif || "ok"})`);
      if (apres.motif) return;

      o.ok(apres.eigen !== "—", `code ${CODE} : au moins un Mitarbeiter avec barème propre (lu: ${apres.eigen})`);
      o.ok(!!apres.badge && /^±\d+$/.test(apres.badge), `${MA} porte un badge « ±N » sur sa ligne (lu: ${apres.badge})`);
      o.ok(apres.valeur === "", `${MA}, code ${CODE} : toujours AUCUN taux explicite (le Zusatz seul ne fixe pas la fonction)`);

      const z = zerlegungLesen(apres.title);
      o.ok(!!z, `LA PROVENANCE VISIBLE : le title porte la décomposition « x € ± y € = z €/h » (lu: "${apres.title}")`);
      if (!z) return;

      //  Le calcul se vérifie EN NOMBRES (au centime près), pas en chaînes :
      //  l'écriture allemande est ensuite vérifiée à part, contre le miroir
      //  d'`eurKurz`. Un jour où l'app changerait de format, le rapport dira
      //  « le format a bougé », pas « le calcul est faux ».
      const attendu = Math.round((grundlohn + z.zusatz) * 100) / 100;
      const lu = zahl(apres.placeholder);
      o.ok(lu != null && Math.abs(lu - attendu) < 0.005,
        `LE CALCUL : ${grundlohn} € ${z.zusatz < 0 ? "−" : "+"} ${Math.abs(z.zusatz)} € = ${attendu} €/h,`
        + ` lu dans le placeholder (${apres.placeholder})`);
      o.ok(apres.placeholder === eurKurz(attendu),
        `L'ÉCRITURE : le placeholder suit eurKurz (attendu « ${eurKurz(attendu)} », lu « ${apres.placeholder} »)`);
      o.ok(z.grundlohn === grundlohn && Math.abs(z.total - attendu) < 0.005,
        `LA DÉCOMPOSITION DIT LA MÊME CHOSE QUE LA LIGNE : ${z.grundlohn} € et ${z.total} €/h`
        + ` contre ${grundlohn} € et ${attendu} €/h`);
    } finally {
      //  Le sol se rend : le panneau « ± Zusätze » ouvert par la sonde laisse
      //  une `tr.lm-det` de plus dans le tableau, que la sonde suivante de la
      //  volée compterait comme une ligne de Mitarbeiter. On le referme même
      //  quand une assertion a coupé le chemin (03.09.2026).
      if (panneauOuvert) {
        try {
          await page.evaluate(BASCULER, MA);
          await o.attendre(300);
        } catch (e) {
          //  Jamais avalé : si le sol n'a pas pu être rendu, le rapport le
          //  porte — c'est la sonde suivante qui en paierait le prix.
          o.mesure("panneau_non_referme", String(e).slice(0, 160));
        }
      }
      try {
        await page.screenshot({ path: "v10-r01-test43-grundlohn-heritage.jpeg", type: "jpeg", quality: 70 });
      } catch (e) {
        o.mesure("capture_impossible", String(e).slice(0, 160));
      }
    }
  },
};
