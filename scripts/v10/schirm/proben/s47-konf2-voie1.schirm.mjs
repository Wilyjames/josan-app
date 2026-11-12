// ============================================================
//  05.09.2026 (KONF2, voie1) — CONFIRMATION A L'ECRAN de S47.fix.json
//  repariert[0..2] (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/47.fix.json).
//  Ordre de le propriétaire (19h30/19h50) : on NE rejoue PAS le scenario, on
//  confirme UNIQUEMENT les lignes repariert[].
//
//  Deux instruments DEJA AU DEPOT sont rejoues tels quels (aucune ligne
//  modifiee) :
//   (1) s47-voie4-confirm.schirm.mjs — seme (si manquant, geste idempotent)
//       la troupe partagee P-S41-BAHNHOF-NORD/P-UK-HAUS-LINDEN/
//       P-FZ-HAN-JS-412 et rejoue le geste central (Analyse aktualisieren) :
//       c'est la SEULE facon de lire un vrai chiffre de km sur l'ecran
//       Vorschlaege, donc de confirmer repariert[0] (le detour ne se paie
//       plus qu'une fois par PORTE, decision de le propriétaire #12 : 95,6 km
//       depuis le depart reel du conducteur, PAS 83,6).
//   (2) s47-vorschlag-plan-voie3.schirm.mjs — l'instrument CORRIGE lui-meme
//       (repariert[1] : le chantier du scenario est CHOISI dans le select
//       avant l'analyse, jamais subi ; repariert[2] : le panneau
//       « Nicht vorgeschlagen — und warum » est lu). Rejoue APRES (1) pour
//       confirmer que l'instrument continue de choisir la bonne cible et
//       de lire le bon panneau, quel que soit l'etat (0 ou 1 Vorschlag).
//
//  Rien n'est detruit ici : la troupe partagee reste au sol pour S48-S60
//  (doctrine deja posee par voie3/voie4/voie5, jamais rendue par un
//  passage de confirmation).
// ============================================================
import { probe as s47Seed } from "./s47-voie4-confirm.schirm.mjs";
import { probe as s47Instrument } from "./s47-vorschlag-plan-voie3.schirm.mjs";

export const probe = {
  nom: "s47-konf2-voie1",
  braucht: "sitzung",
  origine: "KONF2 voie1 — SZENARIEN-100-LAUF/2026-09-05/47.fix.json repariert[0..2] (ordre de le propriétaire, 05.09 19h30/19h50)",
  joue: async (page, o) => {
    // ------------------------------------------------------------
    //  05.09.2026 (KONF2, voie1, complement d'instrument) — LANGUE BLOQUEE
    //  SUR CE PROFIL. Un passage anterieur (dans CE MEME profil Chrome
    //  dedie, persiste sur disque) a laisse l'app en polonais : la porte
    //  de choix de profil s'affiche alors « Wybierz profil », que
    //  `aufDerMaison` (_a9-navi.mjs, regex `/Profil w[äa]hlen/i`, allemand
    //  seul) ne reconnait pas — chaque sonde qui en depend boucle 25s puis
    //  rend « session non connectee », a tort : la session EST vivante, ce
    //  n'est qu'un ecran dans une AUTRE langue. Les noms de role (« 👑
    //  Administrator ») ne sont PAS traduits : on peut donc l'atteindre
    //  quelle que soit la langue, PUIS reposer « Deutsch » (persiste),
    //  AVANT tout appel a `aufDerMaison`. Correction d'instrument, aucune
    //  ligne d'application touchee.
    // ------------------------------------------------------------
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 1500));
    const clicAdminBrut = await page.evaluate(() => {
      const el = [...document.querySelectorAll("button, a, [role=button], div")]
        .find((e) => /Administrator/.test((e.innerText || e.textContent || "").trim()) && (e.innerText || e.textContent || "").trim().length < 40 && (e.offsetParent !== null));
      if (!el) return false;
      el.scrollIntoView({ block: "center" }); el.click(); return true;
    });
    o.mesure("s47k_recuperation_langue_clic_administrator", clicAdminBrut);
    if (clicAdminBrut) {
      await new Promise((r) => setTimeout(r, 1500));
      const clicDeutsch = await page.evaluate(() => {
        const el = [...document.querySelectorAll("button, a, [role=button]")]
          .find((e) => (e.innerText || "").trim() === "Deutsch");
        if (!el) return false;
        el.click(); return true;
      });
      o.mesure("s47k_recuperation_langue_clic_deutsch", clicDeutsch);
      await new Promise((r) => setTimeout(r, 1200));
    }

    o.mesure("s47k_acte_1", "seed (idempotent) + geste central : s47-voie4-confirm.schirm.mjs — repariert[0], decision #12 (95,6 km)");
    try {
      await s47Seed.joue(page, o);
    } catch (e) {
      o.ok(false, `s47k : s47-voie4-confirm a jete en cours de route — ${String(e).slice(0, 300)}`);
    }

    o.mesure("s47k_acte_2", "Sonde korrigiert — wieder gespielt : s47-vorschlag-plan-voie3.schirm.mjs — repariert[1] (chantier choisi) + repariert[2] (panneau « und warum »)");
    try {
      await s47Instrument.joue(page, o);
    } catch (e) {
      o.ok(false, `s47k : s47-vorschlag-plan-voie3 (sonde corrigee) a jete — ${String(e).slice(0, 300)}`);
    }

    // ------------------------------------------------------------
    //  05.09.2026 (KONF2, voie1) — DUE DILIGENCE : les essais successifs de
    //  reouverture de carte (s47-voie4-confirm.schirm.mjs, avant sa mise en
    //  garde #k2-detail) ont pu cliquer une carte AUTRE que BAHNHOF-NORD.
    //  Avant de rendre le sol, on VERIFIE en lecture seule qu'aucun des
    //  quatre noms de troupe n'est apparu sur un Kasten qui n'est pas le
    //  sien — jamais un mesureur ne laisse une trace sur le bien d'une
    //  autre voie sans le dire.
    // ------------------------------------------------------------
    try {
      const { assurerAdministrator, naviZu, aufDerMaison } = await import("./_a9-navi.mjs");
      const { profilWechseln } = await import("./_s41-42-voie3-gemeinsam.mjs");
      await page.goto(o.base, { waitUntil: "networkidle2" });
      const maison = await aufDerMaison(page, o);
      if (maison.ok) {
        await assurerAdministrator(page, o);
        await profilWechseln(page, o, "Einsatzleitung");
        const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
        if (nav.ok) {
          await o.attendre(1500);
          let corpsComplet = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
          let essaiSem = 0;
          while (!/07\.09|13\.09/.test(corpsComplet) && essaiSem < 8) {
            await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "›"); if (b) b.click(); });
            await o.attendre(900);
            corpsComplet = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
            essaiSem++;
          }
          const contexteAutour = (nom) => {
            const zones = [];
            let idx = corpsComplet.indexOf(nom);
            while (idx >= 0 && zones.length < 5) {
              zones.push(corpsComplet.slice(Math.max(0, idx - 90), idx + 40));
              idx = corpsComplet.indexOf(nom, idx + nom.length);
            }
            return zones;
          };
          const pollutionKowalski = contexteAutour("Kowalski").filter((z) => !z.includes("BAHNHOF-NORD"));
          const pollutionYilmaz = [...contexteAutour("Yılmaz"), ...contexteAutour("Yilmaz")].filter((z) => !z.includes("BAHNHOF-NORD"));
          const pollutionDumitru = contexteAutour("Dumitru").filter((z) => !z.includes("BAHNHOF-NORD"));
          o.mesure("s47k_verif_pollution_autres_kasten", {
            kowalski_ailleurs: pollutionKowalski, yilmaz_ailleurs: pollutionYilmaz, dumitru_ailleurs: pollutionDumitru,
          });
          const propre = pollutionKowalski.length === 0 && pollutionYilmaz.length === 0 && pollutionDumitru.length === 0;
          o.ok(propre, `s47k : DUE DILIGENCE — aucun nom de la troupe S47 (Kowalski/Yılmaz/Dumitru) trouve sur un Kasten AUTRE que BAHNHOF-NORD (verification en lecture seule, essais de reouverture des passages precedents)${propre ? "" : " — VOIR s47k_verif_pollution_autres_kasten, a nettoyer"}`);
        }
      }
    } catch (e) {
      o.mesure("s47k_verif_pollution_exception", String(e).slice(0, 300));
    }
  },
};
