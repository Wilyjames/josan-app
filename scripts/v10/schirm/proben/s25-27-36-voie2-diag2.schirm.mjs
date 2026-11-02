import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton absent" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

export const probe = {
  nom: "s25-27-36-voie2-diag2",
  braucht: "sitzung",
  origine: "diagnostic precis voie2 — lignes Konto Barbu/Demir + etat Antraege",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    const navU = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
    o.ok(navU.ok, "Urlaub-Verwaltung atteint");
    if (navU.ok) {
      await o.attendre(1500);
      const lignes = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const trouve = (frag) => {
          const r = rows.find((tr) => (tr.innerText || "").includes(frag));
          return r ? (r.innerText || "").replace(/\s+/g, " ") : null;
        };
        return { barbu: trouve("Barbu"), demir: trouve("Yusuf Demir"), total_lignes: rows.length };
      });
      o.mesure("diag2_ligne_barbu", lignes.barbu);
      o.mesure("diag2_ligne_demir", lignes.demir);
      o.mesure("diag2_total_lignes_table", lignes.total_lignes);
    }

    const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navA.ok, "Anträge atteint");
    if (navA.ok) {
      await o.attendre(1500);
      const rows = await page.evaluate(() => [...document.querySelectorAll(".antrag-row")]
        .map((r) => (r.innerText || "").replace(/\s+/g, " "))
        .filter((t) => /Barbu|Kılıç|Kilic/i.test(t)));
      o.mesure("diag2_antrag_rows_pertinentes", rows);
      const sections = await page.evaluate(() => [...document.querySelectorAll(".sec")]
        .map((s) => (s.querySelector("h2,h3,.sec-t,.sec-titel") || {}).innerText || null).filter(Boolean));
      o.mesure("diag2_sections_titres", sections.slice(0, 15));
    }

    const rE = await profilWechseln(page, o, "Einsatzleitung");
    o.mesure("diag2_role_einsatzleitung", rE);
    if (rE.ok) {
      const navU2 = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
      o.mesure("diag2_einsatzleiter_voit_urlaub_menu", navU2.ok);
    }
  },
};
