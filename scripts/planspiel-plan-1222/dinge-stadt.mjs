// PLAN 1222 · DINGE — la preuve dans l'app montée (banc C2-PLAN-ABNAHME : base et semaine INVENTÉES), avec de vrais clics.
//  node scripts/planspiel-plan-1222/dinge-stadt.mjs <CLES-PROD….tsv> <dossier de sortie> [--dist <build déjà fait>] [--skala 2]
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const [karte, aus] = process.argv.slice(2), S = "planspiel:plan_konzept_1222"; fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: path.resolve(karte), an: [S], dist: arg("dist") }), erg = [];
await Promise.all([390, 1440].map(async (breite) => {
  const s = await bank.sitzung({ drole: "chefin", breite, skala: Number(arg("skala") || 1) }), p = s.page, was = {};
  const bild = (n) => s.bild(path.join(aus, `dinge-stadt-${n}-${breite}.png`)), P = "[data-p22-dinge]";
  const licht = () => p.evaluate(() => ({ traits: document.querySelectorAll(".pdg-bezug .pdg-l").length, rot: document.querySelectorAll('.pdg-bezug .pdg-l[data-z="rot"]').length, haeuser: document.querySelectorAll(".pdg-haus").length }));
  try {
    if (s.griff) throw new Error(s.griff);
    await p.waitForFunction(() => window.PL && window.PL.p22Dinge, null, { timeout: 20000 });
    await p.evaluate(() => window.PL_SEITE.frage("baustellen", true)); await p.waitForSelector(`${P} .pdg-arten`, { timeout: 30000 }); await p.waitForTimeout(400);
    was.woche = { ...(await licht()), kopf: await p.locator(`${P} .pdg-kopf`).first().innerText(), alteListe: await p.locator(".pl-bau").count() }; await bild("woche");
    const k = p.locator(`${P} .pdg-kachel[aria-pressed]`).first(); was.kachel = await k.getAttribute("aria-label"); await k.click(); await p.waitForSelector(`${P} .pdg-wahl`); await p.waitForTimeout(700); was.schicht = await licht(); await bild("schicht-gewaehlt");
    await p.getByRole("button", { name: "Ganze Schicht zeigen" }).click(); await p.waitForTimeout(400); was.zoom = (await p.locator(P).first().innerText()).replace(/\s+/g, " ").slice(0, 260); await bild("schicht");
    // la main : une personne possible touchée → la liste ; sans Ja, rien n'est écrit. --ja (1440 seulement, base inventée) : la première Schicht
    // où la main dit oui (une absence est déclarée), puis le Ja et le retour.
    was.hand = await (async () => {
      const LISTE = 'ul[aria-label^="Sofort"], ul[aria-label^="Nach Klärung"]', JA = `${P} [data-hand-ja]`, lang = process.argv.includes("--ja") && breite === 1440, ein = (t) => t.replace(/\s+/g, " ").slice(0, 420);
      const posten = () => p.locator(`${P} details.pdg-ersatz`).filter({ has: p.locator(LISTE) });
      const probe = async (i) => {
        const d = posten().nth(i); if (!(await d.evaluate((e) => e.open))) await d.locator("summary").first().click();
        const inn = d.locator("details"); if ((await inn.count()) && !(await inn.first().evaluate((e) => e.open))) await inn.first().locator("summary").click();
        await d.locator(`:is(${LISTE}) button`).first().click(); await p.waitForSelector(`${P} [data-hand="liste"]`, { timeout: 20000 }); await p.waitForTimeout(150);
        return (await p.locator(JA).getAttribute("aria-disabled")) !== "true";
      };
      const vorher = s.schreiben.length, r = { posten: await posten().count(), gruende: {} }; if (!r.posten) return r;
      const merken = async () => { const t = ein(await p.locator(`${P} [data-hand="liste"]`).innerText()), g = t.replace(/^.*?Betroffen: [^.]*?(?=Für|Die|In|Der|Rück|$)/, ""); r.gruende[g] = (r.gruende[g] || 0) + 1; return t; };
      let ja = await probe(0); r.text = await merken(); await p.locator(`${P} [data-hand="liste"]`).scrollIntoViewIfNeeded(); await bild("ersatz");
      // une lecture pendant que la liste est ouverte (le geste de neuMalen) : ni la liste, ni la position, ni la lumière ne partent
      const vor = await p.evaluate(() => { const e = document.querySelector('[data-p22-dinge="woche"]').closest(".pl-blatt-i"); const v = e.scrollTop; window.PL_SEITE.frage("baustellen", true); return v; }); await p.waitForTimeout(60);
      r.relu = await p.evaluate((v) => ({ vor: Math.round(v), nach: Math.round(document.querySelector('[data-p22-dinge="woche"]').closest(".pl-blatt-i").scrollTop), liste: !!document.querySelector('[data-hand="liste"]'), traits: document.querySelectorAll(".pdg-bezug .pdg-l").length }), vor);
      const ids = lang && !ja ? await p.evaluate(() => [...window.PL.p22Dinge.graph().dinge.values()].filter((d) => d.art === "schicht" && d.roh.datum >= window.PL_APP._heute).map((d) => d.id)) : [];
      for (const id of ids) {
        if (ja) break; await p.evaluate((x) => { window.PL.p22Dinge.zustand.zoom = { stufe: "schicht", id: x }; window.PL_SEITE.frage("baustellen", true); }, id); await p.waitForTimeout(250);
        for (let i = 0; !ja && i < (await posten().count()); i += 1) { ja = await probe(i); await merken(); if (!ja) await p.locator(P).getByRole("button", { name: "Abbrechen" }).first().click(); }
      }
      r.schichten = ids.length;
      r.planOhneJa = s.schreiben.slice(vorher).filter((x) => /plan_woche|kette/.test(x.pfad + x.body) && !/_lesen/.test(x.pfad)).length; r.ja = ja;
      if (lang && ja) {
        const n = s.schreiben.length; r.liste = await merken(); await p.locator(`${P} [data-hand="liste"]`).scrollIntoViewIfNeeded(); await bild("ersatz-bereit");
        await p.locator(JA).click(); await p.waitForFunction(() => { const e = document.querySelector("[data-hand]"); return e && !["liste", "liest"].includes(e.dataset.hand) && !e.getAttribute("aria-busy"); }, null, { timeout: 40000 }); await p.waitForTimeout(1500);
        r.danach = ein(await p.locator(`${P} [data-hand]`).first().innerText()); r.geschrieben = s.schreiben.slice(n).map((x) => `${x.methode} ${x.pfad}`); await bild("ersatz-fertig");
        const rueck = p.locator(`${P} [data-hand]`).getByRole("button", { name: "Rückgängig", exact: true }); if (await rueck.count()) { await rueck.first().click(); await p.waitForFunction(() => /zurückgenommen/i.test((document.querySelector("[data-hand]") || {}).innerText || ""), null, { timeout: 30000 }).catch(() => { r.zurueckOffen = true; }); r.zurueck = ein(await p.locator(`${P} [data-hand]`).first().innerText()); }
      }
      const zu = p.locator(P).getByRole("button", { name: /^(Abbrechen|Schließen)$/ }); if (await zu.count()) await zu.first().click(); return r;
    })();
    await p.getByRole("tab", { name: "Was hängt woran?" }).click(); await p.waitForTimeout(300); was.abh = (await p.locator(P).first().innerText()).replace(/\s+/g, " ").slice(0, 300); await bild("abhaengigkeiten");
    const bau = await p.evaluate(() => window.PL.bauHaeuser().find((h) => h.art === "mit").id); await p.evaluate((id) => window.PL_SEITE.oeffne(id, "was"), bau); await p.waitForSelector('[data-p22-dinge="baustelle"] .pdg-kachel'); await p.waitForTimeout(700);
    was.baustelle = { ...(await licht()), kopf: await p.evaluate(() => { const e = document.querySelector('[data-p22-dinge="baustelle"]').closest(".pl-blatt-i").previousElementSibling; let h = e; while (h && h.tagName !== "HEADER") h = h.previousElementSibling; return h ? h.innerText.replace(/\s+/g, " ") : null; }), fiche: await p.locator(".pl-dl").count(), text: (await p.locator(P).first().innerText()).replace(/\s+/g, " ").slice(0, 200) }; await p.locator('[data-p22-dinge="baustelle"]').scrollIntoViewIfNeeded(); await bild("baustelle");
    await p.evaluate(() => window.PL_SEITE.oeffne("g3", "was")); await p.waitForTimeout(500); was.gare = (await p.locator('[data-p22-dinge="ort"]').innerText()).replace(/\s+/g, " ").slice(0, 260); was.gareTraits = (await licht()).traits; await p.locator('[data-p22-dinge="ort"]').scrollIntoViewIfNeeded(); await bild("gare");
    was.breit = await p.evaluate((sel) => [...document.querySelectorAll(sel)].map((e) => e.scrollWidth - e.clientWidth), P);
  } catch (e) { was.abbruch = String(e).slice(0, 500); await bild("abbruch").catch(() => {}); }
  erg.push({ breite, ...was, zeiten: s.zeiten, konsole: s.konsole.slice(0, 8), http4: s.http4.slice(0, 5), schreiben: s.schreiben.length });
}));
await bank.zu(); console.log(JSON.stringify(erg, null, 1)); process.exit(erg.some((e) => e.abbruch) ? 1 : 0);
