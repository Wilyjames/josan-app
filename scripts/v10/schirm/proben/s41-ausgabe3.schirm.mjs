// ============================================================
//  05.09.2026 — S41 acte reel, fin : remplit le formulaire d'Ausgabe
//  (Baustelle P-S41-BAHNHOF-NORD, Menge 4, Direkt an Mitarbeiter,
//  Empfaenger P-MA-KOWALSKI) et VALIDE. Relit le Bestand et le Verlauf.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function ouvrirFormulaireAusgabe(page, o) {
  const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
  o.ok(navQr.ok, `ecran Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
  if (!navQr.ok) return false;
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
  await o.attendre(1000);
  return true;
}

async function setSelectByLabel(page, labelSource, optionText) {
  return page.evaluate((labelSrc, optText) => {
    const rx = new RegExp(labelSrc, "i");
    const lbl = [...document.querySelectorAll("label")].find((l) => rx.test((l.innerText || "")));
    if (!lbl) return "label_absent";
    const sel = lbl.querySelector("select");
    if (!sel) return "select_absent";
    const opt = [...sel.options].find((o2) => o2.textContent.trim() === optText || o2.textContent.trim().includes(optText));
    if (!opt) return "option_absente : " + [...sel.options].map((o2) => o2.textContent.trim()).join(" | ").slice(0, 200);
    sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok";
  }, labelSource, optionText);
}

export const probe = {
  nom: "s41-ausgabe3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S41 — validation reelle de l'Ausgabe",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;

    if (!(await ouvrirFormulaireAusgabe(page, o))) return;

    const rBaustelle = await setSelectByLabel(page, "BAUSTELLE", "P-S41-BAHNHOF-NORD");
    o.ok(rBaustelle === "ok", `s41 : la Baustelle « P-S41-BAHNHOF-NORD » se choisit dans le formulaire (lu: ${rBaustelle})`);
    await o.attendre(500);

    const rMenge = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /MENGE/i.test(l.innerText || ""));
      const input = lbl && lbl.querySelector("input");
      if (!input) return "input_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(input, "4");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return "ok";
    });
    o.ok(rMenge === "ok", `s41 : Menge=4 saisi (lu: ${rMenge})`);

    const rUebergabe = await setSelectByLabel(page, "ÜBERGABEART", "Direkt an Mitarbeiter");
    o.ok(rUebergabe === "ok", `s41 : Übergabeart « Direkt an Mitarbeiter / Baustelle » choisie (lu: ${rUebergabe})`);
    await o.attendre(500);

    const rEmpfaenger = await setSelectByLabel(page, "NIMMT ES MIT", "P-MA-KOWALSKI");
    o.ok(rEmpfaenger === "ok", `s41 : Empfaenger « P-MA-KOWALSKI » choisi (lu: ${rEmpfaenger})`);
    await o.attendre(500);

    const boutonsAvantSubmit = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean));
    o.mesure("s41_boutons_avant_submit", boutonsAvantSubmit);

    const submit = await page.evaluate(() => {
      const cibles = [...document.querySelectorAll("button")].filter((b) => /Ausgabe verbindlich buchen/i.test((b.innerText || "").trim()));
      const b = cibles[cibles.length - 1];
      if (!b) return "bouton_submit_absent";
      b.click();
      return "clique : " + b.innerText.trim();
    });
    o.mesure("s41_submit_resultat", submit);
    o.ok(/^clique/.test(submit), `s41 : le formulaire d'Ausgabe se valide (lu: ${submit})`);
    await o.attendre(1800);

    const corpsApres = await corps(page);
    o.mesure("s41_corps_apres_submit", corpsApres.slice(0, 500));
    const iRot = corpsApres.indexOf("P-ART-ROTLICHT");
    o.mesure("s41_ligne_rotlicht_apres_submit", iRot >= 0 ? corpsApres.slice(iRot, iRot + 200) : null);

    // Bestand & Radar : la vue de synthese Bestand.
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^Material$/i.test((x.innerText || "").trim())); });
  },
};
