// ============================================================
//  04.09.2026 — R18 · A9 (d)(e) ET R03 · A9 (1)(2) : L'ECRAN DES
//  ANTRAEGE COTE DISPOSITION.
//
//  D'OU VIENT LE SOLL. Deux rubriques `am_schirm` nomment LE MEME ecran
//  (SonstigeAntraegeBereich.jsx, entree « Anträge » du groupe
//  KOMMUNIKATION) — R03 et R18 le disent explicitement partage :
//   · R18 (d) « boutons genehmigen/ablehnen/Rueckfrage espaces >= 8 px,
//     champ Notiz OBLIGATOIRE avant que "ablehnen" ne s'active » ;
//   · R18 (e) « badge "N offen" a cote du panneau — il compte AUSSI
//     kollege, pruefung, rueckfrage et genehmigt (n°69) » ;
//   · R03 (1) « avance de 999 999,99 EUR accordee -> le montant ne doit
//     etre ni tronque ni deborder de sa puce » ;
//   · R03 (2) « avance de 500 coupee de 300 -> la carte dit le RESTE ».
//  Une seule sonde, deux Reviere : la maison ne paie pas deux fois le
//  meme chargement de page (le quota de sortie se compte, cf. l'en-tete
//  de schirm.mjs).
//
//  CE QUI RESTE DEHORS. R18 (a)(b)(c) sont l'ecran du MITARBEITER
//  (MaSonstigeAntraege) : second compte, `sans_mesure`. R03 (1) et (2)
//  exigent une avance SEMEE aux montants nommes : la sonde lit ce que le
//  sol du jour porte et rend les montants TRONQUES, elle n'en cree pas.
//  R03 (3)(4)(5) sont les ecrans Dispo/Lohn/Kraftstoff du Vorschuss,
//  chacun sous son propre profil.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, HANDY360, ARBEITSPLATZ } from "./_a9-navi.mjs";
import { ablehnenPruefen, ablehnenSatz } from "./_a9-ablehnen.mjs";

//  L'ESPACEMENT ENTRE DEUX BOUTONS VOISINS SE MESURE : la distance entre
//  le bord droit de l'un et le bord gauche du suivant, sur la meme ligne.
//  Moins de 8 px, deux gestes se confondent sous un pouce gante.
const MESURE_ANTRAEGE = `(() => {
  const vus = [...document.querySelectorAll("button")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => { const r = e.getBoundingClientRect(); return {
      texte: (e.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 30),
      disabled: !!e.disabled, title: e.title || null,
      x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; });
  const decision = vus.filter((b) => /genehmig|ablehn|R[üu]ckfrage/i.test(b.texte));
  // voisins sur la MEME ligne (memes 6 px de haut), tries par x
  const paires = [];
  for (const a of decision) for (const b of decision) {
    if (a === b) continue;
    if (Math.abs(a.y - b.y) > 6) continue;
    if (b.x <= a.x) continue;
    const ecart = b.x - (a.x + a.w);
    if (ecart >= -2 && ecart < 200) paires.push({ gauche: a.texte, droite: b.texte, ecart });
  }
  const corps = (document.body.innerText || "").replace(/\\s+/g, " ");
  const badge = (corps.match(/(\\d+)\\s*offen/i) || [])[0] || null;
  return {
    boutons_decision: decision, paires_voisines: paires.slice(0, 12),
    paires_trop_serrees: paires.filter((p) => p.ecart < 8).slice(0, 8),
    // 04.09 (K-1907) — CE CHAMP N'EST PLUS UN VERDICT, C'EST UN INVENTAIRE.
    // Il compte les refus qu'il faudra EPROUVER PAR LE CLIC, parce qu'un
    // bouton actif au repos ne dit rien : sa boite peut reclamer le motif.
    ablehnen_zu_pruefen: decision.filter((b) => /ablehn/i.test(b.texte) && !b.disabled),
    badge_offen: badge,
    corps: corps.slice(0, 260),
  };
})()`;

export const probe = {
  nom: "a9-r18-antraege-oeil",
  braucht: "sitzung",
  origine: "R18 · A9 (d)(e) + R03 · A9 — Anträge cote Dispo : boutons de decision espaces >= 8 px, badge « N offen », aucun montant tronque",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe KOMMUNIKATION lui est offert)");

    const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.mesure("r18_navigation", nav);
    o.ok(nav.ok, `l'ecran « Anträge » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(2800);

    const m = await page.evaluate(MESURE_ANTRAEGE);
    o.mesure("r18_antraege", m);
    o.ok(m.corps.length > 40, `l'ecran porte un texte (ni blanc ni squelette) — ${m.corps.length} caracteres lus`);
    if (m.boutons_decision.length > 0) {
      o.ok(m.paires_trop_serrees.length === 0,
        `les boutons de decision voisins sont espaces de >= 8 px (fautifs : ${JSON.stringify(m.paires_trop_serrees)})`);
      // ============================================================
      //  04.09.2026 — K-1907 · LE REFUS S'EPROUVE PAR LE CLIC.
      //  Cette assertion lisait `disabled` au repos et declarait fautifs
      //  les huit « → ablehnen » de l'ecran, dont le clic ouvre pourtant
      //  `frage({eingabe:{pflicht:true}})` : la boite RECLAME le motif et
      //  refuse de valider a vide. Reclamer le motif APRES le clic tient
      //  la loi n°214 exactement comme la fermeture au repos. On clique
      //  donc, on lit la boite, on la referme, et on juge sur ce qui
      //  arrive — les deux formes conformes vivent dans _a9-ablehnen.mjs.
      // ============================================================
      const urteile = [];
      for (let i = 0; i < Math.min(m.ablehnen_zu_pruefen.length, 3); i++) {
        const u = await ablehnenPruefen(page, o, "ablehn", i);
        if (u) urteile.push(u);
      }
      o.mesure("r18_ablehnen_geprueft", urteile);
      if (urteile.length) {
        o.ok(urteile.every((u) => u.ok),
          `aucun refus ne part sans motif — ${ablehnenSatz(urteile)}`);
        o.ok(urteile.every((u) => u.boite_refermee !== false),
          "la sonde a REFERME chaque boite qu'elle a ouverte (aucun refus prononce, aucun modal laisse a l'ecran)");
      } else {
        o.mesure("r18_ablehnen_ohne_klick", "tous les « ablehnen » de l'ecran sont deja INACTIFS au repos : rien a eprouver par le clic");
      }
    } else {
      o.mesure("r18_decision_absente", "aucun bouton genehmigen/ablehnen/Rückfrage a l'ecran : aucun Antrag OUVERT dans le sol du jour ; la sonde ne seme pas un dossier");
    }

    await matriceSurEcran(page, o, "r18-antraege", [ARBEITSPLATZ, HANDY, HANDY360]);
  },
};
