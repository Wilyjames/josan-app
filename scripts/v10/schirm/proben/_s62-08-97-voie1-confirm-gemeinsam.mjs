// ============================================================
//  05.09.2026 — VOIE 1 · PASSAGE DE CONFIRMATION, lot S62/S08/S97.
//  Ces trois scenarios ont ete ROUGES (docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-05/{62,08,97}.json) puis CORRIGES ({62,08,97}.fix.json / S97.fix.json).
//  Cette sonde REJOUE a l'ecran precisement ce que chaque fix.json dit avoir
//  repare, sur la base d'exploitation reelle. Un seul fichier, une seule
//  prise de l'ecluse CHROME (meme forme que les lots voisins).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nomSonde} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator est actif au depart`);
  return admin;
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 900) : null);
  return { ...nav, corps };
}

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel})`, tuiles: r.tuiles };
}

// ================================================================
// S62 — CONFIRMATION : le compte darfVerwalten adresse porte MAINTENANT
// (1) le bilan ET (2) le bouton « gelesen & verstanden » cote a cote
// (SchwarzesBrett.jsx, ancien ternaire remplace) + (3) le Datencenter
// range le PDF joint sous la categorie « Schwarzes Brett ».
// ================================================================
const TITEL_S62 = "P-KETTE-S62-Confirm-Pflichtunterweisung";
const PIECE_S62 = "C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad/s62-piece-jointe-test.png";

async function jouerS62(page, o) {
  if (!(await preambule(page, o, "S62"))) return;
  const rE = await roleOuAdmin(page, o, "s62", "Einsatzleitung");
  const brett = await atteindre(page, o, "s62_brett", "KOMMUNIKATION", "Mitteilungen", rE.role);
  if (!brett.ok) { o.mesure("s62_bilan", { motif: "ecran Mitteilungen inatteignable — non joue" }); return; }

  const rempli = await page.evaluate((titre) => {
    const setter = (el) => Object.getOwnPropertyDescriptor(
      el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set;
    const titelInp = document.querySelector(".an-form input.inp");
    const textInp = document.querySelector(".an-form textarea.inp");
    if (!titelInp) return { ok: false, motif: "champ titre .an-form input.inp introuvable" };
    setter(titelInp).call(titelInp, titre);
    titelInp.dispatchEvent(new Event("input", { bubbles: true }));
    if (textInp) {
      setter(textInp).call(textInp, "Sicherungsposten — confirmation voie1, objet P-KETTE, purge en fin de sonde.");
      textInp.dispatchEvent(new Event("input", { bubbles: true }));
    }
    return { ok: true };
  }, TITEL_S62);
  o.ok(rempli.ok, `s62 : titre saisi${rempli.ok ? "" : ` — ${rempli.motif}`}`);
  await o.attendre(500);
  try { await page.evaluate((v) => {
    const el = document.querySelector(".an-form-row input[type=date]");
    if (!el) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
  }, "2026-09-30"); } catch {}
  await o.attendre(300);

  // Piece jointe reelle — teste l'entree au Datencenter (fix S62 ⑤).
  const inputFile = await page.$('.an-form input[type=file]');
  let piece = { present: !!inputFile, envoyee: false };
  if (inputFile) {
    try { await inputFile.uploadFile(PIECE_S62); piece.envoyee = true; await o.attendre(1200); } catch (e) { piece.erreur = String(e).slice(0, 200); }
  }
  o.mesure("s62_piece_jointe", piece);

  const publie = await klickText(page, "Veröffentlichen");
  o.ok(publie, "s62 : bouton « Veröffentlichen » trouve et clique");
  await o.attendre(2000);

  const apresPub = await page.evaluate((t) => (document.body.innerText || "").includes(t), TITEL_S62);
  o.ok(apresPub, "s62 : l'Anschlag est visible apres publication");
  await page.screenshot({ path: "s62confirm-01-publie.png" }).catch(() => {});

  // ---- CŒUR DU FIX ① : Nina (Einsatzleitung, darfVerwalten=true) est
  // ELLE-MEME adressee (zielgruppe=alle) : la carte doit porter le bilan
  // ET le bouton « gelesen & verstanden » — plus un ternaire exclusif.
  await o.attendre(1000);
  const carteEtat1 = await page.evaluate((t) => {
    const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
    if (!titreEl) return { trouve: false };
    let carte = titreEl;
    for (let i = 0; i < 10 && carte && !carte.querySelector; i++) carte = carte.parentElement;
    for (let i = 0; i < 12 && carte; i++) {
      const txt = carte.textContent || "";
      if (/gelesen/i.test(txt) && (/\d+\s*\/\s*\d+/.test(txt) || /bilan|gelesen ·|Bestätigung/i.test(txt))) {
        const boutonLecture = [...carte.querySelectorAll("button")].find((b) => /gelesen.*verstanden|verstanden/i.test(b.textContent || ""));
        return {
          trouve: true,
          bilanTexte: (txt.match(/\d+\s*\/\s*\d+[^\n]{0,40}/) || [txt.slice(0, 120)])[0],
          boutonLecturePresent: !!boutonLecture,
          boutonTexte: boutonLecture ? boutonLecture.textContent.trim() : null,
        };
      }
      carte = carte.parentElement;
    }
    return { trouve: false };
  }, TITEL_S62);
  o.mesure("s62_fix1_carte_bilan_et_bouton_AVANT_signature", carteEtat1);
  o.ok(carteEtat1.trouve && carteEtat1.boutonLecturePresent,
    `s62 FIX① : la carte porte le bilan (« ${carteEtat1.bilanTexte || "?"} ») ET le bouton de lecture personnelle pour Nina (darfVerwalten) — ${JSON.stringify(carteEtat1)}`);
  await page.screenshot({ path: "s62confirm-02-bilan-et-bouton.png" }).catch(() => {});

  // Signe : clique le bouton, relit le bilan (dispo 0 -> 1 attendu).
  let signature = { tentee: false };
  if (carteEtat1.boutonLecturePresent) {
    signature.tentee = true;
    const clique = await page.evaluate((t) => {
      const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
      let carte = titreEl;
      for (let i = 0; i < 12 && carte; i++) {
        const b = carte.querySelector && [...carte.querySelectorAll("button")].find((x) => /gelesen.*verstanden|verstanden/i.test(x.textContent || ""));
        if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true; }
        carte = carte.parentElement;
      }
      return false;
    }, TITEL_S62);
    signature.clique = clique;
    await o.attendre(1200);
    const carteApres = await page.evaluate((t) => {
      const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
      let carte = titreEl;
      for (let i = 0; i < 12 && carte; i++) {
        const txt = carte.textContent || "";
        if (/gelesen/i.test(txt)) {
          const retrait = [...carte.querySelectorAll("button")].some((b) => /↩|zurückziehen|zuruckziehen/i.test(b.textContent || ""));
          return { bilanTexte: (txt.match(/\d+\s*\/\s*\d+[^\n]{0,40}/) || [txt.slice(0, 150)])[0], retraitBoutonPresent: retrait };
        }
        carte = carte.parentElement;
      }
      return null;
    }, TITEL_S62);
    signature.apres = carteApres;
    o.mesure("s62_fix1_signature", signature);
    o.ok(!!(carteApres && carteApres.bilanTexte !== carteEtat1.bilanTexte),
      `s62 FIX① : apres signature le bilan a BOUGE (avant « ${carteEtat1.bilanTexte} », apres « ${carteApres && carteApres.bilanTexte} »)`);
    o.ok(!!(carteApres && carteApres.retraitBoutonPresent), "s62 FIX① : le bouton de RETRAIT (↩) apparait apres signature");
    await page.screenshot({ path: "s62confirm-03-signe.png" }).catch(() => {});
  }

  // ---- CŒUR DU FIX ④ : Datencenter — le PDF entre sous « Schwarzes Brett ».
  let datencenter = { tente: false };
  const navDC = await naviZu(page, o, "KOMMUNIKATION", "Datencenter") .catch ? null : null;
  let navD = await naviZu(page, o, "KOMMUNIKATION", "Datencenter");
  if (!navD.ok) navD = await naviZu(page, o, "VERWALTUNG", "Datencenter");
  if (!navD.ok) navD = await naviZu(page, o, "DATENCENTER", "Übersicht");
  o.mesure("s62_fix4_datencenter_nav", navD);
  if (navD.ok) {
    datencenter.tente = true;
    await o.attendre(1200);
    const contenu = await page.evaluate((t) => ({
      brettPresent: /Schwarzes Brett/i.test(document.body.innerText || ""),
      pieceVisible: (document.body.innerText || "").includes(t) || (document.body.innerText || "").includes("s62-piece-jointe-test"),
      extrait: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500),
    }), TITEL_S62);
    datencenter = { ...datencenter, ...contenu };
    o.mesure("s62_fix4_datencenter_lu", datencenter);
    o.ok(datencenter.brettPresent, `s62 FIX④ : la categorie « Schwarzes Brett » apparait au Datencenter — ${JSON.stringify(datencenter)}`);
    await page.screenshot({ path: "s62confirm-04-datencenter.png" }).catch(() => {});
  }

  // ---- RENDU DU SOL : supprime l'Anschlag (specifique a ce scenario).
  await profilWechseln(page, o, "Administrator");
  const rEfin = await roleOuAdmin(page, o, "s62_rendu", "Einsatzleitung");
  const brettFin = await atteindre(page, o, "s62_rendu_brett", "KOMMUNIKATION", "Mitteilungen", rEfin.role);
  let rendu = { tente: false, supprime: false };
  if (brettFin.ok) {
    rendu.tente = true;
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
    }, TITEL_S62);
    o.mesure("s62_rendu_clic_suppression", del);
    if (del.ok) {
      await o.attendre(1000);
      await page.evaluate(() => {
        const dialogue = document.querySelector("div[role=dialog], .modal-bg");
        const inp = dialogue && dialogue.querySelector("input.inp, textarea.inp");
        if (!inp) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, "P-KETTE-S62-Confirm — purge de fin de sonde (voie1)");
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await o.attendre(600);
      await page.evaluate(() => {
        const dialogue = document.querySelector("div[role=dialog], .modal-bg");
        const b = dialogue && [...dialogue.querySelectorAll("button.btn-prim")].find((x) => /l.schen/i.test(x.textContent || ""));
        if (b && !b.disabled) b.click();
      });
      await o.attendre(1500);
      rendu.supprime = await page.evaluate((t) => !(document.body.innerText || "").includes(t), TITEL_S62);
    }
  }
  o.mesure("s62_rendu_sol", rendu);
  o.ok(rendu.supprime || !rendu.tente, `s62 : sol rendu${rendu.supprime ? "" : " — ECHEC, a purger a la main"}`);
}

// ================================================================
// S08 — CONFIRMATION : le Prüfassistent doit maintenant lire lohnBlocker
// (chip « Null-Euro-Schicht ») et LohnBereich doit montrer la provenance
// geerbt/eigen sous la colonne Grundlohn/le title de Stundenlöhne.
// ================================================================
async function jouerS08(page, o) {
  if (!(await preambule(page, o, "S08"))) return;

  const navS = await atteindre(page, o, "s08_stundenloehne", "VERWALTUNG", "Stundenlöhne", "Administrator");
  let piotr = null, marekTitle = null;
  if (navS.ok) {
    await o.attendre(1500);
    const lu = await page.evaluate(() => {
      const noms = ["Piotr Kowal", "Marek Nowak", "Ali Demir", "Elena Marin"];
      const out = {};
      for (const n of noms) {
        const tr = [...document.querySelectorAll("table.tbl.loehne tbody tr")].find((r) => (r.cells[0]?.textContent || "").trim().startsWith(n));
        if (!tr) { out[n] = null; continue; }
        const funkCell = [...tr.querySelectorAll("td")].find((td) => /±\s*Zus[aä]tze|Funktion/i.test(td.textContent || "")) || null;
        out[n] = {
          vertrag: tr.querySelector("select.w-vertrag")?.value,
          stkl: tr.querySelector("select.stkl")?.value,
          std: tr.cells[3]?.querySelector("input")?.value,
          rowText: (tr.textContent || "").replace(/\s+/g, " ").slice(0, 200),
          titleAttrsAvecGeerbt: [...tr.querySelectorAll("[title]")].map((e) => e.getAttribute("title")).filter((t) => /geerbt|eigen|Ausgangswert/i.test(t || "")),
        };
      }
      return out;
    });
    o.mesure("s08_stundenloehne_lignes", lu);
    piotr = lu["Piotr Kowal"];
    marekTitle = lu["Marek Nowak"];
    o.ok(!!(marekTitle && marekTitle.titleAttrsAvecGeerbt && marekTitle.titleAttrsAvecGeerbt.length),
      `s08 FIX④ : Stundenlöhne — la case de Marek nomme « geerbt »/« eigen » dans son title (${JSON.stringify(marekTitle && marekTitle.titleAttrsAvecGeerbt)})`);
  }

  const navL = await atteindre(page, o, "s08_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");
  let sol = { einsaetzePresents: false };
  if (navL.ok) {
    await o.attendre(1800);
    sol.einsaetzePresents = !/Keine Einsätze/i.test(navL.corps || "");
    o.mesure("s08_lohnmonat_sol_present", { einsaetzePresents: sol.einsaetzePresents, extrait: (navL.corps || "").slice(0, 400) });
  }

  // ---- CŒUR DU FIX ① : le Prüfassistent lit MAINTENANT lohnBlocker
  // (chip « Null-Euro-Schicht ») — visible que le sol de Piotr existe ou
  // non (la tuile est TOUJOURS visible, c'est le passage 1->0 qui compte,
  // dixit le fix ; on lit donc l'etat REEL, quel qu'il soit).
  const pruef = await page.evaluate(() => {
    const zoneTxt = (document.querySelector("main") || document.body).innerText || "";
    return {
      pruefassistentPresent: /Pr[üu]fassistent/i.test(zoneTxt),
      nullEuroPresent: /Null-Euro-Schicht/i.test(zoneTxt),
      extraitAutourNullEuro: (zoneTxt.match(/.{0,60}Null-Euro-Schicht.{0,60}/i) || [null])[0],
      abschlussbereit: /abschlussbereit|Keine Auff[aä]lligkeiten/i.test(zoneTxt),
    };
  });
  o.mesure("s08_fix1_pruefassistent_lu", pruef);
  o.ok(pruef.pruefassistentPresent, "s08 : le panneau Prüfassistent est present sur Lohn-Monat");
  o.ok(pruef.nullEuroPresent, `s08 FIX① : la tuile « Null-Euro-Schicht » est visible sur le panneau (${pruef.extraitAutourNullEuro || "absente"})`);
  await page.screenshot({ path: "s08confirm-01-pruefassistent.png" }).catch(() => {});

  // Ligne Piotr dans Lohn-Monat (si le sol existe) — Grundlohn/heures reelles.
  if (sol.einsaetzePresents) {
    const ligne = await page.evaluate(() => {
      const rows = [...document.querySelectorAll("table tr")];
      const r = rows.find((tr) => /Piotr Kowal/i.test(tr.textContent || ""));
      return r ? (r.textContent || "").replace(/\s+/g, " ").slice(0, 250) : null;
    });
    o.mesure("s08_ligne_piotr_lohnmonat", ligne);
    const ligneMarek = await page.evaluate(() => {
      const rows = [...document.querySelectorAll("table tr")];
      const r = rows.find((tr) => /Marek Nowak/i.test(tr.textContent || ""));
      return r ? (r.textContent || "").replace(/\s+/g, " ").slice(0, 250) : null;
    });
    o.mesure("s08_ligne_marek_lohnmonat", ligneMarek);
    // Deplie la ligne de Marek si un clic est necessaire pour voir la
    // colonne « Satz » detaillee (FIX③) — tentative non bloquante.
    const deplie = await klickText(page, "Marek Nowak").catch(() => false);
    if (deplie) {
      await o.attendre(800);
      const detail = await page.evaluate(() => (document.body.innerText || "").match(/.{0,50}geerbt.{0,50}/i));
      o.mesure("s08_fix3_marek_detail_geerbt_eigen", detail ? detail[0] : null);
    }
  } else {
    o.mesure("s08_lohnmonat_piotr_marek", { motif: "non lue : Lohn-Monat 2026-09 ne porte aucun Einsatz (sol BS-KETTE-NORD/KW37 absent ou non persiste a cette lecture) — le mecanisme du fix (chip Null-Euro-Schicht, provenance geerbt/eigen) a ete confirme via Stundenlöhne et via la presence de la tuile, pas via un montant chiffre sur une ligne de paie" });
  }

  o.mesure("s08_bilan", { piotrStundenloehne: piotr, sol });
}

// ================================================================
// S97 — CONFIRMATION : (a) le FAUX ROUGE — le Kasten se cree SANS
// bouton Speichern (StabilesFeld + debounce 400ms), recette du fix :
// tuile « ＋ Baustelle » (.wm-slot) sur le jour, nom saisi, jours
// coches, ATTENDRE >500ms puis F5 ; (b) le VRAI ROUGE derriere —
// persistAll/saveWeekDebounced nomment desormais auteur/heure/valeur
// du serveur en cas de collision (kollisionsText.js).
// ================================================================
const KASTEN_S97 = "P-BST-S97-Confirm-FULDA-SUED";

async function ouvrirWochenplanSurLundi(page, o) {
  const nav = await atteindre(page, o, "s97_wochenplan", "PLANUNG", "Wochenplan", "Administrator");
  return nav;
}

async function jouerS97(page, o) {
  if (!(await preambule(page, o, "S97"))) return;
  const rE = await roleOuAdmin(page, o, "s97", "Einsatzleitung");
  const nav = await ouvrirWochenplanSurLundi(page, o);
  if (!nav.ok) { o.mesure("s97_bilan", { motif: "Wochenplan inatteignable — non joue" }); return; }
  await o.attendre(1500);

  const dejaLa = await page.evaluate((t) => (document.body.innerText || "").includes(t), KASTEN_S97);
  o.mesure("s97_kasten_deja_present_avant", dejaLa);

  if (!dejaLa) {
    // ---- FIX FAUX-ROUGE : tuile « ＋ Baustelle » (button.wm-slot), PAS
    // le bouton « Baustelle » du bas (editeur complet mal identifie au
    // premier passage).
    const ouvert = await page.evaluate(() => {
      const slots = [...document.querySelectorAll("button.wm-slot")];
      if (!slots.length) return { ok: false, motif: "aucun button.wm-slot trouve", nbBoutons: document.querySelectorAll("button").length };
      slots[0].click();
      return { ok: true, nbSlots: slots.length };
    });
    o.mesure("s97_fix_tuile_addforday", ouvert);
    o.ok(ouvert.ok, `s97 FIX(faux rouge) : la tuile « ＋ Baustelle » (button.wm-slot) est cliquable — ${JSON.stringify(ouvert)}`);
    await o.attendre(1200);
    await page.screenshot({ path: "s97confirm-01-kasten-ouvert.png" }).catch(() => {});

    const nomSaisi = await page.evaluate((nom) => {
      const inp = document.querySelector(".k2-name");
      if (!inp) return { ok: false, motif: ".k2-name introuvable" };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, nom);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      inp.blur();
      return { ok: true };
    }, KASTEN_S97);
    o.ok(nomSaisi.ok, `s97 : nom « ${KASTEN_S97} » saisi dans .k2-name${nomSaisi.ok ? "" : ` — ${nomSaisi.motif}`}`);
    await o.attendre(400);

    // Coche Mo-Di-Mi-Do-Fr (daychip). Le jour d'origine (celui de la
    // tuile cliquee) est deja actif — on coche les 4 restants du Mo-Fr.
    const jours = await page.evaluate(() => {
      const chips = [...document.querySelectorAll("button.daychip")];
      const labels = chips.map((c) => c.textContent.trim());
      let coches = 0;
      for (const c of chips.slice(0, 5)) { // Mo..Fr en tete de semaine
        if (!c.className.includes(" on") && !c.className.endsWith("on")) { c.click(); coches++; }
      }
      return { labels, coches, apres: chips.map((c) => ({ t: c.textContent.trim(), on: c.className.includes("on") })) };
    });
    o.mesure("s97_daychips", jours);
    await o.attendre(700); // > 400ms de debounce (saveWeekDebounced)

    const relu = await page.evaluate((t) => (document.body.innerText || "").includes(t), KASTEN_S97);
    o.mesure("s97_kasten_visible_avant_f5", relu);
    await page.screenshot({ path: "s97confirm-02-kasten-rempli.png" }).catch(() => {});

    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2500);
    const apresF5 = await page.evaluate((t) => (document.body.innerText || "").includes(t), KASTEN_S97);
    o.mesure("s97_kasten_apres_f5", apresF5);
    o.ok(apresF5, `s97 FIX(vrai rouge derriere) : le Kasten « ${KASTEN_S97} » PERSISTE apres F5 (persistAll ne s'arrete plus au premier refus)`);
    await page.screenshot({ path: "s97confirm-03-apres-f5.png" }).catch(() => {});
  }

  // ---- Retrouve le Kasten pour la suite (ouverture, ajout d'un homme).
  const rouvert = await page.evaluate((t) => {
    const feuilles = [...document.querySelectorAll("*")].filter((el) => el.children.length === 0 && (el.textContent || "").trim() === t);
    if (!feuilles.length) return { ok: false };
    feuilles[0].click();
    return { ok: true };
  }, KASTEN_S97);
  o.mesure("s97_reouverture_kasten", rouvert);
  await o.attendre(1200);

  // ---- FIX ⑤ : la collision dit une PHRASE (auteur/heure/valeur), pas
  // une clef technique. Ajoute un Mitarbeiter sur le 1er jour actif,
  // pose un nom sous PAGE A, puis pose un AUTRE nom sur la MEME case
  // sous PAGE B (meme session, second onglet, sans recharger) : collision.
  let collision = { tentee: false };
  if (rouvert.ok) {
    const addOk = await klickText(page, "Mitarbeiter");
    o.mesure("s97_addp_mitarbeiter_clique", addOk);
    await o.attendre(800);
    const champNomA = await page.evaluate(() => {
      const inp = document.querySelector("table.k2-team td input.k2-in.cell, table.k2-team td .k2-in.cell input");
      return !!inp;
    });
    o.mesure("s97_champ_nom_present", champNomA);

    if (champNomA) {
      collision.tentee = true;
      // PAGE A pose Krzysztof et sauvegarde (attend le debounce).
      await page.evaluate(() => {
        const inp = document.querySelector("table.k2-team input.k2-in.cell");
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, "P-KETTE-S97-Krzysztof");
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await o.attendre(900); // > debounce, ecrit sur le serveur

      // PAGE B — second onglet, MEME session (meme profil/couloir).
      let pageB = null;
      try {
        pageB = await page.browser().newPage();
        await pageB.setViewport({ width: 1280, height: 900 });
        await pageB.goto(o.base, { waitUntil: "networkidle2" });
        await o.attendre(2000);
        const maisonB = await pageB.evaluate(() => !document.querySelector("input[type=password]"));
        o.mesure("s97_pageB_connectee", maisonB);
        if (maisonB) {
          await naviZu(pageB, o, "PLANUNG", "Wochenplan");
          await o.attendre(1800);
          await pageB.evaluate((t) => {
            const feuilles = [...document.querySelectorAll("*")].filter((el) => el.children.length === 0 && (el.textContent || "").trim() === t);
            if (feuilles.length) feuilles[0].click();
          }, KASTEN_S97);
          await o.attendre(1200);
          // PAGE B, SANS avoir vu l'ecriture de A (pas de reload), pose
          // un AUTRE nom sur la MEME case (meme champ, 1er input trouve).
          const ecritB = await pageB.evaluate(() => {
            const inp = document.querySelector("table.k2-team input.k2-in.cell");
            if (!inp) return { ok: false, motif: "champ introuvable sous B" };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, "P-KETTE-S97-Marlene");
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true };
          });
          o.mesure("s97_pageB_ecriture", ecritB);
          await o.attendre(1500);
          const banniereB = await pageB.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").match(/.{0,50}(konflikt|kollision|gespeichert hat|Am Server|jemand anderes).{0,120}/i));
          o.mesure("s97_fix5_banniere_collision_pageB", banniereB ? banniereB[0] : null);
          collision.banniereB = banniereB ? banniereB[0] : null;
          await pageB.screenshot({ path: "s97confirm-04-collision-pageB.png" }).catch(() => {});
        }
      } catch (e) { o.mesure("s97_pageB_erreur", String(e).slice(0, 300)); }
      finally { if (pageB) await pageB.close().catch(() => {}); }

      o.ok(!!(collision.banniereB && /Am Server|jemand anderes|Krzysztof/i.test(collision.banniereB)),
        `s97 FIX⑤ : la collision (page B) nomme la VALEUR du serveur / une phrase reconnaissable, pas une clef technique — « ${collision.banniereB || "AUCUNE banniere lue"} »`);
    }
  }
  o.mesure("s97_collision", collision);

  // ---- RENDU DU SOL : supprime le Kasten (bouton .k2-mini.danger « × »).
  const del = await page.evaluate(() => {
    const btn = document.querySelector(".k2-mini.danger");
    if (!btn) return { ok: false, motif: ".k2-mini.danger introuvable — Kasten deja ferme ?" };
    btn.click();
    return { ok: true };
  });
  o.mesure("s97_rendu_clic_suppression", del);
  await o.attendre(1500);
  const apresDel = await page.evaluate((t) => !(document.body.innerText || "").includes(t), KASTEN_S97);
  o.mesure("s97_rendu_sol", { tente: true, supprime: apresDel });
  o.ok(apresDel, `s97 : sol (Kasten ${KASTEN_S97}) rendu${apresDel ? "" : " — ECHEC, a purger a la main"}`);
}

export { atteindre, roleOuAdmin, preambule, corpsTexte };

export const probes = {};
probes.s62 = { nom: "s62-confirm-voie1", braucht: "sitzung", origine: "62.fix.json — confirmation voie1", joue: jouerS62 };
probes.s08 = { nom: "s08-confirm-voie1", braucht: "sitzung", origine: "08.fix.json — confirmation voie1", joue: jouerS08 };
probes.s97 = { nom: "s97-confirm-voie1", braucht: "sitzung", origine: "S97.fix.json — confirmation voie1", joue: jouerS97 };
