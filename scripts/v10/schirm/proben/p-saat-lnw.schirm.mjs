// ============================================================
//  01.10.2026 — P-SAAT · SEMER UN LEISTUNGSNACHWEIS SUR LE STAGING,
//  PAR LA PORTE DE L APP ET PAR AUCUN AUTRE CHEMIN.
//
//  POURQUOI CE SEMIS EXISTE. Il n y a AUCUN Leistungsnachweis prepare sur le
//  sol de staging. Six gestes mesurables en dependent et restent donc sans
//  preuve d ecran : M1 ② ③ ④ (la Mappe qui se retire, le LNW a 375 px, le nom
//  du signataire) et L2 ② ③ ④ (la cellule qui garde sa valeur, le bouton qui
//  reste desactive tant que rien n a change, le renvoi au manager). Les deux
//  sondes sont ecrites depuis ce matin et n ont rien a regarder.
//
//  CE QUI L AUTORISE, ET RIEN D AUTRE. le propriétaire, le 01.10 : « ok appuie toi
//  meme ». Une fenetre avait ete bloquee par sa propre garde et avait REFUSE
//  de demander a une autre main de le faire a sa place ; elle avait raison, et
//  c est pour cela que l autorisation vient de le propriétaire et pas d une fenetre.
//
//  CE QU IL FAIT, ET CE QU IL NE FAIT PAS. Il clique « Vorbereitung anlegen »
//  dans le volet LNW-Vorbereitung, c est-a-dire la porte que l app offre deja
//  a un humain. Il n ecrit AUCUN SQL, il ne touche aucune cle KV directement,
//  il n invente aucune donnee : la preparation se fabrique a partir des
//  Einsatze et de l Akte qui existent deja sur ce sol. Il n ENVOIE rien au
//  Sakra, il ne signe rien, il ne libere rien : « Vorbereitung anlegen » est
//  le seul geste d ecriture de ce fichier.
//
//  LE RESIDU EST ASSUME ET NOMME. La piece RESTE sur le staging : il n existe
//  aujourd hui aucun ecran pour retirer un Leistungsnachweis de la
//  circulation, et c est la decision 26 de la liste de le propriétaire. Le semis ne
//  pretend donc pas nettoyer derriere lui, et il le dit ici plutot que de
//  laisser quelqu un le decouvrir.
//
//  Usage :
//    JOSAN_V10_SCHIRM_RAPPORT=SAAT-LNW.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master \
//      --filtre p-saat-lnw
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";

/** Va a un ecran par son `data-view`, le seul nom unique du menu. */
async function zuView(page, o, view) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, (v) => {
    let b = document.querySelector(`.side-nav [data-view="${v}"]`);
    if (!b) {
      for (const h of document.querySelectorAll(".side-nav .side-grp:not(.mvs-grp) .side-grp-h")) {
        const items = h.nextElementSibling && h.nextElementSibling.querySelector("button");
        if (!items || items.getClientRects().length === 0) h.click();
      }
      b = document.querySelector(`.side-nav [data-view="${v}"]`);
      if (!b) return { ok: false, vues: [...document.querySelectorAll(".side-nav [data-view]")].map((x) => x.getAttribute("data-view")) };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, libelle: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) };
  }, view);
  if (r.ok) await o.attendre(2600);
  return r;
}

/** Clique un bouton par le texte qu il porte, apres l avoir amene dans la
 *  fenetre et verifie que son point le rend. Six langues, jamais une seule. */
async function klickTextSicher(page, o, motifs, dans = null) {
  const r = await evaluateGeduldig(page, (m, sel) => {
    const racine = sel ? document.querySelector(sel) : document;
    if (!racine) return { ok: false, grund: `conteneur « ${sel} » absent` };
    const re = new RegExp(m, "i");
    const b = [...racine.querySelectorAll("button, summary")]
      .find((x) => re.test((x.textContent || "").replace(/\s+/g, " ").trim()) && !x.disabled);
    if (!b) return { ok: false, grund: `aucun bouton actif qui porte ${m}`,
      vus: [...racine.querySelectorAll("button, summary")]
        .map((x) => ((x.textContent || "").replace(/\s+/g, " ").trim().slice(0, 28) + (x.disabled ? " [off]" : "")))
        .filter(Boolean).slice(0, 24) };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const q = b.getBoundingClientRect();
    const au = document.elementFromPoint(Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2));
    if (!au || !(au === b || b.contains(au) || au.contains(b))) {
      return { ok: false, grund: `le point du bouton rend « ${au ? au.tagName : "null"} » : il est recouvert ou hors ecran` };
    }
    b.click();
    return { ok: true, texte: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) };
  }, motifs, dans);
  if (r.ok) await o.attendre(2400);
  return r;
}

/** L etat du volet : la Baustelle choisie, ce qu il propose, et les deux
 *  boutons qui comptent, celui qui CREE et celui qui OUVRE. */
const MESURE = `(() => {
  const txt = (e) => (e && (e.textContent || "").replace(/\\s+/g, " ").trim()) || "";
  const sel = document.querySelector('[data-anker="lnw.baustelle-waehlen"]');
  const anlegen = [...document.querySelectorAll('[data-testid^="lnwv-anlegen-"]')]
    .map((b) => ({ id: b.getAttribute("data-testid"), texte: txt(b), off: !!b.disabled }));
  const oeffnen = [...document.querySelectorAll('[data-testid^="lnwv-oeffnen-"]')]
    .map((b) => ({ id: b.getAttribute("data-testid"), texte: txt(b), off: !!b.disabled }));
  return {
    schirm_la: !!document.querySelector('[data-anker="lnw.schirm"]'),
    wahl_la: !!sel,
    options: sel ? [...sel.options].map((o) => ({ v: o.value, t: txt(o).slice(0, 60) })) : null,
    choisie: sel ? sel.value : null,
    vorlagen: document.querySelectorAll('[data-anker="lnwv.vorlage"]').length,
    leer: [...document.querySelectorAll('[data-anker="lnw.leer"]')].map((e) => txt(e).slice(0, 160)),
    anlegen, oeffnen,
  };
})()`;

export const probe = {
  nom: "p-saat-lnw",
  braucht: "sitzung",
  origine: "SEMIS autorise par le propriétaire le 01.10 (« ok appuie toi meme ») — fabriquer UNE preparation de Leistungsnachweis sur le staging, par la porte de l app, pour que les six gestes de M1 et L2 cessent d etre sans mesure",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? ` (${maison.wo})` : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif");

    const nav = await zuView(page, o, "ln");
    o.mesure("saat_navi", nav);
    o.ok(nav.ok, `l ecran « Leistungsnachweise » se rend${nav.ok ? "" : ` — ${JSON.stringify(nav.vues || nav.grund)}`}`);
    if (!nav.ok) return;

    const volet = await klickTextSicher(page, o, "LNW-Vorbereitung|LNW preparation|Préparation LNW");
    o.mesure("saat_volet", volet);
    o.ok(volet.ok, `le volet « LNW-Vorbereitung » s ouvre${volet.ok ? "" : ` — ${volet.grund} ; vus : ${JSON.stringify(volet.vus)}`}`);
    if (!volet.ok) return;
    await o.attendre(2400);

    const depart = await page.evaluate(MESURE);
    o.mesure("saat_depart", depart);
    o.ok(depart.schirm_la, `le volet est rendu, et il propose ${(depart.options || []).length} Baustelle(s)`);

    // ---------------------------------------------------------------
    //  CHERCHER UNE BAUSTELLE QUI OFFRE « VORBEREITUNG ANLEGEN ».
    //  Chaque essai est mesure : le tour dira ou il a cherche, et il ne
    //  conclura pas sur la premiere. Une Baustelle qui porte DEJA un
    //  document est signalee et laissee tranquille : on ne seme pas deux
    //  fois, et un document qui existe deja suffit aux deux sondes.
    // ---------------------------------------------------------------
    const options = (depart.options || []).filter((x) => x.v);
    const essais = [];
    let seme = null;
    let dejaLa = null;

    for (const opt of options.slice(0, 12)) {
      const mis = await page.evaluate((v) => {
        const s = document.querySelector('[data-anker="lnw.baustelle-waehlen"]');
        if (!s) return false;
        s.value = v;
        s.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, opt.v);
      if (!mis) { essais.push({ baustelle: opt.t, grund: "le choix de Baustelle a disparu" }); break; }
      await o.attendre(2400);

      const etat = await page.evaluate(MESURE);
      essais.push({ baustelle: opt.t, vorlagen: etat.vorlagen, leer: etat.leer,
        anlegen: etat.anlegen, oeffnen: etat.oeffnen });

      if (etat.oeffnen.some((b) => !b.off)) { dejaLa = opt; break; }
      const libre = etat.anlegen.find((b) => !b.off);
      if (!libre) continue;

      // LE SEUL GESTE D ECRITURE DE CE FICHIER.
      const clic = await page.evaluate((id) => {
        const b = document.querySelector(`[data-testid="${id}"]`);
        if (!b) return { ok: false, grund: "le bouton a disparu entre la mesure et le clic" };
        b.scrollIntoView({ block: "center", behavior: "instant" });
        const q = b.getBoundingClientRect();
        const au = document.elementFromPoint(Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2));
        if (!au || !(au === b || b.contains(au) || au.contains(b))) {
          return { ok: false, grund: `le point du bouton rend « ${au ? au.tagName : "null"} »` };
        }
        b.click();
        return { ok: true, id };
      }, libre.id);
      o.mesure("saat_clic", { baustelle: opt.t, bouton: libre, clic });
      if (!clic.ok) { essais.push({ baustelle: opt.t, clic: clic.grund }); continue; }
      await o.attendre(3200);
      seme = { baustelle: opt.t, bouton: libre.id };
      break;
    }

    o.mesure("saat_essais", { nb_options: options.length, essais });

    if (dejaLa) {
      o.ok(true, `RIEN SEME, ET C EST LA BONNE ISSUE : la Baustelle « ${dejaLa.t} » porte DEJA une preparation ouvrable.`
        + " Les deux sondes de M1 et L2 ont donc un objet, et semer une seconde piece aurait ajoute un residu pour rien.");
      return;
    }

    if (!seme) {
      o.ok(false, "SANS MESURE — aucune des Baustellen proposees n offre « Vorbereitung anlegen » actif."
        + " Ce n est PAS un vert et ce n est pas non plus la preuve que la porte est cassee : il faut lire les essais"
        + ` pour savoir ce que chaque Baustelle disait. (essais : ${JSON.stringify(essais).slice(0, 1200)})`);
      return;
    }

    // ---------------------------------------------------------------
    //  LA PREUVE : la piece existe maintenant, et elle s OUVRE.
    //  Un toast n est pas une preuve ; ce qui compte est qu un document
    //  ouvrable soit la ou il n y en avait pas.
    // ---------------------------------------------------------------
    const apres = await page.evaluate(MESURE);
    o.mesure("saat_apres", { baustelle: seme.baustelle, vorlagen: apres.vorlagen,
      anlegen: apres.anlegen, oeffnen: apres.oeffnen, leer: apres.leer });

    o.ok(apres.oeffnen.length > 0,
      `la preparation EXISTE sur « ${seme.baustelle} » : le volet offre maintenant ${apres.oeffnen.length} document(s) a ouvrir`
      + ` la ou il n y en avait aucun (boutons : ${JSON.stringify(apres.oeffnen)})`);
    o.ok(apres.oeffnen.some((b) => !b.off),
      "et au moins un de ces documents est OUVRABLE : les sondes de M1 et L2 ont desormais un objet sur ce sol");
  },
};
