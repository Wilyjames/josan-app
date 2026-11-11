// ROUGE VOULU : PR-dispo-c-13 — un collègue change le MÊME champ pendant la frappe : la sortie du champ l'écrase sans un mot — à verdir par src/lib/geduldigesFeld.js:119-123 (+ :92-95)
// ============================================================
//  PROFILS 1111 · Einsatzleitung / Dispo · axe C (collisions) — M2.p-dispo-c.
//
//  Geste joué dans le build (sonde scripts/profils-1111/dispo-c-plan-echtzeit-langsam.mjs, E2) :
//  Wochenplan KW 46, deux Einsatzleiter sur le même Kasten. A ouvre le Kasten
//  et TAPE une Uhrzeit (11:11-19:19) sans quitter le champ. B enregistre une
//  autre Uhrzeit (12:12-20:20) pour la même Schicht. Le temps réel arrive chez
//  A : son champ garde sa frappe (règle du 24.07, juste) ; App.jsx adopte la
//  semaine de B comme base de fusion (inTipparbeit ne voit pas un champ en
//  frappe). A quitte le champ : sa valeur part, la fusion la juge « à moi »
//  contre la base de B, et écrase B. En base : 11:11-19:19 ; aucun toast, aucune
//  porte de conflits, ni chez A ni chez B.
//  La décision est dans la logique pure du champ : `feldSchritt` « aussen » avec
//  le focus remplace `extern` en silence (l.123), puis « verlassen » compare
//  `text` au NOUVEL extern et écrit (l.92-95). Rien ne retient que la valeur du
//  magasin a changé PENDANT la frappe.
//  Attendu : consigne axe C (« même champ : le perdant doit le savoir ») ;
//  Wortlaut l.5569-5572 (« une collision réelle se résout au niveau du Kasten
//  et se voit »). La sortie du champ ne doit pas écrire sans dire que la
//  valeur a changé entre-temps (hinweis/meldung, ou porte de conflits).
// ============================================================
import { describe, it, expect } from "vitest";
import { feldStart, feldSchritt } from "../../lib/geduldigesFeld.js";

describe("PR-dispo-c-13 · valeur d'un collègue arrivée pendant la frappe", () => {
  it("la sortie du champ n'écrit pas en silence par-dessus la valeur arrivée pendant la frappe", () => {
    let z = feldStart("08:00-16:00");
    z = feldSchritt(z, { art: "tippen", text: "11:11-19:19" });
    z = feldSchritt(z, { art: "aussen", wert: "12:12-20:20", hatFokus: true });   // le temps réel : la valeur de B
    expect(z.text).toBe("11:11-19:19");                                           // la frappe reste (juste)
    const n = feldSchritt(z, { art: "verlassen" }, { pruefen: () => null });
    const ecrit = n.schreibungen.length > z.schreibungen.length;
    const dit = !!(n.hinweis || n.refus || (n.meldungen || []).length > (z.meldungen || []).length);
    expect(!ecrit || dit, `écrit ${JSON.stringify(n.schreibungen)} sans hinweis/meldung : la valeur 12:12-20:20 du collègue est écrasée en silence`).toBe(true);
  });

  it("témoin : sans changement d'ailleurs, la sortie du champ écrit (une fois)", () => {
    let z = feldStart("08:00-16:00");
    z = feldSchritt(z, { art: "tippen", text: "11:11-19:19" });
    const n = feldSchritt(z, { art: "verlassen" }, { pruefen: () => null });
    expect(n.schreibungen).toEqual(["11:11-19:19"]);
  });

  it("témoin : la même valeur arrivée d'ailleurs pendant la frappe n'est pas un conflit", () => {
    let z = feldStart("08:00-16:00");
    z = feldSchritt(z, { art: "tippen", text: "11:11-19:19" });
    z = feldSchritt(z, { art: "aussen", wert: "11:11-19:19", hatFokus: true });
    const n = feldSchritt(z, { art: "verlassen" }, { pruefen: () => null });
    expect(n.schreibungen.length).toBe(0);
  });
});
