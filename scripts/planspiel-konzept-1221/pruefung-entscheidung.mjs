// PLANSPIEL · KONZEPT P2 (planspiel:konzept_entscheidung_1221) — ce que la ville montre et ouvre dans l'app montée (banc echt.mjs).
export async function pruefen(page, { an }) {
  const r = await page.evaluate(async (an) => {
    const ruhe = () => new Promise((res) => requestAnimationFrame(() => setTimeout(res, 0)));
    const seite = () => [...document.querySelectorAll(".pl-seite:not([hidden]), .pl-fragen:not([hidden]), .pl-blatt:not([hidden])")].map((e) => e.textContent || "").join(" · ");
    const A = window.PL_APP || {}, Z = [], hat = "entscheidung" in A;
    window.PL_SEITE.frage("ueberblick", true); await ruhe(); await ruhe(); const tU = seite();
    if (!an) { const ok = !hat && !("entscheidungOeffnen" in A) && !/Entscheiden und ausführen/.test(tU); Z.push(`AUS : PL_APP.entscheidung absent=${!hat}, aucun bloc=${!/Entscheiden und ausführen/.test(tU)}`); return { ok, zeilen: Z }; }
    const M = A.entscheidung, enum_ = Object.keys(A).includes("entscheidung");
    Z.push(`AN : ${M ? `${M.faelle.length} Fälle · Einsatzzusagen ${M.einsatzzusagen} · Hebel ${M.faelle.reduce((s, f) => s + f.hebel.length, 0)} · Modi ${[...new Set(M.faelle.flatMap((f) => f.hebel.map((h) => h.modus)))].join(",")}` : "null"} · énumérable=${enum_}`);
    const okU = /Entscheiden und ausführen/.test(tU) && /So läuft eine Entscheidung/.test(tU) && /Handlung ≠ Ergebnis/.test(tU);
    // le bouton « Dossier öffnen » ouvre le niveau Dossier existant
    const kd = document.querySelector("[data-pl-ent-dossier]"); let dossier = "kein Knopf";
    if (kd) { kd.click(); await new Promise((res) => setTimeout(res, 2500)); const el = document.querySelector(".pl-innen"); dossier = el ? (el.innerText || "").replace(/\s+/g, " ").slice(0, 220) : "kein Inneres"; }
    Z.push(`Überblick=${okU} · Dossier : ${dossier.replace(/\s+/g, " ")}`);
    return { ok: !enum_ && okU && !!M && /Dossier|Entscheidung|Ausgeschaltet|nicht verfügbar/.test(dossier), zeilen: Z };
  }, an);
  if (an && r.ok) {   // un levier « In der App ausführen » ouvre l'écran existant (la coque change de vue), rien n'est écrit
    const vor = page.url();
    const k = await page.$("[data-pl-ent-ansicht]");
    if (k) { await page.evaluate(() => { const i = document.querySelector(".pl-innen .pli-zu, .pl-innen [data-zu]"); if (i) i.click(); }); await page.evaluate(() => { window.PL_SEITE.frage("ueberblick", true); }); await page.waitForTimeout(400);
      await page.evaluate(() => { const d = document.querySelector(".pl-eng details"); if (d) d.open = true; }); await page.waitForTimeout(200); const k2 = await page.$(".pl-eng details[open] [data-pl-ent-ansicht]") || await page.$("[data-pl-ent-ansicht=\"entscheidungen\"]"); const v = k2 ? await k2.getAttribute("data-pl-ent-ansicht") : null; if (k2) await k2.evaluate((el) => el.click());   // la couche « Dossier » ouverte recouvre la ville : le clic passe par l'élément (même gestionnaire) await page.waitForTimeout(1500);
      r.zeilen.push(`Hebel « ${v} » → URL ${vor.replace(/^https?:\/\/[^/]+/, "")} → ${page.url().replace(/^https?:\/\/[^/]+/, "")}`); r.ok = r.ok && page.url() !== vor; }
  }
  return r;
}
