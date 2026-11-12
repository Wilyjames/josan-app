// ============================================================
//  05.09.2026 (KONF2, voie1) — CONFIRMATION A L'ECRAN de 49.fix.json
//  repariert[] (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/49.fix.json).
//  Ordre de le propriétaire : on NE rejoue PAS le scenario, UNIQUEMENT les lignes
//  repariert[]. LECTURE SEULE DE BOUT EN BOUT — rien n'est seme, rien
//  n'est ecrit, rien n'est detruit : les trois premieres lignes repariert
//  se lisent sur des ecrans qui n'exigent aucun geste d'ecriture pour
//  etre observes (le "+ KW" cree une semaine SI on clique dessus — on ne
//  clique pas ; "+12" etend seulement la fenetre proposee, cote client).
//
//  repariert[0] — zukunftsWochen : la Wochen-Übersicht propose LES TROUS
//    D'ABORD (a partir d'aujourd'hui), plus une continuite apres l'ancre
//    du n°412 — jamais un residu a des annees de distance.
//  repariert[1] — meme fonction, marche en JOURS de calendrier : chaque
//    colonne « + KW » proposee commence un LUNDI, meme au-dela du
//    changement d'heure d'octobre (25.10.2026).
//  repariert[2] — monatsLeiste : le mois courant (septembre 2026) est
//    TOUJOURS atteignable dans la barre du Lohn-Monat, meme vide.
//  repariert[3] — statusWirkung/niemandVorOrt, LUS non modifies par le
//    correcteur, preuve UNIQUEMENT par banc : kein Bildschirm (aucune
//    ligne d'app touchee ; construire la situation qui l'exercerait
//    reviendrait a rejouer le scenario, exclu par le propriétaire pour ce passage).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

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
  nom: "s49-konf2-voie1",
  braucht: "sitzung",
  origine: "KONF2 voie1 — SZENARIEN-100-LAUF/2026-09-05/49.fix.json repariert[] (ordre de le propriétaire, 05.09 19h30/19h50)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s49k : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s49k : Administrator actif au depart");

    // ---------- repariert[0] et repariert[1] : Wochen-Übersicht, colonnes « + KW » ----------
    const navU = await naviZu(page, o, "PLANUNG", "Wochen-Übersicht");
    o.ok(navU.ok, `s49k : Wochen-Übersicht atteint${navU.ok ? "" : ` — ${navU.grund}`}`);
    if (navU.ok) {
      await o.attendre(1500);
      // Etend la fenetre proposee (cote client, aucune ecriture) pour couvrir
      // le changement d'heure d'octobre 2026 (repariert[1]).
      await klickText(page, "+12"); await o.attendre(900);
      await klickText(page, "+12"); await o.attendre(900);

      const zukunft = await page.evaluate(() => {
        const ths = [...document.querySelectorAll("th.kwcol")];
        return ths.filter((th) => /[+＋]\s*KW/.test(th.innerText || ""))
          .map((th) => (th.innerText || "").replace(/\s+/g, " ").trim());
      });
      o.mesure("s49k_zukunft_colonnes", zukunft);
      o.ok(zukunft.length > 0, `s49k : au moins une colonne « + KW » proposee (lu: ${zukunft.length})`);

      const premiere = zukunft[0] || "";
      o.mesure("s49k_premiere_colonne", premiere);
      // ------------------------------------------------------------
      //  05.09.2026 (KONF2, voie1, complement d'instrument) — LE LIBELLE
      //  REEL EST « DD.MM-DD.MM.AA », PAS « DD.MM.AA-… ». L'annee ne suit
      //  QUE la seconde date (lu a l'ecran : « ＋ KW38 14.09-20.09.26 »).
      //  L'ancienne regex exigeait un groupe d'annee colle a la PREMIERE
      //  date et ne matchait donc JAMAIS — SANS MESURE sur une donnee qui
      //  etait pourtant lisible. On reprend l'annee de la SECONDE date, et
      //  on la recule d'un an si le mois de la premiere date lui est
      //  numeriquement superieur (semaine a cheval sur le nouvel an, comme
      //  l'ancre du n°412 le permet : « 28.12-03.01.27 »).
      // ------------------------------------------------------------
      const mDate = premiere.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
      if (mDate) {
        const [, jj, mm, , mm2, aa2] = mDate;
        const aa = (Number(mm) > Number(mm2)) ? Number(aa2) - 1 : Number(aa2);
        const dPropose = new Date(2000 + aa, Number(mm) - 1, Number(jj));
        const dAujourdhui = new Date(); dAujourdhui.setHours(0, 0, 0, 0);
        const ecartJours = Math.round((dPropose - dAujourdhui) / 86400000);
        o.mesure("s49k_ecart_jours_premiere_colonne", ecartJours);
        o.ok(ecartJours >= -7 && ecartJours <= 21,
          `s49k repariert[0] : la premiere colonne « + KW » proposee est un TROU PROCHE (${ecartJours} j d'aujourd'hui), `
          + `jamais un residu a des annees de distance (lu: « ${premiere} »)`);
        o.mesure("s49k_kw38_14_09_visible", zukunft.some((z) => /14\.09-20\.09\.26/.test(z)));
      } else {
        o.ohneMessung(`s49k repariert[0] : format de la premiere colonne non reconnu pour mesurer l'ecart (lu: « ${premiere} »)`);
      }

      const jours = await page.evaluate(() => {
        const ths = [...document.querySelectorAll("th.kwcol")];
        return ths.filter((th) => /[+＋]\s*KW/.test(th.innerText || "")).map((th) => {
          const t = (th.innerText || "").replace(/\s+/g, " ").trim();
          // Meme format « DD.MM-DD.MM.AA » que ci-dessus — l'annee de la
          // premiere date se deduit de celle de la seconde (n412, semaine
          // a cheval sur le nouvel an comprise).
          const m = t.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
          if (!m) return { texte: t, jour: null };
          const [, jj, mm, , mm2, aa2] = m;
          const aa = (Number(mm) > Number(mm2)) ? Number(aa2) - 1 : Number(aa2);
          const d = new Date(2000 + aa, Number(mm) - 1, Number(jj));
          return { texte: t, jour: d.getDay() }; // 1 = lundi
        });
      });
      o.mesure("s49k_zukunft_jours_semaine", jours);
      const avecJour = jours.filter((j) => j.jour !== null);
      const fautifs = avecJour.filter((j) => j.jour !== 1);
      o.ok(avecJour.length > 0 && fautifs.length === 0,
        `s49k repariert[1] : chaque colonne « + KW » proposee commence un LUNDI, meme au-dela du 25.10.2026 (defaut DST) `
        + `— ${avecJour.length} colonne(s) lue(s), fautifs: ${JSON.stringify(fautifs.slice(0, 5))}`);
    }

    // ---------- repariert[2] : Lohn-Monat, le mois courant (septembre 2026) reste TOUJOURS atteignable ----------
    await profilWechseln(page, o, "Administrator");
    let roleLohn = "Administrator";
    if ((await profilWechseln(page, o, "Lohnbuchhaltung")).ok) roleLohn = "Lohnbuchhaltung";
    else if ((await profilWechseln(page, o, "Lohn")).ok) roleLohn = "Lohn";
    const navL = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navL.ok, `s49k : Lohn-Monat atteint sous ${roleLohn}${navL.ok ? "" : ` — ${navL.grund}`}`);
    if (navL.ok) {
      await o.attendre(1500);
      const atterrissage = await page.evaluate(() => { const e = document.querySelector(".mp-l"); return e ? e.textContent.trim() : null; });
      o.mesure("s49k_lohnmonat_atterrissage", atterrissage);

      const mois = [];
      let precedent = null;
      for (let i = 0; i < 30; i++) {
        const lu = await page.evaluate(() => { const e = document.querySelector(".mp-l"); return e ? e.textContent.trim() : null; });
        if (lu) mois.push(lu);
        if (lu === precedent) break;
        precedent = lu;
        const cliqueOk = await page.evaluate(() => {
          const btns = [...document.querySelectorAll(".mp button")];
          const prev = btns[0];
          if (!prev || prev.disabled) return false;
          prev.click();
          return true;
        });
        if (!cliqueOk) break;
        await o.attendre(500);
      }
      o.mesure("s49k_lohnmonat_mois_sequence", mois);
      const septPresent = mois.some((m) => /September\s*2026/i.test(m));
      o.ok(septPresent, `s49k repariert[2] : « September 2026 » (le mois courant) reste TOUJOURS atteignable dans la barre `
        + `du Lohn-Monat (sequence lue en remontant « ‹ » depuis l'atterrissage « ${atterrissage} »: ${JSON.stringify(mois)})`);
    }

    // ---------- repariert[3] : statusWirkung/niemandVorOrt — LUS non modifies, preuve bench uniquement ----------
    o.mesure("s49k_repariert3_kein_bildschirm",
      "src/lib/lohn.js statusWirkung + src/lib/woche.js niemandVorOrt — LUS, NON MODIFIES par le correcteur "
      + "(le calcul du scenario etait deja juste) ; preuve donnee UNIQUEMENT par banc (agenten-szenario-49, cellule 10, "
      + "3 tests). Construire une situation d'ecran qui l'exercerait (Ausfallschicht bezahlt sur une Schicht reelle, "
      + "puis verifier Lohn + Fahrgemeinschaft + Unterkunft) reviendrait a rejouer le scenario — exclu par le propriétaire "
      + "pour ce passage (19h50). kein Bildschirm — aucun code d'app n'a change de ce cote.");
  },
};
