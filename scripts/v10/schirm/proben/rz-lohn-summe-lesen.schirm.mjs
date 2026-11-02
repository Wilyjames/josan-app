// ============================================================
//  VT2609 · SONDE DE LECTURE rz-lohn-summe-lesen — profil lohn. N'ECRIT RIEN.
//
//  13.09.2026. ELLE TRANCHE UNE QUESTION LAISSEE OUVERTE. Le befund du 11.09
//  sur « Rentabilität je Baustelle » constate que la colonne LOHN vaut 0,00 €
//  pour les sept chantiers alors que l'Erlös tombe au centime, et nomme DEUX
//  causes possibles sans pouvoir choisir :
//   (a) la chaine de la paie n'a pas assez avance dans la campagne ;
//   (b) la rentabilite n'interroge pas la paie du tout — ce qui serait de
//       classe A, une marge de 79 % annoncee a la direction sur un chantier
//       dont la main d'oeuvre n'est pas comptee.
//
//  LE DEPARTAGE EST SIMPLE, et c'est celui que le vorschlag demandait : si le
//  LOHN-MONAT porte des montants, la paie EXISTE et c'est la rentabilite qui
//  l'ignore (b). S'il est vide lui aussi, la paie n'a pas ete calculee (a) et
//  la rentabilite dit la verite d'un monde incomplet.
//
//  Elle lit les deux mois qui portent la campagne (septembre, puis octobre),
//  sur `.content` en entier — jamais `document.body` tronque, c'est la faute
//  deja payee le meme jour sur rz-frei-lohn.
// ============================================================
import { warten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { monatSuchenNachLabel } from "../lohn-monat-suchen.mjs";

const tab = (page, label) => page.evaluate((l) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = [...document.querySelectorAll(".seg2 button")].find((x) => nu(x.innerText) === l);
  if (!b) return false; b.click(); return true;
}, label);
const oAdapte = (o) => ({ ...o, attendre: (ms) => new Promise((r) => setTimeout(r, ms)) });

export const probe = {
  nom: "rz-lohn-summe-lesen",
  braucht: "sitzung",
  origine: "VT2609 · departage du befund « la colonne Lohn de la rentabilite est a zero »",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) { o.ok(false, "session absente"); return; }
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `ecran Lohn atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await warten(1800);

    // 08.10.2026, audit du lot 5 : les deux mois étaient écrits en dur
    // (septembre et octobre, ceux du LAUF 2). Le LAUF 3 joue novembre et
    // décembre : la sonde aurait départagé la question sur des mois que le
    // lauf ne touche pas. Les mois se lisent dans le monde (datensatz.json,
    // `periode.monate`), au libellé de la barre (« November 2026 »).
    const monate = ((DATENSATZ.periode || {}).monate || ["2026-09", "2026-10"]).map((k) => {
      const [jj, mm] = String(k).split("-").map(Number);
      const label = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(new Date(Date.UTC(jj, mm - 1, 1)));
      return [label, new RegExp(label, "i")];
    });
    for (const [label, rx] of monate) {
      await tab(page, "Lohn-Monat"); await warten(900);
      const trouve = await monatSuchenNachLabel(page, oAdapte(o), rx);
      o.mesure(`mois_${label}_trouve`, trouve && trouve.trouve);
      if (!trouve || !trouve.trouve) { o.ok(false, `${label} introuvable dans le selecteur`); continue; }
      await tab(page, "Lohn-Monat"); await warten(2000);

      const vu = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const el = document.querySelector(".content") || document.body;
        const txt = n(el.innerText);
        const lignes = [...document.querySelectorAll("tr.lm-row")].map((tr) =>
          [...tr.querySelectorAll("td")].map((td) => n(td.innerText)));
        // tous les montants de la page, pour voir si la paie chiffre quoi que ce soit
        const montants = (txt.match(/\d[\d.]*,\d{2}\s*€/g) || []).slice(0, 40);
        return { nbLignes: lignes.length, lignes: lignes.slice(0, 4), montants, extrait: txt.slice(0, 400) };
      });
      o.mesure(`mois_${label}`, vu);
      const nonNuls = (vu.montants || []).filter((m) => !/^0+,00/.test(m));
      o.ok(true, `${label} : ${vu.nbLignes} ligne(s) de paie, ${vu.montants.length} montant(s) lus, dont ${nonNuls.length} non nul(s)`);
    }
  },
};
