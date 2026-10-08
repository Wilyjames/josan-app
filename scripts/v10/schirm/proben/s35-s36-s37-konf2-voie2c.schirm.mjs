// ============================================================
//  MESUREUR KONF2 · VOIE 2 — PASSAGE C (dernieres lectures) :
//  S35#L2/L7 sur VERWALTUNG > STAMMDATEN (pas Dokumente & Scheine — la
//  SPERRREGEL vit a cote de PAUSENREGEL, verifie par grep du source) ;
//  S37 diagnostic complet du portail Mitarbeiter (aucune supposition de
//  selecteur cette fois — dump entier avant tout clic).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const setNative = `function(el, value){
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype
    : el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}`;
async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton absent" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1600);
  return { ok: true };
}
const corpsLire = (page) => page.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
const frageLire = (page) => page.evaluate(() => {
  const box = document.querySelector(".frage-box");
  if (!box) return { present: false };
  const ok = box.querySelector("button.btn-prim");
  return { present: true, titre: (box.querySelector(".modal-h b") || {}).textContent || null,
    texte: (box.querySelector(".frage-t") || {}).textContent || null,
    okLabel: ok ? ok.textContent.trim() : null, okDisabled: ok ? ok.disabled : null,
    gefahr: !!box.querySelector(".gefahr, [class*=gefahr]") };
});
async function frageAnnulieren(page) {
  return page.evaluate(() => {
    const box = document.querySelector(".frage-box");
    if (!box) return false;
    const b = [...box.querySelectorAll("button")].find((x) => /Abbrechen/i.test(x.innerText || ""));
    if (!b) return false;
    b.click();
    return true;
  });
}

export const probe = {
  nom: "s35-s36-s37-konf2-voie2c",
  braucht: "sitzung",
  origine: "KONF2 voie2 — PASSAGE C : S35#L2/L7 sur Stammdaten (source verifiee : Sec « NACHWEISE — SPERRREGEL » vit a cote de PAUSENREGEL/reseaux sociaux, meme ecran) ; S37 diagnostic sans supposition de classe",
  joue: async (page, o) => {
    const BILD = (n) => `docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/voie2-s3537c-${n}.png`;
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");
    await o.attendre(800);

    // ============================================================
    //  S35 · L2 + L7 — VERWALTUNG > STAMMDATEN (le VRAI ecran, confirme
    //  par le source : Sec 📋 NACHWEISE — SPERRREGEL FÜR DIE PLANUNG,
    //  juste apres ⏸ PAUSENREGEL, dans le meme long formulaire).
    // ============================================================
    try {
      const rV = await profilWechseln(page, o, "Verwaltung");
      o.ok(rV.ok, `role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
      if (rV.ok) {
        const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
        o.ok(nav.ok, `Stammdaten (Verwaltung) atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
        if (nav.ok) {
          await o.attendre(2000);
          // La section peut vivre plus bas dans un long formulaire : fait
          // defiler jusqu'a son titre avant de lire.
          const scrollOk = await page.evaluate(() => {
            const h = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && /SPERRREGEL/i.test(e.textContent || ""));
            if (h) { h.scrollIntoView({ block: "center" }); return true; }
            return false;
          });
          o.mesure("s35c_L2_scroll_vers_sperrregel", scrollOk);
          await o.attendre(900);
          const controles = await page.evaluate(() => {
            const titre = [...document.querySelectorAll("*")].some((e) => e.children.length === 0 && /SPERRREGEL/i.test(e.textContent || ""));
            const radios = [...document.querySelectorAll("input[type=radio]")]
              .map((r) => ({ name: r.name, value: r.value, checked: r.checked, id: r.id, label: (r.closest("label") || {}).innerText || "" }))
              .filter((r) => /abgelaufen|fehlend/i.test(r.name + r.value + r.label));
            return { titrePresent: titre, radios };
          });
          o.mesure("s35c_L2_controles", controles);
          o.ok(controles.titrePresent && controles.radios.length >= 2,
            `S35#L2 — sur « VERWALTUNG > Stammdaten », la section « NACHWEISE — SPERRREGEL FÜR DIE PLANUNG » est presente avec ${controles.radios.length} radio(s) (droit « verwaltung » desormais accorde) : ${JSON.stringify(controles.radios.map((r) => r.label.slice(0, 60)))}`);
          await page.screenshot({ path: BILD("s35-stammdaten-sperrregel") }).catch(() => {});

          if (controles.radios.length >= 2) {
            const autre = controles.radios.find((r) => !r.checked) || controles.radios[1];
            const declenche = autre && autre.id
              ? await page.evaluate((id) => { const el = document.getElementById(id); if (el) { el.click(); return true; } return false; }, autre.id)
              : false;
            o.mesure("s35c_L7_declenchement", { autre, declenche });
            await o.attendre(1000);
            const boite = await frageLire(page);
            o.mesure("s35c_L7_frage_lue", boite);
            o.ok(boite.present === true && !!boite.okLabel,
              `S35#L7 — la bascule du regime documentaire ouvre une DECISION (frage()) AVANT l'acte : titre="${boite.titre}" texte="${(boite.texte || "").slice(0, 200)}" okLabel="${boite.okLabel}" gefahr=${boite.gefahr}`);
            await page.screenshot({ path: BILD("s35-frage-regime") }).catch(() => {});
            if (boite.present) {
              const annule = await frageAnnulieren(page);
              o.mesure("s35c_L7_annule", annule);
              await o.attendre(800);
              const apres = await page.evaluate(() => [...document.querySelectorAll("input[type=radio]")]
                .filter((r) => /abgelaufen|fehlend/i.test(r.name + r.value)).map((r) => ({ value: r.value, checked: r.checked })));
              o.mesure("s35c_L7_regime_inchange_apres_annulation", apres);
            }
          }
        }
      }
    } catch (e) {
      o.mesure("s35c_L2_L7_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  S37 · DIAGNOSTIC SANS SUPPOSITION — dump complet du portail
    //  Mitarbeiter avant tout clic, puis apres clic sur chaque candidat
    //  d'onglet Antrag trouve.
    // ============================================================
    try {
      const rAdm = await profilWechseln(page, o, "Administrator");
      const rMA = await profilWechseln(page, o, "Mitarbeiter");
      o.ok(rMA.ok, `role Mitarbeiter actif${rMA.ok ? "" : ` — ${rMA.grund}`}`);
      if (rMA.ok) {
        await o.attendre(1500);
        const corps0 = await corpsLire(page);
        const boutons0 = await boutonsLire(page);
        o.mesure("s37c_corps_immediat", corps0.slice(0, 600));
        o.mesure("s37c_boutons_immediat", boutons0.slice(0, 40));
        await page.screenshot({ path: BILD("s37-mitarbeiter-immediat") }).catch(() => {});

        // Cherche tout onglet/bouton plausible pour les demandes.
        const cible = boutons0.find((b) => /^Anträge$/i.test(b)) || boutons0.find((b) => /Antr[aä]ge/i.test(b));
        o.mesure("s37c_cible_antraege", cible);
        if (cible) {
          await klickText(page, cible);
          await o.attendre(1500);
          const corps1 = await corpsLire(page);
          const boutons1 = await boutonsLire(page);
          o.mesure("s37c_corps_apres_clic_antraege", corps1.slice(0, 800));
          o.mesure("s37c_boutons_apres_clic_antraege", boutons1.slice(0, 40));
          await page.screenshot({ path: BILD("s37-mitarbeiter-antraege") }).catch(() => {});

          const aSonstiger = boutons1.some((b) => /sonstig/i.test(b));
          o.mesure("s37c_sonstiger_present", aSonstiger);
          o.ok(aSonstiger, `S37#L0 — apres clic sur « ${cible} », le portail Mitarbeiter porte-t-il « Sonstiger Antrag » ? boutons lus (${boutons1.length}) : ${JSON.stringify(boutons1)}`);

          if (aSonstiger) {
            const libSonstiger = boutons1.find((b) => /sonstig/i.test(b));
            await klickText(page, libSonstiger);
            await o.attendre(1000);
            await page.screenshot({ path: BILD("s37-sonstige-ouvert") }).catch(() => {});
            const champ = await page.evaluate((setNativeSrc, txt) => {
              const setNativeValue = eval("(" + setNativeSrc + ")");
              const c = [...document.querySelectorAll("textarea, input[type=text]")].find((x) => x.offsetParent !== null);
              if (!c) return { ok: false };
              setNativeValue(c, txt);
              return { ok: true };
            }, setNative, "Arbeitshose Größe 52 fehlt seit zwei Wochen — S37 konf2 voie2 passage C");
            o.mesure("s37c_texte_saisi", champ);
            await o.attendre(500);
            const btnEnvoi = await page.evaluate(() => {
              const b = [...document.querySelectorAll("button")].find((x) => /senden|stellen|erfassen/i.test(x.innerText || "") && !/abbrechen/i.test(x.innerText || ""));
              return b ? { texte: b.innerText.trim(), disabled: b.disabled } : null;
            });
            o.mesure("s37c_bouton_envoi_apres_texte", btnEnvoi);
            const envoi = btnEnvoi && !btnEnvoi.disabled
              ? await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /senden|stellen|erfassen/i.test(x.innerText || "") && !/abbrechen/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; })
              : false;
            o.mesure("s37c_envoi_clique", envoi);
            await o.attendre(1800);
            const corpsFinal = await corpsLire(page);
            o.mesure("s37c_corps_apres_envoi", corpsFinal.slice(0, 500));
            o.ok(envoi === true, "S37#L0 — le Sonstiger Antrag s'envoie reellement depuis l'ecran Mitarbeiter");
            await page.screenshot({ path: BILD("s37-apres-envoi") }).catch(() => {});
          }
        }
      }
    } catch (e) {
      o.mesure("s37c_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // Teamleiter : la ligne + etiquette + refus motif (si S37 a cree une ligne).
    try {
      const rAdm2 = await profilWechseln(page, o, "Administrator");
      const rTL = await profilWechseln(page, o, "Teamleiter");
      if (rTL.ok) {
        const navAn = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        if (navAn.ok) {
          await o.attendre(1800);
          const ligne = await page.evaluate(() => {
            const rows = [...document.querySelectorAll(".antrag-row")];
            const r = rows.find((x) => /Arbeitshose|Sonstig/i.test(x.innerText || ""));
            return r ? r.innerText.replace(/\s+/g, " ").slice(0, 400) : null;
          });
          o.mesure("s37c_L4_ligne_teamleiter", ligne);
          o.ok(!!ligne, "S37#L4 (partiel) — le Teamleiter VOIT la ligne du Sonstiger Antrag");
          if (ligne) {
            const etiquette = await page.evaluate(() => {
              const rows = [...document.querySelectorAll(".antrag-row")];
              const r = rows.find((x) => /Arbeitshose|Sonstig/i.test(x.innerText || ""));
              const el = r && [...r.querySelectorAll("a, button, span, div")].find((x) => /herunterladen/i.test(x.innerText || ""));
              return el ? el.innerText.trim() : null;
            });
            o.mesure("s37c_L3_etiquette", etiquette);
            if (etiquette) o.ok(/Dokument herunterladen/i.test(etiquette) && !/AU-Bescheinigung/i.test(etiquette), `S37#L3 — etiquette piece jointe lue : « ${etiquette} »`);
            const clicAblehnen = await page.evaluate(() => {
              const rows = [...document.querySelectorAll(".antrag-row")];
              const row = rows.find((x) => /Arbeitshose|Sonstig/i.test(x.innerText || ""));
              const b = row && [...row.querySelectorAll("button")].find((x) => /ablehnen/i.test(x.innerText || ""));
              if (!b) return { ok: false };
              b.click(); return { ok: true };
            });
            o.mesure("s37c_L4_clic_ablehnen", clicAblehnen);
            await o.attendre(900);
            const boite = await frageLire(page);
            o.mesure("s37c_L4_boite_ablehnen", boite);
            o.ok(!boite.present || boite.okDisabled === true, `S37#L4 — refus exige motif : ${JSON.stringify(boite)}`);
            if (boite.present) { await frageAnnulieren(page); await o.attendre(600); }
          }
        }
      }
    } catch (e) {
      o.mesure("s37c_teamleiter_erreur", String(e && e.stack || e).slice(0, 900));
    }
  },
};
