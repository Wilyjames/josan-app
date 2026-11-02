import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const VEHICULES = [
  { kennzeichen: "P-FZ-HAN-JS-207", tuev: "31082026" },
  { kennzeichen: "P-FZ-HAN-JS-412", tuev: "30092026" },
  { kennzeichen: "P-FZ-HAN-JS-88", tuev: "14022027" },
];

async function clicVisible(page, x, y) { await page.mouse.click(x, y); }

export const probe = {
  nom: "s44-creation-precise",
  braucht: "sitzung",
  origine: "S44 — creation des 3 vehicules, bouton Speichern DU FORMULAIRE (ancetre commun avec Kennzeichen), jamais le premier « Speichern » de la page (celui des reglages Verbrauch)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const roleFuhrpark = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFuhrpark.ok, `role Fuhrpark${roleFuhrpark.ok ? "" : ` — ${roleFuhrpark.grund}`}`);
    if (!roleFuhrpark.ok) return;

    for (const v of VEHICULES) {
      const nav = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
      o.ok(nav.ok, `Fahrzeugliste atteint pour ${v.kennzeichen}${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (!nav.ok) continue;
      await o.attendre(1200);
      const dejaLa = (await corps(page)).includes(v.kennzeichen);
      if (dejaLa) { o.mesure(`s44_${v.kennzeichen}_deja_la`, true); continue; }

      const clicPlus = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Fahrzeug hinzuf.gen/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; });
      o.ok(clicPlus, `« + Fahrzeug hinzufügen » se clique (${v.kennzeichen})`);
      if (!clicPlus) continue;
      await o.attendre(1000);

      // Kennzeichen : vraie frappe.
      const posKennz = await page.evaluate(() => {
        const lbl = [...document.querySelectorAll("label")].find((l) => /Kennzeichen/i.test(l.innerText || ""));
        const input = lbl && lbl.querySelector("input");
        if (!input) return null;
        input.scrollIntoView({ block: "center" }); input.focus();
        const r = input.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      if (posKennz) { await clicVisible(page, posKennz.x, posKennz.y); await o.attendre(150); await page.keyboard.type(v.kennzeichen, { delay: 25 }); }
      o.mesure(`s44_${v.kennzeichen}_kennz_pos`, posKennz);

      // TÜV : clique sur le PREMIER segment (mois) du widget natif et tape 3 groupes avec Tab entre eux.
      const posTuev = await page.evaluate(() => {
        const lbl = [...document.querySelectorAll("label")].find((l) => /T.V/i.test(l.innerText || ""));
        const input = lbl && lbl.querySelector("input");
        if (!input) return null;
        input.scrollIntoView({ block: "center" });
        const r = input.getBoundingClientRect();
        return { x: r.x + 15, y: r.y + r.height / 2 };
      });
      if (posTuev) {
        await clicVisible(page, posTuev.x, posTuev.y);
        await o.attendre(200);
        const [mm, dd, yyyy] = [v.tuev.slice(0, 2), v.tuev.slice(2, 4), v.tuev.slice(4)];
        await page.keyboard.type(mm, { delay: 80 });
        await page.keyboard.type(dd, { delay: 80 });
        await page.keyboard.type(yyyy, { delay: 80 });
      }
      await o.attendre(400);
      const tuevValeur = await page.evaluate(() => {
        const lbl = [...document.querySelectorAll("label")].find((l) => /T.V/i.test(l.innerText || ""));
        const input = lbl && lbl.querySelector("input");
        return input ? input.value : null;
      });
      o.mesure(`s44_${v.kennzeichen}_tuev_valeur`, tuevValeur);

      // Le bouton Speichern DU FORMULAIRE : partage un ancetre proche avec le champ Kennzeichen.
      const submit = await page.evaluate(() => {
        const lbl = [...document.querySelectorAll("label")].find((l) => /Kennzeichen/i.test(l.innerText || ""));
        const input = lbl && lbl.querySelector("input");
        if (!input) return "kennzeichen_absent";
        let noeud = input;
        for (let i = 0; i < 10 && noeud; i++, noeud = noeud.parentElement) {
          const boutons = [...noeud.querySelectorAll("button")].filter((b) => b.offsetParent !== null);
          const b = boutons.find((x) => /Speichern|Anlegen|Hinzuf.gen/i.test(x.innerText || "") && !/Fahrzeug hinzuf.gen/i.test(x.innerText || ""));
          if (b) { const dis = b.disabled; b.click(); return `clique(niveau=${i}, texte="${b.innerText.trim()}", disabled_avant=${dis})`; }
        }
        return "bouton_absent_dans_les_10_ancetres";
      });
      o.mesure(`s44_${v.kennzeichen}_submit`, submit);
      o.ok(/^clique/.test(submit), `formulaire ${v.kennzeichen} valide (lu: ${submit})`);
      await o.attendre(2500);
    }

    // Relecture INDEPENDANTE finale, apres rechargement complet.
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(2000);
    await profilWechseln(page, o, "Administrator");
    await profilWechseln(page, o, "Fuhrpark");
    const navFinal = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navFinal.ok, `Fahrzeugliste (relecture finale)${navFinal.ok ? "" : ` — ${navFinal.grund}`}`);
    await o.attendre(1500);
    const cFinal = await corps(page);
    const mCompte = cFinal.match(/FAHRZEUGE\s*\((\d+)\)/);
    o.mesure("s44_compte_final", mCompte ? mCompte[1] : null);
    for (const v of VEHICULES) {
      o.ok(cFinal.includes(v.kennzeichen), `ACTE : ${v.kennzeichen} lisible apres rechargement complet (lu: ${cFinal.includes(v.kennzeichen)})`);
      if (cFinal.includes(v.kennzeichen)) {
        const i = cFinal.indexOf(v.kennzeichen);
        o.mesure(`s44_${v.kennzeichen}_extrait_final`, cFinal.slice(Math.max(0, i - 20), i + 150));
      }
    }
  },
};
