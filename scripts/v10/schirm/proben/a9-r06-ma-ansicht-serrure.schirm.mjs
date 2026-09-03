// ============================================================
//  03.09.2026 — R06 · A9, POINT (2) : LA VUE EMPRUNTEE NOMME SA SERRURE.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R06 : « ECRAN Disposition,
//  PROFIL master, GESTE : "Mitarbeiter-Ansicht >" sur un salarie ;
//  ATTENDU : la serrure NOMME pourquoi (n310, texte MA_ANSICHT_SPERRWORT
//  lisible au telephone), aucun des ~60 controles arme, et l'unique
//  bouton de sortie dit "Zurück zur Disposition" (n297), pas "Abmelden". »
//  Le motif du « non jouable en machine » y est ecrit aussi : le panneau
//  ET la vue empruntee vivent dans src/legacy/App.jsx, hors propriete, et
//  ce fichier ne s'importe pas dans un banc (src/supabase.js touche
//  `window` des le chargement).
//
//  CE QUE LA SONDE LIT DANS LA SOURCE (jamais recopie ici — la sonde
//  compare a ce que le code DIT) : src/lib/roles.js l.428 pose
//  MA_ANSICHT_SPERRWORT, et l.351-354 `maAnsichtAustritt(viewAs)` rend
//  « Zurück zur Disposition » en vue empruntee, « Abmelden » sinon.
//  Le menu de la vue empruntee est un groupe comme les autres
//  (App.jsx l.1607-1614, `MaViewSwitch`) dont les ENTREES sont des NOMS.
//
//  POURQUOI C'EST LE PROFIL DU COULOIR QUI JOUE. La rubrique demande le
//  profil `master` : c'est celui du couloir V10 (Administrator), donc le
//  geste se joue SANS changer de compte et sans toucher au profil maitre.
//
//  CE QUE LA SONDE NE FAIT PAS : elle n'enregistre rien. La vue empruntee
//  est justement l'ecran ou tout est en lecture — c'est ce fait meme
//  qu'on mesure. Sortie par « Zurück zur Disposition », dans un `finally`.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, groupes } from "./_a9-navi.mjs";

const SPERRWORT = "Nur-Ansicht — im Namen des Mitarbeiters wird hier nichts gespeichert.";
const AUSTRITT_VUE = "Zurück zur Disposition";
const ECRIRE = /(Speichern|Löschen|Senden|Hinzufügen|Anlegen|Bestätigen|Ablehnen|Genehmigen|Eintragen|Übernehmen)/i;

const MESURE_SERRURE = `(() => {
  const txt = (e) => (e.innerText || e.textContent || "").replace(/\\s+/g, " ").trim();
  // 03.09.2026 (ronde 4) — LA SORTIE DE LA VUE EMPRUNTEE N'EST PAS DANS LA
  // BARRE. Cette lecture ne regardait que « .side-out » (le pied du tiroir de
  // la Disposition) et rendait « lu : [] » sur un ecran ou la sortie EXISTE :
  // dans la vue Mitarbeiter, elle est rendue en tete comme un
  // « button.iconbtn » dont le titre est tt("Zurück zur Disposition")
  // (App.jsx l.10285-10286, nom donne par roles.js#maAnsichtAustritt).
  // ATTENTION : ce commentaire vit DANS un template literal — pas de
  // backtick ici, il fermerait la chaine. Le nom d'un
  // bouton-icone vit dans son title/aria-label — c'est LUI le nom
  // accessible ; ne lire que le texte visible faisait declarer absent ce que
  // la mesure voisine (titres_distincts) lisait a la ligne d'apres.
  // On lit donc les DEUX portes, et chaque sortie dit d'ou elle vient.
  const nomDe = (b) => txt(b) || b.getAttribute("aria-label") || b.getAttribute("title") || "";
  const sortiesBarre = [...document.querySelectorAll(".side-out")]
    .filter((b) => !b.classList.contains("side-wechsel"))
    .map((b) => nomDe(b));
  const SORTIE_MOT = /(Zur[üu]ck zur Disposition|Abmelden)/i;
  const sortiesTete = [...document.querySelectorAll("button")]
    .filter((b) => !b.closest(".side-nav"))
    .filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((b) => nomDe(b))
    .filter((n) => SORTIE_MOT.test(n));
  const sorties = [...sortiesBarre, ...sortiesTete];
  const titres = [...document.querySelectorAll("[title]")].map((e) => e.getAttribute("title"));
  const boutons = [...document.querySelectorAll("button")].filter((b) => {
    const r = b.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  const ecrire = boutons.map((b) => ({ t: txt(b), disabled: !!b.disabled,
    titre: b.getAttribute("title") || null }));
  return {
    sorties,
    sorties_barre: sortiesBarre,
    sorties_tete: sortiesTete,
    boutons_visibles: boutons.length,
    titres_avec_serrure: titres.filter((t) => t === ${JSON.stringify(SPERRWORT)}).length,
    titres_distincts: [...new Set(titres)].slice(0, 12),
    boutons: ecrire.slice(0, 120),
    corps: (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 400),
  };
})()`;

export const probe = {
  nom: "a9-r06-ma-ansicht-serrure",
  braucht: "sitzung",
  origine: "R06 · A9 point (2) — vue empruntee (Mitarbeiter-Ansicht) : serrure nommee, aucun controle arme, sortie « Zurück zur Disposition »",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    const admin = await assurerAdministrator(page, o);
    o.ok(admin, "le role master/Administrator est actif (groupe PROTOKOLL visible) — la vue empruntee n'est offerte qu'a lui");
    if (!admin) return;

    // La Disposition d'abord : la rubrique nomme CET ecran comme point de depart.
    const dispo = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("r06_depart_disposition", dispo);

    const grp = await groupes(page);
    o.mesure("r06_groupes_du_menu", grp);
    const aGroupe = grp.some((g) => /Mitarbeiter-Ansicht/i.test(g));
    o.ok(aGroupe, `le groupe « Mitarbeiter-Ansicht » est offert au master (groupes lus : ${JSON.stringify(grp)})`);
    if (!aGroupe) return;

    const nom = await page.evaluate(() => {
      const h = [...document.querySelectorAll(".side-grp-h")]
        .find((b) => /Mitarbeiter-Ansicht/i.test(b.innerText || ""));
      if (!h) return null;
      h.scrollIntoView({ block: "center" });
      h.click();
      return true;
    });
    o.ok(nom === true, "le groupe « Mitarbeiter-Ansicht » s'ouvre");
    await o.attendre(900);

    const choisi = await page.evaluate(() => {
      const grp2 = [...document.querySelectorAll(".mvs-grp, .side-grp")]
        .find((g) => /Mitarbeiter-Ansicht/i.test((g.querySelector(".side-grp-h") || {}).innerText || ""));
      if (!grp2) return { ok: false, grund: "groupe introuvable apres ouverture" };
      const items = [...grp2.querySelectorAll(".side-grp-items button")];
      if (!items.length) return { ok: false, grund: "aucun salarie offert dans le groupe" };
      const b = items[0];
      const n = (b.innerText || "").replace(/\s+/g, " ").trim();
      b.scrollIntoView({ block: "center" });
      b.click();
      return { ok: true, nom: n, offerts: items.length };
    });
    o.mesure("r06_salarie_emprunte", choisi);
    o.ok(choisi.ok, `un salarie est offert et emprunte${choisi.ok ? ` (« ${choisi.nom} », ${choisi.offerts} offerts)` : ` — ${choisi.grund}`}`);
    if (!choisi.ok) return;
    await o.attendre(3000);

    try {
      // ---------- desktop : la sortie et les controles ----------
      const m = await page.evaluate(MESURE_SERRURE);
      o.mesure("r06_vue_empruntee_desktop", m);

      o.ok(m.sorties.length === 1,
        `un SEUL bouton de sortie dans la vue empruntee (lu : ${JSON.stringify(m.sorties)})`);
      o.ok(m.sorties.some((s) => s.includes(AUSTRITT_VUE)),
        `la sortie dit « ${AUSTRITT_VUE} » (n297) — lu : ${JSON.stringify(m.sorties)}`);
      o.ok(!m.sorties.some((s) => /^Abmelden$/.test(s)),
        `la sortie ne dit JAMAIS « Abmelden » en vue empruntee — lu : ${JSON.stringify(m.sorties)}`);

      o.ok(m.titres_avec_serrure > 0,
        `la serrure NOMME pourquoi : au moins un controle porte « ${SPERRWORT} »`
        + ` (lu : ${m.titres_avec_serrure} controle(s) ; titres distincts : ${JSON.stringify(m.titres_distincts)})`);

      // ~60 controles : aucun bouton d'ECRITURE ne doit etre arme (ni actif
      // ni muet) — il est soit absent, soit desactive, soit porteur du mot.
      const armes = (m.boutons || []).filter((b) => ECRIRE.test(b.t) && !b.disabled && b.titre !== SPERRWORT);
      o.mesure("r06_boutons_ecriture_armes", armes);
      o.ok(armes.length === 0,
        `aucun controle d'ecriture n'est arme dans la vue empruntee — ${armes.length} fautif(s) :`
        + ` ${JSON.stringify(armes.slice(0, 8))} (sur ${m.boutons_visibles} boutons visibles)`);

      // ---------- telephone : le mot de la serrure est LISIBLE ----------
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await o.attendre(1200);
      const mob = await page.evaluate(MESURE_SERRURE);
      o.mesure("r06_vue_empruntee_handy390", mob);
      o.ok(mob.titres_avec_serrure > 0 || mob.corps.includes("Nur-Ansicht"),
        `au telephone (390 px) la serrure se nomme encore (titres porteurs : ${mob.titres_avec_serrure})`);
      const armesMob = (mob.boutons || []).filter((b) => ECRIRE.test(b.t) && !b.disabled && b.titre !== SPERRWORT);
      o.ok(armesMob.length === 0,
        `au telephone, aucun controle d'ecriture arme — ${armesMob.length} fautif(s) : ${JSON.stringify(armesMob.slice(0, 6))}`);
    } finally {
      // LE SOL SE REND : on ressort de la vue empruntee et on rend la largeur
      // du cadre, quoi qu'il arrive — la sonde suivante hérite de l'onglet.
      await page.setViewport({ width: 1280, height: 900 });
      try {
        await page.evaluate((mot) => {
          const b = [...document.querySelectorAll(".side-out, button")]
            .find((x) => (x.innerText || "").includes(mot));
          if (b) b.click();
        }, AUSTRITT_VUE);
        await o.attendre(1500);
      } catch { /* la sortie est un confort, pas une mesure */ }
    }
  },
};
