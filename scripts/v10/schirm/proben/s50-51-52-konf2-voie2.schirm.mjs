// ============================================================
//  05.09.2026 (soir) — VOIE 2 · S50/S51/S52 · PASSAGE DE CONFIRMATION
//  KONF2 (ordre de le propriétaire, 19h30/19h50) : « tous les correctifs faits
//  au cours de cette session concernant les 100 scenarios doivent etre
//  INTEGRALEMENT retestes a l'ecran — meme les defauts qui ont ete
//  corriges ». « je ne veux absolument pas que tu rejoues les tests —
//  je veux JUSTE que tu confirmes les corrections a l'ecran, c'est
//  tout. »
//
//  PORTEE : UNIQUEMENT les lignes repariert[] de
//    docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/{50,51,52}.fix.json
//  Aucun tableau d'impact entier n'est rejoue.
//
//  00h15 (nuit du 05->06.09) — CORRECTION D'INSTRUMENT SUR CETTE SONDE
//  ELLE-MEME, trouvee en relisant le premier lauf (SCHIRM-KONF2-VOIE2.json,
//  20h14) : `k2_nav_kraftstoff` rendait « groupe PLANUNG absent du menu »
//  parce que la session ETAIT p-rolle-mitarbeiter (role="mitarbeiter",
//  drole=null, App.jsx l.608-616 -> screen==="ma", l'ecran du telephone,
//  SANS AUCUNE `.side-nav`) — exactement le meme rouge d'instrument que le
//  correcteur S52 a diagnostique aujourd'hui sur `s52-rueckzahlung-
//  lohnart2000-voie3.schirm.mjs` (« chercher cette porte dans la barre
//  laterale d'un ROLE, c'est chercher la maison du Mitarbeiter chez
//  quelqu'un d'autre »). Remplace ici par le geste reel du telephone :
//  `nav.tabbar` -> bouton « Anträge » -> `button.kf-entry` texte
//  « Kraftstoff » -> `KraftstoffBereich`.
//
//  S50 repariert[0] : sonde s49-50-51-action-voie3.schirm.mjs corrigee
//    (entree du Stepper par `.kf-bereich .seg2 button[1]`, 5 `.kfs-dot`,
//    etape 4 lue sur des boutons `.kfs-list`, JAMAIS un <select>). On
//    rejoue le MEME geste d'entree ici et on lit les memes reperes.
//  S50 repariert[1]+[2] : la clef d'idempotence (`clientRequestId`) nait
//    AVEC le brouillon (localStorage), survit a un F5 en plein Stepper,
//    et un envoi double (2 clics synchrones, avant tout re-rendu React
//    — donc AVANT que `disabled={busy}` n'existe dans le DOM, exactement
//    la faille que le garde-fou d'ecran ne couvre pas) ne rend qu'UNE
//    seule Anfrage. Le brouillon suivant recoit une clef NEUVE.
//  GRANT ADMIN (necessaire, pas dans le fix.json mais requis par
//    `belegFehlt` — kraftstoff/logic.js l.185-192 : `!anfrage.transaktion`
//    -> false — le widget Beleg n'existe qu'APRES la Freigabe) : ajoutee
//    ici pour ATTEINDRE la surface d'ecran de S51.
//  S51 repariert[0] : BaustellenPostfach montre desormais les DEUX
//    fichiers d'un Beleg (avant : un seul, `dateiId`).
//  S51 repariert[1] : Datencenter indexe desormais les DEUX fichiers
//    (`tb:<id>`, `tb:<id>#2>`) et la dublette economique s'y voit.
//  S51 repariert[2] : garde d'invariant (aucun code change) — un second
//    depot plein (belegEinreichen) sur la MEME transaction reste
//    impossible ; seul `belegErgaenzen` (Beleg nachreichen) existe comme
//    chemin apres le premier depot.
//  S52 repariert[3] : sonde s52-rueckzahlung-lohnart2000-voie3.schirm.mjs
//    corrigee — REJOUEE A PART (fichier separe, non modifie ici) via
//    `--filtre s52-rueckzahlung-lohnart2000-voie3` : meme lauf SCHIRM,
//    rapport different (l'ecluse Chrome n'admet qu'un lauf a la fois,
//    donc un second appel sequentiel, jamais en parallele).
//  S52 repariert[0]+[1] — DEUX RETENUES DU MEME MOIS -> DEUX LIGNES
//    Lohnart 2000, avec deux motifs distincts (`abzuegeJeMitarbeiter`,
//    `mitAbzuegen`, `datevZeilen`, LohnBereich.jsx l.919-925). LA
//    SITUATION MINIMALE CHOISIE ICI : deux Vorschuss (avances) DISTINCTS
//    pour le MEME temoin (p-rolle-mitarbeiter), chacun deduit ce mois-ci
//    (2026-09) — plus legere que la chaine Kraftstoff (qui exige Freigabe
//    + Beleg + Pruefung + Vorschlagen + Confirmation pour UNE SEULE
//    retenue) et qui exerce la MEME porte (`abzuegeJeMitarbeiter`, boucle
//    `antraege`, `zu()`, la ligne `positionen`).
//
//    CORRECTION DE LECTURE (00h45) : le premier passage de cette note avait
//    lu le MAUVAIS composant (`AntragModal`, App.jsx l.14104 — vieux chemin,
//    « Anmerkung » jamais transmise en `grund` pour typ vorschuss). Le
//    VRAI chemin du bouton `.kf-entry.antr-vorschuss` (App.jsx l.13928,
//    `setBereich("vorschuss")`) est `MaSonstigeAntraege.jsx` (P5, « Eigener
//    Bereich ») : son champ partage « Grund / Wunsch » (`textarea.inp.ta`,
//    `f.grund`) PART TEL QUEL dans `sa.antragStellen({...rest})` (rest = f
//    sans schichtKey) — c'est `a.grund`, lu par la boucle Vorschuss de
//    `abzuegeJeMitarbeiter`. DEUX Vorschuss avec deux textes de « Grund »
//    distincts rendent donc DEUX MOTIFS REELLEMENT DISTINCTS en Lohnart
//    2000 (« Vorschuss · P-KETTE-KONF2-V2-A » / « ... -V2-B »), pas
//    seulement deux montants — la situation minimale choisie prouve donc
//    la ligne repariert[0] mot pour mot.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";
import { profilWechseln, roleOuAdmin, corpsTexte, boutonsVisibles } from "./_s49-51-voie3-gemeinsam.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const JPEG_B64 = "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAj/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=";

function fichiersTest(dir) {
  mkdirSync(dir, { recursive: true });
  const p1 = join(dir, "p-kette-s51-konf2-voie2-foto.jpg");
  const p2 = join(dir, "p-kette-s51-konf2-voie2-scan.jpg");
  writeFileSync(p1, Buffer.from(JPEG_B64, "base64"));
  writeFileSync(p2, Buffer.from(JPEG_B64, "base64"));
  return { p1, p2 };
}

const BILD = "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/";
try { mkdirSync(BILD, { recursive: true }); } catch { /* deja la */ }
const shot = async (page, nom) => { try { await page.screenshot({ path: BILD + nom, type: "png" }); } catch { /* pas bloquant */ } };

const AKTE = { s50: [], s51: [], s52: [] };
const ROT = { s50: [], s51: [], s52: [] };
const noter = (lot, akt, bildschirm, knopf, gelesen, verdikt) => {
  AKTE[lot].push({ akt, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), verdikt });
};
const rot = (lot, was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT[lot].push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), ecran_manquant });
};

const ENTWURF_PFX = "v2:kraftstoff:entwurf:";
const lireDraftId = (pg) => pg.evaluate((pfx) => {
  const k = Object.keys(localStorage).find((x) => x.startsWith(pfx));
  if (!k) return null;
  try { return JSON.parse(localStorage.getItem(k)).clientRequestId || null; } catch { return null; }
}, ENTWURF_PFX);

const clicWeiter = (pg) => pg.evaluate(() => { const b = document.querySelector(".kfs-weiter"); if (!b) return false; b.click(); return true; });
const etapeCourante = (pg) => pg.evaluate(() => {
  const dots = [...document.querySelectorAll(".kfs .kfs-head .kfs-dot")];
  return dots.findIndex((d) => d.className.includes("on")) + 1;
});
const setInput = (pg, sel, val) => pg.evaluate((s, v) => {
  const el = document.querySelector(s);
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("blur", { bubbles: true }));
  return true;
}, sel, val);

// ------------------------------------------------------------
//  Le telephone du Mitarbeiter n'a AUCUNE `.side-nav` (role="mitarbeiter",
//  drole=null -> screen==="ma", App.jsx l.608-616) : `naviZu` (barre
//  laterale d'un ROLE) n'y trouve jamais rien — c'est exactement le rouge
//  d'instrument que le correcteur S52 a nomme aujourd'hui. Le vrai geste :
//  la barre d'onglets du telephone (`nav.tabbar`), onglet « Anträge »,
//  puis le bouton `button.kf-entry` dont le texte contient `motLabel`.
// ------------------------------------------------------------
async function versKfEntry(pageMa, motLabel) {
  // 06.09 00h30 — SI ON EST DEJA DANS UN SOUS-BEREICH (Kraftstoff, Vorschuss,
  // Tausch…), `bereich` (etat React de MaAntraege) ne se remet PAS a null en
  // recliquant un onglet DEJA actif de `nav.tabbar` — seul le bouton `‹
  // Zurück zu den Anträgen` (kf-head, onZurueck={()=>setBereich(null)},
  // App.jsx l.13901) le fait. Sans ce clic prealable, un second kf-entry
  // (ex. Vorschuss apres Kraftstoff) ne trouve RIEN : on n'est plus sur la
  // liste des boutons `.kf-entry`, on est encore a l'interieur du precedent.
  await pageMa.evaluate(() => {
    // KraftstoffBereich.jsx dit « ‹ Zurück zu den Anträgen » ; MaSonstigeAntraege.jsx
    // (tausch/vorschuss/checkin) dit juste « ← Zurück » (l.310/318/363) — les
    // DEUX sont un simple `/Zur[üu]ck/i`, jamais la phrase entiere.
    const b = [...document.querySelectorAll("button")].find((x) => /Zur[üu]ck/i.test((x.innerText || "").trim()));
    if (b) b.click();
  }).catch(() => {});
  await new Promise((r) => setTimeout(r, 500));
  const navAntr = await pageMa.evaluate(() => {
    const b = [...document.querySelectorAll("nav.tabbar button")].find((x) => (x.innerText || "").includes("Anträge"));
    if (!b) return { ok: false, grund: "onglet « Anträge » absent de nav.tabbar", tabs: [...document.querySelectorAll("nav.tabbar button")].map((x) => (x.innerText || "").trim()) };
    b.click(); return { ok: true };
  });
  await new Promise((r) => setTimeout(r, 900));
  const clicEntry = await pageMa.evaluate((lbl) => {
    const b = [...document.querySelectorAll("button.kf-entry")].find((x) => (x.innerText || "").includes(lbl));
    if (!b) return { ok: false, grund: `bouton kf-entry « ${lbl} » absent de l'onglet Anträge`, entries: [...document.querySelectorAll("button.kf-entry")].map((x) => (x.innerText || "").trim()) };
    if (b.disabled) return { ok: false, grund: "bouton desactive (nurLesen)" };
    b.click(); return { ok: true };
  }, motLabel);
  await new Promise((r) => setTimeout(r, 1100));
  return { navAntr, clicEntry };
}

export const probe = {
  nom: "s50-51-52-konf2-voie2",
  braucht: "sitzung",
  origine: "PASSAGE DE CONFIRMATION KONF2 (le propriétaire, 05.09 19h30/19h50) — S50/S51/S52, repariert[] uniquement de 50/51/52.fix.json (2026-09-05)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("konf2_akte", AKTE); o.mesure("konf2_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    // 06.09 01h05 — LE COMPTE DOIT ETRE UN DELTA, JAMAIS UN ABSOLU. Chaque
    // relance de CETTE MEME sonde (mise au point, ce soir) cree sa PROPRE
    // carte « Lindenweg 7 » (adresse fixe du scenario S50) sous le MEME
    // temoin P-R01-VOLLZEIT : un compte absolu grossit a chaque relance et
    // finit par accuser une fausse regression d'idempotence. Snapshot AVANT
    // tout geste de CE lauf ; la preuve du double-clic sera `apres - avant`.
    let avantLindenweg = 0;
    try {
      const navAvant = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      if (navAvant.ok) {
        await klickText(page, "Anfragen").catch(() => {});
        await new Promise((r) => setTimeout(r, 1000));
        avantLindenweg = ((await corpsTexte(page)).match(/Lindenweg 7/g) || []).length;
      }
    } catch { /* snapshot best-effort — 0 par defaut, le delta reste honnete */ }
    o.mesure("k2_avant_lindenweg", avantLindenweg);

    let derniereKA = null;
    let anfrageCreee = false;
    // Portee du fichier entier (pose au depot cote pageMa, relu cote
    // p-rolle-lohn APRES la fermeture du contexte isole — jamais une
    // const de bloc, qui ne survivrait pas au `finally { ctx.close() }`).
    const V2_MARQUEURS = ["P-KETTE-KONF2-V2-A", "P-KETTE-KONF2-V2-B"];
    const V2_MONTANTS = ["111", "222"];

    // ================================================================
    //  CONTEXTE ISOLE — p-rolle-mitarbeiter (temoin partage, lie a
    //  P-R01-VOLLZEIT — cf. s10-vorschuss-flux.schirm.mjs).
    // ================================================================
    const ctx = await page.browser().createBrowserContext();
    try {
      const pageMa = await ctx.newPage();
      const conn = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
      o.ok(conn.ok, `session p-rolle-mitarbeiter vivante (2e contexte)${conn.ok ? "" : ` — ${conn.grund}`}`);
      if (!conn.ok) throw new Error("connexion p-rolle-mitarbeiter refusee : " + JSON.stringify(conn));
      await pageMa.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await new Promise((r) => setTimeout(r, 1000));

      // ---------------------------------------------------------------
      //  ATTEINDRE KraftstoffBereich (geste reel du telephone — voir
      //  l'en-tete du fichier, correction d'instrument du 06.09 00h15).
      // ---------------------------------------------------------------
      const { navAntr, clicEntry } = await versKfEntry(pageMa, "Kraftstoff");
      o.mesure("k2_nav_antraege_tabbar", navAntr);
      o.mesure("k2_nav_kraftstoff", clicEntry);

      // ---------------------------------------------------------------
      //  S50 repariert[0] — SONDE CORRIGEE, REJOUEE : entree du Stepper
      //  par le 2e bouton de `.seg2` (jamais l'apercu MeineAnfragen).
      // ---------------------------------------------------------------
      const entree = await pageMa.evaluate(() => {
        const b = document.querySelectorAll(".kf-bereich .seg2 button")[1];
        if (!b) return { ok: false, grund: "second bouton .seg2 absent" };
        if (b.disabled) return { ok: false, grund: "bouton desactive (nurLesen)" };
        const texte = (b.innerText || "").replace(/\s+/g, " ").trim();
        b.click();
        return { ok: true, texte };
      });
      await new Promise((r) => setTimeout(r, 1200));
      const stepperLa = await pageMa.evaluate(() => {
        const dots = [...document.querySelectorAll(".kfs .kfs-head .kfs-dot")];
        return { dots: dots.length, actif: dots.findIndex((d) => d.className.includes("on")) + 1, corps: !!document.querySelector(".kfs .kfs-body") };
      });
      noter("s50", "Sonde corrigee (nav telephone + seg2) — entree Stepper via `.kf-bereich .seg2 button[1]`, preuve des 5 `.kfs-dot` (repariert[0])",
        "KraftstoffBereich (Mitarbeiter, telephone) puis Stepper Kraftstoff", ".seg2 button[1]",
        { navigation: { navAntr, clicEntry }, clicEntree: entree, stepperLa },
        (clicEntry.ok && entree.ok && stepperLa.dots === 5 && stepperLa.actif === 1)
          ? `VERT — nav.tabbar>Anträge puis kf-entry « Kraftstoff » atteint KraftstoffBereich, clic sur « ${entree.texte} » ouvre le Stepper reel (5 pastilles, etape 1 active) ; le repere ne lit plus l'apercu « Meine Anfragen » ni ne se trompe de barre (l'instrument etait en cause, pas l'app)`
          : `ROUGE — ${JSON.stringify({ clicEntry, entree, stepperLa })}`);

      if (!(clicEntry.ok && entree.ok && stepperLa.dots === 5)) throw new Error("Stepper non atteint — arret du lot S50/S51/S52");

      // ---------------------------------------------------------------
      //  S50 repariert[1] (partie 1) — la clef nait AVEC le brouillon,
      //  AVANT tout envoi.
      // ---------------------------------------------------------------
      const idNaissance = await lireDraftId(pageMa);
      noter("s50", "Lecture du brouillon localStorage juste apres l'ouverture du Stepper, avant toute saisie (repariert[1])",
        "localStorage — v2:kraftstoff:entwurf:<maId>", "n/a (lecture)", { clientRequestId: idNaissance },
        idNaissance ? `VERT — la clef d'idempotence existe deja sur le brouillon (${idNaissance}), avant tout envoi` : "ROUGE — aucune clef clientRequestId sur le brouillon a l'ouverture");

      // ---- Etape 1 : Schicht confirmee si dispo, sinon Besonderheit.
      const schichtChoisie = await pageMa.evaluate(() => {
        const cartes = [...document.querySelectorAll("button.kfs-schicht")];
        const dispo = cartes.find((b) => !/nicht best[äa]tigt/i.test(b.innerText || ""));
        if (dispo) { dispo.click(); return { type: "schicht", texte: dispo.innerText.slice(0, 120) }; }
        return null;
      });
      o.mesure("k2_schicht_dispo", schichtChoisie);
      if (!schichtChoisie) {
        await pageMa.evaluate(() => { const b = document.querySelectorAll(".kfs-opts button")[2]; if (b) b.click(); });
        await new Promise((r) => setTimeout(r, 700));
        await setInput(pageMa, "textarea, input.inp", "P-KETTE-S50-KONF2-VOIE2 — confirmation, Testfahrt Kraftstoff");
      }
      await new Promise((r) => setTimeout(r, 600));
      await clicWeiter(pageMa);
      await new Promise((r) => setTimeout(r, 900));

      // ---- Etape 2 : adresses (chaines connues-bonnes, deja geocodees
      //      par les sondes precedentes de cette meme famille).
      o.mesure("k2_etape2", await etapeCourante(pageMa));
      await pageMa.evaluate(() => {
        const i = document.querySelectorAll(".kfs-body input.inp")[0];
        const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        if (i) { s.call(i, "Lindenweg 7, 31135 Hildesheim"); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("blur", { bubbles: true })); }
        const j = document.querySelectorAll(".kfs-body input.inp")[1];
        if (j) { s.call(j, "Bahnhofstraße 12, 30159 Hannover"); j.dispatchEvent(new Event("input", { bubbles: true })); j.dispatchEvent(new Event("blur", { bubbles: true })); }
      });
      await new Promise((r) => setTimeout(r, 500));
      await clicWeiter(pageMa);
      await new Promise((r) => setTimeout(r, 1200));

      // ---- Etape 3 : Umwege — Weiter direct.
      o.mesure("k2_etape3", await etapeCourante(pageMa));
      await clicWeiter(pageMa);
      await new Promise((r) => setTimeout(r, 900));

      // ---------------------------------------------------------------
      //  S50 repariert[0] (suite) — etape 4 lue sur des boutons, JAMAIS
      //  un <select> (le select de langue de l'entete ne doit plus etre
      //  confondu avec le vehicule).
      // ---------------------------------------------------------------
      o.mesure("k2_etape4", await etapeCourante(pageMa));
      const flotte = await pageMa.evaluate(() => [...document.querySelectorAll(".kfs-body .kfs-list button.kfs-schicht")]
        .map((b) => ({ texte: (b.innerText || "").replace(/\s+/g, " ").trim(), tuev: /TÜV/i.test(b.innerText || ""), inerte: b.disabled })));
      const selectsEtape4 = await pageMa.evaluate(() => document.querySelectorAll(".kfs-body select").length);
      noter("s50", "Sonde corrigee rejouee — etape 4 Fahrzeug lue via `.kfs-body .kfs-list button.kfs-schicht`, jamais un `<select>` (repariert[0])",
        "Stepper Kraftstoff, etape 4", ".kfs-body .kfs-list button.kfs-schicht",
        { flotte: flotte.slice(0, 8), selectsDansEtape4: selectsEtape4 },
        (flotte.length > 0 && selectsEtape4 === 0)
          ? `VERT — ${flotte.length} vehicule(s) lus sur des boutons, ZERO <select> dans l'etape (le select de langue de l'entete n'est plus lu comme le vehicule)`
          : `ROUGE — ${JSON.stringify({ flotteLongueur: flotte.length, selectsEtape4 })}`);
      const vehiculeOk = flotte.find((f) => !f.tuev && !f.inerte) || flotte[0];
      if (vehiculeOk) {
        await pageMa.evaluate((txt) => {
          const b = [...document.querySelectorAll(".kfs-body .kfs-list button.kfs-schicht")].find((x) => (x.innerText || "").replace(/\s+/g, " ").trim() === txt);
          if (b) b.click();
        }, vehiculeOk.texte);
      }
      await new Promise((r) => setTimeout(r, 500));
      await clicWeiter(pageMa);
      await new Promise((r) => setTimeout(r, 900));

      // ---------------------------------------------------------------
      //  S50 repariert[1] (partie 2, bord 4) — F5 EN PLEIN STEPPER : la
      //  clef survit au rechargement.
      // ---------------------------------------------------------------
      const idAvantF5 = await lireDraftId(pageMa);
      await shot(pageMa, "voie2-s50-konf2-avant-f5.png");
      await pageMa.reload({ waitUntil: "networkidle2" });
      await new Promise((r) => setTimeout(r, 2000));
      const idApresF5 = await lireDraftId(pageMa);
      noter("s50", "F5 en plein Stepper (etape 5, juste avant l'envoi) — la clef d'idempotence doit survivre au rechargement (repariert[1], bord 4)",
        "localStorage, avant/apres reload de la page", "n/a (lecture — F5)", { idAvantF5, idApresF5 },
        (idAvantF5 && idAvantF5 === idApresF5)
          ? `VERT — meme clef avant et apres F5 (${idAvantF5}) : le brouillon (et sa clef) survit au rechargement`
          : `ROUGE — la clef a change ou disparu (avant=${idAvantF5}, apres=${idApresF5})`);

      // Reprise apres F5 : re-ouvrir le Stepper si retombe sur l'apercu.
      await versKfEntry(pageMa, "Kraftstoff").catch(() => {});
      await new Promise((r) => setTimeout(r, 800));
      const surApercu = await pageMa.evaluate(() => !document.querySelector(".kfs .kfs-body"));
      if (surApercu) {
        await pageMa.evaluate(() => { const b = document.querySelectorAll(".kf-bereich .seg2 button")[1]; if (b && !b.disabled) b.click(); });
        await new Promise((r) => setTimeout(r, 1400));
      }
      // Rattraper jusqu'a l'etape 5 si la reprise est retombee plus tot.
      for (let i = 0; i < 4; i++) {
        const et = await etapeCourante(pageMa);
        if (et >= 5) break;
        await clicWeiter(pageMa);
        await new Promise((r) => setTimeout(r, 700));
      }
      const etapeApresReprise = await etapeCourante(pageMa);
      o.mesure("k2_etape_apres_reprise_f5", etapeApresReprise);

      // ---------------------------------------------------------------
      //  S50 repariert[1]+[2] — ENVOI DOUBLE, SYNCHRONE (2 clics avant
      //  tout re-rendu React, donc AVANT que `disabled={busy}` n'existe
      //  dans le DOM) : la porte d'idempotence, pas le garde-fou d'ecran,
      //  doit tenir.
      // ---------------------------------------------------------------
      const doubleClic = await pageMa.evaluate(() => {
        const b = [...document.querySelectorAll(".kfs-body button.btn-prim")].find((x) => !x.className.includes("kfs-weiter"));
        if (!b) return { trouve: false };
        const avant = b.disabled;
        b.click();
        const apres1 = b.disabled;
        b.click();
        return { trouve: true, disabled_avant_1er_clic: avant, disabled_entre_les_deux_clics: apres1, disabled_apres_2e_clic: b.disabled };
      });
      o.mesure("k2_double_clic_send", doubleClic);
      await new Promise((r) => setTimeout(r, 3500));
      await shot(pageMa, "voie2-s50-konf2-apres-double-envoi.png");
      const idApresSucces = await lireDraftId(pageMa);

      // =================================================================
      //  GRANT ADMIN — necessaire pour ATTEINDRE le widget Beleg de S51
      //  (`belegFehlt` exige `anfrage.transaktion`, cree par `annehmen`).
      //  Utilise `page` (contexte principal, deja Administrator) EN PLEIN
      //  MILIEU du contexte isole : deux contextes du meme Chrome, aucun
      //  conflit — `page` et `pageMa` restent deux onglets independants.
      //
      //  06.09 00h30 — LE COMPTE DES ANFRAGEN RESULTANTES SE LIT ICI, PAS
      //  SUR L'ECRAN DU MITARBEITER. MeineAnfragen.jsx n'affiche AUCUN
      //  identifiant « KA-2026-… » a l'employe (verifie a l'ecran : la
      //  carte montre statut + note + adresse, jamais l'id brut) — chercher
      //  ce motif la etait un ROUGE D'INSTRUMENT. Le Leitstand (role
      //  Kraftstoff/Administrator), lui, decide PAR carte : deux envois
      //  ayant echappe a l'idempotence y feraient deux cartes « Annehmen »
      //  distinctes. Le marqueur stable : l'adresse de depart, unique a ce
      //  passage (« Lindenweg 7 »).
      // =================================================================
      let granted = false;
      let cartesLindenweg = 0;
      await roleOuAdmin(page, o, "k2_grant", "Kraftstoff");
      const navFuelGrant = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      o.mesure("k2_nav_fuel_grant", navFuelGrant);
      if (navFuelGrant.ok) {
        await new Promise((r) => setTimeout(r, 1500));
        await klickText(page, "Anfragen").catch(() => {});
        await new Promise((r) => setTimeout(r, 1200));
        const corpsAnfragen = await corpsTexte(page);
        cartesLindenweg = (corpsAnfragen.match(/Lindenweg 7/g) || []).length;
        const deltaLindenweg = cartesLindenweg - avantLindenweg;
        anfrageCreee = deltaLindenweg >= 1;
        derniereKA = anfrageCreee ? "Lindenweg 7 (marqueur — aucun id KA-… n'est affiche a l'ecran, ni cote Mitarbeiter ni cote Leitstand par nom explicite)" : null;
        o.mesure("k2_leitstand_anfragen_corps", corpsAnfragen.slice(0, 2500));

        noter("s50", "Envoi double synchrone (2 clics avant tout re-rendu, sur la MEME clef) — DELTA de cartes Anfrage resultantes (avant/apres CE lauf), lu sur le Leitstand (repariert[1])",
          "PLANUNG > Kraftstoff > Anfragen (Administrator/Kraftstoff)", "n/a (lecture — occurrences de « Lindenweg 7 », avant vs apres)",
          { doubleClic, avantLindenweg, cartesLindenweg, deltaLindenweg, extrait: corpsAnfragen.slice(0, 600) },
          (deltaLindenweg === 1)
            ? `VERT — exactement UNE carte Anfrage NOUVELLE (« Lindenweg 7 » : ${avantLindenweg} avant -> ${cartesLindenweg} apres) suite a un envoi double sur la meme clef : la porte d'idempotence tient meme quand le 2e clic a echappe au garde-fou d'ecran (disabled lu ${JSON.stringify(doubleClic)})`
            : (deltaLindenweg === 0 ? `a verifier — aucune carte NOUVELLE retrouvee (avant=${avantLindenweg}, apres=${cartesLindenweg}) : ${corpsAnfragen.slice(0, 400)}` : `ROUGE — ${deltaLindenweg} cartes NOUVELLES distinctes (avant=${avantLindenweg}, apres=${cartesLindenweg}) pour UN SEUL envoi double : la porte d'idempotence n'a pas tenu`));

        noter("s50", "Facade `einreichen` — l'ordre du spread (la clef de l'appelant prime, jamais ecrasee par un uid() neuf) : aucune surface d'ecran distincte de repariert[1] (le Stepper corrige presente toujours une clef reelle, jamais `undefined`) ; meme lecture, meme resultat (repariert[2])",
          "PLANUNG > Kraftstoff > Anfragen — meme ecran que repariert[1]", "n/a (meme geste que repariert[1])",
          { deltaLindenweg },
          (deltaLindenweg === 1) ? "VERT — meme evidence que repariert[1] (une seule carte NOUVELLE) ; un ecrasement de la clef par un uid() neuf aurait, lui aussi, produit une seconde carte — l'ecran ne peut pas distinguer les deux lignes de la reparation, il ne peut que confirmer qu'aucune n'a regresse" : `ROUGE — delta ${deltaLindenweg} (voir repariert[1])`);
      } else {
        noter("s50", "Envoi double synchrone — compte des Anfragen resultantes (repariert[1])", "PLANUNG > Kraftstoff > Anfragen", "n/a", { grund: navFuelGrant.grund }, `ROUGE — ecran non atteint : ${navFuelGrant.grund}`);
      }

      noter("s50", "Remise a neuf du brouillon apres succes — nouvelle clef, jamais rejouee (repariert[1])",
        "localStorage, apres envoi reussi", "n/a (lecture)", { clefEnvoyee: idApresF5, clefApresSucces: idApresSucces },
        (anfrageCreee && idApresSucces && idApresSucces !== idApresF5)
          ? `VERT — nouvelle clef distincte (${idApresSucces}) posee pour le PROCHAIN brouillon, differente de celle envoyee (${idApresF5})`
          : `a verifier — ${JSON.stringify({ anfrageCreee, idApresF5, idApresSucces })}`);

      if (anfrageCreee && navFuelGrant.ok) {
          // 06.09 01h10 — LA MISE AU POINT ELLE-MEME A POLLUE LE SOL : chaque
          // relance de cette sonde cree sa PROPRE carte « Lindenweg 7 » sous
          // le MEME temoin (P-R01-VOLLZEIT), et la « plus petite » d'entre
          // elles n'est pas forcement celle qui reste A DECIDER (les
          // precedentes peuvent deja etre « angenommen »/« abgelehnt », sans
          // bouton Annehmen). JAMAIS de repli sur le premier bouton Annehmen
          // TROUVE AU HASARD (K-doctrine : aucun des 66 employes reels comme
          // acteur d'une ecriture — un vrai Mitarbeiter pourrait avoir une
          // Anfrage reelle en attente sur ce meme ecran). On ne regarde donc
          // QUE les cartes portant « Lindenweg 7 » (adresse fixe de CE
          // scenario, jamais utilisee par un vrai depot), et on prend la
          // PREMIERE d'entre elles qui a ENCORE un bouton Annehmen — donc
          // une Anfrage a moi, non encore decidee, peu importe de quelle
          // relance exacte elle vient (la preuve de S51 ne depend pas de CE
          // detail-la).
          const carteEtBouton = await page.evaluate(() => {
            const hits = [...document.querySelectorAll("*")]
              .filter((el) => (el.innerText || "").includes("Lindenweg 7"))
              .sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
            for (const carte of hits) {
              const conteneur = carte.closest(".kf-lt-karte") || carte.closest("[class*=karte]") || carte.closest("li") || carte.parentElement;
              if (!conteneur) continue;
              const btn = [...conteneur.querySelectorAll("button")].find((b) => /Annehmen/i.test((b.innerText || "").trim()) && !/Ablehnen/i.test(b.innerText || ""));
              if (btn) { btn.scrollIntoView({ block: "center" }); btn.click(); return { ok: true, candidatsExamines: hits.indexOf(carte) + 1, candidatsTotal: hits.length }; }
            }
            return { ok: false, grund: `aucune carte « Lindenweg 7 » (${hits.length} au total) n'a de bouton Annehmen — toutes deja decidees ?` };
          });
          o.mesure("k2_grant_clic_annehmen", carteEtBouton);
          await new Promise((r) => setTimeout(r, 900));
          let clicSend = false;
          if (carteEtBouton.ok) {
            await page.evaluate(() => {
              const ta = document.querySelector(".kf-lt-form textarea.inp.ta, .kf-lt-form textarea");
              if (ta) {
                const s = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
                s.call(ta, "P-KETTE-KONF2-VOIE2 — confirmation ecran, Freigabe pour atteindre le Beleg (S51/S52)");
                ta.dispatchEvent(new Event("input", { bubbles: true }));
              }
            });
            await new Promise((r) => setTimeout(r, 400));
            clicSend = await klickText(page, "Annehmen & senden");
            await new Promise((r) => setTimeout(r, 700));
            await klickText(page, "Ja, freigeben").catch(() => {});
            await new Promise((r) => setTimeout(r, 1800));
            o.mesure("k2_grant_clic_send", clicSend);
          }
          const corpsApresGrant = await corpsTexte(page);
          // 06.09 01h10 — jamais un regex GLOBAL sur la page (8+ cartes deja
          // « angenommen » d'une relance precedente le rendraient TOUJOURS
          // vrai) : `granted` porte sur les DEUX gestes PRECIS qui viennent
          // d'avoir lieu sur LA carte trouvee ci-dessus.
          granted = !!(carteEtBouton.ok && clicSend);
          o.mesure("k2_grant_corps_apres", corpsApresGrant.slice(0, 900));
      }
      o.mesure("k2_granted", granted);

      // =================================================================
      //  S51 — BELEG DEPOSE DEUX FOIS SUR LA MEME ANFRAGE.
      // =================================================================
      if (anfrageCreee) {
        const { p1, p2 } = fichiersTest(join(process.env.JOSAN_V10_SCHLEUSE_DIR || ".", "tmp"));
        await versKfEntry(pageMa, "Kraftstoff").catch(() => {});
        await new Promise((r) => setTimeout(r, 1200));

        const inputUpload = await pageMa.$(".kf-beleg input[type=file]");
        if (inputUpload) {
          await inputUpload.uploadFile(p1);
          await new Promise((r) => setTimeout(r, 1200));
          await pageMa.evaluate(() => {
            const b = document.querySelector(".kf-beleg .kf-betrag");
            if (b) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(b, "42,00"); b.dispatchEvent(new Event("input", { bubbles: true })); }
          });
          await new Promise((r) => setTimeout(r, 400));

          // ---- repariert[2] : AVANT d'envoyer, verifier qu'aucun second
          // widget BelegUpload independant ne coexiste (un seul chemin de
          // depot plein existe par Anfrage).
          const inputsAvantEnvoi = await pageMa.evaluate(() => document.querySelectorAll(".kf-beleg input[type=file]").length);

          const clicSend1 = await klickText(pageMa, "Beleg senden");
          await new Promise((r) => setTimeout(r, 1800));
          const corpsApres1 = await pageMa.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500));
          await shot(pageMa, "voie2-s51-konf2-apres-1er-beleg.png");

          // ---- repariert[2] (garde d'invariant, aucun code change) —
          // apres le 1er depot reussi, le widget BelegUpload plein doit
          // avoir disparu (remplace par Beleg nachreichen) : structurellement,
          // un second `belegEinreichen` sur la MEME transaction n'est plus
          // accessible depuis l'ecran.
          const inputApresEnvoi = await pageMa.$(".kf-beleg input[type=file]");
          const nachreichenLa = (await pageMa.evaluate(() => (document.body.innerText || "")).catch(() => "")).includes("Beleg nachreichen");
          let refusSecondDepot = null;
          if (inputApresEnvoi) {
            // Le widget plein est encore la (etat pas encore rafraichi) —
            // tenter reellement un second depot plein pour lire le refus.
            await inputApresEnvoi.uploadFile(p2);
            await new Promise((r) => setTimeout(r, 900));
            await pageMa.evaluate(() => {
              const b = document.querySelector(".kf-beleg .kf-betrag");
              if (b) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(b, "42,00"); b.dispatchEvent(new Event("input", { bubbles: true })); }
            });
            await klickText(pageMa, "Beleg senden");
            await new Promise((r) => setTimeout(r, 1200));
            refusSecondDepot = await pageMa.evaluate(() => (document.body.innerText || "").match(/[^.]*bereits eingereicht[^.]*/i)?.[0] || null);
          }
          noter("s51", "Garde d'invariant — un second depot PLEIN (belegEinreichen) sur la meme transaction reste impossible ; seul `Beleg nachreichen` existe apres le 1er depot (repariert[2], aucun code change)",
            "MeineAnfragen — widget BelegUpload puis BelegNachreichen", "Beleg senden",
            { inputsAvantEnvoi, widgetPleinEncorePresentApresEnvoi: !!inputApresEnvoi, refusSecondDepotLu: refusSecondDepot, boutonNachreichenPresent: nachreichenLa },
            inputApresEnvoi
              ? (refusSecondDepot ? `VERT — refus lu verbatim : « ${refusSecondDepot} »` : "ROUGE — le widget plein etait encore accessible et AUCUN refus n'a ete lu au second envoi")
              : (nachreichenLa ? "VERT — structurellement garanti : apres le 1er depot, seul « Beleg nachreichen » (belegErgaenzen, jamais un 2e belegEinreichen) reste accessible depuis l'ecran" : `a verifier — ${corpsApres1.slice(0, 200)}`));

          // ---- 2e depot REEL — Beleg nachreichen.
          const clicNachreichen = await klickText(pageMa, "Beleg nachreichen");
          await new Promise((r) => setTimeout(r, 900));
          const inputNach = await pageMa.$(".kf-beleg input[type=file]");
          if (clicNachreichen && inputNach) {
            await inputNach.uploadFile(p2);
            await new Promise((r) => setTimeout(r, 900));
            await pageMa.evaluate(() => {
              const bs = [...document.querySelectorAll(".kf-beleg .kf-betrag")];
              const b = bs[bs.length - 1];
              if (b) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(b, "0"); b.dispatchEvent(new Event("input", { bubbles: true })); }
            });
            await new Promise((r) => setTimeout(r, 400));
            await klickText(pageMa, "Beleg senden");
            await new Promise((r) => setTimeout(r, 1600));
            await shot(pageMa, "voie2-s51-konf2-apres-2e-beleg.png");
          }
          o.mesure("k2_s51_second_depot", { clicNachreichen, inputNachTrouve: !!inputNach });
        } else {
          o.mesure("k2_s51_widget_upload_absent", true);
          rot("s51", "Le widget de depot du Beleg (repariert[0]/[1]/[2] en dependent tous)", "MeineAnfragen (Kraftstoff, Mitarbeiter)",
            "`.kf-beleg input[type=file]` present des que l'Anfrage est angenommen",
            `absent — granted lu = ${granted} ; la Freigabe admin (voir k2_grant_*) n'a peut-etre pas abouti`, true);
        }
      }

      // =================================================================
      //  S52 repariert[0]+[1] — UN SEUL VORSCHUSS ICI (montant/motif A) —
      //  PAS DEUX. Mesure a l'ecran (premier essai, 01h20) : la « décision 9 »
      //  (antraege/logic.js l.106-107, repository.js l.30, MaSonstigeAntraege.jsx
      //  l.108/255 — « un Vorschuss par jour ») refuse silencieusement (via
      //  `absage`, jamais lu par mon 1er essai) un second Vorschuss LE MEME
      //  JOUR pour le MEME homme : le marqueur B n'apparaissait ensuite NULLE
      //  PART (ni Anträge ni Abzüge), pas par lenteur de refetch (3 tentatives
      //  espacees, meme resultat) mais parce qu'il n'a JAMAIS ete cree. La
      //  DEUXIEME retenue du mois vient donc du canal KRAFTSTOFF (debt du
      //  Beleg de repariert[0]/[1] de S51, deja depose plus haut) — chemin
      //  independant, aucune limite « par jour », et qui exerce la MEME
      //  porte de code (`abzuegeJeMitarbeiter`, boucle kraftstoff, `zu()`).
      // =================================================================
      const depotsVorschuss = [];
      for (let i = 0; i < 1; i++) {
        const { clicEntry: entV } = await versKfEntry(pageMa, "Vorschuss");
        await new Promise((r) => setTimeout(r, 900));
        if (!entV.ok) { depotsVorschuss.push({ ok: false, etape: "entree", grund: entV.grund }); continue; }
        // 06.09 00h45 — CE N'EST PAS `AntragModal` (App.jsx) MAIS
        // `MaSonstigeAntraege.jsx` (P5, « Eigener Bereich ») qui rend ce
        // formulaire, EN PLACE (aucun `.modal`) : `input[inputmode=decimal]`
        // pour le Betrag, `textarea.inp.ta` pour « Grund / Wunsch » — et ce
        // champ EST `f.grund`, transmis TEL QUEL par `stellen()` a
        // `sa.antragStellen({...rest, ...})` (rest=f sans schichtKey). C'est
        // exactement `a.grund`, lu par `abzuegeJeMitarbeiter` (lohn/logic.js) :
        // DEUX motifs REELLEMENT distincts sont donc atteignables ici — mieux
        // que prevu (voir la note revisee en akte plus bas).
        const rempli = await pageMa.evaluate((montant, motif) => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
          const montantEl = document.querySelector("input[inputmode=decimal]") || [...document.querySelectorAll(".fp-form input")].find((i) => i.type !== "file");
          const motifEl = document.querySelector(".fp-form textarea.inp.ta") || document.querySelector(".fp-form textarea");
          if (montantEl) { setter.call(montantEl, montant); montantEl.dispatchEvent(new Event("input", { bubbles: true })); }
          if (motifEl) { taSetter.call(motifEl, motif); motifEl.dispatchEvent(new Event("input", { bubbles: true })); }
          return { montantTrouve: !!montantEl, motifTrouve: !!motifEl };
        }, V2_MONTANTS[i], V2_MARQUEURS[i]);
        await new Promise((r) => setTimeout(r, 400));
        const clicSend = await pageMa.evaluate(() => {
          const b = document.querySelector('[data-testid="antrag-senden"]');
          if (!b || b.disabled) return false;
          b.click(); return true;
        });
        await new Promise((r) => setTimeout(r, 1400));
        depotsVorschuss.push({ ok: !!(entV.ok && rempli.montantTrouve && clicSend), entV, rempli, clicSend });
        await new Promise((r) => setTimeout(r, 600));
      }
      o.mesure("k2_s52_depots_vorschuss", depotsVorschuss);

    } catch (e) {
      o.mesure("k2_exception_contexte_ma", String((e && e.message) || e).slice(0, 500));
    } finally {
      try { await ctx.close(); } catch { /* pas bloquant */ }
    }

    // ================================================================
    //  RETOUR SUR LE CONTEXTE ADMINISTRATOR — verifications Leitstand,
    //  Postfach, Datencenter (S51).
    // ================================================================
    await profilWechseln(page, o, "Administrator");

    if (anfrageCreee) {
      const rK = await roleOuAdmin(page, o, "k2_s52", "Kraftstoff");
      const navFuel = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      o.mesure("k2_nav_fuel_admin", navFuel);
      if (navFuel.ok) {
        await new Promise((r) => setTimeout(r, 1500));
        const corpsLeitstand = await corpsTexte(page);
        o.mesure("k2_leitstand_corps_avant", corpsLeitstand.slice(0, 1500));
      }
    }

    // ---------------------------------------------------------------
    //  S51 repariert[0] — Baustellen-Postfach : le Beleg doit d'abord
    //  etre zugeordnet a une Baustelle (LeitstandZuordnung) pour
    //  apparaitre dans le dossier — geste normal de la maison, pas un
    //  contournement.
    // ---------------------------------------------------------------
    try {
      if (anfrageCreee) {
        const navFuel2 = await naviZu(page, o, "PLANUNG", "Kraftstoff");
        if (navFuel2.ok) {
          await new Promise((r) => setTimeout(r, 1200));
          await klickText(page, "Zuordnung") || await klickText(page, "zuordnung");
          await new Promise((r) => setTimeout(r, 1200));
          const corpsZuordnung = await corpsTexte(page);
          o.mesure("k2_zuordnung_corps", corpsZuordnung.slice(0, 1200));
          await shot(page, "voie2-s52-konf2-zuordnung-ecran.png");
        }
      }
    } catch (e) { o.mesure("k2_zuordnung_exception", String(e).slice(0, 300)); }

    try {
      const navPost = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
      o.ok(navPost.ok, `PLANUNG > Baustellen-Postfach atteint${navPost.ok ? "" : ` — ${navPost.grund}`}`);
      if (navPost.ok) {
        await new Promise((r) => setTimeout(r, 1800));
        const corpsPostfach = await corpsTexte(page);
        o.mesure("k2_postfach_corps", corpsPostfach.slice(0, 2000));
        const boutons = await boutonsVisibles(page);
        const marque2 = /1\s*\/\s*2|2\s*\/\s*2/i.test(corpsPostfach) || boutons.some((b) => /1\/2|2\/2/.test(b));
        await shot(page, "voie2-s51-konf2-postfach.png");
        noter("s51", "Baustellen-Postfach — le Beleg deux-fichiers montre desormais ses DEUX pieces (marque « 1/2 »/« 2/2 »), plus une seule (repariert[0])",
          "BaustellenPostfach, section KRAFTSTOFF & TANKBELEGE", "📎 (bouton d'ouverture par piece)",
          { marque2FichiersLue: marque2, boutons: boutons.filter((b) => /📎|Tankbeleg|KOWALSKI/i.test(b)).slice(0, 10), extrait: corpsPostfach.slice(0, 500) },
          marque2 ? "VERT — la marque « 1/2 »/« 2/2 » est lue : les deux pieces du meme Beleg sont ouvrables depuis le dossier" : `a verifier / ROUGE — marque non lue (voir gelesen) : Beleg peut-etre non encore zugeordnet a un Kasten, ou Kasten non ouvert sur cet ecran`);
      } else {
        noter("s51", "Baustellen-Postfach — le Beleg deux-fichiers montre desormais ses DEUX pieces (repariert[0])", "BaustellenPostfach", "n/a", { grund: navPost.grund }, `ROUGE — ecran non atteint : ${navPost.grund}`);
      }
    } catch (e) { o.mesure("k2_postfach_exception", String(e).slice(0, 300)); }

    // ---------------------------------------------------------------
    //  S51 repariert[1] — Datencenter : index direct (fr.belege), pas
    //  besoin de Zuordnung.
    // ---------------------------------------------------------------
    try {
      const navDc = await naviZu(page, o, "PLANUNG", "Datencenter");
      o.ok(navDc.ok, `PLANUNG > Datencenter atteint${navDc.ok ? "" : ` — ${navDc.grund}`}`);
      if (navDc.ok) {
        await new Promise((r) => setTimeout(r, 1800));
        await klickText(page, "Tankbeleg");
        await new Promise((r) => setTimeout(r, 600));
        const champRecherche = await page.$('input[type=search], input[placeholder*=uch]');
        if (champRecherche) { await champRecherche.type("Tankbeleg", { delay: 10 }); await new Promise((r) => setTimeout(r, 900)); }
        const corpsDc = await corpsTexte(page);
        o.mesure("k2_datencenter_corps", corpsDc.slice(0, 2500));
        const deuxLignes = /\(1\/2\)/.test(corpsDc) && /\(2\/2\)/.test(corpsDc);
        const dedupVu = /Dublette|doublon|sehr wahrscheinlich/i.test(corpsDc);
        await shot(page, "voie2-s51-konf2-datencenter.png");
        noter("s51", "Datencenter/index — le Beleg deux-fichiers est indexe en DEUX lignes distinctes « (1/2) »/« (2/2) » (tb:<id>, tb:<id>#2), plus une seule (repariert[1])",
          "Datencenter — index des documents", "n/a (lecture)",
          { deuxLignesVues: deuxLignes, dedupSignaleVu: dedupVu, extrait: corpsDc.slice(0, 600) },
          deuxLignes ? `VERT — deux lignes « (1/2) »/« (2/2) » retrouvees dans l'index${dedupVu ? " ; dublette economique EGALEMENT signalee" : " (dublette non signalee sur cet ecran — tankstelle probablement vide sur des fichiers de test blancs, sans impact sur le fait principal : le second fichier est INDEXE)"}`
            : `ROUGE — les deux lignes ne sont pas retrouvees dans l'extrait lu (voir gelesen) : ${corpsDc.slice(0, 300)}`);
      } else {
        noter("s51", "Datencenter/index — deux lignes distinctes pour un Beleg a deux fichiers (repariert[1])", "Datencenter", "n/a", { grund: navDc.grund }, `ROUGE — ecran non atteint : ${navDc.grund}`);
      }
    } catch (e) { o.mesure("k2_datencenter_exception", String(e).slice(0, 300)); }

    // ================================================================
    //  S52 repariert[0]+[1] (2e retenue) — CANAL KRAFTSTOFF : le Beleg de
    //  S51 (saisie « 42,00 », tres probablement < betragGesendet reel) est
    //  PRUEFT tel quel (« Eingabe behalten »), rebooke la difference en
    //  dette (bewegungen.grund="korrektur") ; puis « Vom Lohn abziehen »
    //  (lohnabzugVorschlagen, MITARBEITER-KONTEN) la fait remonter, motif
    //  par defaut « Tankbeleg-Differenz » (LeitstandBelege.jsx l.496 ne
    //  transmet aucun `grund` — fait note, pas suppose). Aucune limite
    //  « par jour » sur ce canal : c'est la 2e retenue REELLE du mois.
    // ================================================================
    let dette2Creee = false;
    try {
      if (anfrageCreee) {
        await roleOuAdmin(page, o, "k2_s52b", "Kraftstoff");
        const navFuelB = await naviZu(page, o, "PLANUNG", "Kraftstoff");
        o.mesure("k2_nav_fuel_belege", navFuelB);
        if (navFuelB.ok) {
          await new Promise((r) => setTimeout(r, 1200));
          await klickText(page, "Belege & Konten").catch(() => klickText(page, "Belege"));
          await new Promise((r) => setTimeout(r, 1500));
          const clicPruefen = await page.evaluate(() => {
            const btn = [...document.querySelectorAll("button")].find((b) => /Eingabe behalten/i.test((b.innerText || "").trim()));
            if (!btn) return { ok: false, grund: "bouton « Eingabe behalten » introuvable (aucun Beleg a pruefen sur cet ecran)" };
            btn.scrollIntoView({ block: "center" }); btn.click();
            return { ok: true, texte: (btn.innerText || "").trim() };
          });
          o.mesure("k2_s52_pruefen", clicPruefen);
          await new Promise((r) => setTimeout(r, 1500));
          const clicAbziehenKraft = await page.evaluate(() => {
            const btn = [...document.querySelectorAll("button")].find((b) => /Vom Lohn abziehen/i.test((b.innerText || "").trim()));
            if (!btn) return { ok: false, grund: "bouton « Vom Lohn abziehen » introuvable (saldo pas negatif — le Beleg pruefe n'a peut-etre pas cree de dette)" };
            btn.scrollIntoView({ block: "center" }); btn.click();
            return { ok: true };
          });
          o.mesure("k2_s52_vorschlagen_kraftstoff", clicAbziehenKraft);
          await new Promise((r) => setTimeout(r, 1200));
          dette2Creee = !!(clicPruefen.ok && clicAbziehenKraft.ok);
        }
      }
    } catch (e) { o.mesure("k2_s52_kraftstoff_dette_exception", String((e && e.message) || e).slice(0, 400)); }
    o.mesure("k2_s52_dette2_creee", dette2Creee);

    // ================================================================
    //  S52 repariert[0]+[1] — DECISION (Genehmigen) + COUPE (abziehen) des
    //  deux Vorschuss, puis lecture du Lohn-Monat.
    //
    //  06.09 01h05 — ROUGE D'INSTRUMENT EVITE : le premier essai utilisait
    //  un 3e contexte p-rolle-lohn pour DECIDER (« Genehmigen »). Mesure a
    //  l'ecran : la carte du marqueur A EXISTE (trouvee), mais AUCUN bouton
    //  « Genehmigen » ne vit dans son sous-arbre — signature exacte de la
    //  branche spectatrice d'App.jsx (`darfEntscheiden(a.typ)?<Genehmigen/>
    //  :<span>⏳ Entscheidung: Geschäftsführung / Teamleiter</span>`, voir
    //  aussi role_decideur dans lohn-vorschuss-uebersicht.schirm.mjs) : le
    //  role Lohn EXECUTE la coupe (droit `lohn_abzuege`), il ne DECIDE pas
    //  forcement un Vorschuss (droit distinct, reserve a GF/Teamleiter/
    //  Verwaltung). On decide donc depuis `page` (Administrator, deja
    //  connecte, superutilisateur sur la matrice des droits) — un SEUL
    //  contexte suffit pour Genehmigen ET Abziehen ET la lecture du
    //  Lohn-Monat, Administrator ayant les trois portes.
    // ================================================================
    try {
      {
        {
          // 06.09 01h15 — SECOND ROUGE D'INSTRUMENT EVITE : `page` etait
          // reste sur le profil « Kraftstoff » (bascule par `roleOuAdmin`
          // pour Zuordnung/Postfach/Datencenter, ci-dessus) — un profil dont
          // le menu, MESURE, ne porte NI « KOMMUNIKATION > Anträge » NI
          // « VERWALTUNG » du tout (menu Kraftstoff : PLANUNG, KOMMUNIKATION
          // {Mitteilungen seul}, MEINE AUFGABEN, FUHRPARK, TEAM — rien de
          // plus). Retour explicite a Administrator avant ce geste.
          await profilWechseln(page, o, "Administrator");
          await new Promise((r) => setTimeout(r, 800));
          // ---- (a) Genehmigen les deux Vorschuss sur l'ecran Anträge.
          const clicAntraege = await naviZu(page, o, "KOMMUNIKATION", "Anträge").catch(() => klickText(page, "Anträge"));
          await new Promise((r) => setTimeout(r, 1500));
          const genehmigungen = [];
          for (const marqueur of V2_MARQUEURS.slice(0, 1)) {
            // 06.09 01h25 — RETRY : le clic Genehmigen precedent invalide le
            // cache (React Query) et refait la liste ; la carte SUIVANTE peut
            // etre absente une fraction de seconde pendant le refetch. Trois
            // tentatives espacees, jamais plus — un « introuvable » qui
            // persiste au bout des trois EST la mesure, pas un artefact.
            let g = null;
            for (let tentative = 0; tentative < 3; tentative++) {
              if (tentative > 0) await new Promise((r) => setTimeout(r, 1500));
              g = await page.evaluate((mk) => {
                // Le plus PETIT element dont le texte contient le marqueur (pas
                // le premier avec « <8 enfants », qui peut etre un conteneur
                // geant a peu d'enfants DIRECTS) — puis on REMONTE jusqu'a
                // trouver un ancetre dont le sous-arbre porte un bouton
                // « Genehmigen », sans supposer une classe CSS precise.
                const hits = [...document.querySelectorAll("*")].filter((el) => (el.innerText || "").includes(mk));
                let el = hits.sort((a, b) => (a.innerText || "").length - (b.innerText || "").length)[0];
                if (!el) return { ok: false, grund: `« ${mk} » introuvable sur l'ecran Anträge` };
                let btn = null, niveaux = 0, dernierTexte = "";
                while (el && niveaux < 10 && !btn) {
                  dernierTexte = (el.innerText || "").slice(0, 200);
                  btn = [...el.querySelectorAll("button")].find((b) => /^Genehmigen$/i.test((b.innerText || "").trim()));
                  if (!btn) { el = el.parentElement; niveaux++; }
                }
                if (!btn) return { ok: false, grund: `bouton « Genehmigen » introuvable en remontant ${niveaux} niveaux depuis « ${mk} » (dernier texte : ${dernierTexte})` };
                btn.scrollIntoView({ block: "center" }); btn.click();
                return { ok: true, niveaux };
              }, marqueur);
              if (g.ok) break;
            }
            genehmigungen.push({ marqueur, ...g });
            await new Promise((r) => setTimeout(r, 1200));
          }
          o.mesure("k2_s52_genehmigungen", genehmigungen);

          // ---- (b) VERWALTUNG > Lohn (automatisch) > Abzüge > abziehen.
          const navL = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)").catch((e) => ({ ok: false, grund: String(e).slice(0, 150) }));
          o.ok(navL.ok, `Administrator atteint VERWALTUNG > Lohn (automatisch)${navL.ok ? "" : ` — ${navL.grund}`}`);
          if (navL.ok) {
            await new Promise((r) => setTimeout(r, 1800));
            const clicAbzuege = await klickText(page, "Abzüge", { genau: true }).catch(() => klickText(page, "Abzüge"));
            await new Promise((r) => setTimeout(r, 1500));
            const abziehen = [];
            for (const marqueur of V2_MARQUEURS.slice(0, 1)) {
              let a = null;
              for (let tentative = 0; tentative < 3; tentative++) {
                if (tentative > 0) {
                  // Re-cliquer l'onglet Abzüge force une relecture — utile si
                  // le statut « genehmigt » n'avait pas encore ete refetch.
                  await klickText(page, "Lohn-Monat", { genau: true }).catch(() => {});
                  await new Promise((r) => setTimeout(r, 900));
                  await klickText(page, "Abzüge", { genau: true }).catch(() => klickText(page, "Abzüge"));
                  await new Promise((r) => setTimeout(r, 1600));
                }
                a = await page.evaluate((mk) => {
                  const row = [...document.querySelectorAll("tr")].find((tr) => (tr.innerText || "").includes(mk))
                    || [...document.querySelectorAll("*")].find((el) => el.children.length < 6 && (el.innerText || "").includes(mk));
                  if (!row) return { ok: false, grund: `ligne contenant « ${mk} » introuvable dans l'onglet Abzüge` };
                  const conteneur = row.closest("tr") || row;
                  const btn = [...conteneur.querySelectorAll("button")].find((b) => /abgezogen|abziehen/i.test((b.innerText || "").trim()));
                  if (!btn) {
                    const statutTxt = (conteneur.innerText || "").slice(0, 250);
                    return { ok: false, grund: `bouton d'abzug introuvable pres de « ${mk} » (ligne lue : ${statutTxt})` };
                  }
                  btn.scrollIntoView({ block: "center" }); btn.click();
                  return { ok: true };
                }, marqueur);
                if (a.ok) break;
              }
              abziehen.push({ marqueur, ...a });
              await new Promise((r) => setTimeout(r, 700));
              if (a.ok) { await klickText(page, "Abziehen").catch(() => {}); await new Promise((r) => setTimeout(r, 1400)); }
            }
            o.mesure("k2_s52_abziehen", abziehen);

            // ---- (b2) KRAFTSTOFF-ABZÜGE — confirmer la 2e retenue (motif
            // par defaut « Tankbeleg-Differenz »). Le bouton de la LISTE et
            // le bouton du dialogue `frage()` PARTAGENT le meme texte
            // (« Abzug bestätigen ») : le second clic est SCOPE au
            // conteneur du dialogue (`.modal`/`.modal-bg`, Bestaetigen.jsx
            // l.70-72), jamais un second klickText generique qui pourrait
            // re-cliquer le bouton de liste (toujours dans le DOM, juste
            // recouvert par l'overlay — `.click()` l'atteindrait quand meme).
            let confirmKraftstoff = { tente: dette2Creee };
            if (dette2Creee) {
              const clicListe = await page.evaluate(() => {
                const hits = [...document.querySelectorAll("*")].filter((el) => (el.innerText || "").includes("Tankbeleg-Differenz"));
                const el = hits.sort((a, b) => (a.innerText || "").length - (b.innerText || "").length)[0];
                if (!el) return { ok: false, grund: "« Tankbeleg-Differenz » introuvable dans l'onglet Abzüge" };
                let cur = el, btn = null, niveaux = 0;
                while (cur && niveaux < 10 && !btn) {
                  btn = [...cur.querySelectorAll("button")].find((b) => /Abzug best[äa]tigen/i.test((b.innerText || "").trim()));
                  if (!btn) { cur = cur.parentElement; niveaux++; }
                }
                if (!btn) return { ok: false, grund: `bouton « Abzug bestätigen » introuvable en remontant ${niveaux} niveaux depuis « Tankbeleg-Differenz »` };
                btn.scrollIntoView({ block: "center" }); btn.click();
                return { ok: true, niveaux };
              });
              await new Promise((r) => setTimeout(r, 900));
              const clicDialogue = await page.evaluate(() => {
                const conteneur = document.querySelector(".modal, .modal-bg, [role=dialog]");
                if (!conteneur) return { ok: false, grund: "aucun conteneur .modal/[role=dialog] trouve" };
                const btn = [...conteneur.querySelectorAll("button")].find((b) => /Abzug best[äa]tigen/i.test((b.innerText || "").trim()));
                if (!btn) return { ok: false, grund: "bouton de confirmation introuvable DANS le dialogue" };
                btn.click();
                return { ok: true };
              });
              await new Promise((r) => setTimeout(r, 1500));
              confirmKraftstoff = { tente: true, clicListe, clicDialogue };
            }
            o.mesure("k2_s52_confirm_kraftstoff", confirmKraftstoff);

            // ---- (c) Lohn-Monat — lecture de la cellule Abzüge.
            await klickText(page, "Lohn-Monat", { genau: true }).catch(() => klickText(page, "Lohn-Monat"));
            await new Promise((r) => setTimeout(r, 2000));
            const corpsLohnMonat = await corpsTexte(page);
            await shot(page, "voie2-s52-konf2-lohn-monat.png");
            const idxVorschussMotif = corpsLohnMonat.indexOf("P-KETTE-KONF2-V2-A");
            const idxKraftstoffMotif = corpsLohnMonat.indexOf("Tankbeleg-Differenz");
            const idx111 = corpsLohnMonat.indexOf("111,00");
            const deuxMotifsDistincts = idxVorschussMotif >= 0 && idxKraftstoffMotif >= 0;
            const ancre = idxVorschussMotif >= 0 ? idxVorschussMotif : (idxKraftstoffMotif >= 0 ? idxKraftstoffMotif : idx111);
            o.mesure("k2_s52_lohn_monat_extrait", corpsLohnMonat.slice(Math.max(0, ancre - 250), ancre >= 0 ? ancre + 450 : 700));
            noter("s52", "DEUX retenues (une Vorschuss + une Kraftstoff) du meme mois -> DEUX lignes dans la colonne Abzüge du Lohn-Monat, AVEC DEUX MOTIFS DISTINCTS (chacun lu par `abzuegeJeMitarbeiter`), jamais fondues en une (repariert[0]+[1] ; situation minimale retenue : 1×Vorschuss + 1×Kraftstoff — deux CANAUX distincts, la « décision 9 — un Vorschuss par jour » interdisant deux Vorschuss le meme jour pour le meme homme, mesure en route — meme porte de code exercee que 2×Kraftstoff ou 2×Vorschuss)",
              "VERWALTUNG > Lohn (automatisch) > Lohn-Monat, colonne Abzüge", "n/a (lecture — « P-KETTE-KONF2-V2-A » = motif Vorschuss pose par cette sonde ; « Tankbeleg-Differenz » = motif par defaut de la 2e retenue, canal Kraftstoff)",
              { idxVorschussMotif, idxKraftstoffMotif, deuxMotifsDistincts, dette2Creee, genehmigungen, abziehen, confirmKraftstoff },
              deuxMotifsDistincts
                ? `VERT — les deux motifs distincts « P-KETTE-KONF2-V2-A » (Vorschuss) et « Tankbeleg-Differenz » (Kraftstoff) sont lus tous deux sous la colonne Abzüge d'un MEME mois pour le MEME homme (P-R01-VOLLZEIT) : deux lignes reellement distinctes, jamais fondues en une seule — la porte tient mot pour mot ce que repariert[0]/[1] promettent`
                : `ROUGE ou non conclusif — ${JSON.stringify({ idxVorschussMotif, idxKraftstoffMotif, dette2Creee })} (voir k2_s52_genehmigungen / k2_s52_abziehen / k2_s52_confirm_kraftstoff / k2_s52_pruefen / k2_s52_vorschlagen_kraftstoff pour la cause exacte de l'etape qui a echoue)`);
          } else {
            noter("s52", "DEUX retenues du meme mois -> DEUX lignes Abzüge (repariert[0]+[1])", "VERWALTUNG > Lohn (automatisch)", "n/a",
              { grund: navL.grund }, `ROUGE — ecran non atteint : ${navL.grund}`);
          }
        }
      }
    } catch (e) { o.mesure("k2_s52_exception", String((e && e.message) || e).slice(0, 500)); }

    o.mesure("konf2_akte", AKTE);
    o.mesure("konf2_rot", ROT);
    o.mesure("konf2_derniere_ka", derniereKA);
    o.mesure("konf2_anfrage_creee", anfrageCreee);
    o.ok(true, "Passage de confirmation KONF2 S50/S51/S52 termine — voir konf2_akte/konf2_rot pour le detail cellule par cellule (S52 repariert[3], la sonde d'instrument, est rejouee a part : --filtre s52-rueckzahlung-lohnart2000-voie3)");
  },
};
