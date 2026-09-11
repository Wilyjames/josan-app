// ============================================================
//  VT2609 · rz-lohn-vorschuss-abziehen — LA RETENUE QUE PERSONNE NE POSAIT.
//
//  11.09.2026, trouvé par la campagne : la chaîne du Vorschuss allait
//  jusqu'à la décision de la direction, et s'arrêtait là. La recette
//  `rz-lohn-vorschuss` ne fait que LIRE la retenue dans le Lohn-Monat ;
//  aucune ne la POSAIT. Conséquence en chaîne :
//   · l'oracle lit « Abzüge = – » là où il attend 300 € pour M01 ;
//   · le Prüfassistent de septembre garde cinq points graves ouverts, donc
//     le Monatsabschluss ne se ferme pas ;
//   · sans clôture, la Statistik du 07.10 et le verrou d'Unterkunft du
//     06.10 restent injouables à leur tour.
//  Cinq gestes, 1 300 €, et trois autres gestes débloqués.
//
//  L'ÉCRAN (src/modules/lohn/components/LohnabzuegeTab.jsx, section
//  VORSCHÜSSE) : chaque Vorschuss accordé porte le bouton « ✂ am 15.
//  abgezogen », gardé par le droit `lohn_abzuege`. Le clic ouvre la
//  question du domaine, puis la ligne passe au statut « ✂ abgezogen » avec
//  son mois de retenue. Le refus de droit se LIT (`.kf-bew-n`) : on le
//  distingue d'un bouton manquant.
//
//  params : { maId, betrag, monat }
// ============================================================
import { gestenLesen, gesteErgebnis, maName, klick, warten } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";

/** La ligne de la table des Vorschüsse qui porte ce nom et ce montant :
 *  son statut, ses boutons, et le refus de droit s'il est écrit. */
function ligneVorschuss(page, nom, betrag) {
  return page.evaluate(({ nom, betrag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const euro = Number(betrag).toFixed(2).replace(".", ",");
    const rows = [...document.querySelectorAll("table tbody tr")];
    const cible = rows.find((r) => {
      const t = n(r.innerText);
      return t.includes(nom) && (t.includes(euro + " €") || t.includes(euro + " €"));
    });
    if (!cible) return { gefunden: false, zeilen: rows.map((r) => n(r.innerText).slice(0, 90)).slice(0, 12) };
    const boutons = [...cible.querySelectorAll("button")].map((b) => n(b.innerText));
    const refus = cible.querySelector(".kf-bew-n");
    return {
      gefunden: true, texte: n(cible.innerText).slice(0, 260), boutons,
      rechtVerweigert: refus ? n(refus.innerText).slice(0, 120) : null,
      // 11.09.2026 — LE FAUX VERT QUE J AI FABRIQUÉ MOI-MÊME. Chercher « ✂ »
      // dans le texte de la LIGNE attrapait le BOUTON « ✂ am 15. abgezogen »,
      // qui est là justement tant que la retenue N EST PAS posée : la recette
      // rendait PASS sur cinq lignes restées « genehmigt » au serveur. Le
      // statut vit dans sa pastille (.kf-chip.blau), jamais dans un bouton.
      abgezogen: [...cible.querySelectorAll(".kf-chip")].some((c) => /✂/.test(n(c.innerText)) && !c.closest("button")),
      pastillen: [...cible.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)).slice(0, 4),
    };
  }, { nom, betrag });
}

/** Clique « ✂ am 15. abgezogen » sur CETTE ligne (jamais sur une autre). */
function cliquerAbziehen(page, nom, betrag) {
  return page.evaluate(({ nom, betrag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const euro = Number(betrag).toFixed(2).replace(".", ",");
    const rows = [...document.querySelectorAll("table tbody tr")];
    const cible = rows.find((r) => {
      const t = n(r.innerText);
      return t.includes(nom) && t.includes(euro + " €");
    });
    if (!cible) return { ok: false, grund: "ligne introuvable au moment du clic" };
    // Le pictogramme « ✂ » n'est jamais traduit ; le mot qui suit l'est.
    const b = [...cible.querySelectorAll("button")].find((x) => n(x.innerText).startsWith("✂"));
    if (!b) return { ok: false, grund: `aucun bouton « ✂ » sur la ligne (boutons : ${[...cible.querySelectorAll("button")].map((x) => n(x.innerText)).join(" | ") || "aucun"})` };
    if (b.disabled) return { ok: false, grund: "le bouton « ✂ » est désactivé" };
    b.scrollIntoView({ block: "center" });
    b.click();
    return { ok: true };
  }, { nom, betrag });
}

/** La question du domaine : « Abzug ... bestätigen ? ». On la confirme. */
async function confirmer(page) {
  // La boîte du domaine est « .modal.frage-box » dans « .modal-bg », et son
  // bouton de validation est le « button.btn-prim » du pied (Bestaetigen.jsx).
  // Son libellé est traduit ; sa CLASSE ne l est pas.
  for (let i = 0; i < 12; i++) {
    await warten(500);
    const r = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/s+/g, " ").trim();
      const boite = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector("[role=dialog] .modal.frage-box");
      if (!boite) return { da: false };
      const ok = boite.querySelector("button.btn-prim");
      if (!ok) return { da: true, ok: false, boutons: [...boite.querySelectorAll("button")].map((b) => n(b.innerText)) };
      if (ok.disabled) return { da: true, ok: false, grund: "bouton désactivé (champ obligatoire ?)", titre: n((boite.querySelector(".modal-h") || {}).innerText).slice(0, 120) };
      ok.scrollIntoView({ block: "center" });
      ok.click();
      return { da: true, ok: true, texte: n(ok.innerText), titre: n((boite.querySelector(".modal-h") || {}).innerText).slice(0, 120) };
    });
    if (r.da) return r;
  }
  return { da: false, ok: false, grund: "aucune boîte de confirmation en 6 s" };
}

export const probe = {
  nom: "rz-lohn-vorschuss-abziehen",
  braucht: "sitzung",
  origine: "VT2609 · la retenue du Vorschuss sur le salaire du 15 (Drehbuch, profil lohn)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Lohn connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund);
      return;
    }
    // L écran est « Lohn (automatisch) » du groupe VERWALTUNG, puis son
    // ONGLET « Abzüge » : c est là que vit la table des Vorschüsse.
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "écran Lohn (automatisch) inatteignable : " + nav.grund);
      return;
    }
    await o.attendre(1200);
    const onglet = await klick(page, "Abzüge", { genau: true });
    o.ok(onglet, `onglet « Abzüge » ${onglet ? "cliqué" : "introuvable"}`);
    if (!onglet) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "onglet « Abzüge » introuvable sur l écran Lohn (automatisch)");
      return;
    }
    await o.attendre(1500);

    for (const g of gestenLesen()) {
      const { maId, betrag } = g.params || {};
      try {
        const nom = maName(maId);
        let lu = await ligneVorschuss(page, nom, betrag);
        if (!lu.gefunden) {
          gesteErgebnis(o, g, "BLOCKED", lu, `aucune ligne de Vorschuss pour ${nom} à ${betrag} € dans la table des Vorschüsse`);
          continue;
        }
        if (lu.abgezogen) { gesteErgebnis(o, g, "PASS", lu, "la retenue était déjà posée"); continue; }
        if (lu.rechtVerweigert) {
          gesteErgebnis(o, g, "BLOCKED", lu, `le droit de retenue est refusé à ce compte : « ${lu.rechtVerweigert} »`);
          continue;
        }
        const clic = await cliquerAbziehen(page, nom, betrag);
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { ...lu, clic }, clic.grund); continue; }
        const q = await confirmer(page);
        o.mesure(`geste:${g.id}:frage`, q);
        // La relecture attend le FAIT, pas une durée devinée (contrat §7.7).
        let ok = false;
        for (let i = 0; i < 16 && !ok; i++) {
          await warten(600);
          lu = await ligneVorschuss(page, nom, betrag);
          ok = !!(lu.gefunden && lu.abgezogen);
        }
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `la ligne de ${nom} ne relit pas le statut « ✂ abgezogen » après le clic et sa confirmation`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
