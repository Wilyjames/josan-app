// ============================================================
//  LA SONDE A POSER DANS LA PAGE, POUR MESURER UN ECRAN (campagne responsive).
//
//  POURQUOI ELLE EXISTE. `scripts/handbuch/redesign-311-messen.mjs` mesure
//  tres bien, mais il lance son PROPRE Chrome : quand une autre fenetre fait
//  tourner une chaine, la machine ne le supporte pas. Cette sonde-ci se pose
//  dans un onglet deja ouvert, par `fetch` puis `eval`, exactement comme
//  `maskieren-im-fenster.js` a cote. Elle ne lance rien et ne charge rien.
//
//  CE QU ELLE MESURE, et c est la MEME regle que l instrument, pour que les
//  deux ne puissent pas donner deux verdicts :
//   . le defilement horizontal de la page ;
//   . les cadres qui debordent (scrollWidth > clientWidth), defileurs voulus
//     comptes a part ;
//   . les boites plus etroites que leur plus long morceau INSECABLE, mesure
//     dans LEUR police (onzieme faute, 02.10.2026). Le compte de lignes ne
//     voit pas un nom coupe sur quatre lignes dans une boite large comme son
//     parent ; cette mesure-ci le voit ;
//   . les cibles sous 44 px, ETIQUETTE COMPRISE : la cible est ce que le
//     doigt touche, pas la case ;
//   . les pastilles fendues en deux rectangles ;
//   . l ECHELLE DES TAILLES reellement rendues, classe par classe. C est elle
//     qui dit si une hierarchie est plate, et aucune des autres mesures ne la
//     remplace : un ecran peut etre sans defaut et sans hierarchie.
//
//  CE QU ELLE NE FAIT PAS. Elle ne photographie rien et ne masque rien : le
//  masque est un autre fichier, et il se pose AVANT un cliche.
//
//  USAGE, depuis l onglet :
//    const r = await fetch("/scripts/handbuch/sonde-im-fenster.js");
//    (0, eval)(await r.text());
//    window.__sonde();             // tout le .content
//    window.__sonde(".ja");        // un seul ecran, par son ancre ou sa classe
// ============================================================
window.__sonde = (wahl) => {
  const wurzel = (wahl ? document.querySelector(wahl) : null) || document.querySelector(".content");
  if (!wurzel) return { fehler: "racine introuvable : " + (wahl || ".content") };

  const toile = document.createElement("canvas").getContext("2d");
  const nom = (e) => e.tagName.toLowerCase()
    + (e.className ? "." + String(e.className).trim().split(/\s+/).slice(0, 2).join(".") : "")
    + (e.getAttribute && e.getAttribute("data-anker") ? "[" + e.getAttribute("data-anker") + "]" : "");

  /** Un defileur VOULU quelque part au-dessus : alors le debordement est le sien. */
  const imDefileur = (e) => {
    for (let p = e; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (o === "auto" || o === "scroll") return true;
    }
    return false;
  };

  const deborde = [], eng = [], petits = [], fendues = [];
  const echelle = new Map();
  // La borne du telephone de la maison (charte 4B point 3 : " telephone
  // jusqu a 430 "), la meme que `istTelefon` dans le domaine. Au-dela, le
  // plancher du pouce ne s applique pas et la sonde ne le compte pas.
  const tactile = innerWidth <= 430;

  for (const e of wurzel.querySelectorAll("*")) {
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const s = getComputedStyle(e);
    if (s.visibility === "hidden" || s.display === "none") continue;

    // (1) DEBORDEMENT.
    //     02.10.2026 - DEUX FOIS QUE JE ME FAIS PRENDRE PAR LES TABLEAUX. Sur
    //     le Zahlen-Cockpit, la sonde accusait une rangee : clientWidth = 1,
    //     scrollWidth = 346. Une rangee de tableau n a pas de boite de
    //     defilement ; son clientWidth ne decrit RIEN, et le comparer a son
    //     scrollWidth fabrique un debordement qui n existe pas. La regle vaut
    //     donc deux gardes : les parties internes d un tableau sortent du
    //     critere, et pour tout le reste on exige que clientWidth decrive bien
    //     la boite mesuree, a deux pixels pres du rectangle. Quand les deux
    //     chiffres se contredisent, c est la mesure qui est fausse, pas l ecran.
    //     La borne est EXPLIQUABLE et non choisie : clientWidth exclut la
    //     bordure et la barre de defilement, rien d autre. Une bordure epaisse
    //     fait quelques pixels, une barre en fait dix-sept : vingt-quatre
    //     couvrent les deux. Au-dela, les deux chiffres ne parlent pas de la
    //     meme boite.
    const mesurable = !e.matches("tr,thead,tbody,tfoot,col,colgroup")
      && e.clientWidth > 0 && r.width - e.clientWidth <= 24;
    if (mesurable && e.scrollWidth > e.clientWidth + 1
      && s.overflowX !== "auto" && s.overflowX !== "scroll" && s.overflowX !== "hidden"
      && !imDefileur(e.parentElement)) {
      deborde.push(nom(e) + " " + e.clientWidth + "/" + e.scrollWidth
        + ' "' + (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 24) + '"');
    }

    // (2) UNE BOITE PLUS ETROITE QUE SON PLUS LONG MOT, dans SA police.
    //     Seul le texte DIRECT compte : textContent melangerait celui des enfants,
    //     qui ont leur propre boite et leur propre police.
    const direct = [...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.nodeValue).join(" ").trim();
    if (direct && s.whiteSpace !== "nowrap" && s.whiteSpace !== "pre") {
      const dispo = r.width - (parseFloat(s.paddingLeft) || 0) - (parseFloat(s.paddingRight) || 0);
      if (dispo > 0) {
        toile.font = s.fontStyle + " " + s.fontWeight + " " + s.fontSize + " " + s.fontFamily;
        let pire = "", pw = 0;
        // un trait d union EST une occasion de coupure : on mesure entre les
        // espaces ET les traits, sinon on accuse une boite qui va tres bien.
        for (const m of direct.split(/[\s-]+/)) {
          if (m.length < 3) continue;
          const w = toile.measureText(m).width;
          if (w > pw) { pw = w; pire = m; }
        }
        if (pw > dispo + 1) eng.push(nom(e) + " " + dispo.toFixed(0) + 'px < "' + pire.slice(0, 18) + '" ' + pw.toFixed(0) + "px");
      }
    }

    // (3) LE PLANCHER DU POUCE, etiquette comprise.
    //     02.10.2026 - IL NE VAUT QU AU TELEPHONE, et la sonde a failli me le
    //     faire oublier : a 1440 px elle comptait 74 " cibles trop petites "
    //     sur l Unterkunft. Elles ne le sont pas. Le plancher de 44 px est la
    //     regle du DOIGT ; a la souris, un bouton de 32 px se clique tres bien,
    //     et l etalon dit " les cibles sous 44 px AU TELEPHONE ". Une sonde qui
    //     applique une regle hors de son domaine accuse l ecran a tort, et
    //     c est la faute la plus chere : on corrige ce qui allait bien.
    if (tactile && e.matches("button,a[href],select,summary,[role=button],input:not([type=hidden]),textarea")) {
      const l = e.closest("label");
      const z = (l && l.contains(e) ? l : e).getBoundingClientRect();
      if (z.height < 43.5) petits.push(nom(e) + " " + z.height.toFixed(0) + "px");
    }

    // (4) UNE PASTILLE FENDUE EN DEUX RECTANGLES
    if (e.matches(".wchip,.kf-chip,.chip,.pille,[class*=-pille]") && e.getClientRects().length > 1) {
      fendues.push(nom(e) + " " + e.getClientRects().length + " rectangles");
    }

    // (5) L ECHELLE : une entree par classe, la premiere rencontree
    const cl = String(e.className || "").split(/\s+/).find(Boolean);
    if (cl && direct && !echelle.has(cl)) {
      echelle.set(cl, { px: parseFloat(s.fontSize), poids: parseInt(s.fontWeight, 10) || 400 });
    }
  }

  const page = document.scrollingElement;
  const rangs = [...echelle.entries()].sort((a, b) => b[1].px - a[1].px);
  const tailles = [...new Set(rangs.map((x) => x[1].px))];
  return {
    racine: wahl || ".content",
    largeur: innerWidth,
    hauteur: wurzel.scrollHeight,
    pageDeborde: page.scrollWidth > page.clientWidth + 1 ? page.scrollWidth : false,
    nb: { deborde: deborde.length, zuEng: eng.length, petits: petits.length, fendues: fendues.length },
    plancherDuPouce: tactile ? "applique" : "hors domaine (plus de 430 px)",
    deborde: deborde.slice(0, 8),
    zuEng: eng.slice(0, 8),
    petits: petits.slice(0, 8),
    fendues: fendues.slice(0, 4),
    // l echelle : combien de crans, et lesquels portent quoi
    crans: tailles.length,
    echelle: rangs.slice(0, 24).map(([k, v]) => String(v.px).padStart(5) + "px " + String(v.poids).padStart(3) + "  ." + k),
  };
};
// ============================================================
//  LE BALAYEUR : ouvrir un ecran par son entree de menu, PUIS le mesurer.
//
//  DEUX FAUTES PAYEES LE 02.10.2026, et les deux rendaient un faux vert.
//
//  ① IL MESURAIT PENDANT LE RENDU. Le Kraftstoff rendait 286 px a la premiere
//    lecture et 1 336 px une seconde plus tard. Un zero pris sur un ecran a
//    moitie dessine ne dit rien, et il se lit comme  tout va bien . On attend
//    donc que la HAUTEUR et le NOMBRE D ELEMENTS ne bougent plus entre deux
//    releves, puis on mesure DEUX FOIS et on exige l accord : c est la regle
//    des deux mesures concordantes de la maison.
//
//  ② LE VOLET CACHE N ARME PAS requestAnimationFrame. Une attente batie
//    dessus ne rend jamais la main quand le navigateur est en arriere-plan.
//    L attente passe par l horloge.
//
//  ET IL NE DIT JAMAIS  zero  SUR UN ECRAN QU IL N A PAS LU : moins de
//  quarante elements, il rend  NON LU  et nomme le fait. Un ecran non lu et un
//  ecran sans defaut ne sont pas la meme phrase.
//
//    await window.__balayer("Kraftstoff")
// ============================================================
window.__balayer = async (motif) => {
  const dors = (ms) => new Promise((r) => setTimeout(r, ms));
  const c = () => document.querySelector(".content");
  const signe = () => { const x = c(); return x ? x.scrollHeight + ":" + x.querySelectorAll("*").length : "0:0"; };
  const b = [...document.querySelectorAll("nav button, .side button, aside button, [class*=side] button")]
    .find((e) => new RegExp("^" + motif).test((e.innerText || "").replace(/\s+/g, " ").trim()));
  if (!b) return { ecran: motif, etat: "ENTREE INTROUVABLE" };
  b.click();
  let avant = "", stable = 0;
  for (let i = 0; i < 40; i += 1) {
    await dors(150);
    const s = signe();
    if (s === avant && !/Wird geladen|Lädt/.test((c() || {}).innerText || "")) {
      stable += 1;
      if (stable >= 2) break;
    } else stable = 0;
    avant = s;
  }
  const x = c();
  if (!x || x.querySelectorAll("*").length < 40) {
    return { ecran: motif, etat: "NON LU", elements: x ? x.querySelectorAll("*").length : 0 };
  }
  if (typeof window.__maskieren === "function") window.__maskieren();
  const a = window.__sonde();
  const d = window.__sonde();
  const accord = ["deborde", "zuEng", "petits", "fendues"].every((k) => a.nb[k] === d.nb[k]) && a.hauteur === d.hauteur;
  return { ecran: motif, etat: accord ? "deux mesures concordantes" : "DESACCORD",
    h: a.hauteur, crans: a.crans, ...a.nb,
    zuEng: a.zuEng.slice(0, 3), deborde: a.deborde.slice(0, 3), petits: a.petits.slice(0, 3) };
};
"sonde et balayeur poses";
