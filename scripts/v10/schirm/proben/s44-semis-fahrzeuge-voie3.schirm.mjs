// ============================================================
//  05.09.2026 — S44, SOL : 3 vehicules P-FZ-HAN-JS-207 (TÜV 31.08.2026,
//  EXPIRE), P-FZ-HAN-JS-412 (TÜV 30.09.2026), P-FZ-HAN-JS-88 (TÜV
//  14.02.2027) — semes a l'ecran, role Fuhrpark, FUHRPARK > Fahrzeugliste.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutons = (page) => page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean));

async function frapperVisible(page, o, elGetterSrc, texte, effacerAvant) {
  const pos = await page.evaluate((fnSrc) => {
    // eslint-disable-next-line no-eval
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

const VEHICULES = [
  { kennzeichen: "P-FZ-HAN-JS-207", marke: "Ford Transit", tuev: "2026-08-31" },
  { kennzeichen: "P-FZ-HAN-JS-412", marke: "VW Crafter", tuev: "2026-09-30" },
  { kennzeichen: "P-FZ-HAN-JS-88", marke: "VW Caddy", tuev: "2027-02-14" },
];

export const probe = {
  nom: "s44-semis-fahrzeuge-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md AUTEUR 3, troupe S44 — Fahrzeuge P-FZ-HAN-JS-207/412/88",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s44 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s44 : Administrator actif au depart");

    const roleFuhrpark = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFuhrpark.ok, `s44 : role Fuhrpark actif${roleFuhrpark.ok ? "" : ` — ${roleFuhrpark.grund}`}`);
    if (!roleFuhrpark.ok) return;

    const nav = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(nav.ok, `s44 : ecran FUHRPARK > Fahrzeugliste atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1200);

    let corpsAvant = await corps(page);
    o.mesure("s44_deja_semes_avant", VEHICULES.reduce((acc, v) => ({ ...acc, [v.kennzeichen]: corpsAvant.includes(v.kennzeichen) }), {}));

    o.mesure("s44_boutons_fahrzeugliste", (await boutons(page)).slice(0, 30));

    for (const v of VEHICULES) {
      if (corpsAvant.includes(v.kennzeichen)) continue;
      const clicPlus = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Fahrzeug hinzuf.gen/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; });
      o.ok(clicPlus, `s44 : « + Fahrzeug » se clique pour ${v.kennzeichen}`);
      if (!clicPlus) continue;
      await o.attendre(800);
      o.mesure(`s44_champs_formulaire_${v.kennzeichen}`, await page.evaluate(() => [...document.querySelectorAll("label")].map((l) => (l.innerText || "").trim().slice(0, 60))));

      const okKennz = await frapperVisible(page, o,
        `() => { const lbl = [...document.querySelectorAll('label')].find((l) => /Kennzeichen/i.test(l.innerText||'')); return lbl && lbl.querySelector('input'); }`, v.kennzeichen, true);
      o.ok(okKennz, `s44 : Kennzeichen « ${v.kennzeichen} » saisi`);
      const okMarke = await frapperVisible(page, o,
        `() => { const lbl = [...document.querySelectorAll('label')].find((l) => /Marke|Modell|Fahrzeugtyp/i.test(l.innerText||'')); return lbl && lbl.querySelector('input'); }`, v.marke, true);
      o.mesure(`s44_marke_pose_${v.kennzeichen}`, okMarke);
      // TÜV — souvent un input[type=date]
      const okTuev = await page.evaluate((datum) => {
        const lbl = [...document.querySelectorAll("label")].find((l) => /T.V/i.test(l.innerText || ""));
        const input = lbl && lbl.querySelector("input");
        if (!input) return "absent";
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(input, datum);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
        return "ok:" + input.value;
      }, v.tuev);
      o.mesure(`s44_tuev_pose_${v.kennzeichen}`, okTuev);
      await o.attendre(400);

      const submit = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Speichern|Anlegen|Hinzuf.gen/i.test(x.innerText || "") && x.offsetParent !== null);
        if (!b) return "bouton_absent : " + [...document.querySelectorAll("button")].filter((x) => x.offsetParent !== null).map((x) => x.innerText.trim()).join(" | ").slice(0, 300);
        const dis = b.disabled;
        b.click();
        return `clique(disabled_avant=${dis}) : ${b.innerText.trim()}`;
      });
      o.mesure(`s44_submit_${v.kennzeichen}`, submit);
      o.ok(/^clique/.test(submit), `s44 : le formulaire du vehicule ${v.kennzeichen} se valide (lu: ${submit})`);
      await o.attendre(1500);
      corpsAvant = await corps(page);
    }

    await o.attendre(800);
    const corpsFinal = await corps(page);
    for (const v of VEHICULES) {
      o.ok(corpsFinal.includes(v.kennzeichen), `s44 : « ${v.kennzeichen} » est lisible dans FUHRPARK > Fahrzeugliste apres semis`);
    }
    o.mesure("s44_bilan_semis", VEHICULES.map((v) => ({ kennzeichen: v.kennzeichen, present: corpsFinal.includes(v.kennzeichen) })));
  },
};
