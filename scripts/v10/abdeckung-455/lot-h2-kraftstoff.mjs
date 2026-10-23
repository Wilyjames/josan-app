// WORTLAUT 473, LOT H2 : les trois écrans Kraftstoff nés après l'Abbildung (kfv-r1 à r3, kfm-r1, kfa-r1, kfa-r2),
// joués en LOCAL. Le Leitstand sous ?dev=dispo (tuile Kraftstoff), le Mitarbeiter sous ?dev=ma&mid=<id du semis>.
// Lecture par ancre data-anker ; aucun nom de la démo n'entre dans un verdict.
// Usage : LOTH_BASE=http://localhost:5251 node scripts/v10/abdeckung-455/lot-h2-kraftstoff.mjs [teil]
import { starten, profilWaehlen, vue, warte, ankerDa, klick, lies, spielen, BASE, josanWahl, toastDa } from "./lot-h-lib.mjs";

const NUR = process.argv[2] || "";
const teil = (n) => !NUR || NUR.split(",").includes(n);
const tally = {};
const { browser, page } = await starten();
const zeilen = () => page.evaluate(() => [...document.querySelectorAll('[data-anker="kraftstoff.verbrauch-zeile"]')].map((z) => ({
  quelle: z.querySelector('[data-anker="kraftstoff.verbrauch-quelle"]')?.textContent.trim() || null,
  zellen: [...z.querySelectorAll("td")].map((t) => t.textContent.replace(/\s+/g, " ").trim()),
  ueber: !!z.querySelector('[data-anker="kraftstoff.verbrauch-ueber"]'),
})));
const maLaden = async (mid) => {
  await page.goto(BASE + "/?dev=ma&mid=" + encodeURIComponent(mid), { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }).catch(() => {});
  await warte(2500);
};

try {
  if (teil("leitstand")) {
    await profilWaehlen(page, "Kraftstoff");
    await vue(page, "fuel"); await warte(2000);
    await spielen("kraftstoff-verbrauch-woche", "kfv-r1", "kraftstoff", async () => {
      if (!(await klick(page, "kraftstoff.reiter-verbrauch"))) return { statut: "FAIL", grund: "kraftstoff.reiter-verbrauch absent du Leitstand" };
      if (!(await ankerDa(page, "kraftstoff.verbrauch", 10000))) return { statut: "FAIL", grund: "kraftstoff.verbrauch ne s ouvre pas" };
      await warte(2500);
      // la semaine en cours : la liste de la maison (JosanWahl), option qui porte le lundi courant
      const heute = await page.evaluate(() => { const d = new Date(); const m = new Date(d); m.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return String(m.getDate()).padStart(2, "0") + "." + String(m.getMonth() + 1).padStart(2, "0"); });
      const opts = await page.evaluate(() => { const k = document.querySelector('[data-anker="kraftstoff.verbrauch-woche-wahl"] .jw-knopf'); return k ? k.textContent.trim() : null; });
      if (opts && !opts.includes(heute)) {
        await page.evaluate(() => document.querySelector('[data-anker="kraftstoff.verbrauch-woche-wahl"] .jw-knopf')?.click()); await warte(300);
        await page.evaluate((h) => { const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")].find((x) => x.textContent.includes(h)); if (z) z.click(); else document.querySelector(".jw-blatt .jw-zeile")?.click(); }, heute);
        await warte(2500);
      }
      const z = await zeilen();
      const woche = await page.evaluate(() => document.querySelector('[data-anker="kraftstoff.verbrauch-woche-wahl"] .jw-knopf')?.textContent.trim() || null);
      const lu = { woche, zeilen: z.length, quellen: [...new Set(z.map((x) => (x.quelle || "").replace(/·.*$/, "").trim()))].slice(0, 5), nicht_berechnet: z.some((x) => x.zellen.some((c) => c === "?")), zero_comme_inconnu: z.some((x) => /0,00 €/.test(x.zellen[0] || "") && /nicht berechnet/.test(x.zellen[0] || "")) };
      if (!z.length) return { statut: "FAIL", lu, grund: "la semaine en cours ne porte aucune kraftstoff.verbrauch-zeile" };
      const ok = z.every((x) => x.quelle && (/Flottendurchschnitt|l\/100 km/.test(x.quelle))) && !lu.zero_comme_inconnu;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "une ligne ne dit pas la source de sa consommation (Kennzeichen ou Flottendurchschnitt), ou un trajet sans distance s écrit 0,00 €" };
    }, tally);

    await spielen("kraftstoff-verbrauch-woche", "kfv-r2", "kraftstoff", async () => {
      // le geste : libérer les demandes ouvertes (Anfragen › ✓ Annehmen), puis relire la semaine
      await page.evaluate(() => { const b = [...document.querySelectorAll('[role="tab"], .seg button')].find((y) => /Anfragen/.test(y.textContent)); b && b.click(); }); await warte(1500);
      let frei = 0;
      for (let i = 0; i < 3; i++) {
        const k = await page.evaluate(() => { const b = [...document.querySelectorAll(".content button")].find((x) => /Annehmen/.test(x.textContent) && !x.disabled); if (!b) return false; b.click(); return true; });
        if (!k) break; await warte(800);
        const f = await page.$(".frage-box"); if (f) { await page.evaluate(() => [...document.querySelectorAll(".frage-box .m-actions button")].pop()?.click()); await warte(800); }
        frei++;
      }
      await klick(page, "kraftstoff.reiter-verbrauch"); await warte(2500);
      const euro = (t) => { const m = String(t || "").match(/-?[\d.]+,\d{2}/); return m ? Number(m[0].replace(/\./g, "").replace(",", ".")) : null; };
      const z = await zeilen();
      // colonnes : Schätzung, 7 jours, Ausgezahlt, Rest, Abweichung, puis les motifs (Materialabholung, Werkstatt, Büro, Sonstiges)
      const rows = z.map((x) => ({ schaetzung: euro(x.zellen[0]), aus: euro(x.zellen[8]), rest: euro(x.zellen[9]), werkstatt: euro(x.zellen[12]) }));
      const mitAus = rows.filter((r) => r.aus > 0 && r.schaetzung != null && r.rest != null);
      const mitWerk = rows.filter((r) => r.werkstatt > 0);
      const stimmt = mitAus.every((r) => Math.abs(r.schaetzung - r.aus - r.rest) < 0.02);
      const lu = { liberees: frei, lignes: rows.length, avec_ausgezahlt: mitAus.length, avec_werkstatt: mitWerk.length, rest_egal_schaetzung_moins_ausgezahlt: stimmt,
        werkstatt_hors_du_reste: mitWerk.filter((r) => r.schaetzung != null && r.rest != null).every((r) => Math.abs(r.schaetzung - (r.aus || 0) - r.rest) < 0.02) };
      if (!mitAus.length || !mitWerk.length) return { statut: "FAIL", lu, grund: "la semaine ne porte pas à la fois un Ausgezahlt (Schicht) et une colonne Werkstatt remplie" };
      return stimmt && lu.werkstatt_hors_du_reste ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le reste ne baisse pas de l Ausgezahlt, ou un montant Werkstatt entre dans le reste" };
    }, tally);

    await spielen("kraftstoff-verbrauch-woche", "kfv-r3", "kraftstoff", async () => {
      // une semaine où une ligne est comparable (Abweichung en %) : sinon aucun seuil ne peut se franchir
      let vor = await zeilen();
      const vergleichbar = (zs) => zs.some((x) => x.zellen.some((c) => /^[+-]?\d+(,\d+)? %/.test(c)));
      for (let i = 0; i < 3 && !vergleichbar(vor); i++) {
        await page.evaluate(() => { const b = document.querySelector('[data-anker="kraftstoff.verbrauch-woche-wahl"] button[aria-label]'); b && !b.disabled && b.click(); });
        await warte(2000); vor = await zeilen();
      }
      if (!(await klick(page, "kraftstoff.reiter-einstellungen"))) return { statut: "FAIL", grund: "kraftstoff.reiter-einstellungen absent du Leitstand" }; await warte(1500); const s = await page.$('[data-anker="kraftstoff.einstellungen-toleranz"] input'); // bcdf94f76 : le champ éditable vit dans Einstellungen, VerbrauchWoche ne fait que lire
      if (!s) return { statut: "FAIL", grund: "kraftstoff.einstellungen-toleranz sans champ" };
      await s.click({ clickCount: 3 }); await s.type("1", { delay: 20 });
      await klick(page, "kraftstoff.einstellungen-toleranz-speichern");
      const gespeichert = await toastDa(page, "Schwelle", 5000);
      await klick(page, "kraftstoff.reiter-verbrauch"); await warte(1500);
      const nach = await zeilen();
      const alarm = await lies(page, "kraftstoff.verbrauch-alarm");
      const lu = { seuil: "1 %", toast: gespeichert ? gespeichert.text : null, comparable: vergleichbar(vor), lignes_au_dessus_avant: vor.filter((x) => x.ueber).length, lignes_au_dessus_apres: nach.filter((x) => x.ueber).length, alarme: alarm.da ? alarm.text.slice(0, 160) : null };
      // la trace au Verlauf
      await vue(page, "verlauf"); await warte(2500);
      lu.verlauf = await page.evaluate(() => /Verbrauchsschwelle|verbrauch_schwelle/i.test((document.querySelector(".content") || document.body).innerText));
      const ok = lu.lignes_au_dessus_apres > 0 && alarm.da && lu.verlauf;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "au-delà du seuil, kraftstoff.verbrauch-ueber ou kraftstoff.verbrauch-alarm ne paraît pas, ou le Verlauf ne garde pas le réglage" };
    }, tally);
  }
  if (teil("ma")) {
    const { demoData } = await import("../../../src/lib/demoData.js");
    const ids = demoData().stammdaten.mitarbeiter.map((m) => m.id);
    const kraftstoffAuf = async () => {
      await klick(page, "ma-tab-antr"); await warte(800);
      if (!(await klick(page, "ma-antrag-kraftstoff"))) return false;
      return ankerDa(page, "kraftstoff.meine-anfragen", 10000);
    };
    // kfm-r1 : la semaine du Mitarbeiter, sur la fiche d'un homme planifié avec voiture (sinon la phrase)
    const gesehen = [];
    let mitAuto = null;
    for (const id of ids) {
      await maLaden(id);
      if (!(await kraftstoffAuf())) { gesehen.push({ ok: false }); continue; }
      await klick(page, "kraftstoff.meine-anfragen"); await warte(2500);
      const w = await page.evaluate(() => { const s = document.querySelector('[data-anker="kraftstoff.meine-woche"]'); if (!s) return null;
        return { kaesten: [...s.querySelectorAll(".kfv-mein-z")].map((z) => z.textContent.replace(/\s+/g, " ").trim().slice(0, 80)), satz: s.querySelector(".kfv-leer")?.textContent.trim() || null }; });
      gesehen.push({ woche: w });
      if (w && w.kaesten.length === 4) { mitAuto = { id, w }; break; }
    }
    await spielen("kraftstoff-meine-woche", "kfm-r1", "mitarbeiter", async () => {
      const ohne = gesehen.find((g) => g.woche && g.woche.satz);
      const lu = { essais: gesehen.length, avec_auto: mitAuto ? mitAuto.w.kaesten.map((k) => k.replace(/[\d.,]+\s*€/g, "<€>")) : null, sans_auto: ohne ? ohne.woche.satz : null };
      if (!mitAuto) return { statut: "FAIL", lu, grund: "aucun Mitarbeiter du semis ne lit ses quatre cases (Schätzung, Ausgezahlt, Rest, Außerhalb des Plans)" };
      const k = mitAuto.w.kaesten;
      const ok = /^Schätzung/.test(k[0]) && /^Ausgezahlt \(Schicht\)/.test(k[1]) && /^Rest/.test(k[2]) && /^Außerhalb des Plans/.test(k[3]) && /Flottendurchschnitt|l\/100 km|nicht/.test(k[0]);
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "les quatre cases ne sont pas dans l ordre, ou la Schätzung ne dit pas la source du Verbrauch" };
    }, tally);

    // kfa-r1 / kfa-r2 : la Schicht du jour proposée ; « Sonstiges » exige un mot
    let heuteMa = null;
    for (const id of ids) {
      await maLaden(id);
      if (!(await kraftstoffAuf())) continue;
      await klick(page, "kraftstoff.neue-anfrage"); await warte(2500);
      if (await page.evaluate(() => !!document.querySelector('[data-anker="kraftstoff.schicht-heute"]'))) { heuteMa = id; break; }
    }
    await spielen("kraftstoff-anfrage-motiv", "kfa-r1", "mitarbeiter", async () => {
      if (!heuteMa) return { statut: "FAIL", grund: "aucun Mitarbeiter planifié aujourd hui ne voit kraftstoff.schicht-heute" };
      const vor = await page.evaluate(() => ({ text: document.querySelector('[data-anker="kraftstoff.schicht-heute"]').textContent.replace(/\s+/g, " ").trim(), gewaehlt: document.querySelectorAll(".kfs-schicht.on").length }));
      await klick(page, "kraftstoff.schicht-heute-uebernehmen"); await warte(800);
      const nach = await page.evaluate(() => ({ vorschlag: !!document.querySelector('[data-anker="kraftstoff.schicht-heute"]'), gewaehlt: document.querySelectorAll(".kfs-schicht.on").length, haken: document.querySelectorAll(".kfs-schicht.on .kfs-check").length }));
      const lu = { proposition_avant: /Heute geplant/.test(vor.text) && /\d{1,2}:\d{2}/.test(vor.text), rien_choisi_avant: vor.gewaehlt === 0, apres: nach };
      const ok = lu.proposition_avant && lu.rien_choisi_avant && !nach.vorschlag && nach.gewaehlt === 1 && nach.haken === 1;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la Schicht du jour n est pas proposée avec son horaire, ou le geste ne la coche pas en retirant la proposition" };
    }, tally);
    await spielen("kraftstoff-anfrage-motiv", "kfa-r2", "mitarbeiter", async () => {
      if (!heuteMa && !(await ankerDa(page, "kraftstoff.motiv-sonstiges", 2000))) {
        await maLaden(ids[0]); await kraftstoffAuf(); await klick(page, "kraftstoff.neue-anfrage"); await warte(2000);
      }
      await klick(page, "kraftstoff.motiv-sonstiges"); await warte(400);
      await page.evaluate(() => document.querySelector(".kfs-weiter")?.click()); await warte(600);
      const fehler1 = await page.evaluate(() => (document.querySelector(".errbox")?.textContent || "").trim());
      const schritt1 = await page.evaluate(() => document.querySelector(".kfs-dot.on i")?.textContent.trim());
      await klick(page, "kraftstoff.motiv-werkstatt"); await warte(400);
      await page.evaluate(() => document.querySelector(".kfs-weiter")?.click()); await warte(800);
      const schritt2 = await page.evaluate(() => document.querySelector(".kfs-dot.on i")?.textContent.trim());
      const lu = { erreur_sonstiges: fehler1, etape_apres_sonstiges_vide: schritt1, etape_apres_werkstatt: schritt2 };
      const ok = /Sonstiges: ein Wort zum Grund ist Pflicht/.test(fehler1) && schritt1 === "1" && schritt2 === "2";
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "« Sonstiges » vide ne refuse pas avec sa phrase, ou « Werkstatt » n ouvre pas l étape ②" };
    }, tally);
  }
} catch (e) { console.log("ABBRUCH", e.stack); }
finally { await browser.close(); console.log(JSON.stringify(tally)); }
