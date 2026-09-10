// ============================================================
//  VT2609 · LE STUNDENZETTEL CONTRE L'ORACLE — « Nachweis ↔ Lohn delta 0,00 ».
//
//  Copie généralisée de vt10f-nachweis-oracle. L'oracle porte, pour chacun
//  des quinze Mitarbeiter et pour chaque mois de la période, ce que le
//  Stundenzettel IMPRIME en Lohnkosten-Gesamt (`nachweis.stdUndZulagen`), et
//  affirme que son écart au Lohn-Monat est de 0,00 € (`nachweis.delta`,
//  `nachweis.dokumente` = 30 = 15 hommes × 2 mois). La sonde relit le panneau
//  « Lohnkosten » du Stundenzettel pour CHAQUE Mitarbeiter du monde, chaque
//  mois, et compare au centime — jamais un sous-ensemble écrit en dur.
//  Lecture seule.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, NAME, MA_IDS, eur, norm, anfang } from "./_vt2609-gemeinsam.mjs";

async function versNachweis(page, o) {
  for (let versuch = 0; versuch < 2; versuch++) {
    await klickText(page, "Nachweis", { genau: true });
    for (let i = 0; i < 10; i++) {
      await o.attendre(700);
      const ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      if (ok) return true;
    }
  }
  return false;
}
const waehle = (page, name, monat) => page.evaluate((name, monat) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { section: false };
  const sels = [...s.querySelectorAll(".kf-lt-akt select")];
  if (sels.length < 2) return { section: true, selects: sels.length };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  const opt = (sel, v) => [...sel.options].some((o) => o.value === v);
  const nomOffert = opt(sels[0], name), moisOffert = opt(sels[1], monat);
  setter.call(sels[0], name); sels[0].dispatchEvent(new Event("change", { bubbles: true }));
  setter.call(sels[1], monat); sels[1].dispatchEvent(new Event("change", { bubbles: true }));
  return { section: true, nomOffert, moisOffert, nomPose: sels[0].value, moisPose: sels[1].value };
}, name, monat);
const lohnkosten = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  if (!panel) return null;
  const tr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt");
  const tds = tr ? tr.querySelectorAll("td") : null;
  return tds ? tds[tds.length - 1].innerText.trim() : null;
});

export const probe = {
  nom: "vt2609-nachweis-oracle",
  braucht: "sitzung",
  origine: "VT2609 · orakel.json nachweis.stdUndZulagen (30 documents, delta Nachweis ↔ Lohn = 0,00)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1500);
    o.ok(await versNachweis(page, o), "l'onglet Nachweis (Stundenzettel) s'ouvre");
    for (const id of MA_IDS) {
      for (const monat of ORAKEL.periode.monate) {
        const w = await waehle(page, NAME[id], monat);
        o.mesure(`wahl_${id}_${monat}`, w);
        o.ok(w.section && w.nomOffert && w.moisOffert && w.nomPose === NAME[id] && w.moisPose === monat,
          `${NAME[id]} · ${monat} : le Stundenzettel se pose sur l'homme et le mois`);
        await o.attendre(1200);
        const lu = await lohnkosten(page);
        const soll = eur(ORAKEL.nachweis.stdUndZulagen[id][monat]);
        o.mesure(`lohnkosten_${id}_${monat}`, lu);
        o.ok(norm(lu) === norm(soll), `${NAME[id]} · ${monat} : Lohnkosten-Gesamt = ${soll} (oracle) — lu ${lu}`);
      }
    }
  },
};
