// ============================================================
//  BANC W3 · ÉCRAN ET CHAÎNE — LE CHAMP QUI PROPOSE (clause 241 ③)
//
//  TROIS ÉTAGES, ET CE QUE CHACUN PEUT DIRE.
//
//  ① LE RENDU. `renderToStaticMarkup` : le champ fermé, ses ancres, ses
//    rôles, son refus et son `title`. Ce dépôt n'a NI jsdom NI
//    testing-library (mesuré : `require("jsdom")` échoue, `node_modules/
//    @testing-library` n'existe pas) — on ne simule donc pas un navigateur
//    qu'on n'a pas. Ce que le rendu statique ne peut pas montrer — la liste
//    ouverte, qui n'existe qu'après la mesure du rectangle du champ — est
//    mesuré autrement, et c'est dit : ② pour la conduite, ③ pour la forme.
//
//  ② LA CONDUITE. Elle est TOUTE dans `wahlSchritt`, pure : le banc
//    `w3-namenswahl-kern` joue les cinquante gestes. Ici on ne mesure que ce
//    que le composant ajoute par-dessus : la loi de `StabilesFeld` (n°423,
//    S01) et l'aiguillage des effets vers l'appelant.
//
//  ③ LA FORME. Le résolveur de cascade HORS LIGNE (`_kaskade.js`) lit la
//    feuille telle qu'elle est construite et rend la valeur GAGNANTE de
//    chaque propriété, à une largeur et dans un thème donnés. C'est ainsi
//    que la clause 228 se mesure sans navigateur : cibles de 44 px à
//    375 px, surface et encre qui suivent le thème sombre, aucune couleur
//    écrite en dur, aucun `!important` neuf.
//    CE QU'IL NE DIT PAS : la position réelle de la liste à l'écran. Elle
//    reste « nicht gemessen » jusqu'à la recette au navigateur (F7).
//
//  ④ LA CHAÎNE. Stammdaten inventées → entrées → geste → PORTE RÉELLE
//    (`zellenEntscheidung` + `darfEingeplantWerden`) → magasin. Et sur les
//    MÊMES trois textes, l'ancien chemin est rejoué : c'est lui qui montre
//    que la clause 241 ③ décrit un défaut, pas une préférence.
//
//  Fixtures inventées, aucune donnée personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NamensWahl from "../components/NamensWahl.jsx";
import { namenAufloesen, namenEintraege, namenVorschlaege, texteEintraege } from "../namen.js";
import { WAHL_LEER, WIRKUNG, wahlSchritt } from "../namenKern.js";
import {
  darfEingeplantWerden, istNamensPraefix, maSuchen, zellenEntscheidung, zellenRefusText,
} from "../logic.js";
import { css } from "../../../styles.js";
import { ohneKommentare, resolveur } from "../../../__tests__/_kaskade.js";

// ------------------------------------------------------------
//  LES STAMMDATEN DE CE BANC. Deux homonymes construits exprès (c'est le
//  défaut n°152), un nom polonais, un nom turc, un nom à trait d'union.
// ------------------------------------------------------------
const SD = {
  mitarbeiter: [
    { id: "MA-1", name: "Thomas Müller", start: "Musterweg 1, Hansestadt" },
    { id: "MA-2", name: "Thomas Müller", start: "Beispielallee 2, Seestadt" },
    { id: "MA-3", name: "Anna Schön", start: "Probeweg 3, Hansestadt" },
    { id: "MA-4", name: "Anna Müller-Schmidt", start: "Musterweg 4, Seestadt" },
    { id: "MA-5", name: "Michał Kowalczyk", start: "Testgasse 5, Hansestadt" },
    { id: "MA-6", name: "Işıl Yıldız", start: "Beispielallee 6, Seestadt" },
  ],
};
const rendre = (props) => renderToStaticMarkup(createElement(NamensWahl, props));

// ============================================================
describe("① le champ fermé, tel qu'il est rendu", () => {
  const html = rendre({ wert: "Anna Schön", eintraege: namenEintraege(SD), anker: "k2-gemeldet",
    platzhalter: "Name …", className: "k2-in cell" });

  it("c'est un combobox, et il le DIT au lecteur d'écran", () => {
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-autocomplete="list"');
    expect(html).toContain('aria-controls=');
  });

  it("il porte la valeur enregistrée, pas une valeur devinée", () => {
    expect(html).toContain('value="Anna Schön"');
    expect(html).toContain('placeholder="Name …"');
  });

  it("la classe de l'appelant survit — le Kasten garde sa densité", () => {
    expect(html).toMatch(/class="nwahl-in k2-in cell"/);
  });

  it("l'autocomplétion du navigateur est éteinte : deux listes se battraient", () => {
    // React 19 rend ces attributs dans leur graphie JSX ; HTML ne fait pas
    // la différence de casse. On mesure donc sans la casse, plutôt que de
    // figer la graphie d'une version de React.
    expect(html.toLowerCase()).toContain('autocomplete="off"');
    expect(html).not.toContain("<datalist");
    expect(html).not.toMatch(/\slist=/);
  });

  it("aucun refus n'est affiché quand il n'y en a pas — jamais un motif à vide", () => {
    expect(html).not.toContain("nwahl-refus");
    expect(html).not.toContain("abgelehnt");
    expect(html).not.toContain('aria-invalid');
  });

  it("la liste n'existe pas tant qu'elle n'est pas ouverte", () => {
    expect(html).not.toContain('role="listbox"');
  });

  it("les pastilles viennent de l'appelant, et sortent HORS de l'ancre de la liste", () => {
    // Les recalculer ferait la seconde autorité que la maison ferme partout.
    const h = rendre({ wert: "", eintraege: [], anker: "k2-gemeldet",
      chips: createElement("span", { className: "wchip amber" }, "DOPPEL") });
    expect(h).toContain("wchip amber");
    expect(h.indexOf("wchip")).toBeGreaterThan(h.indexOf("</span>"));
  });

  it("désactivé et en lecture seule passent au champ natif", () => {
    expect(rendre({ wert: "", eintraege: [], anker: "a", disabled: true }).toLowerCase()).toContain("disabled");
    expect(rendre({ wert: "", eintraege: [], anker: "a", readOnly: true }).toLowerCase()).toContain("readonly");
  });

  it("le `title` de l'appelant (la couleur de Bestätigung) n'est pas perdu", () => {
    const h = rendre({ wert: "Anna Schön", eintraege: namenEintraege(SD), anker: "a", title: "bestätigt" });
    expect(h).toContain('title="bestätigt"');
  });
});

// ============================================================
describe("② les ancres — une par zone, une par geste (clause 232)", () => {
  const html = rendre({ wert: "", eintraege: namenEintraege(SD), anker: "k2-gemeldet", platzhalter: "Name …" });

  it("la zone et le champ portent leur ancre, et elle vient de l'appelant", () => {
    expect(html).toContain('data-anker="k2-gemeldet"');
    expect(html).toContain('data-anker="k2-gemeldet-feld"');
  });

  it("le préfixe change avec la colonne : deux champs d'une ligne ne se confondent pas", () => {
    const ab = rendre({ wert: "", eintraege: [], anker: "k2-abgerechnet", platzhalter: "wie gemeldet" });
    expect(ab).toContain('data-anker="k2-abgerechnet-feld"');
    expect(ab).toContain('placeholder="wie gemeldet"');
  });

  it("les quatre ancres du composant sont écrites en clair dans sa source", async () => {
    // La liste et le refus n'apparaissent pas dans un rendu fermé : on
    // vérifie que le composant les POSE, plutôt que de ne rien dire.
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../components/NamensWahl.jsx", import.meta.url), "utf8");
    for (const a of ["${anker}-feld", "${anker}-liste", "${anker}-zeile", "${anker}-refus"]) {
      expect(src, `l'ancre ${a} doit exister`).toContain(a);
    }
  });
});

// ============================================================
describe("③ la forme, mesurée dans la feuille construite (clause 228)", () => {
  const res = resolveur(css);
  const el = (tag, classes, attrs = {}, etat = []) => ({ tag, classes, attrs, etat });
  const pile = (classes, etat = []) => [
    el("div", ["k2-teamwrap"]), el("table", ["k2-team"]), el("td", []),
    el("span", ["nwahl"]), el("span", ["nwahl-feld"]),
    el(classes[0] === "nwahl-zeile" ? "li" : (classes[0] === "nwahl-liste" ? "ul" : "input"), classes, {}, etat),
  ];

  it("chaque classe que le composant écrit existe dans la feuille", () => {
    const brut = ohneKommentare(css);
    for (const c of ["nwahl", "nwahl-feld", "nwahl-in", "nwahl-liste", "nwahl-zeile",
      "nwahl-nam", "nwahl-zus", "nwahl-chips", "nwahl-refus", "gemessen", "markiert",
      "nach-oben", "fest", "abgelehnt"]) {
      expect(brut, `.${c} doit être déclarée`).toMatch(new RegExp(`\\.${c}[\\s,.:{>]`));
    }
  });

  it("la ligne de la liste atteint la cible du pouce — 44 px, au téléphone ET au bureau", () => {
    for (const breite of [375, 768, 1280]) {
      const m = res.rechnen(pile(["nwahl-zeile"]), { breite });
      expect(res.px(m, "min-height"), `à ${breite} px`).toBe(44);
      expect(res.wert(m, "box-sizing")).toBe("border-box");
    }
  });

  it("le champ lui-même monte à 44 px sous 430 px, et garde sa densité au-dessus", () => {
    expect(res.px(res.rechnen(pile(["nwahl-in"]), { breite: 375 }), "min-height")).toBe(44);
    expect(res.px(res.rechnen(pile(["nwahl-in"]), { breite: 1280 }), "min-height")).toBe(null);
  });

  it("la liste ne se peint qu'une fois mesurée, et sa pose d'attente ne déborde pas", () => {
    const attente = res.rechnen(pile(["nwahl-liste"]), { breite: 375 });
    expect(res.wert(attente, "visibility")).toBe("hidden");
    expect(res.wert(attente, "width")).toBe("100%");
    expect(res.wert(attente, "max-width")).toBe("100%");
    const gemessen = res.rechnen(pile(["nwahl-liste", "gemessen"]), { breite: 375 });
    expect(res.wert(gemessen, "visibility")).toBe("visible");
  });

  it("la liste sort de la cellule : elle est posée, elle flotte, elle défile", () => {
    const m = res.rechnen(pile(["nwahl-liste", "gemessen"]), { breite: 1280 });
    expect(res.wert(m, "position")).toBe("absolute");
    expect(res.wert(m, "overflow-y")).toBe("auto");
    expect(Number(res.wert(m, "z-index"))).toBeGreaterThan(0);
    // et la bascule vers le haut s'ancre par le bas, pas par le haut.
    const haut = res.rechnen(pile(["nwahl-liste", "gemessen", "nach-oben"]), { breite: 1280 });
    expect(res.wert(haut, "bottom")).toBe("100%");
    expect(res.wert(haut, "top")).toBe("auto");
  });

  it("la surface et l'encre suivent le thème sombre — aucune règle sombre écrite ici", () => {
    for (const thema of ["hell", "dunkel"]) {
      const l = res.rechnen(pile(["nwahl-liste", "gemessen"]), { breite: 1280, thema });
      const z = res.rechnen(pile(["nwahl-zeile"]), { breite: 1280, thema });
      for (const [m, prop] of [[l, "background"], [l, "border-color"], [z, "color"]]) {
        const v = res.wert(m, prop, thema);
        expect(v, `${prop} en ${thema}`).toBeTruthy();
        expect(v, `${prop} en ${thema} doit être une couleur résolue`).toMatch(/^#[0-9A-Fa-f]{6}$/);
      }
      // le clair et le sombre ne rendent PAS la même surface
      expect(res.wert(res.rechnen(pile(["nwahl-liste", "gemessen"]), { breite: 1280, thema: "hell" }), "background", "hell"))
        .not.toBe(res.wert(res.rechnen(pile(["nwahl-liste", "gemessen"]), { breite: 1280, thema: "dunkel" }), "background", "dunkel"));
    }
  });

  it("le refus se lit en encre de statut, et le champ en porte le liseré", () => {
    const r = res.rechnen([el("span", ["nwahl", "abgelehnt"]), el("span", ["nwahl-refus"])], { breite: 375 });
    expect(res.wert(r, "color", "hell")).toMatch(/^#[0-9A-Fa-f]{6}$/);
    const f = res.rechnen([el("span", ["nwahl", "abgelehnt"]), el("span", ["nwahl-feld"]),
      el("input", ["nwahl-in"])], { breite: 375 });
    expect(res.durch(f, "border-color")).toContain("abgelehnt");
  });

  it("le focus reste visible : un anneau, jamais un `outline:none` sans remplaçant", () => {
    const m = res.rechnen(pile(["nwahl-in"], ["focus-visible"]), { breite: 1280 });
    const o = res.wert(m, "outline");
    expect(o).toBeTruthy();
    expect(o).not.toBe("none");
    expect(res.wert(m, "outline-offset")).toBeTruthy();
  });

  // Le bloc nommé, pris entre sa PREMIÈRE règle et sa marque de fin : couper
  // sur le titre laisserait un commentaire ouvert, que `ohneKommentare` ne
  // peut plus fermer — et le banc lirait alors la prose comme du CSS.
  const BLOC = css.slice(css.indexOf(".nwahl{"), css.indexOf("/* ---- fin ANKER-W3-NAMENSWAHL ---- */"));

  it("le bloc n'écrit AUCUNE couleur en dur et n'ajoute AUCUN !important", () => {
    const regles = ohneKommentare(BLOC);
    expect(regles).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(regles).not.toMatch(/\brgba?\(/);
    expect(regles).not.toMatch(/!important/);
  });

  it("le téléphone garde le dernier mot : la media query est en FIN de bloc", () => {
    const media = BLOC.indexOf("@media");
    expect(media).toBeGreaterThan(0);
    expect(BLOC.slice(media)).toContain("@media (max-width:430px)");
    // rien après la fermeture de la media query : aucune règle de bureau ne
    // reprend la main derrière le téléphone.
    expect(ohneKommentare(BLOC.slice(BLOC.lastIndexOf("}") + 1)).trim()).toBe("");
  });
});

// ============================================================
describe("④ la chaîne — du texte tapé jusqu'au magasin, par la porte réelle", () => {
  const EINTRAEGE = namenEintraege(SD);
  const TAG = "2026-10-05";

  // Le magasin d'essai : une cellule du Kasten, et rien d'autre. Le geste se
  // mesure par son EFFET ici, jamais par le fait qu'on ait cliqué.
  function kasten() {
    const zelle = { funktion: "100 SI", gemeldet: "", abgerechnet: "", maId: "", abMaId: "" };
    return {
      zelle,
      // La porte, exactement celle de `setP` : le verrou du mois d'abord
      // (S13), puis `zellenEntscheidung` qui appelle `darfEingeplantWerden`.
      pruefe(monatZu, kontext) {
        return (wert, maId) => {
          if (monatZu) return { erlaubt: false, grund: "Monat abgeschlossen" };
          const e = zellenEntscheidung({
            zelle, feld: "gemeldet", wert, stammdaten: SD, funktion: zelle.funktion,
            tuer: (ma, funktion, name) => darfEingeplantWerden(ma, { datum: TAG, funktion, name }, kontext),
          });
          return e.erlaubt ? { erlaubt: true, maId } : { erlaubt: false, grund: zellenRefusText(e, (x) => x) };
        };
      },
      setzen(wert) {
        const e = zellenEntscheidung({ zelle, feld: "gemeldet", wert, stammdaten: SD });
        if (e.erlaubt) Object.assign(zelle, e.patch);
        return e;
      },
    };
  }

  /** Une frappe complète : chaque lettre, puis le blur. C'est le geste réel. */
  function tippenUndVerlassen(text, ctx) {
    let z = WAHL_LEER;
    for (let i = 1; i <= text.length; i++) {
      const r = wahlSchritt(z, { art: "tippen", text: text.slice(0, i) }, ctx);
      z = r.zustand;
      // LA FRAPPE N'ÉCRIT JAMAIS — pas une lettre.
      expect(r.wirkung.art, `la lettre ${i} ne doit rien poser`).toBe(WIRKUNG.KEINE);
    }
    const fin = wahlSchritt(z, { art: "blur" }, ctx);
    return { zustand: fin.zustand, wirkung: fin.wirkung, vorschlaege: namenVorschlaege(SD, text) };
  }

  it("« Michał Kowal » : l'ANCIEN chemin retournait SEC, le neuf pose", () => {
    // La mesure exacte du défaut ② : `istNamensPraefix` vrai, donc
    // `if(f==="gemeldet"&&clean(v)&&istNamensPraefix(…))return;` (App.jsx
    // l.6341) — la cellule ne recevait RIEN, sans un mot, sans une trace.
    expect(istNamensPraefix(SD, "Michał Kowal")).toBe(true);

    const k = kasten();
    const r = tippenUndVerlassen("Michał Kowal", { eintraege: EINTRAEGE, max: 8 });
    expect(r.wirkung).toMatchObject({ art: WIRKUNG.SETZEN, wert: "Michał Kowalczyk", maId: "MA-5" });
    k.setzen(r.wirkung.wert);
    expect(k.zelle).toMatchObject({ gemeldet: "Michał Kowalczyk", maId: "MA-5" });
  });

  it("« schö » : un morceau de nom pose la personne — l'ANCIEN chemin REFUSAIT", () => {
    // Ni un préfixe du nom entier (donc pas le retour sec), ni un nom connu :
    // l'ancien chemin allait jusqu'à la porte et en revenait avec le cinquième
    // verrou, « Kein Mitarbeiter mit diesem Namen » — sur trois lettres d'un
    // nom bel et bien enregistré.
    expect(istNamensPraefix(SD, "schö")).toBe(false);
    expect(maSuchen(SD, "schö")).toHaveLength(0);
    const alt = darfEingeplantWerden(null, { datum: TAG, funktion: "100 SI", name: "schö" }, { stammdaten: SD });
    expect(alt.erlaubt).toBe(false);
    expect(alt.gruende[0].code).toBe("unbekannt");

    const k = kasten();
    const r = tippenUndVerlassen("schö", { eintraege: EINTRAEGE, max: 8 });
    expect(r.wirkung).toMatchObject({ art: WIRKUNG.SETZEN, wert: "Anna Schön", maId: "MA-3" });
    k.setzen(r.wirkung.wert);
    expect(k.zelle).toMatchObject({ gemeldet: "Anna Schön", maId: "MA-3" });
  });

  it("« Schön Anna » : l'ordre inversé pose — l'ANCIEN chemin CRIAIT", () => {
    // La mesure du défaut ③ : aucun Mitarbeiter ne porte ce nom, la porte
    // refusait (`UNBEKANNT`) et `nameEntgangen` jetait son toast rouge.
    expect(maSuchen(SD, "Schön Anna")).toHaveLength(0);
    const alt = darfEingeplantWerden(null, { datum: TAG, funktion: "100 SI", name: "Schön Anna" }, { stammdaten: SD });
    expect(alt.erlaubt).toBe(false);
    expect(alt.gruende[0].code).toBe("unbekannt");

    const k = kasten();
    const r = tippenUndVerlassen("Schön Anna", { eintraege: EINTRAEGE, max: 8 });
    expect(r.wirkung).toMatchObject({ art: WIRKUNG.SETZEN, wert: "Anna Schön", maId: "MA-3" });
    k.setzen(r.wirkung.wert);
    expect(k.zelle.maId).toBe("MA-3");
  });

  it("« muller » sans tréma propose — l'ANCIENNE datalist ne proposait rien", () => {
    // La mesure du défaut ① : une datalist native filtre par préfixe de la
    // chaîne entière, et « muller » n'est le préfixe d'aucun nom enregistré.
    expect(SD.mitarbeiter.some((m) => m.name.toLowerCase().startsWith("muller"))).toBe(false);
    expect(namenVorschlaege(SD, "muller").map((e) => e.maId)).toEqual(["MA-4", "MA-1", "MA-2"]);
  });

  it("deux homonymes : la question reste posée, et AUCUNE erreur n'est levée", () => {
    const r = tippenUndVerlassen("Thomas Müller", { eintraege: EINTRAEGE, max: 8 });
    expect(r.wirkung.art).toBe(WIRKUNG.KEINE);
    expect(r.zustand.offen).toBe(true);
    expect(r.zustand.refus).toBe("");
    // et le choix dans la liste tranche, en écrivant l'identifiant.
    const wahl = wahlSchritt(r.zustand, { art: "waehlen", index: 1 }, { eintraege: EINTRAEGE, max: 8 });
    const k = kasten();
    k.setzen(wahl.wirkung.wert);
    expect(k.zelle).toMatchObject({ gemeldet: "Thomas Müller", maId: "MA-2" });
  });

  it("LA PORTE DE DROIT N'EST PAS AFFAIBLIE : un congé accordé refuse, avec son motif", () => {
    const kontext = { stammdaten: SD, antraege: [
      { typ: "urlaub", status: "genehmigt", mitarbeiterId: "MA-3", von: "2026-10-01", bis: "2026-10-09" },
    ] };
    const k = kasten();
    const ctx = { eintraege: EINTRAEGE, max: 8, pruefe: k.pruefe(false, kontext) };
    const r = tippenUndVerlassen("schö", ctx);
    expect(r.wirkung.art).toBe(WIRKUNG.VERWEIGERT);
    expect(r.wirkung.grund).toContain("Urlaub genehmigt");
    expect(k.zelle.gemeldet).toBe("");        // le magasin n'a pas bougé
    expect(r.zustand.text).toBe("Anna Schön"); // et le texte reste corrigeable
  });

  it("LE VERROU DU MOIS N'EST PAS AFFAIBLI : mois clos, rien n'entre, et il le dit", () => {
    const k = kasten();
    const ctx = { eintraege: EINTRAEGE, max: 8, pruefe: k.pruefe(true, { stammdaten: SD }) };
    const r = tippenUndVerlassen("kowal", ctx);
    expect(r.wirkung).toMatchObject({ art: WIRKUNG.VERWEIGERT, grund: "Monat abgeschlossen" });
    expect(k.zelle.gemeldet).toBe("");
  });

  it("un vrai inconnu reste un refus — la clause 241 ③ n'ouvre pas la porte du n°343", () => {
    const r = tippenUndVerlassen("Zzz Qqq", { eintraege: EINTRAEGE, max: 8 });
    expect(r.wirkung).toEqual({ art: WIRKUNG.UNBEKANNT, text: "Zzz Qqq" });
    expect(namenAufloesen(SD, "Zzz Qqq")).toEqual({ niemand: true, text: "Zzz Qqq" });
  });

  it("vider la cellule reste un geste : il remonte, il ne se perd pas", () => {
    const r = wahlSchritt({ ...WAHL_LEER, text: "" }, { art: "blur" },
      { eintraege: EINTRAEGE, aktuell: "Anna Schön" });
    expect(r.wirkung).toEqual({ art: WIRKUNG.LEEREN });
  });

  it("le MÊME champ sert Kunde et Material, et un inconnu y est un client neuf", () => {
    const kunden = texteEintraege(["Bahnbau Nord", "Gleiswerk Süd", "bahnbau nord"]);
    expect(kunden).toHaveLength(2);           // le doublon de casse tombe
    const ctx = { eintraege: kunden, max: 8, freieEingabe: true };
    expect(tippenUndVerlassen("gleis", ctx).wirkung)
      .toMatchObject({ art: WIRKUNG.SETZEN, wert: "Gleiswerk Süd", maId: "" });
    expect(tippenUndVerlassen("Neue Firma GmbH", ctx).wirkung)
      .toMatchObject({ art: WIRKUNG.SETZEN, wert: "Neue Firma GmbH" });
  });
});
