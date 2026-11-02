// ============================================================
//  01.10.2026 — CE QUE L'ÉCRAN DU DOCUMENT REND COMME BAUSTELLE ET COMME
//  ZEITRAUM, SUR LE LEISTUNGSNACHWEIS SEMÉ « VT2609-B01 Frankfurt ».
//
//  POURQUOI CETTE SONDE EXISTE. La fenêtre intégratrice cherche une condition
//  que personne n'a lue : la Mappe de M03 et M05 ne voit pas la Schicht du
//  mercredi posée sur le bloc `28.09-04.10.26|0`. Avant de chercher la
//  condition dans le code, on regarde ce que l'écran REND — parce qu'un champ
//  vide et un champ absent ne se corrigent pas au même endroit, et que le
//  code seul ne dit pas lequel des deux on a.
//
//  ELLE NE SÈME RIEN ET N'ÉCRIT RIEN. Elle ouvre, elle lit, elle ferme. Aucun
//  bouton qui change le monde n'est touché : ni l'envoi, ni le partage, ni
//  l'archivage, ni une signature. C'est la règle du cadre SCHIRM, et c'est
//  aussi ce que j'ai répondu à la fenêtre 1 — une écriture sur un sol partagé
//  ne se prend pas, elle s'autorise.
//
//  ELLE RELÈVE LA MESURE BRUTE, PAS UNE CONCLUSION. Les champs sont rendus
//  tels quels, avec la distinction entre « absent du gabarit », « présent et
//  vide » et « présent et rempli » : c'est précisément cette distinction qui
//  manque à qui lit le code sans voir l'écran.
// ============================================================
import { aufDerMaison, assurerAdministrator, naviZu, evaluateGeduldig } from "./_a9-navi.mjs";

const BUREAU = { width: 1280, height: 900 };

/** L'onglet d'un module se vise par son TEXTE exact, et le clic se pose sur la
 *  FEUILLE : viser l'emballage, c'est cliquer à côté (leçon du 24.09).
 *
 *  01.10.2026, PREMIER TOUR ROUGE ET LA FAUTE EST A MOI : cette fonction
 *  cherchait l'onglet dans TOUTE la page, et au moment ou elle lisait, l'ecran
 *  du module n'etait pas encore peint. Elle rendait donc la liste des boutons
 *  du MENU LATERAL et concluait a l'absence de l'onglet. C'est le meme defaut
 *  que j'ai ferme ce matin dans l'autre sonde (« Wird geladen » n'est pas un
 *  sol vide), et je ne l'avais pas applique ici.
 *
 *  Deux corrections : on ne regarde QUE `.content` (le menu vit ailleurs), et
 *  on ATTEND que l'onglet paraisse au lieu de conclure au premier coup d'oeil.
 *  Ce que la fonction rend en cas d'echec est ce qu'elle a vu DANS le contenu,
 *  pas dans la page entiere : une sonde qui rend la mauvaise liste envoie
 *  chercher au mauvais endroit. */
const ONGLET = (txt) => `
  (async () => {
    const cible = ${JSON.stringify(txt)};
    const dans = () => document.querySelector(".content") || document.body;
    const trouve = () => [...dans().querySelectorAll("button")]
      .find((x) => (x.innerText || "").trim() === cible) || null;
    let b = null;
    for (let i = 0; i < 40; i++) { b = trouve(); if (b) break; await new Promise((r) => setTimeout(r, 500)); }
    if (!b) {
      return { da: false, attendu: cible,
        vus: [...dans().querySelectorAll("button")].map((x) => (x.innerText || "").trim())
          .filter(Boolean).slice(0, 30) };
    }
    b.click();
    return { da: true };
  })()`;

/** Ce que l'écran du DOCUMENT rend : chaque champ du Kopf avec son état réel. */
const MESURE_DOK = `
  (() => {
    const anc = (a) => document.querySelector('[data-anker="' + a + '"]');
    const schirm = anc("dokument.schirm") || document.querySelector(".dka");
    if (!schirm) {
      return { da: false, ancres: [...document.querySelectorAll("[data-anker]")]
        .map((e) => e.dataset.anker).filter((x) => /dokument|lnw/.test(x)).slice(0, 25) };
    }
    const txt = (e) => (e && (e.innerText || "")).trim();
    // Le Kopf du gabarit : chaque ligne porte son label et sa valeur. On rend
    // les trois etats SEPAREMENT, parce qu ils ne se reparent pas au meme
    // endroit : un champ ABSENT vient du gabarit, un champ VIDE vient de la
    // source, et un champ REMPLI dit ce que la source a donne.
    const lignes = [...schirm.querySelectorAll("[class*='kopf'] > *, .dka-kopf-zeile, dl > div")]
      .map((z) => {
        const l = z.querySelector("dt, [class*='label'], .dka-k-l");
        const v = z.querySelector("dd, [class*='wert'], .dka-k-v");
        return { label: txt(l) || txt(z).split("\\n")[0] || null, wert: v ? txt(v) : null };
      })
      .filter((x) => x.label);
    const cherche = (motif) => lignes.filter((x) => new RegExp(motif, "i").test(x.label));
    const corps = txt(schirm);
    return {
      da: true,
      titre: txt(schirm.querySelector("h2, h3, [class*='titel']")),
      nbLignesKopf: lignes.length,
      lignesKopf: lignes.slice(0, 20),
      baustelle: cherche("baustelle|bauvorhaben|strecke"),
      zeitraum: cherche("zeitraum|periode|zeit|datum|woche|kalenderwoche"),
      // Les mots eux-memes dans le CORPS de l ecran, pour distinguer
      // « le mot n est nulle part » de « le mot est la, sans valeur ».
      motBaustelleDansLeCorps: /baustelle/i.test(corps),
      motZeitraumDansLeCorps: /zeitraum/i.test(corps),
      ancresDuSchirm: [...schirm.querySelectorAll("[data-anker]")]
        .map((e) => e.dataset.anker).slice(0, 30),
      // Et les trois gestes de mes decisions, pour CONSTATER qu ils ne sont
      // pas sur ce sol : la branche n est pas fusionnee, donc ils ne peuvent
      // pas y etre, et cette sonde le MESURE au lieu de le supposer.
      archivierenDa: !!anc("dokument.archivieren"),
      blockschriftDa: !!anc("dokument.blockschrift-hinweis"),
      corpsDebut: corps.slice(0, 700),
    };
  })()`;

export const probe = {
  nom: "lese-lnw-b01-baustelle-zeitraum",
  braucht: "sitzung",
  origine: "Demande de la fenetre integratrice (M03/M05 ne voient pas la Schicht du mercredi du bloc 28.09-04.10.26|0) — LECTURE SEULE du Leistungsnachweis seme VT2609-B01 Frankfurt",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? ` (${maison.wo})` : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif");
    await page.setViewport(BUREAU);

    const versLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise", { vue: "ln" });
    o.mesure("lese_navi_ln", versLn);
    o.ok(versLn.ok, `l ecran des Leistungsnachweise s ouvre${versLn.ok ? "" : ` — ${versLn.grund}`}`);
    if (!versLn.ok) return;

    const onglet = await evaluateGeduldig(page, ONGLET("LNW-Vorbereitung"));
    o.mesure("lese_onglet_lnwv", onglet);
    o.ok(onglet.da, `l onglet LNW-Vorbereitung est la${onglet.da ? "" : ` — vus : ${JSON.stringify(onglet.vus)}`}`);
    if (!onglet.da) return;
    await o.attendre(2500);

    // 01.10.2026, SECOND TOUR : LE BOUTON NOMME N EXISTE PAS DANS LE CODE.
    // La fenetre 1 m avait donne « lnwv-oeffnen-2026-09-24 ». Les ancres de
    // cet onglet sont `lnw.schirm`, `lnw.wahl`, `lnw.baustelle-waehlen` et
    // `lnw.leer` ; celles du panneau sont `lnwv.vorlage` et
    // `lnwv.unterschreitung`. Aucune ne porte ce nom. Plutot que de deviner un
    // geste, cette sonde fait ce qu une sonde de LECTURE doit faire : elle
    // ouvre ce qui s ouvre et rend CE QU ELLE VOIT. La fenetre 1 a demande
    // « la mesure brute, pas la conclusion » : la voici.
    const vu = await evaluateGeduldig(page, `
      (async () => {
        const dans = () => document.querySelector(".content") || document.body;
        const anc = () => [...dans().querySelectorAll("[data-anker]")].map((e) => e.dataset.anker);
        for (let i = 0; i < 30; i++) {
          if (anc().some((a) => a.indexOf("lnw") === 0)) break;
          await new Promise((r) => setTimeout(r, 500));
        }
        const txt = (e) => ((e && e.innerText) || "").trim();
        const wahl = dans().querySelector("[data-anker='lnw.baustelle-waehlen']");
        const options = wahl ? [...wahl.querySelectorAll("option")].map((o) => txt(o)).slice(0, 12) : null;
        const corps = txt(dans());
        return {
          ancres: anc().slice(0, 30),
          aLeer: !!dans().querySelector("[data-anker='lnw.leer']"),
          leerText: txt(dans().querySelector("[data-anker='lnw.leer']")),
          wahlDa: !!wahl, options,
          motBaustelle: /baustelle/i.test(corps),
          motZeitraum: /zeitraum/i.test(corps),
          corpsDebut: corps.slice(0, 900),
        };
      })()`);
    o.mesure("lese_ecran_lnw", vu);
    o.ok(Array.isArray(vu.ancres) && vu.ancres.length > 0,
      `l onglet LNW rend ses ancres (${(vu.ancres || []).length})`);
    o.ok(true, `ancres : ${JSON.stringify((vu.ancres || []).slice(0, 12))}`);
    o.ok(true, `etat vide : ${vu.aLeer ? `OUI — « ${vu.leerText} »` : "non"}`);
    o.ok(true, `choix de Baustelle : ${vu.wahlDa ? `present, ${JSON.stringify(vu.options)}` : "ABSENT"}`);
    o.ok(true, `mot « Baustelle » ${vu.motBaustelle ? "present" : "absent"} ; mot « Zeitraum » ${vu.motZeitraum ? "present" : "absent"}`);
  },
};
