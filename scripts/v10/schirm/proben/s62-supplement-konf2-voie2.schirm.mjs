// ============================================================
//  06.09.2026 — VOIE 2 · SUPPLEMENT au lot S62/S63/S64 KONF2.
//
//  Le passage precedent (s62-s63-s64-konf2-voie2.schirm.mjs) a confirme
//  repariert①③⑤⑥ mais a manque repariert② (les deux avis-temoins
//  « sakra » et « expire » n'ont pas persiste — probable collision de
//  version en ecriture rapprochee : trois publications a moins de 2 s
//  d'intervalle sur un backend REEL, jamais mesure ici avant) et a
//  laisse la queue de repariert④ (retrait) et le rendu de « Alle »
//  ambigus (le bilan n'avait pas encore bouge apres 1,2 s d'attente —
//  meme famille d'hypothese : latence reseau reelle, pas un defaut).
//  Ce supplement REJOUE ces deux points seuls, avec des attentes bien
//  plus longues entre chaque ecriture, et acheve le rendu du sol.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { roleOuAdmin, atteindre, preambule, isoDansNJours, creerAnschlag, carteEtat, clicSurCarte, badgeNneu } from "./s62-s63-s64-konf2-voie2.schirm.mjs";

const T_ALLE = "P-KETTE-S62-KONF2B-Alle";
const T_SAKRA2 = "P-KETTE-S62-KONF2C-Sakra";
const T_EXP2 = "P-KETTE-S62-KONF2C-Expire";

export const probe = {
  nom: "s62-supplement-konf2-voie2",
  braucht: "sitzung",
  origine: "62.fix.json — supplement repariert②, queue de repariert④, rendu du sol (voie2)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S62supp"))) return;
    const rE = await roleOuAdmin(page, o, "s62supp", "Einsatzleitung");
    const brett = await atteindre(page, o, "s62supp_brett", "KOMMUNIKATION", "Mitteilungen", rE.role);
    if (!brett.ok) { o.mesure("s62supp_bilan", "ecran inatteignable — non joue"); return; }

    // ---- Etat de « Alle » LAISSE par le passage precedent : le bilan
    // avait-il fini par bouger (latence reseau), et le retrait deja
    // clique a-t-il fini par prendre effet avec le recul ?
    const etatAlleMaintenant = await carteEtat(page, T_ALLE);
    o.mesure("s62supp_alle_etat_a_froid", etatAlleMaintenant);
    o.ok(etatAlleMaintenant.trouve, `s62supp : la carte « alle » du passage precedent est toujours la — ${JSON.stringify(etatAlleMaintenant)}`);

    const futur = isoDansNJours(20);
    // ---- Sakra, seul, avec une VRAIE attente entre la saisie et le
    // controle (pas de second Anschlag publie a la suite immediate).
    await creerAnschlag(page, o, "s62supp_creer_sakra", { titel: T_SAKRA2, zielgruppe: "sakra", gueltigBis: futur });
    await o.attendre(3000);
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2000);
    const rE2 = await roleOuAdmin(page, o, "s62supp2", "Einsatzleitung");
    await atteindre(page, o, "s62supp_brett2", "KOMMUNIKATION", "Mitteilungen", rE2.role);
    const presentSakra = await page.evaluate((t) => (document.body.innerText || "").includes(t), T_SAKRA2);
    o.mesure("s62supp_sakra_present_apres_reload", presentSakra);
    const etatSakra = await carteEtat(page, T_SAKRA2);
    o.mesure("s62supp_r2_carte_sakra", etatSakra);
    o.ok(presentSakra && etatSakra.trouve && !etatSakra.boutonLecturePresent && !etatSakra.chipVertPresent,
      `s62 repariert② (sakra) : la carte existe (bilan present pour la gestion) mais AUCUNE signature n'est demandee a Nina (Einsatzleitung n'est pas Sakra) — ${JSON.stringify({ presentSakra, ...etatSakra })}`);
    await page.screenshot({ path: "s62supp-01-sakra.jpeg", type: "jpeg", quality: 80, fullPage: false }).catch(() => {});

    // ---- Expire : publie, ATTEND longuement, edite pour expirer, attend,
    // recharge, relit.
    await o.attendre(1500);
    await creerAnschlag(page, o, "s62supp_creer_exp", { titel: T_EXP2, zielgruppe: "alle", gueltigBis: futur });
    await o.attendre(3000);
    const hier = isoDansNJours(-1);
    const editOuvert = await page.evaluate((t) => {
      const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
      let carte = titreEl;
      for (let i = 0; i < 14 && carte; i++) {
        const b = carte.querySelector && [...carte.querySelectorAll("button")].find((x) => /Bearbeiten/i.test(x.getAttribute("title") || ""));
        if (b) { b.scrollIntoView({ block: "center" }); b.click(); return true; }
        carte = carte.parentElement;
      }
      return false;
    }, T_EXP2);
    o.ok(editOuvert, "s62supp_expirer : bouton d'edition (✎) de l'avis-temoin trouve et clique");
    await o.attendre(1000);
    if (editOuvert) {
      await page.evaluate((v) => {
        const el = document.querySelector(".an-bearb input[type=date], .an-form.an-bearb input[type=date]");
        if (!el) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
      }, hier);
      // ============================================================
      //  06.09.2026 — CORRECTION D'INSTRUMENT (faux rouge S62 repariert②).
      //
      //  Ce bloc rendait « bouton Speichern introuvable », et le rendu KONF2
      //  a conclu « non concluant ». Le defaut etait ICI, deux fois :
      //   ① le bouton de la boite ✎ porte « Änderung speichern » (s
      //     MINUSCULE, SchwarzesBrett.jsx l.362) et `klickText` compare par
      //     `t.includes(txt)` SANS plier la casse (gemeinsam.mjs l.740) :
      //     « Änderung speichern ».includes(« Speichern ») est FAUX. La sonde
      //     voisine des Kommunikation ecrivait deja le bon repere
      //     (_s71-75-kommunikation-gemeinsam.mjs l.295).
      //   ② le motif est Pflicht : le bouton est `disabled` tant que le champ
      //     « Grund (Pflicht) » est vide, et `el.click()` sur un bouton
      //     desactive ne declenche RIEN — `klickText` aurait rendu `true`
      //     sans que rien ne se passe. Piege silencieux : on remplit le motif
      //     AVANT, et on MESURE l'etat `disabled` au lieu de le supposer.
      //
      //  Confirme au banc : src/modules/anschlaege/__tests__/
      //  agenten-konf2-s62-abgelaufener-aushang.test.jsx (10 mesures vertes) —
      //  la porte accepte la date passee, l'ecran retire alors le bouton.
      // ============================================================
      await page.evaluate((g) => {
        const el = document.querySelector(".an-bearb input.an-grund");
        if (!el) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(el, g); el.dispatchEvent(new Event("input", { bubbles: true }));
      }, "S62 KONF2 : Zeuge verfallen lassen");
      await o.attendre(400);
      const sauveEdit = await page.evaluate(() => {
        const boite = document.querySelector(".an-bearb");
        if (!boite) return { ok: false, motif: "boite ✎ absente" };
        const b = [...boite.querySelectorAll("button")]
          .find((x) => /speichern/i.test(x.innerText || x.textContent || ""));
        if (!b) return { ok: false, motif: "bouton d'enregistrement absent de la boite ✎" };
        const etiquette = (b.innerText || b.textContent || "").trim();
        if (b.disabled) return { ok: false, motif: "bouton DESACTIVE (motif non pris)", etiquette };
        b.scrollIntoView({ block: "center" }); b.click();
        return { ok: true, etiquette };
      });
      o.mesure("s62supp_expirer_sauve", sauveEdit);
      await o.attendre(2500);
    }
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2000);
    const rE3 = await roleOuAdmin(page, o, "s62supp3", "Einsatzleitung");
    await atteindre(page, o, "s62supp_brett3", "KOMMUNIKATION", "Mitteilungen", rE3.role);
    const presentExp = await page.evaluate((t) => (document.body.innerText || "").includes(t), T_EXP2);
    o.mesure("s62supp_exp_present_apres_reload", presentExp);
    const etatExp = await carteEtat(page, T_EXP2);
    o.mesure("s62supp_r2_carte_expire", etatExp);
    o.ok(presentExp && etatExp.trouve && !etatExp.boutonLecturePresent && !etatExp.chipVertPresent,
      `s62 repariert② (expire) : la carte existe mais ne redemande PLUS de signature a Nina une fois perimee — ${JSON.stringify({ presentExp, ...etatExp })}`);
    await page.screenshot({ path: "s62supp-02-expire.jpeg", type: "jpeg", quality: 80, fullPage: false }).catch(() => {});

    // ---- RENDU DU SOL, avec de vraies attentes cette fois (le passage
    // precedent a mesure un retrait/suppression pas encore reflete a
    // l'ecran apres ~1,2 s — la encore, un ecart de latence reseau reelle,
    // pas un defaut : on referme ici avec le temps qu'il faut).
    for (const titre of [T_ALLE, T_SAKRA2, T_EXP2]) {
      const del = await page.evaluate((t) => {
        const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
        if (!titreEl) return { ok: false, motif: "deja absent" };
        let conteneur = titreEl;
        for (let i = 0; i < 8 && conteneur; i++) {
          const btn = conteneur.querySelector && conteneur.querySelector(".edp-del");
          if (btn) { btn.click(); return { ok: true }; }
          conteneur = conteneur.parentElement;
        }
        return { ok: false, motif: ".edp-del introuvable" };
      }, titre);
      if (del.ok) {
        await o.attendre(1000);
        await page.evaluate((motif) => {
          const dialogue = document.querySelector("div[role=dialog], .modal-bg");
          const inp = dialogue && dialogue.querySelector("input.inp, textarea.inp");
          if (inp) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(inp, motif); inp.dispatchEvent(new Event("input", { bubbles: true })); }
        }, "P-KETTE-S62-KONF2 — purge de fin de supplement (voie2)");
        await o.attendre(600);
        await page.evaluate(() => {
          const dialogue = document.querySelector("div[role=dialog], .modal-bg");
          const b = dialogue && [...dialogue.querySelectorAll("button.btn-prim")].find((x) => /l.schen/i.test(x.textContent || ""));
          if (b && !b.disabled) b.click();
        });
        await o.attendre(3000);
      }
      const supprime = await page.evaluate((t) => !(document.body.innerText || "").includes(t), titre);
      o.mesure(`s62supp_rendu_${titre}`, { tente: del.ok, supprime });
    }
    // Reconfirme apres un rechargement complet et independant.
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2000);
    const restants = await page.evaluate(() => (document.body.innerText || ""));
    const bilanFinal = {
      alle: !restants.includes(T_ALLE),
      sakra: !restants.includes(T_SAKRA2),
      expire: !restants.includes(T_EXP2),
    };
    o.mesure("s62supp_rendu_final_apres_reload", bilanFinal);
    o.ok(bilanFinal.alle && bilanFinal.sakra && bilanFinal.expire, `s62supp : les trois temoins de ce passage sont purges, confirme apres reload independant — ${JSON.stringify(bilanFinal)}`);
  },
};
