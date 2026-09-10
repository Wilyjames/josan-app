// ============================================================
//  VT10F · LE STUNDENZETTEL CONTRE L'ORACLE — « Nachweis ↔ Lohn delta 0,00 ».
//
//  L'oracle porte, pour chacun des six Mitarbeiter et pour septembre et
//  octobre 2026, ce que le Stundenzettel IMPRIME en Lohnkosten-Gesamt
//  (`nachweis.stdUndZulagen`), et affirme que son écart au Lohn-Monat est
//  de 0,00 €. La sonde relit le panneau « Lohnkosten » du Stundenzettel pour
//  T01, T02 et T05, deux mois chacun, et compare au centime. Lecture seule.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, NAME, eur, norm, anfang } from "./_vt10f-gemeinsam.mjs";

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
  nom: "vt10f-nachweis-oracle",
  braucht: "sitzung",
  origine: "VT10F · orakel.json nachweis.stdUndZulagen (delta Nachweis ↔ Lohn = 0,00)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1500);
    o.ok(await versNachweis(page, o), "l'onglet Nachweis (Stundenzettel) s'ouvre");
    for (const id of ["t01", "t02", "t05"]) {
      for (const monat of ["2026-09", "2026-10"]) {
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
