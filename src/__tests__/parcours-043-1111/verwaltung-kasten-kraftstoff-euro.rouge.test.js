// ROUGE VOULU : la Verwaltung lit les euros du carburant (87,40 € ; Tankbeleg 64,90 €) dans le Baustellenkasten du Wochenplan, alors que le Baustellen-Postfach du MÊME chantier les masque (« ••• ») — à verdir par la correction dans src/legacy/App.jsx (l. 11099, 11104, 11111 : euro(...) → betragFormat(drole, euro)(...))
// ============================================================
//  PARCOURS 043 (11.11.2026) — Verwaltung · Tank/Kraftstoff, au bureau (1366×768) ET au téléphone (390×844).
//
//  Décision du propriétaire du 10.11.2026 (écrans M6, src/modules/dateien/postfachGeld.js) : « Les montants en € ne
//  s'affichent qu'aux profils argent (Kraftstoff/Fuhrpark, GF, Lohn), avec la même règle que la Wochenbilanz. Les
//  autres profils voient les messages, mais pas les montants. » La Verwaltung n'est pas un profil argent
//  (BILANZ_SECS.verwaltung = socle, sans le bloc 04).
//
//  Geste réel : Verwaltung → Wochenplan (lecture seule) → clic sur le Kasten « Karlsruhe Gbf » → section
//  « ⛽ Kraftstoff & Tankbelege ». Obtenu : « Σ Verbrauch 220,0 km · 17,6 L · 87,40 € » et « Bank Fahrer Eins — 📝 Bank ·
//  64,90 € ». Puis Baustellen-Postfach, même chantier : « KOSTEN ••• », « ⛽ Bank Fahrer Eins ••• ». Deux écrans,
//  deux vérités pour le même chiffre ; l'un des deux montre ce que la décision du 10.11 cache.
//  Cause : PlanEdit.renderKasten (App.jsx 11099 `euro(kf.betrag)`, 11104 `euro(pauschalAnteil)`, 11111
//  `euro(t.belegBetrag)` / `euro(t.betragGesendet)`) n'est pas passé par `betragFormat(drole, …)`.
//  Témoin : la Geschäftsführung (profil argent) voit 87,40 € aux DEUX endroits — la correction ne doit rien lui ôter.
//  Monde inventé ; réseau bloqué hors 127.0.0.1 ; aucune source modifiée par ce banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { CHROME, parcoursStarten, menueOeffnen, kraftstoffSaeen } from "./_parcours-welt.mjs";

const ZEIT = 360000;

async function kastenKraftstoffLesen(page) {
  await menueOeffnen(page, "plan");   // la tête « Disposition » : selon le profil, elle s'ouvre sur le Wochenplan ou sur une autre vue de la Zentrale
  if (!/\/plan/.test(page.url())) { await page.locator("button, a, [role=tab]", { hasText: "Die Woche planen" }).first().click(); await page.waitForTimeout(4500); }
  const kand = page.locator("text=Karlsruhe Gbf");
  const n = await kand.count();
  for (let i = 0; i < n && !(await page.$("#k2-detail .k2-fuel")); i++) { await kand.nth(i).click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(800); }
  await page.waitForSelector("#k2-detail .k2-fuel", { timeout: 20000 });
  return page.evaluate(() => document.querySelector("#k2-detail .k2-fuel").innerText.replace(/\s+/g, " "));
}
async function postfachKraftstoffLesen(page) {
  await menueOeffnen(page, "postfach");
  await page.waitForFunction(() => /KRAFTSTOFF & TANKBELEGE/.test(document.body.innerText), null, { timeout: 20000 });
  return page.evaluate(() => { const t = document.body.innerText; const i = t.indexOf("KRAFTSTOFF & TANKBELEGE"); return t.slice(i, t.indexOf("MATERIAL", i)).replace(/\s+/g, " "); });
}

describe.skipIf(!CHROME)("Parcours 043 — la Verwaltung ne lit aucun euro du carburant, ni au Postfach ni au Wochenplan", () => {
  for (const mobil of [false, true]) {
    it(`Verwaltung ${mobil ? "390×844" : "1366×768"} : Kasten du Wochenplan et Postfach disent la même chose — « ••• », pas 87,40 €`, async () => {
      const s = await parcoursStarten({ drole: "verwaltung", mobil, vorbereiten: kraftstoffSaeen });
      try {
        const postfach = await postfachKraftstoffLesen(s.page);
        expect(postfach, "Postfach (déjà juste)").toContain("•••");
        expect(postfach).not.toMatch(/87,40|64,90/);
        const kasten = await kastenKraftstoffLesen(s.page);
        expect(kasten, "le Kasten montre bien la section carburant").toMatch(/220,0 km/);
        // ROUGE aujourd'hui : « 87,40 € » et « 64,90 € »
        expect(kasten, "Wochenplan · Kasten · Kraftstoff & Tankbelege").not.toMatch(/87,40|64,90/);
        expect(kasten).toContain("•••");
        expect(s.konsole, "console").toEqual([]);
        expect(s.fremd, "réseau hors banc").toEqual([]);
      } finally { await s.ende(); }
    }, ZEIT);
  }
  it("témoin : la Geschäftsführung (profil argent) lit 87,40 € au Kasten comme au Postfach", async () => {
    const s = await parcoursStarten({ drole: "chefin", vorbereiten: kraftstoffSaeen });
    try {
      expect(await postfachKraftstoffLesen(s.page)).toMatch(/87,4/);
      expect(await kastenKraftstoffLesen(s.page)).toMatch(/87,40/);
    } finally { await s.ende(); }
  }, ZEIT);
});
