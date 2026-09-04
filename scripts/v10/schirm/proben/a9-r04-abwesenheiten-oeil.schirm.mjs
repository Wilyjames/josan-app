// ============================================================
//  04.09.2026 — R04 · A9 : L'ECRAN ABWESENHEITEN, ET LE BOUTON QUI
//  REFUSE DE PARTIR SANS MOTIF.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R04/A9 : « ecran
//  ABWESENHEITEN ; geste — cliquer "✕ Ablehnen" avec le champ "Grund"
//  vide ; attendu — le bouton est DESACTIVE tant que le motif est vide
//  (title « Grund angeben »), actif ensuite. Matrice de l'Oeil : la vue
//  d'ensemble sous 69 dossiers et le dossier par Mitarbeiter. »
//
//  CE QUI EST DEJA TENU EN MACHINE, ET QU'ON NE REJOUE PAS : le banc
//  agenten-axe-r04-a15-*.test.js rend l'ecran en memoire (react-dom/
//  server) et tient les quatre points ①→④ (les trois familles, le mot
//  « niemand » sur une file vide, le Krank de 2020 avec son mot de
//  cloture, l'absence des boutons de liberation hors file resolue).
//  Cette sonde mesure ce qu'une chaine de caracteres ne voit pas : la
//  GEOMETRIE, et l'ETAT REEL du bouton (disabled), pas son texte.
//
//  CE QUI RESTE DEHORS. Le second temps de la rubrique — « rouvrir le
//  meme ecran en profil lohn : la section EINSATZ FREIGEBEN montre le
//  conflit SANS bouton » — exige un SECOND COMPTE : la sonde ne change
//  pas de session (le cadre l'interdit), il reste `sans_mesure`.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, HANDY360, ARBEITSPLATZ } from "./_a9-navi.mjs";

//  L'ETAT REEL D'UN BOUTON DE REFUS : `disabled` (l'attribut, pas la
//  couleur) et son `title`. Un bouton grise en CSS mais cliquable serait
//  un faux vert : on lit la propriete du DOM.
const MESURE_ABLEHNEN = `(() => {
  const out = [];
  for (const b of document.querySelectorAll("button")) {
    const t = (b.innerText || "").replace(/\\s+/g, " ").trim();
    if (!/Ablehnen|ablehnen/.test(t)) continue;
    const r = b.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    out.push({ texte: t.slice(0, 40), disabled: !!b.disabled, title: b.title || null,
      w: Math.round(r.width), h: Math.round(r.height) });
  }
  const champs = [...document.querySelectorAll("input, textarea")]
    .filter((e) => /grund|motif|reason/i.test((e.placeholder || "") + " " + (e.name || "") + " " + (e.id || "")))
    .map((e) => ({ tag: e.tagName, placeholder: e.placeholder || null, valeur: (e.value || "").slice(0, 30) }));
  return { boutons_ablehnen: out, champs_grund: champs };
})()`;

export const probe = {
  nom: "a9-r04-abwesenheiten-oeil",
  braucht: "sitzung",
  origine: "R04 · A9 — Abwesenheiten : « ✕ Ablehnen » desactive tant que le Grund est vide (title « Grund angeben ») + matrice de l'Oeil",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe KOMMUNIKATION lui est offert)");

    const nav = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
    o.mesure("r04_navigation", nav);
    o.ok(nav.ok, `l'ecran « Abwesenheiten » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(2500);

    const etat = await page.evaluate(MESURE_ABLEHNEN);
    o.mesure("r04_ablehnen", etat);
    const avecMotifVide = etat.boutons_ablehnen.filter((b) => !b.disabled);
    if (etat.boutons_ablehnen.length === 0) {
      //  Aucun dossier de liberation ouvert dans le sol d'aujourd'hui : la
      //  rubrique demande un dossier OUVERT, et une sonde ne SEME rien.
      //  On le DIT — un vert muet ici ne prouverait rien.
      o.mesure("r04_ablehnen_absent_motif", "aucun bouton « Ablehnen » a l'ecran : aucune demande de liberation OUVERTE dans le sol du jour ; la rubrique exige un dossier ouvert, et une sonde ne seme rien");
    } else {
      o.ok(avecMotifVide.length === 0,
        `« ✕ Ablehnen » est DESACTIVE tant que le Grund est vide (fautifs actifs : ${JSON.stringify(avecMotifVide)})`);
      o.ok(etat.boutons_ablehnen.every((b) => !b.disabled || /Grund/i.test(b.title || "")),
        `chaque « Ablehnen » desactive NOMME pourquoi (title « Grund angeben ») — lus : ${JSON.stringify(etat.boutons_ablehnen.map((b) => b.title))}`);
    }

    // « le mot, jamais le blanc » — ② du banc, rejoue ici a l'ecran.
    const dit = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").trim());
    o.mesure("r04_corps", { longueur: dit.length, debut: dit.slice(0, 220) });
    o.ok(dit.length > 40, `l'ecran porte un texte (ni blanc ni squelette) — ${dit.length} caracteres lus`);

    await matriceSurEcran(page, o, "r04-abwesenheiten", [ARBEITSPLATZ, HANDY, HANDY360]);
  },
};
