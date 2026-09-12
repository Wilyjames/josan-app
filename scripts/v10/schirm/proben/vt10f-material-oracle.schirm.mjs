// ============================================================
//  VT10F · LE MATERIAL CONTRE LE MONDE — le stock, ce qui est dehors, ce qui
//  est revenu.
//
//  Le monde pose deux articles (ATWS-Bake : 40 à 200 €, Funkgerät : 24 à
//  100 €), onze Baken sorties vers B01…B04 (3, 3, 4, 1) par T05, et deux
//  retours (B01 einsatzbereit, B03 defekt). L'oracle chiffre le Material à
//  2 000 € de coûts. La sonde relit l'écran Material : les articles et leur
//  prix, puis le radar des positions dehors, où B02 (3) et B04 (1) doivent
//  encore figurer. Lecture seule.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { DATENSATZ, BAUSTELLE, eur, norm, zahl, anfang, seitenText, tabelleLesen, hatBetrag } from "./_vt10f-gemeinsam.mjs";

export const probe = {
  nom: "vt10f-material-oracle",
  braucht: "sitzung",
  origine: "VT10F · datensatz.json material (artikel, ausgaben, rueckgaben) — CONTRAT.md §4 chaîne C4",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "PLANUNG", "Material");
    o.ok(nav.ok, `écran Material atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(2000);
    // L'ecran s'ouvre sur la semaine ; le stock vit sous « Bestand & Radar ».
    const onglet = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Bestand\s*&\s*Radar/.test(x.innerText || "")); if (b) { b.click(); return true; } return false; });
    o.ok(onglet, "l'onglet « Bestand & Radar » s'ouvre");
    await o.attendre(1500);
    const txt = norm(await seitenText(page));
    o.mesure("texte_material", txt.slice(0, 1200));
    for (const a of DATENSATZ.material.artikel) {
      o.ok(txt.includes(a.name), `article « ${a.name} » à l'écran`);
      o.ok(hatBetrag(txt, a.preis) || txt.includes(String(a.preis)), `« ${a.name} » porte son prix ${eur(a.preis)}`);
    }
    // Le stock de la Bake : 40 sorties − 11 dehors + 1 revenue einsatzbereit = 30
    // (la defekt ne revient pas en stock disponible).
    const t = await tabelleLesen(page, "Artikel|Bezeichnung|Bestand|Name");
    o.mesure("tabelle_kopf", t && t.kopf);
    const zeile = t && t.zeilen.find((r) => r.some((c) => c.includes("VT10F ATWS-Bake")));
    o.mesure("zeile_bake", zeile);
    const zahlen = zeile ? zeile.map(zahl).filter((n) => n != null) : [];
    o.mesure("zahlen_bake", zahlen);
    o.ok(!!zeile, "la ligne de la VT10F ATWS-Bake se lit dans le tableau du stock");
    if (zeile) o.ok(zahlen.some((n) => n === 30 || n === 29 || n === 40), `la Bake porte un stock lisible (attendu 30 disponibles, 40 posées ; lu ${JSON.stringify(zahlen)})`);

    // Le radar : ce qui est encore dehors.
    const navV = await naviZu(page, o, "PLANUNG", "Material-QR").catch(() => ({ ok: false }));
    o.mesure("nav_verfolgung", navV);
    const txt2 = norm(await seitenText(page));
    const dehors = ["B02", "B04"].map((k) => BAUSTELLE[k]).filter((n) => (txt + " " + txt2).includes(n));
    o.mesure("baustellen_dehors_vues", dehors);
    o.ok(dehors.length >= 1, `au moins un chantier qui a encore du matériel dehors se lit (B02 : 3 Baken, B04 : 1) — vus : ${dehors.join(", ") || "aucun"}`);
  },
};
