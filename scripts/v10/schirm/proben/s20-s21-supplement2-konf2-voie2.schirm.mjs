// ============================================================
//  05.09.2026 (soir) — voie2, KONF2, DEUXIEME COMPLEMENT.
//   (A) S20 L2 — le premier passage a lu la barre des mois via
//       VERWALTUNG > "Lohn-Monat" (menu direct) : App.jsx l.2777 montre
//       que ce chemin rend <LohnMonatView>, PAS LohnBereich.jsx — le
//       fichier que S20.fix.json modifie (MonatTab, div.mp). Meme classes
//       .mp/.mp-l par coincidence, MAUVAIS composant : fuehrtZu/schluessel
//       lus null la-bas ne prouvent RIEN sur ce repariert. Ce complement
//       lit la barre au BON endroit : VERWALTUNG > Lohn (automatisch),
//       onglet Lohn-Monat.
//   (B) S21 L3 — le complement precedent a atteint l'onglet Medizinisch
//       mais n'a trouve NI select NI bouton : la vue d'ACCUEIL de cet
//       onglet est une liste/synthese, pas le formulaire de depot — il
//       manquait le clic sur le bouton d'ajout. Ce complement le cherche
//       et le clique avant de relire l'etat de repos du formulaire.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export const probe = {
  nom: "s20-s21-supplement2-konf2-voie2",
  braucht: "sitzung",
  origine: "complement 2 KONF2 voie2 — bon composant Lohn-Monat (S20 L2) + bouton d'ajout Medizinisch (S21 L3)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `SUPP2 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "SUPP2 : role Administrator actif");

    // ---- (A) S20 L2 — LE BON ECRAN : Lohn (automatisch) > onglet Lohn-Monat.
    const navLa = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(navLa.ok, `SUPP2-S20 : VERWALTUNG > Lohn (automatisch) atteint${navLa.ok ? "" : ` — ${navLa.grund}`}`);
    if (navLa.ok) {
      await o.attendre(2000);
      let clicOnglet = await klickText(page, "Lohn-Monat");
      if (!clicOnglet) { await o.attendre(1000); clicOnglet = await klickText(page, "Lohn-Monat"); }
      o.ok(clicOnglet, `SUPP2-S20 : onglet « Lohn-Monat » (dans Lohn (automatisch)) atteint (clic: ${clicOnglet})`);
      await o.attendre(2000);
      const barre = await page.evaluate(() => {
        const mp = document.querySelector(".mp");
        if (!mp) return null;
        const lab = mp.querySelector(".mp-l");
        const fl = [...mp.querySelectorAll("button")].map((b) => ({
          pfeil: (b.innerText || "").trim(),
          ariaLabel: b.getAttribute("aria-label"),
          title: b.getAttribute("title"),
          gesperrt: !!b.disabled,
        }));
        return {
          gewaehlt: lab ? (lab.innerText || "").trim() : null,
          titleAttr: lab ? lab.getAttribute("title") : null,
          fleches: fl,
        };
      });
      o.mesure("supp2_s20_barre_bon_ecran", barre);
      o.ok(!!barre, `SUPP2-S20 : la barre .mp/.mp-l existe sur LE BON ecran (Lohn (automatisch) > Lohn-Monat) — lu: ${JSON.stringify(barre)}`);
      if (barre) {
        o.ok(!!barre.titleAttr, `SUPP2-S20 : le libelle du mois choisi porte sa CLE en title (lu: « ${barre.titleAttr} »)`);
        const flechesNommees = barre.fleches.filter((f) => f.ariaLabel || f.title);
        o.ok(flechesNommees.length > 0, `SUPP2-S20 : au moins une fleche porte un aria-label/title nommant le mois qu'elle mene (lu: ${JSON.stringify(barre.fleches)})`);
      }
      await page.screenshot({ path: "s20-supp2-lohn-monat-bon-ecran.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // ---- (B) S21 L3 — Medizinisch : cliquer le bouton d'ajout AVANT de lire.
    const rVw = await klickText(page, "Profil wechseln") ? (await (async () => { await o.attendre(1000); return klickText(page, "Verwaltung"); })()) : false;
    await o.attendre(1500);
    o.ok(rVw, `SUPP2-S21 : role Verwaltung actif (${rVw})`);
    if (rVw) {
      const navMed = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
      o.ok(navMed.ok, `SUPP2-S21 : ecran Medizinisch atteint${navMed.ok ? "" : ` — ${navMed.grund}`}`);
      if (navMed.ok) {
        await o.attendre(1800);
        const boutonsAvant = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 300));
        o.mesure("supp2_s21_boutons_medizinisch_avant", boutonsAvant);
        const boutonAjout = boutonsAvant.find((b) => /\+ ?dokument|dokument hinzu|neues dokument|hinzufügen/i.test(b));
        o.mesure("supp2_s21_bouton_ajout_medizinisch", boutonAjout || null);
        if (boutonAjout) {
          await klickText(page, boutonAjout);
          await o.attendre(1200);
        }
        const etatMed = await page.evaluate(() => {
          const selects = [...document.querySelectorAll("select")];
          const selMa = selects.find((s) => [...s.options].some((o2) => /wählen/i.test(o2.textContent || "")) && [...s.options].some((o2) => /Popa|Kılıç|Wójcik|Barbu|Frei|Demir/i.test(o2.textContent || "")));
          const selTyp = selects.find((s) => s !== selMa && [...s.options].some((o2) => /wählen/i.test(o2.textContent || "")));
          const boutons = [...document.querySelectorAll("button")];
          const btn = boutons.find((b) => /^speichern$/i.test((b.innerText || "").trim()));
          return {
            nSelects: selects.length,
            selMaTrouve: !!selMa, selMaValeur: selMa ? selMa.value : null,
            selTypTrouve: !!selTyp, selTypValeur: selTyp ? selTyp.value : null,
            boutonTrouve: !!btn, boutonDisabled: btn ? btn.disabled : null,
            boutonsVus: boutons.map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 40),
          };
        });
        o.mesure("supp2_s21_medizinisch_etat_apres_ajout", etatMed);
        o.ok(etatMed.selMaTrouve && etatMed.selMaValeur === "" && etatMed.selTypTrouve && etatMed.selTypValeur === "",
          `SUPP2-S21 : formulaire Medizinisch (apres clic ajout) — les deux selecteurs partent vides (lu: ${JSON.stringify(etatMed)})`);
        o.ok(etatMed.boutonTrouve && etatMed.boutonDisabled === true,
          `SUPP2-S21 : bouton Speichern (Medizinisch) FERME tant que les deux champs manquent (lu: disabled=${etatMed.boutonDisabled})`);
        await page.screenshot({ path: "s21-supp2-medizinisch-formulaire.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      }
    }
  },
};
