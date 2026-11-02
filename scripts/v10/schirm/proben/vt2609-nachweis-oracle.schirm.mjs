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
import { stundenzettelLohnkosten } from "./_vt2609-leser.mjs";
// AUDIT 8, 08.10.2026 : les deux listes du Stundenzettel (l'homme, le mois)
// sont des JosanWahl (NachweisTab.jsx l.295 et l.302), plus des <select>.
// `stundenzettelWaehlen` du lecteur partagé cherche encore `.kf-lt-akt
// select` et rendait `selects: 0` à chaque appel : aucun homme n'était posé,
// et la relecture lisait le Stundenzettel resté à l'écran. Le choix passe par
// le sélecteur de la maison : l'homme par son nom EXACT (l'option porte
// `m.name`), le mois par son libellé recalculé (`monthLabel`, monatSetzen).
import { waehlen, monatSetzen } from "./_hauswahl.mjs";

/** Les deux listes vivent dans le `.kf-lt-akt` de la section STUNDENZETTEL ;
 *  la section se reconnaît au texte de son titre (`textContent`, que la CSS
 *  ne met pas en capitales). */
const ZETTEL = { sel: "section.sec", textSel: ".sec-t", text: "STUNDENZETTEL", genau: false, innen: ".kf-lt-akt" };

async function zettelSetzen(page, o, name, monat) {
  const wName = await waehlen(page, o, { innerhalb: ZETTEL, index: 0 }, name, { genau: true, marke: "zettel_name" });
  if (!wName.ok) return { ok: false, grund: `homme non posé : ${wName.grund}` };
  await o.attendre(500);
  const wMonat = await monatSetzen(page, o, { innerhalb: ZETTEL, index: 1 }, monat);
  if (!wMonat.ok) return { ok: false, grund: `mois non posé : ${wMonat.grund}`, name: wName.text };
  return { ok: true, name: wName.text, monat: wMonat.text, marke: wMonat.marke };
}

/** Relit Lohnkosten-Gesamt jusqu'à deux lectures égales de suite : la
 *  première lecture après un changement d'homme peut encore être celle du
 *  Stundenzettel précédent. */
async function lohnkostenStabil(page, o) {
  let vorher = await stundenzettelLohnkosten(page);
  for (let i = 0; i < 6; i++) {
    await o.attendre(600);
    const jetzt = await stundenzettelLohnkosten(page);
    if (jetzt === vorher && jetzt != null) return jetzt;
    vorher = jetzt;
  }
  return vorher;
}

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
        const w = await zettelSetzen(page, o, NAME[id], monat);
        o.mesure(`wahl_${id}_${monat}`, w);
        o.ok(w.ok,
          `${NAME[id]} · ${monat} : le Stundenzettel se pose sur l'homme et le mois${w.ok ? ` (lu « ${w.name} », « ${w.monat} »)` : `, motif : ${w.grund}`}`);
        // Une relecture sans la bonne fiche n'est pas une mesure : rien n'est
        // comparé à l'oracle quand l'homme ou le mois n'a pas été posé.
        if (!w.ok) continue;
        await o.attendre(1200);
        const lu = await lohnkostenStabil(page, o);
        const soll = eur(ORAKEL.nachweis.stdUndZulagen[id][monat]);
        o.mesure(`lohnkosten_${id}_${monat}`, lu);
        o.ok(norm(lu) === norm(soll), `${NAME[id]} · ${monat} : Lohnkosten-Gesamt = ${soll} (oracle) — lu ${lu}`);
      }
    }
  },
};
