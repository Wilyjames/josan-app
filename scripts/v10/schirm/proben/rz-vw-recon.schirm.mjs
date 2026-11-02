// ============================================================
//  VT2609 · SONDE DE RECONNAISSANCE (jetable) — la Verwaltung.
//  Elle n'écrit RIEN : elle ouvre les écrans du groupe « PERSONAL &
//  KOSTEN » sous le profil verwaltung et rend leur texte, pour que les
//  gestes libres soient écrits sur ce que l'écran porte vraiment.
//  11.09.2026, voie des gestes libres Verwaltung / Fuhrpark.
// ============================================================
import { gestenLesen, warten, texte } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu, eintraege, groupes } from "./_a9-navi.mjs";

export const probe = {
  nom: "rz-vw-recon",
  braucht: "sitzung",
  origine: "VT2609 · reconnaissance des écrans de la Verwaltung",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) return;
    o.mesure("uhr_page", await page.evaluate(() => new Date().toISOString()));
    o.mesure("groupes", await groupes(page));
    o.mesure("entrees", await eintraege(page));

    const cibles = (gestenLesen()[0] || {}).params || {};
    const ecrans = cibles.ecrans || [
      ["PERSONAL & KOSTEN", "Dokumente & Befähigungen"],
      ["PERSONAL & KOSTEN", "Urlaub"],
      ["PERSONAL & KOSTEN", "Kosten"],
      ["PERSONAL & KOSTEN", "PSA & Kleidung"],
      ["PERSONAL & KOSTEN", "Medizin. Unterlagen"],
    ];
    for (const [grp, eintrag] of ecrans) {
      const nav = await naviZu(page, o, grp, eintrag);
      await warten(1800);
      const t = await texte(page);
      o.mesure(`ecran:${eintrag}`, { nav_ok: nav.ok, aktiv: nav.aktiv || null, grund: nav.grund || null, texte: t.slice(0, 4000) });
      o.ok(true, `${eintrag} lu (${t.length} signes)`);
    }
  },
};
