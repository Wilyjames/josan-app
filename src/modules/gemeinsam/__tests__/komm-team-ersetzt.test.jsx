// 08.11.2026 · KOMM — Wilfrid : « tu remplaces Showroom et Mitteilungen par Team ; le reste
// (WhatsApp, Bestätigungen, Durchführung, Abwesenheiten) reste la version en ligne », puis
// (00:42Z) « bon, Anträge peut rester également » : Anträge garde SA carte et son écran de prod.
// Banc : la bande Kommunikation montre 6 cartes ; Mitteilungen s'ouvre comme onglet de Team ;
// aucun écran ne disparaît (menu, droits, liens profonds) ; aucun profil ne perd un accès ;
// les cinq autres écrans (Anträge compris) gardent leur carte et ne reçoivent pas d'onglets.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { ZENTRALEN, zentraleSicht, menueZentrale, zentraleZiel, TEAM_KOPF } from "../zentralen.js";
import ZentraleBand from "../ZentraleBand.jsx";
import { DISPO_ALLOW } from "../../../lib/roles.js";

const NAV_PROD = [["KOMMUNIKATION", [["showroom", "Team"], ["wa", "WhatsApp"], ["unbest", "Bestätigungen"], ["durchfuehrung", "Durchführung"], ["msgs", "Mitteilungen"], ["antr", "Anträge"], ["abwesenheiten", "Abwesenheiten"]]]];
const navFuer = (allow) => [["KOMMUNIKATION", NAV_PROD[0][1].filter(([v]) => allow.includes(v))]];

describe("KOMM · Team remplace Showroom et Mitteilungen ; Anträge reste", () => {
  it("la bande montre 6 cartes, Team en tête, Anträge à sa place de prod, sans Mitteilungen", () => {
    const s = zentraleSicht("wa", NAV_PROD);
    expect(s.glieder.map((g) => g.view)).toEqual(["showroom", "wa", "unbest", "durchfuehrung", "antr", "abwesenheiten"]);
    expect(s.glieder[0].label).toBe("Team");
    expect(s.glieder[0].unter).toBe("Chats und Mitteilungen.");
    expect(s.glieder.find((g) => g.view === "antr").label).toBe("Anträge");
    expect(s.team).toBe(null);   // WhatsApp : pas d'onglets Team
  });
  it.each(["showroom", "msgs"])("sur %s : carte Team active et onglets Chats · Mitteilungen", (view) => {
    const s = zentraleSicht(view, NAV_PROD);
    expect(s.glieder.find((g) => g.view === TEAM_KOPF).an).toBe(true);
    expect(s.glieder.filter((g) => g.an)).toHaveLength(1);
    expect(s.team.map((t) => [t.view, t.label])).toEqual([["showroom", "Chats"], ["msgs", "Mitteilungen"]]);
    expect(s.team.filter((t) => t.an).map((t) => t.view)).toEqual([view]);
  });
  it.each(["wa", "unbest", "durchfuehrung", "antr", "abwesenheiten"])("%s garde sa carte, active, et aucun onglet Team", (view) => {
    const s = zentraleSicht(view, NAV_PROD);
    expect(s.glieder.find((g) => g.view === view).an).toBe(true);
    expect(s.team).toBe(null);
    expect(s.glieder.find((g) => g.view === TEAM_KOPF).an).toBe(false);
  });
  it("aucun écran retiré : msgs et antr restent dans la Zentrale et dans le menu de l'app", () => {
    const k = ZENTRALEN.find((z) => z.id === "kommunikation");
    expect(k.glieder.map((g) => g.view).sort()).toEqual(["abwesenheiten", "antr", "durchfuehrung", "msgs", "showroom", "unbest", "wa"]);
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    for (const v of ["showroom", "msgs", "antr", "wa", "unbest", "durchfuehrung", "abwesenheiten"]) expect(app.includes(`view==="${v}"&&`), v).toBe(true);
  });
  it("sans Team, la tête du menu reste msgs (ordre d'avant)", () => {
    const nav = [["K", [["wa", "WhatsApp"], ["msgs", "Mitteilungen"], ["antr", "Anträge"]]]];
    expect(menueZentrale("msgs", nav).kopf).toBe(true);
  });
  it("le menu garde UNE entrée Kommunikation, qui compte tous ses écrans (Mitteilungen et Anträge compris)", () => {
    const kopf = menueZentrale("showroom", NAV_PROD);
    expect(kopf.kopf).toBe(true);
    expect(kopf.titel).toBe("Kommunikation");
    expect(kopf.glieder).toEqual(expect.arrayContaining(["msgs", "antr"]));
    for (const v of ["wa", "unbest", "durchfuehrung", "msgs", "antr", "abwesenheiten"]) expect(menueZentrale(v, NAV_PROD).kopf, v).toBe(false);
  });
  it("pastille du menu : elle compte Anträge, et son clic mène à Anträge quand lui seul a un compte", () => {
    const kopf = menueZentrale("showroom", NAV_PROD);
    expect(kopf.glieder).toContain("antr");
    expect(zentraleZiel(kopf.glieder, (v) => (v === "antr" ? { zahl: 3 } : null), "showroom")).toBe("antr");
    expect(zentraleZiel(kopf.glieder, () => null, "showroom")).toBe("showroom");
    const s = zentraleSicht("antr", NAV_PROD);
    expect(s.glieder.filter((g) => g.an).map((g) => g.view)).toEqual(["antr"]);
  });
  it("chaque profil : les onglets suivent ses droits, aucun accès ne se perd", () => {
    for (const [profil, allow] of Object.entries(DISPO_ALLOW)) {
      const nav = navFuer(allow);
      for (const v of ["showroom", "msgs", "antr"].filter((x) => allow.includes(x))) {
        const s = zentraleSicht(v, nav);
        if (!s) continue;
        // Atteignable depuis la bande : ses cartes, et les onglets de Team (via la carte Team).
        const teamSicht = s.glieder.some((g) => g.view === TEAM_KOPF) ? zentraleSicht(TEAM_KOPF, nav) : null;
        const erreichbar = new Set([...s.glieder.map((g) => g.view), ...(s.team || []).map((t) => t.view), ...((teamSicht && teamSicht.team) || []).map((t) => t.view)]);
        for (const w of ["showroom", "msgs", "antr"]) expect(erreichbar.has(w), `${profil} : ${w}`).toBe(allow.includes(w));
      }
    }
  });
  it("sans Team dans le menu (droits retirés), Mitteilungen redevient une carte", () => {
    const nav = [["K", [["wa", "WhatsApp"], ["msgs", "Mitteilungen"], ["antr", "Anträge"]]]];
    const s = zentraleSicht("msgs", nav);
    expect(s.glieder.map((g) => g.view)).toEqual(["msgs", "wa", "antr"]);
    expect(s.team).toBeUndefined();
  });
});

// Pas de DOM vivant dans les bancs de la maison : ZentraleBand n'a pas de hook, on déroule son arbre.
const kinder = (el) => { const c = el && el.props ? el.props.children : null; return (Array.isArray(c) ? c.flat(Infinity) : [c]).filter((x) => x && typeof x === "object"); };
const finde = (el, test, aus = []) => { if (!el || typeof el !== "object") return aus; if (test(el)) aus.push(el); for (const k of kinder(el)) finde(k, test, aus); return aus; };

describe("KOMM · ZentraleBand rend les onglets Team", () => {
  it("un clic sur un onglet passe par go(view) ; l'onglet ouvert ne relance rien", () => {
    const appels = [];
    const baum = ZentraleBand({ view: "msgs", nav: NAV_PROD, go: (v) => appels.push(v) });
    const leiste = finde(baum, (e) => e.props && e.props["data-anker"] === "zentrale.kommunikation.team");
    expect(leiste).toHaveLength(1);
    const reiter = finde(leiste[0], (e) => e.type === "button");
    expect(reiter.map((b) => b.props["data-anker"])).toEqual(["zentrale.kommunikation.team.showroom", "zentrale.kommunikation.team.msgs"]);
    expect(reiter.map((b) => b.props["aria-current"])).toEqual([undefined, "page"]);
    reiter[1].props.onClick(); reiter[0].props.onClick();
    expect(appels).toEqual(["showroom"]);
    const html = renderToStaticMarkup(baum);
    expect((html.match(/class="zentrale-glied[ "]/g) || [])).toHaveLength(6);
    expect(html).toContain(">Chats<");
    expect(html).toContain(">Mitteilungen<");
    expect(html).toContain("zentrale.kommunikation.antr");
    expect(html).not.toContain("zentrale.kommunikation.team.antr");
    expect(html).toMatch(/Ressort · 6 Module/);
  });
  it.each(["wa", "antr"])("sur %s, pas de barre d'onglets Team", (v) => {
    const html = renderToStaticMarkup(ZentraleBand({ view: v, nav: NAV_PROD, go: () => {} }));
    expect(html).not.toContain("zentrale-team");
    expect(html).toContain(`zentrale.kommunikation.${v}`);
  });
  it("sur WhatsApp, pas de barre d'onglets Team (témoin d'avant)", () => {
    const html = renderToStaticMarkup(ZentraleBand({ view: "wa", nav: NAV_PROD, go: () => {} }));
    expect(html).not.toContain("zentrale-team");
    expect(html).toContain("zentrale.kommunikation.wa");
  });
});

// K1 (C.rel-k4) : Team = le chat seul, sur toute la page. La mesure réelle (chat au premier
// écran à 390 et 1440, rien entre la bande et le chat) est dans scripts/v10/komm-team-groessen.mjs.
describe("KOMM · K1 — rien au-dessus du chat Team", () => {
  it("« Team online » (DispoTeamLeiste) se tait sur Team et reste sur les autres écrans", () => {
    const src = readFileSync("src/modules/dispoteam/components/DispoTeamLeiste.jsx", "utf8");
    expect(src).toContain("view === TEAM_KOPF) return null;");
  });
  it("TeamChat ne pose plus ni bandeau ni Gruppen au-dessus du chat : ils vont dans la liste", () => {
    // KOMM-DESIGN (maquette de Wilfrid, 08.11) : TeamChat ne rend que l'écran de la maquette ; le bandeau
    // des notifications est le .banner de la colonne liste, les groupes sont des lignes de la liste.
    const src = readFileSync("src/modules/dispoteam/components/TeamChat.jsx", "utf8");
    expect(src).toMatch(/return \(\s*<KommTeam /);
    expect(src).not.toMatch(/<TeamPushHinweis|<TeamGruppen|<AlleMitarbeiterKanal/);
    const k = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    const liste = k.slice(k.indexOf("else links = <>"), k.indexOf("// --- le rail"));
    expect(liste).toContain('<div className="banner" data-anker="team.push">');
    expect(liste.indexOf('className="banner"')).toBeLessThan(liste.indexOf('<div className="list" id="clist">'));
    expect(k).toContain("teamGruppen: tGruppen");
  });
});
