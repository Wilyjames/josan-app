// ============================================================
//  SIM5 · T10 — LA RANGÉE DU BAUSTELLEN-CHAT N'ÉTAIT PAS UNE RANGÉE.
//
//  CE QUE LE PROPRIÉTAIRE A LU SUR L'ÉCRAN DE PRODUCTION, LE 24.10.2026, dans le
//  Baustellen-Chat (onglet « Schichten », chantier « Karlsruhe West », badge
//  ARCHIVIERT) : sous l'en-tête du fil, chaque coéquipier est une pastille
//  blanche (initiales + prénom + petite enveloppe) SUIVIE de boutons d'action
//  détachés (la bulle de chat verte, l'enveloppe carrée) — et ces boutons
//  « flottent à des abscisses différentes d'une rangée à l'autre ». Rien n'est
//  aligné en colonnes, les tailles des bulles vertes varient d'une rangée à
//  l'autre, et l'espacement pastille↔boutons est incohérent.
//
//  CE QUI LE CAUSAIT — mesuré, pas supposé :
//   ① `src/styles.js` l.1061 : `.chat-team-zeile{display:flex;…;flex-wrap:wrap}`.
//      Une simple boîte souple, SANS PISTE DE COLONNE. La pastille (l.1062)
//      n'a aucune largeur : elle se dimensionne à SON CONTENU — « Bo » et
//      « Karl-Heinz » ne font pas la même largeur, donc les actions ne
//      démarrent pas à la même abscisse. Le `flex-wrap:wrap` laisse en plus
//      les actions tomber à la ligne suivante.
//   ② `src/styles.js` l.7286 / l.7291 / l.7304 : `.ca-btn` ne porte QUE des
//      marges intérieures — aucune largeur, aucune hauteur. Avec
//      `showLabel={false}` chaque bouton n'a qu'un émoji pour contenu, donc
//      sa boîte vaut l'avance de SON glyphe (💬 ≠ ✉) ; et la hauteur ne
//      devient `--tap` qu'en dessous de 820 px, nulle part ailleurs.
//   ③ `src/modules/chat/components/MaChatSchichten.jsx` l.495-498 : la
//      pastille et `<ContactActions>` sont deux frères posés NUS dans la
//      rangée — il n'existe aucun élément de colonne où ancrer les actions.
//
//  CE BANC MESURE LA STRUCTURE ET LES CLASSES, JAMAIS DES PIXELS : une rangée
//  = un conteneur commun, la pastille d'un côté, les actions dans UNE colonne
//  nommée de l'autre, la boîte des boutons tenue par un seul jeton. Et il
//  tient la digue wortlaut-444 : aucune couleur en dur, aucun `font-weight:900`
//  neuf, aucune marge rustinée rangée par rangée.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const FEUILLE = readFileSync(
  fileURLToPath(new URL("../styles.js", import.meta.url)), "utf8");

// ------------------------------------------------------------
//  Le bloc d'une règle, lu par accolades — la feuille est un gabarit de
//  chaîne où plusieurs règles partagent une ligne : compter les lignes ne
//  mesurerait rien, lire le bloc du sélecteur mesure la règle.
// ------------------------------------------------------------
function regel(selecteur) {
  const i = FEUILLE.indexOf(selecteur + "{");
  if (i < 0) return null;
  let k = i + selecteur.length + 1;
  // Une interpolation `${C.line}` porte sa propre accolade fermante : s'arrêter
  // à la PREMIÈRE de la ligne tronquerait la règle juste avant ce qu'on mesure.
  for (; k < FEUILLE.length; k++) {
    if (FEUILLE[k] === "$" && FEUILLE[k + 1] === "{") { k = FEUILLE.indexOf("}", k); continue; }
    if (FEUILLE[k] === "}") break;
  }
  return FEUILLE.slice(i + selecteur.length + 1, k);
}

// ------------------------------------------------------------
//  TROIS COÉQUIPIERS AUX PRÉNOMS DE LONGUEURS DÉLIBÉRÉMENT INÉGALES : c'est
//  exactement ce qui faisait flotter l'abscisse des boutons. Chacun porte un
//  téléphone ET un courriel, donc les deux boutons d'action.
// ------------------------------------------------------------
const EQUIPE = [
  { id: "bo-li", name: "Bo Li", tel: "+49 170 1111111", email: "bo.li@example.de" },
  { id: "dorian-hellmann", name: "Dorian Hellmann", tel: "+49 170 2222222", email: "dorian.hellmann@example.de" },
  { id: "karl-heinz-wasserbauer", name: "Karl-Heinz Wasserbauer", tel: "+49 170 3333333", email: "karl.heinz@example.de" },
];
const DATA = { weeks: [], stammdaten: { mitarbeiter: [{ id: "ma-ich", name: "Sven Richter" }, ...EQUIPE] } };

const SCHICHT = {
  id: "konv-karlsruhe-west",
  baustelle: "Karlsruhe West",
  zeitraumLabel: "19.10. – 23.10.",
  anzahlTage: 3,
  uhrzeit: "07:00-16:00",
  archiviert: true,
  teamOhneMich: EQUIPE.map((m) => ({ name: m.name, funktion: "Monteur" })),
};

const KONV = {
  list: [], laedt: false, fehler: null, refresh: () => {},
  senden: async () => ({ ok: true }), alsGelesen: async () => {}, alsUngelesen: async () => {},
  bearbeiten: async () => ({}), zuruecknehmen: async () => ({}),
};

vi.mock("../modules/chat/hooks.js", () => ({
  useKonversation: () => KONV,
  useSchichtUnread: () => ({}),
  useMaBaustellen: () => [],
  useMaSchichten: () => [],
  useMeineAbteilungsFaeden: () => [],
  useAbteilungPosteingang: () => ({ faeden: [], laedt: false }),
}));

const { ChatFil } = await import("../modules/chat/components/MaChatSchichten.jsx");

const ANKER = '<div class="chat-team-zeile"';
const html = renderToStaticMarkup(h(ChatFil, {
  aktiv: { art: "gruppe", konvId: SCHICHT.id, schicht: SCHICHT, archiviert: true },
  data: DATA, name: "Sven Richter", michId: "ma-ich",
  tt: (s) => s, nurLesen: false, onZurueck: () => {}, onDirekt: () => {},
}));
// Les morceaux de rangée : du marqueur d'ouverture au suivant.
const RANGEES = html.split(ANKER).slice(1);

describe("SIM5 · T10 ① — la rangée rendue est UN conteneur commun", () => {
  it("l'écran fautif est bien celui-là : le fil archivé de Karlsruhe West", () => {
    expect(html, "le mot du fil clos").toContain("Diese Baustelle ist abgeschlossen");
    expect(html, "le nom du chantier").toContain("Karlsruhe West");
    expect(html, "le lien « gelesen »").toContain("ma-chat.lesung-zuruecknehmen");
    expect(RANGEES.length, "une rangée par coéquipier").toBe(EQUIPE.length);
  });

  it("chaque rangée porte la pastille ET les boutons d'action — dans le MÊME conteneur", () => {
    RANGEES.forEach((rangee, n) => {
      expect(rangee, `rangée ${n} : la pastille`).toContain('class="team-pill chat-team-pill"');
      expect(rangee, `rangée ${n} : au moins un bouton d'action`).toContain("ca-btn");
    });
  });

  it("LE DÉFAUT : les boutons sont ancrés dans UNE colonne d'actions nommée, pas posés nus", () => {
    RANGEES.forEach((rangee, n) => {
      expect(rangee, `rangée ${n} : la colonne d'actions existe`).toContain('class="chat-team-aktionen"');
      const iPastille = rangee.indexOf("chat-team-pill");
      const iColonne = rangee.indexOf("chat-team-aktionen");
      expect(iColonne, `rangée ${n} : la colonne suit la pastille`).toBeGreaterThan(iPastille);
      // …et AUCUN bouton ne flotte hors de la colonne : ce qui précède
      // l'ancre de colonne ne contient pas un seul `ca-btn`.
      expect(rangee.slice(0, iColonne), `rangée ${n} : aucun bouton hors colonne`).not.toContain("ca-btn");
    });
  });

  it("aucune rustine par rangée : pas une marge, pas un écart posés en ligne", () => {
    RANGEES.forEach((rangee, n) => {
      const corps = rangee.slice(0, rangee.indexOf("chat-team-aktionen") + 400);
      for (const rustine of ["margin", "padding", "gap:", "left:", "width:100"]) {
        expect(corps, `rangée ${n} : « ${rustine} » en style de ligne`).not.toContain(`style="${rustine}`);
        expect(corps, `rangée ${n} : « ${rustine} » glissé dans un style de ligne`)
          .not.toMatch(new RegExp(`style="[^"]*;${rustine.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
      }
    });
    // La feuille ne rattrape rien rangée par rangée non plus.
    expect(FEUILLE, "aucune règle de rang (nth-child) sur la rangée d'équipe")
      .not.toMatch(/\.chat-team-zeile[^{]*:nth-/);
  });
});

describe("SIM5 · T10 ② — la CAUSE est réparée dans la feuille : une grille, pas une boîte souple", () => {
  it("la rangée est une GRILLE à deux pistes — la colonne commune des actions", () => {
    const r = regel(".chat-team-zeile");
    expect(r, "la règle de la rangée existe").toBeTruthy();
    expect(r, "une grille, pas une boîte souple").toContain("display:grid");
    expect(r, "deux pistes nommées : la pastille, puis les actions").toContain("grid-template-columns");
    expect(r, "les actions ne tombent plus à la ligne suivante").not.toContain("flex-wrap:wrap");
    expect(r, "les deux pistes restent centrées l'une sur l'autre").toContain("align-items:center");
  });

  it("la pastille a une largeur STABLE : elle tient sa piste, elle ne suit plus son contenu", () => {
    const r = regel(".chat-team-zeile .chat-team-pill");
    expect(r, "la règle de la pastille existe").toBeTruthy();
    expect(r, "la pastille remplit sa piste").toContain("width:100%");
    expect(r, "et la piste la borne, elle ne l'étire pas").toContain("box-sizing:border-box");
    expect(r, "un prénom long ne pousse plus la colonne").toMatch(/min-width:0/);
  });

  it("les boutons d'action ont UNE SEULE boîte, tenue par UN SEUL jeton", () => {
    const r = regel(".chat-team-aktionen .ca-btn");
    expect(r, "la règle de la boîte des boutons existe").toBeTruthy();
    const jeton = /width:var\((--[a-z0-9-]+)\)/.exec(r);
    expect(jeton, "la largeur vient d'un jeton, pas d'un nombre nu").toBeTruthy();
    expect(r, "la hauteur vient du MÊME jeton").toContain(`height:var(${jeton[1]})`);
    // …et le plancher du doigt (`min-height:var(--tap)`, l.7304) ne peut plus
    // rendre la boîte différente d'une largeur d'écran à l'autre.
    expect(r, "le plancher du doigt est repris par le même jeton").toContain(`min-height:var(${jeton[1]})`);
    expect(r, "plus de marges intérieures pour dimensionner le bouton").toContain("padding:0");
    expect(FEUILLE, "le jeton est déclaré une seule fois, sur la liste").toContain(`${jeton[1]}:`);
  });

  it("les écarts pastille↔boutons sont constants : un seul `gap`, et les boutons ne s'enroulent plus", () => {
    const zeile = regel(".chat-team-zeile");
    expect(zeile, "un écart unique entre les deux pistes").toMatch(/gap:\d/);
    const colonne = regel(".chat-team-aktionen .contact-actions");
    expect(colonne, "la règle de la colonne existe").toBeTruthy();
    expect(colonne, "les boutons tiennent une seule ligne").toContain("flex-wrap:nowrap");
    expect(colonne, "et leur écart est un jeton de la maison").toMatch(/gap:var\(--sp-\d\)/);
  });
});

describe("SIM5 · T10 ④ — une piste stable ne rogne pas l'enveloppe", () => {
  // ------------------------------------------------------------
  //  CE QUE LA PISTE FIXE A COÛTÉ, ET QUE LA BOÎTE SOUPLE NE COÛTAIT PAS.
  //  Dans une boîte souple, un enfant ne se comprime PAS sous la largeur de
  //  son contenu : le `<em>` du prénom a pour largeur minimale le mot entier.
  //  Tant que la pastille se dimensionnait à son contenu (l'ancien défaut),
  //  elle grandissait et rien n'était jamais rogné. Depuis qu'elle tient une
  //  piste de largeur stable avec `overflow:hidden`, un prénom plus long que
  //  la piste fait déborder le contenu — et ce qui est rogné est ce qui SUIT
  //  le prénom dans la source, c'est-à-dire L'ENVELOPPE `.ctp-msg`. Le geste
  //  « écrire en privé » disparaîtrait pour les noms longs.
  //  Le remède est l'idiome de la maison, celui de `.csk-bst` (styles.js
  //  l.1044) et de `.cak-txt small` (l.1032) : le prénom se COUPE AVEC UNE
  //  ELLIPSE, et l'enveloppe garde sa place.
  // ------------------------------------------------------------
  it("le prénom porte l'ellipse de la maison — il ne se coupe pas en silence", () => {
    const r = regel(".chat-team-zeile .chat-team-pill em");
    expect(r, "la règle du prénom existe").toBeTruthy();
    expect(r, "il peut se comprimer sous son mot").toContain("min-width:0");
    expect(r, "il tient une seule ligne").toContain("white-space:nowrap");
    expect(r, "et il le DIT quand il est coupé").toContain("text-overflow:ellipsis");
    expect(r, "sans quoi l'ellipse n'a pas de quoi mordre").toContain("overflow:hidden");
  });

  it("L'ENVELOPPE NE SE LAISSE PLUS ROGNER : elle ne rétrécit pas, jamais", () => {
    const r = regel(".chat-team-pill .ctp-msg");
    expect(r, "la règle de l'enveloppe existe").toBeTruthy();
    expect(r, "elle garde sa taille quoi qu'il arrive").toContain("flex:0 0 auto");
  });

  it("et elle est TOUJOURS rendue, sur un prénom déraisonnablement long", () => {
    const longName = "Maximilian-Konstantin Hohenschwangauer";
    const htmlLong = renderToStaticMarkup(h(ChatFil, {
      aktiv: { art: "gruppe", konvId: SCHICHT.id, archiviert: true,
        schicht: { ...SCHICHT, teamOhneMich: [{ name: longName, funktion: "Monteur" }] } },
      data: { ...DATA, stammdaten: { mitarbeiter: [...DATA.stammdaten.mitarbeiter,
        { id: "lang", name: longName, tel: "+49 170 9999999", email: "lang@example.de" }] } },
      name: "Sven Richter", michId: "ma-ich",
      tt: (s) => s, nurLesen: false, onZurueck: () => {}, onDirekt: () => {},
    }));
    const [rangee] = htmlLong.split(ANKER).slice(1);
    expect(rangee, "la rangée est rendue").toBeTruthy();
    expect(rangee, "le prénom est là").toContain("Maximilian-Konstantin");
    expect(rangee, "et l'enveloppe du geste privé avec lui").toContain('class="ctp-msg"');
    expect(rangee, "les boutons d'action restent dans leur colonne").toContain('class="chat-team-aktionen"');
  });
});

describe("SIM5 · T10 ③ — la digue wortlaut-444 tient", () => {
  it("aucune couleur en dur dans les règles d'alignement", () => {
    for (const sel of [".chat-team-zeile", ".chat-team-aktionen",
      ".chat-team-aktionen .contact-actions", ".chat-team-aktionen .ca-btn"]) {
      const r = regel(sel);
      expect(r, `${sel} : la règle existe`).toBeTruthy();
      expect(r, `${sel} : pas un hexadécimal`).not.toMatch(/#[0-9a-fA-F]{3}/);
      expect(r, `${sel} : pas un rgb()`).not.toMatch(/\brgba?\(/);
      expect(r, `${sel} : pas une teinte de la palette en dur`).not.toContain("${C.");
    }
  });

  it("le plafond des 135 `font-weight:900` littéraux n'est pas franchi", () => {
    expect((FEUILLE.match(/font-weight:900/g) || []).length).toBeLessThanOrEqual(135);
  });
});
