// ============================================================
//  VT2609 · SONDE DE LECTURE rz-ks-alle-lesen — profil kraftstoff. N'ECRIT RIEN.
//
//  13.09.2026. Le generateur du monde nomme desormais SEPT demandes de
//  carburant posees un jour ou l'homme ne travaillait pas (absence, ou autre
//  chantier). Avant de toucher a une seule date du cahier, il faut savoir ce
//  que le SOL porte vraiment : la recette, ne trouvant pas la journee du
//  cahier, s'est rabattue sur une autre — et depuis le correctif du 13.09 ce
//  repli vise « la plus recente de ce chantier au jour du geste ou avant »,
//  c'est a dire une journee VALIDE.
//
//  Si le sol porte deja une date jouable, c'est LUI qui a raison et c'est le
//  cahier qui s'aligne : REZEPTE §7.10, « le sol fait foi », la regle que
//  le propriétaire a posee pour la decision n°7. Si le sol porte une date impossible
//  (une journee deja payee, par exemple), alors il faut rejouer la chaine.
//  Cette sonde ne tranche pas : elle rapporte, pour CHAQUE carte de l'onglet
//  « ⛽ Anfragen », l'homme, le chantier, le statut, le montant et surtout la
//  SCHICHT a laquelle la demande est rattachee — la ligne `.kf-item-g`, qui
//  porte son datum.
// ============================================================
import { warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

async function ongletZu(page, emoji, sekunden = 10) {
  await page.evaluate((e) => {
    const b = [...document.querySelectorAll(".kf-lt .seg2.wide[role=tablist] button")]
      .find((x) => String(x.innerText || "").trim().startsWith(e));
    if (b) b.click();
  }, emoji);
  for (let i = 0; i < sekunden * 2; i++) {
    await warten(500);
    const actif = await page.evaluate(() => {
      const b = document.querySelector(".kf-lt .seg2.wide[role=tablist] button.on");
      return b ? String(b.innerText || "").replace(/\s+/g, " ").trim() : null;
    });
    if (actif && actif.startsWith(emoji)) return { ok: true, actif };
  }
  return { ok: false };
}

export const probe = {
  nom: "rz-ks-alle-lesen",
  braucht: "sitzung",
  origine: "VT2609 · les sept depenses posees un jour non travaille — lire le sol avant de toucher au cahier",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const m = await aufDerMaison(page, o);
    o.ok(m.ok, `session connectee${m.ok ? "" : " — " + m.grund}`);
    if (!m.ok) return;

    let surEcran = false;
    for (let essai = 0; essai < 3 && !surEcran; essai++) {
      surEcran = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
        || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
      if (!surEcran) await warten(4000);
    }
    o.ok(surEcran, "ecran Kraftstoff (Leitstand) atteint");
    if (!surEcran) return;
    await warten(1500);
    const ong = await ongletZu(page, "⛽");
    o.ok(ong.ok, "onglet « ⛽ Anfragen » actif");
    if (!ong.ok) return;
    await warten(2000);

    const cartes = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".kf-item")].map((c, i) => ({
        i,
        homme: n((c.querySelector(".kf-item-t") || {}).innerText),
        chips: [...c.querySelectorAll(".kf-chip")].map((x) => n(x.innerText)),
        horodatage: n((c.querySelector(".kf-item-d") || {}).innerText) || null,
        schicht: n((c.querySelector(".kf-item-g") || {}).innerText) || null,
        montants: (n(c.innerText).match(/\d[\d.]*,\d{2}\s*€/g) || []).slice(0, 4),
      })).filter((x) => x.homme);
    });
    o.mesure("cartes", cartes);
    o.ok(cartes.length > 0, `${cartes.length} carte(s) d'Anfrage lues sur l'onglet ⛽`);
  },
};
