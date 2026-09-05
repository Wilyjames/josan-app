// ============================================================
//  05.09.2026 (soir) — S29(2) · FINIR LA CASCADE SUR LE TAUSCH DEJA DEPOSE.
//
//  Le lauf s29-kaskade-konf2-nachmessung (SCHIRM-KONF2-S29N.json) a
//  atteint 9/9 assertions et depose REELLEMENT un Tausch « beantragt »
//  avec une vraie schichtRef (« 31.08.26 · P-R01-A12-MITTERNACHT · 23:00 »,
//  temoin P-R01-VOLLZEIT — witness de mesure, jamais un des 66 reels,
//  reutilisable entre vagues), mais s'est arrete la : la reconnexion
//  Administrator apres l'Abmelden du temoin a echoue (aucune barre en
//  15 s), avant d'atteindre le storno de la Chefin et la lecture
//  entfallen/motif/badge/cloche. Cette sonde REPREND EXACTEMENT LA OU
//  L'AUTRE S'EST ARRETEE : elle ne redepose rien, elle finit la lecture
//  sur le MEME Tausch reel, deja en base.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const GRUND_CHEFIN = "Kundenabsage Fwd — Nachmessung S29 (fin de cascade, konf2 voie5)";
const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const klickModalOk = (page) => page.evaluate(() => {
  const acts = document.querySelector(".modal-bg .m-actions");
  if (!acts) return { ok: false };
  const btns = [...acts.querySelectorAll("button")];
  const btn = btns[btns.length - 1];
  if (!btn) return { ok: false };
  const dis = !!btn.disabled;
  if (!dis) btn.click();
  return { ok: !dis, disabled: dis, texte: (btn.innerText || "").trim(), nbBoutons: btns.length };
});

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

export const probe = {
  nom: "s29-cascade-finir-konf2-voie5",
  braucht: "sitzung",
  origine: "suite de s29-kaskade-konf2-nachmessung (SCHIRM-KONF2-S29N.json, 9/9) — finit la lecture sur le MEME Tausch reel deja depose (P-R01-VOLLZEIT, 31.08.26 P-R01-A12-MITTERNACHT)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session du couloir arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ---- Chefin : trouve la carte du 31.08 (P-R01-A12-MITTERNACHT), storno avec Grund.
    const rc = await profilWechseln(page, o, "Geschäftsführung");
    o.mesure("profil_chefin", rc);
    let stornoFait = false;
    if (rc.ok) {
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
      if (navWp.ok) {
        await o.attendre(2200);
        const corpsWp = await corpsLire(page);
        o.mesure("wochenplan_semaine_lue", corpsWp.slice(0, 200));
        const ouvert = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".wm-card")];
          const c = cartes.find((e) => /P-R01-A12-MITTERNACHT/i.test(e.innerText || ""));
          if (!c) return { ok: false, nbCartes: cartes.length, exemples: cartes.slice(0, 8).map((x) => (x.innerText || "").replace(/\s+/g, " ").slice(0, 60)) };
          c.scrollIntoView({ block: "center" }); c.click(); return { ok: true };
        });
        o.mesure("carte_ouverte", ouvert);
        o.ok(ouvert.ok, `la carte « P-R01-A12-MITTERNACHT » (31.08) est trouvee et ouverte${ouvert.ok ? "" : " — ABSENTE de la semaine courante"}`);
        if (ouvert.ok) {
          await o.attendre(1800);
          const statutMis = await page.evaluate(() => {
            for (const s of document.querySelectorAll("select")) {
              const opt = [...s.options].find((o2) => /storniert/i.test(o2.textContent || ""));
              if (opt) {
                const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
                setter.call(s, opt.value); s.dispatchEvent(new Event("change", { bubbles: true }));
                return { ok: true };
              }
            }
            return { ok: false };
          });
          o.mesure("statut_storniert_pose", statutMis);
          await o.attendre(1600);
          const boite = await page.evaluate(() => !!document.querySelector(".modal-bg"));
          o.mesure("boite_grund_ouverte", boite);
          if (boite) {
            const labelLu = await page.evaluate(() => { const l = document.querySelector(".frage-lbl"); return l ? l.innerText.trim() : null; });
            o.mesure("grund_label_lu", labelLu);
            o.ok(!!labelLu && /Grund.*Pflicht/i.test(labelLu), `S29(1) rappel — le label du champ motif lit « Grund (Pflicht) »${labelLu ? ` (lu : « ${labelLu} »)` : " — ABSENT"}`);
            const essaiVide = await klickModalOk(page);
            o.mesure("ok_essai_vide", essaiVide);
            o.ok(essaiVide.disabled === true, `S29(1) rappel — le bouton reste desarme sans motif${essaiVide.disabled ? "" : " — IL S'EST ARME A VIDE"}`);
            const ta = await page.$(".frage-voll, .modal-bg textarea");
            if (ta) await ta.type(GRUND_CHEFIN, { delay: 5 });
            await o.attendre(600);
            const okAvec = await klickModalOk(page);
            o.mesure("ok_avec_texte", okAvec);
            await o.attendre(2500);
            stornoFait = !!okAvec.ok;
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29n2-01-storno-mit-grund.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
        }
      }
    }
    o.mesure("storno_fait", stornoFait);

    // ---- Lecture : Anträge (entfallen + motif), Verlauf (trace), cloche.
    const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navA.ok, `S29(2) — ecran « Anträge » atteint${navA.ok ? "" : ` — ${navA.grund}`}`);
    if (navA.ok) {
      await o.attendre(2200);
      const corpsA = await corpsLire(page);
      o.mesure("antraege_corps", corpsA.slice(0, 1400));
      const ligne = /P-R01-VOLLZEIT/i.test(corpsA);
      const entfallenLu = /entfallen/i.test(corpsA) && ligne;
      o.ok(entfallenLu, `S29(2) — la ligne du Tausch (P-R01-VOLLZEIT) porte « entfallen »${entfallenLu ? "" : " — NON LU"}`);
      const motifLu = corpsA.includes(GRUND_CHEFIN) || /Kundenabsage Fwd/i.test(corpsA);
      o.ok(motifLu, `S29(2) — le motif de la Chefin est visible sur la ligne tombee${motifLu ? "" : " — ABSENT"}`);
      try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29n2-02-antrag-entfallen.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
    }
    const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navV.ok, `S29(2) — ecran « Verlauf » atteint${navV.ok ? "" : ` — ${navV.grund}`}`);
    if (navV.ok) {
      await o.attendre(2200);
      const corpsV = await corpsLire(page);
      o.mesure("verlauf_corps", corpsV.slice(0, 1200));
      const trace = /P-R01-VOLLZEIT/i.test(corpsV) && /entfallen/i.test(corpsV);
      o.ok(trace, `S29(2) — le Verlauf porte la trace « entfallen » (n°158) pour ce Tausch${trace ? "" : " — NON LUE"}`);
    }
    const rel = await profilWechseln(page, o, "Einsatzleitung");
    o.mesure("profil_einsatzleitung", rel);
    if (rel.ok) {
      await o.attendre(1500);
      await page.evaluate(() => { const b = document.querySelector(".nbell"); if (b) b.click(); });
      await o.attendre(1400);
      const panel = await page.evaluate(() => { const p = document.querySelector(".nbell-panel"); return p ? (p.innerText || "").replace(/\s+/g, " ").slice(0, 900) : null; });
      o.mesure("cloche_einsatzleitung", panel);
      const cloche = !!panel && /entfallen/i.test(panel);
      o.ok(cloche, `S29(2) — la cloche de l'Einsatzleitung annonce le Tausch tombe${cloche ? "" : " — ABSENTE"}`);
      try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29n2-03-glocke-einsatzleitung.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
    }
  },
};
