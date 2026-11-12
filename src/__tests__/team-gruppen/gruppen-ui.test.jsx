// ============================================================
//  07.11.2026 · TEAM-CHAT · ÉTAPE 5 — LES GROUPES À L'ÉCRAN (client).
//  Rouge sans le lot (gruppen.js, TeamGruppen.jsx absents ; TeamChat sans la bande).
//  Le serveur juge (gruppen-pglite.test.js) ; ici : ce que l'écran offre, et à qui.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";
import { setDemo } from "../../lib/storage.js";
import * as G from "../../modules/chat/gruppen.js";
import TeamGruppen, { GruppenNachweise } from "../../modules/chat/components/TeamGruppen.jsx";

const lies = (p) => readFileSync(join(process.cwd(), p), "utf8");
const STAND = { darf_anlegen: true, gruppen: [
  { id: "g1", name: "Sicherheitsunterweisung Halle 3 mit einem sehr langen Namen", typ: "unterweisung", bild: null, verwalter: true, mitglieder: 4, offen: 2 },
  { id: "g2", name: "Projekt Nord", typ: "projekt", bild: "data:image/png;base64,iVBORw0KGgo=", verwalter: false, mitglieder: 3, offen: 0 }] };
const leer = { meine: async () => null };

beforeEach(() => { setDemo(true); G._demoZuruecksetzen(); });

describe("team-gruppen · règles d'écran (pures)", () => {
  it("① nom et texte bornés comme au serveur ; trois types ; initiales", () => {
    expect(G.gruppenName("  Halle   3 ")).toBe("Halle 3");
    expect(G.gruppenName("")).toBe("");
    expect(G.gruppenName("x".repeat(81))).toBe("");
    expect(G.gruppenText(" ok ")).toBe("ok");
    expect(G.gruppenText("x".repeat(4001))).toBe("");
    expect(G.GRUPPEN_TYPEN.map((t) => t.id)).toEqual(["allgemein", "unterweisung", "projekt"]);
    expect(G.gruppenKuerzel("Projekt Brücke Nord")).toBe("PB");
    expect(G.bildGueltig("data:image/png;base64,AAAA")).toBe(true);
    expect(G.bildGueltig("javascript:alert(1)")).toBe(false);
    expect(G.bildGueltig("data:image/svg+xml;base64,AAAA")).toBe(false);
  });
  it("② Lesebestätigung : offerte au seul Verwalter d'une Unterweisung ; l'état d'une Nachricht", () => {
    expect(G.darfBestaetigungVerlangen({ verwalter: true, typ: "unterweisung" })).toBe(true);
    expect(G.darfBestaetigungVerlangen({ verwalter: true, typ: "projekt" })).toBe(false);
    expect(G.darfBestaetigungVerlangen({ verwalter: false, typ: "unterweisung" })).toBe(false);
    expect(G.bestaetigungZustand({ bestaetigung: true, mein: false, bestaetigt: false })).toMatchObject({ art: "offen" });
    expect(G.bestaetigungZustand({ bestaetigung: true, mein: false, bestaetigt: true })).toMatchObject({ art: "erledigt" });
    expect(G.bestaetigungZustand({ bestaetigung: true, mein: true, bestaetigt_zahl: 2, bestaetigt_von: ["A", "B"] })).toMatchObject({ art: "autor", namen: ["A", "B"] });
    expect(G.bestaetigungZustand({ bestaetigung: true, zurueckgezogen: true })).toBe(null);
    expect(G.bestaetigungZustand({ bestaetigung: false })).toBe(null);
  });
});

describe("team-gruppen · la bande", () => {
  it("③ avec le droit : « Neue Gruppe » et une puce par groupe (nom entier, type, « zu bestätigen »)", () => {
    const html = renderToStaticMarkup(<TeamGruppen server={leer} anfang={STAND} />);
    expect(html).toContain('data-anker="team.gruppen.neu"');
    expect((html.match(/data-anker="team.gruppe"/g) || []).length).toBe(2);
    expect(html).toContain("Sicherheitsunterweisung Halle 3 mit einem sehr langen Namen");
    expect(html).toContain("2 zu bestätigen");
    expect(html).toContain("Unterweisung · 4 Mitglieder");
    expect(html).toMatch(/<img[^>]*class="tg-bild"[^>]*src="data:image\/png;base64,/);
  });
  it("④ sans le droit, ou en Nur-Ansicht : pas de « Neue Gruppe » ; sans groupe ni droit, ou serveur muet : rien", () => {
    expect(renderToStaticMarkup(<TeamGruppen server={leer} anfang={{ ...STAND, darf_anlegen: false }} />)).not.toContain("team.gruppen.neu");
    expect(renderToStaticMarkup(<TeamGruppen server={leer} anfang={STAND} nurLesen />)).not.toContain("team.gruppen.neu");
    expect(renderToStaticMarkup(<TeamGruppen server={leer} anfang={{ darf_anlegen: false, gruppen: [] }} />)).toBe("");
    expect(renderToStaticMarkup(<TeamGruppen server={leer} anfang={null} />)).toBe("");
  });
  it("⑤ le Nachweis au Profil : mes Lesebestätigungen, rien si aucune", () => {
    const html = renderToStaticMarkup(<GruppenNachweise server={{ nachweise: async () => [] }} anfang={[{ nachricht_id: "n1", gruppe: "Halle 3", text: "Helmpflicht", gesendet: "2026-11-07T08:00:00Z", bestaetigt: "2026-11-07T09:00:00Z" }]} />);
    expect(html).toContain('data-anker="profil.gruppen-nachweise"');
    expect(html).toContain("Halle 3");
    expect(renderToStaticMarkup(<GruppenNachweise server={{ nachweise: async () => [] }} anfang={[]} />)).toBe("");
  });
});

describe("team-gruppen · démonstration et montage", () => {
  it("⑥ le magasin de démo suit les règles du serveur (Lesebestätigung hors Unterweisung refusée, pas la sienne, une fois)", async () => {
    const s = G.gruppenServer;
    const m = await s.meine();
    expect(m.gruppen.map((g) => g.typ).sort()).toEqual(["projekt", "unterweisung"]);
    const proj = m.gruppen.find((g) => g.typ === "projekt").id;
    await expect(s.senden(proj, "g_x_000001", "x", true)).rejects.toMatchObject({ code: "42501" });
    await expect(s.bestaetigen("demo-n1")).rejects.toMatchObject({ code: "22023" });   // la sienne
    await expect(s.mitgliederSetzen(proj, [], [], [])).rejects.toMatchObject({ code: "22023" });
    const neu = await s.anlegen("Neu", "allgemein", ["demo-anna"]);
    expect((await s.lesen(neu)).mitglieder.map((x) => [x.name, x.verwalter])).toEqual([["Ich", true], ["Anna Arndt", false]]);
  });
  it("⑦ l'écran Team monte la bande une fois, dans « Neuer Chat » au-dessus des personnes ; la fenêtre est celle de la maison (.modal-bg), aucun z-index ni position fixe ajoutés", () => {
    // 08.11.2026 · KOMM-10 (MJ3, A 13:12Z) : TeamChat ne porte plus la messagerie — il monte KommTeam (la maquette de le propriétaire), et la
    // bande des groupes y vit dans le panneau « Neuer Chat » (komm/KommTeam.jsx). Même exigence : une fois, avant la liste des personnes.
    const tc = lies("src/modules/dispoteam/components/TeamChat.jsx");
    expect(tc).toMatch(/<KommTeam\b/);
    expect(tc).not.toMatch(/<TeamGruppen\b/);
    // 09.11.2026 · KOMM-12 lot ③ (le propriétaire : « créer un nouveau groupe avec les Mitarbeiter de la Dispo qu'on veut ») : la bande cède la
    // place à « Neue Gruppe » NATIVE (komm/NeueGruppe.jsx, mêmes RPC team_gruppe_kandidaten / team_gruppe_anlegen). Même exigence :
    // une fois, dans « Neuer Chat », avant la liste des personnes ; la gestion d'un groupe reste la fenêtre de la maison (GruppeBearbeiten).
    const kt = lies("src/modules/dispoteam/komm/KommTeam.jsx");
    expect(kt).not.toMatch(/<TeamGruppen\b/);
    expect((kt.match(/data-anker="team\.neu\.gruppe"/g) || []).length).toBe(1);
    const neu = kt.slice(kt.indexOf('panel === "new"'));
    expect(neu.indexOf('data-anker="team.neu.gruppe"')).toBeGreaterThan(-1);
    expect(neu.indexOf('data-anker="team.neu.gruppe"')).toBeLessThan(neu.indexOf("personen.filter"));
    const ui = lies("src/modules/chat/components/TeamGruppen.jsx");
    expect(ui).toContain('className="modal-bg"');
    expect(ui).not.toMatch(/notificationsRepository|localStorage/);
    const css = lies("src/styles/baustellenChat.js");
    const tg = css.slice(css.indexOf("TEAM-CHAT ÉTAPE 5"));
    expect(tg).not.toMatch(/z-index|position\s*:\s*(fixed|sticky)|text-overflow\s*:\s*ellipsis/);
  });
  it("⑧ ghbb : la carte du Nachweis (montée dans MaProfil par B.k5, jamais en viewAs) ; le droit dans SCHREIB_BEREICHE avec le standard semé par 203200", async () => {
    // 07.11.2026 (option (a), B.k5 / B) : le MONTAGE (App.jsx L639 + L21789) est la tête de B.k5 ;
    // ce lot livre la carte, son style et la démo — et rien dans App.jsx.
    expect(typeof GruppenNachweise).toBe("function");
    expect(lies("src/styles/baustellenChat.js")).toContain(".tg-nachweise{display:flex;flex-direction:column;");
    expect(lies("src/modules/chat/components/TeamGruppen.jsx")).toContain('className="tg-nachweise"');
    const { SCHREIB_BEREICHE } = await import("../../lib/roles.js");
    expect(SCHREIB_BEREICHE.chat_gruppen.standard).toEqual(["master", "chefin", "teamleiter", "einsatzleiter"]);
    expect(lies("supabase/migrations/20261108203200_team_gruppen.sql")).toContain("array['master', 'chefin', 'teamleiter', 'einsatzleiter']::text[]");
    // la démo porte une Lesebestätigung de « moi » : le Profil la montre
    expect((await G.gruppenServer.nachweise()).map((n) => n.nachricht_id)).toEqual(["demo-n0"]);
  });
});
