// ============================================================
//  VT2609 · SONDE DE LECTURE rz-ks-m11-lesen — profil kraftstoff.
//
//  13.09.2026. ELLE N'ECRIT RIEN.
//
//  LE BLOCAGE. `rz-ks-beleg-pruefen` rend BLOCKED sur le Beleg nr 12 (500 €)
//  parce qu'il compte DEUX cartes « M11 Sarah Collins · VT2609-B03 Karlsruhe »
//  a l'ecran la ou le monde en attend TROIS (datensatz.json, kosten quelle
//  « kraftstoff » de m11 sur B03 : nr 9 le 24.09 a 300 €, nr 10 le 26.09 a
//  335 €, nr 12 le 05.10 a 500 €).
//
//  POURQUOI UNE LECTURE AVANT TOUT GESTE. Le diagnostic deja consigne dit que
//  deux cartes ouvertes se ressemblent au point d'etre prises l'une pour
//  l'autre, et qu'en liberer une paierait une SECONDE fois la Schicht du
//  24.09. Un geste pose sur la mauvaise carte coute donc de l'argent dans le
//  monde de la campagne. On regarde d'abord, on decide ensuite.
//
//  CE QU'ELLE RAPPORTE, carte par carte et sur les DEUX onglets (⛽ Anfragen
//  et 🧾 Belege & Konten) :
//   · `.kf-item-t` le nom, `.kf-chip` les pastilles de statut ;
//   · `.kf-item-d` — l'horodatage rendu par `tsLabel(a.createdAt)`, celui-la
//     meme qui n'ecrit la date que si elle DIFFERE du jour courant ;
//   · `.kf-item-g` — la Schicht a laquelle l'Anfrage est rattachee, avec son
//     datum : le discriminant que le diagnostic n'avait pas retenu, et qui
//     dit a quel JOUR l'argent serait impute ;
//   · les marques de phase `.kf-pruef` (Prüfung ouverte) et `.kf-belegok`
//     (deja geprüft), et les boutons offerts.
// ============================================================
import { warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

const NOM = process.env.JOSAN_KS_NOM || "M11 Sarah Collins";
const CHANTIER = process.env.JOSAN_KS_BAUSTELLE || "VT2609-B03 Karlsruhe";

/** L'onglet dont le libelle COMMENCE par ce pictogramme, et la preuve qu'il
 *  est devenu actif — un clic d'onglet n'est pas une bascule.
 *
 *  13.09.2026 — DEUX BARRES PORTENT LE MEME PICTOGRAMME. L'ecran Kraftstoff
 *  empile deux `.seg2.wide` : celle de KraftstoffBereich (l.25), dont le
 *  premier bouton s'appelle « ⛽ Leitstand (Anfragen & Belege) », et celle du
 *  Leitstand lui-meme (KraftstoffLeitstand l.70, `role="tablist"`), dont le
 *  premier bouton s'appelle « ⛽ Anfragen ». Un selecteur `.seg2.wide button`
 *  prenait donc la barre du DESSUS : le clic « ⛽ » ne descendait jamais dans
 *  le Leitstand, et « 🧾 » restait introuvable — la sonde rendait « onglet
 *  actif : ⛽ Leitstand » et concluait a un onglet absent. On vise la barre
 *  du Leitstand par son `role=tablist`, qui la distingue de l'autre. */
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
  const actif = await page.evaluate(() => {
    const b = document.querySelector(".kf-lt .seg2.wide[role=tablist] button.on");
    return b ? String(b.innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  return { ok: false, actif };
}

/** Toutes les cartes de cet homme sur ce chantier, telles quelles. */
const cartes = (page, nom, chantier) => page.evaluate(({ nom, chantier }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const toutes = [...document.querySelectorAll(".kf-item")];
  const miennes = toutes.filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(chantier));
  return {
    kf_item_total: toutes.length,
    cet_homme: miennes.length,
    onglet_actif: n((document.querySelector(".kf-lt .seg2.wide[role=tablist] button.on") || {}).innerText) || null,
    cartes: miennes.map((c, i) => ({
      i,
      titre: n((c.querySelector(".kf-item-t") || {}).innerText),
      chips: [...c.querySelectorAll(".kf-chip")].map((x) => ({ klasse: String(x.className || ""), text: n(x.innerText) })),
      horodatage: n((c.querySelector(".kf-item-d") || {}).innerText) || null,
      schicht: n((c.querySelector(".kf-item-g") || {}).innerText) || null,
      pruefung_offen: !!c.querySelector(".kf-pruef"),
      beleg_ok: !!c.querySelector(".kf-belegok"),
      knoepfe: [...c.querySelectorAll("button")].map((b) => n(b.innerText)).filter(Boolean).slice(0, 12),
      texte: n(c.innerText).slice(0, 700),
    })),
  };
}, { nom, chantier });

export const probe = {
  nom: "rz-ks-m11-lesen",
  braucht: "sitzung",
  origine: "VT2609 · blocage du 07.10 (Beleg nr 12) — lecture prealable, aucune ecriture",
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

    for (const [emoji, nom] of [["⛽", "anfragen"], ["🧾", "belege"]]) {
      const ong = await ongletZu(page, emoji);
      o.mesure(`onglet_${nom}`, ong);
      o.ok(ong.ok, `onglet « ${emoji} » actif${ong.ok ? "" : " — actif : " + ong.actif}`);
      if (!ong.ok) continue;
      await warten(1500);
      const vu = await cartes(page, NOM, CHANTIER);
      o.mesure(`${nom}_vu`, vu);
      o.ok(true, `onglet ${emoji} : ${vu.cet_homme} carte(s) « ${NOM} · ${CHANTIER} » sur ${vu.kf_item_total} au total`);
    }
  },
};
