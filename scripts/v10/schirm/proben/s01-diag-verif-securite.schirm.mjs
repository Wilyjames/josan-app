// ============================================================
//  05.09.2026 — voie1 · VERIFICATION DE SECURITE apres un clic
//  "Löschen" incertain (nettoyage du marqueur P-KETTE-DIAG-SUPPR a
//  peut-etre touche le mauvais bouton). AUCUN CLIC ICI — lecture seule :
//  (1) localise EXACTEMENT ou vit le texte P-KETTE-DIAG-SUPPR dans le
//  DOM ; (2) dump le roster complet Stammdaten (nom + etat Konto) pour
//  comparaison avec le roster capture avant l'incident.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s01-diag-verif-securite",
  braucht: "sitzung",
  origine: "verification de securite — aucune ecriture, localise le marqueur et compare le roster",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");
    const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(nav.ok, `ecran Stammdaten atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1800);

    const localisation = await page.evaluate(() => {
      const marker = "P-KETTE-DIAG-SUPPR";
      const out = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
      let n;
      while ((n = walker.nextNode())) {
        const direct = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.includes(marker));
        if (direct || (n.tagName === "INPUT" && (n.value || "").includes(marker))) {
          out.push({ tag: n.tagName, classe: String(n.className || "").slice(0, 60), value: n.value || null, texte: (n.innerText || "").slice(0, 80) });
        }
      }
      return out.slice(0, 15);
    });
    o.mesure("securite_localisation_marqueur", localisation);

    const roster = await page.evaluate(() => {
      const rows = [...document.querySelectorAll(".tbl.tbl-karten tbody tr")];
      return rows.map((r) => {
        const nameInp = r.querySelector('input.inp.cell');
        const kontoCell = r.querySelector('td:last-child, td[data-lbl]');
        return {
          nom: nameInp ? nameInp.value : (r.innerText || "").slice(0, 40),
          kontoTexte: (r.innerText || "").includes("Aktiv") ? "Aktiv" : ((r.innerText || "").includes("Eingel") ? "Eingel" : ((r.innerText||"").includes("⛔")?"DEAKTIVIERT":"—")),
        };
      });
    });
    o.mesure("securite_roster_total_lignes", roster.length);
    o.mesure("securite_roster", roster);
  },
};
