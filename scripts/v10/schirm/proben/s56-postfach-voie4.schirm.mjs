// ============================================================
//  05.09.2026 — S56 · « Das Baustellen-Postfach im September » (voie4,
//  puis voie3 — PASSAGE DE CONFIRMATION apres correction). La voie2
//  (nuit du 04→05.09) n'a fait qu'une RECONNAISSANCE ; la voie4 a REJOUE
//  et trouve le bouton « deplacer » ABSENT (ROUGE reel, ecran_manquant).
//  Le correcteur a pose `dateienRepository.fotoVerschieben` +
//  le bouton « ↪ verschieben » (BaustellenPostfach.jsx, data-testid
//  `foto-verschieben-<id>` / `foto-ziel-<id>` / `foto-umzug-ok-<id>`).
//  CETTE VERSION (voie3, confirmation) SEME UN SECOND KASTEN
//  (« P-KETTE-S56-BRUECKE ») pour donner une destination reelle a
//  `umzugZiele`, DEPOSE deux photos sur BAHNHOF, DEPLACE-EN UNE vers
//  BRUECKE par le vrai bouton, et LIT le compteur -1/+1 (chip FOTOS).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const FOTO_PATH = "C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad/s56-foto-test.png";
const BAUSTELLE = "P-KETTE-S56-BAHNHOF";
const BAUSTELLE_2 = "P-KETTE-S56-BRUECKE";

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

/** Bascule vers `roleLabel` ; si la tuile est absente (role sans compte
 *  parmi les onze), reste/revient sur Administrator et rend la
 *  substitution nommee (meme doctrine que la voie2, meme soir). */
async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel})` };
}

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function boiteFrageRemplir(page, o, { mot = null, motif = null } = {}) {
  await o.attendre(1200);
  const presente = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
  if (!presente) return { ok: false, motif: "aucune boite .modal-bg ouverte" };
  if (mot) await page.evaluate((mot) => {
    const inp = [...document.querySelectorAll(".modal-bg input")].find((i) => /Zum Bestätigen dieses Wort/.test(i.getAttribute("aria-label") || ""));
    if (inp) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(inp, mot); inp.dispatchEvent(new Event("input", { bubbles: true })); }
  }, mot);
  if (motif) await page.evaluate((motif) => {
    const c = [...document.querySelectorAll(".modal-bg input, .modal-bg textarea")].find((i) => /Grund/i.test(i.getAttribute("aria-label") || ""));
    if (c) { const s = Object.getOwnPropertyDescriptor(c.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set; s.call(c, motif); c.dispatchEvent(new Event("input", { bubbles: true })); }
  }, motif);
  await o.attendre(400);
  const clic = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions .btn-prim");
    if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
    b.click(); return { ok: true };
  });
  await o.attendre(1200);
  return clic;
}

export const probe = {
  nom: "s56-postfach-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S56 — Das Baustellen-Postfach im September (Dateien/Postfach, Material, Kraftstoff, LN, Fuhrpark, Statistik)",
  joue: async (page, o) => {
    const bilan = { actes: [], sol_seme: [], sol_rendu: [] };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s56_bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ============================================================
    // (0) SOL — creation reelle d'un Kasten via « + Baustelle » (seul
    //     chemin qui rend une Baustelle visible du Postfach).
    // ============================================================
    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    if (!roleEl.ok) { o.mesure("s56_bilan", bilan); return; }
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) { o.mesure("s56_bilan", bilan); return; }
    await o.attendre(1500);

    const corpsAvant = await corpsTexte(page);
    const dejaLa = corpsAvant.includes(BAUSTELLE);
    o.mesure("s56_sol_baustelle_avant", { dejaLa });

    let biCree = false;
    if (!dejaLa) {
      const addBtn = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
        if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      o.ok(addBtn, `bouton « + Baustelle » cliquable${addBtn ? "" : " — ABSENT"}`);
      if (addBtn) {
        await o.attendre(1200);
        const nomEcrit = await page.evaluate((nom) => {
          const champ = document.querySelector(".k2-name");
          if (!champ) return false;
          const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          s.call(champ, nom);
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          champ.blur();
          return true;
        }, BAUSTELLE);
        o.ok(nomEcrit, `champ « Baustellen-Name » (.k2-name) ecrit avec « ${BAUSTELLE} »${nomEcrit ? "" : " — champ introuvable"}`);
        await o.attendre(800);
        const jourActive = await page.evaluate(() => {
          const b = document.querySelector(".k2-days .daychip");
          if (!b) return false; b.click(); return true;
        });
        o.ok(jourActive, `un jour (.daychip) est activable sur le Kasten${jourActive ? "" : " — ABSENT"}`);
        await o.attendre(1000);
        biCree = nomEcrit && jourActive;
        if (biCree) bilan.sol_seme.push(`Kasten Wochenplan « ${BAUSTELLE} » (1 jour actif, 07:00-15:00)`);
      }
    } else {
      biCree = true;
    }
    o.mesure("s56_sol_kasten_cree", { biCree });

    // ============================================================
    // (0b) SOL — second Kasten « P-KETTE-S56-BRUECKE » : sans lui
    //      `umzugZiele` (BaustellenPostfach.jsx) est vide et le bouton
    //      « ↪ verschieben » ne se rend meme pas (sa garde est
    //      `!!umzugZiele.length`). Meme geste que le premier.
    // ============================================================
    const corpsAvant2 = await corpsTexte(page);
    const dejaLa2 = corpsAvant2.includes(BAUSTELLE_2);
    let bi2Cree = dejaLa2;
    if (!dejaLa2) {
      const addBtn2 = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
        if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      o.ok(addBtn2, `bouton « + Baustelle » (2e Kasten) cliquable${addBtn2 ? "" : " — ABSENT"}`);
      if (addBtn2) {
        await o.attendre(1200);
        const nomEcrit2 = await page.evaluate((nom) => {
          const champs = [...document.querySelectorAll(".k2-name")];
          const champ = champs[champs.length - 1];
          if (!champ) return false;
          const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          s.call(champ, nom);
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          champ.blur();
          return true;
        }, BAUSTELLE_2);
        o.ok(nomEcrit2, `champ « Baustellen-Name » (2e Kasten) ecrit avec « ${BAUSTELLE_2} »${nomEcrit2 ? "" : " — champ introuvable"}`);
        await o.attendre(800);
        const jourActive2 = await page.evaluate(() => {
          const boites = [...document.querySelectorAll(".k2")];
          const derniere = boites[boites.length - 1];
          const b = derniere && derniere.querySelector(".k2-days .daychip");
          if (!b) return false; b.click(); return true;
        });
        o.ok(jourActive2, `un jour est activable sur le 2e Kasten${jourActive2 ? "" : " — ABSENT"}`);
        await o.attendre(1000);
        bi2Cree = nomEcrit2 && jourActive2;
        if (bi2Cree) bilan.sol_seme.push(`Kasten Wochenplan « ${BAUSTELLE_2} » (1 jour actif, destination du deplacement)`);
      }
    }
    o.mesure("s56_sol_kasten2_cree", { bi2Cree });

    // ============================================================
    // (1) Ouvre le Baustellen-Postfach DEPUIS le Kasten (icone 🗂,
    //     k2-mini, meme geste que Rolf Zeidler) et depose une vraie photo.
    // ============================================================
    let photosAvant = 0, photosApres1 = 0, photosApres2 = 0;
    if (biCree) {
      const postfachOuvert = await page.evaluate((nom) => {
        const cartes = [...document.querySelectorAll(".k2")];
        const carte = cartes.find((c) => (c.innerText || "").includes(nom)) || cartes[cartes.length - 1];
        if (!carte) return false;
        const b = [...carte.querySelectorAll("button.k2-mini")].find((x) => /Baustellen-Postfach/i.test(x.getAttribute("title") || ""));
        if (!b) return false; b.click(); return true;
      }, BAUSTELLE);
      o.ok(postfachOuvert, `icone « 🗂 Baustellen-Postfach » du Kasten cliquable${postfachOuvert ? "" : " — ABSENTE"}`);
      await o.attendre(1500);

      const modalPresent = await page.evaluate(() => !!document.querySelector(".modal-bg, [class*=postfach], .k2-detail"));
      o.mesure("s56_postfach_modal_present", modalPresent);

      photosAvant = await page.evaluate(() => document.querySelectorAll("img, [class*=thumb]").length);

      // Upload reel n°1 — input[type=file][accept="image/*"] (le SEUL des
      // trois input file du Postfach a n'accepter QUE des images : LN et
      // Tankbeleg acceptent aussi le PDF).
      const inputFoto = await page.$('input[type=file][accept="image/*"]');
      o.ok(!!inputFoto, `champ de depot de photo (input[type=file][accept="image/*"]) present${inputFoto ? "" : " — ABSENT"}`);
      if (inputFoto) {
        await inputFoto.uploadFile(FOTO_PATH);
        await o.attendre(2000);
        bilan.sol_seme.push(`1 photo (${BAUSTELLE}, depot n°1)`);
      }
      const corpsApres1 = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      photosApres1 = await page.evaluate(() => document.querySelectorAll("img[src^='blob:'], [class*=thumb] img, [class*=Thumb] img").length);
      o.mesure("s56_photos_apres_depot1", { photosApres1, extrait: corpsApres1.slice(0, 400) });

      // Bord ① — un second depot INDEPENDANT du MEME fichier (pas un rejeu
      // reseau de la MEME requete : deux clics, deux gestes). Le code
      // (dateien/repository.js, fotoHinzufuegen) dedoublonne par `fileId`,
      // et `fileId` est tire par la COMPOSANTE a CHAQUE appel de `addFoto`
      // — deux depots independants du meme binaire ont donc deux `fileId`
      // distincts et ne se dedoublonnent PAS ici : c'est le rejeu d'une
      // MEME requete deja emise (F5 en plein POST) qui se dedoublonne,
      // pas deux clics separes sur le meme fichier — nuance mesuree,
      // jamais fabriquee.
      const inputFoto2 = await page.$('input[type=file][accept="image/*"]');
      if (inputFoto2) {
        await inputFoto2.uploadFile(FOTO_PATH);
        await o.attendre(2000);
        bilan.sol_seme.push(`1 photo (${BAUSTELLE}, depot n°2 — meme fichier, geste independant)`);
      }
      photosApres2 = await page.evaluate(() => document.querySelectorAll("img[src^='blob:'], [class*=thumb] img, [class*=Thumb] img").length);
      const corpsApres2 = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      o.mesure("s56_photos_apres_depot2_meme_fichier", { photosApres2, extrait: corpsApres2.slice(0, 500) });
      o.mesure("s56_dedoublonnage_deux_gestes_independants", {
        note: "deux gestes de depot independants du meme binaire (pas un rejeu de la MEME requete HTTP) — la table d'impact S56 decrit un F5 EN PLEIN UPLOAD (meme requete rejouee), non reproductible par deux clics UI distincts",
        photosAvant, photosApres1, photosApres2,
      });

      // Bord ② — REPARE : le bouton « ↪ verschieben » existe desormais
      // (data-testid foto-verschieben-<id>). Compteur AVANT (chip FOTOS,
      // Sec ic="📷" t="FOTOS" chip=kFotos.length) sur le Kasten BAHNHOF.
      const compteBahnhofAvant = await page.evaluate(() => {
        const el = [...document.querySelectorAll(".pf-fotos")][0];
        return el ? el.children.length : null;
      });
      o.mesure("s56_compte_fotos_bahnhof_avant_deplacement", compteBahnhofAvant);

      const boutonDeplacer = await page.evaluate(() => !!document.querySelector('[data-testid^="foto-verschieben-"]'));
      o.mesure("s56_bouton_deplacer_present", boutonDeplacer);
      o.ok(boutonDeplacer, `bouton « ↪ verschieben » present sur une vignette (REPARE — la table d'impact S56 l'exige)${boutonDeplacer ? "" : " — TOUJOURS ABSENT"}`);

      let deplacementConfirme = false, compteBahnhofApres = null, compteBrueckeApres = null;
      if (boutonDeplacer) {
        const idPhoto = await page.evaluate(() => {
          const b = document.querySelector('[data-testid^="foto-verschieben-"]');
          return b ? b.getAttribute("data-testid").replace("foto-verschieben-", "") : null;
        });
        const clicVerschieben = await page.evaluate((id) => {
          const b = document.querySelector(`[data-testid="foto-verschieben-${id}"]`);
          if (!b) return false; b.click(); return true;
        }, idPhoto);
        o.ok(clicVerschieben, `clic sur « ↪ verschieben » (photo ${idPhoto})${clicVerschieben ? "" : " — ECHEC"}`);
        await o.attendre(700);
        // La cible par defaut est umzugZiele[0] — verifie qu'elle nomme bien
        // BAUSTELLE_2 (seule autre Baustelle active du plan a ce stade).
        const cibleTexte = await page.evaluate((id) => {
          const sel = document.querySelector(`[data-testid="foto-ziel-${id}"]`);
          return sel ? (sel.options[sel.selectedIndex] && sel.options[sel.selectedIndex].textContent) : null;
        }, idPhoto);
        o.mesure("s56_cible_deplacement_par_defaut", cibleTexte);
        const okDeplacer = await page.evaluate((id) => {
          const b = document.querySelector(`[data-testid="foto-umzug-ok-${id}"]`);
          if (!b || b.disabled) return false; b.click(); return true;
        }, idPhoto);
        o.ok(okDeplacer, `bouton « Verschieben » (confirmation) cliquable${okDeplacer ? "" : " — ABSENT/disabled"}`);
        if (okDeplacer) {
          // La question `frage()` exige un Grund (Pflicht) — meme geste que
          // la boite LÖSCHEN plus bas, sans le mot a taper.
          const rep = await boiteFrageRemplir(page, o, { motif: "S56 confirmation deplacement (voie3)" });
          o.mesure("s56_deplacement_boite_confirmee", rep);
          deplacementConfirme = !!(rep && rep.ok);
        }
        await o.attendre(1500);
        compteBahnhofApres = await page.evaluate(() => {
          const el = [...document.querySelectorAll(".pf-fotos")][0];
          return el ? el.children.length : null;
        });
        o.mesure("s56_compte_fotos_bahnhof_apres_deplacement", compteBahnhofApres);
        o.ok(deplacementConfirme ? (compteBahnhofApres === compteBahnhofAvant - 1) : true,
          `compteur BAHNHOF passe de ${compteBahnhofAvant} a ${compteBahnhofApres} (attendu -1)`
          + (deplacementConfirme && compteBahnhofApres !== compteBahnhofAvant - 1 ? " — ECART" : ""));
      }

      // Bord ③ — suppression NOMME le fichier (jamais un UUID).
      const suppressionNommee = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /🗑|löschen|entfernen/i.test(x.innerText || "") && x.closest("[class*=foto], [class*=thumb]"));
        return b ? true : null;
      });
      o.mesure("s56_bouton_suppression_photo_trouve", suppressionNommee);

      // Ferme le Postfach.
      await page.keyboard.press("Escape").catch(() => {});
      await o.attendre(600);
      const fermer = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen|Schließen|×/.test(x.innerText || ""));
        if (b) { b.click(); return true; } return false;
      });
      o.mesure("s56_postfach_ferme", fermer);

      // Ouvre le Postfach de BRUECKE (destination) : le compteur doit
      // porter +1 (la piece deplacee, jamais reuploadee) et la provenance
      // (« ↪ verschoben · <qui> ») doit se lire sur la vignette d'arrivee.
      if (bi2Cree && deplacementConfirme) {
        await o.attendre(800);
        const postfachOuvert2 = await page.evaluate((nom) => {
          const cartes = [...document.querySelectorAll(".k2")];
          const carte = cartes.find((c) => (c.innerText || "").includes(nom));
          if (!carte) return false;
          const b = [...carte.querySelectorAll("button.k2-mini")].find((x) => /Baustellen-Postfach/i.test(x.getAttribute("title") || ""));
          if (!b) return false; b.click(); return true;
        }, BAUSTELLE_2);
        o.ok(postfachOuvert2, `icone « 🗂 Baustellen-Postfach » du Kasten BRUECKE cliquable${postfachOuvert2 ? "" : " — ABSENTE"}`);
        await o.attendre(1500);
        compteBrueckeApres = await page.evaluate(() => {
          const el = [...document.querySelectorAll(".pf-fotos")][0];
          return el ? el.children.length : null;
        });
        const provenanceLisible = await page.evaluate(() => !!document.querySelector("[data-umzug]"));
        o.mesure("s56_compte_fotos_bruecke_apres_deplacement", { compteBrueckeApres, provenanceLisible });
        o.ok(compteBrueckeApres === 1, `compteur BRUECKE = 1 apres reception de la piece deplacee (lu : ${compteBrueckeApres})`);
        o.ok(provenanceLisible, `la provenance (« ↪ verschoben ») est lisible sur la vignette d'arrivee${provenanceLisible ? "" : " — ABSENTE"}`);
        await page.keyboard.press("Escape").catch(() => {});
        await o.attendre(500);
      }
    }

    // ============================================================
    // (2) Ecrans du tableau d'impact — LN, Kraftstoff, Fuhrpark,
    //     Statistik, Verlauf — avec une VRAIE Baustelle desormais semee.
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s56", "LN-Management");
    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `ecran « PLANUNG > Leistungsnachweise » atteint sous ${rL.role}${navLn.ok ? "" : ` — ${navLn.grund}`}`);
    if (navLn.ok) { await o.attendre(1200); const c = await corpsTexte(page); o.mesure("s56_ln_corps", { contientBaustelle: c.includes(BAUSTELLE), extrait: c.slice(0, 300) }); }

    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s56", "Kraftstoff");
    const navFuel = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.ok(navFuel.ok, `ecran « PLANUNG > Kraftstoff » atteint sous ${rK.role}${navFuel.ok ? "" : ` — ${navFuel.grund}`}`);

    await profilWechseln(page, o, "Administrator");
    const rF = await roleOuAdmin(page, o, "s56", "Fuhrpark");
    const navFz = await naviZu(page, o, "FUHRPARK", "Fahrzeugpostfach");
    o.ok(navFz.ok, `ecran « FUHRPARK > Fahrzeugpostfach » atteint sous ${rF.role}${navFz.ok ? "" : ` — ${navFz.grund}`}`);
    if (navFz.ok) { await o.attendre(1200); const c = await corpsTexte(page); o.mesure("s56_fzpostfach_contient_baustelle", c.includes(BAUSTELLE)); }

    await profilWechseln(page, o, "Administrator");
    const rS = await roleOuAdmin(page, o, "s56", "Statistiker");
    const navStat = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
    o.ok(navStat.ok, `ecran « STATISTIK > Kosten-Zuordnung » atteint sous ${rS.role}${navStat.ok ? "" : ` — ${navStat.grund}`}`);
    if (navStat.ok) { await o.attendre(1200); const c = await corpsTexte(page); o.mesure("s56_statzuord_contient_baustelle", c.includes(BAUSTELLE)); }

    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1800);
      const c = await corpsTexte(page);
      const ligneFoto = /foto_hinzugefuegt|foto hinzugefügt/i.test(c) && c.includes(BAUSTELLE.slice(0, 12));
      o.mesure("s56_verlauf", { ligneFoto, contientBaustelle: c.includes(BAUSTELLE) });
    }

    // ============================================================
    // (3) NETTOYAGE — supprime le Kasten (cascade : emporte les fichiers,
    //     cf. baustellenLoeschplan / delB, App.jsx).
    // ============================================================
    if (biCree) {
      const rEl2 = await profilWechseln(page, o, "Einsatzleitung");
      if (rEl2.ok) {
        await naviZu(page, o, "PLANUNG", "Wochenplan");
        await o.attendre(1500);
        const ouvreEtSupprime = await page.evaluate((nom) => {
          const cartes = [...document.querySelectorAll(".k2")];
          const carte = cartes.find((c) => (c.innerText || "").includes(nom));
          if (!carte) return false;
          const b = [...carte.querySelectorAll("button.k2-mini.danger")][0];
          if (!b) return false; b.click(); return true;
        }, BAUSTELLE);
        o.mesure("s56_nettoyage_bouton_supprimer_trouve", ouvreEtSupprime);
        if (ouvreEtSupprime) {
          const suppr = await boiteFrageRemplir(page, o, { mot: "LÖSCHEN", motif: "nettoyage S56" });
          o.mesure("s56_nettoyage_resultat", suppr);
          if (suppr.ok) bilan.sol_rendu.push(`Kasten « ${BAUSTELLE} » supprime (cascade : Dateien, Zuordnungen, Material/QR, LN)`);
        }
      }
    }
    if (bi2Cree) {
      const rEl3 = await profilWechseln(page, o, "Einsatzleitung");
      if (rEl3.ok) {
        await naviZu(page, o, "PLANUNG", "Wochenplan");
        await o.attendre(1500);
        const ouvreEtSupprime2 = await page.evaluate((nom) => {
          const cartes = [...document.querySelectorAll(".k2")];
          const carte = cartes.find((c) => (c.innerText || "").includes(nom));
          if (!carte) return false;
          const b = [...carte.querySelectorAll("button.k2-mini.danger")][0];
          if (!b) return false; b.click(); return true;
        }, BAUSTELLE_2);
        o.mesure("s56_nettoyage_bouton_supprimer_bruecke_trouve", ouvreEtSupprime2);
        if (ouvreEtSupprime2) {
          const suppr2 = await boiteFrageRemplir(page, o, { mot: "LÖSCHEN", motif: "nettoyage S56 (Kasten destination)" });
          o.mesure("s56_nettoyage_resultat_bruecke", suppr2);
          if (suppr2.ok) bilan.sol_rendu.push(`Kasten « ${BAUSTELLE_2} » supprime (cascade)`);
        }
      }
    }

    o.mesure("s56_bilan", bilan);
  },
};
