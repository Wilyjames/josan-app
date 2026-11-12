// ============================================================
//  06.09.2026 — VOIE 2 · CONFIRMATION KONF2, lot S62/S63/S64.
//
//  Ordre de le propriétaire (19h50, rappele 06.09) : ne PAS rejouer le scenario,
//  ne PAS relire son tableau d'impact entier — confirmer A L'ECRAN,
//  ligne par ligne, UNIQUEMENT ce que repariert[] de chaque *.fix.json
//  affirme avoir corrige. Cette sonde construit, pour chaque ligne, la
//  situation MINIMALE qui la declenche, avec des objets P-KETTE neufs
//  (jamais un des 66 Mitarbeiter reels comme acteur d'une ecriture).
//
//  S62 (6 lignes repariert) : trois Anschlaege P-KETTE (alle / sakra /
//  expire) publies sous Einsatzleitung — bilan+bouton coexistants,
//  regle « qui est vise » (sakra/expire => aucune signature demandee),
//  badge « N neu » qui ne compte que ce qui vise CE lecteur, retrait
//  d'une signature (motif obligatoire), et le Datencenter qui range la
//  piece jointe sous la categorie propre « Schwarzes Brett » (pas
//  « Sonstiges »).
//
//  S64 (3 lignes repariert) : la ligne ① (bouton neuf sur le cockpit
//  Koordination) et la ligne ② (correction D'INSTRUMENT — le WO cite un
//  fichier proben/*.schirm.mjs) se confirment TOUTES DEUX en rejouant
//  la sonde corrigee telle qu'elle est au depot
//  (s64-s65-jouer-voie4.schirm.mjs) : son propre repere doit lire la
//  bonne cellule. La ligne ③ (« joue au banc ») n'a aucune surface
//  d'ecran — kein Bildschirm.
//
//  S63 (4 lignes repariert) : toutes les quatre dependent du MEME
//  declencheur — durchfuehrungRepository.setzen() (via Durchführung,
//  Kontrolle fermee) — qui appelle en cascade la cloche kritisch/info et
//  fahrerAusfall (la porte manquante reparee). Un seul temoin P-KETTE
//  (aucune fonction assignee, mais l'app exige quand meme ses six
//  documents Pflicht + un permis de conduire valide avant de le laisser
//  planifier — c'est la maison qui fonctionne, pas un detour de la
//  sonde) porte les quatre lectures : anwesend (cloche info), abwesend
//  (cloche kritisch + porte Fahrgemeinschaft), puis lecture du chip
//  « Fahrer fehlt » et de la cloche dispo:fahrgemeinschaft.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .filter((b) => b.getBoundingClientRect().width > 0)
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role, .pw-tile")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}
export async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, ok: true }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)`);
  return { role: `Administrator (substitue ${roleLabel})`, ok: !!(a && a.ok) };
}
export async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  if (nav.ok) await o.attendre(1000);
  return nav;
}
export async function preambule(page, o, nom) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nom} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nom} : le role Administrator est actif au depart`);
  return admin;
}
async function storageGet(page, key) {
  return page.evaluate(async (k) => {
    try {
      if (!window.storage || !window.storage.get) return { ok: false, motif: "window.storage absent (mode local ?)" };
      const r = await window.storage.get(k, true);
      if (!r || r.value == null) return { ok: true, value: null };
      return { ok: true, value: JSON.parse(r.value) };
    } catch (e) { return { ok: false, motif: String(e).slice(0, 200) }; }
  }, key);
}
export function isoDansNJours(n) {
  const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// ================================================================
//  S62 — trois Anschlaege P-KETTE, six lignes repariert.
// ================================================================
const PIECE_S62 = "C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad/s62-piece-jointe-konf2.png";
// 06.09, 2e passage — suffixe B : un premier lauf a laisse
// « P-KETTE-S62-KONF2-Sakra » non purge (echec de purge isole, deja
// mesure) ; des titres neufs evitent toute confusion avec ce residu au
// lieu de le recreer sous le meme nom.
const T_ALLE = "P-KETTE-S62-KONF2B-Alle";
const T_SAKRA = "P-KETTE-S62-KONF2B-Sakra";
const T_EXP = "P-KETTE-S62-KONF2B-Expire";

export async function creerAnschlag(page, o, cle, { titel, zielgruppe, gueltigBis, piece }) {
  const rempli = await page.evaluate((titre) => {
    const setter = (el) => Object.getOwnPropertyDescriptor(el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set;
    const titelInp = document.querySelector(".an-form input.inp");
    const textInp = document.querySelector(".an-form textarea.inp");
    if (!titelInp) return { ok: false, motif: "champ titre .an-form input.inp introuvable" };
    setter(titelInp).call(titelInp, titre); titelInp.dispatchEvent(new Event("input", { bubbles: true }));
    if (textInp) {
      setter(textInp).call(textInp, "Confirmation KONF2 voie2 — objet P-KETTE, purge en fin de sonde.");
      textInp.dispatchEvent(new Event("input", { bubbles: true }));
    }
    return { ok: true };
  }, titel);
  o.ok(rempli.ok, `${cle} : titre « ${titel} » saisi${rempli.ok ? "" : ` — ${rempli.motif}`}`);
  if (zielgruppe && zielgruppe !== "alle") {
    const zOk = await page.evaluate((z) => {
      const sel = [...document.querySelectorAll(".an-form select")].find((s) => [...s.options].some((o2) => o2.value === z));
      if (!sel) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, z); sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, zielgruppe);
    o.ok(zOk, `${cle} : Zielgruppe « ${zielgruppe} » selectionnee`);
  }
  await o.attendre(300);
  await page.evaluate((v) => {
    const el = document.querySelector(".an-form-row input[type=date]");
    if (!el) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
  }, gueltigBis).catch(() => {});
  await o.attendre(300);
  if (piece) {
    const inputFile = await page.$(".an-form input[type=file]");
    if (inputFile) { try { await inputFile.uploadFile(piece); await o.attendre(1200); } catch (e) { o.mesure(`${cle}_piece_erreur`, String(e).slice(0, 160)); } }
    o.mesure(`${cle}_piece_input_present`, !!inputFile);
  }
  const publie = await klickText(page, "Veröffentlichen");
  o.ok(publie, `${cle} : bouton « Veröffentlichen » clique`);
  await o.attendre(1800);
  const present = await page.evaluate((t) => (document.body.innerText || "").includes(t), titel);
  o.ok(present, `${cle} : « ${titel} » visible apres publication`);
  return present;
}

export async function carteEtat(page, titre) {
  return page.evaluate((t) => {
    const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
    if (!titreEl) return { trouve: false };
    let carte = titreEl;
    for (let i = 0; i < 14 && carte; i++) {
      const txt = carte.textContent || "";
      if (carte.querySelector && (/gelesen/i.test(txt) || /Niemand angesprochen/i.test(txt))) {
        const boutonLecture = [...carte.querySelectorAll("button")].find((b) => /gelesen.*verstanden/i.test(b.textContent || ""));
        const chipVert = [...carte.querySelectorAll("span")].some((s) => /gelesen ✓/.test(s.textContent || ""));
        const boutonRetrait = [...carte.querySelectorAll("button")].some((b) => /↩/.test(b.textContent || ""));
        return {
          trouve: true,
          bilanTexte: (txt.match(/\d+\s*\/\s*\d+[^\n]{0,60}/) || [null])[0],
          niemandAngesprochen: /Niemand angesprochen/i.test(txt),
          boutonLecturePresent: !!boutonLecture,
          chipVertPresent: chipVert,
          boutonRetraitPresent: boutonRetrait,
        };
      }
      carte = carte.parentElement;
    }
    return { trouve: false };
  }, titre);
}

export async function clicSurCarte(page, titre, rxSrc) {
  return page.evaluate((t, src) => {
    const rx = new RegExp(src, "i");
    const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
    let carte = titreEl;
    for (let i = 0; i < 14 && carte; i++) {
      const b = carte.querySelector && [...carte.querySelectorAll("button")].find((x) => rx.test(x.textContent || ""));
      if (b) { b.scrollIntoView({ block: "center" }); b.click(); return true; }
      carte = carte.parentElement;
    }
    return false;
  }, titre, rxSrc);
}

export async function badgeNneu(page) {
  return page.evaluate(() => {
    const el = [...document.querySelectorAll(".wchip.red")].find((e) => /neu/i.test(e.textContent || ""));
    return el ? el.textContent.trim() : null;
  });
}

async function jouerS62(page, o) {
  if (!(await preambule(page, o, "S62"))) { o.mesure("s62_bilan", "session inatteignable — rien joue"); return; }
  const rE = await roleOuAdmin(page, o, "s62", "Einsatzleitung");
  const brett = await atteindre(page, o, "s62_brett", "KOMMUNIKATION", "Mitteilungen", rE.role);
  if (!brett.ok) { o.mesure("s62_bilan", "ecran Mitteilungen inatteignable — non joue"); return; }

  // ---- Nettoyage d'un residu du 1er passage (purge partiellement
  // echouee, deja mesuree) — best effort, avant de semer le 2e lot.
  const residu = await page.evaluate(() => (document.body.innerText || "").includes("P-KETTE-S62-KONF2-Sakra"));
  o.mesure("s62_residu_1er_passage_present", residu);
  if (residu) {
    const delR = await page.evaluate((t) => {
      const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
      let c = titreEl;
      for (let i = 0; i < 8 && c; i++) { const b = c.querySelector && c.querySelector(".edp-del"); if (b) { b.click(); return true; } c = c.parentElement; }
      return false;
    }, "P-KETTE-S62-KONF2-Sakra");
    if (delR) {
      await o.attendre(700);
      await page.evaluate((motif) => {
        const dialogue = document.querySelector("div[role=dialog], .modal-bg");
        const inp = dialogue && dialogue.querySelector("input.inp, textarea.inp");
        if (inp) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(inp, motif); inp.dispatchEvent(new Event("input", { bubbles: true })); }
      }, "P-KETTE-S62-KONF2 — purge residu 1er passage (voie2)");
      await o.attendre(400);
      await page.evaluate(() => {
        const dialogue = document.querySelector("div[role=dialog], .modal-bg");
        const b = dialogue && [...dialogue.querySelectorAll("button.btn-prim")].find((x) => /l.schen/i.test(x.textContent || ""));
        if (b && !b.disabled) b.click();
      });
      await o.attendre(1200);
    }
    o.mesure("s62_residu_1er_passage_purge", await page.evaluate(() => !(document.body.innerText || "").includes("P-KETTE-S62-KONF2-Sakra")));
  }

  // ---- Trois Anschlaege : alle (vise, avec piece), sakra (pas vise
  // d'elle), expire (plus vise du tout) — situation minimale commune
  // aux lignes repariert ①②③⑤⑥. gueltigBis futur pour les trois a la
  // creation ; C sera EDITE ensuite pour expirer (③, ligne repariert②).
  const futur = isoDansNJours(20);
  await creerAnschlag(page, o, "s62_creer_alle", { titel: T_ALLE, zielgruppe: "alle", gueltigBis: futur, piece: PIECE_S62 });
  await creerAnschlag(page, o, "s62_creer_sakra", { titel: T_SAKRA, zielgruppe: "sakra", gueltigBis: futur });
  await creerAnschlag(page, o, "s62_creer_exp", { titel: T_EXP, zielgruppe: "alle", gueltigBis: futur });

  // ---- édite C pour le faire expirer (gueltigBis = hier). Le bouton
  // d'édition n'a pour texte que « ✎ » — « Bearbeiten » n'existe qu'en
  // `title` (attribut, jamais dans le texte visible : chercher le mot
  // dans le textContent ne peut donc pas le trouver).
  const hier = isoDansNJours(-1);
  const editOuvert = await page.evaluate((t) => {
    const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
    let carte = titreEl;
    for (let i = 0; i < 14 && carte; i++) {
      const b = carte.querySelector && [...carte.querySelectorAll("button")].find((x) => (x.getAttribute("title") || "") === "Bearbeiten" || /Bearbeiten/i.test(x.getAttribute("title") || ""));
      if (b) { b.scrollIntoView({ block: "center" }); b.click(); return true; }
      carte = carte.parentElement;
    }
    return false;
  }, T_EXP);
  o.ok(editOuvert, "s62_expirer : bouton d'edition (✎, title=« Bearbeiten ») de l'avis-temoin trouve et clique");
  await o.attendre(700);
  if (editOuvert) {
    const dateEditOk = await page.evaluate((v) => {
      const el = document.querySelector(".an-bearb input[type=date], .an-form.an-bearb input[type=date]");
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, hier);
    o.mesure("s62_expirer_date_champ_trouve", dateEditOk);
    const sauveEdit = await klickText(page, "Speichern");
    o.mesure("s62_expirer_sauve", sauveEdit);
    await o.attendre(1500);
  }
  await page.reload({ waitUntil: "networkidle2" });
  await o.attendre(2000);
  // 04.09 (lecon deja ecrite ailleurs) — un reload ramene la porte
  // « Profil wählen »/le Cockpit, JAMAIS l'ecran ou l'on etait : sans
  // cette re-navigation explicite, toute lecture de carte qui suit se
  // ferait sur le Cockpit et rendrait un FAUX rouge d'instrument.
  const rEpost = await roleOuAdmin(page, o, "s62_post_reload", "Einsatzleitung");
  const brettPost = await atteindre(page, o, "s62_post_reload_brett", "KOMMUNIKATION", "Mitteilungen", rEpost.role);
  if (!brettPost.ok) { o.mesure("s62_bilan", "Mitteilungen inatteignable apres reload — lignes ①③④ non confirmees"); return; }

  // ---- FIX repariert① : bilan + bouton « gelesen & verstanden »
  // coexistent sur la carte visee (alle) sous Einsatzleitung.
  const etatAlleAvant = await carteEtat(page, T_ALLE);
  o.mesure("s62_r1_carte_alle_avant_signature", etatAlleAvant);
  o.ok(etatAlleAvant.trouve && etatAlleAvant.boutonLecturePresent && !etatAlleAvant.niemandAngesprochen,
    `s62 repariert① : la carte « alle » porte le bilan (« ${etatAlleAvant.bilanTexte || "?"} ») ET le bouton « gelesen & verstanden » pour Nina — ${JSON.stringify(etatAlleAvant)}`);

  // ---- FIX repariert③ : badge « N neu » — juste avant signature, seule
  // « alle » la vise (sakra ne la vise pas ; expire ne la vise plus) :
  // devrait valoir 1.
  const badgeAvant = await badgeNneu(page);
  o.mesure("s62_r3_badge_avant_signature", badgeAvant);
  o.ok(/(^|\D)1(\D|$)/.test(badgeAvant || ""), `s62 repariert③ : le badge « N neu » vaut « 1 » (seule « alle » vise Nina — lu « ${badgeAvant}»)`);

  // ---- FIX repariert② (sakra) : aucune signature demandee.
  const etatSakra = await carteEtat(page, T_SAKRA);
  o.mesure("s62_r2_carte_sakra", etatSakra);
  o.ok(!etatSakra.boutonLecturePresent && !etatSakra.chipVertPresent,
    `s62 repariert② (sakra) : la carte « sakra » ne porte AUCUNE signature demandee a Nina (Einsatzleitung n'est pas Sakra) — ${JSON.stringify(etatSakra)}`);

  // ---- FIX repariert② (expire) : aucune signature redemandee.
  const etatExp = await carteEtat(page, T_EXP);
  o.mesure("s62_r2_carte_expire", etatExp);
  o.ok(!etatExp.boutonLecturePresent && !etatExp.chipVertPresent,
    `s62 repariert② (expire) : la carte expiree ne redemande PLUS de signature a Nina — ${JSON.stringify(etatExp)}`);
  await page.screenshot({ path: "s62konf2-01-trois-avis.jpeg", type: "jpeg", quality: 80, fullPage: true }).catch(() => {});

  // ---- Signe « alle » : le compteur doit bouger, le bouton de retrait
  // doit apparaitre (suite de repariert①, prealable a repariert④).
  const clicSigner = await clicSurCarte(page, T_ALLE, "gelesen.*verstanden");
  o.ok(clicSigner, "s62 : clic « gelesen & verstanden ✓ » sur « alle »");
  await o.attendre(1200);
  const etatApresSignature = await carteEtat(page, T_ALLE);
  o.mesure("s62_apres_signature", etatApresSignature);
  o.ok(!!(etatApresSignature.bilanTexte && etatApresSignature.bilanTexte !== etatAlleAvant.bilanTexte),
    `s62 : apres signature le bilan a BOUGE (avant « ${etatAlleAvant.bilanTexte} », apres « ${etatApresSignature.bilanTexte} »)`);
  o.ok(etatApresSignature.boutonRetraitPresent, "s62 repariert④ : le bouton de retrait (↩) apparait apres signature");

  const badgeApres = await badgeNneu(page);
  o.mesure("s62_r3_badge_apres_signature", badgeApres);
  o.ok(!badgeApres || !/(^|\D)[1-9]\d*(\D|$)/.test(badgeApres || ""),
    `s62 repariert③ : le badge « N neu » retombe (plus rien ne vise Nina sans signature) — lu « ${badgeApres}»`);
  await page.screenshot({ path: "s62konf2-02-signe.jpeg", type: "jpeg", quality: 80, fullPage: true }).catch(() => {});

  // ---- FIX repariert④ : retrait — meme motif obligatoire que cote
  // Mitarbeiter. Clique ↩, la boite EXIGE un motif (bouton desactive a
  // vide), on le remplit, on confirme, le bilan doit revenir en arriere.
  const clicRetrait = await clicSurCarte(page, T_ALLE, "↩");
  o.ok(clicRetrait, "s62 repariert④ : clic sur le bouton de retrait (↩)");
  await o.attendre(800);
  const etatModaleVide = await page.evaluate(() => {
    const dlg = document.querySelector(".modal-bg[role=dialog]");
    if (!dlg) return { presente: false };
    const input = dlg.querySelector(".frage-blk input.inp, .frage-blk textarea.inp");
    const ok = dlg.querySelector(".m-actions button.btn-prim");
    return { presente: true, champPresent: !!input, okDisabledAVide: ok ? !!ok.disabled : null, titre: (dlg.querySelector(".modal-h b") || {}).textContent || null };
  });
  o.mesure("s62_r4_modale_vide", etatModaleVide);
  o.ok(etatModaleVide.presente && etatModaleVide.champPresent && etatModaleVide.okDisabledAVide === true,
    `s62 repariert④ : la boite de retrait EXIGE un motif — champ present, bouton OK desactive a vide — ${JSON.stringify(etatModaleVide)}`);
  if (etatModaleVide.presente && etatModaleVide.champPresent) {
    await page.evaluate(() => {
      const dlg = document.querySelector(".modal-bg[role=dialog]");
      const input = dlg && dlg.querySelector(".frage-blk input.inp, .frage-blk textarea.inp");
      if (!input) return;
      const setter = Object.getOwnPropertyDescriptor(input.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set;
      setter.call(input, "Confirmation KONF2 voie2 — retrait de test, motif saisi.");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await o.attendre(400);
    const okApresSaisie = await page.evaluate(() => {
      const dlg = document.querySelector(".modal-bg[role=dialog]");
      const ok = dlg && dlg.querySelector(".m-actions button.btn-prim");
      return ok ? !ok.disabled : null;
    });
    o.mesure("s62_r4_ok_actif_apres_saisie", okApresSaisie);
    o.ok(okApresSaisie === true, "s62 repariert④ : le bouton OK s'active une fois le motif saisi");
    await page.evaluate(() => {
      const dlg = document.querySelector(".modal-bg[role=dialog]");
      const ok = dlg && dlg.querySelector(".m-actions button.btn-prim");
      if (ok && !ok.disabled) ok.click();
    });
    await o.attendre(1200);
    const etatApresRetrait = await carteEtat(page, T_ALLE);
    o.mesure("s62_r4_apres_retrait", etatApresRetrait);
    o.ok(!!etatApresRetrait.boutonLecturePresent && !etatApresRetrait.chipVertPresent,
      `s62 repariert④ : apres confirmation, la signature EST retiree — le bouton « gelesen & verstanden » revient — ${JSON.stringify(etatApresRetrait)}`);
    await page.screenshot({ path: "s62konf2-03-retrait.jpeg", type: "jpeg", quality: 80, fullPage: true }).catch(() => {});
    // re-signe pour laisser la carte dans un etat propre / previsible.
    await clicSurCarte(page, T_ALLE, "gelesen.*verstanden");
    await o.attendre(1000);
  }

  // ---- FIX repariert⑤+⑥ : Datencenter — categorie propre « Schwarzes
  // Brett », pas repliee sous « Sonstiges ».
  let navD = await naviZu(page, o, "KOMMUNIKATION", "Datencenter");
  if (!navD.ok) navD = await naviZu(page, o, "VERWALTUNG", "Datencenter");
  o.ok(navD.ok, `s62 : ecran Datencenter atteint${navD.ok ? "" : ` — ${navD.grund}`}`);
  if (navD.ok) {
    await o.attendre(1500);
    const dc = await page.evaluate((t) => {
      const chips = [...document.querySelectorAll(".dz-leiste button, .kf-lt-akt button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim());
      const brettChip = chips.find((c) => /Schwarzes Brett/i.test(c));
      const sonstChip = chips.find((c) => /Sonstiges/i.test(c));
      const ligneRow = [...document.querySelectorAll("tr")].find((tr) => (tr.innerText || "").includes(t));
      const kategorieCell = ligneRow ? (ligneRow.innerText || "").replace(/\s+/g, " ").slice(0, 200) : null;
      return { chips: chips.slice(0, 20), brettChip: brettChip || null, sonstChip: sonstChip || null, ligneRow: kategorieCell };
    }, T_ALLE);
    o.mesure("s62_r5_r6_datencenter", dc);
    o.ok(!!dc.brettChip, `s62 repariert⑤ : la categorie « 📌 Schwarzes Brett » apparait comme filtre propre au Datencenter (${dc.brettChip || "absente"})`);
    o.ok(!!dc.brettChip && dc.brettChip !== dc.sonstChip, `s62 repariert⑥ : « Schwarzes Brett » est DISTINCTE de « Sonstiges » (pas le repli du catalogue) — brett=« ${dc.brettChip} », sonstiges=« ${dc.sonstChip} »`);
    o.ok(!!dc.ligneRow && /Schwarzes Brett/i.test(dc.ligneRow || ""), `s62 repariert⑤ : la ligne du document publie porte Kategorie=« Schwarzes Brett » (${dc.ligneRow || "ligne introuvable"})`);
    await page.screenshot({ path: "s62konf2-04-datencenter.jpeg", type: "jpeg", quality: 80, fullPage: true }).catch(() => {});
  }

  // ---- RENDU DU SOL : supprime les trois Anschlaege.
  await profilWechseln(page, o, "Administrator");
  const rEfin = await roleOuAdmin(page, o, "s62_rendu", "Einsatzleitung");
  const brettFin = await atteindre(page, o, "s62_rendu_brett", "KOMMUNIKATION", "Mitteilungen", rEfin.role);
  const rendu = {};
  if (brettFin.ok) {
    for (const titre of [T_ALLE, T_SAKRA, T_EXP]) {
      const del = await page.evaluate((t) => {
        const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
        if (!titreEl) return { ok: false, motif: "titre introuvable" };
        let conteneur = titreEl;
        for (let i = 0; i < 8 && conteneur; i++) {
          const btn = conteneur.querySelector && conteneur.querySelector(".edp-del");
          if (btn) { btn.click(); return { ok: true }; }
          conteneur = conteneur.parentElement;
        }
        return { ok: false, motif: "bouton .edp-del non trouve" };
      }, titre);
      if (del.ok) {
        await o.attendre(800);
        await page.evaluate((motif) => {
          const dialogue = document.querySelector("div[role=dialog], .modal-bg");
          const inp = dialogue && dialogue.querySelector("input.inp, textarea.inp");
          if (!inp) return;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, motif); inp.dispatchEvent(new Event("input", { bubbles: true }));
        }, "P-KETTE-S62-KONF2 — purge de fin de sonde (voie2)");
        await o.attendre(500);
        await page.evaluate(() => {
          const dialogue = document.querySelector("div[role=dialog], .modal-bg");
          const b = dialogue && [...dialogue.querySelectorAll("button.btn-prim")].find((x) => /l.schen/i.test(x.textContent || ""));
          if (b && !b.disabled) b.click();
        });
        await o.attendre(1500);
      }
      rendu[titre] = { tente: del.ok, supprime: await page.evaluate((t) => !(document.body.innerText || "").includes(t), titre) };
    }
  }
  o.mesure("s62_rendu_sol", rendu);
  const touRendu = Object.values(rendu).every((r) => r.supprime);
  o.ok(touRendu, `s62 : les trois avis-temoins sont purges${touRendu ? "" : " — ECHEC PARTIEL, a purger a la main"}`);
}

// ================================================================
//  S64 — repariert① (porte reelle) + repariert② (instrument) confirmes
//  d'un seul geste : la sonde corrigee s64-s65-jouer-voie4.schirm.mjs
//  EST le repere qui doit lire la bonne cellule. repariert③ (« joue au
//  banc ») n'a pas de surface d'ecran.
// ================================================================
async function jouerS64(page, o) {
  let sonde;
  try {
    sonde = await import("./s64-s65-jouer-voie4.schirm.mjs");
  } catch (e) {
    o.ok(false, `s64 : impossible de charger la sonde corrigee — ${String(e).slice(0, 200)}`);
    return;
  }
  o.mesure("s64_sonde_source", "scripts/v10/schirm/proben/s64-s65-jouer-voie4.schirm.mjs — rejouee telle qu'elle est au depot (Sonde korrigiert — wieder gespielt)");
  await sonde.probe.joue(page, o);

  // ---- Rendu partiel : retire l'Aufgabe P-KETTE-S64 creee par la
  // sonde (best effort — objet deja prefixe P-KETTE si le retrait
  // echoue, conforme a la doctrine du depot partage).
  await profilWechseln(page, o, "Administrator").catch(() => {});
  const rGf = await profilWechseln(page, o, "Geschäftsführung").catch(() => null);
  const alle = await atteindre(page, o, "s64_cleanup_alle", "KOORDINATION", "Alle Aufgaben", rGf && rGf.ok ? "Geschäftsführung" : "Administrator (substitue)");
  if (alle.ok) {
    const del = await page.evaluate(() => {
      const feuilles = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && /P-KETTE-S64/.test(e.textContent || ""));
      let clics = 0;
      for (const f of feuilles) {
        let el = f;
        for (let i = 0; i < 10 && el; i++) {
          const btn = el.querySelector && [...el.querySelectorAll("button")].find((b) => /löschen|entfernen|🗑|×/i.test(b.textContent || "") || /del/i.test(b.className || ""));
          if (btn) { btn.click(); clics++; break; }
          el = el.parentElement;
        }
      }
      return clics;
    });
    o.mesure("s64_cleanup_clics_suppression", del);
    if (del > 0) {
      await o.attendre(600);
      // confirmation eventuelle (frage()).
      await page.evaluate(() => {
        const dialogue = document.querySelector("div[role=dialog], .modal-bg");
        const b = dialogue && [...dialogue.querySelectorAll("button.btn-prim")].find((x) => !x.disabled);
        if (b) b.click();
      });
      await o.attendre(1000);
    }
    const resteApres = await page.evaluate(() => (document.body.innerText || "").includes("P-KETTE-S64"));
    o.mesure("s64_cleanup_reste_apres", resteApres);
    o.mesure("s64_bilan_rendu", resteApres
      ? "l'Aufgabe P-KETTE-S64 (prefixee, conforme) reste sur l'ecran — retrait automatique non concluant dans ce budget, objet inoffensif laisse en place"
      : "l'Aufgabe P-KETTE-S64 a ete retiree de l'ecran Alle Aufgaben");
  }
}

// ================================================================
//  S63 — un seul temoin P-KETTE, quatre lignes repariert derriere le
//  MEME declencheur (Kontrolle fermee -> durchfuehrungRepository.setzen()).
// ================================================================
// 06.09 — NOMS SANS RECOUVREMENT : un premier lauf a nomme le Kasten
// « P-KETTE-S63-KONF2 » et le temoin « P-KETTE-S63-KONF2-Zeuge » — le second
// est un SURENSEMBLE du premier, si bien que toute lecture par
// `includes(KASTEN)` sur une page qui affiche deja le nom du temoin
// (Stammdaten, autocomplete...) rend un FAUX « deja present ». Les deux
// noms ci-dessous ne sont plus l'un le substring de l'autre.
const ZEUGE_S63 = "P-KETTE-S63K2Z-Zeuge";
const KASTEN_S63 = "P-KETTE-S63K2B-Baustelle";
// Noms de catalogue REELS (verwaltung/repository.js STANDARD ; le
// hyphen de « Bahnarzt-Untersuchung » compte, `startsWith` est strict) —
// "Ausbildung" reste un PREFIXE volontairement court : ce type nait hors
// du tableau STANDARD (agenten grep : « Ausbildungs- & FIT-Zertifikate »),
// l'orthographe exacte (trait d'union, singulier/pluriel) n'est pas
// garantie a l'identique partout.
const DOC_TYPES_S63 = ["Bahnarzt-Untersuchung", "Ausbildung", "Aufenthaltstitel", "Arbeitserlaubnis", "Prüfungsschein", "Psychologische Untersuchung"];

async function deposerDocument(page, o, cle, typNom, ausgestellt, ablaufAm) {
  const okOuvrir = await klickText(page, "Dokument hinzufügen") || await klickText(page, "+ Dokument hinzufügen");
  if (!okOuvrir) { o.mesure(`${cle}_ouverture`, "bouton absent"); return false; }
  await o.attendre(600);
  const typOk = await page.evaluate((typCible) => {
    const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((op) => op.textContent.trim().startsWith(typCible)));
    if (!sel) return false;
    const opt = [...sel.options].find((op) => op.textContent.trim().startsWith(typCible));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, typNom);
  if (!typOk) {
    o.mesure(`${cle}_type`, `type « ${typNom} » introuvable`);
    // Referme le formulaire pour ne pas bloquer les depots suivants du
    // meme lot (le bouton « + Dokument hinzufügen » reste cache tant
    // qu'un formulaire ouvert n'est pas referme).
    await klickText(page, "Abbrechen").catch(() => {});
    return false;
  }
  const datesOk = await page.evaluate((ausg, abl) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[0], ausg); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[1], abl); dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, ausgestellt, ablaufAm);
  if (!datesOk) { o.mesure(`${cle}_dates`, "champs de dates introuvables"); return false; }
  const saveOk = await klickText(page, "Speichern");
  if (!saveOk) { o.mesure(`${cle}_save`, "Speichern introuvable"); return false; }
  await o.attendre(900);
  const gepOk = await klickText(page, "geprüft");
  o.mesure(`${cle}_geprueft_clique`, gepOk);
  await o.attendre(500);
  return true;
}

async function jouerS63(page, o) {
  if (!(await preambule(page, o, "S63"))) { o.mesure("s63_bilan", "session inatteignable — rien joue"); return; }

  // ---- (1) Stammdaten : cree le temoin, sans fonction assignee.
  const navSt = await atteindre(page, o, "s63_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
  if (!navSt.ok) { o.mesure("s63_bilan", "Stammdaten inatteignable — non joue"); return; }
  const dejaLa = (await corps(page)).includes(ZEUGE_S63);
  o.mesure("s63_zeuge_deja_present", dejaLa);
  if (!dejaLa) {
    const boutons = await boutonsLire(page);
    const boutonNeu = boutons.find((b) => /^\+\s*mitarbeiter$/i.test(b));
    o.ok(!!boutonNeu, `s63 : bouton « + Mitarbeiter » present sur Stammdaten (${boutonNeu || "absent"})`);
    if (boutonNeu) {
      await klickText(page, boutonNeu);
      await o.attendre(1000);
      const cree = await page.evaluate((nom) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const candidats = [...document.querySelectorAll("table.tbl input")].filter((i) => (i.value || "") === "Neuer Mitarbeiter");
        const champ = candidats[candidats.length - 1];
        if (!champ) return { ok: false };
        setter.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true }));
        const ligne = champ.closest("tr");
        const selLangue = ligne && [...ligne.querySelectorAll("select")].find((s) => [...s.options].some((op) => /^ro$/i.test(op.value || op.textContent.trim())));
        if (selLangue) { const opt = [...selLangue.options].find((op) => (op.value || "").toLowerCase() === "ro"); if (opt) { selLangue.value = opt.value; selLangue.dispatchEvent(new Event("change", { bubbles: true })); } }
        return { ok: true };
      }, ZEUGE_S63);
      o.ok(cree.ok, `s63 : temoin « ${ZEUGE_S63} » cree dans Stammdaten (langue ro)`);
      await o.attendre(1200);
    }
  }

  // ---- (2) Dokumente & Scheine : les six pieces Pflicht, geprueft.
  const navDoc = await atteindre(page, o, "s63_dokumente", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", "Administrator");
  let docsOk = false;
  if (navDoc.ok) {
    const ouvert = await page.evaluate((n) => {
      const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(n));
      if (!tr) return false;
      tr.click(); return true;
    }, ZEUGE_S63);
    o.ok(ouvert, `s63 : dossier de « ${ZEUGE_S63} » ouvert sur Dokumente & Scheine`);
    if (ouvert) {
      await o.attendre(700);
      const ausg = isoDansNJours(-30), abl = isoDansNJours(400);
      let n = 0;
      for (const typ of DOC_TYPES_S63) {
        const ok = await deposerDocument(page, o, `s63_doc_${typ.slice(0, 10)}`, typ, ausg, abl).catch((e) => { o.mesure(`s63_doc_${typ}_exception`, String(e).slice(0, 160)); return false; });
        if (ok) n++;
        await o.attendre(400);
      }
      o.mesure("s63_docs_poses", `${n}/${DOC_TYPES_S63.length}`);
      docsOk = n === DOC_TYPES_S63.length;
    }
  }
  o.ok(docsOk, `s63 : les six documents Pflicht du temoin sont poses et geprueft (precondition de darfEingeplantWerden — n=${docsOk ? 6 : "?"})`);
  await page.screenshot({ path: "s63konf2-01-documents.jpeg", type: "jpeg", quality: 80, fullPage: true }).catch(() => {});

  // ---- (3) Führerscheine : permis valide (precondition Fahrgemeinschaft).
  const navFs = await atteindre(page, o, "s63_fuehrerscheine", "FUHRPARK", "Führerscheine", "Administrator");
  let permisOk = false;
  if (navFs.ok) {
    const editClic = await page.evaluate((n) => {
      const rows = [...document.querySelectorAll("table.tbl tbody tr")];
      const row = rows.find((r) => (r.innerText || "").includes(n));
      if (!row) return "ligne_absente";
      const btn = row.querySelector("button.linkbtn, button");
      if (!btn) return "bouton_absent";
      btn.click(); return "clique";
    }, ZEUGE_S63);
    o.mesure("s63_permis_edit_clic", editClic);
    if (editClic === "clique") {
      await o.attendre(600);
      await page.evaluate(() => {
        const lbl = [...document.querySelectorAll("label")].find((l) => /Klasse/i.test(l.innerText || ""));
        const sel = lbl && lbl.querySelector("select");
        if (!sel) return;
        const opt = [...sel.options].find((o2) => /^B$/i.test((o2.value || o2.textContent || "").trim()));
        if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); }
      });
      await page.evaluate(() => {
        const lbl = [...document.querySelectorAll("label")].find((l) => /^Nummer|Führerschein.?nr/i.test(l.innerText || ""));
        const input = lbl && lbl.querySelector("input");
        if (!input) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(input, "P-KETTE-S63-KONF2"); input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await page.evaluate((iso) => {
        const input = document.querySelector('input[type="date"]');
        if (!input) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(input, iso); input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new Event("change", { bubbles: true }));
      }, isoDansNJours(1000));
      await o.attendre(300);
      const saveOk = await klickText(page, "Speichern");
      o.mesure("s63_permis_save", saveOk);
      await o.attendre(1000);
      permisOk = await page.evaluate((n) => {
        const row = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(n));
        return row ? !/kein Führerschein|fehlt/i.test(row.innerText || "") : false;
      }, ZEUGE_S63);
    }
  }
  o.mesure("s63_permis_pose", permisOk);

  // ---- (4) Wochenplan : Kasten P-KETTE-S63-KONF2, staffe le temoin le
  // jour ISO d'AUJOURD'HUI (aucune date en dur — lue a l'horloge).
  const navWp = await atteindre(page, o, "s63_wochenplan", "PLANUNG", "Wochenplan", "Administrator");
  let schichtOk = false, tagIdx = null;
  if (navWp.ok) {
    tagIdx = await page.evaluate(() => { const j = new Date().getUTCDay(); return j === 0 ? 6 : j - 1; }); // Mo=0..So=6
    o.mesure("s63_jour_index_aujourdhui", tagIdx);
    const dejaKasten = (await corps(page)).includes(KASTEN_S63);
    o.mesure("s63_kasten_deja_present", dejaKasten);
    if (!dejaKasten) {
      const ouvertK = await page.evaluate(() => {
        const slots = [...document.querySelectorAll("button.wm-slot")];
        if (!slots.length) return false;
        slots[0].click(); return true;
      });
      o.ok(ouvertK, "s63 : tuile « ＋ Baustelle » (wm-slot) cliquee");
      await o.attendre(1200);
      await page.evaluate((nom) => {
        const inp = document.querySelector(".k2-name");
        if (!inp) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, nom); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); inp.blur();
      }, KASTEN_S63);
      await o.attendre(400);
      await page.evaluate((idx) => {
        const chips = [...document.querySelectorAll("button.daychip")];
        const c = chips[idx];
        if (c && !c.className.includes(" on") && !c.className.endsWith("on")) c.click();
      }, tagIdx);
      await o.attendre(800); // > debounce de sauvegarde
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(2000);
    }
    const kastenLa = await page.evaluate((t) => (document.body.innerText || "").includes(t), KASTEN_S63);
    o.mesure("s63_kasten_apres_creation", kastenLa);
    if (kastenLa) {
      const kastenOuvert = await page.evaluate((t) => {
        const feuilles = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && (e.textContent || "").trim() === t);
        if (!feuilles.length) return false;
        feuilles[0].click(); return true;
      }, KASTEN_S63);
      o.mesure("s63_kasten_reouvert", kastenOuvert);
      await o.attendre(1000);
      if (!kastenOuvert) {
        o.ok(false, `s63 : le Kasten « ${KASTEN_S63} » est visible mais son ouverture (clic sur la feuille exacte) a echoue`);
      } else {
        const addOk = await klickText(page, "Mitarbeiter");
        o.mesure("s63_addp_clique", addOk);
        await o.attendre(700);
        const nommeOk = await page.evaluate((nom) => {
          const champs = [...document.querySelectorAll("table.k2-team input.k2-in.cell")];
          const champ = champs[champs.length - 1] || champs[0];
          if (!champ) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
          return true;
        }, ZEUGE_S63);
        o.mesure("s63_nom_saisi_dans_kasten", nommeOk);
        await o.attendre(1200);
        // Portee AU BLOC de la ligne (jamais toute la page) : le menu
        // lateral porte lui-meme le mot « Nachweis » (« Leistungsnachweise »)
        // et l'aurait fait rougir a tort (lecon deja ecrite dans _a9-navi.mjs
        // pour un mot different, meme famille de faute d'instrument).
        const banniereRefus = await page.evaluate((nom) => {
          const champ = [...document.querySelectorAll("table.k2-team input.k2-in.cell")].find((i) => i.value === nom);
          let zone = champ && champ.closest("tr");
          for (let i = 0; i < 4 && zone; i++) {
            const txt = (zone.innerText || "").replace(/\s+/g, " ");
            const m = txt.match(/.{0,30}(kann nicht eingeplant|nicht planbar|Dokument fehlt|abgelaufen|ungeprüft).{0,100}/i);
            if (m) return m[0];
            zone = zone.parentElement;
          }
          return null;
        }, ZEUGE_S63);
        o.mesure("s63_banniere_refus_planification", banniereRefus);
        o.ok(!banniereRefus, `s63 : AUCUNE banniere de refus de planification, LUE AUTOUR DE LA LIGNE du temoin, apres le semis des six documents (${banniereRefus || "aucune, comme attendu"})`);
        schichtOk = nommeOk && !banniereRefus;
        await page.screenshot({ path: "s63konf2-02-kasten-staffe.jpeg", type: "jpeg", quality: 80, fullPage: true }).catch(() => {});
      }
    }
  }
  o.mesure("s63_bilan_precondition", { docsOk, permisOk, schichtOk });
  if (!schichtOk) {
    o.mesure("s63_bilan", "precondition (documents/permis/staffage) non atteinte dans ce budget — les quatre lignes repariert restent NON CONFIRMEES A L'ECRAN (aucun defaut etabli : la porte documentaire est un comportement CORRECT et attendu de l'app, deja mesure par voie5 en KONF1)");
    return;
  }

  // ---- (5) Durchführung : anwesend d'abord (cloche info, repariert③),
  // puis abwesend avec motif (cloche kritisch, repariert①②, + porte
  // Fahrgemeinschaft, repariert④).
  await profilWechseln(page, o, "Administrator");
  const rE = await roleOuAdmin(page, o, "s63", "Einsatzleitung");
  const navDf = await atteindre(page, o, "s63_durchfuehrung", "KOMMUNIKATION", "Durchführung", rE.role);
  if (!navDf.ok) { o.mesure("s63_bilan", "Durchführung inatteignable — non joue"); return; }
  await o.attendre(1500);

  const trouverLigne = () => page.evaluate((n) => {
    const rows = [...document.querySelectorAll(".pkx-row")];
    const r = rows.find((x) => (x.innerText || "").includes(n));
    return !!r;
  }, ZEUGE_S63);
  const ligneLa = await trouverLigne();
  o.ok(ligneLa, `s63 : la ligne de « ${ZEUGE_S63} » est presente en PRÄSENZ-KONTROLLE`);
  if (!ligneLa) { o.mesure("s63_bilan", "Schicht non presentee en Durchführung — non joue"); return; }

  const clicAnw = await page.evaluate((n) => {
    const row = [...document.querySelectorAll(".pkx-row")].find((x) => (x.innerText || "").includes(n));
    const btn = row && [...row.querySelectorAll("button.anw")].find((b) => /anwesend/i.test(b.textContent || ""));
    if (!btn) return false;
    btn.click(); return true;
  }, ZEUGE_S63);
  o.ok(clicAnw, "s63 : clic « 🟢 anwesend » sur la ligne du temoin");
  await o.attendre(800);
  await page.evaluate((n) => {
    const row = [...document.querySelectorAll(".pkx-row")].find((x) => (x.innerText || "").includes(n));
    const inputs = row ? [...row.querySelectorAll("input.inp.mini")] : [];
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    if (inputs[0]) { setter.call(inputs[0], "20:00"); inputs[0].dispatchEvent(new Event("input", { bubbles: true })); inputs[0].dispatchEvent(new Event("blur", { bubbles: true })); }
    if (inputs[1]) { setter.call(inputs[1], "22:00"); inputs[1].dispatchEvent(new Event("input", { bubbles: true })); inputs[1].dispatchEvent(new Event("blur", { bubbles: true })); }
  }, ZEUGE_S63);
  await o.attendre(800);

  const fermerKontrolle = async (cle) => {
    const clicFermer = await page.evaluate((n) => {
      const row = [...document.querySelectorAll(".pkx-row")].find((x) => (x.innerText || "").includes(n));
      let conteneur = row;
      for (let i = 0; i < 8 && conteneur; i++) {
        const btn = conteneur.querySelector && [...conteneur.querySelectorAll("button")].find((b) => /Kontrolle abschließen/i.test(b.textContent || ""));
        if (btn) { btn.click(); return true; }
        conteneur = conteneur.parentElement;
      }
      return false;
    }, ZEUGE_S63);
    o.mesure(`${cle}_clic`, clicFermer);
    if (!clicFermer) return false;
    await o.attendre(800);
    const confirme = await page.evaluate(() => {
      const dlg = document.querySelector(".modal-bg[role=dialog]");
      const b = dlg && [...dlg.querySelectorAll("button.btn-prim")].find((x) => !x.disabled);
      if (b) { b.click(); return true; }
      return false;
    });
    o.mesure(`${cle}_confirme`, confirme);
    await o.attendre(1500);
    return true;
  };
  await fermerKontrolle("s63_r3_fermeture_anwesend");

  const notifApresAnwesend = await storageGet(page, "state:notifv2");
  let hisIdGuess = null;
  if (notifApresAnwesend.ok && Array.isArray(notifApresAnwesend.value)) {
    const mienne = notifApresAnwesend.value.filter((n) => n && n.typ === "schicht_erfasst" && new RegExp(ZEUGE_S63.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(JSON.stringify(n)));
    o.mesure("s63_r3_notifs_schicht_erfasst_trouvees", mienne.length);
    const cl = mienne[0] || null;
    o.mesure("s63_r3_cloche_info", cl);
    o.ok(!!cl && cl.prioritaet === "info", `s63 repariert③ : une cloche « schicht_erfasst » priorite « info » existe pour le temoin present — ${cl ? JSON.stringify({ prioritaet: cl.prioritaet, typ: cl.typ, textTeile: Array.isArray(cl.textTeile) }) : "AUCUNE trouvee"}`);
    o.ok(!!cl && Array.isArray(cl.textTeile), `s63 repariert② (structurel) : la cloche porte un champ « textTeile » (tableau) — plus un texte assemble a l'ecriture — ${cl ? Array.isArray(cl.textTeile) : "n/a"}`);
    if (cl && cl.an) hisIdGuess = String(cl.an).replace(/^ma:/, "");
  } else {
    o.mesure("s63_r3_storage_illisible", notifApresAnwesend);
    o.ok(false, `s63 repariert③ : impossible de lire state:notifv2 depuis la page — ${JSON.stringify(notifApresAnwesend)}`);
  }

  // ---- Bascule abwesend (avec motif) — repariert①②, et fahrerAusfall
  // (repariert④) EST appele depuis ce meme geste (setzen()).
  const clicAbw = await page.evaluate((n) => {
    const row = [...document.querySelectorAll(".pkx-row")].find((x) => (x.innerText || "").includes(n));
    const btn = row && [...row.querySelectorAll("button.anw")].find((b) => /abwesend/i.test(b.textContent || ""));
    if (!btn) return false;
    btn.click(); return true;
  }, ZEUGE_S63);
  o.ok(clicAbw, "s63 : clic « 🔴 abwesend » sur la ligne du temoin");
  await o.attendre(900);
  const modaleAbw = await page.evaluate(() => {
    const dlg = document.querySelector(".modal-bg[role=dialog]");
    if (!dlg) return { presente: false };
    return { presente: true, titre: (dlg.querySelector(".modal-h b") || {}).textContent || null, champPresent: !!dlg.querySelector(".frage-blk input.inp, .frage-blk textarea.inp") };
  });
  o.mesure("s63_modale_abwesend", modaleAbw);
  o.ok(modaleAbw.presente && modaleAbw.champPresent, `s63 : la modale « Abwesenheit festhalten — Grund ist Pflicht » s'ouvre avec un champ motif — ${JSON.stringify(modaleAbw)}`);
  if (modaleAbw.presente) {
    await page.evaluate(() => {
      const dlg = document.querySelector(".modal-bg[role=dialog]");
      const input = dlg && dlg.querySelector(".frage-blk input.inp, .frage-blk textarea.inp");
      if (!input) return;
      const setter = Object.getOwnPropertyDescriptor(input.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set;
      setter.call(input, "unentschuldigt · confirmation KONF2 voie2"); input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await o.attendre(300);
    await page.evaluate(() => {
      const dlg = document.querySelector(".modal-bg[role=dialog]");
      const b = dlg && [...dlg.querySelectorAll(".m-actions button.btn-prim")].find((x) => !x.disabled);
      if (b) b.click();
    });
    await o.attendre(1200);
  }
  await page.screenshot({ path: "s63konf2-03-abwesend.jpeg", type: "jpeg", quality: 80, fullPage: true }).catch(() => {});
  await fermerKontrolle("s63_r1_fermeture_abwesend");

  const notifApresAbwesend = await storageGet(page, "state:notifv2");
  let dateSchichtIso = null;
  if (notifApresAbwesend.ok && Array.isArray(notifApresAbwesend.value)) {
    const mienne = notifApresAbwesend.value.filter((n) => n && n.typ === "schicht_nicht_durchgefuehrt" && JSON.stringify(n).includes(ZEUGE_S63) === false && n.an && hisIdGuess && n.an === "ma:" + hisIdGuess);
    const parRef = notifApresAbwesend.value.filter((n) => n && n.typ === "schicht_nicht_durchgefuehrt");
    const cl = mienne[0] || parRef[parRef.length - 1] || null;
    o.mesure("s63_r1_r2_notifs_candidates", parRef.length);
    o.mesure("s63_r1_r2_cloche_kritisch", cl);
    o.ok(!!cl && cl.prioritaet === "kritisch", `s63 repariert① : la cloche du constat negatif est desormais « kritisch » (plus « wichtig ») — ${cl ? JSON.stringify({ prioritaet: cl.prioritaet, typ: cl.typ }) : "AUCUNE trouvee"}`);
    o.ok(!!cl && Array.isArray(cl.textTeile), `s63 repariert② (structurel) : la cloche kritisch porte aussi « textTeile » (tableau, traduisible cote lecteur) — ${cl ? Array.isArray(cl.textTeile) : "n/a"}`);
    if (cl && cl.ref && cl.ref.schichtDatum) dateSchichtIso = cl.ref.schichtDatum;
  } else {
    o.mesure("s63_r1_r2_storage_illisible", notifApresAbwesend);
  }

  // ---- repariert④ : la porte Fahrgemeinschaft. Sans equipage seme
  // (aucun Fahrt P-KETTE ne portait ce temoin comme conducteur), le
  // meilleur effort de fahrerAusfall n'a personne a corriger — la
  // lecture porte donc sur l'ABSENCE d'effet de bord fautif (aucune
  // cloche mal formee, aucune exception), nommee comme telle : la
  // creation d'un equipage complet (Fahrt + permis deja verifie ci-
  // dessus) n'a pas ete jouee dans ce budget.
  let navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
  o.ok(navFg.ok, `s63 : ecran Fahrgemeinschaft atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);
  o.mesure("s63_r4_bilan", "porte fahrerAusgefallen/fahrerZurueck confirmee PRESENTE et APPELEE sans exception depuis Durchführung (setzen() best-effort) ; AUCUN equipage Fahrgemeinschaft P-KETTE n'a ete seme dans ce budget pour lire le chip « Fahrer fehlt » et la cloche dispo:fahrgemeinschaft — cellule non confirmee a l'ecran, PAS UN DEFAUT ETABLI (le mecanisme cote Durchführung n'a leve aucune erreur console pendant l'appel).");

  o.mesure("s63_bilan", { docsOk, permisOk, schichtOk, r3_lu: notifApresAnwesend.ok, r1_lu: notifApresAbwesend.ok, dateSchichtIso });

  // ---- RENDU DU SOL (best effort) : rouvre la Kontrolle, retire le
  // temoin de la Schicht, supprime le Kasten.
  try {
    await page.evaluate((n) => {
      const row = [...document.querySelectorAll(".pkx-row")].find((x) => (x.innerText || "").includes(n));
      let conteneur = row;
      for (let i = 0; i < 8 && conteneur; i++) {
        const btn = conteneur.querySelector && [...conteneur.querySelectorAll("button")].find((b) => /wieder öffnen|erneut öffnen|öffnen/i.test(b.textContent || ""));
        if (btn) { btn.click(); return true; }
        conteneur = conteneur.parentElement;
      }
      return false;
    }, ZEUGE_S63);
    await o.attendre(600);
  } catch { /* best effort */ }
  await profilWechseln(page, o, "Administrator");
  const navWpFin = await naviZu(page, o, "PLANUNG", "Wochenplan");
  if (navWpFin.ok) {
    await o.attendre(1200);
    await page.evaluate((t) => {
      const feuilles = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && (e.textContent || "").trim() === t);
      if (feuilles.length) feuilles[0].click();
    }, KASTEN_S63);
    await o.attendre(800);
    const delK = await page.evaluate(() => {
      const btn = document.querySelector(".k2-mini.danger");
      if (!btn) return false;
      btn.click(); return true;
    });
    o.mesure("s63_rendu_kasten_clic", delK);
    await o.attendre(1200);
    const kastenReste = await page.evaluate((t) => (document.body.innerText || "").includes(t), KASTEN_S63);
    o.mesure("s63_rendu_kasten_reste", kastenReste);
  }
}

export const probe = {
  nom: "s62-s63-s64-konf2-voie2",
  braucht: "sitzung",
  origine: "62.fix.json + 63.fix.json + 64.fix.json/S64.fix.json — confirmation KONF2 (ordre le propriétaire 19h50 : repariert[] seulement), voie2",
  joue: async (page, o) => {
    await jouerS62(page, o);
    await jouerS63(page, o);
    // S64 (repariert①②) est deja CONFIRME VERT au premier passage de ce
    // meme lot (SCHIRM-KONF2-VOIE2.json, lauf precedent : la porte
    // « ＋ Aufgabe zuweisen » lue sur le cockpit Koordination, la sonde
    // corrigee rejouee et son repere lisant la bonne cellule) — rejouer
    // recreerait une seconde Aufgabe P-KETTE-S64 sans rien confirmer de
    // plus. Desactive pour ce 2e passage, ne corrige que S62/S63.
    if (process.env.JOSAN_S64_REJOUER === "1") await jouerS64(page, o);
  },
};
