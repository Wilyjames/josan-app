// ============================================================
//  VT2609 · RÉPARATION — STORNER LA SORTIE DE MATÉRIEL EN DOUBLE.
//
//  12.09.2026. CE QUI S'EST PASSÉ, ET C'EST MOI QUI L'AI FAIT. En rejouant le
//  28.09 une seconde fois pour vérifier un correctif, `rz-mat-ausgabe-qr` a
//  rescanné et posé une SECONDE Ausgabe identique sur trois positions :
//  1 × Verbrauchsmaterial → B03, 4 × → B04, 8 × → B07. Treize unités sorties du
//  magasin pour rien. La recette est depuis idempotente (elle relit le Journal
//  avant de toucher à la caméra), mais le stock, lui, reste faux.
//
//  CE QUE CETTE RECETTE FAIT, ET RIEN D'AUTRE. Elle passe par la porte de
//  l'app : « ↩ Storno » sur la LIGNE du Journal (MaterialVerfolgung.jsx:1459,
//  `ausgabeStornieren(b.id)`), qui reverse immédiatement la quantité au magasin,
//  exige un motif, laisse les deux pas au Verlauf, et se relève (« ↺ Storno
//  aufheben »). Jamais la base, jamais un bouton global.
//
//  LES TROIS GARDES. Elle n'agit que si la position porte EXACTEMENT deux
//  Ausgaben vivantes (ni une, ni trois) ; elle storne la DERNIÈRE, jamais la
//  première ; et elle relit ensuite pour compter ce qui reste. Une position
//  déjà saine est laissée intacte et se lit vert : cette recette doit pouvoir
//  se rejouer sans rien casser — c'est justement la leçon qui l'a fait naître.
// ============================================================
import { maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

/** Les doublons constatés le 12.09, nommés un par un — jamais « tout ce qui se
 *  ressemble ». Chacun porte le geste de la campagne dont il est né. */
const DOPPEL = [
  { geste: "2026-09-28|material|0", artikel: "VT2609 Verbrauchsmaterial", menge: 1, baustelle: "B03", maId: "m08", tag: "2026-09-28" },
  { geste: "2026-09-28|material|1", artikel: "VT2609 Verbrauchsmaterial", menge: 4, baustelle: "B04", maId: "m12", tag: "2026-09-28" },
  { geste: "2026-09-28|material|3", artikel: "VT2609 Verbrauchsmaterial", menge: 8, baustelle: "B07", maId: "m05", tag: "2026-09-28" },
];

const MOTIF = "Doublon ne d un rejeu de la recette rz-mat-ausgabe-qr le 12.09.2026 : la sortie d origine reste, celle-ci est annulee et la quantite revient au magasin.";

/** Les lignes du Journal, avec leur état storné lu par la CLASSE `.mv-storno`
 *  (MaterialVerfolgung.jsx:1207) : la pastille « storniert », elle, est traduite. */
const journalZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = [...document.querySelectorAll("table")].find((x) => /Wann|Aktion|Material/i.test((x.querySelector("thead") || {}).innerText || ""));
  if (!t) return null;
  return [...t.querySelectorAll("tbody tr")].map((tr, i) => ({
    i,
    cells: [...tr.querySelectorAll("td,th")].map((td) => n(td.innerText)),
    storniert: !!tr.querySelector(".mv-storno"),
    aStorno: [...tr.querySelectorAll("button")].some((b) => /Storno/i.test(n(b.innerText)) && !/aufheben/i.test(n(b.innerText))),
  }));
});

/** Clique « ↩ Storno » sur la ligne d'indice `i`. On vise le bouton qui porte
 *  « Storno » SANS « aufheben » : les deux vivent côte à côte sur la ligne. */
const stornoKlick = (page, i) => page.evaluate((i) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = [...document.querySelectorAll("table")].find((x) => /Wann|Aktion|Material/i.test((x.querySelector("thead") || {}).innerText || ""));
  const tr = t && [...t.querySelectorAll("tbody tr")][i];
  if (!tr) return false;
  const b = [...tr.querySelectorAll("button")].find((x) => /Storno/i.test(n(x.innerText)) && !/aufheben/i.test(n(x.innerText)));
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center" });
  b.click();
  return true;
}, i);

/** L'onglet « 🕓 Journal », visé par son emoji : le libellé, lui, est traduit. */
const journalOeffnen = (page) => page.evaluate(() => {
  // 08.10.2026, audit lot 6 : l'onglet DANS la barre d'onglets de l'écran,
  // jamais le premier « 🕓 » de la page.
  const b = [...document.querySelectorAll(".plan-toolbar .seg2 button")].find((x) => (x.innerText || "").includes("🕓"))
    || [...document.querySelectorAll("button")].find((x) => (x.innerText || "").includes("🕓"));
  if (!b) return false;
  b.click();
  return true;
});

/** Répond à la boîte de la maison : le motif est obligatoire, et le bouton ne
 *  s'ouvre qu'une fois tapé. On tape par `page.type` — React écoute l'événement
 *  d'entrée, jamais l'affectation directe de `value`. */
async function boiteAntworten(page, motif) {
  let la = false;
  for (let i = 0; i < 20 && !la; i++) {
    la = await page.evaluate(() => !!document.querySelector(".modal.frage-box"));
    if (!la) await warten(300);
  }
  if (!la) return { ok: false, grund: "la boîte de confirmation ne s'est pas ouverte" };
  // 12.09.2026 — LA BOÎTE NE DEMANDE PAS TOUJOURS LA MÊME CHOSE. Le premier
  // tour a storné B03 et B07 puis buté sur B04 : « le bouton de confirmation
  // est resté fermé ». Une boîte de la maison peut porter DEUX champs — le
  // motif (`eingabe`) et un MOT à recopier (`wort`, Bestaetigen.jsx:115), et le
  // bouton reste fermé tant que le second manque. On ne suppose donc plus le
  // nombre de champs : on lit chaque bloc, et le mot à taper se lit dans le
  // `<b>` de son étiquette — c'est là que la boîte l'écrit, en toutes lettres.
  const blocs = await page.evaluate(() => {
    const m = document.querySelector(".modal.frage-box");
    if (!m) return [];
    return [...m.querySelectorAll(".frage-blk")].map((blk, i) => ({
      i,
      aChamp: !!blk.querySelector("input.frage-voll, textarea.frage-voll"),
      mot: ((blk.querySelector(".frage-lbl b") || {}).innerText || "").trim() || null,
    })).filter((b) => b.aChamp);
  });
  if (!blocs.length) return { ok: false, grund: "la boîte ne demande aucun motif — ce n'est pas la bonne boîte" };
  // Le focus se donne DANS la page, par rang parmi les champs de la boîte — pas
  // par un sélecteur CSS : `:nth-of-type` compte les `div` frères, pas les
  // `.frage-blk`, et visait donc le mauvais bloc (mesuré le 12.09 : « le champ
  // n°1 est introuvable » sur une boîte qui en portait deux). On tape ensuite
  // au clavier, ce que React entend, jamais en affectant `value`.
  for (const b of blocs) {
    const vise = await page.evaluate((rang) => {
      const m = document.querySelector(".modal.frage-box");
      const champs = m ? [...m.querySelectorAll("input.frage-voll, textarea.frage-voll")] : [];
      const e = champs[rang];
      if (!e) return false;
      e.scrollIntoView({ block: "center" });
      e.focus();
      return true;
    }, blocs.indexOf(b));
    if (!vise) return { ok: false, grund: `le champ n°${blocs.indexOf(b) + 1} de la boîte est introuvable` };
    await page.keyboard.type(b.mot || motif, { delay: 8 });
    await warten(200);
  }
  await warten(400);
  const clique = await page.evaluate(() => {
    const m = document.querySelector(".modal.frage-box");
    const b = m && [...m.querySelectorAll(".m-actions button.btn-prim")][0];
    if (!b) {
      // Le rouge dit ce que la boîte PORTE : combien de modales sont ouvertes,
      // quels boutons elle offre, et son texte. Sans cela on devine.
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const modales = [...document.querySelectorAll(".modal")].map((x) => n(x.className));
      const boutons = m ? [...m.querySelectorAll("button")].map((x) => `${n(x.className)}:${n(x.innerText)}`) : [];
      return { ok: false, grund: `aucun bouton « btn-prim » sous « .m-actions » — modales ouvertes : [${modales.join(" / ")}] ; boutons de la boîte : [${boutons.join(" | ").slice(0, 220)}] ; texte : « ${n(m && m.innerText).slice(0, 200)} »` };
    }
    if (b.disabled) return { ok: false, grund: `le bouton « ${(b.innerText || "").trim()} » est resté DÉSACTIVÉ — la boîte attend encore quelque chose : « ${(m.innerText || "").replace(/\s+/g, " ").slice(0, 200)} »` };
    b.click();
    return { ok: true };
  });
  if (!clique.ok) return clique;
  await warten(1500);
  return { ok: true };
}

export const probe = {
  nom: "rz-mat-doppelte-ausgabe-storno",
  braucht: "sitzung",
  origine: "VT2609 · réparation du 12.09 : storner la seconde Ausgabe née d'un rejeu",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(nav.ok, `écran Material-QR atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await warten(1200);

    for (const d of DOPPEL) {
      const bsName = baustelleName(d.baustelle);
      const nom = maName(d.maId);
      const wann = String(d.tag).split("-").reverse().join(".");
      // 08.10.2026, audit lot 6 : la Menge s'ÉGALE dans sa colonne (4e
      // cellule du Journal) ; en sous-chaîne de n'importe quelle cellule,
      // « 1 » se trouvait dans la date « 28.09.2026, 10:15 » de toute ligne.
      const passt = (c) => /Ausgabe/.test(c[1] || "") && (c[2] || "").includes(d.artikel)
        && (c[3] || "") === String(d.menge) && (c[4] || "").includes(bsName)
        && (c[5] || "").includes(nom) && (c[0] || "").includes(wann);

      await journalOeffnen(page);
      await warten(1000);
      const zeilen = await journalZeilen(page);
      if (!zeilen) { o.ok(false, `${d.geste} · table « Journal » introuvable`); continue; }
      const vivantes = zeilen.filter((z) => !z.storniert && passt(z.cells));
      o.mesure(`doublon:${d.geste}:vivantes_avant`, vivantes.length);

      if (vivantes.length === 1) { o.ok(true, `${d.geste} · une seule Ausgabe vivante : rien à storner`); continue; }
      if (vivantes.length !== 2) {
        o.ok(false, `${d.geste} · ${vivantes.length} Ausgaben vivantes (2 attendues) — on ne touche à rien`);
        continue;
      }
      const cible = vivantes[vivantes.length - 1];
      if (!cible.aStorno) { o.ok(false, `${d.geste} · la ligne visée n'offre pas « ↩ Storno »`); continue; }
      if (!(await stornoKlick(page, cible.i))) { o.ok(false, `${d.geste} · le bouton « ↩ Storno » n'a pas pris le clic`); continue; }
      const rep = await boiteAntworten(page, MOTIF);
      if (!rep.ok) { o.ok(false, `${d.geste} · ${rep.grund}`); continue; }

      // On mesure l'EFFET, jamais le clic : combien de vivantes reste-t-il ?
      let reste = null;
      for (let i = 0; i < 20 && reste !== 1; i++) {
        await warten(500);
        const z2 = await journalZeilen(page);
        reste = z2 ? z2.filter((x) => !x.storniert && passt(x.cells)).length : null;
      }
      o.mesure(`doublon:${d.geste}:vivantes_apres`, reste);
      o.ok(reste === 1, `${d.geste} · ${d.menge} × ${d.artikel} → ${bsName} : le doublon est storné, une seule Ausgabe vivante reste (lu ${reste})`);
    }
  },
};
