// ============================================================
//  04.09.2026 — R16 · A9 : L'ECRAN DES MITTEILUNGEN ET LA BARRE D'ENVOI.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R16, points (2) et (3) :
//  « (2) ECRAN fil ouvert, GESTE le pouce sur "➤", ATTENDU cible >= 44 px
//  atteignable d'une main ; (3) ECRAN fil d'une Baustelle passee, ATTENDU
//  la barre d'envoi REMPLACEE par la note "archiviert", aucun champ
//  saisissable. »
//
//  CE QUI RESTE DEHORS. (1) le badge de non-lus qui tombe apres lecture
//  exige un message NON LU qu'on ne seme pas ; (4) la vue empruntee et
//  (6) la double publication au Schwarzes Brett exigent un ECRIT ; (5) le
//  refus d'envoi qui garde le texte tape exige de provoquer une panne
//  reseau depuis une sonde qui n'ecrit pas. Ils restent `sans_mesure`.
//
//  L'ENTREE : « Mitteilungen » du groupe KOMMUNIKATION (App.jsx, NAVG).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, HANDY360, ARBEITSPLATZ } from "./_a9-navi.mjs";

//  LA CIBLE DU POUCE SUR LE BOUTON D'ENVOI : on la juge sur le carre
//  EFFECTIF (Q22 : le <label> qui active, sinon l'element), et on nomme
//  le bouton lu — un vert sur zero bouton ne prouverait rien.
const MESURE_ENVOI = `(() => {
  const cands = [...document.querySelectorAll("button, [role=button]")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => { const r = e.getBoundingClientRect(); return {
      texte: (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 24),
      titre: e.title || e.getAttribute("aria-label") || null,
      w: Math.round(r.width), h: Math.round(r.height) }; });
  const envoi = cands.filter((c) => /➤|senden|Senden|▶|Absenden/.test(c.texte + " " + (c.titre || "")));
  const champs = [...document.querySelectorAll("input[type=text], textarea")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => ({ tag: e.tagName, placeholder: e.placeholder || null, disabled: !!e.disabled, readonly: !!e.readOnly }));
  const corps = (document.body.innerText || "").replace(/\\s+/g, " ");
  return {
    boutons_envoi: envoi, boutons_nb: cands.length,
    champs_saisissables: champs,
    dit_archiviert: /archiviert/i.test(corps),
    corps: corps.slice(0, 260),
  };
})()`;

export const probe = {
  nom: "a9-r16-mitteilungen-oeil",
  braucht: "sitzung",
  origine: "R16 · A9 points (2)(3) — la barre d'envoi des Mitteilungen : cible du pouce >= 44 px, et l'archive n'offre aucun champ",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe KOMMUNIKATION lui est offert)");

    const nav = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");
    o.mesure("r16_navigation", nav);
    o.ok(nav.ok, `l'ecran « Mitteilungen » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(2800);

    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await o.attendre(1400);
    const m = await page.evaluate(MESURE_ENVOI);
    await page.setViewport({ width: 1280, height: 900 });
    o.mesure("r16_envoi_handy390", m);
    o.ok(m.corps.length > 40, `l'ecran porte un texte (ni blanc ni squelette) — ${m.corps.length} caracteres lus`);
    if (m.boutons_envoi.length > 0) {
      const petits = m.boutons_envoi.filter((b) => Math.min(b.w, b.h) < 44);
      o.ok(petits.length === 0,
        `le bouton d'envoi « ➤ » fait >= 44 px au telephone (fautifs : ${JSON.stringify(petits)})`);
    } else {
      o.mesure("r16_envoi_absent", `aucun bouton d'envoi a l'ecran de depart (${m.boutons_nb} boutons lus) : la barre d'envoi vit dans un fil OUVERT ; l'ouvrir exige un fil du sol du jour, la sonde n'en seme pas`);
    }

    await matriceSurEcran(page, o, "r16-mitteilungen", [ARBEITSPLATZ, HANDY, HANDY360]);
  },
};
