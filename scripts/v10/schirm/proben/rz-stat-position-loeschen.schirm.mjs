// ============================================================
//  VT2609 · rz-stat-position-loeschen — RETIRER UNE POSITION D'ESSAI.
//
//  11.09.2026. Un agent a éprouvé la répartition à quatre décimales avec une
//  position jetable de 1 000 € en catégorie « material », partagée 62,5001 %
//  sur Frankfurt et 37,4999 % sur Mannheim, et ne l'a pas retirée. L'écran
//  Rentabilität lit donc 625,00 € et 375,00 € de trop dans la colonne
//  Material de ces deux chantiers, exactement les deux derniers écarts de
//  l'oracle sur cette colonne. Une donnée d'essai qui reste est un faux
//  rouge pour tout le monde ensuite.
//
//  L'écran Kostenmodell du Statistiker porte « Löschen » sur chaque position
//  propre, avec un motif obligatoire. On ne touche QUE la position nommée.
//
//  params : { bezeichnung, betrag }
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";

// AUDIT LOT 7 (08.10.2026). La carte se cherchait dans TOUTE la page par
// sous-chaîne (« 1000,00 » dans « 11000,00 € », le libellé n'importe où) ;
// et surtout, une position supprimée ne disparaît pas de l'écran : elle
// passe dans la section du Papierkorb (gelöschte eigene Kosten), avec son
// libellé et son montant. La relecture la retrouvait donc là et rendait FAIL
// « se relit encore » après une suppression réussie. La carte se cherche
// désormais dans la seule section « EIGENE KOSTEN (n) », titre comparé
// entier (`.kf-item-t` sans 💶) et montant entier dans sa pastille.
/** La carte de CETTE position propre, et ses boutons ; elle est marquée
 *  `data-sonde="lot7-position"` pour que le clic vise la même. `sektion`
 *  faux veut dire « section pas encore rendue », jamais « position partie ». */
function lirePosition(page, bez, betrag) {
  return page.evaluate(({ bez, betrag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const euro = Number(betrag).toFixed(2).replace(".", ",");
    for (const x of document.querySelectorAll('[data-sonde="lot7-position"]')) x.removeAttribute("data-sonde");
    const sek = [...document.querySelectorAll("section.sec")].find((s) => /^EIGENE KOSTEN \(\d+\)$/i.test(n((s.querySelector(".sec-t") || {}).innerText)));
    if (!sek) return { gefunden: false, sektion: false, vus: [] };
    const boites = [...sek.querySelectorAll(".kf-item")];
    const alle = boites.filter((k) => n((k.querySelector(".kf-item-t") || {}).innerText).replace(/^💶\s*/, "") === bez
      && new RegExp("^" + euro + "\\s*€$").test(n((k.querySelector(".kf-chip") || {}).innerText)));
    const cible = alle[0];
    if (!cible) return { gefunden: false, sektion: true, anzahl: 0, vus: boites.map((k) => n(k.innerText).slice(0, 70)).filter(Boolean).slice(0, 14) };
    cible.setAttribute("data-sonde", "lot7-position");
    return { gefunden: true, sektion: true, anzahl: alle.length, texte: n(cible.innerText).slice(0, 240), boutons: [...cible.querySelectorAll("button")].map((b) => n(b.innerText)) };
  }, { bez, betrag });
}

/** Clique le bouton de suppression de la position marquée par lirePosition. */
async function cliquerLoeschen(page, bez, betrag) {
  const lu = await lirePosition(page, bez, betrag);
  if (!lu.gefunden) return { ok: false, grund: "position introuvable au moment du clic" };
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cible = document.querySelector('[data-sonde="lot7-position"]');
    if (!cible) return { ok: false, grund: "position introuvable au moment du clic" };
    const b = [...cible.querySelectorAll("button")].find((x) => n(x.innerText) === "Löschen");
    if (!b) return { ok: false, grund: `aucun bouton de suppression (vus : ${[...cible.querySelectorAll("button")].map((x) => n(x.innerText)).join(" | ") || "aucun"})` };
    if (b.disabled) return { ok: false, grund: "bouton de suppression désactivé" };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true };
  });
}

/** La boîte du domaine : elle exige un motif, on le donne, puis on valide. */
async function confirmer(page, motif) {
  for (let i = 0; i < 14; i++) {
    await warten(500);
    const r = await page.evaluate((motif) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const boite = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector("[role=dialog] .modal.frage-box");
      if (!boite) return { da: false };
      const champ = boite.querySelector(".frage-voll, input.inp, textarea.inp, input:not([type]), textarea");
      if (champ && !champ.value) {
        const proto = champ.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value").set.call(champ, motif);
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
      }
      const ok = boite.querySelector("button.btn-prim");
      if (!ok) return { da: true, ok: false };
      if (ok.disabled) return { da: true, ok: false, grund: "validation désactivée (motif encore vide ?)" };
      ok.scrollIntoView({ block: "center" }); ok.click();
      return { da: true, ok: true, titre: n((boite.querySelector(".modal-h") || {}).innerText).slice(0, 120) };
    }, motif);
    if (r.da) return r;
  }
  return { da: false, ok: false, grund: "aucune boîte de confirmation en 7 s" };
}

export const probe = {
  nom: "rz-stat-position-loeschen",
  braucht: "sitzung",
  origine: "VT2609 · retirer une position de coût d'essai laissée dans le monde",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Statistiker connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund); return; }
    const nav = await naviZu(page, o, "STATISTIK", "Kostenmodell");
    o.ok(nav.ok, `écran Kostenmodell atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "écran Kostenmodell inatteignable : " + nav.grund); return; }
    await o.attendre(1500);

    for (const g of gestenLesen()) {
      const { bezeichnung, betrag } = g.params || {};
      try {
        let lu = await lirePosition(page, bezeichnung, betrag);
        for (let i = 0; i < 20 && !lu.sektion; i++) { await warten(500); lu = await lirePosition(page, bezeichnung, betrag); }
        if (!lu.sektion) { gesteErgebnis(o, g, "BLOCKED", lu, "la section « EIGENE KOSTEN » ne se rend pas : l'absence de la position ne se conclut pas sur un écran vide"); continue; }
        if (!lu.gefunden) { gesteErgebnis(o, g, "PASS", lu, "la position n'existe plus : rien à retirer"); continue; }
        const vorher = lu.anzahl;
        const clic = await cliquerLoeschen(page, bezeichnung, betrag);
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { ...lu, clic }, clic.grund); continue; }
        const q = await confirmer(page, "Position d'essai de la campagne VT2609, retirée pour rendre le monde à son état");
        o.mesure(`geste:${g.id}:frage`, q);
        // Une position de MÊME libellé et de même montant peut rester (un
        // doublon) : la preuve est un compte qui baisse d'une unité, sur une
        // section rendue.
        let parti = false;
        for (let i = 0; i < 16 && !parti; i++) {
          await warten(600);
          lu = await lirePosition(page, bezeichnung, betrag);
          parti = lu.sektion && (lu.anzahl || 0) === vorher - 1;
        }
        gesteErgebnis(o, g, parti ? "PASS" : "FAIL", lu,
          parti ? "" : `la position « ${bezeichnung} » se relit encore après la suppression et sa confirmation`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
