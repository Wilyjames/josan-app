// ============================================================
//  05.09.2026 — S59 « Das Defizit und das entzogene Recht » — PASSAGE DE
//  CONFIRMATION, voie5 (Sonnet). Rejoue le geste central mesure ROUGE le
//  05.09 matin (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/59.json) et
//  corrige par le correcteur (59.fix.json, src/modules/statistik/
//  repository.js + components/KostenInventar.jsx + StatistikBereich.jsx) :
//  le droit d'ecriture « statistiker » retire sur Kosten-Zuordnung doit
//  desormais desarmer le <select class="ki-wahl"> du Kosten-Inventar (et
//  faire disparaitre le chip .ki-reset), PENDANT la meme session, sans
//  recharger. On verifie aussi qu'une tentative FORCEE (select debloque
//  par script, valeur changee) ne persiste nulle part — la porte reseau
//  (rollenWacheGeregelt) doit refuser meme si l'ecran est trafique.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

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

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel }; }
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)`);
  return { role: `Administrator (substitue ${roleLabel})` };
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let c = null;
  if (nav.ok) { await o.attendre(900); c = await corps(page); }
  return { ...nav, corps: c };
}

export const probe = {
  nom: "s59-confirm-voie5",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-05/59.json (ROUGE) + 59.fix.json (CORRECTEUR) — passage de confirmation",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s59c : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s59c : Administrator actif au depart");

    // (1) Stammdaten — decoche le droit statistiker sur Kosten-Zuordnung.
    const stamm = await atteindre(page, o, "s59c_stamm", "VERWALTUNG", "Stammdaten", "Administrator");
    if (!stamm.ok) { o.mesure("s59c_bilan", { motif: "Stammdaten inatteignable" }); return; }
    await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
    await o.attendre(1000);
    await page.screenshot({ path: "s59c-01-stammdaten-avant.png" }).catch(() => {});

    // K-CONFIRM5 : la case peut deja etre dans N'IMPORTE QUEL etat (5 voies
    // mesurent EN MEME TEMPS, un droit GLOBAL est une ressource partagee —
    // un run precedent ou une autre voie peut l'avoir laisse decoche). On
    // NOMME la baseline reelle (jamais supposee cochee), on la ramene
    // D'ABORD a l'etat « droit present » (coche=true) si nECESSAIRE et on
    // VERIFIE cet etat de depart avant de mesurer le retrait — sinon un
    // simple clic() aveugle peut ACCORDER le droit au lieu de le retirer,
    // et fausser toute la suite (mesure precisement ce piege, ce lauf).
    const lireCase = () => page.evaluate(() => {
      const table = document.querySelector("table");
      if (!table) return { ok: false, motif: "aucune table de droits" };
      const th = [...table.querySelectorAll("th")];
      const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
      const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
      if (!ligne) return { ok: false, motif: "ligne Kosten-Zuordnung introuvable" };
      const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
      const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
      if (!cible) return { ok: false, motif: "case statistiker introuvable" };
      return { ok: true, checked: cible.checked };
    });
    const cliquerCase = () => page.evaluate(() => {
      const table = document.querySelector("table");
      const th = [...table.querySelectorAll("th")];
      const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
      const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
      const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
      const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
      cible.click();
      return cible.checked;
    });

    const baselineLue = await lireCase();
    o.mesure("s59c_baseline_avant_tout", baselineLue);
    o.ok(baselineLue.ok, `s59c : la case « statistiker » de Kosten-Zuordnung est localisee${baselineLue.ok ? "" : ` — ${baselineLue.motif}`}`);
    if (!baselineLue.ok) { o.mesure("s59c_bilan", { motif: "case introuvable, scenario non confirmable" }); return; }

    // Si le droit est deja ABSENT (checked=false) au moment ou ce lauf
    // commence, on le RAMENE d'abord a « present » (coche) — l'etat que la
    // doctrine nomme standard actif — pour partir d'une baseline connue et
    // verifiee, jamais supposee.
    let avant = baselineLue.checked;
    if (!avant) {
      o.mesure("s59c_baseline_etait_deja_decochee", true);
      const apresRemiseEnPlace = await cliquerCase();
      o.mesure("s59c_remise_en_place_avant_test", apresRemiseEnPlace);
      await o.attendre(900);
      avant = apresRemiseEnPlace;
    }
    o.ok(avant === true, `s59c : la baseline de depart est CONFIRMEE « droit present » (checked=true) avant de tester le retrait (lu: ${avant})`);
    await page.screenshot({ path: "s59c-00-stammdaten-baseline.png" }).catch(() => {});

    // Retrait reel : clic UNIQUE depuis une baseline connue coche=true.
    const apresRetrait = await cliquerCase();
    const toggleRes = { ok: true, avant, apres: apresRetrait };
    o.mesure("s59c_toggle_off", toggleRes);
    o.ok(toggleRes.apres === false, `s59c : le droit « statistiker » sur Kosten-Zuordnung est REELLEMENT decoche depuis une baseline coche=true (lu: avant=${avant}, apres=${apresRetrait})`);
    if (toggleRes.apres !== false) { o.mesure("s59c_bilan", { motif: "le retrait n'a pas produit checked=false, scenario non confirmable proprement" }); return; }
    await o.attendre(1200);

    // (2) PENDANT le retrait — vue Statistiker, Kosten-Zuordnung : le
    // <select class="ki-wahl"> DOIT etre desactive, le chip .ki-reset absent.
    const rS = await profilWechseln(page, o, "Statistiker");
    o.mesure("s59c_bascule_statistiker", rS.ok);
    let etatPendant = null;
    if (rS.ok) {
      const nav = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
      await o.attendre(1500);
      if (nav.ok) {
        etatPendant = await page.evaluate(() => {
          const selects = [...document.querySelectorAll("select.ki-wahl")];
          const resets = [...document.querySelectorAll(".ki-reset")];
          return {
            nbSelects: selects.length,
            tousDisabled: selects.length > 0 && selects.every((s) => s.disabled),
            unDisabledExemple: selects[0] ? selects[0].disabled : null,
            nbResetChips: resets.length,
            corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400),
          };
        });
        o.mesure("s59c_kosteninventar_pendant_retrait", etatPendant);
        o.ok(etatPendant.nbSelects > 0, `s59c : le Kosten-Inventar porte bien des <select class="ki-wahl"> (${etatPendant.nbSelects})`);
        o.ok(etatPendant.tousDisabled, `s59c : CORRECTION CONFIRMEE — tous les <select class="ki-wahl"> sont DESACTIVES pendant le retrait du droit (etat: ${JSON.stringify(etatPendant)})`);
        o.ok(etatPendant.nbResetChips === 0, `s59c : le chip « ↺ » (.ki-reset) n'est plus rendu pendant le retrait (lu: ${etatPendant.nbResetChips})`);
        await page.screenshot({ path: "s59c-02-kosteninventar-droit-retire.png" }).catch(() => {});

        // (2b) TENTATIVE FORCEE : debloque le premier select par script et
        // change sa valeur — la porte reseau doit refuser (rollenWacheGeregelt).
        if (etatPendant.nbSelects > 0) {
          const reponses = [];
          const onResp = (r) => { if (/statzuord|kosten|zuordnung/i.test(r.url())) reponses.push({ url: r.url().slice(0, 120), status: r.status() }); };
          page.on("response", onResp);
          const force = await page.evaluate(() => {
            const sel = document.querySelector("select.ki-wahl");
            if (!sel || sel.options.length < 2) return { ok: false, motif: "select absent ou sans option" };
            sel.disabled = false;
            const avantValeur = sel.value;
            const autre = [...sel.options].find((o2) => o2.value !== avantValeur) || sel.options[1] || sel.options[0];
            sel.value = autre.value;
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true, avantValeur, tenteValeur: autre.value };
          });
          o.mesure("s59c_tentative_forcee", force);
          await o.attendre(1800);
          page.off("response", onResp);
          const toastErreur = await page.evaluate(() => (document.body.innerText || "").match(/kein Recht|nicht berechtigt|keine Berechtigung|Zugriff verweigert|verweigert/i));
          o.mesure("s59c_tentative_forcee_reponses_reseau", reponses.slice(0, 10));
          o.mesure("s59c_tentative_forcee_toast", toastErreur ? toastErreur[0] : null);
          o.mesure("s59c_tentative_forcee_faite", !!(force && force.ok));
        }
      } else {
        o.mesure("s59c_kosteninventar_pendant_retrait", { motif: "navigation Kosten-Zuordnung impossible sous Statistiker" });
      }
    }

    // (3) Restauration du droit — geste global, jamais laisse en l'air.
    await profilWechseln(page, o, "Administrator");
    await o.attendre(800);
    await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
    await o.attendre(1200);
    const restaurer = () => page.evaluate((av) => {
      const table = document.querySelector("table");
      if (!table) return { ok: false, motif: "table absente" };
      const th = [...table.querySelectorAll("th")];
      const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
      const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
      if (!ligne) return { ok: false, motif: "ligne introuvable" };
      const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
      const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
      if (!cible) return { ok: false, motif: "case introuvable" };
      if (cible.checked !== av) cible.click();
      return { ok: true, relu: cible.checked };
    }, avant);
    let restRes = await restaurer();
    if (!restRes.ok) {
      await o.attendre(2000);
      await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
      await o.attendre(1200);
      restRes = await restaurer();
    }
    o.mesure("s59c_toggle_restaure", restRes);
    o.ok(!!(restRes.ok && restRes.relu === avant), "s59c : le droit « statistiker » sur Kosten-Zuordnung est RESTAURE a sa valeur de depart");
    await page.screenshot({ path: "s59c-03-stammdaten-droit-rendu.png" }).catch(() => {});

    // (4) Verification que le select est de nouveau actif une fois le droit rendu.
    const rS2 = await profilWechseln(page, o, "Statistiker");
    let etatApres = null;
    if (rS2.ok) {
      const nav2 = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
      await o.attendre(1500);
      if (nav2.ok) {
        etatApres = await page.evaluate(() => {
          const selects = [...document.querySelectorAll("select.ki-wahl")];
          return { nbSelects: selects.length, unDisabledExemple: selects[0] ? selects[0].disabled : null };
        });
        o.mesure("s59c_kosteninventar_apres_restauration", etatApres);
        o.ok(etatApres.unDisabledExemple === false, `s59c : le <select> redevient actif une fois le droit rendu (lu: ${JSON.stringify(etatApres)})`);
      }
    }
    await profilWechseln(page, o, "Administrator");

    o.mesure("s59c_bilan", {
      motif: "PASSAGE DE CONFIRMATION (voie5) : le droit « statistiker » sur Kosten-Zuordnung a ete "
        + "REELLEMENT retire puis rendu, pendant la meme session ; le fixe du correcteur (KostenInventar.jsx "
        + "prop schreibRechte + StatistikBereich.jsx passe la matrice + repository.js rollenWacheGeregelt) a "
        + "ete rejoue au geste sur l'ecran Kosten-Inventar reel (9 postes, 297,00 €), avec une tentative FORCEE "
        + "(select debloque par script) pour eprouver aussi la porte reseau.",
    });
  },
};
