import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function frapperVisible(page, o, elGetterSrc, texte, effacerAvant) {
  const pos = await page.evaluate((fnSrc) => {
    const el = eval(fnSrc)();
    if (!el) return null;
    el.scrollIntoView({ block: "center" }); el.focus();
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, elGetterSrc);
  if (!pos) return false;
  await page.mouse.click(pos.x, pos.y);
  await o.attendre(150);
  if (effacerAvant) { await page.keyboard.down("Control"); await page.keyboard.press("KeyA"); await page.keyboard.up("Control"); await page.keyboard.press("Backspace"); }
  await page.keyboard.type(texte, { delay: 30 });
  return true;
}

export const probe = {
  nom: "s44-retry-creation-207",
  braucht: "sitzung",
  origine: "S44 — nouvelle tentative de creation de P-FZ-HAN-JS-207, TÜV pose par VRAIE frappe clavier (pas un setter JS), attente plus longue, capture de tout message d'erreur",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const roleFuhrpark = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFuhrpark.ok, `role Fuhrpark${roleFuhrpark.ok ? "" : ` — ${roleFuhrpark.grund}`}`);
    if (!roleFuhrpark.ok) return;
    const nav = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(nav.ok, `Fahrzeugliste${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(1200);

    const clicPlus = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Fahrzeug hinzuf.gen/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; });
    o.ok(clicPlus, "« + Fahrzeug hinzufügen » se clique");
    if (!clicPlus) return;
    await o.attendre(1000);

    const okKennz = await frapperVisible(page, o,
      `() => { const lbl = [...document.querySelectorAll('label')].find((l) => /Kennzeichen/i.test(l.innerText||'')); return lbl && lbl.querySelector('input'); }`, "P-FZ-HAN-JS-207", true);
    o.ok(okKennz, "Kennzeichen saisi par vraie frappe");
    await o.attendre(300);

    // TÜV par VRAIE frappe clavier (format jj.mm.aaaa tape directement dans le champ date, comme un utilisateur).
    const posTuev = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /T.V/i.test(l.innerText || ""));
      const input = lbl && lbl.querySelector("input");
      if (!input) return null;
      input.scrollIntoView({ block: "center" }); input.focus();
      const r = input.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, type: input.type };
    });
    o.mesure("tuev_input_type", posTuev);
    if (posTuev) {
      await page.mouse.click(posTuev.x, posTuev.y);
      await o.attendre(200);
      // input[type=date] : la frappe attend le format local du navigateur (souvent MMDDYYYY ou DDMMYYYY selon locale Chrome — on tape les chiffres, le widget les repartit).
      await page.keyboard.type("08312026", { delay: 60 });
    }
    await o.attendre(500);
    const tuevValeurApres = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /T.V/i.test(l.innerText || ""));
      const input = lbl && lbl.querySelector("input");
      return input ? input.value : null;
    });
    o.mesure("tuev_valeur_apres_frappe", tuevValeurApres);

    const boutonAvant = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Speichern" && x.offsetParent !== null);
      return b ? { disabled: b.disabled, title: b.title } : "absent";
    });
    o.mesure("bouton_speichern_avant_clic", boutonAvant);

    const submit = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Speichern" && x.offsetParent !== null);
      if (!b) return "absent";
      b.click();
      return "clique";
    });
    o.mesure("submit_resultat", submit);
    await o.attendre(3000);

    const corpsApres = await corps(page);
    o.mesure("corps_immediatement_apres_submit", corpsApres.slice(0, 500));
    const erreurVisible = await page.evaluate(() => {
      const els = [...document.querySelectorAll("[class*=error],[class*=fehler],[role=alert],.toast")];
      return els.map((e) => (e.innerText || "").trim()).filter(Boolean);
    });
    o.mesure("messages_erreur_visibles", erreurVisible);

    // Ferme le formulaire s'il est encore ouvert (Abbrechen ou ✕), puis relit le compte.
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Abbrechen" && x.offsetParent !== null); if (b) b.click(); });
    await o.attendre(1000);
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(2000);
    await profilWechseln(page, o, "Administrator");
    await profilWechseln(page, o, "Fuhrpark");
    const navFinal = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navFinal.ok, `Fahrzeugliste (relecture apres rechargement complet)${navFinal.ok ? "" : ` — ${navFinal.grund}`}`);
    await o.attendre(1500);
    const cFinal = await corps(page);
    const mCompteFinal = cFinal.match(/FAHRZEUGE\s*\((\d+)\)/);
    o.mesure("compte_fahrzeuge_final_apres_rechargement", mCompteFinal ? mCompteFinal[1] : null);
    o.ok(cFinal.includes("P-FZ-HAN-JS-207"), `ACTE : P-FZ-HAN-JS-207 est lisible apres rechargement COMPLET de la page (lu: present=${cFinal.includes("P-FZ-HAN-JS-207")}, compte=${mCompteFinal ? mCompteFinal[1] : "?"})`);
  },
};
