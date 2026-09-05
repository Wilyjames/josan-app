// ============================================================
//  05.09.2026 — S44 « Der abgelaufene TÜV sagt nein bis an die
//  Tanksäule » — PASSAGE DE CONFIRMATION, voie5 (Sonnet). Le ROUGE
//  mesure le 05.09 matin (SZENARIEN-100-LAUF/2026-09-05/44.json) portait
//  sur les cellules NON JOUEES, dont le scan QR self-service (Übernahme)
//  jamais trouve/tente. Le correcteur (44.fix.json) a repare
//  FahrzeugProtokollSheet.jsx : le sheet ouvert par ?fz=<id> doit
//  desormais montrer, EN PREMIERE LIGNE du formulaire, « ⛔ TÜV
//  abgelaufen seit 31.08.2026 — Übernahme nicht möglich » et rendre le
//  bouton d'Übernahme inerte — la ou avant il ne montrait que le
//  Führerschein et laissait ouvrir tout le protocole (km, photos,
//  signature) sur un vehicule interdit de route. Ce passage rejoue le
//  scan sur P-FZ-HAN-JS-207 (TÜV 31.08.2026, seme le 05.09 matin) et lit
//  le sheet.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function ouvrirDeepLinkFz(page, o, id) {
  await profilWechseln(page, o, "Administrator");
  await page.evaluate((fzId) => {
    const u = new URL(window.location.href);
    u.searchParams.set("fz", fzId);
    window.history.pushState({}, "", u.pathname + u.search + u.hash);
  }, id);
  const r = await profilWechseln(page, o, "Mitarbeiter");
  await o.attendre(2200);
  return r;
}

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
  nom: "s44-confirm-voie5",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-05/44.json (ROUGE : cellules non jouees) + 44.fix.json (CORRECTEUR) — passage de confirmation",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s44c : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s44c : Administrator actif au depart");

    // (1) Trouve l'id reel de P-FZ-HAN-JS-207 via un <select> de Fuhrpark
    // (l'option porte value=f.id — fahrzeugAuswahlLabel donne le libelle).
    const roleFuhrpark = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFuhrpark.ok, `s44c : role Fuhrpark actif${roleFuhrpark.ok ? "" : ` — ${roleFuhrpark.grund}`}`);
    if (!roleFuhrpark.ok) return;
    const navEreignis = await naviZu(page, o, "FUHRPARK", "Ereignisse");
    o.ok(navEreignis.ok, `s44c : ecran Ereignisse atteint${navEreignis.ok ? "" : ` — ${navEreignis.grund}`}`);
    if (!navEreignis.ok) return;
    await o.attendre(1200);
    const trouve207 = await page.evaluate(() => {
      const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || "")));
      if (!sel) return { ok: false, motif: "select absent" };
      const opt = [...sel.options].find((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || ""));
      return { ok: true, id: opt.value, libelle: opt.textContent.trim() };
    });
    o.mesure("s44c_id_207_trouve", trouve207);
    o.ok(trouve207.ok, `s44c : l'id reel de P-FZ-HAN-JS-207 est lu via le <select> Ereignisse (lu: ${JSON.stringify(trouve207)})`);
    o.ok(trouve207.ok && /T.V|abgelaufen|⚠/i.test(trouve207.libelle || ""), `s44c : le libelle marque toujours le TÜV expire (lu: « ${trouve207.libelle} »)`);
    if (!trouve207.ok) { o.mesure("s44c_bilan", { motif: "id introuvable, sheet non atteignable" }); return; }
    const id207 = trouve207.id;

    // Meme releve pour P-FZ-HAN-JS-412 (TÜV valide), pour le contraste.
    const trouve412 = await page.evaluate(() => {
      const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /P-FZ-HAN-JS-412/.test(o2.textContent || "")));
      const opt = sel && [...sel.options].find((o2) => /P-FZ-HAN-JS-412/.test(o2.textContent || ""));
      return opt ? { ok: true, id: opt.value, libelle: opt.textContent.trim() } : { ok: false };
    });
    o.mesure("s44c_id_412_trouve", trouve412);

    // (2) Bascule vue Mitarbeiter (tuile reelle ou substitution Administrator)
    // PUIS pose le deep-link ?fz=<id207> dans l'URL SANS recharger la page
    // (history.pushState) — un page.goto() plein perd la vue-role emprutee
    // (etat React, jamais persiste dans l'URL/le stockage) et fait retomber
    // sur le tableau de bord Administrator, ou MaFahrzeugPanel n'est jamais
    // monte (mesure de ce lauf, corrige ici). Le composant Mitarbeiter lit
    // window.location.search a SON montage : on pose donc le parametre AVANT
    // de cliquer la tuile, pour qu'il soit present au moment du montage.
    const roleMa = await ouvrirDeepLinkFz(page, o, id207);
    o.mesure("s44c_role_mitarbeiter", roleMa);
    await page.screenshot({ path: "s44c-01-sheet-207.png" }).catch(() => {});

    const sheet207 = await page.evaluate(() => {
      const corpsTxt = (document.body.innerText || "").replace(/\s+/g, " ");
      const form = document.querySelector(".fp-form");
      const premiereLigne = form ? (form.innerText || "").trim().split(/\n/).slice(0, 3).join(" | ") : null;
      const boutonUeber = [...document.querySelectorAll("button")].find((b) => /Übernahme verbindlich unterschreiben/i.test(b.innerText || ""));
      return {
        corpsExtrait: corpsTxt.slice(0, 700),
        formPresent: !!form,
        formPremiereLigne: premiereLigne,
        mentionneTuvAbgelaufenSeit: /T.V abgelaufen seit/i.test(corpsTxt),
        mentionneDate3108: corpsTxt.includes("31.08.2026") || corpsTxt.includes("31.08.26"),
        mentionneUebernahmeNichtMoeglich: /.bernahme nicht m.glich/i.test(corpsTxt),
        boutonPresent: !!boutonUeber,
        boutonDisabled: boutonUeber ? boutonUeber.disabled : null,
      };
    });
    o.mesure("s44c_sheet_207", sheet207);
    o.ok(sheet207.formPresent, "s44c : le sheet du protocole (.fp-form) s'ouvre bien sur le deep-link ?fz=<id207>");
    o.ok(sheet207.mentionneTuvAbgelaufenSeit, `s44c : CORRECTION CONFIRMEE — le sheet nomme « TÜV abgelaufen seit » (lu: ${sheet207.mentionneTuvAbgelaufenSeit})`);
    o.ok(sheet207.mentionneDate3108, `s44c : la date exacte 31.08.2026 est visible dans le refus (lu: ${sheet207.mentionneDate3108})`);
    o.ok(sheet207.mentionneUebernahmeNichtMoeglich, `s44c : « Übernahme nicht möglich » est visible (lu: ${sheet207.mentionneUebernahmeNichtMoeglich})`);
    o.ok(sheet207.boutonPresent === false || sheet207.boutonDisabled === true, `s44c : le bouton d'Übernahme est absent ou desactive sur un vehicule sans TÜV (lu: present=${sheet207.boutonPresent}, disabled=${sheet207.boutonDisabled})`);

    // (3) DOUBLE SCAN (bord ①) : rouvre le meme lien — toujours zero
    // protocole, meme refus, pas de deuxieme etat different.
    await ouvrirDeepLinkFz(page, o, id207);
    const sheet207bis = await page.evaluate(() => {
      const corpsTxt = (document.body.innerText || "").replace(/\s+/g, " ");
      return { mentionneTuvAbgelaufenSeit: /T.V abgelaufen seit/i.test(corpsTxt), corpsExtrait: corpsTxt.slice(0, 300) };
    });
    o.mesure("s44c_sheet_207_double_scan", sheet207bis);
    o.ok(sheet207bis.mentionneTuvAbgelaufenSeit, "s44c : le double scan de P-207 rend le MEME refus (bord ①), pas un etat different");

    // (4) Contraste : le meme sheet sur P-412 (TÜV valide) ne doit PAS
    // porter ce refus.
    let sheet412 = null;
    if (trouve412 && trouve412.ok) {
      await ouvrirDeepLinkFz(page, o, trouve412.id);
      await page.screenshot({ path: "s44c-02-sheet-412.png" }).catch(() => {});
      sheet412 = await page.evaluate(() => {
        const corpsTxt = (document.body.innerText || "").replace(/\s+/g, " ");
        const form = document.querySelector(".fp-form");
        return { formPresent: !!form, mentionneTuvAbgelaufenSeit: /T.V abgelaufen seit/i.test(corpsTxt), corpsExtrait: corpsTxt.slice(0, 500) };
      });
      o.mesure("s44c_sheet_412", sheet412);
      o.ok(sheet412.formPresent && !sheet412.mentionneTuvAbgelaufenSeit, `s44c : P-412 (TÜV valide) n'affiche PAS le refus TÜV — le sheet reste utilisable (lu: ${JSON.stringify(sheet412)})`);
    } else {
      o.mesure("s44c_sheet_412", { motif: "id de P-412 non trouve, contraste non joue" });
    }

    // (5) Kfz-Kosten / Versicherung — les <select> marquent-ils P-207 dans
    // le FORMULAIRE (le rouge du 05.09 matin etait un faux rouge de sonde :
    // il faut ouvrir « + » avant de chercher le select).
    await profilWechseln(page, o, "Administrator");
    await profilWechseln(page, o, "Fuhrpark");
    const navKosten = await naviZu(page, o, "FUHRPARK", "Kfz-Kosten");
    let kostenMarque = null;
    if (navKosten.ok) {
      await o.attendre(1000);
      await klickText(page, "＋ Kfz-Kosten") || await klickText(page, "+ Kfz-Kosten") || await klickText(page, "Kfz-Kosten hinzufügen");
      await o.attendre(1000);
      kostenMarque = await page.evaluate(() => {
        const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || "")));
        const opt = sel && [...sel.options].find((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || ""));
        return opt ? opt.textContent.trim() : "select_ou_option_absent_apres_ouverture_formulaire";
      });
      o.mesure("s44c_kfzkosten_select_apres_formulaire", kostenMarque);
      o.ok(/T.V|abgelaufen|⚠/i.test(kostenMarque || ""), `s44c : le <select> de Kfz-Kosten (formulaire ouvert) marque P-207 (lu: « ${kostenMarque} »)`);
    }

    o.mesure("s44c_bilan", {
      motif: "PASSAGE DE CONFIRMATION (voie5) : le scan QR self-service de P-FZ-HAN-JS-207 (deep-link "
        + "?fz=<id reel>, jamais tente au premier passage) a ete rejoue jusqu'au sheet ; le fixe du "
        + "correcteur (FahrzeugProtokollSheet.jsx, tuevSperrGrund/tuevDatumLabel) est mesure sur son EFFET "
        + "ECRAN : refus nomme AVEC sa date en tete de formulaire, bouton d'Übernahme inerte, contraste "
        + "verifie sur P-412 (TÜV valide, aucun refus) et sur un double scan (meme refus, pas de silence).",
    });
  },
};
