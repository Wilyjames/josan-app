// ============================================================
//  L'ÉCRAN DE CONNEXION · LA LIGNE « IMPRESSUM · DATENSCHUTZ » NE DOIT PAS
//  TOUCHER LE BAS DE LA FENÊTRE.
//
//  13.09.2026, ordre de Wilfrid : « il y a aussi impressum et datenschutz qui
//  ne sont pas bien harmonisés sur la page desktop, ça doit remonter
//  légèrement », puis : « la ligne là doit remonter un peu légèrement parce que
//  suivant le browser ou Google Chrome, la ligne de la fenêtre du browser peut
//  cacher la lecture ».
//
//  CE QUI EST EN JEU, ET CE N'EST PAS QU'UNE AFFAIRE DE GOÛT. Ces deux liens
//  sont une mention légale obligatoire (§5 DDG), et ils doivent rester
//  ATTEIGNABLES AVANT toute connexion. Une ligne collée au bord bas se fait
//  manger par la barre d'outils du navigateur, la barre de téléchargement, ou
//  le bandeau de traduction : le lien existe, et personne ne le voit.
//
//  POURQUOI UNE SONDE ET PAS UN COUP D'ŒIL. « Une position ne se mesure qu'à
//  l'écran » est une règle de cette maison, payée deux fois (n°301, n°438). On
//  mesure donc le rectangle réel, à une hauteur de fenêtre donnée, et on exige
//  un espace nommé sous la ligne — un chiffre qu'un prochain changement de
//  style fera rougir s'il le reprend.
//
//  PUBLIQUE : `braucht: "oeffentlich"` — contexte isolé, aucun cookie, aucune
//  session. C'est exactement l'état d'un visiteur qui n'est pas encore entré.
// ============================================================

/** L'espace minimal exigé sous la ligne, en pixels CSS. Une barre d'outils de
 *  navigateur mesure couramment 40 à 56 px ; on n'en exige pas autant (la page
 *  se centre), mais assez pour que la ligne ne soit jamais collée au bord. */
const ESPACE_MIN = 24;

const mesure = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const c = document.querySelector(".jg-desktop-credit");
  const liens = [...document.querySelectorAll("a.jg-recht")].filter((a) => a.getBoundingClientRect().height > 0);
  const bas = liens.length ? Math.max(...liens.map((a) => a.getBoundingClientRect().bottom)) : null;
  return {
    fenster: { h: window.innerHeight, w: window.innerWidth },
    credit_rendu: c ? window.getComputedStyle(c).display !== "none" : false,
    liens: liens.map((a) => ({ texte: n(a.innerText), bas: Math.round(a.getBoundingClientRect().bottom) })),
    bas_de_la_ligne: bas == null ? null : Math.round(bas),
    espace_sous_la_ligne: bas == null ? null : Math.round(window.innerHeight - bas),
    // Ce que la page promet d'elle-meme : si le document deborde, la ligne peut
    // etre hors champ sans que le rectangle le dise.
    defilement: Math.round(document.documentElement.scrollHeight - window.innerHeight),
  };
});

export const probe = {
  nom: "rz-anmeldung-rechtszeile",
  braucht: "oeffentlich",
  origine: "Écran de connexion — la ligne légale Impressum · Datenschutz garde un espace sous elle (ordre de Wilfrid du 13.09)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    // La video de fond tourne en boucle et pese sur la mesure : on l'arrete.
    // Elle ne change rien a la mise en page (position:absolute, inset:0).
    await page.evaluate(() => { document.querySelectorAll("video").forEach((v) => { try { v.pause(); } catch { /* rien */ } }); });
    await new Promise((r) => setTimeout(r, 800));

    for (const h of [900, 800, 700]) {
      await page.setViewport({ width: 1280, height: h });
      await new Promise((r) => setTimeout(r, 600));
      const m = await mesure(page);
      o.mesure(`rechtszeile:${h}`, m);
      if (!m.liens.length) { o.ok(false, `à ${h} px de haut : aucun lien « Impressum » / « Datenschutz » visible avant connexion — mention légale §5 DDG inatteignable`); continue; }
      o.ok(m.liens.length === 2, `à ${h} px : les DEUX mentions légales sont rendues (lues : ${m.liens.map((l) => l.texte).join(" · ")})`);
      o.ok(m.espace_sous_la_ligne >= ESPACE_MIN,
        `à ${h} px : la ligne légale garde ${ESPACE_MIN} px sous elle (mesuré : ${m.espace_sous_la_ligne} px) — sinon la barre du navigateur la recouvre`);
      o.ok(m.defilement <= 2, `à ${h} px : la page de connexion ne déborde pas (débordement lu : ${m.defilement} px)`);
    }
    await page.setViewport({ width: 1280, height: 900 });
  },
};
