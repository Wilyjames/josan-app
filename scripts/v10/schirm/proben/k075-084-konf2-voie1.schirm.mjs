// ============================================================
//  06.09.2026 — VOIE 1 · MESUREUR (Sonnet) · lot K075-K084 du registre
//  docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/KORREKTUREN-REGISTER.json
//  (territoire « phase1-3 · Wochenplan, Material & cascade »).
//
//  CE QUE CE FICHIER SEME (prefixe P-KETTE partout, JAMAIS un des 66
//  reels comme acteur d'une ecriture) :
//    - 3 Mitarbeiter Stammdaten : P-KETTE-K77-A-<suf>, P-KETTE-K77-B-<suf>,
//      P-KETTE-K81-EX-<suf> — le dernier est SUPPRIME en cours de sonde
//      (c'est le geste meme de l'Austritt, K081).
//    - 2 a 3 Baustellen (Kasten) sur le Wochenplan : BS1 (semaine
//      courante, supprimee en cours de sonde pour K079/K080), BS2
//      (semaine courante, cible du transfert K078, hote du temoin K081
//      et du test K082), BS3 (semaine SUIVANTE, hote du second point du
//      temoin K081).
//  Rien ne touche aux 66 reels ; aucune Demo globale ; aucun Werksreset.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const toastsLire = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => (t.innerText || "").trim()));
async function attendreToast(o, page, maxMs = 7000, pasMs = 400) {
  let derniers = [];
  for (let t = 0; t < maxMs; t += pasMs) {
    derniers = await toastsLire(page);
    if (derniers.length) return derniers;
    await o.attendre(pasMs);
  }
  return derniers;
}
async function nativeSet(page, selector, valeur, { evenement = "input" } = {}) {
  return page.evaluate((sel, val, ev) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event(ev, { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, selector, valeur, evenement);
}
async function allerRole(page, o, roleName) {
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) {
    const bascule = await klickText(page, "Profil wechseln");
    if (!bascule) return false;
    await o.attendre(1000);
  }
  const ok = await klickText(page, roleName);
  await o.attendre(1500);
  return ok;
}
// La boite Bestaetigen.jsx (frage()) : { wort? , eingabe?{label,pflicht,vorgabe} }.
// Le bloc `eingabe` (Grund/texte) sort AVANT le bloc `wort` dans le markup.
async function frageLire(page) {
  return page.evaluate(() => {
    const box = document.querySelector(".modal-bg[role=dialog] .frage-box");
    if (!box) return { presente: false };
    const champs = [...box.querySelectorAll(".frage-blk input.frage-voll, .frage-blk textarea.frage-voll")]
      .map((c) => ({ tag: c.tagName, valeur: c.value, placeholder: c.placeholder }));
    const boutons = [...box.querySelectorAll(".m-actions button")].map((b) => ({ texte: b.innerText.trim(), disabled: b.disabled }));
    return { presente: true, titre: (box.querySelector(".modal-h b") || {}).innerText || "", texte: (box.querySelector(".frage-t") || {}).innerText || "", champs, boutons };
  });
}
async function frageRemplirChamp(page, index, valeur) {
  return page.evaluate((idx, val) => {
    const box = document.querySelector(".modal-bg[role=dialog] .frage-box");
    if (!box) return false;
    const champs = [...box.querySelectorAll(".frage-blk input.frage-voll, .frage-blk textarea.frage-voll")];
    const c = champs[idx];
    if (!c) return false;
    const proto = c.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(c, val);
    c.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, index, valeur);
}
async function frageBouton(page, motif) {
  return page.evaluate((m) => {
    const box = document.querySelector(".modal-bg[role=dialog] .frage-box");
    if (!box) return { ok: false };
    const b = [...box.querySelectorAll(".m-actions button")].find((x) => new RegExp(m, "i").test(x.innerText || ""));
    if (!b) return { ok: false, boutons: [...box.querySelectorAll(".m-actions button")].map((x) => x.innerText.trim()) };
    if (b.disabled) return { ok: false, disabled: true, titre: b.title };
    b.click();
    return { ok: true };
  }, motif);
}

const suf = Date.now().toString(36).slice(-5);
const MA_A = `P-KETTE-K77-A-${suf}`;
const MA_B = `P-KETTE-K77-B-${suf}`;
const MA_EX = `P-KETTE-K81-EX-${suf}`;
const BS1 = `P-KETTE-K7X-BS1-${suf}`;
const BS2 = `P-KETTE-K7X-BS2-${suf}`;
const BS3 = `P-KETTE-K7X-BS3-${suf}`;

const AKTE = {}; const ROT = {};
for (const k of ["K075", "K076", "K077", "K078", "K079", "K080", "K081", "K082", "K083", "K084"]) { AKTE[k] = []; ROT[k] = []; }
const noter = (k, akt, bildschirm, knopf, gelesen, verdikt) => {
  AKTE[k].push({ akt, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), verdikt });
};
const rot = (k, was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT[k].push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), ecran_manquant });
};

async function creerMitarbeiter(page, o, nom) {
  const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  if (!navStamm.ok) return { ok: false, grund: navStamm.grund };
  await o.attendre(1000);
  const ajoute = await klickText(page, "+ Mitarbeiter") || await klickText(page, "＋ Mitarbeiter");
  if (!ajoute) return { ok: false, grund: "bouton + Mitarbeiter introuvable" };
  await o.attendre(800);
  const marque = await page.evaluate(() => {
    const inputsNom = [...document.querySelectorAll('td[data-lbl="Name"] input')];
    const inp = inputsNom[inputsNom.length - 1];
    if (!inp || inp.value !== "Neuer Mitarbeiter") return false;
    inp.setAttribute("data-ketteziel-champ", "1");
    return true;
  });
  if (!marque) return { ok: false, grund: "ligne Neuer Mitarbeiter introuvable" };
  await nativeSet(page, 'input[data-ketteziel-champ="1"]', nom);
  await o.attendre(400);
  await page.evaluate(() => { const i = document.querySelector('input[data-ketteziel-champ="1"]'); if (i) i.blur(); });
  await o.attendre(2200);
  const lu = await page.evaluate(() => { const i = document.querySelector('input[data-ketteziel-champ="1"]'); return i ? i.value : null; });
  return { ok: lu === nom, lu };
}

async function supprimerMitarbeiter(page, o, nom) {
  const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  if (!navStamm.ok) return { ok: false, grund: navStamm.grund };
  await o.attendre(1000);
  const champCherche = await page.$(".inp.search");
  if (champCherche) { await champCherche.click({ clickCount: 3 }); await champCherche.type(nom, { delay: 8 }); await o.attendre(700); }
  const ouvre = await page.evaluate((n) => {
    // 10.09.2026 : le nom vit dans un <input> (StammTextFeld) — il n'est PAS
    // dans innerText ; la ligne se designe par `tr[data-ma]` (S75/S45), et le
    // bouton de retrait est `.edp-del` (« × »), pas un « 🗑 Löschen ».
    const tr = document.querySelector(`tr[data-ma="${String(n).replace(/"/g, '\\"')}"]`)
      || [...document.querySelectorAll("table tbody tr")].find((r) => (r.innerText || "").includes(n)
        || [...r.querySelectorAll("input")].some((i) => i.value === n));
    const b = tr && (tr.querySelector("button.edp-del")
      || [...tr.querySelectorAll("button")].find((x) => /🗑|L.schen|^×$/i.test((x.innerText || "").trim())));
    if (!b) return false; b.click(); return true;
  }, nom);
  if (!ouvre) return { ok: false, grund: "bouton suppression introuvable sur la ligne" };
  await o.attendre(700);
  const dlg = await frageLire(page);
  const wortIdx = dlg.champs.length - 1;
  if (dlg.champs.length) await frageRemplirChamp(page, wortIdx, "LÖSCHEN");
  await o.attendre(300);
  const clicOk = await frageBouton(page, "^(OK,|Ja,)");
  await o.attendre(1500);
  return { ok: !!clicOk.ok, dlg, clicOk };
}

// Cree (ou rouvre) un Kasten « + Baustelle » sur la semaine COURANTE (si
// semaineIdx=null) ou apres avoir avance le WeekPicker de `semaineIdx`
// crans. Rend { ok, addBtnEtaitBouton, dejaLa, nbTitresApresClic }.
async function creerBaustelle(page, o, titre, { semaineIdx = 0 } = {}) {
  const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
  if (!navWp.ok) return { ok: false, grund: navWp.grund };
  await o.attendre(1800);
  if (semaineIdx > 0) {
    for (let i = 0; i < semaineIdx; i++) {
      await page.evaluate(() => {
        const sel = document.querySelector(".wp select");
        if (!sel) return false;
        const opts = [...sel.options];
        const idx = opts.findIndex((op) => op.value === sel.value);
        if (idx < 0 || idx + 1 >= opts.length) return false;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, opts[idx + 1].value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      });
      await o.attendre(1200);
    }
  }
  const avantTitres = await page.evaluate((t) => [...document.querySelectorAll(".wm-name, .k2-name")].filter((e) => (e.value || e.textContent || "").trim() === t).length, titre);
  const addBtnInfo = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
    if (!b) return { trouve: false };
    return { trouve: true, tag: b.tagName, texte: b.innerText.trim(), disabled: b.disabled };
  });
  if (!addBtnInfo.trouve) return { ok: false, grund: "bouton « + Baustelle » introuvable", addBtnInfo };
  await page.evaluate(() => { const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || "")); b.click(); });
  await o.attendre(1200);
  const nomEcrit = await nativeSet(page, ".k2-name", titre);
  if (!nomEcrit) return { ok: false, grund: "champ .k2-name introuvable" };
  await page.evaluate(() => { const i = document.querySelector(".k2-name"); if (i) i.blur(); });
  await o.attendre(900);
  const apresTitres = await page.evaluate((t) => [...document.querySelectorAll(".wm-name, .k2-name")].filter((e) => (e.value || e.textContent || "").trim() === t).length, titre);
  return { ok: true, addBtnInfo, avantTitres, apresTitres };
}

// Active TOUS les jours (.daychip), ajoute UNE ligne « + Mitarbeiter » et
// remplit CHAQUE colonne « Gemeldet als » trouvee. 30.09.2026 · W3 : la
// datalist native a disparu avec le passage a NamensWahl ; la colonne se
// vise par son ancre, input[data-anker="k2-gemeldet-feld"].
// avec `nomParJour(i)`. Rend le detail par jour pour verification ulterieure.
async function remplirTousLesJours(page, o, nomParJour) {
  const chips = await page.evaluate(() => document.querySelectorAll(".k2-days .daychip").length);
  for (let i = 0; i < chips; i++) {
    await page.evaluate((idx) => { const c = document.querySelectorAll(".k2-days .daychip")[idx]; if (c && !c.className.includes("on") && !c.className.includes("active")) c.click(); }, i);
    await o.attendre(250);
  }
  await o.attendre(500);
  let ajoute = await page.evaluate(() => { const b = [...document.querySelectorAll("button.btn-addp")].find((x) => /Mitarbeiter/.test(x.innerText || "")); if (!b) return false; b.click(); return true; });
  await o.attendre(1000);
  const champs = await page.evaluate(() => [...document.querySelectorAll('input[data-anker="k2-gemeldet-feld"]')].map((c, i) => { const r = c.getBoundingClientRect(); return { i, x: Math.round(r.x), valeur: c.value }; }));
  const parX = [...champs].sort((a, b) => a.x - b.x);
  const resultat = [];
  for (let i = 0; i < parX.length; i++) {
    const nom = nomParJour(i);
    const sel = `input[data-anker="k2-gemeldet-feld"]`;
    const ok = await page.evaluate((sel2, idxParX, xVoulu, nomVal) => {
      const els = [...document.querySelectorAll(sel2)];
      const el = els.find((e) => Math.round(e.getBoundingClientRect().x) === xVoulu);
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, nomVal);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      el.dispatchEvent(new Event("blur", { bubbles: true }));
      el.blur();
      return true;
    }, sel, i, parX[i].x, nom);
    resultat.push({ colonneX: parX[i].x, nomPose: nom, ok });
    await o.attendre(150);
  }
  await o.attendre(700);
  return { chips, ajoute, champsAvant: champs, resultat };
}
async function lireTousLesJours(page) {
  const champs = await page.evaluate(() => [...document.querySelectorAll('input[data-anker="k2-gemeldet-feld"]')].map((c) => { const r = c.getBoundingClientRect(); return { x: Math.round(r.x), valeur: c.value }; }));
  return champs.sort((a, b) => a.x - b.x);
}
async function ouvrirKasten(page, o, titre) {
  const ouvert = await page.evaluate((t) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === t);
    if (!carte) return false;
    const top = carte.querySelector(".wm-top") || carte;
    top.scrollIntoView({ block: "center" }); top.click(); return true;
  }, titre);
  await o.attendre(1200);
  return ouvert;
}
async function fermerKasten(page, o) {
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(500);
}

export const probe = {
  nom: "k075-084-konf2-voie1",
  braucht: "sitzung",
  origine: "KORREKTUREN-REGISTER.json K075-K040 — territoire Wochenplan, Material & cascade, voie1",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("k1v1_akte", AKTE); o.mesure("k1v1_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    // ============================================================
    //  K076 — DECISION 25 : la semaine ouverte au premier chargement du
    //  Wochenplan doit etre CELLE QUI CONTIENT AUJOURD'HUI (2026-09-06),
    //  jamais une semaine ancienne par defaut.
    // ============================================================
    const navWp0 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp0.ok, `PLANUNG > Wochenplan atteint${navWp0.ok ? "" : ` — ${navWp0.grund}`}`);
    await o.attendre(1800);
    const semaineAffichee = await page.evaluate(() => {
      const sel = document.querySelector(".wp select");
      if (!sel) return { ok: false };
      const opt = sel.options[sel.selectedIndex];
      return { ok: true, valeur: sel.value, libelle: opt ? opt.textContent.trim() : null, indexParmi: sel.selectedIndex, total: sel.options.length };
    });
    o.mesure("k076_semaine_affichee_au_chargement", semaineAffichee);
    // La semaine du 06.09.2026 (dimanche) est celle du lundi 31.08.2026 —
    // son libelle porte cette date (le format exact du Wochenplan est lu,
    // jamais suppose).
    const contientLaSemaine = semaineAffichee.ok && /31\.08|01\.09|02\.09|03\.09|04\.09|05\.09|06\.09/.test(semaineAffichee.libelle || "");
    noter("K076", "DECISION 25 CABLEE — `laufendeWocheFehlt`/`indexMitWoche` (ladneplan.js) + App.jsx l.819 : au chargement, `wi` pointe la semaine COURANTE (creee si absente), jamais la plus ancienne (-240 jours)",
      "PLANUNG > Wochenplan, au premier chargement — select .wp (WeekPicker)", "n/a (lecture)", semaineAffichee,
      contientLaSemaine ? `VERT — la semaine affichee au chargement porte une date de la semaine courante (« ${semaineAffichee.libelle} »), pas une semaine ancienne`
        : `ROUGE — libelle lu (« ${semaineAffichee.libelle}» ) ne porte aucune date de la semaine du 06.09.2026 — a verifier a la main`);
    if (!contientLaSemaine) rot("K076", "Semaine ouverte par defaut = semaine courante", "PLANUNG > Wochenplan, select .wp", "libelle portant une date entre le 31.08 et le 06.09.2026", semaineAffichee.libelle || "(absent)", !semaineAffichee.ok);

    // ============================================================
    //  K083 — « + Baustelle » clique -> EXACTEMENT une Baustelle apparait.
    //  K075 — le champ « Gemeldet als » qui revenait vide : rempli sur
    //  TOUTES les colonnes de jour actives, relu apres F5.
    // ============================================================
    const c1 = await creerBaustelle(page, o, BS1, {});
    o.ok(c1.ok, `« + Baustelle » cree BS1 (${BS1})${c1.ok ? "" : ` — ${c1.grund}`}`);
    noter("K083", "« ＋ BAUSTELLE » CLIQUE, AUCUNE BAUSTELLE N'APPARAISSAIT — verrou synchrone useRef (addB), tuile <button> desarmee en lecture seule (S20), commentaire JSX au-dessus du .map (S04), decision 25 (vraie cause du Kasten sur une semaine vieille)",
      "PLANUNG > Wochenplan, bouton « ＋ Baustelle »", "button.btn-dark (＋ Baustelle)", c1,
      (c1.ok && c1.addBtnInfo && c1.addBtnInfo.tag === "BUTTON" && !c1.addBtnInfo.disabled && c1.avantTitres === 0 && c1.apresTitres === 1)
        ? `VERT — le bouton est un vrai <button> actif (tag=${c1.addBtnInfo.tag}, disabled=${c1.addBtnInfo.disabled}) ; avant clic 0 tuile nommee « ${BS1} », apres EXACTEMENT 1 (${c1.apresTitres})`
        : `ROUGE — ${JSON.stringify(c1)}`);
    if (!(c1.ok && c1.apresTitres === 1)) rot("K083", "Une Baustelle apparait au clic « + Baustelle »", "PLANUNG > Wochenplan", "exactement 1 tuile nommee apres le clic", JSON.stringify(c1), !c1.ok);

    let k075Avant = null, k075Apres = null;
    if (c1.ok) {
      const nomJour = (i) => `P-KETTE-K75-D${i}-${suf}`;
      const remp = await remplirTousLesJours(page, o, nomJour);
      k075Avant = remp;
      o.mesure("k075_remplissage", remp);
      await fermerKasten(page, o);
      // F5 — le champ doit REVENIR rempli, pas vide (S02/S03, unpackWeek#perDay).
      await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
      await o.attendre(2500);
      await assurerAdministrator(page, o);
      const navWpR = await naviZu(page, o, "PLANUNG", "Wochenplan");
      await o.attendre(1500);
      if (semaineAffichee.ok) { /* la semaine par defaut est deja la bonne (K076) */ }
      const rouvert = await ouvrirKasten(page, o, BS1);
      await o.attendre(900);
      k075Apres = rouvert ? await lireTousLesJours(page) : { erreur: "Kasten introuvable apres F5" };
      o.mesure("k075_apres_f5", { rouvert, k075Apres });
      const nbAttendu = remp.resultat.filter((r) => r.ok).length;
      const nbRevenu = Array.isArray(k075Apres) ? k075Apres.filter((c) => /^P-KETTE-K75-D\d+-/.test(c.valeur || "")).length : 0;
      const toutesVides = Array.isArray(k075Apres) && k075Apres.length > 0 && nbRevenu === 0;
      noter("K075", "S02/S03 — LE CHAMP « GEMELDET ALS » QUI REVENAIT VIDE : unpackWeek#perDay complete a SEPT (`sieben`) ; la cause (App.jsx `setP` -> `Object.assign(perDay[d], patch)` sur une ligne plus courte que 7) ne peut plus lever d'exception",
        "PLANUNG > Wochenplan > detail du Kasten, colonnes « Gemeldet als » (input[data-anker=k2-gemeldet-feld]), avant/apres F5", "input Gemeldet als (toutes colonnes de jour actives)",
        { chips: remp.chips, poses: remp.resultat, apresF5: k075Apres, nbAttendu, nbRevenu },
        (rouvert && nbRevenu >= 1 && nbRevenu === nbAttendu) ? `VERT — ${nbRevenu}/${nbAttendu} colonnes relisent leur nom exact apres F5, aucune revenue vide`
          : (rouvert ? `ROUGE — seules ${nbRevenu}/${nbAttendu} colonnes relisent leur nom apres F5 (${toutesVides ? "TOUTES vides" : "partiel"})` : "ROUGE — Kasten introuvable apres F5, colonnes non relues"));
      if (!(rouvert && nbRevenu === nbAttendu)) rot("K075", "Chaque colonne « Gemeldet als » remplie garde son nom apres F5", "PLANUNG > Wochenplan > Kasten BS1", `${nbAttendu} colonnes non vides`, JSON.stringify(k075Apres), !rouvert);
    } else {
      noter("K075", "Champ Gemeldet als", "PLANUNG > Wochenplan", "n/a", { grund: c1.grund }, "ROUGE — Kasten BS1 non cree, champ non atteint");
      rot("K083", "voir ci-dessus", "PLANUNG > Wochenplan", "n/a", "Kasten non cree", true);
    }

    // Deuxieme Baustelle (BS2) — confirme K083 une seconde fois (compteur
    // qui passe a 2, jamais 0 ni 3) et sert de cible au transfert K078,
    // au temoin K081 et au test K082.
    const c2 = await creerBaustelle(page, o, BS2, {});
    o.mesure("k083_bs2", c2);
    o.ok(c2.ok, `deuxieme « + Baustelle » cree BS2 (${BS2})${c2.ok ? "" : ` — ${c2.grund}`}`);

    // ============================================================
    //  K077 — Mitarbeiter porteurs + Material : Ausgabe A(2) puis B(3),
    //  Verlust(2) nomme A -> seul B doit rester (somme=3, jamais 5).
    // ============================================================
    const creA = await creerMitarbeiter(page, o, MA_A);
    const creB = await creerMitarbeiter(page, o, MA_B);
    o.mesure("k077_mitarbeiter_crees", { creA, creB });
    o.ok(creA.ok && creB.ok, `porteurs P-KETTE crees (A=${creA.ok}, B=${creB.ok})`);

    let articleNom = null, positionAvant = null, positionApresVerlust = null;
    if (c1.ok && creA.ok && creB.ok) {
      const roleMat = await allerRole(page, o, "Material");
      o.ok(roleMat, `role Material actif${roleMat ? "" : " — echec bascule"}`);
      const navMatQr = await naviZu(page, o, "PLANUNG", "Material-QR");
      o.ok(navMatQr.ok, `PLANUNG > Material-QR atteint (role Material)${navMatQr.ok ? "" : ` — ${navMatQr.grund}`}`);
      if (navMatQr.ok) {
        await o.attendre(1500);
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
        await o.attendre(1200);
        const premierArticle = await page.evaluate(() => {
          const carte = document.querySelector(".kf-item, .mat-art-card") || document.querySelector("[class*=art]");
          return null;
        });
        // Ouvre le PREMIER article de la grille (peu importe lequel — le
        // temoin est le porteur, pas l'article) via son bouton nomme.
        const ouvreArticle = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /Ausgeben\s*\/\s*Zur.cknehmen/i.test(x.innerText || ""));
          if (!b) return { ok: false, boutons: [...document.querySelectorAll("button")].map((x) => x.innerText.trim()).filter(Boolean).slice(0, 30) };
          const carte = b.closest(".kf-item") || b.parentElement;
          const titre = carte ? (carte.querySelector("b") || {}).innerText : null;
          b.click(); return { ok: true, titre };
        });
        o.mesure("k077_ouvre_article", ouvreArticle);
        articleNom = ouvreArticle.titre || null;
        const ausgabe = async (empfaenger, menge) => {
          await o.attendre(700);
          const starte = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || "")); if (!b) return false; b.click(); return true; });
          await o.attendre(500);
          await nativeSet(page, ".mat-aktion-sheet select.inp", BS1);
          await o.attendre(300);
          await nativeSet(page, ".mat-aktion-sheet input[type=number]", String(menge));
          await o.attendre(200);
          // Empfaenger : SELECT si geplanteAuf est fourni, sinon input+datalist.
          const posEmpf = await page.evaluate((nom) => {
            const box = document.querySelector(".mat-aktion-sheet");
            const sel = box.querySelectorAll("select.inp")[1];
            if (sel) {
              const opt = [...sel.options].find((o2) => (o2.textContent || "").trim() === nom);
              if (!opt) return { ok: false, mode: "select", options: [...sel.options].map((o2) => o2.textContent.trim()).slice(0, 20) };
              const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
              setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
              return { ok: true, mode: "select" };
            }
            const inp = box.querySelector('input[list="mat-empfaenger"]');
            if (inp) {
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(inp, nom); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
              return { ok: true, mode: "input" };
            }
            return { ok: false, mode: "aucun" };
          }, empfaenger);
          await o.attendre(400);
          // Si un Grund « pas eingeplant » est requis, le remplir.
          await nativeSet(page, ".mat-aktion-sheet input.inp:not([type=number])", "P-KETTE test K077 — porteur hors plan").catch(() => {});
          await page.evaluate(() => {
            const box = document.querySelector(".mat-aktion-sheet");
            const inputs = [...box.querySelectorAll("label")].filter((l) => /Warum NICHT/i.test(l.textContent || ""));
            inputs.forEach((l) => {
              const i = l.querySelector("input");
              if (i && !i.value) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(i, "P-KETTE test K077"); i.dispatchEvent(new Event("input", { bubbles: true })); }
            });
          });
          await o.attendre(300);
          const finalBtn = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Ausgabe verbindlich buchen/i.test(x.innerText || "")); return b ? { disabled: b.disabled, titre: b.title } : null; });
          let clicOk = false;
          if (finalBtn && !finalBtn.disabled) clicOk = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Ausgabe verbindlich buchen/i.test(x.innerText || "")); b.click(); return true; });
          await o.attendre(1200);
          const t = await toastsLire(page);
          return { starte, posEmpf, finalBtn, clicOk, toasts: t };
        };
        const ausA = await ausgabe(MA_A, 2);
        o.mesure("k077_ausgabe_a", ausA);
        // Reouvre le sheet pour la seconde Ausgabe.
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Ausgeben\s*\/\s*Zur.cknehmen/i.test(x.innerText || "")); if (b) b.click(); });
        const ausB = await ausgabe(MA_B, 3);
        o.mesure("k077_ausgabe_b", ausB);
        await page.evaluate(() => { const b = document.querySelector(".m-x"); if (b) b.click(); });
        await o.attendre(600);

        // ---- lecture des positions ouvertes AVANT le Verlust ----
        const lirePosition = () => page.evaluate((bs) => {
          const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(bs));
          if (!carte) return { trouve: false };
          const chips = [...carte.querySelectorAll("span")].map((s) => (s.innerText || "").trim()).filter(Boolean);
          return { trouve: true, texte: (carte.innerText || "").replace(/\s+/g, " ").trim().slice(0, 500), chips };
        }, BS1);
        positionAvant = await lirePosition();
        o.mesure("k077_position_avant_verlust", positionAvant);

        // ---- Verlust(2) sur la ligne du Journal nommant A ----
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Journal/i.test(x.innerText || "")); if (b) b.click(); });
        await o.attendre(1200);
        const clicVerlust = await page.evaluate((bs, nom) => {
          const ligne = [...document.querySelectorAll("tr")].find((tr) => (tr.textContent || "").includes(bs) && (tr.textContent || "").includes(nom));
          if (!ligne) return { ok: false, motif: "ligne introuvable" };
          const btn = [...ligne.querySelectorAll("button")].find((b) => /Verlust/i.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton Verlust absent", boutons: [...ligne.querySelectorAll("button")].map((b) => b.innerText.trim()) };
          btn.click(); return { ok: true };
        }, BS1, MA_A);
        o.mesure("k077_clic_verlust", clicVerlust);
        let empfPrefill = null, verlustSubmit = null;
        if (clicVerlust.ok) {
          await o.attendre(700);
          // Etape 1/2 : Menge + Grund (pflicht), bouton « Weiter ».
          await nativeSet(page, ".mat-aktion-sheet input[type=number], input[type=number]", "2").catch(() => {});
          const dlg1 = await frageLire(page);
          o.mesure("k077_verlust_dlg1", dlg1);
          if (dlg1.presente && dlg1.champs.length) await frageRemplirChamp(page, 0, "P-KETTE test K077 — Verlust sur inventaire");
          await o.attendre(300);
          const clic1 = await frageBouton(page, "^Weiter$");
          o.mesure("k077_verlust_clic_weiter", clic1);
          await o.attendre(900);
          const dlg2 = await frageLire(page);
          o.mesure("k077_verlust_dlg2", dlg2);
          empfPrefill = dlg2.presente && dlg2.champs[0] ? dlg2.champs[0].valeur : null;
          const clic2 = await frageBouton(page, "Verlust buchen");
          o.mesure("k077_verlust_clic_buchen", clic2);
          await o.attendre(1500);
          verlustSubmit = await toastsLire(page);
        }
        o.mesure("k077_verlust_toast", verlustSubmit);

        await naviZu(page, o, "PLANUNG", "Material-QR");
        await o.attendre(1200);
        positionApresVerlust = await lirePosition();
        o.mesure("k077_position_apres_verlust", positionApresVerlust);

        const texteApres = (positionApresVerlust.texte || "");
        const aEncoreA = new RegExp(MA_A).test(texteApres);
        const aEncoreB = new RegExp(MA_B).test(texteApres);
        const somme3 = /\b3\b.*draußen|draußen.*\b3\b/i.test(texteApres) || (texteApres.match(/\b3\b/) != null);
        noter("K077", "verlustBuchen({empfaenger}) FACULTATIF et VERIFIE a la porte ; verteilungRejeu decharge (jamais ne sert) verlust/schaden — Kowalski/Muller du banc : porteur nomme perd exactement sa part, l'autre garde la sienne",
          "PLANUNG > Material-QR — carte de position ouverte (BS1) avant/apres Verlust ; sheet Verlust (Empfänger prefilled)",
          "✖ Verlust (ligne Journal de A) puis « Verlust buchen »",
          { empfPrefillAttendu: MA_A, empfPrefillLu: empfPrefill, positionAvant, positionApresVerlust, aEncoreA, aEncoreB },
          (empfPrefill === MA_A && !aEncoreA && aEncoreB)
            ? `VERT — Empfänger prefilled = « ${empfPrefill} » (= porteur A) ; apres Verlust, A a DISPARU de la position (« ${MA_A} » absent) et B RESTE (« ${MA_B} » present) — position : ${texteApres.slice(0, 200)}`
            : `ROUGE — empfPrefill=${empfPrefill} (attendu ${MA_A}) ; aEncoreA=${aEncoreA} (attendu false) ; aEncoreB=${aEncoreB} (attendu true) ; texte lu: ${texteApres.slice(0, 300)}`);
        if (!(empfPrefill === MA_A && !aEncoreA && aEncoreB))
          rot("K077", "Apres Verlust(2) nomme A : A absent, B present (somme=3)", "PLANUNG > Material-QR, position BS1", `« ${MA_A} » absent, « ${MA_B} » present`, texteApres.slice(0, 400), !positionApresVerlust.trouve);
      } else {
        for (const k of ["K077"]) noter(k, "Ecran Material-QR", "PLANUNG > Material-QR", "n/a", { grund: navMatQr.grund }, `ROUGE — ecran non atteint : ${navMatQr.grund}`);
      }
    } else {
      noter("K077", "Prealable (Kasten BS1 + 2 Mitarbeiter)", "n/a", "n/a", { c1, creA, creB }, "ROUGE — prealable non construit");
    }

    // ============================================================
    //  K078 — Transfert BS1 -> BS2 puis « ⚠ Nicht angekommen » (Fehlschlag) :
    //  le toast doit dire « Ausgabe in Prüfung: BS1 », jamais un retour
    //  silencieux au Lager.
    // ============================================================
    let lagerAvant = null, lagerApres = null, toastFehlschlag = null;
    if (c1.ok && c2.ok && positionApresVerlust && positionApresVerlust.trouve) {
      await naviZu(page, o, "PLANUNG", "Material-QR");
      await o.attendre(1200);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
      await o.attendre(1200);
      lagerAvant = await page.evaluate((art) => {
        if (!art) return null;
        const carte = [...document.querySelectorAll(".kf-item, [class*=art]")].find((c) => (c.innerText || "").includes(art));
        return carte ? (carte.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200) : null;
      }, articleNom);
      o.mesure("k078_lager_avant", lagerAvant);

      // Ouvre la position BS1 et lance le transfert (bouton ⇄, a cote de
      // « ↩ Zurücknehmen » / « ✕ Ausgabe stornieren »).
      const clicTransfert = await page.evaluate((bs) => {
        const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(bs));
        if (!carte) return { ok: false, motif: "position BS1 introuvable" };
        const btn = [...carte.querySelectorAll("button")].find((b) => /⇄|umbuchen|verlegen|transfer/i.test(b.innerText || ""));
        if (!btn) return { ok: false, motif: "bouton transfert introuvable", boutons: [...carte.querySelectorAll("button")].map((b) => b.innerText.trim()) };
        btn.click(); return { ok: true };
      }, BS1);
      o.mesure("k078_clic_transfert", clicTransfert);
      let fehlschlagLu = null;
      if (clicTransfert.ok) {
        await o.attendre(700);
        await nativeSet(page, 'input[list="mat-transfer-ziele"]', BS2);
        await o.attendre(300);
        await nativeSet(page, 'input[type=number].inp, input.w-menge', "1").catch(() => {});
        await page.evaluate(() => { const i = document.querySelector(".inp.w-menge"); if (i) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(i, "1"); i.dispatchEvent(new Event("input", { bubbles: true })); } });
        await o.attendre(300);
        const empfSel = await page.evaluate((nom) => {
          const sels = [...document.querySelectorAll("select.inp")];
          const sel = sels.find((s) => [...s.options].some((o2) => (o2.textContent || "").includes(nom)) || [...s.options].some((o2) => /Empfänger/i.test(o2.textContent || "")));
          if (!sel) return { ok: false };
          const opt = [...sel.options].find((o2) => (o2.textContent || "").trim().replace(/^✓\s*/, "") === nom);
          if (!opt) return { ok: false, options: [...sel.options].map((o2) => o2.textContent.trim()).slice(0, 20) };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true };
        }, MA_B);
        o.mesure("k078_empfaenger_select", empfSel);
        await o.attendre(300);
        await page.evaluate(() => {
          const lbls = [...document.querySelectorAll("label.lbl")];
          const grund = lbls.find((l) => /^Grund/i.test((l.textContent || "").trim()));
          if (grund) { const i = grund.querySelector("input"); if (i) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(i, "P-KETTE test K078 — transfert"); i.dispatchEvent(new Event("input", { bubbles: true })); } }
          const warum = lbls.find((l) => /Warum NICHT/i.test((l.textContent || "").trim()));
          if (warum) { const i = warum.querySelector("input"); if (i) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(i, "P-KETTE test K078"); i.dispatchEvent(new Event("input", { bubbles: true })); } }
        });
        await o.attendre(400);
        const clicTransferieren = await klickText(page, "Transferieren");
        await o.attendre(1500);
        const toastTransfert = await toastsLire(page);
        o.mesure("k078_toast_transfert", { clicTransferieren, toastTransfert });

        // ---- « ⚠ Nicht angekommen » sur la NOUVELLE ligne (BS2) ----
        await naviZu(page, o, "PLANUNG", "Material-QR");
        await o.attendre(1200);
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Journal/i.test(x.innerText || "")); if (b) b.click(); });
        await o.attendre(1200);
        const clicNichtAngekommen = await page.evaluate((bs) => {
          const ligne = [...document.querySelectorAll("tr")].find((tr) => (tr.textContent || "").includes(bs) && /Nicht angekommen/i.test(tr.innerHTML || ""));
          if (!ligne) return { ok: false, motif: "ligne BS2 avec bouton Nicht angekommen introuvable" };
          const btn = [...ligne.querySelectorAll("button")].find((b) => /Nicht angekommen/i.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton absent" };
          btn.click(); return { ok: true };
        }, BS2);
        o.mesure("k078_clic_nicht_angekommen", clicNichtAngekommen);
        if (clicNichtAngekommen.ok) {
          await o.attendre(700);
          const dlg = await frageLire(page);
          if (dlg.presente && dlg.champs.length) await frageRemplirChamp(page, 0, "P-KETTE test K078 — nicht angekommen");
          await o.attendre(300);
          await frageBouton(page, "Fehlschlag melden");
          await o.attendre(1500);
          toastFehlschlag = await toastsLire(page);
        }
        o.mesure("k078_toast_fehlschlag", toastFehlschlag);
        fehlschlagLu = (toastFehlschlag || []).join(" | ");
      }

      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
      await o.attendre(1200);
      lagerApres = await page.evaluate((art) => {
        if (!art) return null;
        const carte = [...document.querySelectorAll(".kf-item, [class*=art]")].find((c) => (c.innerText || "").includes(art));
        return carte ? (carte.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200) : null;
      }, articleNom);
      o.mesure("k078_lager_apres", lagerApres);

      const contientPruefung = /Ausgabe in Pr.fung/i.test(fehlschlagLu || "");
      const contientBS1 = new RegExp(BS1).test(fehlschlagLu || "");
      const lagerInchange = lagerAvant && lagerApres && lagerAvant === lagerApres;
      noter("K078", "S42 — LE FEHLSCHLAG (⚠ Nicht angekommen) SUR UN TRANSFERT NE REND PLUS AU LAGER : ecriture double, net zero, contre-sortie NON REPONDUE qui repose la marchandise sur la Baustelle SOURCE (litige), jamais au comptoir",
        "PLANUNG > Material-QR — Journal, ligne d'Ausgabe issue du transfert (BS2), bouton « ⚠ Nicht angekommen » ; Bestand du Lager (📦 Artikel) avant/apres",
        "⚠ Nicht angekommen -> « Fehlschlag melden »",
        { toastFehlschlag, contientPruefung, contientBS1, lagerAvant, lagerApres, lagerInchange },
        (contientPruefung && contientBS1 && lagerInchange)
          ? `VERT — toast lu : « ${fehlschlagLu} » (nomme « Ausgabe in Prüfung » et la Baustelle source BS1) ; Bestand du Lager inchange avant/apres (« ${lagerAvant}» )`
          : `ROUGE — toast=${JSON.stringify(fehlschlagLu)} (attendu « Ausgabe in Prüfung: ${BS1} ») ; lagerInchange=${lagerInchange} (avant=${lagerAvant}, apres=${lagerApres})`);
      if (!(contientPruefung && contientBS1 && lagerInchange))
        rot("K078", "Toast « Ausgabe in Prüfung: <source> », Lager inchange", "PLANUNG > Material-QR", `« Ausgabe in Prüfung: ${BS1} », Bestand identique avant/apres`, `toast=${fehlschlagLu} ; avant=${lagerAvant} ; apres=${lagerApres}`, false);
    } else {
      noter("K078", "Prealable (position BS1 issue du Verlust K077)", "n/a", "n/a", "prealable K077 non atteint", "ROUGE — prealable non construit");
    }

    // ============================================================
    //  K079/K080 — suppression de BS1 (materiel encore dehors) : le net
    //  positif SURVIT (jamais rendu au Lager), radar 7 jours arme, chip
    //  « 🚪 Baustelle gelöscht · Frist: … » AVANT d'etre en retard.
    // ============================================================
    let positionApresSuppression = null, lagerApresSuppression = null;
    if (c1.ok) {
      await allerRole(page, o, "Administrator");
      await naviZu(page, o, "PLANUNG", "Wochenplan");
      await o.attendre(1500);
      const ouvertBS1 = await ouvrirKasten(page, o, BS1);
      o.mesure("k079_ouvert_bs1_pour_suppression", ouvertBS1);
      let supprBS1 = { ok: false };
      if (ouvertBS1) {
        const clicDel = await page.evaluate(() => { const b = document.querySelector(".k2-mini.danger"); if (!b || b.disabled) return false; b.click(); return true; });
        o.mesure("k079_clic_del", clicDel);
        if (clicDel) {
          await o.attendre(700);
          const dlg = await frageLire(page);
          o.mesure("k079_dlg_suppression", dlg);
          if (dlg.champs.length) await frageRemplirChamp(page, dlg.champs.length - 1, "LÖSCHEN");
          await o.attendre(300);
          const ok = await frageBouton(page, "^(OK,|Ja,)");
          o.mesure("k079_clic_ok_suppression", ok);
          await o.attendre(3500);
          supprBS1 = { ok: !!ok.ok };
        }
      }
      o.ok(supprBS1.ok, `BS1 (${BS1}) supprime (cascade)${supprBS1.ok ? "" : " — echec"}`);

      await allerRole(page, o, "Material");
      await naviZu(page, o, "PLANUNG", "Material-QR");
      await o.attendre(1500);
      const lirePositionBS1 = () => page.evaluate((bs) => {
        const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(bs));
        if (!carte) return { trouve: false };
        return { trouve: true, texte: (carte.innerText || "").replace(/\s+/g, " ").trim().slice(0, 500), classe: carte.className };
      }, BS1);
      positionApresSuppression = await lirePositionBS1();
      o.mesure("k079_position_apres_suppression", positionApresSuppression);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
      await o.attendre(1200);
      lagerApresSuppression = await page.evaluate((art) => {
        if (!art) return null;
        const carte = [...document.querySelectorAll(".kf-item, [class*=art]")].find((c) => (c.innerText || "").includes(art));
        return carte ? (carte.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200) : null;
      }, articleNom);
      o.mesure("k079_lager_apres_suppression", lagerApresSuppression);

      const survit = positionApresSuppression.trouve;
      const lagerPasGonfle = lagerApresSuppression && lagerApres && lagerApresSuppression === lagerApres;
      noter("K079", "S77 — CE QUI EST DEHORS NE RENTRE PAS PARCE QU'ON A SUPPRIME LE KASTEN : une position (article × Baustelle) au net > 0 SURVIT ENTIERE, marquee baustelleEntfallen, jamais rendue au Lager",
        "PLANUNG > Material-QR — position de BS1 apres suppression du Kasten ; Bestand du Lager (📦 Artikel) avant/apres",
        "🗑 (suppression du Kasten BS1)",
        { supprBS1, positionApresSuppression, lagerAvant: lagerApres, lagerApresSuppression, lagerPasGonfle },
        (supprBS1.ok && survit && lagerPasGonfle)
          ? `VERT — la position de BS1 SURVIT apres suppression (« ${positionApresSuppression.texte.slice(0, 200)}» ) et le Bestand du Lager reste identique (« ${lagerApresSuppression}» )`
          : `ROUGE — supprBS1.ok=${supprBS1.ok}, survit=${survit}, lagerPasGonfle=${lagerPasGonfle} (avant=${lagerApres}, apres=${lagerApresSuppression})`);
      if (!(supprBS1.ok && survit && lagerPasGonfle))
        rot("K079", "Position BS1 survit, Lager inchange apres suppression du Kasten", "PLANUNG > Material-QR", "position presente, Bestand identique", JSON.stringify({ positionApresSuppression, lagerApres, lagerApresSuppression }), !supprBS1.ok);

      const chipVu = /🚪|Baustelle gel.scht/.test(positionApresSuppression.texte || "") && /Frist/i.test(positionApresSuppression.texte || "");
      const ueberfaelligVu = /überfällig|ueberfaellig/i.test(positionApresSuppression.texte || "");
      noter("K080", "S77 (suite) — offeneRueckgaben lit la marque et rend baustelleEntfallen/entfallenFrist = date de suppression + RADAR_TAGE (7j calendaires Berlin) ; l'ecran porte le chip « 🚪 Baustelle gelöscht · Frist: … » AVANT le retard",
        "PLANUNG > Material-QR — position de BS1, chip orange dans l'en-tete de la carte", "n/a (lecture)",
        { texte: positionApresSuppression.texte, chipVu, ueberfaelligVu },
        (survit && chipVu && !ueberfaelligVu)
          ? `VERT — chip « 🚪 Baustelle gelöscht · Frist: … » present (« ${positionApresSuppression.texte.slice(0, 200)}» ), et « überfällig » ABSENT (l'echeance de 7 jours n'est pas encore passee — coherent avec une suppression a l'instant)`
          : `ROUGE — chipVu=${chipVu}, ueberfaelligVu=${ueberfaelligVu} (texte: ${(positionApresSuppression.texte || "").slice(0, 300)})`);
      if (!(survit && chipVu && !ueberfaelligVu))
        rot("K080", "Chip « 🚪 Baustelle gelöscht · Frist: … », pas encore « überfällig »", "PLANUNG > Material-QR, position BS1", "chip present, überfällig absent", positionApresSuppression.texte || "(position absente)", !survit);
    } else {
      for (const k of ["K079", "K080"]) noter(k, "Prealable (BS1 avec materiel dehors)", "n/a", "n/a", "BS1 non construit", "ROUGE — prealable non construit");
    }

    // ============================================================
    //  K081 — Austritt : la branche Wochenplan de la cascade. Aujourd'hui
    //  (06.09.2026) est un DIMANCHE — dernier jour de sa semaine : toute
    //  la semaine COURANTE est <= Stichtag (reste), toute la semaine
    //  SUIVANTE est > Stichtag (se vide), meme Mitarbeiter, meme Kasten
    //  BS2 (courante) + BS3 (suivante).
    // ============================================================
    let k081CourantAvant = null, k081CourantApres = null, k081SuivantAvant = null, k081SuivantApres = null;
    if (c2.ok) {
      await allerRole(page, o, "Administrator");
      // 10.09.2026 : le plan ne prend plus un nom qui n'est pas un Mitarbeiter
      // (« kann nicht eingeplant werden — Kein Mitarbeiter mit diesem Namen »),
      // et l'Austritt se joue dans les Stammdaten : le porteur EX y est cree
      // d'abord, comme A et B (K077).
      const creEX = await creerMitarbeiter(page, o, MA_EX);
      o.mesure("k081_mitarbeiter_cree", creEX);
      await naviZu(page, o, "PLANUNG", "Wochenplan");
      await o.attendre(1500);
      const ouvertBS2 = await ouvrirKasten(page, o, BS2);
      if (ouvertBS2) {
        const remplC = await remplirTousLesJours(page, o, () => MA_EX);
        k081CourantAvant = remplC;
        o.mesure("k081_courant_avant", remplC);
        await fermerKasten(page, o);
      }
      const c3 = await creerBaustelle(page, o, BS3, { semaineIdx: 1 });
      o.mesure("k081_bs3_semaine_suivante", c3);
      if (c3.ok) {
        const remplS = await remplirTousLesJours(page, o, () => MA_EX);
        k081SuivantAvant = remplS;
        o.mesure("k081_suivant_avant", remplS);
        await fermerKasten(page, o);
      }
      // Austritt = suppression de la fiche Stammdaten (stichtag=aujourd'hui, App.jsx l.12344).
      const suppr = await supprimerMitarbeiter(page, o, MA_EX);
      o.mesure("k081_austritt_suppression", suppr);
      o.ok(suppr.ok, `Austritt de ${MA_EX} (suppression Stammdaten)${suppr.ok ? "" : " — echec"}`);

      if (suppr.ok) {
        await naviZu(page, o, "PLANUNG", "Wochenplan");
        await o.attendre(1500);
        // Semaine courante (celle de BS2) : re-ouvrir SANS avancer.
        const rouvertC = await ouvrirKasten(page, o, BS2);
        if (rouvertC) { k081CourantApres = await lireTousLesJours(page); o.mesure("k081_courant_apres", k081CourantApres); await fermerKasten(page, o); }
        // Semaine suivante (celle de BS3) : avancer d'un cran puis rouvrir.
        await page.evaluate(() => {
          const sel = document.querySelector(".wp select");
          if (!sel) return false;
          const opts = [...sel.options];
          const idx = opts.findIndex((op) => op.value === sel.value);
          if (idx < 0 || idx + 1 >= opts.length) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, opts[idx + 1].value);
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        });
        await o.attendre(1500);
        const rouvertS = await ouvrirKasten(page, o, BS3);
        if (rouvertS) { k081SuivantApres = await lireTousLesJours(page); o.mesure("k081_suivant_apres", k081SuivantApres); await fermerKasten(page, o); }
      }

      const nbCourantAvantRempli = k081CourantAvant ? k081CourantAvant.resultat.filter((r) => r.ok).length : 0;
      const nbCourantApresRempli = Array.isArray(k081CourantApres) ? k081CourantApres.filter((c) => c.valeur === MA_EX).length : 0;
      const nbSuivantAvantRempli = k081SuivantAvant ? k081SuivantAvant.resultat.filter((r) => r.ok).length : 0;
      const nbSuivantApresVide = Array.isArray(k081SuivantApres) ? k081SuivantApres.filter((c) => !c.valeur).length : 0;
      const nbSuivantTotal = Array.isArray(k081SuivantApres) ? k081SuivantApres.length : 0;
      noter("K081", "S33 — LA BRANCHE WOCHENPLAN DE LA CASCADE DE L'AUSTRITT : austrittSchichten/austrittZelleLeeren — seules les cases STRICTEMENT APRES le Stichtag (=jour de l'Austritt) partent ; le POSTE reste ouvert",
        "PLANUNG > Wochenplan — Kasten BS2 (semaine courante, <= Stichtag) et BS3 (semaine suivante, > Stichtag), colonnes « Gemeldet als » avant/apres l'Austritt",
        "🗑 (suppression Stammdaten de P-KETTE-K81-EX)",
        { nbCourantAvantRempli, nbCourantApresRempli, nbSuivantAvantRempli, nbSuivantApresVide, nbSuivantTotal, k081CourantApres, k081SuivantApres },
        (suppr.ok && nbCourantApresRempli === nbCourantAvantRempli && nbCourantAvantRempli > 0 && nbSuivantApresVide === nbSuivantTotal && nbSuivantTotal > 0)
          ? `VERT — semaine COURANTE (<= Stichtag) : ${nbCourantApresRempli}/${nbCourantAvantRempli} colonnes gardent le nom ; semaine SUIVANTE (> Stichtag) : ${nbSuivantApresVide}/${nbSuivantTotal} colonnes VIDEES`
          : `ROUGE — courant ${nbCourantApresRempli}/${nbCourantAvantRempli} (attendu = tout garde) ; suivant vide ${nbSuivantApresVide}/${nbSuivantTotal} (attendu = tout vide)`);
      if (!(suppr.ok && nbCourantApresRempli === nbCourantAvantRempli && nbSuivantApresVide === nbSuivantTotal && nbSuivantTotal > 0))
        rot("K081", "Semaine courante intacte, semaine suivante videe apres Austritt", "PLANUNG > Wochenplan, BS2 + BS3", "courant inchange, suivant vide", JSON.stringify({ nbCourantAvantRempli, nbCourantApresRempli, nbSuivantAvantRempli, nbSuivantApresVide, nbSuivantTotal }), false);
    } else {
      noter("K081", "Prealable (BS2 + Mitarbeiter Austritt)", "n/a", "n/a", "BS2 non construit", "ROUGE — prealable non construit");
    }

    // ============================================================
    //  K082 — « Ausfall (nicht bezahlt) » distinct de « Storniert » dans
    //  le regroupement des Meldungen (meldungenGruppieren, titre = statut).
    // ============================================================
    if (c2.ok) {
      await naviZu(page, o, "PLANUNG", "Wochenplan");
      await o.attendre(1500);
      const ouvertBS2b = await ouvrirKasten(page, o, BS2);
      let statutsPoses = null;
      if (ouvertBS2b) {
        // Active tous les jours (deja fait plus haut, idempotent) et pose
        // le statut de la premiere colonne a « Storniert », de la seconde
        // (si elle existe) a « Ausfallschicht unbezahlt ».
        const selects = await page.evaluate(() => [...document.querySelectorAll("select.k2-in.st-sel")].map((s, i) => { const r = s.getBoundingClientRect(); return { i, x: Math.round(r.x), options: [...s.options].map((o2) => o2.value) }; }));
        o.mesure("k082_status_selects", selects);
        const parX = [...selects].sort((a, b) => a.x - b.x);
        const poser = async (x, valeur) => page.evaluate((xVoulu, val) => {
          const els = [...document.querySelectorAll("select.k2-in.st-sel")];
          const el = els.find((e) => Math.round(e.getBoundingClientRect().x) === xVoulu);
          if (!el) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(el, val); el.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, x, valeur);
        let pStorno = false, pAusfall = false;
        if (parX[0]) { pStorno = await poser(parX[0].x, "Storniert"); await o.attendre(500); }
        if (parX[1]) { pAusfall = await poser(parX[1].x, "Ausfallschicht unbezahlt"); await o.attendre(500); }
        statutsPoses = { pStorno, pAusfall, nbSelects: selects.length };
        o.mesure("k082_statuts_poses", statutsPoses);
        await fermerKasten(page, o);
      }
      await o.attendre(800);
      const clicCloche = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /🔔/.test(x.innerText || "") || /notif/i.test(x.className || ""));
        if (!b) return { ok: false, motif: "cloche introuvable" };
        b.click(); return { ok: true };
      });
      o.mesure("k082_clic_cloche", clicCloche);
      await o.attendre(1200);
      const texteBell = await corps(page);
      const idxStorn = texteBell.indexOf(BS2);
      const extraitBell = idxStorn >= 0 ? texteBell.slice(Math.max(0, idxStorn - 200), idxStorn + 200) : null;
      o.mesure("k082_lecture_cloche", { clicCloche, extraitBell });
      const grouperStornoSeul = /storniert/i.test(extraitBell || "") && !/ausfall/i.test(extraitBell || "");
      const grouperDistinct = /ausfall/i.test(extraitBell || "") || (extraitBell && /storniert/i.test(extraitBell) && /unbezahlt|nicht bezahlt/i.test(extraitBell));
      noter("K082", "S63 — « AUSFALL (NICHT BEZAHLT) » N'EST PLUS « STORNIERT » : le titre de la cloche suit le STATUT reel (stornoLabel -> statusWirkung().label) pour la famille Ausfall ; « Baustelle storniert » reste reserve au seul Storniert",
        "cloche 🔔 (NotificationCenter) — meldungen groupees pour BS2 (un jour Storniert + un jour Ausfallschicht unbezahlt)", "🔔",
        { statutsPoses, clicCloche, extraitBell },
        (statutsPoses && statutsPoses.pStorno && statutsPoses.pAusfall && clicCloche.ok && grouperDistinct)
          ? `VERT — l'extrait de la cloche pour BS2 distingue les deux familles (extrait : « ${extraitBell}» )`
          : `ROUGE ou lecture incomplete — statutsPoses=${JSON.stringify(statutsPoses)}, clicCloche=${JSON.stringify(clicCloche)}, extrait=«${extraitBell}»`);
      if (!(statutsPoses && statutsPoses.pStorno && statutsPoses.pAusfall && clicCloche.ok && grouperDistinct))
        rot("K082", "Titres distincts « Storniert » / « Ausfall (nicht bezahlt) » a la cloche", "🔔 NotificationCenter", "deux titres distincts pour BS2, jamais fondus sous « Baustelle storniert »", `statutsPoses=${JSON.stringify(statutsPoses)} extrait=${extraitBell}`, !clicCloche.ok);
    } else {
      noter("K082", "Prealable (BS2 avec deux statuts distincts)", "n/a", "n/a", "BS2 non construit", "ROUGE — prealable non construit");
    }

    // ============================================================
    //  K084 — trois bancs voisins resserres (lauf500.familie13,
    //  lauf500.querschnitt, agenten-axe-r11-a8) : AUCUNE surface d'ecran
    //  qui leur soit propre — leurs COMPORTEMENTS sont deja mesures a
    //  l'ecran par K079/K080 ci-dessus (le comptoir qui ne se remplit pas).
    // ============================================================
    noter("K084", "BANCS VOISINS RESSERRES (lauf500.familie13 : 2e suppression n'ajoute aucun effet ; lauf500.querschnitt ACTE10 : comptoir mesure 10-3=7 ; agenten-axe-r11-a8 : phrase neuve nommee, 1->2)",
      "n/a — trois fichiers de bancs (vitest)", "n/a",
      "resserrement d'assertions dans des fichiers de test existants ; leur SUJET (suppression d'un chantier ne remplit pas le Lager) est celui mesure a l'ecran par K079/K080",
      "ANNULE — kein Bildschirm : trois resserrements de bancs existants, zero surface d'ecran qui leur soit propre ; le COMPORTEMENT qu'ils epinglent est deja lu a l'ecran ci-dessus (K079/K080)");

    // ============================================================
    //  NETTOYAGE — sol PROPRE de cet element : BS2/BS3 et les Mitarbeiter
    //  P-KETTE-K77-A/B (BS1 et P-KETTE-K81-EX sont deja partis par les
    //  gestes memes de K079/K080/K081 ci-dessus).
    // ============================================================
    try {
      await allerRole(page, o, "Administrator");
      await naviZu(page, o, "PLANUNG", "Wochenplan");
      await o.attendre(1500);
      for (const bs of [BS2]) {
        const ouv = await ouvrirKasten(page, o, bs);
        if (ouv) {
          const clicDel = await page.evaluate(() => { const b = document.querySelector(".k2-mini.danger"); if (!b || b.disabled) return false; b.click(); return true; });
          if (clicDel) {
            await o.attendre(700);
            const dlg = await frageLire(page);
            if (dlg.champs.length) await frageRemplirChamp(page, dlg.champs.length - 1, "LÖSCHEN");
            await o.attendre(300);
            await frageBouton(page, "^(OK,|Ja,)");
            await o.attendre(3000);
          }
        }
      }
      // BS3 vit dans la semaine suivante.
      await page.evaluate(() => {
        const sel = document.querySelector(".wp select");
        if (!sel) return false;
        const opts = [...sel.options];
        const idx = opts.findIndex((op) => op.value === sel.value);
        if (idx < 0 || idx + 1 >= opts.length) return false;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, opts[idx + 1].value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      });
      await o.attendre(1200);
      const ouvS3 = await ouvrirKasten(page, o, BS3);
      if (ouvS3) {
        const clicDel = await page.evaluate(() => { const b = document.querySelector(".k2-mini.danger"); if (!b || b.disabled) return false; b.click(); return true; });
        if (clicDel) {
          await o.attendre(700);
          const dlg = await frageLire(page);
          if (dlg.champs.length) await frageRemplirChamp(page, dlg.champs.length - 1, "LÖSCHEN");
          await o.attendre(300);
          await frageBouton(page, "^(OK,|Ja,)");
          await o.attendre(3000);
        }
      }
      await supprimerMitarbeiter(page, o, MA_A).catch(() => {});
      await supprimerMitarbeiter(page, o, MA_B).catch(() => {});
      o.mesure("nettoyage_k075_084", "BS2/BS3 + P-KETTE-K77-A/B nettoyes (au mieux)");
    } catch (e) { o.mesure("nettoyage_exception", String(e && e.stack || e)); }

    o.mesure("k1v1_akte", AKTE);
    o.mesure("k1v1_rot", ROT);
  },
};
