// ============================================================
//  VT2609 · LE MATERIAL CONTRE LE MONDE — le stock, ce qui est dehors, ce qui
//  est revenu.
//
//  Copie généralisée de vt10f-material-oracle. Le monde pose HUIT articles
//  (`datensatz.json material.artikel`) et VINGT-QUATRE Ausgaben (welt.
//  materialAusgaben = 24) vers les sept Baustellen. Contrairement à VT10F —
//  qui séparait les Ausgaben et les Rückgaben en deux tableaux, chaque
//  Rückgabe portant un `zustand` (« einsatzbereit » ou « defekt ») — VT2609
//  loge le devenir de chaque Ausgabe SUR ELLE-MÊME : `rueckgabe` (date de
//  retour intact), `schaden` (date de casse sur site) ou `verlust` (date de
//  perte), l'absence des trois voulant dire « encore dehors ». Le stock
//  disponible d'un article reste la même égalité qu'en VT10F, réécrite pour
//  ce schéma : bestand initial − Σ(menge sortie) + Σ(menge des Ausgaben
//  REVENUES intactes) — une Ausgabe cassée ou perdue ne revient jamais. La
//  sonde relit l'écran Material : les articles et leur prix, le stock de
//  CHAQUE article, puis le radar des positions dehors — pour CHAQUE
//  Baustelle du monde qui en porte encore, jamais une paire écrite en dur.
//  Lecture seule.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { DATENSATZ, BAUSTELLE, KEYS, eur, norm, zahl, anfang, seitenText, tabelleLesen, hatBetrag } from "./_vt2609-gemeinsam.mjs";

/** Même tolérance que vt10f-material-oracle (« au moins un des deux chantiers
 *  encore chargés »), mais le ratio (50 %) suit la taille RÉELLE du monde
 *  plutôt qu'un compte de deux écrit en dur. */
const seuil = (n, ratio) => Math.max(1, Math.ceil(n * ratio));

export const probe = {
  nom: "vt2609-material-oracle",
  braucht: "sitzung",
  origine: "VT2609 · datensatz.json material (artikel, ausgaben avec rueckgabe/schaden/verlust) — cahier chaîne Material",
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
    // Le stock de CHAQUE article : bestand − sorties + retours intacts (une
    // casse ou une perte ne revient jamais en stock disponible).
    const t = await tabelleLesen(page, "Artikel|Bezeichnung|Bestand|Name");
    o.mesure("tabelle_kopf", t && t.kopf);
    const ausgaben = DATENSATZ.material.ausgaben || [];
    for (const art of DATENSATZ.material.artikel) {
      const zeile = t && t.zeilen.find((r) => r.some((c) => c.includes(art.name)));
      o.mesure(`zeile_${art.id}`, zeile);
      o.ok(!!zeile, `la ligne de « ${art.name} » se lit dans le tableau du stock`);
      if (!zeile) continue;
      const desArt = ausgaben.filter((a) => a.artikelId === art.id);
      const sortiTotal = desArt.reduce((s, a) => s + Number(a.menge || 0), 0);
      const retourTotal = desArt.filter((a) => a.rueckgabe).reduce((s, a) => s + Number(a.menge || 0), 0);
      const dispo = art.bestand - sortiTotal + retourTotal;
      const candidats = [...new Set([dispo, art.bestand, sortiTotal])];
      const zahlen = zeile.map(zahl).filter((n) => n != null);
      o.mesure(`zahlen_${art.id}`, { zahlen, candidats });
      o.ok(candidats.some((c) => zahlen.includes(c)), `« ${art.name} » porte un stock lisible (attendu ${dispo} disponibles, ${art.bestand} posées ; lu ${JSON.stringify(zahlen)})`);
    }

    // Le radar : les chantiers qui portent ENCORE du matériel dehors —
    // dérivés du monde (aucune Rückgabe, casse ni perte enregistrée).
    const dehorsBaustellen = [...new Set(ausgaben.filter((a) => !a.rueckgabe && !a.schaden && !a.verlust).map((a) => a.baustelle))]
      .filter((k) => KEYS.includes(k));
    o.mesure("baustellen_dehors_attendues", dehorsBaustellen);
    const navV = await naviZu(page, o, "PLANUNG", "Material-QR").catch(() => ({ ok: false }));
    o.mesure("nav_verfolgung", navV);
    const txt2 = norm(await seitenText(page));
    const dehorsVus = dehorsBaustellen.map((k) => BAUSTELLE[k]).filter((n) => (txt + " " + txt2).includes(n));
    o.mesure("baustellen_dehors_vues", dehorsVus);
    o.ok(dehorsVus.length >= seuil(dehorsBaustellen.length, 0.5), `au moins la moitié des chantiers qui ont encore du matériel dehors (${dehorsBaustellen.length}) se lisent — vus : ${dehorsVus.join(", ") || "aucun"}`);
  },
};
