// ============================================================
//  M1.ba-02 (audit métier, 11.11.2026) · F-BA02-01 — LE PLANUNGSASSISTENT
//  DIT « RIEN D'OUVERT » QUAND LA SOLLBESETZUNG N'EST PAS ATTEINTE.
//
//  Wortlaut 374/375 : une fonction requise par la Sollbesetzung qui manque rend
//  la Schicht INCOMPLÈTE (« 100 SI · 2 fehlt », rouge foncé). Le Wochenplan le
//  dit (« ⛔ n Schichten unvollständig »). Mais l'onglet « Zu tun » du
//  Planungsassistent ne lisait que les lignes déjà posées sans nom
//  (`offenePosten`) : un Kasten « 3 × 100 SI » avec un seul SI nommé lui
//  donnait « Für diese Woche ist nichts offen. » et un compteur 0. C'est faux.
//  Vu en local à 390 px (einsatzleiter, KW 46), puis prouvé ici sans réseau.
//
//  Attendu : l'onglet nomme le manque (jour, Baustelle, fonction, combien), le
//  compte, et ne dit plus « nichts offen ». La règle est celle qui colore la
//  Schicht (`schichtLuecken`, code « soll ») : les deux écrans ne peuvent plus
//  se contredire.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanungsPanel from "../components/PlanungsPanel.jsx";
import { sollLueckenDerWoche } from "../sollZuTun.js";

const leer = () => ({});
const tag0 = { uhrzeit: "06:00-14:00", kunde: "DB Netz", anr: "A-1", ap: "Hr. X", tp: "Gleis 1" };
const kasten = (soll, personen) => ({
  titles: ["Hanau Hbf", "", "", "", "", "", ""], addr: "Hanau",
  days: [tag0, {}, {}, {}, {}, {}, {}], soll,
  pers: personen.map((p) => ({ perDay: [p, leer(), leer(), leer(), leer(), leer(), leer()] })),
});
const woche = (blocks) => ({ tag: "09.11-15.11.26", monday: "2026-11-09", blocks });

describe("F-BA02-01 · Zu tun nennt die fehlende Sollbesetzung", () => {
  const w = woche([kasten([{ funktion: "100 SI", anzahl: 3 }], [{ funktion: "100 SI", gemeldet: "Anna A" }])]);

  it("die Regel: ein Kasten 3 × 100 SI mit einem SI → 2 fehlen am Montag", () => {
    const l = sollLueckenDerWoche(w);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ bi: 0, d: 0, datum: "2026-11-09", baustelle: "Hanau Hbf", funktion: "100 SI", fehlt: 2 });
  });

  it("das Panel sagt nicht mehr « nichts offen » und nennt den Mangel", () => {
    const html = renderToStaticMarkup(h(PlanungsPanel, { week: w, stammdaten: { mitarbeiter: [] }, nurLesen: false }));
    expect(html).not.toContain("Für diese Woche ist nichts offen.");
    expect(html).toContain("Hanau Hbf");
    expect(html).toContain("100 SI");
    expect(html).toContain("2 fehlen");
    expect(html).toContain('data-anker="planung.zutun-soll"');
  });

  it("der Zähler des Reiters zählt den Mangel mit", () => {
    const html = renderToStaticMarkup(h(PlanungsPanel, { week: w, stammdaten: { mitarbeiter: [] }, nurLesen: false }));
    const zahl = /data-anker="planung\.reiter-zutun"[^>]*>[^<]*<span class="pa2-zahl">(\d+)<\/span>/.exec(html);
    //  RÉÉCRITURE DÉCLARÉE (M1.ba-02, 12.11, train 33a ; décision acceptée par M1) : 1 → 2.
    //  LE CAS DU BANC : un Kasten « 3 × 100 SI » où un seul SI est nommé. Il manque donc 2 PLACES,
    //  et la Dispo doit en pourvoir 2 : le compteur dit 2, comme pour 2 lignes posées sans nom.
    //  Une seule source de compte, `offenePosten` (L-REFUS-7, F-BA02-01b : un poste par place
    //  manquante). Avant, le panneau ajoutait son propre manque par-dessus : 3, compté deux fois.
    expect(zahl && Number(zahl[1])).toBe(2);
    //  … et le manque ne se montre qu'UNE fois : une seule liste « Laut Sollbesetzung », sans doublon.
    expect(html.split('data-anker="planung.zutun-soll"').length - 1).toBe(1);
  });

  it("Zeuge: Sollbesetzung erreicht → weiterhin « nichts offen », Zähler 0", () => {
    const voll = woche([kasten([{ funktion: "100 SI", anzahl: 1 }], [{ funktion: "100 SI", gemeldet: "Anna A" }])]);
    expect(sollLueckenDerWoche(voll)).toEqual([]);
    const html = renderToStaticMarkup(h(PlanungsPanel, { week: voll, stammdaten: { mitarbeiter: [] }, nurLesen: false }));
    expect(html).toContain("Für diese Woche ist nichts offen.");
  });

  it("Zeuge: ohne Sollbesetzung bleibt alles wie vorher", () => {
    expect(sollLueckenDerWoche(woche([kasten(undefined, [{ funktion: "100 SI", gemeldet: "Anna A" }])]))).toEqual([]);
    expect(sollLueckenDerWoche(null)).toEqual([]);
  });
});
