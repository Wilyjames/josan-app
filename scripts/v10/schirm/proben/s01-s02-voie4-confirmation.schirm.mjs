// ============================================================
//  05.09.2026 — voie4 · PASSAGE DE CONFIRMATION S01/S02 (remesure, apres
//  correction). Rejoue reellement a l'ecran, sur le sol partage
//  BS-KETTE-NORD (troupe P-KETTE : Ali Demir, Marek Nowak, Hasan Yilmaz,
//  Piotr Kowal), les actes que S01.fix.json et S02.fix.json disent avoir
//  repares :
//   S01 — le champ Name/GEMELDET ALS d'une ligne d'Einsatz du Kasten
//         doit desormais PERSISTER apres rechargement (StabilesFeld.jsx
//         + nameEntgangen, App.jsx).
//   S02 — la confirmation par procuration (Board « Rückmeldung erfassen »
//         -> « Validieren & übernehmen ») doit desormais garder
//         stellvertretend/erfasst_von/grund et les montrer : badge sur la
//         carte de la Schicht (SchichtBestaetigung.jsx), fait dans la
//         Personalakte (PERSONAL & KOSTEN > Bestätigungen), acteur reel
//         au Verlauf (pas un libelle de role).
//  Sonde SEMEUSE : si la troupe ou le Kasten manquent, elle les pose
//  (regle de la vague). Ne detruit rien du sol partage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function tableDuJour(page, tag) {
  return page.evaluate((tag) => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === tag);
    if (idx < 0) return null;
    for (let i = idx; i < Math.min(tous.length, idx + 500); i++) {
      if (tous[i].tagName === "TABLE" && tous[i].className.includes("k2-team")) return i - idx;
    }
    return null;
  }, tag);
}

async function lignesDuJour(page, tag) {
  return page.evaluate((tag) => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === tag);
    if (idx < 0) return { ok: false, motif: `jour « ${tag} » introuvable` };
    let table = null;
    for (let i = idx; i < Math.min(tous.length, idx + 500); i++) {
      if (tous[i].tagName === "TABLE" && tous[i].className.includes("k2-team")) { table = tous[i]; break; }
    }
    if (!table) return { ok: false, motif: `table du jour « ${tag} » introuvable` };
    const rows = [...table.querySelectorAll("tbody tr")];
    return { ok: true, n: rows.length, valeurs: rows.map((r) => {
      const nameInp = r.querySelector('input[placeholder="Name …"]');
      const fn = r.querySelector("select");
      return { funktion: fn ? fn.value : null, gemeldet: nameInp ? nameInp.value : null };
    }) };
  }, tag);
}

/** Ajoute des lignes (+ Mitarbeiter) sous le jour `tag` jusqu'a `min`. */
async function assurerLignes(page, o, tag, min) {
  for (let garde = 0; garde < 8; garde++) {
    const etat = await lignesDuJour(page, tag);
    if (!etat.ok) return etat;
    if (etat.n >= min) return etat;
    const clique = await page.evaluate((tag) => {
      const tous = [...document.querySelectorAll("body *")];
      const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === tag);
      let table = null;
      for (let i = idx; i < Math.min(tous.length, idx + 500); i++) {
        if (tous[i].tagName === "TABLE" && tous[i].className.includes("k2-team")) { table = tous[i]; break; }
      }
      if (!table) return false;
      let sib = table.nextElementSibling;
      while (sib && !(sib.tagName === "BUTTON" && /Mitarbeiter/.test(sib.innerText || ""))) sib = sib.nextElementSibling;
      if (!sib) return false;
      sib.scrollIntoView({ block: "center" });
      sib.click();
      return true;
    }, tag);
    if (!clique) return { ok: false, motif: `bouton + Mitarbeiter introuvable sous « ${tag} »` };
    await o.attendre(700);
  }
  return lignesDuJour(page, tag);
}

/** Saisie REELLE (clic + clavier) dans le champ Name de la ligne `pi` du jour `tag`. */
async function saisirNom(page, o, tag, pi, nom) {
  const pos = await page.evaluate(({ tag, pi }) => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === tag);
    let table = null;
    for (let i = idx; i < Math.min(tous.length, idx + 500); i++) {
      if (tous[i].tagName === "TABLE" && tous[i].className.includes("k2-team")) { table = tous[i]; break; }
    }
    if (!table) return null;
    const row = table.querySelectorAll("tbody tr")[pi];
    if (!row) return null;
    const inp = row.querySelector('input[placeholder="Name …"]');
    if (!inp) return null;
    inp.scrollIntoView({ block: "center" });
    const r = inp.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, { tag, pi });
  if (!pos) return false;
  await page.mouse.click(pos.x, pos.y, { clickCount: 3 });
  await page.keyboard.type(nom, { delay: 30 });
  await page.keyboard.press("Tab");
  await o.attendre(400);
  return true;
}

export const probe = {
  nom: "s01-s02-voie4-confirmation",
  braucht: "sitzung",
  origine: "S01.fix.json + S02.fix.json — passage de confirmation voie4 (S01,S02)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // ---- (0) SOL : troupe + Kasten BS-KETTE-NORD.
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    let corpsStamm = navStamm.ok ? await corps(page) : "";
    const NOMS = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"];
    const manquants = NOMS.filter((n) => !corpsStamm.includes(n));
    o.mesure("s01s02_troupe_deja_semee", NOMS.filter((n) => corpsStamm.includes(n)));
    if (manquants.length) {
      for (const nom of manquants) {
        const ouvert = await klickText(page, "+ Mitarbeiter");
        if (!ouvert) continue;
        await o.attendre(500);
        await page.evaluate((nom) => {
          const inp = document.querySelector('input[placeholder="Name"], input[placeholder*="Name"]');
          if (inp) {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, nom);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("blur", { bubbles: true }));
          }
        }, nom);
        await o.attendre(500);
      }
      corpsStamm = await corps(page);
      o.mesure("s01s02_troupe_semee_maintenant", NOMS.filter((n) => corpsStamm.includes(n)));
    }

    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) return;
    await o.attendre(2000);
    let corpsWp = await corps(page);
    let kastenPresent = corpsWp.includes("BS-KETTE-NORD");
    o.mesure("s01s02_kasten_deja_pose", kastenPresent);
    if (!kastenPresent) {
      await klickText(page, "Baustelle");
      await o.attendre(800);
      await page.evaluate(() => {
        const inp = document.querySelector('input[placeholder*="Baustellen-Name" i]');
        if (inp) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, "BS-KETTE-NORD");
          inp.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
      for (const j of ["Mo", "Di", "Mi", "Do", "Fr"]) await klickText(page, j);
      await o.attendre(800);
      corpsWp = await corps(page);
      kastenPresent = corpsWp.includes("BS-KETTE-NORD");
      o.mesure("s01s02_kasten_seme_maintenant", kastenPresent);
    }
    o.ok(kastenPresent, "le Kasten BS-KETTE-NORD est present avant le geste de S01/S02");
    if (!kastenPresent) return;

    // ---- (1) S01 — ouvrir le detail, poser Marek Nowak (pi=1) et
    // Piotr Kowal (pi=3) sur les 5 jours, relire APRES RECHARGEMENT.
    const ouvrirDetail = await page.evaluate(() => {
      const card = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("BS-KETTE-NORD"));
      if (!card) return false;
      card.click();
      return true;
    });
    o.ok(ouvrirDetail, "detail du Kasten BS-KETTE-NORD ouvert");
    await o.attendre(1800);

    const JOURS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"];
    const avant = {};
    for (const j of JOURS) avant[j] = await assurerLignes(page, o, j, 4);
    o.mesure("s01_lignes_avant_saisie", avant);

    const saisies = {};
    for (const j of JOURS) {
      const okM = await saisirNom(page, o, j, 1, "Marek Nowak");
      const okP = await saisirNom(page, o, j, 3, "Piotr Kowal");
      saisies[j] = { marek: okM, piotr: okP };
    }
    o.mesure("s01_saisies_jouees", saisies);
    o.ok(Object.values(saisies).every((s) => s.marek && s.piotr), "les 10 champs Name (Marek+Piotr x5 jours) ont pu etre saisis (geste joue)");

    // Lecture IMMEDIATE (avant reload) — le champ garde le texte tape.
    const immediat = {};
    for (const j of JOURS) immediat[j] = await lignesDuJour(page, j);
    o.mesure("s01_lecture_immediate_avant_reload", immediat);

    // Rechargement complet — c'est ICI que S01 lisait un champ VIDE.
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2500);
    const maison2 = await aufDerMaison(page, o);
    o.ok(maison2.ok, `session encore connectee apres reload${maison2.ok ? "" : ` — ${maison2.grund}`}`);
    if (maison2.ok) {
      await assurerAdministrator(page, o);
      const navWp2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
      if (navWp2.ok) {
        await o.attendre(2000);
        await page.evaluate(() => {
          const card = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("BS-KETTE-NORD"));
          if (card) card.click();
        });
        await o.attendre(1800);
        const apresReload = {};
        for (const j of JOURS) apresReload[j] = await lignesDuJour(page, j);
        o.mesure("s01_lecture_apres_reload", apresReload);
        const persisteMarek = JOURS.every((j) => apresReload[j].ok
          && (apresReload[j].valeurs[1] || {}).gemeldet === "Marek Nowak");
        const persistePiotr = JOURS.every((j) => apresReload[j].ok
          && (apresReload[j].valeurs[3] || {}).gemeldet === "Piotr Kowal");
        o.ok(persisteMarek, "S01 — Marek Nowak PERSISTE sur les 5 jours apres rechargement (le rouge original)");
        o.ok(persistePiotr, "S01 — Piotr Kowal PERSISTE sur les 5 jours apres rechargement");
      }
    }

    // ---- (2) Lecture Bestaetigungen AVANT geste S02.
    const navBest = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    o.ok(navBest.ok, `ecran Bestätigungen atteint${navBest.ok ? "" : ` — ${navBest.grund}`}`);
    let corpsBest = navBest.ok ? await corps(page) : "";
    o.mesure("s02_board_avant_geste_contient_marek", corpsBest.includes("Marek Nowak"));
    o.mesure("s02_board_avant_geste_contient_piotr", corpsBest.includes("Piotr Kowal"));
    o.mesure("s02_board_avant_geste_zone", corpsBest.slice(0, 900));

    // ---- (3) S02 — Rückmeldung erfassen pour Marek (woche/bestaetigt) et
    // pour Piotr avec quelle/grund (§3.4, "telefonisch bestätigt, Akku leer").
    const erfasserPourNom = async (nom, { quelle = null, grund = null } = {}) => {
      const ouvert = await klickText(page, "Rückmeldung erfassen");
      if (!ouvert) return { ok: false, motif: "bouton « Rückmeldung erfassen » introuvable" };
      await o.attendre(500);
      if (quelle) {
        await page.evaluate((quelle) => {
          const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /telefon|whatsapp|person|papier/i.test(o2.value)));
          if (sel) { sel.value = quelle; sel.dispatchEvent(new Event("change", { bubbles: true })); }
        }, quelle);
      }
      if (grund) {
        await page.evaluate((grund) => {
          const ta = document.querySelector("textarea.ta");
          if (ta) {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
            setter.call(ta, grund);
            ta.dispatchEvent(new Event("input", { bubbles: true }));
          }
        }, grund);
        await o.attendre(300);
      }
      const clique = await klickText(page, "Ganze Woche bestätigt");
      await o.attendre(900);
      return { ok: clique };
    };
    // Cible la ligne du bon nom : on clique d'abord le bouton dans la ligne
    // qui contient le nom, via une recherche scopee — klickText prend le
    // PREMIER bouton du texte visible a l'ecran ; comme les deux lignes
    // (Marek, Piotr) portent chacune leur propre bouton "Rückmeldung
    // erfassen", on ferme le panneau precedent avant de rouvrir l'autre.
    const rowButtonClick = async (nom) => page.evaluate((nom) => {
      const row = [...document.querySelectorAll(".ub-row")].find((r) => (r.innerText || "").includes(nom));
      if (!row) return false;
      const btn = [...row.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Rückmeldung erfassen"));
      if (!btn) return false;
      btn.scrollIntoView({ block: "center" });
      btn.click();
      return true;
    }, nom);

    const gesteMarek = await rowButtonClick("Marek Nowak");
    o.ok(gesteMarek, "ligne Marek Nowak — bouton « Rückmeldung erfassen » trouve et clique");
    await o.attendre(600);
    if (gesteMarek) {
      await klickText(page, "Ganze Woche bestätigt");
      await o.attendre(900);
    }
    const gestePiotr = await rowButtonClick("Piotr Kowal");
    o.ok(gestePiotr, "ligne Piotr Kowal — bouton « Rückmeldung erfassen » trouve et clique");
    if (gestePiotr) {
      await page.evaluate(() => {
        const sel = [...document.querySelectorAll("select.inp")].find((s) => [...s.options].some((o2) => /telefon/i.test(o2.value)));
        if (sel) { sel.value = "telefon"; sel.dispatchEvent(new Event("change", { bubbles: true })); }
      });
      await page.evaluate(() => {
        const ta = document.querySelector("textarea.ta");
        if (ta) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
          setter.call(ta, "telefonisch bestätigt, Akku leer");
          ta.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
      await o.attendre(400);
      await klickText(page, "Ganze Woche bestätigt");
      await o.attendre(900);
    }
    corpsBest = await corps(page);
    o.mesure("s02_apres_erfassen_zone", corpsBest.slice(0, 1200));

    // ---- (4) Validation Einsatzleiter (file de validation, section 2).
    let validations = 0;
    for (let i = 0; i < 4; i++) {
      const trouve = await klickText(page, "Validieren & übernehmen");
      if (!trouve) break;
      await o.attendre(800);
      const ok = await klickText(page, "Validieren & übernehmen", { genau: false });
      // le premier klickText a deja ouvert la boite de dialogue frage() —
      // le second clic vise le bouton OK DANS la boite (meme libelle).
      if (ok) { validations++; await o.attendre(900); }
      else break;
    }
    o.mesure("s02_validations_appliquees", validations);
    o.ok(validations >= 1, `au moins une Rückmeldung validee et appliquee au plan (lu : ${validations})`);
    corpsBest = await corps(page);
    o.mesure("s02_board_apres_validation_zone", corpsBest.slice(0, 900));

    // ---- (5) Badge de procuration sur la carte de la Schicht (Wochenplan).
    const navWp3 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    if (navWp3.ok) {
      await o.attendre(1800);
      await page.evaluate(() => {
        const card = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("BS-KETTE-NORD"));
        if (card) card.click();
      });
      await o.attendre(1500);
      const badgeTexte = await page.evaluate(() => (document.body.innerText.match(/🖊[^\n]{0,120}/g) || []));
      o.mesure("s02_badge_procuration_trouve", badgeTexte);
      o.ok(badgeTexte.some((t) => /in Vertretung/.test(t) && /§3\.4/.test(t)),
        `badge « 🖊 … in Vertretung … §3.4 » present sur la carte de la Schicht (lu : ${JSON.stringify(badgeTexte)})`);
    }

    // ---- (6) Personalakte — PERSONAL & KOSTEN > Bestätigungen, Piotr Kowal.
    const navAkte = await naviZu(page, o, "PERSONAL & KOSTEN", "Bestätigungen");
    o.ok(navAkte.ok, `ecran PERSONAL & KOSTEN > Bestätigungen atteint${navAkte.ok ? "" : ` — ${navAkte.grund}`}`);
    if (navAkte.ok) {
      await o.attendre(1500);
      const choisi = await page.evaluate(() => {
        const sel = document.querySelector('select[data-testid="bestaetigungen-ma"]');
        if (!sel) return false;
        const opt = [...sel.options].find((o2) => o2.textContent.includes("Piotr Kowal"));
        if (!opt) return { ok: false, motif: "Piotr Kowal absent du select" };
        sel.value = opt.value;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      });
      o.mesure("s02_akte_choix_piotr", choisi);
      await o.attendre(1200);
      const vertreten = await page.evaluate(() => {
        const b = document.querySelector('[data-testid="bestaetigungen-vertreten"]');
        return b ? b.innerText : null;
      });
      const zoneAkte = await corps(page);
      o.mesure("s02_akte_stellvertretend_bestaetigt", vertreten);
      o.mesure("s02_akte_zone", zoneAkte.slice(zoneAkte.indexOf("BESTÄTIGUNGEN"), zoneAkte.indexOf("BESTÄTIGUNGEN") + 700));
      o.ok(vertreten !== null && Number(vertreten) >= 1,
        `Personalakte de Piotr Kowal lit « Stellvertretend bestätigt » >= 1 (lu : ${vertreten})`);
    }

    // ---- (7) Verlauf — acteur reel, pas un libelle de role.
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(2000);
      const zoneV = await corps(page);
      const ligneKasten = (zoneV.match(/[^.]{0,40}kasten[^.]{0,80}/gi) || []).slice(0, 3);
      const lignePiotr = (zoneV.match(/[^.]{0,60}Piotr Kowal[^.]{0,80}/gi) || []).slice(0, 3);
      const ligneEinsatzleiterAuteur = /akteur[^.]{0,3}Einsatzleiter|par\s+Einsatzleiter/i.test(zoneV);
      o.mesure("verlauf_lignes_kasten", ligneKasten);
      o.mesure("verlauf_lignes_piotr", lignePiotr);
      o.mesure("verlauf_role_comme_auteur_suspect", ligneEinsatzleiterAuteur);
      o.mesure("verlauf_zone_tete", zoneV.slice(0, 500));
    }
  },
};
