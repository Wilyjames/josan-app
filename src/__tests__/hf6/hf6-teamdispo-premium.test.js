// ============================================================
//  HF6 (16.11.2026, DIAG) — TEAM DISPO « PREMIUM », MENU PAR MENU.
//  ① les clés : sous AUS, la racine ne reçoit AUCUN attribut (rendu d'hier
//     à l'octet) ; une clé de menu sans la clé basis ne fait rien ;
//  ② la feuille teamPremium.css : CHAQUE sélecteur est scopé sous
//     #komm-maquette×7.teamapp[data-tp-<menu connu>] — sans l'attribut, aucune
//     règle ne s'applique ; CSS seulement (aucun content:, aucun display:none) ;
//  ③ le branchement : KommTeam.jsx importe la feuille et pose les attributs
//     sur la racine, sans ligne ajoutée.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { teamPremiumAttribute, TP_BASIS, TP_MENUES } from "../../modules/dispoteam/komm/teamPremium.js";

const KOMM = resolve(__dirname, "../../modules/dispoteam/komm");
const CSS = readFileSync(resolve(KOMM, "teamPremium.css"), "utf8");
const TEAM = readFileSync(resolve(KOMM, "KommTeam.jsx"), "utf8");
const karte = (m) => schalterLeserSetzen(() => m);
afterEach(() => schalterLeserSetzen(null));

describe("HF6 ① les clés", () => {
  it("les noms des clés", () => {
    expect(TP_BASIS).toBe("ui:teamdispo_premium_basis");
    expect(TP_MENUES).toEqual({ postfach: "ui:teamdispo_premium_postfach", chats: "ui:teamdispo_premium_chats",
      meldungen: "ui:teamdispo_premium_meldungen", aufgaben: "ui:teamdispo_premium_aufgaben",
      antraege: "ui:teamdispo_premium_antraege", anforderung: "ui:teamdispo_premium_anforderung" });
  });
  it("AUS (carte vide, aucun lecteur, « aus », « ein ») : aucun attribut", () => {
    schalterLeserSetzen(null); expect(teamPremiumAttribute()).toEqual({});
    for (const v of [undefined, "aus", "ein"]) { karte(v ? { [TP_BASIS]: v, [TP_MENUES.postfach]: v } : {}); expect(teamPremiumAttribute()).toEqual({}); }
  });
  it("une clé de menu sans la clé basis ne fait rien", () => {
    karte({ [TP_MENUES.postfach]: "an", [TP_MENUES.antraege]: "an" });
    expect(teamPremiumAttribute()).toEqual({});
  });
  it("basis seule : data-tp-basis ; basis + Postfach : les deux", () => {
    karte({ [TP_BASIS]: "an" }); expect(teamPremiumAttribute()).toEqual({ "data-tp-basis": "" });
    karte({ [TP_BASIS]: "an", [TP_MENUES.postfach]: "an" }); expect(teamPremiumAttribute()).toEqual({ "data-tp-basis": "", "data-tp-postfach": "" });
  });
  it("un lecteur en échec = AUS", () => {
    schalterLeserSetzen(() => { throw new Error("carte"); });
    expect(teamPremiumAttribute()).toEqual({});
  });
});

const ohneKommentare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const regeln = () => {
  const out = []; const t = ohneKommentare(CSS); const re = /([^{}]+)\{([^{}]*)\}/g; let m;
  while ((m = re.exec(t))) out.push({ sel: m[1].trim(), decl: m[2] });
  return out;
};
const P = "#komm-maquette#komm-maquette#komm-maquette#komm-maquette#komm-maquette#komm-maquette#komm-maquette.teamapp[data-tp-";
const MENUES = ["basis", ...Object.keys(TP_MENUES)];

describe("HF6 ② la feuille teamPremium.css", () => {
  it("a des règles, et aucun @-bloc (pas de @media qui échapperait au préfixe)", () => {
    expect(regeln().length).toBeGreaterThan(20);
    expect(ohneKommentare(CSS)).not.toMatch(/@/);
  });
  it("CHAQUE sélecteur commence par #komm-maquette×7.teamapp[data-tp-<menu connu>] (ou [data-theme=dark] devant)", () => {
    const falsch = [];
    for (const r of regeln()) for (const s of r.sel.split(/,(?![^(]*\))/).map((x) => x.trim())) {
      const rest = s.startsWith("[data-theme=dark] ") ? s.slice("[data-theme=dark] ".length) : s;
      const m = rest.startsWith(P) && rest.slice(P.length).match(/^([a-z]+)\]/);
      if (!m || !MENUES.includes(m[1])) falsch.push(s);
    }
    expect(falsch).toEqual([]);
  });
  it("chaque règle de MENU est scopée à SA vue active (:has du bouton du #rail en aria-current) — une clé ne touche que son menu", () => {
    const VUE = {
      postfach: ':has(#rail [data-anker="team.rail.post"][aria-current="true"])',
      chats: ':has(#rail [data-anker="team.rail.chats"][aria-current="true"])',
      meldungen: ':has(#rail [data-anker="team.rail.bell"][aria-current="true"])',
      aufgaben: ':has(#rail [data-anker="team.rail.aufg"][aria-current="true"])',
      antraege: ':has(#rail [data-anker="team.rail.antr"][aria-current="true"])',
      anforderung: ':has(#rail :is([data-anker="team.rail.outbox"],[data-anker="team.rail.anfr"])[aria-current="true"])',
    };
    const falsch = []; let n = 0;
    for (const r of regeln()) for (const s of r.sel.split(/,(?![^(]*\))/).map((x) => x.trim())) {
      const m = s.match(/\[data-tp-([a-z]+)\]/); if (!m || m[1] === "basis" || !VUE[m[1]]) continue;
      n++; if (!s.includes(`[data-tp-${m[1]}]${VUE[m[1]]}`)) falsch.push(s);
    }
    expect(n).toBeGreaterThan(60);
    expect(falsch).toEqual([]);
  });
  it("CSS de présentation seulement : ni content, ni display:none, ni visibility, ni order", () => {
    for (const r of regeln()) expect(r.decl, r.sel).not.toMatch(/(^|;)\s*(content|visibility|order)\s*:|display\s*:\s*none/);
  });
  it("les jetons de la maison, en clair ET en sombre", () => {
    expect(CSS).toMatch(/--tp-ink:var\(--tinte\)/);
    expect(CSS).toMatch(/\[data-theme=dark\] #komm-maquette[^{]*\[data-tp-basis\]\{--tp-badge-bg/);
    expect(CSS).toMatch(/\[data-theme=dark\] #komm-maquette[^{]*\[data-tp-postfach\][^{]* \.row\.pf-t \.av\.km-abt/);
  });
});

describe("HF6 ③ le branchement", () => {
  it("KommTeam.jsx importe la feuille et pose les attributs sur la racine #komm-maquette", () => {
    expect(TEAM).toMatch(/import "\.\/kommRahmen\.css"; import "\.\/teamPremium\.css"; import \{ teamPremiumAttribute \} from "\.\/teamPremium\.js";/);
    expect(TEAM).toMatch(/<div className="teamapp" id="komm-maquette" ref=\{rahmen\} data-anker="team\.chat" \{\.\.\.teamPremiumAttribute\(\)\} /);
  });
});
