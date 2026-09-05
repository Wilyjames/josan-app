// voie1 (S07-S09) — le squelette BS-KETTE-NORD (Kasten, jours Mo-Fr, 4 lignes
// de personne avec leur Funktion deja choisie) existe deja sur KW37 mais
// AUCUN NOM n'est saisi ("(offen)" partout, 0/0 bestaetigt). Le board affiche
// un RESUME en lecture seule ; il faut D'ABORD OUVRIR le Kasten (clic sur son
// nom) pour faire apparaitre le panneau editable avec les tables .k2-team.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s07-semis-noms-nord",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S07/S08 — semis des noms manquants sur le squelette BS-KETTE-NORD deja pose par une autre voie",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");
    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    if (!navW.ok) return;
    await o.attendre(2500);

    // Ouvre le PREMIER Kasten "BS-KETTE-NORD" du board (clic sur le noeud
    // feuille dont le texte exact est ce nom).
    const ouvert = await page.evaluate(() => {
      const feuilles = [...document.querySelectorAll("*")].filter((el) =>
        el.children.length === 0 && (el.textContent || "").trim() === "BS-KETTE-NORD");
      if (!feuilles.length) return { trouve: false, candidats: 0 };
      feuilles[0].click();
      return { trouve: true, candidats: feuilles.length };
    });
    o.mesure("ouverture_kasten_nord", ouvert);
    await o.attendre(1500);

    const apresOuverture = await page.evaluate(() => ({
      tablesKteam: document.querySelectorAll("table.k2-team").length,
      panneauxK2: document.querySelectorAll(".k2-detail, .bcard.k2").length,
      texteBrut: (document.body.innerText || "").slice(0, 1500),
    }));
    o.mesure("etat_apres_ouverture", apresOuverture);

    const resultat = await page.evaluate(() => {
      const FUNK_NOM = { "100 SI": ["Ali Demir", "Piotr Kowal"], "325 BÜP": ["Marek Nowak"], "150 SA": ["Hasan Yilmaz"] };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const journal = [];
      const clean = (s) => String(s || "").trim();
      const tables = [...document.querySelectorAll("table.k2-team")];
      for (const tbl of tables) {
        let nomKasten = null;
        let cur = tbl;
        for (let i = 0; i < 10 && cur; i++) {
          cur = cur.parentElement;
          if (!cur) break;
          const m = (cur.innerText || "").match(/BS-KETTE-[A-Z]+/);
          if (m) { nomKasten = m[0]; break; }
        }
        if (nomKasten !== "BS-KETTE-NORD") continue;
        const compteur = {};
        const rows = [...tbl.querySelectorAll("tbody tr")];
        for (const row of rows) {
          const funkSel = row.querySelector("select.k2-in.cell");
          const nameInp = row.querySelector("input.k2-in.cell");
          if (!funkSel || !nameInp) continue;
          const funk = funkSel.value;
          const noms = FUNK_NOM[funk];
          if (!noms) { journal.push({ funk, motif: "funktion inconnue" }); continue; }
          compteur[funk] = (compteur[funk] || 0);
          const nom = noms[compteur[funk]];
          compteur[funk]++;
          if (!nom) { journal.push({ funk, motif: "plus de nom prevu" }); continue; }
          if (clean(nameInp.value)) { journal.push({ funk, nom_deja_present: nameInp.value }); continue; }
          setter.call(nameInp, nom);
          nameInp.dispatchEvent(new Event("input", { bubbles: true }));
          nameInp.dispatchEvent(new Event("change", { bubbles: true }));
          nameInp.blur();
          journal.push({ funk, nom_pose: nom, ok: true });
        }
      }
      return { tablesVues: tables.length, journal };
    });
    o.mesure("semis_noms_nord_resultat", resultat);
    await o.attendre(1500);

    const relu = await page.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\n+/g, " | ").slice(0, 4000));
    o.mesure("board_apres_semis", relu);
    o.ok(true, "semis noms termine");
  },
};
