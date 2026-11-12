// ============================================================
//  07.11.2026 · T2-a ÉTAPE 3 — le propriétaire v29/v30 (B 7z9i) et Team v28 / MA-App v10.
//  ① Baustellen d'abord, Abteilungen ensuite
//  ② feuille « Anträge & Belege » : « Schicht & Baustelle », « Weitere Anträge » ;
//     destinataire lu par einreichenAbteilungLabel ; « Hier im Chat » depuis un fil
//  ③ 📷 ouvre la caméra directement ; la galerie reste dans 📎
//  ④ bouton flottant « Neue Nachricht » : Baustellen d'abord ; jamais en vue empruntée
//  ⑤ les formulaires : cartes, focus vert, montant en grand, envoi fixe (CSS, jetons seulement)
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const KONV = { list: [], laedt: false, fehler: null, refresh: () => {},
  senden: async () => ({}), alsGelesen: async () => {}, bearbeiten: async () => ({}),
  zuruecknehmen: async () => ({}), alsUngelesen: async () => ({}) };
const ABT = [{ konvId: "a_verwaltung_testa-muster", abteilung: { id: "verwaltung", label: "Verwaltung", ikone: "🗂" }, anzahl: 0, ungelesen: 0, archiviert: false }];
vi.mock("../hooks.js", async () => {
  const echt = await vi.importActual("../logic.js");
  return {
    useKonversation: () => KONV, useSchichtUnread: () => ({}),
    useMeineAbteilungsFaeden: () => ABT, useAbteilungPosteingang: () => [],
    useMaBaustellen: (data, name) => echt.maBaustellen(data, name),
    useMaSchichten: (data, name) => echt.maSchichten(data, name),
  };
});

const { EINREICHEN, einreichenGruppen, EINREICHEN_GRUPPEN } = await import("../einreichen.js");
const { einreichenAbteilungLabel, EINREICHEN_ZIEL } = await import("../einreichenZiel.js");
const { EinreichenBlatt } = await import("../components/MaEinreichen.jsx");
const { default: MaChatSchichten, ChatFil } = await import("../components/MaChatSchichten.jsx");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

const p2 = (n) => String(n).padStart(2, "0");
const montag = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })();
const so = new Date(montag); so.setDate(so.getDate() + 6);
const WT = `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
const DATA = { weeks: [{ tag: WT, monday: montag, blocks: [{ titles: Array(7).fill("BS-E3 Muster"), addr: "BS-E3 Muster",
  days: Array(7).fill(0).map(() => ({ uhrzeit: "07:00-15:00", kunde: "K" })),
  pers: [{ perDay: Array(7).fill(0).map(() => ({ gemeldet: "Testa Muster", funktion: "Monteur" })) }] }] }],
  stammdaten: { mitarbeiter: [{ id: "ma-x", name: "Testa Muster" }] } };

describe("T2-a étape 3 · écran Team MA", () => {
  it("① « Meine Baustellen » d'abord, les Abteilungen ensuite", () => {
    const html = renderToStaticMarkup(<MaChatSchichten data={DATA} name="Testa Muster" me={{ id: "ma-x" }} />);
    const bst = html.indexOf('class="chat-schichtliste"'), abt = html.indexOf('class="chat-abt"');
    expect(bst).toBeGreaterThan(0);
    expect(abt).toBeGreaterThan(bst);
  });

  it("② la feuille : deux groupes, chaque entrée une fois, destinataire de la table unique", () => {
    expect(EINREICHEN_GRUPPEN.map((g) => g.label)).toEqual(["Schicht & Baustelle", "Weitere Anträge"]);
    const ids = EINREICHEN_GRUPPEN.flatMap((g) => g.ids);
    expect([...ids].sort()).toEqual(EINREICHEN.map((e) => e.id).sort());
    const html = renderToStaticMarkup(<EinreichenBlatt onWahl={() => {}} />);
    // le propriétaire 09.11.2026 (③) : un libellé à plusieurs destinataires porte « & » — échappé « &amp; » dans le HTML rendu.
    for (const e of EINREICHEN) expect(html).toContain("→ " + einreichenAbteilungLabel(e.id).replace(/&/g, "&amp;"));
    expect(html).toContain("ton-verwaltung");
    expect(lies("../components/MaEinreichen.jsx")).not.toMatch(/ABTFORM|"→ (Verwaltung|Lohnbuchhaltung|Kraftstoff)"/);
  });

  it("② depuis un fil d'Abteilung : « Hier im Chat · <Abteilung> » en tête, avec ce que l'Abteilung reçoit", () => {
    const g = einreichenGruppen("verwaltung");
    expect(g[0].label).toBe("Hier im Chat · Verwaltung");
    expect(g[0].eintraege.map((e) => e.id)).toEqual(EINREICHEN.filter((e) => EINREICHEN_ZIEL[e.id] === "verwaltung").map((e) => e.id));
    expect(einreichenGruppen(null)[0].id).toBe("schicht");
    const aktiv = { art: "abteilung", konvId: "a_verwaltung_testa-muster", abteilung: ABT[0].abteilung, archiviert: false };
    const fil = renderToStaticMarkup(<ChatFil aktiv={aktiv} data={DATA} name="Testa Muster" michId="ma-x" tt={(s) => s} onZurueck={() => {}} onDirekt={() => {}} onEinreichen={() => {}} />);
    expect(fil).toContain('data-anker="ma-chat.antraege"');
    const ohne = renderToStaticMarkup(<ChatFil aktiv={aktiv} data={DATA} name="Testa Muster" michId="ma-x" tt={(s) => s} onZurueck={() => {}} onDirekt={() => {}} onEinreichen={() => {}} nurLesen />);
    expect(ohne).not.toContain('data-anker="ma-chat.antraege"');
  });

  it("③ 📷 ouvre la caméra directement ; la galerie reste dans 📎", () => {
    const src = lies("../components/MaChatSchichten.jsx");
    expect(src).toContain('data-anker="ma-chat.anhaengen.kamera" aria-label={tt("Kamera")} title={tt("Kamera")} onClick={() => anhWaehlen("kamera")}>📷</button>');
    expect(src).toContain('if (art === "kamera") el.setAttribute("capture", "environment"); else el.removeAttribute("capture");');
    const menu = src.slice(src.indexOf('className="chat-anh-menu"'), src.indexOf("</span>}", src.indexOf('className="chat-anh-menu"')));
    expect(menu).toContain("ma-chat.anhaengen.galerie");
    expect(menu).not.toContain("ma-chat.anhaengen.kamera");
  });

  it("④ bouton flottant « Neue Nachricht » : vert, 56 px ; absent en vue empruntée", () => {
    const html = renderToStaticMarkup(<MaChatSchichten data={DATA} name="Testa Muster" me={{ id: "ma-x" }} />);
    expect(html).toContain('data-anker="ma-team.neu"');
    const vue = renderToStaticMarkup(<MaChatSchichten data={DATA} name="Testa Muster" me={{ id: "ma-x" }} nurLesen />);
    expect(vue).not.toContain('data-anker="ma-team.neu"');
    const css = lies("../../../styles/maPremium.js");
    // RECALAGE NOMMÉ (MJ-R1/R2, C.rel-dt oj0b) : z 55 passait au-dessus de .modal-bg (50) — 45, sous les modales, au-dessus du J (35).
    expect(css).toMatch(/\.chat-fab\{position:fixed;right:16px;bottom:calc\(76px \+ env\(safe-area-inset-bottom\)\);z-index:45;width:56px;height:56px;border-radius:50%;border:0;background:var\(--st-ok\)/);
    const src = lies("../components/MaChatSchichten.jsx");
    const blatt = src.slice(src.indexOf('data-anker="ma-team.neu.blatt"'));
    expect(blatt.indexOf("Meine Baustellen")).toBeLessThan(blatt.indexOf("Abteilungen"));
  });

  it("⑤ formulaires : cartes, focus vert, montant en grand, envoi fixe — jetons seulement", () => {
    const css = lies("../../../styles/maPremium.js");
    expect(css).toContain(".maapp .modal .inp:focus,.maapp .modal textarea:focus,.maapp .modal select:focus{outline:2px solid var(--st-ok)");
    expect(css).toContain(".maapp .modal .m-actions{position:sticky;bottom:0");
    const neu = css.slice(css.indexOf("T2-a étape 3"));
    expect(neu).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
  });
});
