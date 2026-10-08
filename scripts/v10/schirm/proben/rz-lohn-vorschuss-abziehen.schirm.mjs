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
import { gestenLesen, gesteErgebnis, maName, klick, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";

// ============================================================
//  08.10.2026, AUDIT DU LOT 5 (LAUF 3) : LA LIGNE DU LAUF, PAS LA PREMIÈRE.
//  Le LAUF 2 a accordé et RETENU en septembre des Vorschüsse aux mêmes
//  hommes pour les mêmes montants (M01 300 €, M14 400 €…). « La première
//  ligne qui porte le nom et le montant » était celle de septembre, déjà
//  « ✂ abgezogen » : PASS « la retenue était déjà posée » sans rien poser
//  pour le lauf. La ligne porte sa date de demande (colonne « Beantragt am »,
//  `tsLabel(createdAt)` : « 27.11.2026 07:40 », ou l'heure seule le jour
//  même). On ne retient que les lignes demandées dans la fenêtre du lauf
//  (datensatz.json, `periode`), et deux candidates rendent BLOCKED. Le
//  sélecteur se borne à la table des Vorschüsse (en-tête « Beantragt am »),
//  pas à toutes les tables du document.
// ============================================================
const PERIODE = DATENSATZ.periode || {};
const ZEILE_WAEHLEN = `({ nom, betrag, von, bis }) => {
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const euro = Number(betrag).toFixed(2).replace(".", ",");
  const tables = [...document.querySelectorAll("table")].filter((t) => /Beantragt am/.test(n((t.querySelector("thead") || {}).innerText)));
  const rows = tables.flatMap((t) => [...t.querySelectorAll("tbody tr")]);
  const heute = (() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })();
  const kand = rows.filter((r) => {
    const tds = r.querySelectorAll("td");
    return tds.length > 3 && n(tds[0].innerText).includes(nom) && n(tds[1].innerText).startsWith(euro);
  }).map((r) => {
    const t = n(r.querySelectorAll("td")[2].innerText);
    const m = /(\\d{2})\\.(\\d{2})\\.(\\d{4})/.exec(t);
    return { r, tag: m ? m[3] + "-" + m[2] + "-" + m[1] : (/^\\d{1,2}:\\d{2}/.test(t) ? heute : null) };
  });
  const imLauf = kand.filter((x) => x.tag && x.tag >= von && x.tag <= bis);
  return { r: imLauf.length === 1 ? imLauf[0].r : null, tag: imLauf.length === 1 ? imLauf[0].tag : null,
    kand: kand.length, imLauf: imLauf.length, tage: kand.map((x) => x.tag || "?"), rows };
}`;

/** La ligne de la table des Vorschüsse qui porte ce nom et ce montant :
 *  son statut, ses boutons, et le refus de droit s'il est écrit. */
function ligneVorschuss(page, nom, betrag) {
  return page.evaluate(`(() => {
    const w = (${ZEILE_WAEHLEN})(${JSON.stringify({ nom, betrag, von: PERIODE.von, bis: PERIODE.bis })});
    const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
    const cible = w.r;
    if (!cible) return { gefunden: false, kandidaten: w.kand, im_lauf: w.imLauf, tage: w.tage, zeilen: w.rows.map((r) => n(r.innerText).slice(0, 90)).slice(0, 12) };
    const boutons = [...cible.querySelectorAll("button")].map((b) => n(b.innerText));
    const refus = cible.querySelector(".kf-bew-n");
    return {
      gefunden: true, beantragt: w.tag, texte: n(cible.innerText).slice(0, 260), boutons,
      rechtVerweigert: refus ? n(refus.innerText).slice(0, 120) : null,
      abgezogen: [...cible.querySelectorAll(".kf-chip")].some((c) => /✂/.test(n(c.innerText)) && !c.closest("button")),
      pastillen: [...cible.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)).slice(0, 4),
    };
  })()`);
}

// 11.09.2026 — LE FAUX VERT QUE J AI FABRIQUÉ MOI-MÊME (gardé dans
// `ligneVorschuss`). Chercher « ✂ » dans le texte de la LIGNE attrapait le
// BOUTON « ✂ am 15. abgezogen », qui est là justement tant que la retenue
// N EST PAS posée : la recette rendait PASS sur cinq lignes restées
// « genehmigt » au serveur. Le statut vit dans sa pastille (.kf-chip.blau),
// jamais dans un bouton.

/** Clique « ✂ am 15. abgezogen » sur CETTE ligne (jamais sur une autre). */
function cliquerAbziehen(page, nom, betrag) {
  return page.evaluate(`(() => {
    const w = (${ZEILE_WAEHLEN})(${JSON.stringify({ nom, betrag, von: PERIODE.von, bis: PERIODE.bis })});
    const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
    const cible = w.r;
    if (!cible) return { ok: false, grund: "ligne du lauf introuvable au moment du clic" };
    // Le pictogramme « ✂ » n'est jamais traduit ; le mot qui suit l'est.
    const b = [...cible.querySelectorAll("button")].find((x) => n(x.innerText).startsWith("✂"));
    if (!b) return { ok: false, grund: "aucun bouton « ✂ » sur la ligne (boutons : " + ([...cible.querySelectorAll("button")].map((x) => n(x.innerText)).join(" | ") || "aucun") + ")" };
    if (b.disabled) return { ok: false, grund: "le bouton « ✂ » est désactivé" };
    b.scrollIntoView({ block: "center" });
    b.click();
    return { ok: true };
  })()`);
}

/** La question du domaine : « Abzug ... bestätigen ? ». On la confirme. */
async function confirmer(page) {
  // La boîte du domaine est « .modal.frage-box » dans « .modal-bg », et son
  // bouton de validation est le « button.btn-prim » du pied (Bestaetigen.jsx).
  // Son libellé est traduit ; sa CLASSE ne l est pas.
  for (let i = 0; i < 12; i++) {
    await warten(500);
    const r = await page.evaluate(() => {
      // 08.10.2026 : « /s+/ » (antislash perdu) mangeait les « s » des libellés relevés.
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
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
          gesteErgebnis(o, g, "BLOCKED", lu, `aucune ligne de Vorschuss du lauf (demandée du ${PERIODE.von} au ${PERIODE.bis}) pour ${nom} à ${betrag} € dans la table des Vorschüsse, ou plusieurs (${lu.im_lauf} dans la fenêtre, ${lu.kandidaten} en tout, demandées : ${(lu.tage || []).join(", ") || "aucune"})`);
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
