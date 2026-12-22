// C2-PLAN-EINSTELLEN · 22.12.2026 — un délai et une Vertretung réglés par de vrais clics dans l'APP MONTÉE (base PGlite inventée).
// node scripts/planspiel-abnahme-1222/einstellen.mjs <CLES-PROD….tsv> <dossier captures>
import { bankStarten } from "./bank.mjs";
const [karte, aus] = process.argv.slice(2), bank = await bankStarten({ karte, an: ["planspiel:plan_konzept_1222"] });
const lies = async () => JSON.stringify({
  frist: (await bank.db.query("select element, wert, einheit from public.zwilling_frist where portee = 'firma' and element = 'ln_3t' and aktiv").catch((e) => ({ rows: String(e.message) }))).rows,
});
for (const [breite, drole] of [[1440, "chefin"], [390, "chefin"], [390, "einsatzleiter"]]) {
  const s = await bank.sitzung({ drole, breite }), p = s.page, n = `${aus}/app-${drole}-${breite}`; const sag = (...x) => console.log(breite, drole, ...x);
  try {
    if (s.griff) { sag("GRIFF", s.griff, s.konsole, s.http4.slice(0, 5)); continue; }
    s.schreiben.length = 0; let klicks = 0; const k = async (l) => { klicks++; await (breite < 600 ? l.tap({ timeout: 8000 }) : l.click({ timeout: 8000 })); };
    await k(p.locator(".pl-fragen button", { hasText: "Einstellen" }).first()); await p.waitForTimeout(500); await s.ruhig(8000);
    await p.evaluate(() => document.querySelector(".pl-seite").scrollIntoView({ block: "center" })); await p.waitForTimeout(1200);   // la page défile en douceur
    const frei = await p.evaluate(() => { const S = document.querySelector(".pl-seite"); const f = (e) => { const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!t && (e.contains(t) || t.contains(e)); }; return [...S.querySelectorAll('.pl-zu, .e22 [role="tab"]')].filter((e) => e.offsetWidth).map((e) => `${e.innerText || "×"}: ${f(e) ? "frei" : "VERDECKT"}`); });
    sag("Kopf:", frei.join(" · ")); sag("Ziele:", (await s.text(".e22-betrieb")).replace(/\n+/g, " | ").slice(0, 500)); await s.bild(`${n}-ziele.jpg`);
    const z = p.locator('[data-e22-ziel="ziel.g5"]'); if (await z.count()) { await k(z); await p.waitForTimeout(500); await s.ruhig(8000); sag("Ziel g5:", (await s.text(".e22-ziel")).replace(/\n+/g, " | ").slice(0, 700)); await s.bild(`${n}-ziel.jpg`);
      const v = p.getByText("Verwerfen"); if (await v.count()) await k(v.first()); await k(p.getByText("← Alle Ziele")); }
    await k(p.getByRole("tab", { name: "Wer vertritt wen" })); klicks = 2; await k(p.locator('[data-e22-profil="lnb"]')); await p.waitForTimeout(300);
    sag("LN:", (await s.text(".e22-profile li[data-e22-auf]")).replace(/\n+/g, " | ").slice(0, 600)); await s.bild(`${n}-leute.jpg`);
    if (drole !== "chefin") { sag("Knöpfe zum Ändern:", await p.locator(".e22 .e22-pm, .e22 .e22-wahl").count(), "geschrieben:", s.schreiben.map((x) => x.pfad)); continue; }
    const f = p.locator('[data-e22-regler="frist.objektiv.ln_3t"]'), v = p.locator('[data-e22-regler="vertretung.lnb"]'); sag("vorher DB", await lies());
    await k(f.getByRole("button", { name: "mehr", exact: true })); const vor = v.locator("[data-e22-vorschlag]"); if (await vor.count()) await k(vor); else { await k(v.locator(".e22-wahl")); await k(v.locator(".e22-option").nth(1)); }
    await s.ruhig(6000); sag("vor Übernehmen geschrieben:", s.schreiben.map((x) => x.pfad)); await s.bild(`${n}-entwurf.jpg`);
    await k(p.locator("[data-e22-uebernehmen]")); await p.waitForSelector('[data-e22-leiste="fertig"],.e22-fehler', { timeout: 30000 }); await s.ruhig(15000);
    sag("Klicks", klicks, "geschrieben:", JSON.stringify(s.schreiben.map((x) => [x.pfad, x.body]))); sag("Leiste:", (await s.text(".e22-leiste,.e22-fehler")).replace(/\n+/g, " | ")); sag("nachher DB", await lies()); await s.bild(`${n}-fertig.jpg`);
    await k(p.getByRole("tab", { name: "Hat es gewirkt" })); await p.waitForTimeout(300); sag("Verlauf:", (await s.text(".e22-inhalt")).replace(/\n+/g, " | ").slice(0, 700)); await s.bild(`${n}-gewirkt.jpg`);
    s.schreiben.length = 0; await k(p.locator("[data-e22-zurueck]").first()); await p.waitForTimeout(500); await s.ruhig(15000);
    sag("zurück:", JSON.stringify(s.schreiben.map((x) => [x.pfad, x.body])), (await s.text(".e22-leiste")).replace(/\n+/g, " | ")); sag("DB", await lies());
    await p.evaluate(() => window.PL_SEITE.oeffne("g5", "stellen")); await p.waitForTimeout(500); await s.ruhig(6000); sag("Fiche g5:", (await s.text(".e22-ort")).replace(/\n+/g, " | ").slice(0, 400), "Technik:", /Schalter[n]? der App|in der Produktion/.test(await s.text(".pl-seite"))); await s.bild(`${n}-fiche.jpg`);
  } catch (e) { sag("FEHLER", String(e.message).slice(0, 500)); await s.bild(`${n}-fehler.jpg`).catch(() => {}); }
  finally { sag("Konsole", s.konsole.slice(0, 6), "4xx", [...new Set(s.http4)].slice(0, 8), "fremd", s.fremd.length); await s.zu(); }
}
await bank.zu(); process.exit(0);
