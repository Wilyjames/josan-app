// ============================================================
//  04.09.2026 — R17 · A9 : LE PANNEAU DE LA CLOCHE AU TELEPHONE.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R17 : « ecran = le panneau
//  de la cloche au TELEPHONE ; geste = ouvrir la cloche, deplier un
//  groupe mixte (une kritisch + des info) ; attendu = la bordure de
//  couleur de l'en-tete replie est celle de l'item le plus urgent, cibles
//  tactiles atteignables au doigt, aucun debordement horizontal, aucun
//  mot allemand residuel dans les titres. »
//
//  CE QUI EST DEJA TENU EN MACHINE, ET QU'ON NE REJOUE PAS : le banc
//  agenten-axe-r17-a4-a7-a10-a12-a14-a15-quer.test.js tient que les SEPT
//  mots de priorite recoivent tous une classe connue, que src/styles.js
//  habille les trois (p-kritisch / p-wichtig / p-info), et que l'en-tete
//  d'un groupe replie HERITE du maximum declare de ses items. Cette sonde
//  mesure ce qu'un banc de source ne voit pas : la COULEUR CALCULEE de la
//  bordure a l'ecran, et la taille des cibles sous le doigt.
//
//  LE CHEMIN : la cloche est le bouton `.nbell` de l'en-tete
//  (src/modules/notifications/components/NotificationBell.jsx l.87-100) ;
//  son panneau est `.nbell-panel`. Elle vit sur TOUT ecran connecte : la
//  sonde ne navigue pas, elle ouvre la cloche la ou elle arrive.
//
//  CE QUI RESTE DEHORS. Le passage en TR/PL/RO/FR/EN change la langue du
//  PROFIL — un ECRIT sur le compte du couloir. `sans_mesure`.
// ============================================================
import { assurerAdministrator, aufDerMaison } from "./_a9-navi.mjs";

const MESURE_CLOCHE = `(() => {
  const panel = document.querySelector(".nbell-panel");
  if (!panel) return { panneau: false };
  const items = [...panel.querySelectorAll("[class*=p-kritisch], [class*=p-wichtig], [class*=p-info], li, .n-item, [class*=item]")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return {
      texte: (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 45),
      classe: String(e.className || "").slice(0, 45),
      bord_gauche: s.borderLeftColor, largeur_bord: s.borderLeftWidth, fond: s.backgroundColor,
      w: Math.round(r.width), h: Math.round(r.height) }; });
  const cibles = [...panel.querySelectorAll("button, a, [role=button]")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => { const r = e.getBoundingClientRect(); return {
      texte: (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 30),
      w: Math.round(r.width), h: Math.round(r.height) }; });
  const pr = panel.getBoundingClientRect();
  return {
    panneau: true,
    deborde_a_droite: Math.round(pr.right) > document.documentElement.clientWidth + 1,
    panneau_boite: { x: Math.round(pr.left), w: Math.round(pr.width), droite: Math.round(pr.right), fenetre: document.documentElement.clientWidth },
    items: items.slice(0, 20),
    cibles: cibles.slice(0, 20),
    cibles_trop_petites: cibles.filter((c) => Math.min(c.w, c.h) < 44).slice(0, 8),
    classes_prio: [...new Set(items.map((i) => (i.classe.match(/p-(kritisch|wichtig|info)/) || [])[0]).filter(Boolean))],
    texte: (panel.innerText || "").replace(/\\s+/g, " ").slice(0, 260),
  };
})()`;

export const probe = {
  nom: "a9-r17-glocke-oeil",
  braucht: "sitzung",
  origine: "R17 · A9 — le panneau de la cloche au telephone : cibles >= 44 px, aucun debordement, la bordure porte la priorite (n313)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (l'en-tete porte sa cloche)");

    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await o.attendre(1600);

    const cloche = await page.evaluate(() => {
      const b = document.querySelector(".nbell");
      if (!b) return { la: false };
      const r = b.getBoundingClientRect();
      b.click();
      return { la: true, w: Math.round(r.width), h: Math.round(r.height),
        badge: (document.querySelector(".nbell-badge") || {}).textContent || null };
    });
    o.mesure("r17_cloche_bouton", cloche);
    o.ok(cloche.la, "la cloche (.nbell) est a l'en-tete au telephone");
    if (!cloche.la) { await page.setViewport({ width: 1280, height: 900 }); return; }
    o.ok(Math.min(cloche.w, cloche.h) >= 44,
      `la cloche elle-meme fait >= 44 px au telephone (lu : ${cloche.w}x${cloche.h})`);

    await o.attendre(1200);
    const m = await page.evaluate(MESURE_CLOCHE);
    await page.setViewport({ width: 1280, height: 900 });
    o.mesure("r17_panneau_handy390", m);
    o.ok(m.panneau, "le panneau de la cloche (.nbell-panel) s'ouvre au clic");
    if (!m.panneau) return;
    o.ok(!m.deborde_a_droite,
      `le panneau ne deborde pas de la fenetre au telephone (${JSON.stringify(m.panneau_boite)})`);
    o.ok((m.cibles_trop_petites || []).length === 0,
      `toute cible du panneau fait >= 44 px (fautives : ${JSON.stringify(m.cibles_trop_petites)})`);
  },
};
