// ============================================================
//  VT2609 · rz-master-tabellen-bereitschaft — LA BASCULE VERS LES TABLES,
//  MESURÉE DANS L'APP AVANT D'ÊTRE FAITE.
//
//  12.09.2026, ordre de le propriétaire : « il faut que chaque processus ait sa propre
//  table, il ne doit plus y avoir de problème de collision », puis « commence
//  la vérification dans l'app et sur la console des tables », puis « et ensuite
//  corriger ».
//
//  CE QUE LA CONSOLE A DÉJÀ DIT, et qui rend cette recette nécessaire : les
//  dix-neuf domaines du staging et les huit de la production lisent TOUS le
//  magasin unique (`app_config.read_from` = « kv » partout). Les soixante-sept
//  tables existent donc sans rien porter, non parce qu'un miroir serait cassé,
//  mais parce qu'aucun domaine n'est basculé. La console ne peut pas aller plus
//  loin : la préparation se calcule côté serveur, par la fonction `konfig`, et
//  seule une session d'app la possède.
//
//  CE QUE CETTE RECETTE MESURE, ET NE FAIT PAS. Par défaut elle NE BASCULE
//  RIEN : elle ouvre System-Health sous le master, demande la préparation, et
//  lit le verdict EFFECTIF de chaque domaine — celui de l'écran, qui croise le
//  contrôle serveur avec la présence du rôle dans le jeton. Deux domaines n'ont
//  pas besoin de ce rôle (notifications et chat, identité seule) ; les autres
//  rendraient des listes VIDES sans lui, et c'est exactement le piège que la
//  mesure doit voir AVANT la bascule, jamais après.
//
//  POUR BASCULER, il faut le demander explicitement :
//    JOSAN_V10_DOMAENE=chat JOSAN_V10_BASCULE=tables
//  La bascule vaut pour TOUTE l'équipe. Le retour au KV est immédiat et se
//  demande de la même façon (`JOSAN_V10_BASCULE=kv`).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const DOMAENE = process.env.JOSAN_V10_DOMAENE || "chat";
const BASCULE = process.env.JOSAN_V10_BASCULE || "";   // "" = lecture seule
// 12.09.2026 — L'APP SAIT DÉJÀ REMPLIR SES TABLES. La carte « Synchronisation »
// porte un bouton « Tables aus KV befüllen (Phase 1+2) » : c'est le chemin
// prévu pour qu'une table cesse d'être un décor. La console avait mesuré le
// vide ; elle ne pouvait pas voir ce bouton. Il ne se presse que si on le
// demande — remplir des tables est une écriture, jamais un effet de bord d'une
// mesure.
const BACKFILL = process.env.JOSAN_V10_BACKFILL === "1";

/** Le tableau de bord du commutateur, lu tel que l'écran le rend. */
const LIRE = () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const zeilen = [...document.querySelectorAll(".dg-mono-z")].map((x) => n(x.innerText));
  const bereit = {};
  for (const z of zeilen) {
    if (!/[✅⛔]\s*\w+( · |$)/.test(z)) continue;
    for (const m of z.matchAll(/([✅⛔])\s*([a-z_]+)/g)) bereit[m[2]] = m[1] === "✅";
  }
  const jeton = zeilen.find((z) => /Token/.test(z)) || "";
  const commutateurs = [...document.querySelectorAll(".dg-bereit")].map((x) => {
    const nom = n((x.querySelector(".dg-mono-k") || {}).innerText);
    const boutons = [...x.querySelectorAll("button")].map((b) => ({ texte: n(b.innerText), actif: b.className.includes("dg-an") }));
    return { nom, boutons, aktiv: (boutons.find((b) => b.actif) || {}).texte || "—" };
  });
  return { bereit, jeton, commutateurs, zeilen: zeilen.slice(0, 8) };
};

/** Clique un bouton dont le texte contient `mot`, N'IMPORTE OÙ dans la page.
 *  12.09.2026 — première passe ROUGE : je cherchais dans `.dg-tools`, et les
 *  deux boutons n'y étaient pas. Chercher dans une seule racine fait croire à
 *  une absence quand il ne s'agit que d'un emplacement. En cas d'échec, la
 *  fonction rend la LISTE des boutons vus : un manque qui se nomme se répare,
 *  un manque muet se redevine à chaque passe. */
const cliquer = (page, mot) => page.evaluate(({ mot }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tous = [...document.querySelectorAll("button")];
  const b = tous.find((x) => n(x.innerText).includes(mot) && !x.disabled);
  if (!b) return { ok: false, vus: tous.map((x) => n(x.innerText)).filter(Boolean).slice(0, 40) };
  b.scrollIntoView({ block: "center" }); b.click();
  return { ok: true, texte: n(b.innerText) };
}, { mot });

/** Répond « oui » à la boîte de confirmation de la maison (Bestaetigen.jsx).
 *  12.09.2026 — LE CLIC NE SUFFIT PAS, ET LE SILENCE L'A PROUVÉ. La première
 *  passe a pressé « Tables aus KV befüllen », la recette a attendu deux
 *  minutes, rien n'est venu, et la console a confirmé : un seul compte relié
 *  sur quarante-cinq, tables inchangées. Le bouton n'exécute rien : il OUVRE
 *  une boîte (`frage`) dont personne n'a répondu. Un geste qui s'arrête sur
 *  une question ne rend ni erreur ni compte — il ne se voit qu'en mesurant son
 *  EFFET, jamais son clic. */
const confirmer = async (page, motOk) => {
  // Certaines boîtes exigent qu'on TAPE un mot avant d'ouvrir leur bouton
  // (Bestaetigen.jsx, champ `wort`) : c'est le cas de la bascule d'un domaine,
  // qui vaut pour toute l'équipe. On le tape comme un humain — la valeur posée
  // à la main ne déclencherait pas React et le bouton resterait fermé.
  const mot = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .frage-lbl b");
    return b ? (b.textContent || "").trim() : "";
  });
  if (mot) {
    const champ = await page.$(".modal.frage-box input.frage-voll");
    if (!champ) return { ok: false, grund: `la boîte demande le mot « ${mot} » et n'offre aucun champ` };
    await champ.click();
    await champ.type(mot, { delay: 20 });
  }
  return page.evaluate(({ motOk }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const boite = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg");
    if (!boite) return { ok: false, grund: "aucune boîte de confirmation ouverte" };
    const b = [...boite.querySelectorAll("button")].find((x) => !x.disabled
      && (n(x.innerText).includes(motOk) || x.className.includes("btn-prim")));
    if (!b) return { ok: false, grund: "la boîte est là, sans bouton de validation actif",
      vus: [...boite.querySelectorAll("button")].map((x) => ({ t: n(x.innerText), off: x.disabled })) };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true, texte: n(b.innerText) };
  }, { motOk });
};

/** Déplie toutes les cartes repliées : une carte fermée n'a pas de boutons. */
const deplierTout = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  let ouverts = 0;
  for (const h of document.querySelectorAll(".kf-item-h, .sec-h, summary, [aria-expanded='false']")) {
    const t = n(h.innerText);
    if (!/SYSTEM|BACKEND|Lese|Umschalter|Health|Tabellen|Quelle/i.test(t)) continue;
    try { h.click(); ouverts++; } catch { /* un en-tête qui ne s'ouvre pas se dira par l'absence du bouton */ }
  }
  return ouverts;
});

export const probe = {
  nom: "rz-master-tabellen-bereitschaft",
  braucht: "sitzung",
  origine: "12.09.2026 · System-Health → Lese-Umschalter : la préparation de chaque domaine, lue dans l'app (la console ne peut pas la calculer)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectée${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le rôle master est actif (le groupe SYSTEM n'existe que pour lui)");

    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.mesure("navigation", nav);
    o.ok(nav.ok, `l'écran « System-Health » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(3000);

    // Les deux boutons de la carte : le commutateur, puis la préparation.
    if (BACKFILL) {
      const bf = await cliquer(page, "Tables aus KV");
      o.mesure("clic_backfill", bf);
      o.ok(bf.ok, `le bouton « Tables aus KV befüllen » se clique${bf.ok ? "" : ` — boutons vus : ${JSON.stringify(bf.vus)}`}`);
      if (bf.ok) {
        await o.attendre(1200);
        const oui = await confirmer(page, "Befüllen");
        o.mesure("confirmation_backfill", oui);
        o.ok(oui.ok, `la boîte « Tables aus dem KV befüllen ? » est répondue${oui.ok ? "" : ` — ${oui.grund}`}`);
        if (!oui.ok) return;
      }
      if (bf.ok) {
        // Le remplissage parle par une ligne « ✓ … » sous le bouton ; on lui
        // laisse le temps, puis on relit ce qu'il DIT avoir écrit.
        for (let i = 0; i < 24; i++) {
          await o.attendre(5000);
          const t = await page.evaluate(() => [...document.querySelectorAll(".fns.dg-mono")].map((x) => x.innerText.replace(/\s+/g, " ").trim()).find((x) => x.startsWith("✓")) || "");
          if (t) { o.mesure("backfill_resultat", t); o.ok(true, `le remplissage rend son compte : ${t.slice(0, 200)}`); break; }
          if (i === 23) o.ok(false, "le remplissage n'a rendu aucun compte en deux minutes");
        }
      }
    }
    const deplies = await deplierTout(page);
    o.mesure("cartes_depliees", deplies);
    await o.attendre(1500);
    const vu = await cliquer(page, "Lese-Umschalter");
    o.mesure("clic_umschalter", vu);
    o.ok(vu.ok, `le bouton « Lese-Umschalter (Team) anzeigen » existe et se clique${vu.ok ? "" : ` — boutons vus : ${JSON.stringify(vu.vus)}`}`);
    await o.attendre(2500);
    const pruef = await cliquer(page, "Bereitschaft");
    o.mesure("clic_bereitschaft", pruef);
    o.ok(pruef.ok, `le bouton « Bereitschaft prüfen » existe et se clique${pruef.ok ? "" : ` — boutons vus : ${JSON.stringify(pruef.vus)}`}`);
    await o.attendre(6000);

    const lu = await page.evaluate(LIRE);
    o.mesure("bereitschaft", lu);
    o.ok(Object.keys(lu.bereit).length > 0,
      `la préparation se relit pour ${Object.keys(lu.bereit).length} domaine(s) : ${Object.entries(lu.bereit).map(([d, k]) => `${k ? "prêt" : "PAS prêt"} ${d}`).join(" · ") || "aucun"}`);
    o.ok(lu.commutateurs.length > 0,
      `le commutateur offre ${lu.commutateurs.length} domaine(s) : ${lu.commutateurs.map((c) => `${c.nom}=${c.aktiv}`).join(" · ")}`);

    // LE JETON DÉCIDE POUR TOUS SAUF DEUX. Sans le claim `user_role`, un
    // domaine qui dépend d'un rôle rendrait des listes vides une fois basculé :
    // ce serait un écran vide pris pour une bascule réussie.
    const sansRole = DOMAENE === "notifications" || DOMAENE === "chat";
    o.mesure("jeton", lu.jeton);
    o.ok(sansRole || /✅/.test(lu.jeton),
      `le jeton porte le rôle v2${sansRole ? " (inutile pour « " + DOMAENE + " », identité seule)" : ""} — lu : ${lu.jeton || "rien"}`);

    const pret = lu.bereit[DOMAENE] === true && (sansRole || /✅/.test(lu.jeton));
    o.ok(pret, `le domaine « ${DOMAENE} » est PRÊT à basculer selon l'écran`);

    if (!BASCULE) {
      o.mesure("bascule", "aucune — lecture seule (poser JOSAN_V10_BASCULE=tables|kv pour agir)");
      o.ok(true, "aucune bascule demandée : cette passe ne fait que mesurer");
      return;
    }
    if (!pret && BASCULE === "tables") {
      o.ok(false, `bascule REFUSÉE par la recette : « ${DOMAENE} » n'est pas prêt, et basculer viderait les écrans de l'équipe`);
      return;
    }

    const ligne = lu.commutateurs.find((c) => c.nom === DOMAENE);
    o.ok(!!ligne, `le commutateur porte une ligne pour « ${DOMAENE} »`);
    if (!ligne) return;
    const mot = BASCULE === "tables" ? "Tables" : "KV";
    const clique = await page.evaluate(({ dom, mot }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const x = [...document.querySelectorAll(".dg-bereit")].find((y) => n((y.querySelector(".dg-mono-k") || {}).innerText) === dom);
      if (!x) return false;
      const b = [...x.querySelectorAll("button")].find((y) => n(y.innerText).includes(mot) && !y.disabled);
      if (!b) return false;
      b.scrollIntoView({ block: "center" }); b.click(); return true;
    }, { dom: DOMAENE, mot });
    o.ok(clique, `le bouton « ${mot} » de « ${DOMAENE} » se clique`);
    if (!clique) return;
    await o.attendre(1200);
    // Deux boîtes peuvent s'enchaîner : l'avertissement « ce domaine n'est pas
    // prêt », puis la confirmation d'équipe avec son mot à taper.
    for (let i = 0; i < 2; i++) {
      const rep = await confirmer(page, "Umstellen");
      o.mesure(`confirmation_bascule_${i}`, rep);
      if (!rep.ok) { if (i === 0) o.ok(false, `la boîte de bascule n'est pas répondue — ${rep.grund}`); break; }
      await o.attendre(1500);
    }
    await o.attendre(3000);
    const apres = await page.evaluate(LIRE);
    o.mesure("apres_bascule", apres);
    const ligneApres = apres.commutateurs.find((c) => c.nom === DOMAENE);
    const attendu = BASCULE === "tables" ? "Tables" : "KV";
    o.ok(!!ligneApres && ligneApres.aktiv.includes(attendu),
      `l'écran relit « ${DOMAENE} » sur ${attendu}${ligneApres ? ` — lu : ${ligneApres.aktiv}` : " — ligne introuvable"}`);
  },
};
