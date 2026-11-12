// ============================================================
//  09.11.2026 · KOMM-12 — « on doit également voir qui est online dans le Team Dispo » (le propriétaire).
//  ① une rangée « Online · N » au-dessus de la liste — HORS du bloc repliable (#km-kopf, replié par défaut) ;
//  ② la source est la présence (personen[].online, praesenzSpeicher.js), soi-même exclu, sans adresse exclu ;
//  ③ un clic ouvre le chat direct ; ④ la pastille verte sur l'avatar du chat direct de qui est là ;
//  ⑤ personne : « Gerade niemand online » (jamais une rangée vide muette). Rouge avant KOMM-12. INVENTÉ.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const JSX = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
const CSS = readFileSync("src/modules/dispoteam/komm/kommRahmen.css", "utf8");

describe("KOMM-12 · qui est online dans Team Dispo", () => {
  it("① la rangée vit hors du bloc repliable, juste avant la liste des chats", () => {
    const i = JSX.indexOf('className="km-online"'), kopf = JSX.indexOf('id="km-kopf"'), liste = JSX.indexOf('<div className="list" id="clist">\n      {!q && zeilenArchiv');
    expect(i).toBeGreaterThan(0);
    expect(liste).toBeGreaterThan(i);
    // le bloc #km-kopf est refermé AVANT la rangée
    const zwischen = JSX.slice(kopf, i);
    expect((zwischen.match(/<div/g) || []).length).toBe((zwischen.match(/<\/div>/g) || []).length);
  });
  it("② source = présence, soi-même et les sans-adresse exclus", () => {
    expect(JSX).toContain("const onlineJetzt = useMemo(() => personen.filter((k) => k && k.online && k.email && k.email !== ich.email), [personen, ich.email]);");
  });
  it("③ un clic ouvre le chat direct ; ⑤ le cas vide parle", () => {
    expect(JSX).toMatch(/className="km-on-p"[^>]*onClick=\{\(\) => oeffnen\("dm:" \+ k\.email\)\}/);
    expect(JSX).toContain('tt("Gerade niemand online")');
    expect(JSX).toContain('{tt("Jetzt online")}<b aria-label={onlineJetzt.length + " " + tt("online")}>{onlineJetzt.length}</b>');
  });
  it("④ pastille verte sur les chats directs de qui est là", () => {
    expect(JSX).toContain('data-online={String(z.id).startsWith("dm:") && onlineMenge.has(String(z.id).slice(3)) ? "" : undefined}');
    expect(CSS).toMatch(/:is\(\.km-on-p,\.row\[data-online\]\) \.av::after\{content:"";[^}]*background:radial-gradient\([^}]*var\(--st-ok/);
    expect(CSS).toContain("#komm-maquette.teamapp #left>.km-online{flex:none}");
  });
});
