// ============================================================
//  03.09.2026 — R10 · A9, POINTS (a) ET (b) : LES TROIS FEUX DE LA
//  DURCHFUEHRUNG SANS LA COULEUR, ET LES DEUX BOUTONS OPPOSES.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R10 : « (a) ECRAN
//  Durchfuehrung, PROFIL einsatzleiter, GESTE : regarder la liste de
//  travail au soleil — ATTENDU : les trois feux ✓/✗/○ restent
//  distinguables SANS la couleur, contraste texte/fond >= 4,5:1 sur les
//  chips green/red/slate. (b) MEME ecran, GESTE : viser les boutons
//  "durchgefuehrt" / "nicht durchgefuehrt" au pouce sur telephone —
//  ATTENDU : cible >= 44 px, aucune paire de boutons opposes a moins de
//  8 px. »
//
//  CE QUI EST DEJA ACQUIS EN MACHINE, ET QU'ON NE REJOUE PAS. Le banc
//  agenten-axe-r10-a15-…-sechs-sprachen.test.js (describe « R10 · A9 »,
//  2 it verts) tient DEJA que chaque statut porte trois canaux (icone,
//  chip, mot) et que l'Ampel dit toujours POURQUOI et OU aller. Ce qu'un
//  banc de chaines ne peut pas voir, et que cette sonde mesure : le
//  CONTRASTE reellement rendu, et la DISTANCE entre deux boutons qui
//  disent le contraire l'un de l'autre.
//
//  « DISTINGUABLES SANS LA COULEUR », MESURABLEMENT : on releve, pour
//  chaque chip de statut, le GLYPHE qui le porte (✓ / ✗ / ○ ou leurs
//  variantes) ; trois statuts qui partagent le meme glyphe ne se
//  distinguent que par la couleur — c'est exactement le defaut. On rend
//  les glyphes distincts trouves, jamais un simple compte.
//
//  LE CONTRASTE se calcule sur les couleurs RENDUES (WCAG 2.x, luminance
//  relative), le fond effectif cherche en remontant les ancetres : un
//  chip sur fond transparent herite du fond de sa ligne.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, ARBEITSPLATZ } from "./_a9-navi.mjs";
import { feuerUrteil } from "./_a9-feuer.mjs";

const OPPOSES = /(durchgef|nicht durchgef)/i;

const MESURE_FEUX = `(() => {
  const rv = (c) => { const n = c / 255; return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); };
  const lum = (p) => 0.2126 * rv(p[0]) + 0.7152 * rv(p[1]) + 0.0722 * rv(p[2]);
  const parse = (s) => { const m = String(s).match(/rgba?\\(([^)]+)\\)/); if (!m) return null;
    const p = m[1].split(",").map((x) => parseFloat(x.trim())); return p.length >= 3 ? p : null; };
  const fondDe = (el) => { let a = el; while (a) { const p = parse(getComputedStyle(a).backgroundColor);
    if (p && (p[3] === undefined || p[3] > 0.05)) return p; a = a.parentElement; } return [255, 255, 255]; };
  const kontrast = (el) => { const fg = parse(getComputedStyle(el).color); if (!fg) return null;
    const bg = fondDe(el); const l1 = lum(fg), l2 = lum(bg);
    return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100; };
  const glyphes = /[✓✔✗✘×○●◯◦⚪⚫⏳⚠✕]/gu;

  const chips = [...document.querySelectorAll(".chip, .wchip, [class*=chip], [class*=ampel], [class*=status]")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => {
      const t = (e.innerText || "").replace(/\\s+/g, " ").trim();
      return { texte: t.slice(0, 40), classe: String(e.className || "").slice(0, 50),
        glyphes: [...new Set((t.match(glyphes) || []))],
        kontrast: kontrast(e),
        couleur: getComputedStyle(e).color, fond: getComputedStyle(e).backgroundColor };
    });

  const boutons = [...document.querySelectorAll("button, [role=button]")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => { const r = e.getBoundingClientRect();
      return { texte: (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 40),
        x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height),
        min: Math.round(Math.min(r.width, r.height)) }; });

  return { chips: chips.slice(0, 40), boutons: boutons.slice(0, 80),
    corps: (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 200) };
})()`;

/** L'ecart entre deux boutons OPPOSES : la plus courte distance entre
 *  leurs boites (0 si elles se touchent ou se recouvrent). */
function ecart(a, b) {
  const dx = Math.max(0, Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w)));
  const dy = Math.max(0, Math.max(a.y - (b.y + b.h), b.y - (a.y + a.h)));
  return Math.round(Math.hypot(dx, dy));
}

export const probe = {
  nom: "a9-r10-durchfuehrung-oeil",
  braucht: "sitzung",
  origine: "R10 · A9 points (a) et (b) — Durchführung : trois feux distincts sans la couleur, contraste >=4,5:1, boutons opposes >=44px et >=8px d'ecart",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (l'ecran Durchführung lui est offert — App.jsx l.1513)");

    const nav = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.mesure("r10_navigation", nav);
    o.ok(nav.ok, `l'ecran « Durchführung » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(3000);

    await matriceSurEcran(page, o, "r10-durchfuehrung", [ARBEITSPLATZ, HANDY]);

    // ---------- (a) les feux, au poste de travail ----------
    await page.setViewport({ width: ARBEITSPLATZ.largeur, height: ARBEITSPLATZ.hauteur, deviceScaleFactor: 1 });
    await o.attendre(1500);
    const d = await page.evaluate(MESURE_FEUX);
    o.mesure("r10_feux_arbeitsplatz", { chips: d.chips.slice(0, 20), corps: d.corps });

    // K-1925 (04.09.2026) — L'ANCIENNE ASSERTION ETAIT INJUGEABLE. Elle
    // exigeait « au moins DEUX glyphes distincts a l'ecran » : sur un sol
    // qui ne porte qu'un statut, un seul chip est rendu, un seul glyphe
    // peut etre lu, et elle tombait quoi que fasse l'application (c'est
    // exactement ce qui s'est produit a la ronde 8 : « 1 glyphe(s) sur 1
    // chip(s) porteur(s) — ["○"] » = NON). La loi dit autre chose : DEUX
    // STATUTS DIFFERENTS NE PARTAGENT PAS LE MEME GLYPHE. Le jugement est
    // donc rendu par famille de statut, et il rend SANS MESURE — jamais
    // un rouge contre l'app — quand le sol ne porte qu'une famille.
    const uf = feuerUrteil(d.chips, { familienMindestens: 2 });
    o.mesure("r10_feux_urteil", { zustand: uf.zustand, familien: uf.familien,
      kollisionen: uf.kollisionen, stumme: uf.stumme });
    o.ok(uf.ok, uf.phrase);

    const maigres = d.chips.filter((c) => c.texte && c.kontrast !== null && c.kontrast < 4.5);
    o.mesure("r10_chips_sous_le_seuil", maigres.slice(0, 10));
    o.ok(maigres.length === 0,
      `chaque chip de statut est lisible au soleil, contraste >= 4,5:1 —`
      + ` ${maigres.length} fautif(s) : ${JSON.stringify(maigres.slice(0, 6).map((c) => ({ t: c.texte, k: c.kontrast, cl: c.classe })))}`);

    // ---------- (b) les deux boutons opposes, au telephone ----------
    await page.setViewport({ width: HANDY.largeur, height: HANDY.hauteur, deviceScaleFactor: 1 });
    await o.attendre(1500);
    try {
      const h = await page.evaluate(MESURE_FEUX);
      const opp = h.boutons.filter((b) => OPPOSES.test(b.texte));
      o.mesure("r10_boutons_opposes_handy390", opp);
      if (opp.length === 0) {
        // Aucune ligne a trancher a l'instant du lauf : fait consigne, pas rouge.
        o.mesure("r10_aucun_bouton_a_trancher", true);
      } else {
        const petits = opp.filter((b) => b.min < 44);
        o.ok(petits.length === 0,
          `au telephone, chaque bouton « durchgeführt » / « nicht durchgeführt » fait >=44 px`
          + ` — ${petits.length} fautif(s) : ${JSON.stringify(petits.slice(0, 6))}`);
        const paires = [];
        for (let i = 0; i < opp.length; i++) {
          for (let j = i + 1; j < opp.length; j++) {
            const e = ecart(opp[i], opp[j]);
            if (e < 8) paires.push({ a: opp[i].texte, b: opp[j].texte, ecart_px: e });
          }
        }
        o.mesure("r10_paires_trop_proches", paires.slice(0, 8));
        o.ok(paires.length === 0,
          `aucune paire de boutons opposes a moins de 8 px l'un de l'autre (un doigt gante trancherait a l'envers)`
          + ` — ${paires.length} paire(s) : ${JSON.stringify(paires.slice(0, 5))}`);
      }
    } finally {
      await page.setViewport({ width: 1280, height: 900 });
    }
  },
};
