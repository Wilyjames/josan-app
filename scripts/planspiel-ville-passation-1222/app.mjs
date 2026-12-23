// K5 ville-passation : l'essai sur l'app MONTÉE (banc c2/plan-abnahme-1222, scripts/planspiel-abnahme-1222 requis dans l'arbre ;
// monde inventé, aucune requête hors 127.0.0.1). Usage : node scripts/planspiel-ville-passation-1222/app.mjs <clés-prod.tsv> <dossier des images>
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const [karte, aus = "."] = process.argv.slice(2);
const KEY = "planspiel:ville_passation_1222";
const bank = await bankStarten({ karte, an: [KEY] });
const fehler = [], ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` — ${d}` : ""}`); if (!w) fehler.push(n); };
/** La carte saute quand un volet se ferme (h94) : le clic attend qu'elle soit immobile ; couvert au téléphone, la porte de la ville ouvre le bâtiment, et c'est dit. */
const hinein = async (s, id) => { let a = null; for (let i = 0; i < 20; i += 1) { const b = await s.page.evaluate((x) => { const g = document.querySelector(`.ps1215 [data-o="${x}"]`), r = g && g.getBoundingClientRect(); return r ? `${Math.round(r.left)},${Math.round(r.top)}` : ""; }, id); if (b && b === a) break; a = b; await s.page.waitForTimeout(400); }
  const k = await s.klick(id); if (k !== true) await s.page.evaluate((i) => window.PL_SEITE.innen(i), id); await s.page.waitForSelector(".pli .vp-lift", { timeout: 40000 }).catch(() => {}); return k; };
try {
  // une session après l'autre (sur h94, trois à la fois se ralentissent)
  for (const [drole, breite] of [["chefin", 1440], ["chefin", 390], ["material", 1440]]) await (async () => {
    const s = await bank.sitzung({ drole, breite, skala: 2 }), p = s.page, wo = `${drole} ${breite}`; await s.page.emulateMedia({ reducedMotion: "reduce" });
    if (s.griff) { ok(`${wo} : ville`, false, s.griff); await s.zu(); return; }
    await p.waitForSelector(".vp-ebene .vp-lien", { timeout: 40000 }).catch(() => {});
    const schild = await p.evaluate(() => [...document.querySelectorAll(".vp-lien")].map((g) => g.getAttribute("aria-label")));
    ok(`${wo} : lien de passation sur la ville`, schild.length > 0, schild.join(" | "));
    await s.bild(`${aus}/stadt-${drole}-${breite}.png`);
    // le lien lui-même : sa fiche à droite
    await p.locator(".vp-lien .vp-schild").first().click(); await p.waitForTimeout(500);
    ok(`${wo} : vrai clic sur l'écriteau, le bâtiment s'ouvre sur la passation`, await p.waitForSelector(".pli .vp-oben .vp-pass", { timeout: 40000 }).then(() => true, () => false));
    await s.bild(`${aus}/innen-${drole}-${breite}.png`);
    await p.locator(".pi-leiste .pi-knopf").first().click(); await p.waitForTimeout(500);
    // la fiche à droite (chemins sans intérieur : recherche, questions)
    await p.evaluate(() => window.PL_SEITE.oeffne("prof.fuhrpark", "was")); await p.waitForSelector(".pl-seite .vp", { timeout: 20000 }).catch(() => {});
    ok(`${wo} : la fiche à droite`, /Übergabe und Rückkehr/.test(await s.text(".pl-seite .vp"))); await s.bild(`${aus}/fiche-${drole}-${breite}.png`);
    await p.evaluate(() => window.PL.blatt.schliessen()); await p.waitForTimeout(300);
    const r = await hinein(s, "prof.fuhrpark");
    const t = await s.text(".pli .vp-oben"); ok(`${wo} : Fuhrpark, son intérieur montre la passation (${r === true ? "vrai clic" : `porte de la ville, clic ${r}`})`, /Übergabe und Rückkehr/.test(t) && /Materialwirtschaft/.test(t), `${r} · ${t.replace(/\s+/g, " ").slice(0, 700)}`);
    const g = p.locator(".pli .vp-oben .vp-gruppe>button").first(); if (await g.count()) { await g.click(); await p.waitForTimeout(200); await p.locator(".pli .vp-oben").scrollIntoViewIfNeeded(); await p.locator(".pli .vp-oben").screenshot({ path: `${aus}/haus-${drole}-${breite}.png` }); }
    const quer = await p.evaluate(() => { const e = document.querySelector(".pli .vp-oben"); return e ? e.scrollWidth - e.clientWidth : null; });
    ok(`${wo} : rien ne dépasse en largeur`, quer != null && quer <= 1, String(quer));
    ok(`${wo} : aucune écriture`, !s.schreiben.some((x) => /uebergabe|rueckgabe|entscheid/.test(x.pfad)));
    const pf = s.konsole.filter((x) => /pageerror|vp-|passation/i.test(x)); ok(`${wo} : console`, !pf.length, pf.join(" | "));
    await s.zu();
  })();
  await bank.kartePosen([], [KEY]);
  const s = await bank.sitzung({ drole: "chefin", breite: 1440 }); await s.page.emulateMedia({ reducedMotion: "reduce" }); await s.klick("prof.fuhrpark");
  ok("clé AUS : rien du paquet", (await s.page.locator(".vp-ebene,.vp-ort1222,.vp-oben,#ps1222-ville-passation").count()) === 0);
  await s.zu();
} finally { await bank.zu(); }
console.log(fehler.length ? `${fehler.length} ROT` : "TOUT OK"); process.exit(fehler.length ? 1 : 0);
