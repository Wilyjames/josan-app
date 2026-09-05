// ============================================================
//  05.09.2026 — DIAGNOSTIC LECTURE SEULE : combien de lignes Mitarbeiter
//  portent encore le nom par defaut, apres les deux passages rates de
//  s41-jouer (avant sa correction). Aucune ecriture ici.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const MA_TABLE_JS = `(() => {
  const titre = [...document.querySelectorAll(".sec-t")].find((e) => /^MITARBEITER\\s*\\(/.test((e.textContent||"").trim()));
  const sec = titre && titre.closest("section.sec");
  return sec ? sec.querySelector("table.tbl") : null;
})()`;

export const probe = {
  nom: "s41-diag-stammdaten",
  braucht: "sitzung",
  origine: "diagnostic lecture seule apres s41-jouer",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran VERWALTUNG > Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (!navStamm.ok) return;
    await o.attendre(1500);
    const diag = await page.evaluate((sel) => {
      const t = eval(sel);
      if (!t) return null;
      const rows = [...t.querySelectorAll("tbody tr")];
      const noms = rows.map((r) => { const i = r.querySelector("td input.inp.cell"); return i ? i.value : null; });
      return { total: rows.length, noms };
    }, MA_TABLE_JS);
    o.mesure("s41_diag_stammdaten_lignes", diag);
    o.ok(!!diag, "s41 diag : la table Mitarbeiter est lisible");
  },
};
