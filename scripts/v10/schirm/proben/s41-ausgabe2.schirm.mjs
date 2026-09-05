// ============================================================
//  05.09.2026 — S41 acte reel, suite : ouvre le formulaire d'Ausgabe
//  (« ➡ Materialausgabe starten »), le remplit (empfaenger P-MA-KOWALSKI,
//  Baustelle P-S41-BAHNHOF-NORD, 4 unites), valide, et relit le Bestand.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s41-ausgabe2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S41 — formulaire d'Ausgabe reel",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;
    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, `ecran Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    if (!navQr.ok) return;
    await o.attendre(1200);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
    await o.attendre(1200);
    const ouvert = await page.evaluate(() => {
      const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-ART-ROTLICHT"));
      let noeud = feuille;
      for (let i = 0; i < 8 && noeud; i++, noeud = noeud.parentElement) {
        const btn = [...noeud.querySelectorAll("button")].find((b) => /Ausgeben/i.test(b.innerText || ""));
        if (btn) { btn.click(); return true; }
      }
      return false;
    });
    o.ok(ouvert, "s41 : la carte P-ART-ROTLICHT se rouvre");
    await o.attendre(1000);
    const clicStarter = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || ""));
      if (!b) return false; b.click(); return true;
    });
    o.ok(clicStarter, "s41 : « Materialausgabe starten » se clique");
    await o.attendre(1200);

    const champs = await page.evaluate(() => ({
      labels: [...document.querySelectorAll("label")].map((l) => (l.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean),
      inputs: [...document.querySelectorAll("input")].map((i) => ({ placeholder: i.placeholder, type: i.type, list: i.getAttribute("list") })),
      selects: [...document.querySelectorAll("select")].map((s) => ({ options: [...s.options].map((op) => op.textContent.trim()).slice(0, 15) })),
      datalists: [...document.querySelectorAll("datalist")].map((d) => ({ id: d.id, options: [...d.options].map((op) => op.value).slice(0, 10) })),
      corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 900),
    }));
    o.mesure("s41_ausgabe2_champs", champs);
  },
};
