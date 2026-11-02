// ============================================================
//  VT10F · LE KRAFTSTOFF CONTRE LE MONDE — les Anfragen et leurs montants.
//
//  Le monde pose quatre Anfragen acceptées (T02 : 325 et 700 € pour B01/B02 ;
//  T05 : 600 et 300 € pour B03/B04) et une cinquième close de T02 (100 €
//  libérés, 75 € dépensés, différence de 25 € reprise sur la paie de
//  septembre — abzuege.t02 de l'oracle). Total Kraftstoff de l'oracle :
//  2 000 €. La sonde relit le Leitstand Kraftstoff et y cherche ces faits.
//  Lecture seule.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, DATENSATZ, NAME, eur, norm, anfang, seitenText, hatBetrag } from "./_vt10f-gemeinsam.mjs";

export const probe = {
  nom: "vt10f-kraftstoff-oracle",
  braucht: "sitzung",
  origine: "VT10F · datensatz.json kosten[quelle=kraftstoff], orakel.json kosten.kraftstoff = 2 000 €, abzuege.t02",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok ? { ok: true } : await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff");
    o.ok(nav.ok, "écran Kraftstoff (Leitstand) atteint");
    if (!nav.ok) return;
    await o.attendre(2000);
    // Les onglets du Leitstand, cliques par PREFIXE (le badge de compte
    // s'ajoute au libelle : « ⛽ Anfragen4 »). Le texte de chaque vue s'ajoute.
    let txt = norm(await seitenText(page));
    o.mesure("texte_leitstand", txt.slice(0, 2500));
    for (const pref of ["🧾 Belege", "🛠 Zuordnung", "Σ Bericht", "⛽ Anfragen"]) {
      const ok = await page.evaluate((pref) => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim().startsWith(pref)); if (b) { b.click(); return true; } return false; }, pref);
      await o.attendre(1300);
      const t = norm(await seitenText(page));
      o.mesure(`onglet_${pref.replace(/[^a-zA-Z]+/g, "").toLowerCase()}`, { ok, texte: t.slice(0, 500) });
      txt += " " + t;
    }
    // LE FAIT CENTRAL : les cinq Anfragen du monde (325 + 700 + 600 + 300 + 100)
    // font 2 025,00 € liberes ce mois — l'en-tete du Leitstand le dit.
    const liberes = (DATENSATZ.kosten || []).filter((k) => k.quelle === "kraftstoff").reduce((a, k) => a + Number(k.betrag), 0) + 100;
    o.mesure("liberes_monde", liberes);
    o.ok(hatBetrag(txt, liberes), `« bisher diesen Monat » = ${eur(liberes)} (les cinq Anfragen du monde, dont les 100 € de la Anfrage close) — lu ${hatBetrag(txt, liberes) ? "oui" : "non"}`);
    for (const id of ["t02", "t05"]) o.ok(txt.includes(NAME[id]), `${NAME[id]} apparaît au Leitstand Kraftstoff`);
    const anfragen = (DATENSATZ.kosten || []).filter((k) => k.quelle === "kraftstoff");
    const vus = anfragen.filter((a) => hatBetrag(txt, a.betrag));
    o.mesure("betraege_vus", vus.map((a) => [a.baustelle, a.betrag]));
    o.ok(vus.length >= 2, `au moins deux des quatre montants acceptes (325, 700, 600, 300 €) se lisent dans les vues du Leitstand (vus : ${vus.length})`);
    o.mesure("oracle_kraftstoff", ORAKEL.kosten.kraftstoff);
  },
};
