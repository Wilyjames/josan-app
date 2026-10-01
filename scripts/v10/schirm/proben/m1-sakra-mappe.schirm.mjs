// ============================================================
//  01.10.2026 — M1 · LA SAKRA SIGNE DEPUIS SA MAPPE, MESUREE A L ECRAN.
//  Sonde prise par la fenetre 2 pour la fenetre 1 (l integrateur) pendant
//  qu elle tient le navigateur du staging : deux navigateurs sur le MEME
//  compte se tuent la session l un l autre (le jeton tourne a chaque
//  chargement) — [[deux-navigateurs-tuent-la-session]]. Une seule session,
//  toutes les preuves.
//
//  LA VUE EMPRUNTEE, ET POURQUOI C EST LA BONNE ICI. Le master ouvre la
//  Mappe d un Mitarbeiter par la « Mitarbeiter-Ansicht » de sa barre
//  laterale (App.jsx, MaViewSwitch). En vue empruntee `nurLesen` est vrai
//  (maAnsichtSchreibrecht) : l ecran se rend ENTIEREMENT, et rien ne peut
//  s ecrire. C est la seule facon de mesurer cet ecran sans ouvrir un
//  second compte, et c est aussi une preuve en soi du Wortlaut 260 :
//  PERSONNE NE SIGNE A LA PLACE DE QUELQU UN. En vue empruntee,
//  MaDokument ne passe NI les fils de la signature NI `onZurueckAnManager`
//  (MaDokument.jsx l.174 et l.201) : le pad et le renvoi au manager
//  doivent donc etre ABSENTS, et leur absence se mesure.
//
//  CE QUE CETTE SONDE PROUVE (les cinq gestes nommes par la fenetre 1) :
//    ① la Mappe s ouvre et porte la file des documents DU JOUR, avec ses
//       TROIS etats distincts — mesure et peuplee, mesure et VIDE
//       (« Für diese Schicht liegt kein Dokument vor. »), et PAS ENCORE LUE
//       (section muette « nicht gemessen »). `undefined` n est pas `[]` :
//       App.jsx l.15750 rend `null` tant que la requete n a pas repondu, et
//       la Mappe ecrit alors la section muette au lieu d un « keine » qui
//       mentirait ([[ein-unbekanntes-als-tatsache-zeigen]]).
//    ② un document s ouvre : la Mappe se RETIRE (son rectangle disparait),
//       et elle revient par « Zurück » / « Schließen ». Les deux etats se
//       mesurent par le RECTANGLE, jamais par une classe.
//    ③ le LNW a 375 px : largeur du cadre, rien hors champ, aucun montant
//       tronque.
//    ④ la personne qui signe : un NOM, pas un libelle de role. Les
//       quatorze libelles de DROLE_LABEL (roles.js l.19) sont la liste
//       contre laquelle la ligne de signature se juge — « Genehmigt ·
//       Geschäftsführung » sur un document qui sort de la maison est le
//       rouge que la fenetre 1 traque ailleurs (Wortlaut 260).
//    ⑤ le renvoi au manager : en vue empruntee il est ABSENT, par
//       construction. Ce que cette sonde NE PEUT PAS prouver, et qu elle
//       dit au lieu de le supposer : que le pad prend le trait et que le
//       document signe revient au manager. Les deux demandent le compte du
//       Mitarbeiter lui-meme et une ECRITURE sur un vrai document. Aucun
//       vert n est rendu dessus.
//
//  ELLE N ECRIT RIEN. Vue empruntee (lecture seule), navigation, ouverture
//  et fermeture d un document. Aucun bouton qui envoie, telecharge ou
//  signe n est touche.
//
//  Usage :
//    JOSAN_V10_SCHIRM_RAPPORT=M1-STAGING.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master \
//      --filtre m1-sakra-mappe
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";

/** Les quatorze libelles de profil (roles.js, DROLE_LABEL). Une ligne de
 *  signature qui dit l un d eux A LA PLACE d un nom est le defaut que le
 *  Wortlaut 260 nomme : le nom COMPLET du signataire. */
const ROLLEN_LABEL = ["Administrator", "Geschäftsführung", "Teamleiter", "Einsatzleitung",
  "Statistiker", "Kraftstoff", "Fuhrpark", "Verwaltung", "Lohnbuchhaltung",
  "Materialwirtschaft", "LN-Management", "Projektmanager", "Unterkunft", "Fahrgemeinschaft"];

/** Ouvre la « Mitarbeiter-Ansicht » de la barre laterale et rend les noms
 *  qu elle propose, dans l ordre ou elle les propose. */
async function maListe(page, o) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, () => {
    const grp = document.querySelector(".side-nav .mvs-grp");
    if (!grp) return { ok: false, grund: "aucun groupe « Mitarbeiter-Ansicht » dans la barre laterale" };
    const h = grp.querySelector(".side-grp-h");
    const items = grp.querySelector(".side-grp-items");
    const deja = items && items.querySelector("button") && items.querySelector("button").getClientRects().length > 0;
    if (!deja && h) { h.scrollIntoView({ block: "center", behavior: "instant" }); h.click(); }
    return { ok: true, titre: h ? (h.textContent || "").replace(/\s+/g, " ").trim() : null };
  });
  if (!r.ok) return r;
  await o.attendre(700);
  const noms = await page.evaluate(() => [...document.querySelectorAll(".side-nav .mvs-grp .side-grp-items button")]
    .map((b) => (b.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean));
  return { ok: noms.length > 0, titre: r.titre, noms,
    grund: noms.length ? null : "le groupe « Mitarbeiter-Ansicht » ne propose aucun nom" };
}

/** Bascule la vue sur le Mitarbeiter `nom` (la vue empruntee, lecture seule). */
async function zuMa(page, o, nom) {
  const r = await evaluateGeduldig(page, (n) => {
    const grp = document.querySelector(".side-nav .mvs-grp");
    if (!grp) return { ok: false, grund: "le groupe « Mitarbeiter-Ansicht » a disparu" };
    const h = grp.querySelector(".side-grp-h");
    const items = grp.querySelector(".side-grp-items");
    const deja = items && items.querySelector("button") && items.querySelector("button").getClientRects().length > 0;
    if (!deja && h) h.click();
    const b = [...grp.querySelectorAll(".side-grp-items button")]
      .find((x) => (x.textContent || "").replace(/\s+/g, " ").trim() === n);
    if (!b) return { ok: false, grund: `aucune entree « ${n} » dans la Mitarbeiter-Ansicht` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, nom);
  if (r.ok) await o.attendre(2600);
  return r;
}

/** Revient de la vue empruntee a la barre laterale du master. En `viewAs`,
 *  la sortie de l ecran ne deconnecte pas (App.jsx n°297) : c est un bouton
 *  de l ecran, lu par son texte dans les trois langues qu il peut porter. */
async function zurueckZumMaster(page, o) {
  const r = await page.evaluate(() => {
    // n°297 : la sortie est un bouton d ICONE, sans texte. Son nom vit dans
    // son `title` (« Zurück zur Disposition », six langues) : une sonde qui
    // la cherche par textContent ne trouve rien et conclut a tort qu elle
    // n existe pas. C est ce qui a casse le premier tour.
    const b = [...document.querySelectorAll("button")]
      .find((x) => /Disposition|Dispo|Übersicht|Aperçu|Overview/i.test(x.getAttribute("title") || ""));
    if (!b) return { ok: false, titres: [...document.querySelectorAll("button")]
      .map((x) => (x.getAttribute("title") || "").slice(0, 40)).filter(Boolean).slice(0, 25) };
    b.click();
    return { ok: true, par: (b.getAttribute("title") || "").slice(0, 60) };
  });
  if (r.ok) await o.attendre(2400);
  return r;
}

/** L etat de la Mappe : son rectangle, ses sections, et l etat EXACT de la
 *  file des documents du jour (les trois etats, jamais confondus). */
const MESURE_MAPPE = `(() => {
  const boite = (el) => { const r = el.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const mappe = document.querySelector('[data-anker="sakra-mappe"]');
  const docs = [...document.querySelectorAll('[data-anker="sakra-mappe-dokument"]')]
    .map((li) => ({ id: li.getAttribute("data-dokument"), vorlage: li.getAttribute("data-vorlage"),
      texte: (li.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 180),
      ouvrir: !!li.querySelector('[data-anker="sakra-mappe-dokument-oeffnen"]') }));
  const etat = document.querySelector('[data-anker="sakra-mappe-dokumente-stumm"]') ? "pas_encore_lu"
    : (document.querySelector('[data-anker="sakra-mappe-dokumente-leer"]') ? "lu_et_vide"
      : (docs.length ? "lu_et_peuple" : "aucune_section"));
  const stumm = [...document.querySelectorAll('[data-anker$="-stumm"]')]
    .map((e) => (e.getAttribute("data-anker") || "").replace(/^sakra-mappe-/, ""));
  return {
    mappe_la: !!mappe, mappe_boite: mappe ? boite(mappe) : null,
    schichten: document.querySelectorAll('[data-anker="sakra-mappe-schicht"]').length,
    frei: !!document.querySelector('[data-anker="sakra-mappe-frei"]'),
    etat_dokumente: etat, docs, sections_muettes: stumm,
    kopf: (() => { const k = document.querySelector('[data-anker="sakra-mappe-kopf"]');
      return k ? (k.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 120) : null; })(),
    dokument_tor: !!document.querySelector('[data-anker="ma-dokument-tor"]'),
  };
})()`;

/** L etat du document ouvert : son cadre, ses zones de signature, qui a
 *  signe, et l ABSENCE du pad et du renvoi en vue empruntee. */
const MESURE_DOKUMENT = `(() => {
  const boite = (el) => { const r = el.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const tor = document.querySelector('[data-anker="ma-dokument-tor"]');
  const schirm = document.querySelector('[data-anker="dokument.schirm"]');
  const zonen = [...document.querySelectorAll('[data-anker="dokument.unterschrift-zone"]')]
    .map((li) => ({ zone: li.getAttribute("data-zone"),
      label: (() => { const l = li.querySelector(".dka-e-label"); return l ? (l.textContent || "").trim() : null; })(),
      stand: (() => { const c = li.querySelector(".wchip"); return c ? (c.textContent || "").trim() : null; })(),
      zeile: (() => { const g = li.querySelector(".dka-e-grund"); return g ? (g.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 160) : null; })(),
      boite: boite(li) }));
  // Tout texte dont le plus long mot ne tient pas dans sa boite : la mesure
  // de la troncature, element par element, jamais a l oeil.
  const coupes = [...document.querySelectorAll('[data-anker="dokument.schirm"] *')]
    .filter((e) => { const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && e.children.length === 0
        && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1); })
    .map((e) => ({ texte: (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 50),
      sw: e.scrollWidth, cw: e.clientWidth, classe: String(e.className || "").slice(0, 40) }))
    .slice(0, 8);
  const doc = document.scrollingElement || document.documentElement;
  return {
    tor_la: !!tor, schirm_la: !!schirm,
    schirm_boite: schirm ? boite(schirm) : null,
    mappe_la: !!document.querySelector('[data-anker="sakra-mappe"]'),
    titre: (() => { const k = document.querySelector('[data-anker="dokument.kopf"]');
      return k ? (k.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 140) : null; })(),
    zonen,
    pad_la: !!document.querySelector('[data-anker="dokument.unterschrift-pad"]'),
    unterschreiben_la: document.querySelectorAll('[data-anker="dokument.unterschrift-oeffnen"]').length,
    zurueck_an_manager_la: document.querySelectorAll('[data-anker="dokument.zurueck-an-manager"]').length,
    bearbeiten_la: document.querySelectorAll('[data-anker="dokument.bearbeiten"]').length,
    versenden_la: document.querySelectorAll('[data-anker="dokument.versenden"]').length,
    schliessen_la: !!document.querySelector('[data-anker="dokument.schliessen"]')
      || !!document.querySelector('[data-anker="ma-dokument-zurueck"]'),
    coupes, page_scrollWidth: doc.scrollWidth, page_clientWidth: doc.clientWidth,
    fenetre: { w: window.innerWidth, h: window.innerHeight },
  };
})()`;

export const probe = {
  nom: "m1-sakra-mappe",
  braucht: "sitzung",
  origine: "M1 (Wortlaut 260, 263 ④⑤⑥) — la Sakra ouvre et signe depuis sa Mappe ; mesuree en vue empruntee, sans ecriture",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? ` (${maison.wo})` : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif (la Mitarbeiter-Ansicht est a lui)");

    const liste = await maListe(page, o);
    o.mesure("m1_ma_liste", { ok: liste.ok, titre: liste.titre, nb: (liste.noms || []).length,
      premiers: (liste.noms || []).slice(0, 5) });
    o.ok(liste.ok, `la « Mitarbeiter-Ansicht » propose des personnes${liste.ok ? ` (${liste.noms.length})` : ` — ${liste.grund}`}`);
    if (!liste.ok) return;

    // ---------------------------------------------------------------
    //  ① LA MAPPE S OUVRE, ET SA FILE A TROIS ETATS
    //
    //  On essaie les personnes dans l ordre jusqu a en trouver une dont la
    //  Mappe porte un document AUJOURD HUI. Chaque passage est mesure : le
    //  tour dit sur qui il a mesure quoi, et ne conclut pas sur une Mappe
    //  vide comme si c etait la seule.
    // ---------------------------------------------------------------
    const essais = [];
    let avecDoc = null;
    for (const nom of liste.noms.slice(0, 8)) {
      const b = await zuMa(page, o, nom);
      if (!b.ok) { essais.push({ nom, bascule: b.grund }); continue; }
      const m = await page.evaluate(MESURE_MAPPE);
      essais.push({ nom, mappe_la: m.mappe_la, schichten: m.schichten, frei: m.frei,
        etat: m.etat_dokumente, docs: m.docs.length, muettes: m.sections_muettes });
      if (m.mappe_la && m.docs.length > 0) { avecDoc = { nom, mesure: m }; break; }
      const retour = await zurueckZumMaster(page, o);
      if (!retour.ok) { essais.push({ nom, retour: "impossible", boutons: retour.boutons }); break; }
    }
    o.mesure("m1_essais", essais);

    const vues = essais.filter((e) => e.mappe_la);
    o.ok(vues.length > 0,
      `① la Sakra-Mappe se rend en vue empruntee (mesuree sur ${vues.length} personne(s) ;`
      + ` essais : ${JSON.stringify(essais.map((e) => [e.nom, e.mappe_la || e.bascule || e.retour]))})`);
    // Les trois etats de la file, jamais confondus. On n exige pas de voir
    // les trois dans un seul tour — on exige qu aucun etat INCONNU ne soit
    // rendu comme un « aucun document ».
    // QUATRE etats legitimes, pas trois : une personne SANS Schicht
    // aujourd hui n a pas de section « Dokumente » du tout — la Mappe rend
    // `sakra-mappe-frei` et se tait, ce qui est juste (la file est celle des
    // documents DU JOUR). Le premier tour comptait ce cas comme un defaut.
    // Ce qui serait un defaut : un « keine » rendu AVANT que la lecture ait
    // repondu ([[ein-unbekanntes-als-tatsache-zeigen]]).
    const ETATS_NOMMES = ["lu_et_peuple", "lu_et_vide", "pas_encore_lu", "aucune_section"];
    const etats = [...new Set(vues.map((e) => e.etat))];
    o.mesure("m1_etats_file", { etats, detail: vues.map((e) => [e.nom, e.etat, e.docs, e.frei]) });
    const sansSchicht = vues.filter((e) => e.frei === true && e.etat === "aucune_section");
    o.ok(sansSchicht.every((e) => e.docs === 0),
      `① une personne SANS Schicht aujourd hui ne se voit proposer aucun document du jour, et la Mappe`
      + ` le dit par « frei » au lieu d une liste vide (lu : ${JSON.stringify(sansSchicht.map((e) => [e.nom, e.docs]))})`);
    o.ok(etats.length > 0 && etats.every((s) => ETATS_NOMMES.includes(s)),
      `① la file des documents du jour rend un etat NOMME, jamais un « keine » par defaut :`
      + ` undefined n est pas [] (etats lus : ${JSON.stringify(etats)})`);

    if (!avecDoc) {
      o.ok(false, "SANS MESURE — aucune des personnes essayees ne porte de document AUJOURD HUI dans sa Mappe :"
        + " les gestes ② (la Mappe se retire), ③ (le LNW a 375 px) et ④ (le nom du signataire) n ont pas d objet"
        + ` a l ecran. Ce n est pas un vert. (essais : ${JSON.stringify(essais.map((e) => [e.nom, e.etat, e.docs]))})`);
      return;
    }
    o.mesure("m1_personne", { nom: avecDoc.nom, kopf: avecDoc.mesure.kopf,
      docs: avecDoc.mesure.docs, schichten: avecDoc.mesure.schichten });

    // ---------------------------------------------------------------
    //  ② LE DOCUMENT S OUVRE : LA MAPPE SE RETIRE
    // ---------------------------------------------------------------
    const avant = avecDoc.mesure.mappe_boite;
    const ouvre = await page.evaluate(() => {
      const b = document.querySelector('[data-anker="sakra-mappe-dokument-oeffnen"]');
      if (!b) return { ok: false, grund: "aucun bouton d ouverture sur la file des documents" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      const au = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
      if (!au || !(au === b || b.contains(au) || au.contains(b))) {
        return { ok: false, grund: `le point du bouton rend « ${au ? au.tagName : "null"} » : il est recouvert` };
      }
      b.click();
      return { ok: true, texte: (b.textContent || "").trim().slice(0, 40) };
    });
    o.mesure("m1_ouverture", ouvre);
    o.ok(ouvre.ok, `② le document s ouvre par son bouton${ouvre.ok ? ` (« ${ouvre.texte} »)` : ` — ${ouvre.grund}`}`);
    if (!ouvre.ok) return;
    await o.attendre(2600);

    const d = await page.evaluate(MESURE_DOKUMENT);
    o.mesure("m1_dokument", d);
    o.ok(d.tor_la && d.schirm_la,
      `② le document ouvert est rendu derriere sa porte ma-dokument-tor (tor : ${d.tor_la}, ecran : ${d.schirm_la})`);
    o.ok(d.mappe_la === false,
      `② la Mappe SE RETIRE pendant qu on lit le document : son rectangle a disparu`
      + ` (avant : ${JSON.stringify(avant)} ; maintenant : present = ${d.mappe_la})`);

    // ---------------------------------------------------------------
    //  ④ QUI SIGNE : UN NOM, PAS UN LIBELLE DE ROLE (Wortlaut 260)
    // ---------------------------------------------------------------
    o.mesure("m1_zonen", d.zonen);
    const signees = d.zonen.filter((z) => z.zeile);
    const roleAuLieuDuNom = signees.filter((z) => ROLLEN_LABEL.some((r) =>
      new RegExp("(^|[·\\s])" + r + "([·\\s]|$)").test(z.zeile)));
    if (signees.length > 0) {
      o.ok(roleAuLieuDuNom.length === 0,
        `④ Wortlaut 260 — la zone de signature ecrit un NOM, jamais un libelle de role`
        + ` (lignes lues : ${JSON.stringify(signees.map((z) => [z.label, z.zeile]))}`
        + ` ; fautives : ${JSON.stringify(roleAuLieuDuNom.map((z) => z.zeile))})`);
    } else {
      o.mesure("m1_aucune_signature_posee", d.zonen.map((z) => [z.label, z.stand]));
    }

    // ---------------------------------------------------------------
    //  ⑤ LA VUE EMPRUNTEE REGARDE, ELLE N AGIT PAS (Wortlaut 260)
    // ---------------------------------------------------------------
    o.ok(d.pad_la === false && d.unterschreiben_la === 0,
      `⑤ Wortlaut 260 — en vue empruntee, AUCUN pad de signature et aucun bouton pour signer :`
      + ` personne ne signe a la place de quelqu un (pad : ${d.pad_la}, boutons : ${d.unterschreiben_la})`);
    o.ok(d.zurueck_an_manager_la === 0,
      `⑤ en vue empruntee, le renvoi au manager est ABSENT par construction`
      + ` (MaDokument.jsx l.201 ; lu : ${d.zurueck_an_manager_la})`);
    o.ok(d.bearbeiten_la === 0 && d.versenden_la === 0,
      `⑤ un Mitarbeiter ne reecrit ni n envoie le document : ni champ, ni envoi`
      + ` (bearbeiten : ${d.bearbeiten_la}, versenden : ${d.versenden_la})`);

    // ---------------------------------------------------------------
    //  ③ LE LNW LISIBLE A 375 px
    // ---------------------------------------------------------------
    await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
    await o.attendre(1600);
    const p = await page.evaluate(MESURE_DOKUMENT);
    o.mesure("m1_dokument_375", p);
    o.ok(p.schirm_la, `③ le document reste rendu a 375 px (ecran : ${p.schirm_la})`);
    o.ok(p.page_scrollWidth <= p.page_clientWidth + 1,
      `③ a 375 px, aucun defilement horizontal de la page (${p.page_scrollWidth} vs ${p.page_clientWidth})`);
    o.ok(p.schirm_boite != null && p.schirm_boite.x >= 0
      && p.schirm_boite.x + p.schirm_boite.w <= p.fenetre.w + 1,
      `③ a 375 px, le cadre du document tient dans la largeur de la fenetre`
      + ` (cadre : ${JSON.stringify(p.schirm_boite)} ; fenetre : ${JSON.stringify(p.fenetre)})`);
    o.ok(p.coupes.length === 0,
      `③ a 375 px, aucun texte ni montant tronque dans sa boite (fautifs : ${JSON.stringify(p.coupes)})`);
    await page.setViewport({ width: 1280, height: 900 });
    await o.attendre(1200);

    // ---------------------------------------------------------------
    //  ② LA MAPPE REVIENT PAR « Zurück » / « Schließen »
    // ---------------------------------------------------------------
    const ferme = await page.evaluate(() => {
      const b = document.querySelector('[data-anker="dokument.schliessen"]')
        || document.querySelector('[data-anker="ma-dokument-zurueck"]');
      if (!b) return { ok: false, grund: "ni dokument.schliessen ni ma-dokument-zurueck a l ecran" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      const au = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
      if (!au || !(au === b || b.contains(au) || au.contains(b))) {
        return { ok: false, grund: `le point de la fermeture rend « ${au ? au.tagName : "null"} »`,
          boite: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } };
      }
      b.click();
      return { ok: true, texte: (b.textContent || "").trim().slice(0, 30),
        boite: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } };
    });
    o.mesure("m1_fermeture", ferme);
    o.ok(ferme.ok, `② la fermeture du document est atteignable${ferme.ok ? ` (« ${ferme.texte} »)` : ` — ${ferme.grund}`}`);
    if (ferme.ok) {
      await o.attendre(2400);
      const apres = await page.evaluate(MESURE_MAPPE);
      o.mesure("m1_mappe_revenue", apres);
      o.ok(apres.mappe_la === true && apres.dokument_tor === false,
        `② la Mappe REVIENT par la fermeture, et le document se retire`
        + ` (Mappe : ${apres.mappe_la}, porte du document : ${apres.dokument_tor})`);
      o.ok(apres.mappe_boite != null && apres.mappe_boite.w > 0 && apres.mappe_boite.h > 0,
        `② la Mappe revenue a un rectangle, pas seulement une classe`
        + ` (lu : ${JSON.stringify(apres.mappe_boite)})`);
    }

    // On rend l ecran comme on l a trouve : la vue empruntee se referme.
    const sortie = await zurueckZumMaster(page, o);
    o.mesure("m1_sortie_vue_empruntee", sortie);
  },
};
