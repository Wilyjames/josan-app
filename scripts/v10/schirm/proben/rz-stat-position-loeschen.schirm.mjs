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

/** La carte de CETTE position propre, et ses boutons. */
function lirePosition(page, bez, betrag) {
  return page.evaluate(({ bez, betrag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const euro = Number(betrag).toFixed(2).replace(".", ",");
    const boites = [...document.querySelectorAll(".kf-item, li, tr, .karte")];
    const cible = boites.find((k) => {
      const t = n(k.innerText);
      return t.includes(bez) && t.includes(euro);
    });
    if (!cible) return { gefunden: false, vus: boites.map((k) => n(k.innerText).slice(0, 70)).filter(Boolean).slice(0, 14) };
    return { gefunden: true, texte: n(cible.innerText).slice(0, 240), boutons: [...cible.querySelectorAll("button")].map((b) => n(b.innerText)) };
  }, { bez, betrag });
}

/** Clique le bouton de suppression de CETTE position. */
function cliquerLoeschen(page, bez, betrag) {
  return page.evaluate(({ bez, betrag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const euro = Number(betrag).toFixed(2).replace(".", ",");
    const cible = [...document.querySelectorAll(".kf-item, li, tr, .karte")].find((k) => {
      const t = n(k.innerText);
      return t.includes(bez) && t.includes(euro);
    });
    if (!cible) return { ok: false, grund: "position introuvable au moment du clic" };
    const b = [...cible.querySelectorAll("button")].find((x) => /löschen|🗑/i.test(n(x.innerText)));
    if (!b) return { ok: false, grund: `aucun bouton de suppression (vus : ${[...cible.querySelectorAll("button")].map((x) => n(x.innerText)).join(" | ") || "aucun"})` };
    if (b.disabled) return { ok: false, grund: "bouton de suppression désactivé" };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true };
  }, { bez, betrag });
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
        if (!lu.gefunden) { gesteErgebnis(o, g, "PASS", lu, "la position n'existe plus : rien à retirer"); continue; }
        const clic = await cliquerLoeschen(page, bezeichnung, betrag);
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { ...lu, clic }, clic.grund); continue; }
        const q = await confirmer(page, "Position d'essai de la campagne VT2609, retirée pour rendre le monde à son état");
        o.mesure(`geste:${g.id}:frage`, q);
        let parti = false;
        for (let i = 0; i < 16 && !parti; i++) {
          await warten(600);
          lu = await lirePosition(page, bezeichnung, betrag);
          parti = !lu.gefunden;
        }
        gesteErgebnis(o, g, parti ? "PASS" : "FAIL", lu,
          parti ? "" : `la position « ${bezeichnung} » se relit encore après la suppression et sa confirmation`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
