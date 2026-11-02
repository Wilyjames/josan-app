// ============================================================
//  05.09.2026 — S43 « Verlust, Schaden und der Abzug am 2. des Monats »
//  — PASSAGE DE CONFIRMATION, voie5 (Sonnet). Le ROUGE mesure le 05.09
//  matin (SZENARIEN-100-LAUF/2026-09-05/43.json) : Bestand 8 -> 6 (les
//  DEUX unites, Schaden ET Verlust, sortaient de l'inventaire). Le
//  correcteur (43.fix.json) a repare materialRepository.verlustBuchen :
//  seul le Verlust ecrit le trou (bestand -1), le Schaden laisse le
//  patrimoine intact et deplace la piece de draussen vers defekt.
//  Ce passage rejoue un NOUVEAU cycle Ausgabe(2) -> Schaden(1) -> Verlust(1)
//  sur le sol partage AUTEUR 3 (P-ART-ROTLICHT, P-MA-KOWALSKI,
//  P-S41-BAHNHOF-NORD) et lit le DELTA du Bestand : attendu -1, pas -2.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

async function frapperInputParLabel(page, o, labelRx, texte) {
  const pos = await page.evaluate((rxSrc) => {
    const rx = new RegExp(rxSrc, "i");
    const lbl = [...document.querySelectorAll("label")].find((l) => rx.test(l.innerText || ""));
    const input = lbl && lbl.querySelector("input,textarea");
    if (!input) return null;
    input.scrollIntoView({ block: "center" }); input.focus();
    const r = input.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, labelRx.source);
  if (!pos) return false;
  await page.mouse.click(pos.x, pos.y);
  await o.attendre(200);
  await page.keyboard.type(texte, { delay: 40 });
  return true;
}

async function ouvrirArtikelRotlicht(page, o) {
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
  await o.attendre(1200);
  return page.evaluate(() => {
    const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-ART-ROTLICHT"));
    let noeud = feuille;
    for (let i = 0; i < 8 && noeud; i++, noeud = noeud.parentElement) {
      const btn = [...noeud.querySelectorAll("button")].find((b) => /Ausgeben/i.test(b.innerText || ""));
      if (btn) { btn.click(); return true; }
    }
    return false;
  });
}

const lireBestandExtrait = async (page) => {
  const txt = await corps(page);
  const i = txt.indexOf("P-ART-ROTLICHT");
  return i >= 0 ? txt.slice(i, i + 300) : "ABSENT";
};

/** La boite `frage()` de la maison (src/lib/frage.js + Bestaetigen.jsx) :
 *  UNE dialogue par etape, champ `.frage-voll` (input OU textarea, jamais
 *  un <label> natif), bouton `.btn-prim`. Remplit par VRAIE frappe clavier
 *  (le champ Menge ignore un setter JS, mesure S43 du 05.09 matin) et
 *  clique le bouton primaire — rend l'etat lu, jamais suppose. */
async function frageEtapeJouer(page, o, valeur) {
  await o.attendre(500); // laisse la boite finir son animation d'entree
  const present = await page.evaluate(() => !!document.querySelector(".frage-voll"));
  if (!present) return { ok: false, motif: "champ .frage-voll introuvable — aucune boite ouverte ?" };
  // page.type() est l'API haut niveau de Puppeteer : elle focus ELLE-MEME
  // l'element puis dispatche de vrais evenements clavier — plus fiable
  // que la combinaison manuelle clic+coordonnees mesuree ici (03.09 :
  // le champ Menge d'un AUTRE formulaire ignorait deja un setter JS).
  try { await page.click(".frage-voll", { clickCount: 3 }); } catch { /* focus seul suffit si le triple-clic echoue */ }
  await page.keyboard.press("Backspace").catch(() => {});
  await page.type(".frage-voll", valeur, { delay: 40 });
  await o.attendre(300);
  const valeurLue = await page.evaluate(() => {
    const dlg = document.querySelector(".frage-voll");
    return dlg ? dlg.value : null;
  });
  const etatBouton = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg[role=dialog] button.btn-prim, .modal-bg button.btn-prim");
    return b ? { texte: (b.textContent || "").trim(), disabled: b.disabled } : null;
  });
  if (!etatBouton) return { ok: false, motif: "bouton .btn-prim introuvable dans la boite", valeurLue };
  if (etatBouton.disabled) return { ok: false, motif: `bouton « ${etatBouton.texte} » present mais DISABLED apres saisie « ${valeur} » (valeur relue dans le champ: « ${valeurLue} »)`, valeurLue };
  await page.evaluate(() => document.querySelector(".modal-bg[role=dialog] button.btn-prim, .modal-bg button.btn-prim").click());
  return { ok: true, boutonClique: etatBouton.texte };
}

export const probe = {
  nom: "s43-confirm-voie5",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-05/43.json (ROUGE) + 43.fix.json (CORRECTEUR) — passage de confirmation",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s43c : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s43c : Administrator actif au depart");
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `s43c : role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;

    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, `s43c : Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    if (!navQr.ok) return;
    await o.attendre(1200);
    await ouvrirArtikelRotlicht(page, o);
    const avantOuv = await lireBestandExtrait(page);
    o.mesure("s43c_bestand_avant_cycle", avantOuv);
    const b0 = (avantOuv.match(/(\d+)\s*im Lager/) || [])[1];
    o.mesure("s43c_bestand_b0_im_lager", b0);
    const draussenAvant = parseInt((avantOuv.match(/(\d+)\s*draußen/) || [])[1], 10);
    o.mesure("s43c_draussen_avant_cycle", draussenAvant);

    // Passages repetes de ce lauf (memes lots de test) ont deja laisse des
    // unites « draußen » chez P-MA-KOWALSKI sans Schaden/Verlust acheve : si
    // au moins 2 sont deja dehors, on REUTILISE ce sol (jamais de double
    // Ausgabe inutile sur un article a 0 im Lager) et on saute directement
    // au geste central (Schaden+Verlust) sur la ligne de Journal existante.
    const stockSuffisantDejaDehors = Number.isFinite(draussenAvant) && draussenAvant >= 2;
    o.mesure("s43c_reutilise_sol_deja_dehors", stockSuffisantDejaDehors);

    // Lecture du TOTAL (Stück) AVANT tout geste, sur Bestand & Radar — c'est
    // CE chiffre, pas « im Lager » (qui exclut deja les unites dehors ET
    // defekt), qui distingue le bug (-2) du fixe (-1) : « im Lager » ne
    // bouge PAS par un Schaden ni par un Verlust (les deux partent de
    // « draußen »), seul le total Stück le dit.
    const navRadarAvant = await naviZu(page, o, "PLANUNG", "Material");
    let radarAvantTxt = null;
    if (navRadarAvant.ok) {
      await o.attendre(1200);
      const t = await corps(page);
      const ir = t.indexOf("P-ART-ROTLICHT");
      radarAvantTxt = ir >= 0 ? t.slice(ir, ir + 100) : "ABSENT";
    }
    o.mesure("s43c_bestand_radar_avant", radarAvantTxt);
    const totalAvant = parseInt(((radarAvantTxt || "").match(/(\d+)\s*Stück/) || [])[1], 10);
    o.mesure("s43c_total_stueck_avant", totalAvant);
    await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(1000);
    await ouvrirArtikelRotlicht(page, o);

    // ---- (1) Ausgabe de 2 unites vers P-MA-KOWALSKI / P-S41-BAHNHOF-NORD ----
    if (!stockSuffisantDejaDehors) {
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(1000);
    const okBaustelle = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /BAUSTELLE/i.test(l.innerText || ""));
      const sel = lbl && lbl.querySelector("select");
      const opt = sel && [...sel.options].find((o2) => /P-S41-BAHNHOF-NORD/.test(o2.textContent));
      if (!opt) return false;
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    });
    o.ok(okBaustelle, "s43c : Baustelle P-S41-BAHNHOF-NORD choisie");
    await o.attendre(400);
    const okMenge = await frapperInputParLabel(page, o, /^MENGE/, "2");
    o.ok(okMenge, "s43c : Menge=2 saisie par vraie frappe clavier");
    await o.attendre(400);
    const okEmpf = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /NIMMT ES MIT/i.test(l.innerText || ""));
      const sel = lbl && lbl.querySelector("select");
      const opt = sel && [...sel.options].find((o2) => /P-MA-KOWALSKI/.test(o2.textContent));
      if (!opt) return false;
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    });
    o.ok(okEmpf, "s43c : Empfaenger P-MA-KOWALSKI choisi");
    await o.attendre(600);
    // Le motif "pas planifie" apparait si Kowalski n'est pas planifie ce jour.
    await frapperInputParLabel(page, o, /Warum NICHT ein Eingeplanter/, "Reprise cycle Verlust/Schaden (P-KETTE-TEST-S43-CONFIRM)").catch(() => {});
    await o.attendre(600);
    const etatSubmit = await page.evaluate(() => {
      const cibles = [...document.querySelectorAll("button")].filter((b) => /Ausgabe verbindlich buchen/i.test(b.innerText || ""));
      const b = cibles[cibles.length - 1];
      return b ? { disabled: b.disabled } : "absent";
    });
    o.mesure("s43c_bouton_ausgabe_etat", etatSubmit);
    o.ok(etatSubmit !== "absent" && etatSubmit.disabled === false, `s43c : le bouton d'Ausgabe est actif (lu: ${JSON.stringify(etatSubmit)})`);
    if (etatSubmit === "absent" || etatSubmit.disabled !== false) { o.mesure("s43c_bilan", { motif: "Ausgabe impossible — cycle non joue" }); return; }
    await page.evaluate(() => { const cibles = [...document.querySelectorAll("button")].filter((b) => /Ausgabe verbindlich buchen/i.test(b.innerText || "")); cibles[cibles.length - 1].click(); });
    await o.attendre(2500);

    // Relecture independante.
    await naviZu(page, o, "PLANUNG", "Material");
    await o.attendre(800);
    await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(1200);
    await ouvrirArtikelRotlicht(page, o);
    const apresAusgabe = await lireBestandExtrait(page);
    o.mesure("s43c_bestand_apres_ausgabe", apresAusgabe);
    o.ok(!/ABSENT/.test(apresAusgabe), `s43c : le Bestand P-ART-ROTLICHT reste lisible apres l'Ausgabe (lu: ${apresAusgabe})`);
    } else {
      o.mesure("s43c_ausgabe_sautee", "sol deja pose par un passage precedent de ce lauf (>=2 draussen chez Kowalski) — Ausgabe non rejouee, geste central directement teste sur la ligne existante");
    }

    // ---- (2) Sur la ligne de Journal de cette Ausgabe : Schaden (1) ----
    const navJournal = await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(1000);
    await klickText(page, "Journal") || await klickText(page, "📋 Journal");
    await o.attendre(1200);
    await page.screenshot({ path: "s43c-01-journal-avant.png" }).catch(() => {});

    const clicSchaden = await page.evaluate(() => {
      const lignes = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && /P-MA-KOWALSKI/.test(e.textContent || ""));
      for (const l of lignes) {
        let n = l;
        for (let i = 0; i < 6 && n; i++, n = n.parentElement) {
          const b = [...(n.querySelectorAll ? n.querySelectorAll("button") : [])].find((x) => /Schaden/i.test(x.textContent || ""));
          if (b) { b.click(); return true; }
        }
      }
      return false;
    });
    o.ok(clicSchaden, "s43c : le bouton « 💥 Schaden » est trouve et clique sur une ligne d'Ausgabe recente");
    await o.attendre(1000);
    await page.screenshot({ path: "s43c-02-sheet-schaden-etape1.png" }).catch(() => {});
    if (clicSchaden) {
      // Etape 1/2 : Menge (boite frage(), champ .frage-voll, bouton « Weiter »).
      const e1 = await frageEtapeJouer(page, o, "1");
      o.mesure("s43c_schaden_etape1_menge", e1);
      o.ok(e1.ok, `s43c : Schaden etape 1 (Menge=1, « Weiter ») ${e1.ok ? "jouee" : `— ${e1.motif}`}`);
      await o.attendre(900);
      // Etape 2/2 : Beschreibung (motif) + « Schaden buchen ».
      let e2 = { ok: false, motif: "etape 1 non atteinte" };
      if (e1.ok) {
        e2 = await frageEtapeJouer(page, o, "Glas zerbrochen (P-KETTE-TEST-S43-CONFIRM)");
      }
      o.mesure("s43c_schaden_etape2_motif", e2);
      o.ok(e2.ok, `s43c : « Schaden buchen » ${e2.ok ? `clique (lu: ${e2.boutonClique})` : `— ${e2.motif}`}`);
      await o.attendre(2000);
    }

    const apresSchaden = await lireBestandExtrait(page);
    o.mesure("s43c_bestand_apres_schaden", apresSchaden);

    // ---- (3) Sur la meme Ausgabe : Verlust (1 unite restante) ----
    await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(1000);
    await klickText(page, "Journal") || await klickText(page, "📋 Journal");
    await o.attendre(1200);
    const clicVerlust = await page.evaluate(() => {
      const lignes = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && /P-MA-KOWALSKI/.test(e.textContent || ""));
      for (const l of lignes) {
        let n = l;
        for (let i = 0; i < 6 && n; i++, n = n.parentElement) {
          const b = [...(n.querySelectorAll ? n.querySelectorAll("button") : [])].find((x) => /Verlust/i.test(x.textContent || ""));
          if (b) { b.click(); return true; }
        }
      }
      return false;
    });
    o.ok(clicVerlust, "s43c : le bouton « ✖ Verlust » est trouve et clique sur la meme ligne d'Ausgabe");
    await o.attendre(1000);
    if (clicVerlust) {
      const e1v = await frageEtapeJouer(page, o, "1");
      o.mesure("s43c_verlust_etape1_menge", e1v);
      o.ok(e1v.ok, `s43c : Verlust etape 1 (Menge=1, « Weiter ») ${e1v.ok ? "jouee" : `— ${e1v.motif}`}`);
      await o.attendre(900);
      let e2v = { ok: false, motif: "etape 1 non atteinte" };
      if (e1v.ok) {
        e2v = await frageEtapeJouer(page, o, "Zwischen zwei Schwellen gefallen (P-KETTE-TEST-S43-CONFIRM)");
      }
      o.mesure("s43c_verlust_etape2_motif", e2v);
      o.ok(e2v.ok, `s43c : « Verlust buchen » ${e2v.ok ? `clique (lu: ${e2v.boutonClique})` : `— ${e2v.motif}`}`);
      await o.attendre(2000);
    }

    // ---- (4) Relecture INDEPENDANTE finale — LE VERDICT ----
    await naviZu(page, o, "PLANUNG", "Material");
    await o.attendre(800);
    await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(1200);
    await ouvrirArtikelRotlicht(page, o);
    const finalTxt = await lireBestandExtrait(page);
    o.mesure("s43c_bestand_final", finalTxt);
    const draussenApres = parseInt((finalTxt.match(/(\d+)\s*draußen/) || [])[1], 10);
    o.mesure("s43c_draussen_delta", { avant: draussenAvant, apres: draussenApres, delta: Number.isFinite(draussenAvant) && Number.isFinite(draussenApres) ? (draussenApres - draussenAvant) : null });
    o.ok(Number.isFinite(draussenAvant) && Number.isFinite(draussenApres) && (draussenApres === draussenAvant - 2), `s43c : « draußen » baisse de 2 (1 Schaden + 1 Verlust quittent tous deux « draußen ») — avant=${draussenAvant}, apres=${draussenApres}`);

    // LE VERDICT : le TOTAL Stück sur Bestand & Radar — c'est LUI, pas
    // « im Lager », qui distingue le bug (-2) du fixe (-1).
    const navRadar = await naviZu(page, o, "PLANUNG", "Material");
    let radarApresTxt = null;
    if (navRadar.ok) {
      await o.attendre(1200);
      const radarTxt = await corps(page);
      const ir = radarTxt.indexOf("P-ART-ROTLICHT");
      radarApresTxt = ir >= 0 ? radarTxt.slice(ir, ir + 100) : "ABSENT";
    }
    o.mesure("s43c_bestand_radar_apres", radarApresTxt);
    const totalApres = parseInt(((radarApresTxt || "").match(/(\d+)\s*Stück/) || [])[1], 10);
    o.mesure("s43c_total_stueck_apres", totalApres);
    o.mesure("s43c_delta_total", { avant: totalAvant, apres: totalApres, delta: Number.isFinite(totalAvant) && Number.isFinite(totalApres) ? (totalApres - totalAvant) : null });
    o.ok(Number.isFinite(totalAvant) && Number.isFinite(totalApres), `s43c : le TOTAL Stück (Bestand & Radar) est lisible avant et apres (avant=${totalAvant} dans « ${radarAvantTxt}», apres=${totalApres} dans « ${radarApresTxt} »)`);
    if (Number.isFinite(totalAvant) && Number.isFinite(totalApres)) {
      o.ok(totalApres === totalAvant - 1, `s43c : CORRECTION CONFIRMEE — le TOTAL Stück baisse d'EXACTEMENT 1 unite (Verlust seul, le Schaden reste au patrimoine) : ${totalAvant} -> ${totalApres} (delta=${totalApres - totalAvant}, jamais -2)`);
    }

    o.mesure("s43c_bilan", {
      motif: "PASSAGE DE CONFIRMATION (voie5) : un NOUVEAU cycle Ausgabe(2)->Schaden(1)->Verlust(1) a ete "
        + "rejoue sur le sol partage AUTEUR 3 (P-ART-ROTLICHT), jusqu'au bout, avec relecture INDEPENDANTE "
        + "(sortie/retour d'ecran) avant et apres. Le fixe du correcteur (materialRepository.verlustBuchen, "
        + "logic.js artikelStand) est mesure sur son EFFET ECRAN : le delta du Bestand de CE cycle doit valoir "
        + "-1 (Verlust seul), jamais -2.",
    });
  },
};
