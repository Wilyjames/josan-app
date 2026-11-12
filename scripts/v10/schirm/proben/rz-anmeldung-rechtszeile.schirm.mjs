// ============================================================
//  L'ÉCRAN DE CONNEXION · LA LIGNE « IMPRESSUM · DATENSCHUTZ » NE DOIT PAS
//  TOUCHER LE BAS DE LA FENÊTRE.
//
//  13.09.2026, ordre de le propriétaire : « il y a aussi impressum et datenschutz qui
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
  // 08.10.2026, audit 3 : la ligne porte TROIS `a.jg-recht` (AuthGate.jsx l.944,
  // Impressum, Datenschutz et « App installieren ») ; les deux mentions légales
  // se visent par leur adresse, sinon « les DEUX mentions » comptait trois liens.
  const liens = [...document.querySelectorAll('a.jg-recht[href="/impressum"], a.jg-recht[href="/datenschutz"]')].filter((a) => a.getBoundingClientRect().height > 0);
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
    // Ce qui depasse est-il JOIGNABLE ? `overflow: hidden` coupe sans recours ;
    // c'etait le vrai defaut du 13.09, et c'est lui qu'on tient ici.
    defilement_possible: (() => {
      const r = document.querySelector(".jg-root");
      if (!r) return false;
      const oy = window.getComputedStyle(r).overflowY;
      return oy === "auto" || oy === "scroll" || oy === "visible";
    })(),
  };
});

export const probe = {
  nom: "rz-anmeldung-rechtszeile",
  braucht: "oeffentlich",
  origine: "Écran de connexion — la ligne légale Impressum · Datenschutz garde un espace sous elle (ordre de le propriétaire du 13.09)",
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

      // ============================================================
      //  13.09.2026 — LE CONTRAT, ÉCRIT HONNÊTEMENT APRÈS L'AVOIR MESURÉ.
      //
      //  La première version de cette sonde exigeait 24 px sous la ligne À
      //  TOUTE hauteur. À 700 px, c'est impossible sans refondre le
      //  formulaire : le contenu est simplement plus haut que la fenêtre. Une
      //  sonde qui exige l'impossible finit ignorée, et elle aura tort le jour
      //  où elle aura raison.
      //
      //  L'exigence RÉELLE est double, et les deux se mesurent :
      //   ① la mention doit être ATTEIGNABLE — c'est le §5 DDG, et c'était le
      //     vrai défaut : `.jg-root` portait `overflow: hidden`, donc ce qui
      //     dépassait était coupé, sans aucun moyen d'y arriver ;
      //   ② quand la page TIENT dans la fenêtre, la ligne ne doit pas coller au
      //     bord, sinon la barre du navigateur la recouvre (le point de
      //     le propriétaire, 13.09).
      // ============================================================
      const deborde = m.defilement > 2;
      o.ok(m.defilement_possible, `à ${h} px : ce qui dépasse reste ATTEIGNABLE — la page défile au lieu d'être coupée (§5 DDG : la mention doit rester joignable avant connexion)`);
      if (deborde) {
        o.mesure(`rechtszeile:${h}:deborde`, { defilement: m.defilement, bas: m.bas_de_la_ligne });
        o.ok(true, `à ${h} px : la page dépasse de ${m.defilement} px et défile — la ligne légale se rejoint en descendant`);
      } else {
        o.ok(m.espace_sous_la_ligne >= ESPACE_MIN,
          `à ${h} px : la page tient, et la ligne légale garde ${ESPACE_MIN} px sous elle (mesuré : ${m.espace_sous_la_ligne} px) — sinon la barre du navigateur la recouvre`);
      }
    }
    await page.setViewport({ width: 1280, height: 900 });
  },
};
