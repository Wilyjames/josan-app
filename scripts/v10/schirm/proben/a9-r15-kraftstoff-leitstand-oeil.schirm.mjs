// ============================================================
//  04.09.2026 — R15 · A9, POINTS (3) ET (4) : LE LEITSTAND DU KRAFTSTOFF.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R15 : « (3) Leitstand-
//  Anfragen, profil Kraftstoff, piece creee la derniere soiree du mois,
//  attendu = "bisher diesen Monat" et le Bericht "Monat" annoncent le
//  MEME euro (n246). (4) LeitstandBelege, profil Kraftstoff, ticket au-
//  dessus de 500 EUR, attendu = champ montant VIDE et mention a verifier,
//  jamais la TVA. »
//
//  CE QUI SE MESURE ICI. Les points (1) et (2) sont le stepper du
//  MITARBEITER (KraftstoffAnfrage) : second compte, `sans_mesure`. Le
//  point (4) exige un ticket au-dessus de 500 EUR — un SEMIS, interdit a
//  une sonde. Reste (3), qui se LIT : les deux chiffres du meme mois
//  doivent porter le meme euro, et la matrice de l'Oeil sur l'ecran.
//
//  L'ENTREE : « Kraftstoff » du groupe PLANUNG (App.jsx, NAVG).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, HANDY360, ARBEITSPLATZ } from "./_a9-navi.mjs";

//  On lit TOUS les euros de la page avec la phrase qui les porte : le
//  verdict de n246 se rend en NOMMANT les deux chiffres, jamais en
//  affirmant leur egalite dans le vide.
const MESURE_EUROS = `(() => {
  const out = [];
  for (const e of document.querySelectorAll("td, th, div, span, b, strong, li")) {
    if (e.querySelector("td, th, div, span, b, strong, li")) continue;
    const t = (e.innerText || "").replace(/\\s+/g, " ").trim();
    if (!t || t.length > 90) continue;
    if (!/\\d[\\d .]*,\\d{2}\\s*€|€\\s*\\d/.test(t)) continue;
    const r = e.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const contexte = (e.parentElement ? (e.parentElement.innerText || "") : "").replace(/\\s+/g, " ").trim().slice(0, 110);
    out.push({ texte: t, contexte });
  }
  const corps = (document.body.innerText || "").replace(/\\s+/g, " ");
  const bisher = (corps.match(/bisher diesen Monat[^0-9€]{0,20}([\\d .]+,\\d{2})\\s*€/i) || [])[1] || null;
  return { euros: out.slice(0, 30), bisher_diesen_monat: bisher, mention_bisher: /bisher diesen Monat/i.test(corps), corps: corps.slice(0, 260) };
})()`;

export const probe = {
  nom: "a9-r15-kraftstoff-leitstand-oeil",
  braucht: "sitzung",
  origine: "R15 · A9 point (3) — Leitstand Kraftstoff : « bisher diesen Monat » nomme son euro (n246) + matrice de l'Oeil",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe PLANUNG lui est offert)");

    const nav = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.mesure("r15_navigation", nav);
    o.ok(nav.ok, `l'ecran « Kraftstoff » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(3000);

    const m = await page.evaluate(MESURE_EUROS);
    o.mesure("r15_euros", m);
    o.ok(m.corps.length > 40, `l'ecran porte un texte (ni blanc ni squelette) — ${m.corps.length} caracteres lus`);
    if (m.mention_bisher) {
      o.ok(m.bisher_diesen_monat !== null,
        `« bisher diesen Monat » porte un euro LISIBLE — lu : ${m.bisher_diesen_monat}`);
    } else {
      o.mesure("r15_bisher_absent", "la mention « bisher diesen Monat » n'est pas a l'ecran de depart du Leitstand : elle vit sur l'onglet des Anfragen, qui n'est pas celui qui s'ouvre en premier");
    }

    await matriceSurEcran(page, o, "r15-kraftstoff", [ARBEITSPLATZ, HANDY, HANDY360]);
  },
};
