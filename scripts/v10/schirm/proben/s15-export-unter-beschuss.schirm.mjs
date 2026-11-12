// ============================================================
//  05.09.2026 — voie1, lot S13-S15 · S15 « Export unter Beschuss:
//  Loeschung, Konkurrenz, Sprache » (SZENARIEN-100-TERRAIN.md l.638).
//
//  CE QUE CETTE SONDE NE FAIT JAMAIS, ET POURQUOI :
//   · aucune suppression d'un Mitarbeiter REEL (66 reels) — la doctrine
//     du lot interdit d'utiliser un des 66/44/24 comme acteur d'une
//     ecriture ; supprimer un P-KETTE fictif POUR DE VRAI aurait exige
//     de le semer d'abord (formulaire complet Vertragsart/Fixgehalt/
//     Baustelle), hors du temps imparti a ce lot de trois scenarios —
//     la cascade de suppression est donc marquee « non lue », jamais
//     SANS_MESURE ;
//   · Demo-Modus : la Globale Demo est INTERDITE (le propriétaire, 04.09) — cet
//     acte est marque « non jouee : geste global » ;
//   · retrait reel du droit `lohn.export` sur le compte p-rolle-lohn
//     PARTAGE entre les 5 voies (doctrine : ne pas rendre le sol commun
//     indisponible aux voisins) — marque « non jouee : geste partage
//     inter-voies », teste seulement la PRESENCE de l'ecran de droits.
//  Elle JOUE reellement : le double tirage DATEV Baustelle (identite au
//  centime, bord explicite du scenario) et la lecture structurelle de
//  Datencenter (statut « entfernt », historique) et des Schreibrechte.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    for (let i = 0; i < 10; i++) {
      await o.attendre(600);
      const ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      if (ok) return true;
    }
    return false;
  };
  return (await geste()) || (await geste());
}

const liesToast = (page) => page.evaluate(() => {
  const ts = [...document.querySelectorAll(".toast")];
  const t = ts[ts.length - 1];
  return t ? { texte: t.innerText, type: t.className, quand: Date.now() } : null;
});

const liesLohnRecap = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const sum = s.querySelector("tr.st-sum");
  return sum ? [...sum.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
});

export const probe = {
  nom: "s15-export-unter-beschuss",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md l.638 — S15 (lot S13-S15, voie1)",
  joue: async (page, o) => {
    const akte = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante au depart${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s15_akte", akte); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // ---- Acte 1 : deux tirages DATEV Baustelle, comparaison au centime ----
    const navL = await naviLohnAutomatisch(page, o);
    let recapAvant = null, recapApres = null, toast1 = null, toast2 = null;
    if (navL) {
      await o.attendre(1200);
      recapAvant = await liesLohnRecap(page);
      const btnDatev = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        const b = s && [...s.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "DATEV");
        if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      await o.attendre(1500);
      toast1 = await liesToast(page);
      await page.screenshot({ path: "s15-01-1er-tirage.jpeg" });
      // 2e tirage, immediatement apres (le bord "concurrence" du scenario)
      await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        const b = s && [...s.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "DATEV");
        if (b) b.click();
      });
      await o.attendre(1500);
      toast2 = await liesToast(page);
      recapApres = await liesLohnRecap(page);
      await page.screenshot({ path: "s15-02-2e-tirage.jpeg" });
      o.mesure("s15_datev_bouton_trouve", btnDatev);
    }
    const recapIdentique = recapAvant && recapApres && JSON.stringify(recapAvant) === JSON.stringify(recapApres);
    o.mesure("s15_recap_avant", recapAvant);
    o.mesure("s15_recap_apres", recapApres);
    o.mesure("s15_toast1", toast1);
    o.mesure("s15_toast2", toast2);
    o.ok(!!(toast1 && toast2), "les deux tirages DATEV produisent chacun un toast de confirmation");
    akte.push({
      akt: "master (Administrator) declenche DEUX tirages DATEV Baustelle consecutifs sur le mois reel courant et compare la ligne Summe du module avant/apres",
      bildschirm: navL ? "LOHN-MONAT — AUTOMATISCH" : "ecran non atteint",
      knopf: "DATEV (Baustelle)",
      gelesen: `tirage 1 : ${JSON.stringify(toast1)} · tirage 2 : ${JSON.stringify(toast2)} · Summe identique avant/apres : ${!!recapIdentique} (avant=${JSON.stringify(recapAvant)}, apres=${JSON.stringify(recapApres)})`,
      verdikt: (toast1 && toast2 && recapIdentique) ? "VERT — deux tirages, toasts distincts, aucune donnee du module deplacee entre les deux (aucun ecrasement visible du cote de l'ecran)" : "ROUGE — un des deux tirages n'a pas produit de toast, ou le recapitulatif du module a change entre les deux tirages sans action de saisie",
    });

    // ---- Acte 2 : Datencenter — structure du statut « entfernt » ----
    const navD = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    let entferntStructure = null;
    if (navD.ok) {
      await o.attendre(1500);
      entferntStructure = await page.evaluate(() => {
        const corps = document.body.innerText || "";
        const boutons = [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean);
        return {
          mot_entfernt_present: /entfernt/i.test(corps),
          bouton_entfernen: boutons.filter((b) => /entfernen/i.test(b)).slice(0, 5),
          compteur_mitarbeiter: (corps.match(/MITARBEITER\s*\((\d+)\)/i) || [])[1] || null,
        };
      });
      await page.screenshot({ path: "s15-03-datencenter.jpeg" });
    }
    o.mesure("s15_datencenter_structure", entferntStructure);
    akte.push({
      akt: "master navigue VERWALTUNG > Stammdaten (Datencenter), lit la structure du statut « entfernt » et le bouton de retrait (aucun clic — aucun Mitarbeiter reel n'est touche)",
      bildschirm: navD.ok ? "STAMMDATEN / DATENCENTER" : "ecran non atteint",
      knopf: entferntStructure ? JSON.stringify(entferntStructure.bouton_entfernen) : "n/a",
      gelesen: entferntStructure ? `mot « entfernt » present a l'ecran : ${entferntStructure.mot_entfernt_present} · MITARBEITER (${entferntStructure.compteur_mitarbeiter})` : "ecran non atteint",
      verdikt: navD.ok ? "INFO — lecture structurelle seule ; la cascade reelle (suppression, historique conserve, session morte) n'a pas ete jouee (non lue : temps insuffisant pour semer un P-KETTE-S15 complet)" : "ROUGE — ecran_manquant",
    });

    // ---- Acte 3 : Schreibrechte — presence de l'ecran de retrait de droit ----
    let rechteStructure = null;
    if (navD.ok) {
      const corps2 = await page.evaluate(() => (document.body.innerText || ""));
      rechteStructure = {
        schreibrechte_present: /SCHREIBRECHTE/i.test(corps2),
        disposition_zugaenge_present: /DISPOSITION-ZUG/i.test(corps2),
      };
    }
    o.mesure("s15_rechte_structure", rechteStructure);
    akte.push({
      akt: "master constate, sur le meme ecran Stammdaten, la presence des sections SCHREIBRECHTE et DISPOSITION-ZUGÄNGE (retrait de droit) — AUCUN droit reel n'est retire (compte partage inter-voies)",
      bildschirm: navD.ok ? "STAMMDATEN" : "ecran non atteint",
      knopf: "aucun (lecture seule, geste partage inter-voies non joue)",
      gelesen: rechteStructure ? JSON.stringify(rechteStructure) : "n/a",
      verdikt: (rechteStructure && rechteStructure.schreibrechte_present) ? "VERT (structure presente)" : "ROUGE — section SCHREIBRECHTE absente",
    });

    // ---- Acte 4 : Demo-Modus — presence seule, jamais entre (interdiction de le propriétaire 04.09) ----
    let demoPresent = null;
    if (navD.ok) {
      demoPresent = await page.evaluate(() => /DEMO-MODUS/i.test(document.body.innerText || ""));
    }
    o.mesure("s15_demo_modus_present", demoPresent);
    akte.push({
      akt: "master constate la presence de la section DEMO-MODUS sans jamais y entrer (Globale Demo INTERDITE — le propriétaire, 04.09)",
      bildschirm: navD.ok ? "STAMMDATEN" : "ecran non atteint",
      knopf: "n/a — non jouee : geste global (Demo-Modus interdit)",
      gelesen: `section visible : ${demoPresent}`,
      verdikt: "non jouee : geste global",
    });

    o.mesure("s15_akte", akte);
  },
};
