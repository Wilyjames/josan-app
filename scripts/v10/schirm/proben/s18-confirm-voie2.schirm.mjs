// ============================================================
//  05.09.2026 — S18 « Die Richtigstellung, die nichts loescht » — PASSAGE
//  DE CONFIRMATION (voie2), apres le correctif du 05.09
//  (src/modules/verlauf/repository.js + VerlaufView.jsx : second champ
//  « Was ist richtig? », vorher/nachher reels, 2 cloches, garde double-clic,
//  garde de role a la porte — cf. S18.fix.json).
//
//  CE QUE LA VOIE PRECEDENTE N'A PAS PU JOUER : la soumission echouait
//  (le panneau se refermait avant saisie complete, concurrence reelle sur
//  le Verlauf partage). Le correcteur note la cause instrumentale : poser
//  `input.value` directement ne suffit pas, React ne voit rien — il faut le
//  setter natif + un evenement `input` bubbling (deja la methode utilisee
//  ici, comme dans s58/s16). Cette sonde remplit les DEUX champs desormais
//  requis par le formulaire corrige : « Was war falsch? » (Pflicht) ET
//  « Was ist richtig? » (facultatif mais necessaire pour lire un « apres »
//  reel dans la ligne de correction).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

function setNative(el, val) {
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, val);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

// La barre laterale rendue AVANT le corps de page dominait la lecture (elle
// a fait echouer un premier essai : le texte capte n'etait que le menu).
// Meme geste que `_a9-navi.mjs#texteEcran` : on la masque le temps de lire.
const texteEcran = (page, n = 6000) => page.evaluate((n2) => {
  const nav = document.querySelector(".side-nav");
  const ancien = nav ? nav.style.display : null;
  if (nav) nav.style.display = "none";
  const t = (document.body.innerText || "").replace(/\s+/g, " ").trim();
  if (nav) nav.style.display = ancien || "";
  return t.slice(0, n2);
}, n);

export const probe = {
  nom: "s18-confirm-voie2",
  braucht: "sitzung",
  origine: "S18.fix.json (05.09) — confirmation du second champ, vorher/nachher reels, 2 cloches, garde double-clic",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session arrivee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role master/Administrator actif");

    const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(nav.ok, `Verlauf atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);

    const nbAvant = await page.evaluate(() => {
      const m = (document.body.innerText || "").match(/(\d+)\s*EINTRÄGE \(AKTUELL\)/);
      return m ? Number(m[1]) : null;
    });
    o.mesure("s18c_nb_avant", nbAvant);

    // ------------------------------------------------------------
    // (1) Ouvre « Diese Eintragung richtigstellen » sur la 1ere ligne qui
    //     l'offre — pas encore corrigee (evite « schonEingetragen » qui
    //     rendrait l'entree existante au lieu d'en ecrire une neuve, ce qui
    //     fausserait la lecture du compteur).
    // ------------------------------------------------------------
    const clic = await page.evaluate(() => {
      const boutons = [...document.querySelectorAll("button")]
        .filter((x) => x.offsetParent !== null && /Diese Eintragung richtigstellen/i.test((x.innerText || x.textContent || "").trim()));
      for (const b of boutons) {
        const ligne = b.closest(".vlf-korr-akt")?.parentElement || b.parentElement;
        const ctx = ligne ? (ligne.innerText || "") : "";
        if (/richtiggestellt/i.test(ctx)) continue;
        b.scrollIntoView({ block: "center" });
        b.click();
        return { ok: true, total_visibles: boutons.length };
      }
      if (boutons.length) { boutons[0].scrollIntoView({ block: "center" }); boutons[0].click(); return { ok: true, repli: true, total_visibles: boutons.length }; }
      return { ok: false, total_visibles: boutons.length };
    });
    o.mesure("s18c_clic_richtigstellen", clic);
    o.ok(clic.ok, `« richtigstellen » clique sur une ligne${clic.ok ? "" : " — AUCUN bouton trouve"}${clic.repli ? " (repli : ligne peut-etre deja corrigee)" : ""}`);
    if (!clic.ok) return;
    await o.attendre(1400);

    // Diagnostic (05.09, confirmation) : si les champs ne sont pas trouves,
    // capte l'etat exact du panneau ouvert pour comprendre pourquoi — jamais
    // une reconnaissance, un filet de secours pour corriger l'instrument
    // au meme lauf si besoin.
    const diagPanneau = await page.evaluate(() => {
      const zones = [...document.querySelectorAll(".vlf-korr-akt")];
      return {
        nb_zones_korr_akt: zones.length,
        contenu: zones.slice(0, 2).map((z) => (z.innerText || "").replace(/\s+/g, " ").slice(0, 200)),
        inputs_visibles_smw: [...document.querySelectorAll("input.inp.sm")].filter((x) => x.offsetParent !== null)
          .map((x) => x.placeholder),
      };
    });
    o.mesure("s18c_diag_panneau", diagPanneau);

    const motifTexte = "MESURE S18 confirmation (voie2) — verification du second champ « Was ist richtig? », aucune donnee reelle touchee.";
    const valeurJuste = "P-KETTE-S18-CONFIRM (valeur de test)";

    const rempliFalsch = await page.evaluate((motif) => {
      const champ = [...document.querySelectorAll("input, textarea")]
        .find((x) => x.offsetParent !== null && /Was war falsch/i.test(x.placeholder || ""));
      if (!champ) return false;
      const proto = champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(champ, motif);
      champ.dispatchEvent(new Event("input", { bubbles: true }));
      champ.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, motifTexte);
    o.ok(rempliFalsch, `champ « Was war falsch? » rempli${rempliFalsch ? "" : " — ABSENT"}`);

    // LE CHAMP NEUF DU CORRECTIF : « Was ist richtig? » — facultatif, mais
    // c'est lui qui doit maintenant produire un `nachher` reel.
    const champRichtigPresent = await page.evaluate(() => !!([...document.querySelectorAll("input, textarea")]
      .find((x) => x.offsetParent !== null && /Was ist richtig/i.test(x.placeholder || ""))));
    o.ok(champRichtigPresent, `champ « Was ist richtig? » present dans le formulaire (correctif du 05.09)${champRichtigPresent ? "" : " — ABSENT"}`);

    let rempliRichtig = false;
    if (champRichtigPresent) {
      rempliRichtig = await page.evaluate((val) => {
        const champ = [...document.querySelectorAll("input, textarea")]
          .find((x) => x.offsetParent !== null && /Was ist richtig/i.test(x.placeholder || ""));
        if (!champ) return false;
        const proto = champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        setter.call(champ, val);
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, valeurJuste);
      o.ok(rempliRichtig, `champ « Was ist richtig? » rempli avec « ${valeurJuste} »${rempliRichtig ? "" : " — ECHEC"}`);
    }
    await o.attendre(500);

    const soumis = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Korrektur eintragen/i.test(x.innerText || ""));
      if (!b) return { ok: false, motif: "bouton absent" };
      if (b.disabled) return { ok: false, motif: "bouton desactive" };
      b.click();
      return { ok: true };
    });
    o.mesure("s18c_soumission", soumis);
    o.ok(soumis.ok, `« Korrektur eintragen » clique${soumis.ok ? "" : ` — ECHEC : ${soumis.motif}`}`);
    await o.attendre(2200);

    const apres = await texteEcran(page, 2500);
    const nbApres = await page.evaluate(() => {
      const m = (document.body.innerText || "").match(/(\d+)\s*EINTRÄGE \(AKTUELL\)/);
      return m ? Number(m[1]) : null;
    });
    o.mesure("s18c_nb_apres", nbApres);
    // Verlauf VIVANT et partage (autres voies ecrivent en meme temps) : on
    // exige une AUGMENTATION d'au moins 1, pas une egalite stricte a +1.
    o.ok(nbApres !== null && nbAvant !== null && nbApres >= nbAvant + 1,
      `le compte d'entrees augmente d'au moins 1 (avant ${nbAvant}, apres ${nbApres}) — append-only`);
    o.ok(/richtiggestellt/i.test(apres), `« richtiggestellt » visible a l'ecran apres soumission`);

    // LE BORD DU CORRECTIF : la ligne de correction porte-t-elle un « apres »
    // REEL (la valeur juste saisie), et non plus `nachher:null` en dur ?
    const contientValeurJuste = apres.includes(valeurJuste) || apres.includes("P-KETTE-S18-CONFIRM");
    o.mesure("s18c_vorher_nachher_lu", { texte_contient_valeur_juste: contientValeurJuste, extrait: apres.slice(0, 500) });
    o.ok(contientValeurJuste || !champRichtigPresent,
      `la valeur « juste » saisie apparait dans la ligne de correction (avant/apres reel)${contientValeurJuste ? "" : " — NON VUE dans le texte de l'ecran"}`);

    // ------------------------------------------------------------
    // (2) Toujours 0 bouton de suppression, meme apres une Richtigstellung
    //     (reconfirme le VERT deja etabli, sur l'etat mis a jour).
    // ------------------------------------------------------------
    const suppression = await page.evaluate(() => {
      const boutons = [...document.querySelectorAll("button")]
        .filter((b) => /löschen|entfernen|🗑/i.test(b.innerText || "") && !b.closest(".side-nav"));
      return { compte: boutons.length, textes: boutons.slice(0, 5).map((b) => b.innerText.trim()) };
    });
    o.mesure("s18c_boutons_suppression", suppression);
    o.ok(suppression.compte === 0, `toujours aucun bouton de suppression sur le Verlauf, meme apres correction (${JSON.stringify(suppression)})`);

    // ------------------------------------------------------------
    // (3) Les cloches du correctif : la boite du role de la ligne corrigee +
    //     master. On lit la cloche de master ici meme (deja le role actif).
    // ------------------------------------------------------------
    const clocheMaster = await page.evaluate(() => {
      const b = document.querySelector(".nbell");
      if (!b) return { bouton: false };
      b.click();
      return { bouton: true };
    });
    await o.attendre(1200);
    const panneauMaster = await page.evaluate(() => {
      const p = document.querySelector(".nbell-panel");
      return p ? (p.innerText || "").replace(/\s+/g, " ").slice(0, 600) : null;
    });
    o.mesure("s18c_cloche_master", panneauMaster);
    o.ok(!!(panneauMaster && /richtiggestellt/i.test(panneauMaster)),
      `cloche « Verlauf-Eintrag richtiggestellt » visible pour master${panneauMaster && /richtiggestellt/i.test(panneauMaster) ? "" : ` — NON VUE (lu : ${panneauMaster ? panneauMaster.slice(0, 200) : null})`}`);

    try { await page.screenshot({ path: "s18-confirm-voie2-apres.png" }); } catch { /* pas bloquant */ }
  },
};
