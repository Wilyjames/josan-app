// ============================================================
//  05.09.2026 — voie1 · S01, VERIFICATION propre (lecture seule) : compte
//  les LIGNES (chaque <tr> = un Einsatz) des 5 tables de jour du Kasten
//  BS-KETTE-NORD, jamais les inputs bruts (la mesure precedente comptait
//  aussi la valeur par defaut "on" des cases a cocher — defaut
//  d'INSTRUMENT, corrige ici). Verifie aussi l'etat de la case Auto
//  d'Ali Demir (doit rester cochee SEULEMENT le lundi).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const JOURS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"];

export const probe = {
  nom: "s01-verif-20-einsaetze",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S01 — verification propre du compte d'Einsaetze (20, pas 40)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);
    const clicCard = await page.evaluate(() => {
      const card = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("BS-KETTE-NORD"));
      if (!card) return { ok: false };
      card.click();
      return { ok: true };
    });
    o.ok(clicCard.ok, "le detail du Kasten BS-KETTE-NORD s'ouvre");
    await o.attendre(1800);

    const parJour = await page.evaluate((jours) => {
      const tous = [...document.querySelectorAll("body *")];
      const out = {};
      for (const j of jours) {
        const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === j);
        if (idx === -1) { out[j] = { lignes: -1 }; continue; }
        let table = null;
        for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
        if (!table) { out[j] = { lignes: -1 }; continue; }
        const rows = [...table.querySelectorAll("tbody tr")];
        const noms = rows.map((r) => { const inp = r.querySelector('input[list="k2-manames"]'); return inp ? inp.value : null; });
        const autoCoches = rows.map((r) => { const c = r.querySelector('input[type="checkbox"]'); return c ? c.checked : null; });
        out[j] = { lignes: rows.length, noms, autoCoches };
      }
      return out;
    }, JOURS);
    o.mesure("s01_verif_par_jour", parJour);
    const total = Object.values(parJour).reduce((s, v) => s + (v.lignes > 0 ? v.lignes : 0), 0);
    o.ok(total === 20, `20 Einsaetze exactement sur les 5 jours (lu: ${total}) — 4 hommes x 5 jours, aucun doublon`);
    const aliAutoLundi = parJour.Montag && parJour.Montag.noms.indexOf("Ali Demir") >= 0
      ? parJour.Montag.autoCoches[parJour.Montag.noms.indexOf("Ali Demir")] : null;
    o.ok(aliAutoLundi === true, `Ali Demir porte « mit Auto » coche le lundi (lu: ${aliAutoLundi})`);
    const autresAutoCoches = Object.entries(parJour).flatMap(([j, v]) => (v.autoCoches || []).map((c, i) => ({ j, nom: v.noms[i], c })))
      .filter((x) => !(x.j === "Montag" && x.nom === "Ali Demir") && x.c === true);
    o.mesure("s01_verif_autres_auto_coches_inattendus", autresAutoCoches);
    o.ok(autresAutoCoches.length === 0, `aucune autre case « Auto » n'est cochee par inadvertance (trouve: ${JSON.stringify(autresAutoCoches)})`);
  },
};
