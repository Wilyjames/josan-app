// P087-F6 (part App.jsx:5580) — Cloche › Baustellen-Hinweis : « Baustellen-Hinweis — #1 — Zufahrt über Tor 3 … ».
// La clé « wi_block » du Hinweis indexe `data.weeks` d'App : la cloche ne peut nommer la Baustelle que si App.jsx
// lui passe les semaines. Attendu : <NotificationBell … wochen={data&&data.weeks}> (prop en plus, rien d'autre ne bouge).
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren, ausfuehren, zeile } from "./_app.js";

// C2-EINSTELLEN (23.12.) : le clic de la cloche s'appelle glockeKlick (clé glocke:weg_ehrlich_1223) ; clé éteinte = le geste d'hier, lu dans App.jsx.
const ABFRAGEN = {}, gelesen = [];   // A5 lots 3 et 6 (23.12) : le fil relu
const klickHier = (namen) => ausfuehren("return " + /const glockeKlick=(\(n\)=>.*?);useEffect/.exec(zeile("const glockeKlick="))[1], { glockeWegAn: () => false, allow: "MENU", queryClient: ABFRAGEN, glockeNeuLesen: (n, o) => gelesen.push([n, o]), ...namen });
const glocke = (data) => jsxAusfuehren(jsxElement("NotificationBell", "who={glockeWer}"), {
  NotificationBell: "NotificationBell", glockeWer: "dispo:1", props: { toast: "TOAST", droleList: ["verwaltung"] }, data,
  glockeKlick: klickHier({ oeffneZiel: (z) => z, sicheresZiel: (n, o) => ({ n, o }), drole: "verwaltung" }),
});

describe("A.u-app2 · P087-F6 — la cloche reçoit les semaines du plan", () => {
  it("wochen = data.weeks (même objet), les autres props inchangées", async () => {
    const weeks = [{ monday: "2026-11-09", blocks: [{ titles: ["Karlsruhe Gbf"], addr: "Bahnhofstr. 1" }] }];
    const sd = { mitarbeiter: [] };
    const el = await glocke({ weeks, stammdaten: sd });
    expect(el.typ).toBe("NotificationBell");
    expect(el.props.wochen).toBe(weeks);
    expect(el.props.who).toBe("dispo:1");
    expect(el.props.toast).toBe("TOAST");
    expect(el.props.stammdaten).toBe(sd);
    expect(el.props.onOpen("N")).toEqual({ n: "N", o: { art: "dispo", drole: "verwaltung", menu: "MENU" } });   // menu : A5 lot 3, le menu réel
    expect(gelesen).toEqual([["N", { abfragen: ABFRAGEN }]]);
    expect(Object.keys(el.props).sort()).toEqual(["droles", "onAnderes", "onOpen", "stammdaten", "toast", "who", "wochen"]);
  });
  it("sans données : wochen est faux, la cloche ne casse pas", async () => {
    expect((await glocke(null)).props.wochen).toBeFalsy();
  });
});
