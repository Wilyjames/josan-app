// ============================================================
//  09.11.2026 · KOMM-12 ⑥ — les DIMENSIONS d'une messagerie, Team Dispo et Team Mitarbeiter (référence de Wilfrid :
//  « voici comment doit être le chat en termes de dimension… les couleurs doivent être à 98 % transparentes… respecte les
//  espaces… ultra premium… là ça donne mal aux yeux » ; puis « n'enlève pas mon dashboard vert »).
//   ① Dispo : panneaux bord à bord (liste 43 %), UN voile plat à 2 %, lignes de 72 px (avatar 49, 16/14/12), en-tête 60,
//      bulles 14.2/19, saisie = une pilule ;
//   ② le haut : boutons ronds sans fond, UN bouton vert « nouveau chat » ;
//   ③ Mitarbeiter : mêmes lignes plates ; la CARTE DU JOUR verte n'est PAS touchée par cette couche (garde) ;
//   ④ aucun !important ajouté ; les deux vieux !important de la ligne ouverte (image de fond) et de l'heure ont disparu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const D = readFileSync(new URL("../komm/kommRahmen.css", import.meta.url), "utf8");
const M = readFileSync(new URL("../../../lib/komm12-ma-premium.css", import.meta.url), "utf8");
const K = readFileSync(new URL("../komm/KommTeam.jsx", import.meta.url), "utf8");
const DS = D.slice(D.indexOf("/* §38 · KOMM-12 ⑥"));
const MS = M.slice(M.indexOf("/* §12 · KOMM-12 ⑥"));
const P = "#komm-maquette#komm-maquette#komm-maquette.teamapp";
const Q = ".maapp.maapp.maapp.maapp.maapp.maapp :is(.mx-team,.mx-team-dk)";

describe("KOMM-12 ⑥ · dimensions d'une messagerie", () => {
  it("① Dispo : voile à 2 %, panneaux bord à bord, lignes, en-tête, bulles, saisie", () => {
    expect(DS).toContain("--km-flach:color-mix(in srgb,var(--akzent) 2%,var(--flaeche))");
    expect(DS).toContain(P + " :is(#rail,#left,#left>.lh,#chead,#right){background-color:var(--km-flach);background-image:none;box-shadow:none}");
    expect(DS).toContain(P + " .app{grid-template-columns:var(--km-liste,clamp(340px,43%,630px)) minmax(0,1fr) auto;gap:0;padding:0}");
    expect(DS).toContain(P + " #clist .row{min-height:72px;margin:0 8px;padding:0 12px;gap:13px;border:0;border-radius:12px;background-color:transparent;background-image:none;box-shadow:none}");
    expect(DS).toContain(P + " #clist .row .av{width:49px;height:49px;flex:0 0 49px");
    expect(DS).toContain(P + " #clist .row .nm{font-size:16px;font-weight:400");
    expect(DS).toContain(P + " #clist .row .pv{font-size:14px");
    expect(DS).toContain(P + " #clist .row .tm{font-size:12px");
    expect(DS).toContain(P + " #chead{min-height:60px");
    expect(DS).toContain(P + " #msgs .m .bub{font-size:14.2px;line-height:19px}");
    expect(DS).toContain(P + " #form .crow{min-height:52px;align-items:center;gap:2px;padding:4px 6px;border-radius:26px;background:var(--wa-feld)");
    // la ligne ouverte reste visible sans toucher à sa couleur de fond (tenue transparente plus haut)
    expect(DS).toContain('#clist .row:is(.on,.sel,[aria-current="true"]){background-image:none;box-shadow:inset 0 0 0 100vmax var(--km-gewaehlt)}');
  });
  it("② le haut : boutons ronds sans fond, un bouton vert « nouveau chat »", () => {
    expect(DS).toContain(P + " :is(#left>.lh,#chead,#rail) .ib{width:40px;height:40px;min-width:40px;border:0;border-radius:50%;background:none");
    expect(DS).toContain(P + " #left>.lh .km-neu-knopf{border-radius:14px;background:var(--wa-knopf);color:#fff");
    expect(K).toContain('<button className="ib km-neu-knopf" aria-label={tt("Neuer Chat")}');
  });
  it("③ Mitarbeiter : lignes plates ; la carte du jour verte n'est pas touchée", () => {
    expect(MS).toContain(Q + " .mx-trow{min-height:72px;margin:0;width:100%;padding:0 16px;gap:13px;border:0;border-radius:0;background-color:transparent;background-image:none;box-shadow:none}");
    expect(MS).toContain(Q + " .mx-trow .mx-cav{width:49px;height:49px;flex:0 0 49px;box-shadow:none}");
    expect(MS).toContain(Q + " .mx-team-suche{height:40px;min-height:40px;border:0;border-radius:999px;background:var(--km-feld);box-shadow:none}");
    expect(MS).not.toMatch(/mx-team-held|mx-hero/);   // « n'enlève pas mon dashboard vert » : la couche ne nomme même pas la carte
  });
  it("④ aucun !important dans les deux couches ; les vieux de la ligne ouverte (image) et de l'heure ont disparu", () => {
    expect(DS).not.toMatch(/!important/);
    expect(MS).not.toMatch(/!important/);
    expect(D).not.toMatch(/3%,transparent\) 100%\)!important/);
    expect(D).not.toMatch(/\.tm\{color:[^}]*!important/);
  });
  it("⑤ le menu du haut : chaque rubrique dit son nom, toutes de la MÊME largeur (icônes à pas régulier) ; les rubriques en lignes plates", () => {
    const R = D.slice(D.indexOf("/* §39 · KOMM-12 ⑦"));
    expect(R).toContain(P + " #rail{height:76px;gap:0;padding:0 12px;align-items:center}");
    expect(R).toContain(P + " #rail .rb:not(.sm){position:relative;flex:0 1 124px;width:124px;min-width:0;");
    expect(R).toContain(P + " #rail .rb:not(.sm) .rpill{display:grid;place-items:center;width:64px;height:32px;border-radius:16px;background:none;box-shadow:none;color:var(--wa-tx);");   // icônes et noms en texte plein, plus de gris
    expect(R).toContain("font-size:12px;line-height:16px;font-weight:500;letter-spacing:0;color:var(--wa-tx)}");
    expect(R).toContain(P + " #rail .rb:not(.sm) .lb{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;");
    expect(R).toContain(P + ' #rail .rb:not(.sm)[aria-current="true"] .rpill{background:var(--km-an);color:var(--km-an-tx)}');
    expect(R).not.toMatch(/#rail \.rb:not\(\.sm\)\{[^}]*(min-width:7\dpx|flex:0 0 auto)/);   // plus de largeur au gré du nom
    expect(R).toContain(P + " #left .row{min-height:72px;margin:0 8px;padding:0 12px;gap:13px;border:0;border-radius:12px;background-color:transparent;background-image:none;box-shadow:none}");
    expect(R).not.toMatch(/!important/);
  });
  it("⑥ « Anforderungen › verwalten » : lignes plates, UN bouton vert, le retard par la pastille seule (plus de carte bordée)", () => {
    const A = D.slice(D.indexOf("/* §40 · KOMM-12 ⑧"));
    expect(A).toContain(P + " .dt-anf{margin:0 8px;border:0;border-radius:12px;background:transparent}");
    expect(A).toContain(P + " .dt-anf-kopf{min-height:72px;padding:0 12px;gap:12px;border-radius:12px}");
    expect(A).toContain(P + " .dt-anf-text b{font-size:16px;line-height:21px;font-weight:400;color:var(--wa-tx)}");
    expect(A).toContain(P + " .dt-anforderungen .btn.pri{border-color:transparent;background:var(--km-prim);color:var(--km-prim-tx)}");
    expect(A).toContain(P + ' .dt-chip[aria-pressed="true"]{background:var(--km-an);border-color:var(--km-an-linie);color:var(--km-an-tx);font-weight:500}');
    expect(A).not.toMatch(/\.dt-anf\.u\{[^}]*border/);   // le retard ne borde plus la ligne
    expect(A).toContain("@media (pointer:coarse){" + P + " .dt-chip{height:auto;min-height:var(--tap)}");   // loi du pouce : 44 au toucher
    expect(A).not.toMatch(/!important/);
  });
  it("⑦ les restes bruns et or : bouton principal vert partout dans Team (texte lisible), fond d'écran choisi et coche en vert", () => {
    const B = D.slice(D.indexOf("/* §41 · KOMM-12 ⑨"));
    expect(B).toContain(P + "{--km-prim:#008069;--km-prim-tx:#fff}");
    expect(B).toContain("[data-theme=dark] " + P + "{--km-prim:#00a884;--km-prim-tx:#111b21}");
    expect(B).toContain(P + " .btn.pri:not(:disabled){border-color:transparent;background:var(--km-prim);background-image:none;box-shadow:none;color:var(--km-prim-tx)}");
    expect(B).toContain(P + ' .wsw button[aria-pressed="true"]{box-shadow:0 0 0 2px var(--flaeche),0 0 0 4px var(--km-prim)}');
    expect(B).toContain(P + " .km-haken{color:var(--km-prim)}");
    expect(B).not.toMatch(/!important/);
  });
  it("⑧ au bureau, le menu est une colonne étroite à gauche (choix de Wilfrid : « à gauche, comme WhatsApp ») ; le nom paraît au survol", () => {
    const L = D.slice(D.indexOf("/* §42 · KOMM-12 ⑩"));
    expect(L).toContain("@media (min-width:1024px) and (min-height:521px){");
    expect(L).toContain(P + " .app{grid-template-columns:64px var(--km-liste,clamp(340px,43%,630px)) minmax(0,1fr) auto;grid-template-rows:minmax(0,1fr)}");
    expect(L).toContain(P + " #rail{position:relative;z-index:5;grid-column:1;grid-row:1;flex-direction:column;align-items:center;width:64px;");
    expect(L).toContain(P + " #left{grid-column:2;grid-row:1}");
    expect(L).toContain(P + " #chat{grid-column:3;grid-row:1}");
    expect(L).toContain("@container komm (min-width:901px){" + P + " #right{grid-column:4;grid-row:1}}");   // étroit : le panneau de droite reste flottant
    expect(L).toContain(P + ' #rail .rb:not(.sm) .lb,' + P + ' #rail .rb:not(.sm)[aria-current="true"] .lb{display:none}');
    expect(L).toContain("::after{content:attr(aria-label);");   // le nom au survol et au clavier
    expect(K).not.toMatch(/className="rb[^"]*" aria-label=\{tt\([^)]*\)\} title=/);   // plus de title natif en double
    expect(K).toContain('<button key={k} className="rb" aria-label={tt(l)} aria-current=');
    // « cette barre verticale doit pouvoir se masquer » : le bouton ⌃ (data-kopf="zu") la masque, la liste reprend le bord
    expect(L).toContain(P + ' .app[data-kopf="zu"] #rail{display:none}');
    expect(L).toContain(P + ' .app[data-kopf="zu"]{grid-template-columns:var(--km-liste,clamp(340px,43%,630px)) minmax(0,1fr) auto;padding-top:0}');
    expect(L).toContain(P + ' .app[data-kopf="zu"] #left{grid-column:1}');
    expect(K).toContain('aria-controls="rail km-kopf"');
    expect(L).not.toMatch(/!important/);
  });
  it("⑨ les écrans de détail : fil du Postfach et panneau d'info sur le voile, envoi et actions en vert", () => {
    const E = D.slice(D.indexOf("/* §43 · KOMM-12 ⑪"));
    expect(E).toContain(P + " .km-postfach-voll .sendbtn{width:44px;height:44px;min-width:44px;border:0;border-radius:50%;background:var(--km-prim);");
    expect(E).toContain(P + " .km-postfach-voll .chat-ta{min-height:44px;border:0;border-radius:22px;background:var(--wa-feld)");
    expect(E).toContain(P + " #right .rb2{background:var(--km-flach)}");
    expect(E).toContain(P + " #right .hero .acts button{border-radius:12px;box-shadow:inset 0 0 0 1px var(--km-linie);background:transparent;color:var(--km-prim);");
    expect(E).not.toMatch(/!important/);
  });
  it("⑩ à la souris, le menu est masqué et ne paraît qu'au survol du bord gauche (et au clavier) ; au toucher la colonne reste", () => {
    const H = D.slice(D.indexOf("/* §44 · KOMM-12 ⑫"));
    expect(H).toContain("@media (min-width:1024px) and (min-height:521px) and (hover:hover) and (pointer:fine){");
    expect(H).toContain("{position:relative;grid-template-columns:var(--km-liste,clamp(340px,43%,630px)) minmax(0,1fr) auto}");   // la liste reprend le bord
    expect(H).toContain("{display:flex;position:absolute;top:0;bottom:0;left:0;z-index:40;background-color:var(--flaeche);transform:translateX(-100%);");
    expect(H).toContain(P + " .app #rail::before{content:\"\";position:absolute;top:0;bottom:0;left:100%;width:10px}");   // la bande de survol
    expect(H).toContain(P + " .app #rail:is(:hover,:has(:focus-visible)){transform:none;");   // un clic ne la retient pas, Tab oui
    // « petit repère quand même » : une languette au bord, grise / verte (non-lu) / rouge (retard), effacée quand le menu sort
    expect(H).toContain(P + " .app #rail::after{content:\"\";position:absolute;top:22px;left:100%;width:4px;height:32px;");
    expect(H).toContain(P + " .app #rail:has(.rb .c)::after{background:var(--wa-knopf);height:40px}");
    expect(H).toContain(P + ' .app #rail:has(.rb .c[data-r="1"])::after{background:var(--st-gefahr,#c0392b)}');
    expect(H).toContain(P + " .app #rail:is(:hover,:has(:focus-visible))::after{opacity:0}");
    expect(H).not.toMatch(/!important/);
  });
  it("⑪ en plein écran, les mesures de WhatsApp Web : liste à 30 / 35 / 40 % (jamais < 340 px), en-têtes à 64", () => {
    const V = D.slice(D.indexOf("/* §45 · KOMM-12 ⑬"));
    const H = "html[data-komm-voll] " + P;
    expect(V).toContain(H + "{--km-liste:max(340px,40%)}");
    expect(V).toContain("@media (min-width:1025px){" + H + "{--km-liste:max(340px,35%)}}");
    expect(V).toContain("@media (min-width:1301px){" + H + "{--km-liste:max(340px,30%)}}");
    expect(V).toContain(H + " #chead{min-height:64px;height:64px;padding:0 16px}");
    expect(V).toContain(H + " #left>.lh{min-height:64px;height:64px}");
    expect(V).toContain(H + " #pinned{min-height:48px;");
    expect(D.match(/var\(--km-liste,clamp\(340px,43%,630px\)\)/g).length).toBe(4);   // hors plein écran, la mesure d'avant reste
    expect(V).not.toMatch(/!important/);
  });
});
