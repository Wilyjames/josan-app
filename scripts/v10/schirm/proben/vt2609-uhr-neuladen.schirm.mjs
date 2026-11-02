// ============================================================
//  VT2609 · LAUF 3 · L'HORLOGE SURVIT AU RECHARGEMENT ET PASSE LE MOIS.
//  (Concept docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §3, 08.10.2026.)
//
//  La sonde vt2609-uhr prouve l'horloge sur UNE page. Le lauf 3 recharge :
//  mise à jour automatique de l'app, adresse dans le chemin, Retour. Celle-ci
//  pose l'heure à 23:59:30 le 30.11 (veille du changement de mois du lauf),
//  recharge, relit, puis attend que minuit passe dans la page.
//  Lecture seule : aucun clic, aucune écriture.
//    JOSAN_V10_UHR=2026-11-26T06:00:00+01:00 node scripts/v10/schirm/schirm.mjs --url <staging> --profil <profil> --filtre vt2609-uhr-neuladen
// ============================================================
import { anfang, sitzungsLage } from "./_vt2609-gemeinsam.mjs";

// AUDIT 8, 08.10.2026 : « la session survit » se lisait au seul `.side-nav`.
// Deux maisons vivantes n'en ont pas : la coquille du Mitarbeiter (`.maapp`,
// `nav.tabbar`, App.jsx) et la porte « Profil wählen » qu'un compte à
// plusieurs profils retrouve après un rechargement. Toutes deux sont une
// session VIVANTE ; les lire comme une perte faisait un faux rouge. L'état se
// nomme par la grille de la page de garde (`sitzungsLage`, lecture seule,
// aucun clic), la même que `nachDemNeuladen`.
const LEBENDIG = ["angemeldet", "profilwahl", "angemeldet_ma", "ma_ohne_akte"];

const VEILLE = "2026-11-30T23:59:30+01:00";

export const probe = {
  nom: "vt2609-uhr-neuladen",
  braucht: "sitzung",
  origine: "VT2609 · LAUF 3 · horloge de test après rechargement et au changement de mois (concept du 08.10.2026 §3)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const avant = await page.evaluate((v) => { window.__josanUhr.setzen(v); return new Date().toISOString(); }, VEILLE);
    o.mesure("avant_rechargement", avant);
    o.ok(Math.abs(new Date(avant).getTime() - new Date(VEILLE).getTime()) < 5000, `l'heure est posée au 30.11 23:59:30 (lu ${avant})`);

    await page.reload({ waitUntil: "domcontentloaded" });
    // 08.10.2026 — la barre latérale de la maison est `.side-nav` (le même
    // témoin que _vt2609-gemeinsam.mjs). La première version cherchait
    // « nav, aside, .side » et lisait un faux rouge sur une session vivante.
    const t0 = Date.now();
    let lage = null;
    while (Date.now() - t0 < 60000) {
      lage = await sitzungsLage(page).catch(() => null);
      if (lage && (LEBENDIG.includes(lage.zustand) || lage.zustand === "anmeldeformular")) break;
      await o.attendre(1000);
    }
    o.mesure("barre_apres_ms", Date.now() - t0);
    o.mesure("zustand_apres_rechargement", lage ? { zustand: lage.zustand, titel: lage.titel } : null);
    const apres = await page.evaluate(() => ({
      da: !!window.__josanUhr, iso: new Date().toISOString(),
      angemeldet: !!document.querySelector(".side-nav"),
      anmeldeformular: !!document.querySelector("input[type=password]"),
      abgelaufen: (document.body.innerText || "").indexOf("Sitzung ist abgelaufen") >= 0,
      pfad: location.pathname,
    }));
    o.mesure("apres_rechargement", apres);
    o.ok(apres.da, "l'horloge est réinstallée après le rechargement");
    const ecart = new Date(apres.iso).getTime() - new Date(VEILLE).getTime();
    o.ok(ecart >= 0 && ecart < 90000, `après rechargement l heure continue depuis le 30.11 23:59:30, sans revenir au temps réel (lu ${apres.iso})`);
    const vivante = !!lage && LEBENDIG.includes(lage.zustand);
    o.ok(vivante && !apres.abgelaufen && !apres.anmeldeformular, `la session survit au rechargement sous l horloge feinte (état « ${lage ? lage.zustand : "illisible"} », barre .side-nav ${apres.angemeldet ? "présente" : "absente"}, aucun formulaire de connexion)`);

    await o.attendre(45000);
    const minuit = await page.evaluate(() => {
      const d = new Date();
      return { iso: d.toISOString(), tag: d.getDate(), monat: d.getMonth() + 1, jahr: d.getFullYear(),
        token: performance.getEntriesByType("resource").filter((r) => r.name.indexOf("/auth/v1/token") >= 0).length };
    });
    o.mesure("apres_minuit", minuit);
    o.ok(minuit.jahr === 2026 && minuit.monat === 12 && minuit.tag === 1, `minuit est passé dans la page : le 01.12.2026 en heure locale (lu ${minuit.iso})`);
    o.ok(minuit.token <= 2, `au plus 2 rafraîchissements du jeton depuis le rechargement (lu ${minuit.token})`);
  },
};
