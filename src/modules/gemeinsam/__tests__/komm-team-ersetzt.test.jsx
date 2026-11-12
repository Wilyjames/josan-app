// 08.11.2026 · KOMM — le propriétaire : « tu remplaces Showroom et Mitteilungen par Team ; le reste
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

// ORDRE DE LE PROPRIÉTAIRE 08.11 23:52Z : « Mitteilungen löschen partout… Team le remplace ». Mitteilungen n'est plus ni carte, ni onglet de
// Team, ni entrée du menu. Audit de parité (A, 09.11) : rien ne se perd — la file des Anfragen, le Baustellen-Chat, le Posteingang des
// Abteilungen, les Nachrichten MA↔Dispo (MsgsView) et le Schwarzes Brett vivent dans Team (09.11 : rendus par Team lui-même, plus de portail d'App), et toute cible
// {view:"msgs"} ouvre Team › Anfragen. Les bancs ci-dessous gardent ce qu'ils protégeaient : 6 cartes, Team en tête, Anträge à sa place.
describe("KOMM · Team remplace Showroom et Mitteilungen ; Anträge reste", () => {
  it("la bande montre 6 cartes, Team en tête, Anträge à sa place de prod, sans Mitteilungen", () => {
    const s = zentraleSicht("wa", NAV_PROD);
    expect(s.glieder.map((g) => g.view)).toEqual(["showroom", "wa", "unbest", "durchfuehrung", "antr", "abwesenheiten"]);
    expect(s.glieder[0].label).toBe("Team");
    expect(s.glieder.find((g) => g.view === "antr").label).toBe("Anträge");
    expect(s.team == null).toBe(true);
  });
  it("sur showroom : carte Team active, plus d'onglets « Chats · Mitteilungen » (ordre de le propriétaire 08.11 23:52Z)", () => {
    const s = zentraleSicht("showroom", NAV_PROD);
    expect(s.glieder.find((g) => g.view === TEAM_KOPF).an).toBe(true);
    expect(s.glieder.filter((g) => g.an)).toHaveLength(1);
    expect(s.team == null).toBe(true);
    expect(JSON.stringify(s)).not.toContain("Mitteilungen");
  });
  it.each(["wa", "unbest", "durchfuehrung", "antr", "abwesenheiten"])("%s garde sa carte, active, et aucun onglet Team", (view) => {
    const s = zentraleSicht(view, NAV_PROD);
    expect(s.glieder.find((g) => g.view === view).an).toBe(true);
    expect(s.team == null).toBe(true);
    expect(s.glieder.find((g) => g.view === TEAM_KOPF).an).toBe(false);
  });
  it("msgs n'est plus un écran de la Zentrale ni du menu ; son contenu vit dans Team › Anfragen, et une cible msgs ouvre Team", () => {
    const k = ZENTRALEN.find((z) => z.id === "kommunikation");
    expect(k.glieder.map((g) => g.view).sort()).toEqual(["abwesenheiten", "antr", "durchfuehrung", "showroom", "unbest", "wa"]);
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).not.toContain('["msgs","Mitteilungen"');
    expect(app).toMatch(/if\(sitzung\.ansicht==="msgs"&&allow\.includes\("showroom"\)\)\{setView\("showroom"\);setAnfrAuf\(n=>n\+1\);\}/);
    const team = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    // 09.11 (le propriétaire : « dans Team tout l'ancien système doit disparaître… tout ce qui est communication ne doit plus utiliser l'ancien
    //  système ») : Team › Anfragen n'accueille PLUS le portail de la MitteilungenZentrale ; la file est rendue par Team lui-même.
    expect(team).not.toMatch(/ref=\{anfr\}/);
    expect(team).toMatch(/panel === "anfr"\) links = <Suspense fallback=\{null\}><AnfragenRubrik /);
    expect(team).toMatch(/panel === "anfr" \? <Suspense fallback=\{null\}><AnfrageDetail z=\{anfWahl\}/);
    expect(team).toMatch(/if \(anfrAuf && anfr\) \{ setPanel\("anfr"\)/);
    expect(team).toContain('{rb("anfr", "Anfragen")}');
    expect(team).toMatch(/panel === "post" && postFaden \? <section className="km-postfach-voll" data-anker="team\.postfach\.faden"/);
    for (const v of ["showroom", "antr", "wa", "unbest", "durchfuehrung", "abwesenheiten"]) expect(app.includes(`view==="${v}"&&`), v).toBe(true);
  });
  it("le menu garde UNE entrée Kommunikation, qui compte ses écrans (Anträge compris)", () => {
    const kopf = menueZentrale("showroom", NAV_PROD);
    expect(kopf.kopf).toBe(true);
    expect(kopf.titel).toBe("Kommunikation");
    expect(kopf.glieder).toEqual(expect.arrayContaining(["antr"]));
    expect(kopf.glieder).not.toContain("msgs");
    for (const v of ["wa", "unbest", "durchfuehrung", "antr", "abwesenheiten"]) expect(menueZentrale(v, NAV_PROD).kopf, v).toBe(false);
  });
  it("pastille du menu : elle compte Anträge, et son clic mène à Anträge quand lui seul a un compte", () => {
    const kopf = menueZentrale("showroom", NAV_PROD);
    expect(kopf.glieder).toContain("antr");
    expect(zentraleZiel(kopf.glieder, (v) => (v === "antr" ? { zahl: 3 } : null), "showroom")).toBe("antr");
    expect(zentraleZiel(kopf.glieder, () => null, "showroom")).toBe("showroom");
    const s = zentraleSicht("antr", NAV_PROD);
    expect(s.glieder.filter((g) => g.an).map((g) => g.view)).toEqual(["antr"]);
  });
  it("chaque profil : aucun accès ne se perd — qui avait Mitteilungen a Team (sa nouvelle porte), et Anträge reste joignable", () => {
    for (const [profil, allow] of Object.entries(DISPO_ALLOW)) {
      if (allow.includes("msgs")) expect(allow.includes("showroom"), `${profil} : msgs sans Team`).toBe(true);
      const nav = navFuer(allow);
      for (const v of ["showroom", "antr"].filter((x) => allow.includes(x))) {
        const s = zentraleSicht(v, nav);
        if (!s) continue;
        const erreichbar = new Set(s.glieder.map((g) => g.view));
        for (const w of ["showroom", "antr"]) expect(erreichbar.has(w), `${profil} : ${w}`).toBe(allow.includes(w));
      }
    }
  });
});

// Pas de DOM vivant dans les bancs de la maison : ZentraleBand n'a pas de hook, on déroule son arbre.
const kinder = (el) => { const c = el && el.props ? el.props.children : null; return (Array.isArray(c) ? c.flat(Infinity) : [c]).filter((x) => x && typeof x === "object"); };
const finde = (el, test, aus = []) => { if (!el || typeof el !== "object") return aus; if (test(el)) aus.push(el); for (const k of kinder(el)) finde(k, test, aus); return aus; };

describe("KOMM · ZentraleBand : plus d'onglets Team (ordre de le propriétaire 08.11 23:52Z)", () => {
  it("sur Team : 6 cartes, Team active, ni « Chats · Mitteilungen » ni onglet msgs ; un clic de carte passe par go(view)", () => {
    const appels = [];
    const baum = ZentraleBand({ view: "showroom", nav: NAV_PROD, go: (v) => appels.push(v) });
    expect(finde(baum, (e) => e.props && e.props["data-anker"] === "zentrale.kommunikation.team")).toHaveLength(0);
    const html = renderToStaticMarkup(baum);
    expect((html.match(/class="zentrale-glied[ "]/g) || [])).toHaveLength(6);
    expect(html).not.toContain(">Mitteilungen<");
    expect(html).not.toContain("zentrale.kommunikation.msgs");
    expect(html).not.toContain("zentrale.kommunikation.team.msgs");
    expect(html).toContain("zentrale.kommunikation.antr");
    expect(html).toMatch(/Ressort · 6 Module/);
    const karte = finde(baum, (e) => e.props && e.props["data-anker"] === "zentrale.kommunikation.wa" && typeof e.props.onClick === "function");
    if (karte.length) { karte[0].props.onClick(); expect(appels).toEqual(["wa"]); }
  });
  it.each(["wa", "antr"])("sur %s, pas de barre d'onglets Team", (v) => {
    const html = renderToStaticMarkup(ZentraleBand({ view: v, nav: NAV_PROD, go: () => {} }));
    expect(html).not.toContain("zentrale-team");
    expect(html).toContain(`zentrale.kommunikation.${v}`);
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
    // KOMM-DESIGN (maquette de le propriétaire, 08.11) : TeamChat ne rend que l'écran de la maquette ; le bandeau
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
