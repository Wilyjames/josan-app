// ============================================================
//  04.09.2026 — RONDE 8 (mesureur) · R01 / K-1541 · n°429, PART D'ECRAN.
//
//  CE QUE CETTE SONDE REPREND, MOT POUR MOT DE K-1541 : le banc machine
//  (src/lib/__tests__/n429-ein-feld-geaendert-zwei-schluessel-geschrieben
//  .test.js, assertion (8)) tient deja que `stammdatenSchreiben` sous
//  `drole:"verwaltung"` ecrit le blob ENTIER meme apres un refus d'ecriture
//  reussi puis repris — MAIS un banc n'est pas un navigateur. Le risque
//  nomme par K-1541 : `lohnsaetze.js:190` elide desormais l'ecriture du
//  blob quand il est identique au dernier connu — une elision a tort
//  ferait DISPARAITRE EN SILENCE l'ajout d'un salarie.
//
//  GESTE : ecran Stammdaten (groupe VERWALTUNG), role Verwaltung actif,
//  clic « + Mitarbeiter », le nom pose = un semis P-* (jamais un des 69
//  reels), reload FRANC (page.goto, jamais un simple attend), lecture
//  que le nouveau salarie EST LA. Le sol se rend en le supprimant, sonde
//  a nouveau apres reload que la suppression tient.
//
//  PORTEE, DECLAREE ICI PLUTOT QUE SUPPOSEE : `--serveur` sert le build
//  LOCAL (jamais la production — interdiction de reseau en ecriture vers
//  la production faite au mesureur). Le compte connecte par le coffre
//  DPAPI est celui du proprietaire de la maison ; SI son `droles` en
//  base ne porte pas "verwaltung", la tuile est absente et la sonde le
//  DIT — ce n'est pas un defaut de l'app, c'est un manque de donnees de
//  campagne (`entscheidung_wilfrid` : un compte de test verwaltung).
// ============================================================
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const SEMIS = `P-M8-${Date.now().toString(36)}`;

/** LE MAGASIN MEM/DEMO (src/lib/storage.js: « Mode DÉMO : tout se passe en
 *  mémoire — aucune lecture/écriture vers Supabase »). C'est le geste EXACT
 *  du bouton « Demo-Modus starten » (App.jsx:10350, `sessionStorage.setItem
 *  ("josan_demo","1")` puis reload) — pose directe pour ne pas dependre du
 *  role/ecran courant. AUCUNE ecriture reseau vers la production n'est
 *  possible une fois ce drapeau actif : c'est la porte qui rend cette sonde
 *  (et son ajout/suppression de Mitarbeiter) sans risque pour les donnees
 *  reelles, quel que soit le compte connecte par le coffre. */
async function activerDemo(page, o) {
  await page.evaluate(() => { try { sessionStorage.setItem("josan_demo", "1"); } catch { /* noop */ } });
  await page.reload({ waitUntil: "networkidle2" });
  await o.attendre(1200);
  const actif = await page.evaluate(() => {
    try { return sessionStorage.getItem("josan_demo") === "1"; } catch { return false; }
  });
  const banniere = await page.evaluate(() => !!document.querySelector(".demo-bar"));
  return { ok: actif, banniere };
}

async function droleTuiles(page) {
  return page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")]
    .map((e) => (e.innerText || "").trim()));
}

async function choisirRole(page, o, label) {
  const surNav = await page.evaluate(() => !!document.querySelector(".side-nav"));
  if (surNav) {
    const bascule = await klickText(page, "Profil wechseln");
    if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » absent (un seul role au compte ?)" };
    await o.attendre(1000);
  }
  const surChoix = await page.evaluate(() => !!document.querySelector(".pw-grid"));
  if (!surChoix) return { ok: false, grund: "la porte « Profil wählen » ne s'est pas ouverte" };
  const tuiles = await droleTuiles(page);
  const aLaTuile = tuiles.some((t) => t === label);
  if (!aLaTuile) return { ok: false, grund: `tuile « ${label} » absente — droles offerts au compte : ${JSON.stringify(tuiles)}`, tuiles };
  await page.evaluate((l) => {
    const b = [...document.querySelectorAll(".pw-tile")].find((x) => (x.querySelector(".pw-role")?.innerText || "").trim() === l);
    if (b) b.click();
  }, label);
  await o.attendre(1500);
  return { ok: true, tuiles };
}

/** Trouve la table MITARBEITER par son en-tete propre (Name / Startpunkt / Telefon). */
const NOMS = () => [...document.querySelectorAll("table.tbl")]
  .find((t) => { const h = (t.querySelector("thead")?.innerText || ""); return h.includes("Startpunkt") && h.includes("Telefon"); });

const listeNoms = (page) => page.evaluate((fn) => {
  const trouver = new Function(`return (${fn})()`);
  const t = trouver();
  if (!t) return null;
  return [...t.querySelectorAll("tbody tr")].map((tr) => tr.querySelector("td input")?.value || "");
}, NOMS.toString());

export const probe = {
  nom: "m8-k1541-n429-stammdaten-verwaltung",
  braucht: "sitzung",
  origine: "K-1541 (R01) — n°429, part d'ecran : role verwaltung, ajout Mitarbeiter, survit au reload",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;

    const role = await choisirRole(page, o, "Verwaltung");
    o.mesure("k1541_droles_offerts", role.tuiles || []);
    o.ok(role.ok, `le role « Verwaltung » se choisit${role.ok ? "" : ` — ${role.grund}`}`);
    if (!role.ok) return;

    const demo = await activerDemo(page, o);
    o.mesure("k1541_demo", demo);
    o.ok(demo.ok, `le magasin MEM/DEMO est actif AVANT tout geste d'ecriture — aucune ecriture reseau`
      + ` vers la production n'est possible pendant cette sonde${demo.ok ? "" : ` — ${JSON.stringify(demo)}`}`);
    if (!demo.ok) return;

    const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.mesure("k1541_navigation", nav);
    o.ok(nav.ok, `l'ecran « Stammdaten » se rend sous le role Verwaltung${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;

    const avant = await listeNoms(page);
    o.mesure("k1541_noms_avant", avant);
    o.ok(Array.isArray(avant), "la table MITARBEITER se lit avant tout geste");
    if (!Array.isArray(avant)) return;

    const clique = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button.btn-addp")].find((x) => (x.innerText || "").trim() === "+ Mitarbeiter");
      if (!b) return false;
      b.scrollIntoView({ block: "center" }); b.click(); return true;
    });
    o.ok(clique, "le bouton « + Mitarbeiter » se trouve et se clique");
    if (!clique) return;
    await o.attendre(600);

    // La ligne neuve est la DERNIERE de la table — on tape le semis dedans.
    const posee = await page.evaluate((fn, semis) => {
      const trouver = new Function(`return (${fn})()`);
      const t = trouver();
      if (!t) return { ok: false, motif: "table introuvable apres ajout" };
      const lignes = [...t.querySelectorAll("tbody tr")];
      const derniere = lignes[lignes.length - 1];
      if (!derniere) return { ok: false, motif: "aucune ligne apres ajout" };
      const input = derniere.querySelector("td input");
      if (!input) return { ok: false, motif: "input du nom introuvable sur la derniere ligne" };
      input.scrollIntoView({ block: "center" });
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(input, semis);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      input.blur();
      return { ok: true };
    }, NOMS.toString(), SEMIS);
    o.mesure("k1541_pose", { semis: SEMIS, ...posee });
    o.ok(posee.ok, `le nom semis se pose dans la derniere ligne${posee.ok ? "" : ` — ${posee.motif}`}`);
    if (!posee.ok) return;

    await o.attendre(1400);   // laisse `stammdatenSchreiben` (immediat, pas debounce) partir et revenir

    // RELOAD FRANC — le SOLL de K-1541 : l'ajout doit survivre au rechargement.
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison2 = await aufDerMaison(page, o);
    o.ok(maison2.ok, `apres reload, le profil est toujours connecte${maison2.ok ? "" : ` — ${maison2.grund}`}`);
    if (!maison2.ok) return;
    // Le role choisi (sessionStorage) est retenu : pas besoin de re-choisir.
    const nav2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(nav2.ok, `apres reload, « Stammdaten » se rend encore${nav2.ok ? "" : ` — ${nav2.grund}`}`);

    const apres = await listeNoms(page);
    o.mesure("k1541_noms_apres_reload", apres);
    const present = Array.isArray(apres) && apres.includes(SEMIS);
    o.ok(present, `LE FAIT CENTRAL DE K-1541 : le Mitarbeiter semis « ${SEMIS} » est TOUJOURS LA apres reload franc`
      + ` (elision a tort de lohnsaetze.js:190 refutee si vrai, confirmee si absent) — lu : ${JSON.stringify(apres)}`);

    // LE SOL SE REND, geste ou non : on supprime la ligne semee.
    const nettoye = await page.evaluate((fn, semis) => {
      const trouver = new Function(`return (${fn})()`);
      const t = trouver();
      if (!t) return { ok: false, motif: "table absente au nettoyage" };
      const lignes = [...t.querySelectorAll("tbody tr")];
      const cible = lignes.find((tr) => (tr.querySelector("td input")?.value || "") === semis);
      if (!cible) return { ok: false, motif: "ligne semee introuvable au nettoyage (peut-etre deja absente — voir le verdict ci-dessus)" };
      const del = cible.querySelector("button.edp-del");
      if (!del) return { ok: false, motif: "bouton de suppression introuvable" };
      del.click();
      return { ok: true };
    }, NOMS.toString(), SEMIS);
    o.mesure("k1541_nettoyage", nettoye);
    if (nettoye.ok) {
      await o.attendre(1200);
      await page.goto(o.base, { waitUntil: "networkidle2" });
      await aufDerMaison(page, o);
      await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      const finale = await listeNoms(page);
      o.mesure("k1541_noms_apres_nettoyage", finale);
      o.ok(Array.isArray(finale) && !finale.includes(SEMIS), "le sol est rendu : le semis ne reste plus au reload final");
    } else {
      o.ok(false, `le sol NE S'EST PAS rendu proprement — ${nettoye.motif} (semis a retirer a la main : « ${SEMIS} »)`);
    }
  },
};
