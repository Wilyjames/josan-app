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
// 08.10.2026 — les deux lecteurs du Stundenzettel (poser l homme et le mois,
// relire Lohnkosten-Gesamt) ont demenage dans `_vt2609-leser.mjs`.
import { stundenzettelWaehlen, stundenzettelLohnkosten } from "./_vt2609-leser.mjs";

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
        const w = await stundenzettelWaehlen(page, NAME[id], monat);
        o.mesure(`wahl_${id}_${monat}`, w);
        o.ok(w.section && w.nomOffert && w.moisOffert && w.nomPose === NAME[id] && w.moisPose === monat,
          `${NAME[id]} · ${monat} : le Stundenzettel se pose sur l'homme et le mois`);
        await o.attendre(1200);
        const lu = await stundenzettelLohnkosten(page);
        const soll = eur(ORAKEL.nachweis.stdUndZulagen[id][monat]);
        o.mesure(`lohnkosten_${id}_${monat}`, lu);
        o.ok(norm(lu) === norm(soll), `${NAME[id]} · ${monat} : Lohnkosten-Gesamt = ${soll} (oracle) — lu ${lu}`);
      }
    }
  },
};
