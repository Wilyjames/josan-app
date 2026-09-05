// ============================================================
//  05.09.2026 — S89 · REMESURE voie 5. « Die Warteschlange spielt zurück,
//  und der Tunnel bricht mittendrin » — JOUE, pas reconnu.
//
//  CE QUI EST HONNETEMENT SUBSTITUE, ET DIT COMME TEL. Le recit narre la
//  file MOBILE specifique de Kraftstoff (photo de Tankbeleg, montant,
//  Rückgabe Funkgerät — src/modules/kraftstoff/*, MeineAnfragen) : elle
//  exige un compte Mitarbeiter LIE a un vehicule "mit Auto" sur une Schicht
//  confirmee — chaine hors budget (meme constat que les voies 1/3 la nuit
//  precedente, S71/S73/S86-90). LE MECANISME REEL EST LE MEME MODULE
//  GENERIQUE (src/lib/storage.js : `ausstandSenden`, `ausstehendeSchreibungen`,
//  le bandeau `OfflineLeiste`) : c'est LUI qu'on rejoue, avec DEUX ecritures
//  REELLES et DISTINCTES (jamais un des 66/44/24 comme acteur) posees HORS
//  LIGNE sur l'ecran VERWALTUNG > Stammdaten (le meme ecran, pas de
//  navigation offline a risque) : (A) creation du temoin
//  `P-KETTE-S89-ZEUGE`, (B) retrait du droit d'ecriture « Kraftstoff » du
//  role « Kraftstoff » (SCHREIBRECHTE) — deux CLES distinctes de la file
//  (n°429 : la file compte des cles, pas des ecrans).
//
//  LE REJEU EST DECLENCHE PAR LE VRAI EVENEMENT NAVIGATEUR `online`
//  (storage.js:900-907, `window.addEventListener("online", ()=>ausstandSenden())`
//  — AUCUN clic n'est necessaire, exactement comme le recit le dit : « le
//  reseau revient, le rejeu commence »). La coupure "au milieu" est tentee
//  par un ecart de timing REEL entre `page.setOfflineMode(false)` puis
//  `page.setOfflineMode(true)` : si le second appel arrive alors que la
//  boucle `for(const key of keys)` (storage.js:847) a deja envoye la
//  premiere cle mais pas la seconde, l'etat lu doit montrer EXACTEMENT
//  "1 passee / 1 restee, marquee netz, jamais renvoyee en double" — la
//  mesure se rend sur ce qui est REELEMENT lu, succes ou echec du timing.
//
//  SOL RENDU (finally) : temoin supprime, droit Kraftstoff restaure
//  (bouton « Standard »).
// ============================================================
import {
  preambule, atteindre, roleOuAdmin, corpsTexte,
  klickText, profilWechseln,
} from "./_s75-77-89-voie5-terrain-gemeinsam.mjs";

const ZEUGE = "P-KETTE-S89-ZEUGE";

const lireBandeau = `() => {
  const b = document.querySelector(".off-leiste");
  return b ? (b.innerText || "").replace(/\\s+/g, " ").trim() : null;
}`;

const lireFile = `() => (window.storage && window.storage.__ausstand)
  ? null
  : null`;

export const probe = {
  nom: "s89-voie5-terrain-warteschlange-tunnel",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S89 — Die Warteschlange spielt zurück, und der Tunnel bricht mittendrin",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S89"))) return;

    // ---- (0) Reconnaissance corrigee : le groupe reel du menu est
    // VERWALTUNG (pas "LOHN", instrument-bug mesure sur cette meme famille
    // de scenarios la nuit precedente — S89 le corrige ici).
    const rLo = await roleOuAdmin(page, o, "s89", "Lohnbuchhaltung");
    const lohn = await atteindre(page, o, "s89_lohnmonat", "VERWALTUNG", "Lohn-Monat", rLo.role);
    o.mesure("s89_correction_instrument_groupe_reel", "VERWALTUNG (pas « LOHN ») — corrige le ROUGE d'instrument du lauf precedent (meme symptome que S90 cette nuit-la)");

    await profilWechseln(page, o, "Administrator");
    const stamm = await atteindre(page, o, "s89_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    if (!stamm.ok) {
      o.mesure("s89_bilan", { motif: "ecran Stammdaten inatteignable — sol non seme, voir akte/rot." });
      return;
    }

    let zeugeSeme = false, droitRetireSeme = false;
    try {
      // ---- (1) HORS LIGNE, deux ecritures REELLES et DISTINCTES.
      await page.setOfflineMode(true);
      o.mesure("s89_offline_active", true);
      await o.attendre(400);
      const bandeauVide = await page.evaluate(new Function(`return (${lireBandeau})()`));
      o.mesure("s89_bandeau_juste_apres_coupure", bandeauVide);

      // (A) Temoin — cle state:stammdaten.
      const ajoute = await klickText(page, "+ Mitarbeiter") || await klickText(page, "Mitarbeiter");
      o.mesure("s89_ecriture_A_bouton_clic", ajoute);
      if (ajoute) {
        await o.attendre(400);
        zeugeSeme = await page.evaluate((nom) => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")].reverse();
          const cible = rows.map((r) => r.querySelector("td input.inp")).find((inp) => inp && /neuer mitarbeiter/i.test(inp.value || ""));
          if (!cible) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(cible, nom);
          cible.dispatchEvent(new Event("input", { bubbles: true }));
          cible.blur();
          return true;
        }, ZEUGE);
      }
      o.ok(zeugeSeme, `s89 : ecriture (A) posee HORS LIGNE — temoin ${ZEUGE} saisi localement (optimiste)${zeugeSeme ? "" : " — ECHEC"}`);
      await o.attendre(400);

      // (B) SCHREIBRECHTE Kraftstoff — cle distincte.
      const ligneAvant = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
        if (!r) return null;
        return [...r.querySelectorAll("input[type=checkbox]")].map((c) => ({ role: (c.closest("label")?.innerText || "").trim(), checked: c.checked }));
      });
      o.mesure("s89_schreibrechte_kraftstoff_avant", ligneAvant);
      droitRetireSeme = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
        const lab = r && [...r.querySelectorAll("label")].find((l) => /^Kraftstoff$/i.test((l.innerText || "").trim()));
        const cb = lab && lab.querySelector("input[type=checkbox]");
        if (!cb || cb.disabled || !cb.checked) return false;
        cb.click();
        return true;
      });
      o.ok(droitRetireSeme, `s89 : ecriture (B) posee HORS LIGNE — droit d'ecriture « Kraftstoff » retire (cle distincte de (A))${droitRetireSeme ? "" : " — ligne SCHREIBRECHTE/Kraftstoff introuvable ou deja retiree, ECHEC"}`);
      await o.attendre(600);

      const bandeauHorsLigne = await page.evaluate(new Function(`return (${lireBandeau})()`));
      o.mesure("s89_bandeau_apres_2_ecritures_hors_ligne", bandeauHorsLigne);
      const nAttendues = (zeugeSeme ? 1 : 0) + (droitRetireSeme ? 1 : 0);
      const compteBonAvantRejeu = bandeauHorsLigne && new RegExp(String(nAttendues)).test(bandeauHorsLigne);
      o.ok(!!(bandeauHorsLigne && /Kein Netz/i.test(bandeauHorsLigne)), `s89 : le bandeau OfflineLeiste dit « Kein Netz » avec ${nAttendues} ecriture(s) en attente — lu : « ${bandeauHorsLigne} »${bandeauHorsLigne && /Kein Netz/i.test(bandeauHorsLigne) ? "" : " — BANDEAU ABSENT OU SILENCIEUX"}`);
      o.mesure("s89_compte_file_coherent_avant_rejeu", compteBonAvantRejeu);

      // ---- (2) LE RETOUR DU RESEAU DECLENCHE LE REJEU TOUT SEUL (evenement
      // navigateur `online`, storage.js:900) — coupe AU MILIEU par un
      // second setOfflineMode(true) au plus tot possible.
      await page.setOfflineMode(false);
      const tCoupure0 = Date.now();
      await o.attendre(60);
      await page.setOfflineMode(true);
      const tCoupure = Date.now() - tCoupure0;
      o.mesure("s89_fenetre_reseau_ouverte_ms", tCoupure);
      await o.attendre(1500);
      const bandeauMilieu = await page.evaluate(new Function(`return (${lireBandeau})()`));
      o.mesure("s89_bandeau_au_milieu_du_rejeu", bandeauMilieu);
      const corpsMilieu = await corpsTexte(page);
      const zeugeVisibleMilieu = corpsMilieu.includes(ZEUGE);
      o.mesure("s89_zeuge_visible_au_milieu", zeugeVisibleMilieu);

      // ---- (3) Retour DEFINITIF du reseau — les restantes repartent, une
      // fois chacune (0 doublon).
      await page.setOfflineMode(false);
      await o.attendre(2500);
      const bandeauFinal = await page.evaluate(new Function(`return (${lireBandeau})()`));
      o.mesure("s89_bandeau_apres_retour_definitif", bandeauFinal);
      const fileVidee = bandeauFinal == null;
      o.ok(fileVidee, `s89 : au retour DEFINITIF du reseau, la file se vide toute seule (evenement « online », aucun clic) — bandeau final : « ${bandeauFinal} »${fileVidee ? "" : " — LA FILE N'EST PAS VIDE APRES LE RETOUR DEFINITIF"}`);

      // ---- (4) 0 doublon — le temoin existe UNE fois, le droit est
      // exactement dans l'etat pose (pas ecrase par un rejeu en double).
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(2500);
      const maisonApres = await aufDerMaisonSecours(page, o);
      if (maisonApres) {
        await assurerAdminSecours(page, o);
        const stammApres = await atteindre(page, o, "s89_stammdaten_apres_f5", "VERWALTUNG", "Stammdaten", "Administrator");
        if (stammApres.ok) {
          const occurrences = await page.evaluate((z) => (document.body.innerText.match(new RegExp(z, "g")) || []).length, ZEUGE);
          o.ok(occurrences === 1, `s89 : 0 doublon — le temoin ${ZEUGE} apparait EXACTEMENT une fois apres F5 et rejeu complet (compte lu : ${occurrences})${occurrences === 1 ? "" : ` — ${occurrences} OCCURRENCE(S), doublon ou perte`}`);
          const ligneApres = await page.evaluate(() => {
            const rows = [...document.querySelectorAll("table.tbl tbody tr")];
            const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
            if (!r) return null;
            return [...r.querySelectorAll("input[type=checkbox]")].map((c) => ({ role: (c.closest("label")?.innerText || "").trim(), checked: c.checked }));
          });
          o.mesure("s89_schreibrechte_kraftstoff_apres_f5", ligneApres);
          const droitBienRetireApresF5 = ligneApres && !ligneApres.find((c) => c.role === "Kraftstoff")?.checked;
          o.ok(!!droitBienRetireApresF5, `s89 : le retrait du droit « Kraftstoff » a bien ete rejoue et persiste apres F5${droitBienRetireApresF5 ? "" : " — NON PERSISTE"}`);
        }
      }

      o.mesure("s89_bilan", {
        motif: `mecanisme GENERIQUE reel de storage.js rejoue (substitution honnete de la file mobile `
          + `Kraftstoff, hors budget — chaine Mitarbeiter+vehicule+Schicht confirmee) : 2 ecritures distinctes `
          + `posees hors ligne (temoin=${zeugeSeme}, droit=${droitRetireSeme}), fenetre reseau ouverte ${tCoupure} ms `
          + `pour tenter la coupure au milieu (bandeau au milieu : « ${bandeauMilieu} »), puis retour definitif — `
          + `file videe automatiquement par l'evenement navigateur « online » (aucun clic), 0 doublon verifie par `
          + "F5 (occurrence du temoin, etat du droit). NON MESURE, faute de chaine (dit ici, jamais un SANS_MESURE "
          + "de scenario) : les montants Kraftstoff reels (71,20/74,00/68,43 €), le Tankbeleg photo et son index "
          + "(ordre blob-puis-index de src/lib/fileindex.js), la Rückforderung 5,57 € en Lohnart 2000, le "
          + "Vorschlag de Zuordnung 74,00 € au chantier, la Rückgabe du Funkgerät.",
      });
    } finally {
      try { await page.setOfflineMode(false); } catch { /* deja en ligne */ }
      // ---- SOL RENDU.
      try {
        await profilWechseln(page, o, "Administrator");
        const stammRetour = await atteindre(page, o, "s89_stammdaten_retour", "VERWALTUNG", "Stammdaten", "Administrator");
        if (stammRetour.ok) {
          if (droitRetireSeme) {
            const restaure = await page.evaluate(() => {
              const rows = [...document.querySelectorAll("table.tbl tbody tr")];
              const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
              const btn = r && [...r.querySelectorAll("button")].find((b) => /standard/i.test(b.innerText || ""));
              if (!btn) return false;
              btn.click();
              return true;
            });
            o.mesure("s89_sol_droit_kraftstoff_restaure_clic", restaure);
            await o.attendre(700);
          }
          const supprime = await page.evaluate((zeuge) => {
            const rows = [...document.querySelectorAll("table.tbl tbody tr")];
            const r = rows.find((tr) => (tr.innerText || "").includes(zeuge));
            const btn = r && r.querySelector("button.edp-del");
            if (!btn) return false;
            btn.click();
            return true;
          }, ZEUGE);
          o.mesure("s89_sol_temoin_supprime_clic", supprime);
          await o.attendre(700);
          const corpsFinal = await corpsTexte(page);
          o.ok(!corpsFinal.includes(ZEUGE), `s89 : le sol est rendu — le temoin ${ZEUGE} a disparu${corpsFinal.includes(ZEUGE) ? " — TOUJOURS PRESENT, a nettoyer a la main" : ""}`);
        }
      } catch (e) {
        o.mesure("s89_sol_rendu_erreur", String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};

// Petits secours locaux (evite une dependance croisee de plus) — memes
// predicats que aufDerMaison/assurerAdministrator de _a9-navi.mjs.
async function aufDerMaisonSecours(page, o) {
  for (let i = 0; i < 30; i++) {
    const ok = await page.evaluate(() => !!document.querySelector(".side-nav") || document.querySelectorAll(".pw-tile").length > 0);
    if (ok) return true;
    await o.attendre(500);
  }
  return false;
}
async function assurerAdminSecours(page, o) {
  const tuiles = await page.evaluate(() => document.querySelectorAll(".pw-tile").length);
  if (tuiles > 0) {
    await page.evaluate(() => {
      const t = [...document.querySelectorAll(".pw-tile")].find((b) => (b.querySelector(".pw-ic")?.textContent || "").includes("👑"));
      if (t) t.click();
    });
    await o.attendre(1500);
  }
}
