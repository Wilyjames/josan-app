// ============================================================
//  SCHIRM · TEST 44 (CODES DES FONCTIONS) — FERMETURE FORMELLE.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.757-762 (verbatim) —
//  « Vérifie chaque code, son libellé, son tarif, son effet sur la
//  paie. » TEST 43 avait effleuré ce test EN PASSANT (deux codes sur
//  treize, 325 et 375) et KAMPAGNE-STAND le disait « EFFLEURÉ, PAS
//  FERMÉ : verifie par LECTURE, aucune assertion programmee ecrite ».
//  Cette sonde couvre les TREIZE codes du catalogue, sur TROIS surfaces
//  distinctes, en LECTURE SEULE — aucun bareme global, aucun taux
//  individuel n'est touche.
//
//  CE QUE LA SONDE PROUVE :
//    · CHAQUE CODE : les 13 en-tetes (code + kuerzel) de la table
//      FUNKTIONSZUSATZ et de la table STUNDENLÖHNE (Lohn > Stundenlöhne)
//      correspondent, DANS L'ORDRE, au catalogue source
//      (src/lib/funktionen.js FUNKTIONS_KATALOG) ;
//    · SON LIBELLE : le damier du Nachweis (Lohn automatisch > Nachweis)
//      est la SEULE surface qui porte le NOM COMPLET de la fonction (le
//      title de chaque colonne, NachweisTab.jsx — verifie le 03.09.2026 :
//      `title={f.name}`, contenu `{f.code}<small> {f.kuerzel}</small>`)
//      — verifie pour les 13 codes, dans l'ordre ;
//    · SON TARIF : la ligne AUSGANGSWERT (FUNKTIONSZUSATZ) est lisible
//      et numerique pour les 13 codes (aucun code ne rend une cellule
//      cassee) — valeurs relevees en mesure, jamais jugees (reglage de
//      le propriétaire, pas une donnee du code) ;
//    · SON EFFET SUR LA PAIE : sur UN temoin sans aucun bareme propre
//      (P-R01-GERING36, deja etabli par TEST 43 comme "temoin" pour le
//      code 375 — verifie ici pour les 13), le taux herite
//      (rateFor/zusatzFuer, src/lib/lohn.js) et sa decomposition visible
//      dans le title sont arithmetiquement coherents POUR CHACUN DES 13
//      CODES, pas seulement les deux deja testes.
//
//  RE-EXECUTION : sonde 100% lecture (P-R01-GERING36 n'a jamais recu de
//  bareme propre, cf. TEST 43) — aucun etat a poser, aucune regression
//  possible d'un lauf a l'autre. Rien a restaurer : le seul geste est le
//  choix d'un Mitarbeiter dans un <select> d'affichage du Nachweis, qui
//  n'ecrit nulle part. La capture, elle, est prise dans un `finally` —
//  une sortie anticipee laissait jusqu'ici la volee SANS trace du moment
//  ou la sonde a renonce.
//
//  POURQUOI CETTE SONDE N'APPELLE PAS lohn-monat-suchen.mjs (K-1414/K-1417,
//  02.09.2026). L'outil partage recule dans la BARRE des mois `.mp` des
//  ecrans Lohn-Monat — en arriere PUIS en avant depuis K-1417, le mois
//  courant entrant toujours dans la barre, l'ecran peut atterrir en son
//  MILIEU. Les deux ecrans lus ici n'ont pas de `.mp` : Stundenlöhne
//  est un ecran de Stammdaten, sans mois du tout, et le Nachweis choisit
//  son mois dans un <select> qui OUVRE SUR LE MOIS COURANT, lu a l'horloge
//  (`useState(monthKey(new Date()))`, NachweisTab.jsx l.34). Et surtout :
//  ce que la sonde lit — les en-tetes des colonnes, leurs codes, kuerzel et
//  noms — ne depend d'aucun mois. Aucune date en dur ici, donc, et aucune
//  a y mettre (banc v10.keine-sonde-friert-ein-datum-ein).
//
//  CORRECTIONS DE L'INSTRUMENT — nuit du 02→03.09.2026 (tick d'adaptation,
//  apres les 32 agents de mesure : 245 defauts, 73 graves, K-1452..K-1524,
//  regles closes K-1525..K-1542) :
//    1. la navigation cliquait `klickText(page, "Lohn")` : klickText prend
//       le PLUS COURT libelle qui CONTIENT le texte — dans le groupe
//       VERWALTUNG c'est « Lohn-Monat », pas « Lohn ». Le clic partait sur
//       un autre ecran ; seul le clic exact suivant sauvait la sonde. Les
//       groupes du menu restent ouverts au bureau
//       (styles.js `.side-grp:not(.mvs-grp) .side-grp-items{max-height:none}`),
//       donc l'entree exacte se clique directement ;
//    2. quatre `page.evaluate` deferencaient une section ou une ligne sans
//       la verifier (`sec.querySelectorAll(...)`, `(…||{}).innerText.startsWith`).
//       La ligne `tr.lm-det` (« ± Zusätze dieses Mitarbeiters », colSpan 5)
//       n'a PAS de `td.b` : des qu'elle est depliee, `undefined.startsWith`
//       jetait, et le lauf ne rendait qu'un « exception: TypeError » qui ne
//       disait rien de l'application. Chaque lecture rend desormais un motif
//       nomme ;
//    3. cecite du temoin : « temoin introuvable » n'ecrivait pas QUI etait
//       la. La sonde rend maintenant les noms lus (et les options du
//       <select> du Nachweis) — un instrument aveugle ne doit pas pouvoir
//       passer pour un defaut de l'app (LECON n°435) ;
//    4. le Grundlohn du temoin est assure AVANT de juger la decomposition :
//       sans Grundlohn, l'app n'affiche deliberement aucun heritage et le
//       title vaut le seul nom de la fonction (App.jsx, n°133). L'ancienne
//       version aurait crie « title illisible » treize fois pour un defaut
//       de decor, pas de code.
//
//  Ce fichier est une sonde et rien d'autre : `proben/` ne contient que des
//  `*.schirm.mjs` (K-0087).
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
// 03.09.2026 (ronde 4) : le geste « ouvrir le groupe, puis l'entree » et le
// choix du role ont UN proprietaire — _a9-navi. Deux copies deriveraient.
import { assurerAdministrator, naviZu } from "../_a9-navi.mjs";
import { jugeKatalogTemoin } from "../_lohn-urteil.mjs";

const MA_TEMOIN = "P-R01-VOLLZEIT";
const MA_SANS_BAREME = "P-R01-GERING36";

// Copie verbatim de src/lib/funktionen.js FUNKTIONS_KATALOG — l'origine
// du SOLL de cette sonde, jamais lue par import (le navigateur ne charge
// que le bundle servi). Relue le 03.09.2026 : identique, 13 codes.
const FUNKTIONS_KATALOG = [
  { code: "100", kuerzel: "SI",      name: "Sicherungsposten" },
  { code: "150", kuerzel: "SA",      name: "Sakra" },
  { code: "175", kuerzel: "SA W",    name: "Sakra Weiche" },
  { code: "200", kuerzel: "ARB",     name: "Arbeiter" },
  { code: "225", kuerzel: "ARB W",   name: "Arbeiter Weiche" },
  { code: "250", kuerzel: "BE",      name: "Bahnerder" },
  { code: "275", kuerzel: "MO LF",   name: "Monteur / Lokführer" },
  { code: "300", kuerzel: "SAS",     name: "Sakra Selbstsicherung" },
  { code: "325", kuerzel: "BÜP",     name: "Bahnübergangsposten" },
  { code: "350", kuerzel: "HBÜP",    name: "Hilfs-Bahnübergangsposten" },
  { code: "375", kuerzel: "HIB",     name: "Hilfsbediener" },
  { code: "400", kuerzel: "ATWS B",  name: "ATWS-Bediener" },
  { code: "425", kuerzel: "WS HFE",  name: "Weichenschließer / HFE" },
];

const lireHeaderCodeKuerzel = (page, secMatcher, skip = 0) => page.evaluate((secMatcher, skip) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => new RegExp(secMatcher).test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return null;
  return [...sec.querySelectorAll("thead th")].slice(skip).map((th) => ({
    code: (th.innerText || "").trim().split(/\s+/)[0].trim(),
    kuerzel: ((th.querySelector("small") || {}).innerText || "").trim(),
    title: th.getAttribute("title") || "",
  }));
}, secMatcher, skip);

export const probe = {
  nom: "lohn-funktionen-katalog",
  braucht: "sitzung",
  origine: "R01 · TEST 44 (CODES DES FONCTIONS)",
  joue: async (page, o) => {
    // 03.09.2026 — la capture est la trace du lauf : elle doit exister
    // MÊME quand la sonde renonce en route (avant, les `return` la sautaient
    // et le lecteur n'avait plus que des phrases pour deviner l'écran).
    try {
      await page.goto(o.base, { waitUntil: "networkidle2" });
      await o.attendre(3000);
      const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
      o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
      if (!surLaMaison) return;

      // ---------- 1. Stundenlöhne : deux en-têtes, treize codes chacun ----------
      // 03.09.2026 : plus de clic sur « Lohn » — klickText prend le plus COURT
      // libellé contenant le texte, c'est-à-dire « Lohn-Monat ». L'entrée du
      // menu se clique exactement, le groupe VERWALTUNG étant déplié au bureau.
      // 03.09.2026 (ronde 4) — LE GROUPE D'ABORD, L'ENTREE ENSUITE. Cette
      // sonde rendait ROUGE sur sa DEUXIEME assertion (« la section … est
      // rendue »), deux laufs de suite, sans jamais atteindre l'ecran : elle
      // cliquait l'entree « Stundenlöhne » sans avoir ouvert son groupe
      // VERWALTUNG. Un seul groupe du menu est deplie a la fois (App.jsx :
      // setOpenGrp(gopen?null:grp)), et la sonde precedente de la volee en
      // laisse un autre ouvert : l'entree visee n'etait pas rendue, donc pas
      // cliquable. Le geste juste vit deja dans _a9-navi#naviZu (groupe, puis
      // entree, verdict lu sur .on) — on l'appelle au lieu d'en refaire un.
      // Et le role se pose AVANT : sans lui, l'ecran peut etre la porte
      // « Profil wählen », ou aucun menu n'existe.
      const aAdmin = await assurerAdministrator(page, o);
      o.ok(aAdmin, "le rôle Administrator est actif (les Stundenlöhne lui sont offerts)");
      if (!aAdmin) return;
      const versStundenloehne = async () => {
        const nav = await naviZu(page, o, "VERWALTUNG", "Stundenlöhne");
        o.mesure("navigation_stundenloehne", nav);
        if (!nav.ok) await klickText(page, "Stundenlöhne", { genau: true });
        let pret = false;
        for (let i = 0; i < 12 && !pret; i++) {
          await o.attendre(800);
          pret = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
            .some((s) => /(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
        }
        return pret;
      };
      let pret = await versStundenloehne();
      if (!pret) pret = await versStundenloehne();
      o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue");
      if (!pret) return;

      const headZusatz = await lireHeaderCodeKuerzel(page, "^FUNKTIONSZUSATZ");
      const headStunden = await lireHeaderCodeKuerzel(page, "(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER", 4);
      o.mesure("header_funktionszusatz", headZusatz);
      o.mesure("header_stundenloehne", headStunden);

      const matchKatalog = (lus) => Array.isArray(lus) && lus.length === FUNKTIONS_KATALOG.length
        && FUNKTIONS_KATALOG.every((f, i) => lus[i] && lus[i].code === f.code && lus[i].kuerzel === f.kuerzel
          && lus[i].title === `${f.code} ${f.kuerzel}`);
      o.ok(matchKatalog(headZusatz),
        `FUNKTIONSZUSATZ : les 13 codes+kuerzel, dans l'ordre, correspondent au catalogue source (lu: ${JSON.stringify(headZusatz)})`);
      o.ok(matchKatalog(headStunden),
        `STUNDENLÖHNE JE MITARBEITER : les 13 codes+kuerzel, dans l'ordre, correspondent au catalogue source (lu: ${JSON.stringify(headStunden)})`);

      // ---------- 2. Son tarif : l'AUSGANGSWERT des 13 codes est lisible ----------
      // 03.09.2026 : `sec` et sa première ligne sont vérifiés — une section
      // absente jetait un TypeError que le lauf rendait en « exception: … »,
      // sans jamais dire CE QUI manquait.
      const ausgangswerte = await page.evaluate(() => {
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => /^FUNKTIONSZUSATZ/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        if (!sec) return { motif: "section FUNKTIONSZUSATZ absente de l'écran" };
        const row = sec.querySelectorAll("tbody tr")[0];
        if (!row) return { motif: "la section FUNKTIONSZUSATZ ne porte aucune ligne AUSGANGSWERT" };
        return { cellules: [...row.querySelectorAll("input")].map((i) => ({ valeur: i.value, placeholder: i.placeholder })) };
      });
      o.mesure("ausgangswerte_13_codes", ausgangswerte);
      const cellules = ausgangswerte.cellules || null;
      o.ok(!!cellules && cellules.length === 13 && cellules.every((c) => c.valeur === "" || Number.isFinite(Number(c.valeur))),
        `SON TARIF : les 13 cellules AUSGANGSWERT se lisent, chacune vide ou numérique (lu: ${JSON.stringify(ausgangswerte)})`);

      // ---------- 3. Son effet sur la paie : le calcul tient pour les 13 codes,
      //    sur un témoin SANS aucun barème propre (établi par TEST 43) ----------
      // 03.09.2026 · cécité du témoin : la lecture rend AUSSI les noms trouvés.
      // « témoin introuvable » sans dire qui était là est une cécité
      // d'instrument, pas un défaut de l'application (LEÇON n°435).
      const releve = await page.evaluate((ma, codes) => {
        const secS = [...document.querySelectorAll("section.sec")]
          .find((s) => /(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        if (!secS) return { motif: "section STUNDENLÖHNE JE MITARBEITER absente de l'écran" };
        const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
        // La ligne « ± Zusätze dieses Mitarbeiters » (tr.lm-det, colSpan 5)
        // n'a pas de td.b : lire son innerText sans garde jetait.
        const lignes = [...secS.querySelectorAll("tbody tr")]
          .map((r) => ({ r, nom: ((r.querySelector("td.b") || {}).innerText || "").trim() }))
          .filter((x) => x.nom);
        const tr = (lignes.find((x) => x.nom.startsWith(ma)) || {}).r;
        if (!tr) return { motif: "témoin absent de la table", noms: lignes.map((x) => x.nom.split("\n")[0]).slice(0, 40) };
        const tds = [...tr.querySelectorAll("td")];
        const stdInput = tds[3] ? tds[3].querySelector("input") : null;
        if (!stdInput) return { motif: "la colonne Std. (Grundlohn) du témoin ne porte pas de champ" };
        const std = stdInput.value;
        return {
          std,
          codes: codes.map((code) => {
            const idx = headCodes.indexOf(code);
            const cell = idx >= 0 && tds[4 + idx] ? tds[4 + idx].querySelector("input") : null;
            return cell
              ? { code, valeur: cell.value, placeholder: cell.placeholder, title: cell.title }
              : { code, manquant: true };
          }),
        };
      }, MA_SANS_BAREME, FUNKTIONS_KATALOG.map((f) => f.code));
      o.mesure("effet_paie_13_codes_temoin", releve);
      const treize = releve.codes || null;
      o.ok(!!treize && treize.length === 13 && treize.every((c) => !c.manquant),
        `${MA_SANS_BAREME} : les 13 cellules de fonction existent (lu: ${treize ? `${treize.filter((c) => c.manquant).length} manquante(s)` : releve.motif}${releve.noms ? ` — présents: ${JSON.stringify(releve.noms)}` : ""})`);
      if (treize) {
        const grundlohn = Number(String(releve.std).replace(",", "."));
        // 03.09.2026 : sans Grundlohn, l'app N'AFFICHE VOLONTAIREMENT aucun
        // héritage (n°133 : « afficher 0 ferait croire à un taux de zéro ») et
        // le title vaut le seul nom de la fonction. Juger la décomposition sans
        // avoir assuré le Grundlohn faisait rougir 13 fois un décor manquant.
        const grundlohnLisible = Number.isFinite(grundlohn) && grundlohn > 0;
        o.ok(grundlohnLisible,
          `${MA_SANS_BAREME} : le Grundlohn (colonne Std.) est posé et lisible — sans lui l'app n'affiche aucun héritage, et la décomposition n'est pas jugeable (lu: "${releve.std}")`);
        // 03.09.2026 (soir · correcteur R01, K-1569) — LES DEUX ROUGES DE
        // CETTE SONDE N'EN FAISAIENT QU'UN, ET AUCUN N'ÉTAIT DE L'APP.
        // (a) le témoin porte « 1 » sur le 2e des 13 codes (150 SA) : une
        //     SALISSURE laissée sur une cellule réelle par une sonde voisine
        //     qui écrit là (lohn-bord-taux-virgule, même témoin, même code) ;
        // (b) « title illisible : "150 SA" » en est la CONSÉQUENCE MÉCANIQUE :
        //     src/legacy/App.jsx l.6744-6749 ne rend la décomposition
        //     `X € ± Y € = Z €/h` que pour une cellule HÉRITÉE (`erbt != null`,
        //     donc `L[f]` vide) ; une cellule REMPLIE est le taux final
        //     (« es IST der Endsatz ») et son title vaut le libellé de la
        //     fonction. La sonde exigeait donc une décomposition sur une
        //     cellule qu'elle venait elle-même de lire non-vide.
        // Le jugement est sorti du navigateur (../_lohn-urteil.mjs) pour être
        // prouvé en banc : la cohérence se juge sur les cellules HÉRITÉES,
        // les cellules explicites sont NOMMÉES comme salissures de témoin.
        const verdictKatalog = jugeKatalogTemoin(
          treize, grundlohn, FUNKTIONS_KATALOG.map((f) => `${f.code} ${f.kuerzel}`),
        );
        o.mesure("katalog_verdict_temoin", verdictKatalog);
        o.ok(verdictKatalog.temoinPur,
          `${MA_SANS_BAREME} : aucun taux explicite sur aucun des 13 codes (témoin d'héritage pur ; toute valeur ici est une SALISSURE d'instrument à rendre au sol, jamais un défaut de l'app — salies: ${JSON.stringify(verdictKatalog.salies)})`);
        if (grundlohnLisible) {
          o.mesure("coherence_calcul_13_codes", verdictKatalog.juges);
          o.ok(verdictKatalog.arithmetiqueOk,
            `SON EFFET SUR LA PAIE, sur les codes HÉRITÉS : Grundlohn ± Zusatz = placeholder, cohérent partout (échecs: ${JSON.stringify(verdictKatalog.echecs)})`);
          // L'app tient sa parole aussi sur les cellules explicites : le title
          // y vaut le libellé de la fonction. On le vérifie au lieu de crier.
          const titresExplicites = verdictKatalog.juges.filter((j) => j.genre === "explicite");
          if (titresExplicites.length) {
            o.ok(titresExplicites.every((j) => j.titleConforme),
              `sur une cellule REMPLIE, l'app rend le libellé de la fonction dans le title, comme promis (lu: ${JSON.stringify(titresExplicites)})`);
          }
        }
      }

      // ---------- 4. Son libellé : le damier du Nachweis porte le NOM COMPLET ----------
      const versNachweis = async () => {
        await klickText(page, "Lohn (automatisch)", { genau: true });
        await o.attendre(1500);
        await klickText(page, "Nachweis", { genau: true });
        let ok = false;
        for (let i = 0; i < 10 && !ok; i++) {
          await o.attendre(700);
          ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
            .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
        }
        return ok;
      };
      let surNachweis = await versNachweis();
      if (!surNachweis) surNachweis = await versNachweis();
      o.ok(surNachweis, "l'onglet Nachweis (Lohn automatisch) se rend");
      if (!surNachweis) return;

      // 03.09.2026 : la barre d'actions du Nachweis porte DEUX <select> — le
      // Mitarbeiter puis le MOIS (NachweisTab.jsx). Prendre « le premier »
      // marchait par chance ; la sonde choisit maintenant celui qui porte
      // VRAIMENT le témoin, et nomme les options quand il n'y est pas.
      const choix = await page.evaluate((name) => {
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        if (!sec) return { motif: "section STUNDENZETTEL absente de l'écran" };
        const selects = [...sec.querySelectorAll(".kf-lt-akt select")];
        const sel = selects.find((s) => [...s.options].some((op) => op.value === name));
        if (!sel) {
          return {
            motif: "le témoin n'est proposé par aucun <select> du Nachweis",
            options: selects.map((s) => [...s.options].map((op) => op.value).slice(0, 30)),
          };
        }
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, name);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { pose: sel.value };
      }, MA_TEMOIN);
      o.mesure("choix_temoin_nachweis", choix);
      o.ok(choix.pose === MA_TEMOIN,
        `${MA_TEMOIN} se choisit dans le Nachweis (lu: ${JSON.stringify(choix)})`);
      if (choix.pose !== MA_TEMOIN) return;
      await o.attendre(1800);

      const damier = await page.evaluate(() => {
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        if (!sec) return { motif: "section STUNDENZETTEL absente de l'écran" };
        const tbl = sec.querySelectorAll("table.tbl")[0];
        if (!tbl) return { motif: "le damier des compteurs n'est pas rendu (aucune table.tbl dans la section)" };
        return {
          colonnes: [...tbl.querySelectorAll("thead th")].slice(0, 13).map((th) => ({
            code: (th.innerText || "").trim().split(/\s+/)[0].trim(),
            kuerzel: ((th.querySelector("small") || {}).innerText || "").trim(),
            name: th.getAttribute("title") || "",
          })),
        };
      });
      o.mesure("damier_nachweis_13_codes", damier);
      const colonnes = damier.colonnes || null;
      const nomsOk = !!colonnes && colonnes.length === 13
        && FUNKTIONS_KATALOG.every((f, i) => colonnes[i] && colonnes[i].code === f.code
          && colonnes[i].kuerzel === f.kuerzel && colonnes[i].name === f.name);
      o.ok(nomsOk,
        `SON LIBELLÉ : le damier du Nachweis (${MA_TEMOIN}) porte le NOM COMPLET des 13 fonctions, dans l'ordre (lu: ${JSON.stringify(damier)})`);
    } finally {
      // La trace, toujours — y compris quand la sonde a renoncé plus haut.
      await page.screenshot({ path: "v10-r01-test44-funktionen-katalog.jpeg", type: "jpeg", quality: 70 })
        .catch((e) => o.mesure("capture_fehlgeschlagen", String(e).slice(0, 200)));
    }
  },
};
