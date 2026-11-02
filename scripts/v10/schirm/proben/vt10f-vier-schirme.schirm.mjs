// ============================================================
//  VT10F · LES QUATRE ÉCRANS — le monde prouvé à blanc se voit sur staging.
//
//  10.09.2026. `semis-staging.mjs` a versé la photo du monde VT10F
//  (WELT-DUMP.json : T01…T06, VT10F-B01…B04, plans du 24.09 au 07.10.2026 — 14 jours ; la première semaine de plan reste celle du 21.09)
//  dans le staging. Cette sonde ne sème rien et ne juge pas l'application :
//  elle relit, sous la session du couloir, que chacun des quatre écrans
//  porte ce que les bancs ont prouvé — sinon un vert à blanc ne dit rien
//  de l'écran (« un banc n'est pas un navigateur »).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const MA = ["T01 Adrian Kessler", "T02 Camille Perrin", "T03 Oliver Grant", "T04 Emre Yıldız", "T05 Kamil Nowak", "T06 Andrei Popescu"];
const BAUSTELLEN = ["VT10F-B01 Frankfurt", "VT10F-B02 Mannheim", "VT10F-B03 Karlsruhe", "VT10F-B04 Stuttgart"];
const WOCHE = "21.09-27.09.26";

const texte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const compte = (t, liste) => liste.filter((x) => t.includes(x));

export const probe = {
  nom: "vt10f-vier-schirme",
  braucht: "sitzung",
  origine: "VT10F · CONTRAT.md §2 (le monde) — semis-staging.mjs du 10.09.2026",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    // ① Stammdaten : les six Mitarbeiter du monde
    const n1 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(n1.ok, "écran Stammdaten atteint");
    await o.attendre(1200);
    const nomsStamm = await page.evaluate(() => [...document.querySelectorAll('td[data-lbl="Name"] input')].map((i) => i.value));
    const maVus = MA.filter((m) => nomsStamm.includes(m));
    o.mesure("stammdaten_vt10f", maVus);
    o.ok(maVus.length === MA.length, `Stammdaten : les ${MA.length} Mitarbeiter VT10F sont là (vus : ${maVus.length})`);

    // ② Wochenplan, semaine du 21.09 : les quatre Baustellen
    const n2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(n2.ok, "écran Wochenplan atteint");
    await o.attendre(1500);
    const semaine = await page.evaluate((w) => {
      const sel = document.querySelector(".wp select") || [...document.querySelectorAll("select")].find((s) => [...s.options].some((op) => op.textContent.includes(w)));
      if (!sel) return { ok: false, grund: "sélecteur de semaine introuvable" };
      const op = [...sel.options].find((x) => x.textContent.includes(w));
      if (!op) return { ok: false, grund: "semaine absente", options: [...sel.options].map((x) => x.textContent).slice(0, 8) };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, op.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, libelle: op.textContent };
    }, WOCHE);
    o.mesure("woche_gewaehlt", semaine);
    o.ok(semaine.ok, `la semaine ${WOCHE} se choisit dans le Wochenplan${semaine.ok ? "" : " — " + semaine.grund}`);
    await o.attendre(1800);
    const tPlan = await texte(page);
    const bsVus = compte(tPlan, BAUSTELLEN);
    o.mesure("wochenplan_baustellen", bsVus);
    o.ok(bsVus.length >= 3, `Wochenplan ${WOCHE} : les Baustellen VT10F sont posées (vues : ${bsVus.join(", ") || "aucune"})`);

    // ③ Lohn-Monat : septembre 2026 porte les Mitarbeiter du monde
    const n3 = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(n3.ok, "écran Lohn-Monat atteint");
    await o.attendre(1800);
    const moisOk = await page.evaluate(() => {
      const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((op) => /2026-09|September 2026/.test(op.textContent + op.value)));
      if (!sel) return { ok: false, grund: "aucun sélecteur de mois avec septembre 2026" };
      const op = [...sel.options].find((x) => /2026-09|September 2026/.test(x.textContent + x.value));
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, op.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, libelle: op.textContent };
    });
    o.mesure("lohnmonat_september", moisOk);
    await o.attendre(1800);
    const tLohn = await texte(page);
    const maLohn = MA.filter((m) => tLohn.includes(m.split(" ")[0]));
    o.mesure("lohnmonat_vt10f", maLohn);
    // Le mois se choisit dans une BARRE de mois, pas un <select> : septembre
    // 2026 est le mois courant, il suffit qu'il soit écrit à l'écran.
    const septembre = moisOk.ok || /September 2026|2026-09/.test(tLohn);
    o.ok(septembre && maLohn.length >= 4, `Lohn-Monat septembre 2026 : les Mitarbeiter VT10F y ont une ligne (mois ${septembre ? "à l'écran" : "ABSENT"}, vus : ${maLohn.length}/${MA.length})`);

    // ④ Rentabilité : les Baustellen VT10F et leur Erlös
    const n4 = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    o.ok(n4.ok, "écran Rentabilität atteint");
    await o.attendre(2000);
    const tStat = await texte(page);
    const bsStat = compte(tStat, BAUSTELLEN);
    o.mesure("rentabilitaet_vt10f", bsStat);
    o.ok(bsStat.length >= 3, `Rentabilität : les Baustellen VT10F apparaissent (vues : ${bsStat.join(", ") || "aucune"})`);
  },
};
