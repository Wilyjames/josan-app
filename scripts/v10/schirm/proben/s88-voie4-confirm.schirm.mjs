// ============================================================
//  05.09.2026 — S88 · PASSAGE DE CONFIRMATION (voie4-mesureur).
//
//  Le ROUGE du 04.09 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/
//  88.json) portait trois faits : (a) une erreur console MIME
//  text/html sur un chunk JS (mecanisme : skipWaiting() sans condition
//  dans public/sw.js) ; (b) groupe « LOHN » absent sous LN-Management ;
//  (c) PROTOKOLL > Verlauf retombe sur « Datencenter » sous ce role.
//  Le correcteur (S88.fix.json) dit (b) et (c) FAUX ROUGES DE SONDE :
//  aucun groupe « LOHN » n'a jamais existe (l'entree « ln » vit dans
//  PLANUNG, roles.js#DISPO_ALLOW.lnb) et PROTOKOLL n'est visible que
//  pour master/chefin/teamleiter (App.jsx n°99) — la sonde doit donc
//  naviguer PLANUNG > Leistungsnachweise sous LN-Management et lire le
//  Verlauf sous master. (a) est reparee au niveau du Service Worker.
//
//  CE QUI EST REJOUE ICI : (1) LN-Management atteint reellement PLANUNG
//  > Leistungsnachweise (l'ecran que la doctrine designe) ; (2)
//  Administrator atteint PROTOKOLL > Verlauf avec l'entree ACTIVE
//  « Verlauf (wer hat was getan) », pas « Datencenter » ; (3) la
//  traversee d'ecrans ne leve AUCUNE erreur console MIME (le cadre
//  SCHIRM capte console_erreurs lui-meme, filtre contre
//  RAHMEN_KONSOLE_ERWARTET — lu dans le rapport). (4) L'acte central
//  (build neuf deploye EN DIRECT pendant une saisie, bandeau « Neue
//  Version verfügbar ») reste SANS_MESURE : deux deploiements
//  successifs servis a la meme fenetre sont un acte de session, hors
//  du role mesureur (meme limite que S88.fix.json#offen).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel})` };
}

export const probe = {
  nom: "s88-voie4-confirm",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-04/88.json (ROUGE) + S88.fix.json (correcteur) — passage de confirmation",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ---- (1) SYSTEM > System-Health (temoin, comme le 04.09).
    const navHealth = await naviZu(page, o, "SYSTEM", "System-Health");
    o.ok(navHealth.ok, `s88c : ecran « SYSTEM > System-Health » atteint sous Administrator${navHealth.ok ? "" : ` — ${navHealth.grund}`}`);

    // ---- (2) LE FAUX ROUGE (b) — LN-Management, PLANUNG > Leistungsnachweise
    // (jamais « LOHN », qui n'existe nulle part dans le menu).
    await profilWechseln(page, o, "Administrator");
    const rLn = await roleOuAdmin(page, o, "s88c", "LN-Management");
    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `s88c : ecran « PLANUNG > Leistungsnachweise » atteint sous ${rLn.role}${navLn.ok ? "" : ` — ${navLn.grund || `actif lu: ${navLn.aktiv}`}`} (rouge d'origine cherchait un groupe « LOHN » qui n'existe pas — doctrine du correcteur : roles.js#DISPO_ALLOW.lnb, App.jsx#NAVG)`);
    const groupeLohnAbsent = await page.evaluate(() => ![...document.querySelectorAll(".side-grp-h")]
      .some((b) => /^LOHN$/i.test((b.innerText || "").trim())));
    o.mesure("s88c_groupe_lohn_absent_du_menu", groupeLohnAbsent);

    // ---- (3) PLANUNG > Baustellen-Postfach — inchange (temoin).
    await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");

    // ---- (4) KOMMUNIKATION > Bestätigungen, Mitteilungen — inchange (temoin).
    await profilWechseln(page, o, "Administrator");
    await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");

    // ---- (5) LE FAUX ROUGE (c) — PROTOKOLL > Verlauf, sous Administrator
    // (master), pas sous LN-Management (PROTOKOLL n'existe pas pour lnb).
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `s88c : ecran « PROTOKOLL > Verlauf (wer hat was getan) » atteint sous Administrator, entree ACTIVE = « ${navVerlauf.aktiv}»${navVerlauf.ok ? "" : " — pas « Verlauf », rouge non confirme"} (rouge d'origine : lu sous LN-Management, ou PROTOKOLL n'est pas visible — App.jsx n°99)`);

    // ---- (6) L'ACTE CENTRAL — SANS_MESURE, comme le 04.09 : un second
    // build servi EN DIRECT a la meme fenetre est hors du role mesureur.
    o.mesure("s88c_acte_central_sans_mesure", "build neuf deploye en direct pendant une saisie en cours + "
      + "activation differee du Service Worker + F5 apres activation : NON REJOUE dans ce passage — acte de "
      + "session (deux deploiements successifs servis a la meme fenetre Chrome), hors du role mesureur. Le "
      + "mecanisme (public/sw.js, src/lib/neuladung.js, src/components/FaulerBildschirm.jsx, "
      + "src/modules/pwa/*) est dit repare par S88.fix.json et couvert par son propre banc (45 fichiers, 632 "
      + "it verts au dire du correcteur) — non relu ici (un verdict d'ecran ne se rend pas sur une lecture de "
      + "code ni sur un banc qu'on n'a pas fait tourner soi-meme).");

    o.mesure("s88c_bilan", { motif: "confirmation du rouge du 04.09 : les deux navigations rouges etaient des "
      + "faux rouges de sonde (doctrine du correcteur, non touchee ici a l'app) — rejouees CORRECTEMENT, elles "
      + "atteignent leur ecran. L'erreur console MIME (mecanisme skipWaiting) se lit sur console_erreurs du "
      + "rapport SCHIRM (filtre RAHMEN_KONSOLE_ERWARTET) pendant cette meme traversee. L'acte central (bandeau "
      + "de mise a jour pendant un vrai redeploiement) reste hors de portee d'un lauf mesureur — SANS_MESURE, "
      + "comme le 04.09." });
  },
};
