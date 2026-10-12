// ============================================================
//  PROUVER À L'ÉCRAN QUE LA PORTE D'UN P5 OUVRE VRAIMENT (porte 3).
//
//  L'ouverture vient maintenant du registre que l'app tient elle-même
//  (src/diagnose/schirme-nach-abbildung.json, via p5-ouverture.mjs) : la vue
//  hôte, les ancres de la porte, le chemin en clair, et — ce qui change tout
//  pour la preuve — LES ANCRES DU PANNEAU LUI-MÊME (`anker` du registre).
//
//  LE CRITÈRE DE PREUVE, et pourquoi celui-là. Mes deux premiers critères ont
//  menti. « Le DOM a grandi » : deux ancres différentes de la coque donnaient
//  le même delta, je mesurais la même chose deux fois. « Une ancre contenant un
//  mot de l'id apparaît » : un mot ne désigne personne, et `telefon-hochformat-
//  474` n'a aucune ancre qui porte son nom alors que c'est un vrai écran — ses
//  ancres s'appellent `dispo.*`. Le critère qui tient est NOMMÉ par le registre :
//  une des ancres PROPRES du panneau apparaît, et elle n'était pas là avant.
//
//  UNE PORTE EST UNE CHAÎNE, pas un clic. Le registre donne plusieurs ancres
//  par porte (`df-volet`, `df-volet-board`, `df-volet-zeit`) : ce sont les pas
//  successifs. On les joue dans l'ordre, chacun s'il est là, et on regarde à la
//  fin. Un P5 à plusieurs portes essaie la deuxième si la première échoue.
//
//  LA CAUSE D'UN ÉCHEC SE DISTINGUE. Un volet qui ne s'ouvre pas parce que la
//  semaine est VIDE n'est pas un volet cassé : le relevé dit combien de lignes
//  l'hôte a rendues, et un hôte vide est nommé comme tel. (Relevé de M7 :
//  `plan:index: []` dans le monde du 26.11 — aucune semaine. Si c'est encore
//  vrai, les panneaux du Wochenplan ne peuvent pas être rendus, et c'est la
//  cause, pas l'ancre.)
//
//  LECTURE SEULE : la garde abandonne toute écriture vers la base. Un clic peut
//  malgré tout agir dans la page, donc on revient à l'hôte après chaque essai.
//
//   node scripts/v10/lauf4/harmonie/p5-verifier-ouverture.mjs \
//        --base http://lauf4.staging.localhost:4609 --profil einsatzleiter \
//        [--tag 2026-11-26] [--uhr 2026-11-26] [--seulement id1,id2] [--ecrire]
// ============================================================
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const E = pathToFileURL(join(W, "scripts/v10/lauf4/ecran")).href;
const seite = await import(E + "/seite.mjs");
const { uhrQuelle, versatzFuer } = await import(E + "/uhr.mjs");

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://lauf4.staging.localhost:4609");
const PROFIL = arg("--profil", "einsatzleiter");
const TAG = arg("--tag", "2026-11-26");
// LA SEMAINE ET L'HEURE SONT DEUX CHOSES. La porte 3 demande si l'ancre ouvre
// le panneau, pas si la campagne est au bon jour : pour qu'un volet du
// Wochenplan ait quelque chose à ouvrir, il faut une semaine QUI PORTE des
// chantiers, et le monde du 26.11 n'en a aucune (plan:index vide, relevé M7 ;
// KW42, le 12.10, en porte). On va donc chercher la semaine là où elle est, et
// l'heure reste réglable à part pour que rien ne soit confondu.
const UHR = arg("--uhr", TAG);
const SEULEMENT = (arg("--seulement", "") || "").split(",").filter(Boolean);
const ECRIRE = process.argv.includes("--ecrire");
const FICHIER = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/P5-A-OUVRIR.json");
const ETATS = "C:/Users/wilfr/JosanV10/lauf4-state";
// Les trois P5 de la coque portent sicht « * » : ils sont sur CHAQUE écran, donc
// n'importe quel hôte fait l'affaire. On en nomme un, et on le dit.
const HOTE_POUR_ETOILE = "plan";

const d = JSON.parse(readFileSync(FICHIER, "utf8"));
let aVerifier = (d.schirme || []).filter((s) => s.ouverture && s.ouverture.hote);
if (SEULEMENT.length) aVerifier = aVerifier.filter((s) => SEULEMENT.includes(s.id));
console.log(`### PROUVER L OUVERTURE · ${aVerifier.length} P5 · profil ${PROFIL} · semaine du ${TAG} · horloge au ${UHR} · ${BASE}\n`);

/** Les ancres propres du panneau presentes dans la page, en un aller-retour. */
const siennes = (page, liste) => page.evaluate((l) => {
  const toutes = new Set([...document.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")));
  return l.filter((a) => toutes.has(a));
}, liste);

/** De quoi dire si l hote a rendu quelque chose, ou s il est vide. */
const etatDeLHote = (page) => page.evaluate(() => ({
  elements: document.querySelectorAll("*").length,
  ancres: document.querySelectorAll("[data-anker]").length,
  chemin: location.pathname,
  // Un ecran qui dit « Wird geladen » n est pas un sol vide : on le nomme.
  wirdGeladen: /wird geladen/i.test(document.body.innerText.slice(0, 4000)),
  lignesDuPlan: document.querySelectorAll('[data-anker^="wochenplan."]').length,
  texte: document.body.innerText.replace(/\s+/g, " ").trim().length,
}));

let nav = null;
const compte = {};
try {
  nav = await chromium.launch({ channel: "chrome", headless: true });
  const ctx = await nav.newContext({ storageState: `${ETATS}/p-rolle-${PROFIL}.json`, viewport: { width: 1600, height: 1000 }, locale: "de-DE" });
  // JAMAIS page.clock : il fausse Date pour supabase-js aussi, et la session
  // part en boucle de rafraichissement (vecu le 10.09).
  await ctx.addInitScript(uhrQuelle(versatzFuer(UHR + "T05:40")));
  await ctx.addInitScript(seite.TOAST_QUELLE);
  await ctx.route("**/*", async (route) => {
    const r = route.request();
    const sans = r.url().replace(/\?.*/, "");
    if (r.method() === "GET" || r.method() === "HEAD" || !/supabase\.co/.test(r.url())) return route.continue();
    // Les lectures de PostgREST passent en POST : on NOMME les lectures
    // permises, on ne trie pas par methode.
    if (/\/auth\/v1\/|\/rpc\/[a-z_]*lesen$/.test(sans)) return route.continue();
    return route.abort("blockedbyclient");
  });
  const page = await ctx.newPage();
  const pose = await seite.ankommen(page, BASE, "/", { timeoutMs: 90000 });
  if (!pose.ok) throw new Error("la maison ne se pose pas : " + pose.grund);

  for (const s of aVerifier) {
    const essais = s.ouverture.portes && s.ouverture.portes.length
      ? s.ouverture.portes
      : [{ sicht: s.ouverture.hote, anker: s.ouverture.anker_alle || [s.ouverture.anker], weg: s.ouverture.chemin }];
    const propres = (s.ouverture.ancres_du_panneau || []).filter(Boolean);
    let gagne = null;
    const journal = [];

    for (const [i, porte] of essais.entries()) {
      const hote = porte.sicht === "*" ? HOTE_POUR_ETOILE : porte.sicht;
      let adr;
      try { adr = seite.schirmAdresse(hote, TAG); } catch (e) { journal.push({ porte: i + 1, hote, echec: "hote illisible : " + e.message }); continue; }
      if (!(await page.evaluate(seite.menueHatInDerSeite, adr.view || hote))) {
        journal.push({ porte: i + 1, hote, echec: `l hote n est pas au menu de ${PROFIL}` });
        continue;
      }
      await seite.navigieren(page, adr.pfad).catch(() => {});
      await page.waitForTimeout(2200);
      await page.evaluate(() => { for (const x of document.querySelectorAll("details:not([open])")) x.open = true; });
      const avant = await etatDeLHote(page);
      const avantSiennes = propres.length ? await siennes(page, propres) : [];

      // LA CHAÎNE : les ancres de la porte, dans l ordre, chacune si elle est la.
      const pas = [];
      for (const a of porte.anker || []) {
        const loc = page.locator(seite.ankerSelektor(a));
        const n = await loc.count().catch(() => 0);
        if (!n) { pas.push({ anker: a, fait: false, pourquoi: "absente de l hote" }); continue; }
        const ok = await loc.first().click({ timeout: 4000 }).then(() => true).catch(() => false);
        await page.waitForTimeout(1200);
        pas.push({ anker: a, fait: ok, pourquoi: ok ? "cliquee" : "presente mais le clic n a pas pris" });
      }
      const apres = await etatDeLHote(page);
      const apresSiennes = propres.length ? await siennes(page, propres) : [];
      const nouvelles = apresSiennes.filter((a) => !avantSiennes.includes(a));
      const deja = avantSiennes.length > 0;
      // Faute d ancres propres au registre, le critere faiblit et on le dit.
      const aGrandi = apres.ancres > avant.ancres + 1 || apres.elements > avant.elements + 3;
      const ouvert = propres.length ? nouvelles.length > 0 : aGrandi;

      journal.push({
        porte: i + 1, hote, chemin: porte.weg || null, pas,
        hote_rendu: { elements: avant.elements, ancres: avant.ancres, texte: avant.texte, lignes_du_plan: avant.lignesDuPlan, wird_geladen: avant.wirdGeladen },
        ancres_propres_avant: avantSiennes, ancres_propres_apres: apresSiennes, nouvelles,
        critere: propres.length ? "une ancre PROPRE du panneau (nommee par le registre) apparait" : "AUCUNE ancre propre au registre : critere faible, le DOM grandit",
        verdict: ouvert ? "OUVERT" : deja ? "ses ancres etaient DEJA la avant le geste : le panneau est rendu d office, pas ouvert par ce pas" : "rien de lui n est apparu",
      });
      if (ouvert) { gagne = i + 1; break; }
    }

    const dernier = journal[journal.length - 1] || {};
    s.ouverture.mesuree_a_l_ecran = gagne != null;
    s.ouverture.porte_qui_ouvre = gagne;
    s.ouverture.preuve = journal;
    // La cause d un echec, nommee et non devinee.
    s.ouverture.cause_si_echec = gagne != null ? null
      : journal.every((j) => j.echec) ? journal[0].echec
      : (dernier.hote_rendu && dernier.hote_rendu.lignes_du_plan === 0 && /plan/.test(String(dernier.hote))) ? "l hote « plan » n a rendu AUCUNE ligne de Wochenplan : la semaine est vide, donc le volet n a rien a ouvrir. La cause est le monde, pas l ancre (releve M7 : plan:index vide dans le monde du 26.11)."
      : (dernier.hote_rendu && dernier.hote_rendu.wird_geladen) ? "l hote disait encore « Wird geladen » : ce n est pas un sol vide, c est un sol pas encore pose"
      : dernier.verdict || "inconnu";
    const cle = gagne != null ? "PROUVE" : journal.every((j) => j.echec) ? "hote_inaccessible" : "pas_ouvert";
    compte[cle] = (compte[cle] || 0) + 1;
    console.log(`  ${gagne != null ? "✔" : "✗"} ${s.id.padEnd(28)} ${gagne != null ? "porte " + gagne + " : " + (dernier.nouvelles || []).join(", ") : String(s.ouverture.cause_si_echec).slice(0, 84)}`);

    await seite.navigieren(page, "/").catch(() => {});
    await page.waitForTimeout(800);
  }
} finally {
  if (nav) await nav.close();
  console.log("\nBILAN : " + JSON.stringify(compte));
  const mes = (d.schirme || []).filter((s) => s.ouverture && s.ouverture.mesuree_a_l_ecran).length;
  d.porte_3 = { ...(d.porte_3 || {}), mesurees_a_l_ecran: mes, verifie_le: new Date().toISOString().slice(0, 10), verifie_sur: BASE, profil_du_verificateur: PROFIL, semaine_du_verificateur: TAG, horloge_du_verificateur: UHR };
  if (ECRIRE) { writeFileSync(FICHIER, JSON.stringify(d, null, 1) + "\n", "utf8"); console.log("P5-A-OUVRIR.json reecrit · ouvertures PROUVEES : " + mes); }
}
