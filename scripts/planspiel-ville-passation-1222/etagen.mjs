// K5 lots 2 à 5 : les étages d'un bâtiment sur l'app MONTÉE (même banc que app.mjs, monde inventé, rien hors 127.0.0.1).
// Usage : node scripts/planspiel-ville-passation-1222/etagen.mjs <clés-prod.tsv> <dossier des images>
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const [karte, aus = "."] = process.argv.slice(2), KEY = "planspiel:ville_passation_1222";
const bank = await bankStarten({ karte, an: [KEY] });
const fehler = [], ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` — ${d}` : ""}`); if (!w) fehler.push(n); };
const ID = "kette:funktion_folge:materialbestellung:absperrbaken_fehlen:folge_2:teil_1";
const roh = async () => { let v = (await bank.db.query("select value from public.app_state where key = 'state:koordination'")).rows[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
const lesen = async () => (await roh()).todos.find((t) => t.id === ID) || {};
/** La carte saute quand un volet se ferme (h94) : le clic attend qu'elle soit immobile ; couvert au téléphone, la porte de la ville ouvre le bâtiment, et c'est dit. */
const hinein = async (s, id) => { let a = null; for (let i = 0; i < 20; i += 1) { const b = await s.page.evaluate((x) => { const g = document.querySelector(`.ps1215 [data-o="${x}"]`), r = g && g.getBoundingClientRect(); return r ? `${Math.round(r.left)},${Math.round(r.top)}` : ""; }, id); if (b && b === a) break; a = b; await s.page.waitForTimeout(400); }
  const k = await s.klick(id); if (k !== true) await s.page.evaluate((i) => window.PL_SEITE.innen(i), id); await s.page.waitForSelector(".pli .vp-lift", { timeout: 40000 }).catch(() => {}); return k; };
try {
  // un résultat arrêté : la commande de matériel n'avance plus (monde inventé du banc)
  const v = await roh(), a = v.todos.find((t) => t.id === ID); Object.assign(a, { status: "blockiert", blockGrund: "Lieferant hat nichts mehr da" }); const neu = JSON.stringify(v);
  await bank.db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:koordination'", [neu]);
  // deux échanges inventés : l'un accordé, l'autre inscrit
  const an0 = (await bank.db.query("select value from public.app_state where key = 'state:antraege'")).rows[0].value, an1 = typeof an0 === "string" ? JSON.parse(an0) : an0;
  an1.push({ id: "pa-t1", typ: "tausch", maId: "pa-x", name: "Übung", status: "genehmigt", erstellt: new Date().toISOString(), schichtRef: { datum: "2026-12-23" } }, { id: "pa-t2", typ: "tausch", maId: "pa-x", name: "Übung", status: "umgesetzt", erstellt: new Date().toISOString(), schichtRef: { datum: "2026-12-24" } });
  await bank.db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:antraege'", [JSON.stringify(an1)]);
  await bank.db.query("select public.kv_spiegel_angleichen('koordination', true)").catch((e) => console.log("Spiegel: " + e.message.slice(0, 120)));
  const oeffnen = hinein;
  const etage = async (p, k) => { await p.locator(`.pli [data-vp-etage=${k}]`).click(); await p.waitForTimeout(250); };
  const breit = (p) => p.evaluate(() => { const e = document.querySelector(".pli .vp-oben"); return e ? e.scrollWidth - e.clientWidth : null; });
  const foto = async (p, n) => { await p.locator(".pli .vp-oben").screenshot({ path: `${aus}/${n}.png` }); };
  for (const [drole, breite] of [["chefin", 1440], ["chefin", 390], ["material", 1440]]) await (async () => {
    const s = await bank.sitzung({ drole, breite, skala: 2 }), p = s.page, wo = `${drole} ${breite}`; await s.page.emulateMedia({ reducedMotion: "reduce" }); p.setDefaultTimeout(30000);
    if (s.griff) { ok(`${wo} : ville`, false, s.griff); return s.zu(); }
    const kl = await oeffnen(s, "prof.material"); ok(`${wo} : vrai clic sur Material, l'ascenseur est là`, kl === true && (await p.locator(".pli .vp-lift").count()) === 1, String(kl));
    await etage(p, "dossiers"); await p.locator(".pli [data-vp-dossier*=materialbestellung]").click(); await p.locator('.pli [data-vp-raum="2.1"]').click(); await p.waitForTimeout(200);
    const t = (await s.text(".pli .vp-oben")).replace(/\s+/g, " "); ok(`${wo} : la pièce arrêtée dit qui, pourquoi, ce qui reste`, /Lieferant hat nichts mehr da/.test(t) && /Bleibt fertig/.test(t) && /Steht still/.test(t), t.slice(0, 900));
    ok(`${wo} : porte fermée`, (await p.locator('.pli [data-ergebnis="2.1"][data-tuer="zu"]').count()) === 1); await foto(p, `dossier-${drole}-${breite}`); await s.bild(`${aus}/etage-${drole}-${breite}.png`); ok(`${wo} : largeur dossiers`, (await breit(p)) <= 1, String(await breit(p)));
    const knopf = p.locator(".pli .vp-zimmer .vp-ja");
    if (drole === "chefin") ok(`${wo} : pas de reprise pour un autre profil`, (await knopf.count()) === 0);
    else {
      await knopf.click(); await p.waitForTimeout(150); ok(`${wo} : demande avant d'écrire`, (await lesen()).status === "blockiert"); await p.locator(".pli .vp-zimmer .vp-ja").click();
      await p.waitForSelector(".pli .vp-zimmer [role=status]", { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(1200); const nach = await lesen();
      ok(`${wo} : repris, cette tâche seule`, nach.status === "in_arbeit", `${nach.status} · ${(await s.text(".pli .vp-zimmer")).replace(/\s+/g, " ").slice(0, 300)}`);
      ok(`${wo} : la pièce se rouvre en travail`, (await p.locator('.pli [data-ergebnis="2.1"][data-stand="offen"]').count()) === 1); await foto(p, "wieder-material-1440");
    }
    await etage(p, "nachweis"); const n = (await s.text(".pli .vp-oben")).replace(/\s+/g, " "); ok(`${wo} : l'escalier des preuves`, /angekommen/.test(n) && (await p.locator(".pli .vp-kiste").count()) > 0, n.slice(0, 500)); await p.locator(".pli .vp-kiste").last().click(); await foto(p, `nachweis-${drole}-${breite}`); ok(`${wo} : largeur preuves`, (await breit(p)) <= 1);
    await etage(p, "schranken"); const sch = (await s.text(".pli .vp-oben")).replace(/\s+/g, " "); ok(`${wo} : cinq barrières`, (await p.locator(".pli [data-schranke]").count()) === 6, sch.slice(0, 700)); await foto(p, `schranken-${drole}-${breite}`);
    if (drole === "chefin" && breite === 1440) for (const [id, w] of [["prof.fuhrpark", /darf Josan allein|wartet auf dich|nur Vorschlag/], ["prof.kraftstoff", /Lexoffice/]]) { await p.locator(".pi-leiste .pi-knopf").first().click(); await p.waitForTimeout(400); await oeffnen(s, id); await etage(p, "schranken"); const x = (await s.text(".pli .vp-oben")).replace(/\s+/g, " "); ok(`${wo} : barrières ${id}`, w.test(x), x.slice(60, 1100)); await foto(p, `schranken-${id.slice(5)}`); }
    // les escaliers propres aux métiers
    if (drole === "chefin") for (const [id, w] of [["prof.lnb", /Unterschrift fehlt/], ["prof.kraftstoff", /Tankbeleg vom/], ["prof.fahrgemeinschaft", /berechnet|bestätigt/i], ["prof.einsatzleiter", /Tausch 23\.12\.2026|Tausch/]]) {
      await p.locator(".pi-leiste .pi-knopf").first().click(); await p.waitForTimeout(400); const k2 = await oeffnen(s, id); if (k2 !== true) { await p.evaluate((i) => window.PL_SEITE.innen(i), id); await p.waitForSelector(".pli .vp-lift"); }
      await etage(p, "nachweis"); await p.locator(".pli [data-vp-treppe=fach]").click(); await p.waitForSelector(".pli .vp-treppe", { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(300);
      const x = (await s.text(".pli .vp-oben")).replace(/\s+/g, " "); ok(`${wo} : escalier ${id}`, w.test(x) && (await p.locator(".pli .vp-kiste").count()) > 0, `${k2} · ${x.slice(60, 600)}`); await foto(p, `fach-${id.slice(5)}-${breite}`); }
    if (drole === "chefin") { await p.locator(".pi-leiste .pi-knopf").first().click(); await p.waitForTimeout(400); await oeffnen(s, "prof.material"); }
    await etage(p, "dossiers"); await p.locator(".pli [data-vp-dossier*=materialbestellung]").click(); await p.getByText("Weg in der Stadt zeigen").click(); await p.waitForTimeout(900);
    ok(`${wo} : le chemin du dossier sur la ville`, (await p.locator(".vp-weg-ebene .vp-schild").count()) >= 3); await s.bild(`${aus}/weg-${drole}-${breite}.png`);
    await p.locator("[data-vp-weg-zu]").click({ force: true }); await p.waitForTimeout(200); ok(`${wo} : chemin effacé d'un clic`, (await p.locator(".vp-weg-ebene").count()) === 0);
    const soll = drole === "material" ? 1 : 0, sw = s.schreiben.filter((x) => /koordination|todos/.test(x.pfad + x.body) && !/_lesen|verlauf_anhaengen/.test(x.pfad)); ok(`${wo} : écritures des tâches`, soll ? sw.length > 0 : sw.length === 0, sw.map((x) => x.pfad).join(" ").slice(0, 200));
    const pf = s.konsole.filter((x) => /pageerror|vp-|passation|React/i.test(x)); ok(`${wo} : console`, !pf.length, pf.join(" | ")); await s.zu();
  })();
} finally { await bank.zu(); }
console.log(fehler.length ? `${fehler.length} ROT` : "TOUT OK"); process.exit(fehler.length ? 1 : 0);
