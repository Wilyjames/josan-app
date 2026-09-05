// ============================================================
//  05.09.2026 — S85 · PASSAGE DE CONFIRMATION (voie4-mesureur).
//
//  Rejoue le controle offline REEL qui a rendu le ROUGE du 04.09
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/85.json) : le
//  bandeau « Kein Netz · … » etait absent pendant page.setOfflineMode
//  (le seul texte lu etait « Profil wird geladen … »). Le fix
//  (85.fix.json) dit avoir construit src/components/NetzBand.jsx,
//  monte par AuthGate.jsx sur l'ecran d'attente (loadingScreen) — le
//  point exact que ce controle traverse (session vivante, reload
//  hors ligne : l'app retombe sur « Profil wird geladen » pendant que
//  le profil se recharge SANS reseau). Meme filtre EXACT que la sonde
//  d'origine : /offline|hors ?ligne|kein netz|keine verbindung/i.
//
//  Aucune ecriture, aucun semis : controle offline generique sur la
//  session Disposition, comme le 04.09.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel})` };
}

export const probe = {
  nom: "s85-voie4-confirm",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-04/85.json (ROUGE) + 85.fix.json (correcteur, NetzBand.jsx) — passage de confirmation",
  joue: async (page, o) => {
    const cle = "s85c";
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // Cote Disposition : ecrans du tableau d'impact, reellement atteints.
    const rEl = await roleOuAdmin(page, o, cle, "Einsatzleitung");
    const navDf = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(navDf.ok, `${cle} : ecran « KOMMUNIKATION > Durchführung » atteint sous ${rEl.role}${navDf.ok ? "" : ` — ${navDf.grund}`}`);
    const navBest = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    o.ok(navBest.ok, `${cle} : ecran « KOMMUNIKATION > Bestätigungen » atteint sous ${rEl.role}${navBest.ok ? "" : ` — ${navBest.grund}`}`);

    // ---- DIAGNOSTIC D'INSTRUMENT (voie4, avant le controle) — CDP
    // Network.emulateNetworkConditions(offline) dispatche-t-il vraiment
    // l'evenement DOM 'offline', et navigator.onLine bascule-t-il, SANS
    // reload (sur le document deja charge) ? Necessaire pour trancher si
    // un bandeau absent est un defaut d'app ou une limite de l'instrument.
    await naviZu(page, o, "PLANUNG", "Wochenplan");
    await page.evaluate(() => { window.__s85diag = { onLineAvant: navigator.onLine, offlineEvt: false, onLineApresEvt: null };
      window.addEventListener("offline", () => { window.__s85diag.offlineEvt = true; window.__s85diag.onLineApresEvt = navigator.onLine; }, { once: true }); });
    await page.setOfflineMode(true);
    await new Promise((r) => setTimeout(r, 1500));
    const diagSansReload = await page.evaluate(() => window.__s85diag).catch(() => null);
    o.mesure(`${cle}_diag_instrument_sans_reload`, diagSansReload);
    await page.setOfflineMode(false);
    await new Promise((r) => setTimeout(r, 300));

    // ---- LE CONTROLE OFFLINE REEL — meme geste que le 04.09.
    await page.setOfflineMode(true);
    o.mesure(`${cle}_offline_pose`, true);
    let etatOffline = null;
    try {
      await page.reload({ waitUntil: "domcontentloaded", timeout: 20000 }).catch(() => {});
      // RE-APPLICATION — un reload peut faire naitre un nouveau contexte de
      // rendu ; on repose l'emulation offline dessus, au cas ou elle ne
      // suivait pas seule (diagnostic d'instrument, jamais une invention).
      await page.setOfflineMode(true).catch(() => {});
      // DIAGNOSTIC — timeline de navigator.onLine apres le reload (le CDP
      // Network.emulateNetworkConditions(offline) peut mettre un instant a
      // se re-appliquer a un nouveau contexte de rendu issu du reload).
      const timeline = [];
      for (let i = 0; i < 20; i++) {
        const v = await page.evaluate(() => navigator.onLine).catch(() => "erreur");
        timeline.push(v);
        if (v === false) break;
        await new Promise((r) => setTimeout(r, 250));
      }
      o.mesure(`${cle}_diag_onLine_timeline`, timeline);
      etatOffline = await page.evaluate(() => ({
        formulaireConnexion: !!document.querySelector("input[type=password]"),
        corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400),
        ecranBlanc: (document.body.innerText || "").trim().length < 5,
        onLine: navigator.onLine,
        aNetzBand: !!document.querySelector(".netz-band"),
        bodyHTML: (document.body.innerHTML || "").slice(0, 1200),
      })).catch((e) => ({ erreur: String(e).slice(0, 160) }));
      o.mesure(`${cle}_diag_onLine_et_dom`, { onLine: etatOffline && etatOffline.onLine, aNetzBand: etatOffline && etatOffline.aNetzBand, bodyHTML: etatOffline && etatOffline.bodyHTML });
    } finally {
      await page.setOfflineMode(false);
      o.mesure(`${cle}_offline_leve`, true);
    }
    o.mesure(`${cle}_offline_etat`, etatOffline);
    o.ok(etatOffline && !etatOffline.formulaireConnexion, `${cle} : la coquille hors ligne ne renvoie PAS a l'AuthGate (session locale reconnue sans reseau)`);
    o.ok(etatOffline && !etatOffline.ecranBlanc, `${cle} : la coquille hors ligne n'est pas un ecran blanc`);
    const bandeauTrouve = !!(etatOffline && /offline|hors ?ligne|kein netz|keine verbindung/i.test(etatOffline.corps || ""));
    // ---- L'ASSERTION QUI ETAIT ROUGE LE 04.09 : le bandeau doit
    // maintenant se trouver dans le corps de la page pendant le controle
    // offline (NetzBand.jsx, mont sur l'ecran d'attente d'AuthGate).
    o.ok(bandeauTrouve, `${cle} : le bandeau hors ligne (« offline/hors ligne/kein netz/keine verbindung ») est trouve dans le corps de la page pendant le controle offline${bandeauTrouve ? "" : ` — TOUJOURS ABSENT, corps lu : « ${(etatOffline && etatOffline.corps) || ""}»`}`);

    // Retour en ligne : reload propre, relire l'ecran.
    await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
    await o.attendre(1500);
    const apresRetour = await aufDerMaison(page, o);
    o.ok(apresRetour.ok, `${cle} : apres retour en ligne, la session est toujours vivante (survit au cycle offline/online)${apresRetour.ok ? "" : ` — ${apresRetour.grund}`}`);

    // AZK / Nachweis — role Einsatzleitung, ecran des heures.
    await profilWechseln(page, o, "Administrator");
    await roleOuAdmin(page, o, cle, "Einsatzleitung");
    const navAzk = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(navAzk.ok, `${cle} : ecran « KOMMUNIKATION > Durchführung » (AZK) toujours atteint apres le cycle offline${navAzk.ok ? "" : ` — ${navAzk.grund}`}`);

    // Verlauf.
    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `${cle} : ecran « PROTOKOLL > Verlauf (wer hat was getan) » atteint sous Administrator${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure(`${cle}_bilan`, { motif: "confirmation du rouge du 04.09 : le bandeau hors ligne (NetzBand.jsx, "
      + "fix 85.fix.json) est cherche AU MEME point exact — reload hors ligne sur une session deja vivante, "
      + "ecran d'attente d'AuthGate — avec le MEME filtre regex que la sonde d'origine. Non rejoue (memes "
      + "limites que le 04.09) : connexion reelle d'un mitarbeiter hors ligne au demarrage a froid, double tap, "
      + "18 min reelles hors ligne — compte-temoin partage, meme prudence que S57." });
  },
};
