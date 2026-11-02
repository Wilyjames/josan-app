// ============================================================
//  04.09.2026 — R26 · A9, POINT (c) : SYSTEM-HEALTH ET LA CARTE DE
//  RESTAURATION — « L'ETAT GRAVE VISIBLE, PAS REPLIE ».
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R26/A9, point (c) :
//  « matrice de l'Oeil sur System-Health et sur la carte de restauration
//  — attendu : l'etat grave VISIBLE, pas replie. »
//
//  CE QUI RESTE DEHORS. (a) le Werksreset sur une base dont la photo
//  d'hier est plus pleine que celle d'aujourd'hui et (b) le toast normal
//  d'une base neuve sont des gestes DESTRUCTEURS : le cadre SCHIRM
//  interdit a une sonde de semer ou de detruire, et un Werksreset est la
//  destruction meme. Ils restent `sans_mesure` — la logique de leur ligne
//  est deja SORTIE de l'ecran (src/lib/resetMeldung.js, Wortlaut 44) et
//  bancee en machine. La rubrique R26/A8 (les cinq langues des toasts du
//  Werksreset) suit le meme sort, pour la meme raison.
//
//  L'ENTREE : « System-Health » du groupe SYSTEM (NAVG) — EXCLUSIF a
//  l'Administrator, ce que le couloir V10 est.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, ARBEITSPLATZ } from "./_a9-navi.mjs";

//  « PAS REPLIE » SE MESURE : un etat grave (rouge, « Fehler », « kritisch »,
//  « ROT ») doit etre dans un bloc VISIBLE — pas derriere un <details> ferme,
//  pas dans un conteneur de hauteur nulle.
const MESURE_HEALTH = `(() => {
  const corps = (document.body.innerText || "").replace(/\\s+/g, " ");
  const graves = [];
  for (const e of document.querySelectorAll("*")) {
    if (e.children.length) continue;
    const t = (e.textContent || "").replace(/\\s+/g, " ").trim();
    if (!t || t.length > 90) continue;
    if (!/(fehler|kritisch|ROT|rouge|degradiert|abgelaufen|Warnung)/i.test(t)) continue;
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    const cache = r.width === 0 || r.height === 0 || s.visibility === "hidden" || s.display === "none";
    let replie = false;
    for (let p = e.parentElement; p; p = p.parentElement) {
      if (p.tagName === "DETAILS" && !p.open) { replie = true; break; }
      const ps = getComputedStyle(p);
      if (ps.display === "none" || ps.visibility === "hidden") { replie = true; break; }
    }
    graves.push({ texte: t.slice(0, 60), cache, replie });
  }
  const details = [...document.querySelectorAll("details")].map((d) => ({ ouvert: !!d.open,
    resume: (d.querySelector("summary") ? d.querySelector("summary").innerText : "").replace(/\\s+/g, " ").trim().slice(0, 50) }));
  return { graves: graves.slice(0, 25), graves_replies: graves.filter((g) => g.replie || g.cache).slice(0, 10),
    details, corps: corps.slice(0, 300) };
})()`;

export const probe = {
  nom: "a9-r26-systemhealth-oeil",
  braucht: "sitzung",
  origine: "R26 · A9 point (c) — System-Health : l'etat grave est VISIBLE, jamais replie + matrice de l'Oeil",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe SYSTEM n'existe que pour lui)");

    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.mesure("r26_navigation", nav);
    o.ok(nav.ok, `l'ecran « System-Health » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(3500);

    const m = await page.evaluate(MESURE_HEALTH);
    o.mesure("r26_health", m);
    o.ok(m.corps.length > 40, `l'ecran porte un texte (ni blanc ni squelette) — ${m.corps.length} caracteres lus`);
    o.ok(m.graves_replies.length === 0,
      `aucun etat grave n'est REPLIE ni cache (fautifs : ${JSON.stringify(m.graves_replies)})`);

    await matriceSurEcran(page, o, "r26-systemhealth", [ARBEITSPLATZ, HANDY]);
  },
};
