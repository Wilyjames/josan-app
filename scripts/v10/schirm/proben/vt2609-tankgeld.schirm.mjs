// ============================================================
//  VT2609 · LAUF 3 · TANKGELD CONTRE UNTERKUNFT — les seuils de la clause 273
//  (Wortlaut 269), à l'écran. (Concept §7, §9 phase 0 point 1.)
//
//  L'oracle (orakel.json `tankgeldSeuil`) lit les constantes par défaut de
//  `tankgeld.js` (TANK_PRUEFUNG_STANDARD), ou la valeur redéfinie dans
//  `state:unterkunft_regeln` si la maison les a changées (messung.js
//  `tankgeldSeuil`). Cette sonde ouvre Unterkunft › Entscheidung › « Parameter
//  bearbeiten » (UnterkunftParameterEditor.jsx) et relit chaque champ par son
//  ancre stable (`unterkunft-parameter-editor.feld.<champ>`). Lecture seule :
//  les champs sont lus, jamais modifiés ni enregistrés.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, zahl, gleich, anfang } from "./_vt2609-gemeinsam.mjs";

const CHAMPS = ["tankAufmerksamkeitAbEuro", "tankAufmerksamkeitAbTagen", "tankHochAbEuro", "ruheHinweisAbTagenInFolge"];

const lireChamp = (page, feld) => page.evaluate((f) => {
  const el = document.querySelector(`[data-anker="unterkunft-parameter-editor.feld.${f}"] input`);
  return el ? el.value : null;
}, feld);

export const probe = {
  nom: "vt2609-tankgeld",
  braucht: "sitzung",
  origine: "VT2609 · LAUF 3 · orakel.json tankgeldSeuil (TANK_PRUEFUNG_STANDARD, clause 273) — concept §7, §9 phase 0 point 1",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(nav.ok, `écran Unterkunft atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1200);
    const segAtteint = await page.evaluate(() => {
      const b = document.querySelector('[data-anker="unterkunft.seg-entscheidung"]');
      if (b) { b.click(); return true; }
      return false;
    });
    o.ok(segAtteint, "le segment « 🧭 Entscheidung » est atteint");
    if (!segAtteint) return;
    await o.attendre(1200);
    // 08.10.2026 — par les ancres de l'écran (UnterkunftEntscheidung.jsx), pas par
    // le libellé, et en DEUX temps : la section « Parameter » se déplie d'abord
    // (aria-expanded), et seulement après le rendu naît « Parameter bearbeiten ».
    // La première lecture sur CbCej41A ne trouvait pas le bouton : il n'existe
    // pas tant que la section est repliée.
    await page.evaluate(() => {
      const auf = document.querySelector('[data-anker="unterkunft-entscheidung.parameter"] button.uke-param-auf');
      if (auf && auf.getAttribute("aria-expanded") !== "true") auf.click();
    });
    let ouvert = false;
    for (let t = 0; t < 12 && !ouvert; t++) {
      await o.attendre(400);
      ouvert = await page.evaluate(() => {
        const b = document.querySelector('[data-anker="unterkunft-entscheidung.parameter.bearbeiten"]');
        if (!b) return false;
        if (b.getAttribute("aria-expanded") !== "true") b.click();
        return true;
      });
    }
    o.ok(ouvert, "« Parameter bearbeiten » ouvre l'éditeur des seuils");
    if (!ouvert) return;
    await o.attendre(900);
    const editeur = await page.evaluate(() => !!document.querySelector('[data-anker="unterkunft-parameter-editor"]'));
    o.ok(editeur, "l'éditeur des paramètres (unterkunft-parameter-editor) est rendu");
    if (!editeur) return;
    const T = ORAKEL.tankgeldSeuil.aktuell;
    for (const feld of CHAMPS) {
      const lu = await lireChamp(page, feld);
      o.mesure(`seuil_${feld}`, lu);
      o.ok(lu != null, `le champ ${feld} est présent à l'écran`);
      if (lu == null) continue;
      o.ok(gleich(zahl(lu), T[feld], 0.001),
        `${feld} = ${T[feld]} (oracle, clause 273) — lu « ${lu} »`);
    }
  },
};
