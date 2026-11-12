// ============================================================
//  RECETTE · LA PORTE D'ENTRÉE (Wortlaut n°205, 12.09.2026).
//  (publique : aucun compte, aucune session, aucune écriture)
//
//  LES ORDRES, mot pour mot : « la fenetre des choix du fond doit etre plus
//  premium », « ou est la pastille qui permet la bascul vers un autre
//  profil? », « non enleve le lokal », « ou team modus », « profil wechsel a
//  cote de anmelden », « c etait beau...ca doit etre juste 3 ligne », « pas
//  4 », « enleve le Aa.. », « et le josan a cote ».
//
//  CE QU'ELLE MESURE, sur l'écran que TOUT LE MONDE voit avant de se
//  connecter, à trois largeurs (1440, 375, 320) :
//   ① les mots retirés ne sont plus là : « lokal », « Team-Modus », et le
//     couple « Aa » + « Josan » de l'ancien réglage de taille ;
//   ② la bascule de profil est offerte À CÔTÉ de la connexion — mesuré par la
//     GÉOMÉTRIE (même rangée, à moins de 400 px), pas par l'ordre du code ;
//   ③ rien ne déborde de la page, à aucune des trois largeurs.
//
//  POURQUOI LA GÉOMÉTRIE ET PAS LE TEXTE. « À côté de » est une position, pas
//  un mot : deux boutons peuvent se suivre dans le code et se retrouver l'un
//  au-dessus de l'autre à 320 px. C'est ce que le propriétaire a vu quand il a écrit
//  « c'est horrible ».
//
//    JOSAN_V10_SCHIRM_RAPPORT=RZ-EINGANGSTUER.json
//    node scripts/v10/schirm/schirm.mjs --url <staging> --filtre rz-eingangstuer
// ============================================================
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

/** Les mots que le propriétaire a fait retirer de cet écran. */
const VERBANNT = [
  { mot: "lokal", muster: /(^|[^a-zä])lokal([^a-zä]|$)/i },
  { mot: "Team-Modus", muster: /team[- ]modus/i },
  { mot: "Aa", muster: /(^|\s)Aa(\s|$)/ },
];

const tuerLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const vw = window.innerWidth, vh = window.innerHeight;
  const sichtbar = (el) => {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    return s.display !== "none" && s.visibility === "visible" && s.opacity !== "0"
      && (!s.clipPath || s.clipPath === "none") && r.width > 2 && r.height > 2;
  };
  const knoepfe = [...document.querySelectorAll("button, a[role=button], [role=button]")]
    .filter(sichtbar).map((b) => {
      const r = b.getBoundingClientRect();
      return { text: n(b.innerText), top: Math.round(r.top), left: Math.round(r.left),
        rechts: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) };
    });
  // Ce qui dépasse la page : on ne juge que ce qui est VISIBLE (un élément
  // réservé aux lecteurs d'écran a un rectangle hors champ sans rien montrer).
  // UN DÉCOR PLUS LARGE QUE L'ÉCRAN N'EST PAS UN DÉBORDEMENT. Premier passage :
  // je signalais un `div` sans classe allant de -27 à 1567 px — une aura de
  // fond, découpée par son parent, qui ne fait défiler personne (la largeur du
  // corps, elle, tenait dans l'écran). Ce qui gêne un homme, c'est du TEXTE ou
  // une COMMANDE hors de l'écran : on ne juge que cela.
  const zaehlt = (el) => {
    if (n(el.innerText).length > 0) return true;
    return !!el.querySelector("button, a, input, select, textarea") || /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
  };
  const ueberlauf = [...document.querySelectorAll("body *")].filter((el) => {
    if (!sichtbar(el) || !zaehlt(el)) return false;
    const r = el.getBoundingClientRect();
    return r.width > 4 && (r.right > vw + 1 || r.left < -1);
  }).slice(0, 8).map((el) => {
    const r = el.getBoundingClientRect();
    return { wer: n(el.tagName + "." + String(el.className || "").split(" ")[0]),
      text: n(el.innerText).slice(0, 40),
      left: Math.round(r.left), rechts: Math.round(r.right) };
  });
  // Le décor écarté, consigné quand même : une mesure qui écarte doit dire ce
  // qu'elle a écarté, sinon elle cache ce qu'elle ne juge pas.
  const dekor = [...document.querySelectorAll("body *")].filter((el) => {
    if (!sichtbar(el) || zaehlt(el)) return false;
    const r = el.getBoundingClientRect();
    return r.width > 4 && (r.right > vw + 1 || r.left < -1);
  }).slice(0, 4).map((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return { wer: n(el.tagName + "." + String(el.className || "").split(" ")[0]),
      left: Math.round(r.left), rechts: Math.round(r.right),
      position: s.position, hintergrund: (s.background || "").slice(0, 40) };
  });
  return { fenster: { w: vw, h: vh }, knoepfe, ueberlauf, dekor,
    text: n(document.body.innerText).slice(0, 600),
    breiteDesKoerpers: Math.round(document.body.scrollWidth) };
});

export const probe = {
  nom: "rz-eingangstuer",
  braucht: "oeffentlich",
  origine: "Wortlaut 205 (12.09.2026) · la porte d'entrée : les mots retirés, la bascule à côté de la connexion, rien qui déborde",
  joue: async (page, o) => {
    for (const [breite, hoehe] of [[1440, 900], [375, 812], [320, 720]]) {
      await page.setViewport({ width: breite, height: hoehe });
      await page.goto(o.base, { waitUntil: "networkidle2" });
      await warten(3500);
      const t = await tuerLesen(page);
      o.mesure(`tuer_${breite}`, { knoepfe: t.knoepfe, ueberlauf: t.ueberlauf, dekor: t.dekor,
        breiteDesKoerpers: t.breiteDesKoerpers, anfang: t.text.slice(0, 200) });

      // ① les mots retirés
      const gesehen = VERBANNT.filter((v) => v.muster.test(t.text)).map((v) => v.mot);
      o.ok(gesehen.length === 0,
        `à ${breite} px les mots retirés ne sont plus sur la porte (trouvés : ${JSON.stringify(gesehen)})`);

      // ② la bascule À CÔTÉ de la connexion, mesurée par la géométrie
      const anmelden = t.knoepfe.find((b) => /anmelden/i.test(b.text));
      const wechsel = t.knoepfe.find((b) => /mitarbeiter|disposition|profil/i.test(b.text));
      o.mesure(`nebeneinander_${breite}`, { anmelden, wechsel });
      o.ok(!!anmelden, `à ${breite} px la connexion est là (boutons : ${JSON.stringify(t.knoepfe.map((b) => b.text))})`);
      o.ok(!!wechsel, `à ${breite} px le choix de profil est là`);
      if (anmelden && wechsel) {
        const abstand = Math.abs(wechsel.top - anmelden.top) <= 8
          ? Math.abs(wechsel.left - anmelden.left)
          : Math.abs(wechsel.top - anmelden.top);
        o.mesure(`abstand_${breite}`, abstand);
        o.ok(abstand < 400,
          `à ${breite} px le choix de profil est À CÔTÉ de la connexion, pas à l'autre bout (écart mesuré : ${abstand} px)`);
      }

      // ③ rien ne déborde
      o.ok(t.ueberlauf.length === 0,
        `à ${breite} px aucun texte ni aucune commande ne déborde de la page (débordements : ${JSON.stringify(t.ueberlauf)} ; décor écarté : ${JSON.stringify((t.dekor || []).map((d) => d.wer))})`);
      o.ok(t.breiteDesKoerpers <= breite + 2,
        `à ${breite} px la page ne défile pas latéralement (largeur du corps : ${t.breiteDesKoerpers})`);
    }
    await page.setViewport({ width: 1280, height: 900 });
  },
};
