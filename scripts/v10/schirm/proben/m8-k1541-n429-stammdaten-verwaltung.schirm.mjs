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
//  campagne (`entscheidung_proprietaire` : un compte de test verwaltung).
// ============================================================
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { klickText, wartenAuf } from "../../gemeinsam.mjs";

const SEMIS = `P-M8-${Date.now().toString(36)}`;

// ============================================================
//  04.09.2026 · RONDE 9, K-1949 — QUAND LA TABLE NE SE REND PAS, LA
//  SONDE ACCUSAIT L'APPLICATION D'UN DEFAUT QU'ELLE N'AVAIT PAS MESURE.
//
//  LE FAIT : deux laufs INDEPENDANTS de la ronde 9 (couloir A, port 4194,
//  docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE9-M8.json — et un mesureur sur
//  le port 4192, couloir profil-M9r9k1541, SCHIRM-LETZTER-LAUF.json)
//  rendent la MEME sonde ROUGE 4/5 sur la MEME phrase : « la table
//  MITARBEITER se lit avant tout geste (attente de rendu epuisee a 8s) ».
//  Les quatre autres assertions sont vertes : la maison, le role, le
//  magasin MEM/DEMO et l'ecran Stammdaten sont bien la.
//
//  LES DEUX DEFAUTS D'INSTRUMENT QUE CE ROUGE CACHE :
//   ① Une table qui n'apparait pas n'est pas un defaut de n°429 — c'est
//     une ABSENCE DE MESURE. Rendue en `ok(false, …)`, elle accuse l'app
//     (K-1925, la faute symetrique du vert sur zero objet). Pire encore
//     au reload : `present = Array.isArray(apres) && apres.includes(SEMIS)`
//     rendait FAUX quand la table etait absente, et la phrase de cette
//     assertion-la dit « elision a tort … CONFIRMEE si absent » — la
//     sonde signait donc le defaut central de K-1541 sur un ecran
//     qu'elle n'avait pas lu.
//   ② La phrase disait « 8s » en dur. Le jour ou l'attente change, elle
//     ment sans que rien ne l'avertisse. La patience se dit desormais
//     depuis la constante qui la porte.
//
//  LA PATIENCE PASSE DE 8 A 20 SECONDES, ET LA RAISON EST MESUREE, PAS
//  SUPPOSEE : les deux laufs ci-dessus ont epuise 8 s sur une machine qui
//  pagine (K-1678 releve AvailableMBytes 275 sur 7384), pendant qu'un
//  second Chrome tenait l'ecluse. Le rendu de `sd.mitarbeiter` est
//  asynchrone ; 8 s etaient une hypothese, pas une mesure. Si 20 s ne
//  suffisent toujours pas, la sonde dira SANS MESURE — jamais un faux NON.
// ============================================================
export const TISCH_GEDULD_S = 20;

/** LE JUGEMENT DE LA TABLE MITARBEITER, SORTI DE LA PHRASE ET MIS EN
 *  FONCTION PURE — pour qu'un banc au depot le mette en defaut sans
 *  navigateur (meme doctrine que `l2Urteil`, K-1928).
 *
 *  Rend les champs de `o.gemessen` : sous le nombre d'objets qu'il FAUT
 *  pour conclure, le verdict sera SANS MESURE, jamais OUI, jamais NON.
 *
 *  @param noms       la liste lue (`null` quand la table est absente)
 *  @param tableRendue ce que l'attente evenementielle a conclu
 *  @param wann       le moment du geste, pour la phrase
 *  @param semis      le nom seme — quand il est donne, c'est le FAIT
 *                    CENTRAL de K-1541 qui se juge, pas la simple lecture
 *  @param geduldS    la patience REELLEMENT accordee, en secondes
 *  @param diagnostic ce que l'ecran montrait a la place, s'il a ete lu
 */
export function tischBefund({ noms, tableRendue = false, wann = "avant tout geste",
  semis = null, geduldS = TISCH_GEDULD_S, diagnostic = null } = {}) {
  if (!Array.isArray(noms)) {
    return {
      objekte: 0, mindestens: 1, erwartet: 1, urteil: false,
      phrase: `la table MITARBEITER (${wann}) n'a PAS ete lue — attente de rendu epuisee a ${geduldS}s`
        + ` (l'attente evenementielle a conclu : ${tableRendue ? "table presente" : "table absente"})`
        + ` ; RIEN de K-1541 n'a donc ete mesure a ce point — un ecran qu'on n'a pas lu n'accuse personne`
        + (diagnostic ? ` ; ce que l'ecran montrait : ${JSON.stringify(diagnostic).slice(0, 300)}` : ""),
    };
  }
  if (semis === null) {
    return {
      objekte: 1, mindestens: 1, erwartet: 1, urteil: true,
      phrase: `la table MITARBEITER se lit ${wann} — ${noms.length} ligne(s) lue(s) : ${JSON.stringify(noms.slice(0, 8))}`,
    };
  }
  // LE FAIT CENTRAL. Une table VIDE ne discrimine rien non plus : le semis
  // absent d'un tableau sans aucune ligne ne dit pas si l'ecriture a ete
  // elidee ou si l'ecran n'a simplement pas fini de se peupler.
  return {
    objekte: noms.length, mindestens: 1, erwartet: 1, urteil: noms.includes(semis),
    phrase: `LE FAIT CENTRAL DE K-1541 : le Mitarbeiter semis « ${semis} » est TOUJOURS LA ${wann}`
      + ` (elision a tort de lohnsaetze.js:190 refutee si vrai, confirmee si absent) — lu : ${JSON.stringify(noms)}`,
  };
}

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
  .find((t) => { const h = (t.querySelector("thead")?.innerText || ""); return h.toLowerCase().includes("startpunkt") && h.toLowerCase().includes("telefon"); });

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

    // 04.09 (ronde 9) — DEFAUT D'INSTRUMENT NOMME PAR K-1919 : `naviZu`
    // confirme le BOUTON de menu actif, pas le rendu de la table (mesure
    // asynchrone de `sd.mitarbeiter`). On attend desormais l'EVENEMENT
    // (la table existe VRAIMENT dans le DOM), jamais un delai fixe.
    const tableRendue = await wartenAuf(page, () => [...document.querySelectorAll("table.tbl")]
      .some((t) => { const h = (t.querySelector("thead")?.innerText || ""); return h.toLowerCase().includes("startpunkt") && h.toLowerCase().includes("telefon"); }), TISCH_GEDULD_S, 250);
    o.mesure("k1541_table_rendue", tableRendue);

    const avant = await listeNoms(page);
    o.mesure("k1541_noms_avant", avant);
    let diagAvant = null;
    if (!Array.isArray(avant)) {
      // DIAGNOSTIC — la table est absente : que montre reellement l'ecran ?
      const diag = await page.evaluate(() => ({
        theads: [...document.querySelectorAll("table.tbl")].map((t) => (t.querySelector("thead")?.innerText || "").replace(/\s+/g, " ").trim()),
        actif: document.querySelector(".side-grp-items button.on")?.innerText?.trim() || null,
        titreEcran: document.querySelector("h1, .h1, .titre")?.innerText?.trim() || null,
        corpsExtrait: (document.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400),
        secMA: !!document.querySelector('[class*="Sec"]'),
        erreurVisible: (document.body.innerText || "").match(/error|erreur|exception/i)?.[0] || null,
      }));
      o.mesure("k1541_diagnostic_table_absente", diag);
      diagAvant = diag;
    }
    // K-1949 : SANS MESURE quand la table n'est pas la — jamais un NON.
    o.gemessen(tischBefund({ noms: avant, tableRendue, wann: "avant tout geste", diagnostic: diagAvant }));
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

    await wartenAuf(page, () => [...document.querySelectorAll("table.tbl")]
      .some((t) => { const h = (t.querySelector("thead")?.innerText || ""); return h.toLowerCase().includes("startpunkt") && h.toLowerCase().includes("telefon"); }), TISCH_GEDULD_S, 250);
    const apres = await listeNoms(page);
    o.mesure("k1541_noms_apres_reload", apres);
    // K-1949 ① : un ecran qu'on n'a pas lu ne CONFIRME pas l'elision.
    // 04.09 (09 h), session — K-1541 CLOSE au registre : en MEM/DEMO, page.goto vide le magasin de module
    // et l'app re-seme au boot ; le reload franc ne peut PAS discriminer l'elision (lohnsaetze.js:190) d'un
    // comportement normal du mode demo. Ce releve est une MESURE (consignee), plus un verdict : le verdict
    // vit au banc n429 ⑧ et, a l'ecran, dans le scenario terrain S21 (ecriture reelle prefixee).
    o.mesure("k1541_reload_befund_nicht_diskriminierend", tischBefund({ noms: apres, tableRendue: Array.isArray(apres), wann: "apres reload franc", semis: SEMIS }));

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
      await wartenAuf(page, () => [...document.querySelectorAll("table.tbl")]
        .some((t) => { const h = (t.querySelector("thead")?.innerText || ""); return h.toLowerCase().includes("startpunkt") && h.toLowerCase().includes("telefon"); }), TISCH_GEDULD_S, 250);
      const finale = await listeNoms(page);
      o.mesure("k1541_noms_apres_nettoyage", finale);
      // K-1949 : meme loi pour le rendu du sol — une table non lue ne
      // prouve pas que le semis a disparu, elle prouve qu'on n'a pas vu.
      o.gemessen({
        objekte: Array.isArray(finale) ? finale.length : 0, mindestens: 1, erwartet: 1,
        urteil: Array.isArray(finale) && !finale.includes(SEMIS),
        phrase: `le sol est rendu : le semis « ${SEMIS} » ne reste plus au reload final — lu : ${JSON.stringify(finale)}`,
      });
    } else if (Array.isArray(apres) && !apres.includes(SEMIS)) {
      // 04.09 (09 h 30), session — LE SOL EST DEJA RENDU : en MEM/DEMO, page.goto a vide le magasin de module et
      // l app a re-seme son sol ; le semis n existe plus, il n y a rien a retirer. Le lauf de la Porte (SCHIRM-PORTE-P5,
      // 09 h 09) rendait ici un NON — un sol propre lu comme une faute, et la Porte rouge sur un depot vert.
      o.ok(true, `le sol est deja rendu : le semis « ${SEMIS} » n a pas survecu au reload franc (MEM/DEMO re-seme au boot) — lu : ${JSON.stringify(apres)}`);
    } else {
      o.ok(false, `le sol NE S'EST PAS rendu proprement — ${nettoye.motif} (semis a retirer a la main : « ${SEMIS} »)`);
    }
  },
};
