// 25.12.2026 · « FRAG WILY » DANS TEAM DU BUREAU — BANC (clé team:wily_buero_1225).
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { BERUF } from "../../../lib/assistent/lesart.js";
import { istBekannt } from "../../../lib/ki/beispiele1224.js";
import { HAUS_LISTE } from "../../planspielFassung/direkt/form/hausListe.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import AssistentFrage from "../../assistent/components/AssistentFrage.jsx";
import { WILY_BUERO_SCHALTER, WILY_FADEN_SCHALTER, wilyBueroAn, wilyFadenAn } from "../schalter.js";
import { BUERO_PROFILE, bueroFragen } from "../buero/fragen.js";
import { gastMelden, platz, platzAbo, platzGeben, wilyDa } from "../buero/platz.js";
import { endroitsFuer, HAUS, linksFuer, MOTOR_JE_PROFIL } from "../buero/metier.js";
import { halterFuer } from "../buero/gespraech.js";
import { zielDer } from "../buero/ziel.js";
import { WilyZeile, wilyPasst } from "../buero/WilyZeile.jsx";
import WilyFaden from "../WilyFaden.jsx";

afterEach(() => schalterLeserSetzen(null));
const quelle = (f) => fs.readFileSync(new URL(f, import.meta.url), "utf8"), mal = (t, s) => t.split(s).length - 1;

it("la clé : absente, autre valeur, illisible = AUS ; « an » = AN ; elle n'allume pas celle du Mitarbeiter", () => {
  for (const k of [null, () => ({}), () => ({ [WILY_BUERO_SCHALTER]: true }), () => ({ [WILY_FADEN_SCHALTER]: "an" }), () => { throw new Error("x"); }]) { schalterLeserSetzen(k); expect(wilyBueroAn()).toBe(false); }
  schalterLeserSetzen(() => ({ [WILY_BUERO_SCHALTER]: "an" })); expect(wilyBueroAn()).toBe(true); expect(wilyFadenAn()).toBe(false);
});

describe("les questions", () => {
  it("chaque profil du bureau a les siennes, quatre, sans doublon", () => {
    expect([...BUERO_PROFILE].sort()).toEqual(Object.keys(BERUF).filter(Boolean).sort());
    for (const d of BUERO_PROFILE) { const l = bueroFragen(d); expect(l.length, d).toBe(4); expect(new Set(l.map((x) => x.id)).size, d).toBe(4); }
  });
  it("chacune est une phrase que Wily connaît pour CE profil, et son dessin existe", () => {
    for (const d of BUERO_PROFILE) for (const f of bueroFragen(d)) { expect(istBekannt(f.satz, { drole: d }), `${d}: ${f.satz}`).toBe(true); expect(r(h(LinienIcon, { name: f.icon })), f.icon).toMatch(/<(path|circle|rect|line|polyline|g)/); }
  }, 60000);
});

describe("le lien vers la ville", () => {
  it("la maison dont parle la question ; rien de sûr : la ville sans but", () => {
    const z = (frage, text = "") => (zielDer({ frage, text }) || {}).haus || null;
    expect(z("Welche Leistungsnachweise fehlen?")).toBe("berichte"); expect(z("Welche Tankbelege fehlen?")).toBe("kraftstoff"); expect(z("Welche Betten sind frei?")).toBe("unterkunft");
    expect(z("Wer hat noch keine Fahrt für morgen?")).toBe("fahrgemeinschaft"); expect(z("Welche Fahrzeuge sind morgen frei?")).toBe("fuhrpark"); expect(z("Welche Anträge sind offen?")).toBe("antraege");
    expect(z("Wer kann morgen einspringen?")).toBe("wochenplan"); expect(z("Welche Nachweise laufen demnächst ab?")).toBe("verwaltung"); expect(z("Was gibt es Neues?")).toBeNull(); expect(zielDer(null)).toBeNull();
    for (const d of BUERO_PROFILE) for (const f of bueroFragen(d)) { const x = zielDer({ frage: f.satz }); if (x) expect(HAUS_LISTE[x.haus], f.satz).toBeTruthy(); }
  });
});

describe("la rencontre de Team et de Wily", () => {
  it("sans Wily (profil sans la vue, clé éteinte) : rien ; la place se rend quand le chat se ferme", () => {
    let n = 0; const ab = platzAbo(() => { n += 1; }); expect(wilyDa()).toBe(false);
    const weg = gastMelden(); expect(wilyDa()).toBe(true); const el = {}, zu = () => {}; platzGeben(el, zu); expect(platz()).toMatchObject({ knoten: el, zurueck: zu }); const m = n; platzGeben(el, zu); expect(n).toBe(m);
    platzGeben(null); expect(platz()).toMatchObject({ knoten: null, zurueck: null }); weg(); expect(wilyDa()).toBe(false); ab();
  });
  it("la ligne : son nom, sa phrase, aucun compteur ; la recherche la trouve", () => {
    const t = r(h(WilyZeile, { onOeffnen() {} })); expect(t).toContain("Frag Wily"); expect(t).toContain("Dein Assistent aus dem Cockpit"); expect(t).not.toContain("badge");
    expect([wilyPasst(""), wilyPasst("wily"), wilyPasst("Assist"), wilyPasst("Zwilling"), wilyPasst("Rechnung")]).toEqual([true, true, true, true, false]);
  });
});

describe("le chat", () => {
  const wily = { Feld: AssistentFrage, sprache: "de", kontext: { drole: "einsatzleiter", person: { name: "Bruno Probe", maId: "" } }, welt: () => ({}), tueren: { gehZu() {} } };
  const buero = { unter: BERUF.einsatzleiter, wer: "Ich bin Wily.", fragen: bueroFragen("einsatzleiter"), stadt: h("i", { id: "stadt" }), stadtKnopf: () => h("i", { id: "knopf" }) };
  it("au bureau : son métier, ses questions, ses deux liens ; chez le Mitarbeiter : le chat d'hier", () => {
    const b = r(h(WilyFaden, { wily, name: "Bruno Probe", onZurueck() {}, buero })), m = r(h(WilyFaden, { wily, name: "Bruno Probe", onZurueck() {} }));
    expect(b.replace(/<[^>]+>/g, "")).toContain(BERUF.einsatzleiter); expect(b).toContain('id="stadt"'); expect(b).toContain('id="knopf"'); expect(b).not.toContain("Wo ist mein Treffpunkt?"); for (const f of buero.fragen) expect(b).toContain(f.satz);
    expect(m).toContain("Wo ist mein Treffpunkt?"); expect(m).toContain("aus dem Cockpit"); expect(m).not.toContain('id="stadt"');
  });
});

it("le montage : une fois dans App.jsx, à côté du tiroir, seulement sur Team et sous la clé ; une ligne et une place dans KommTeam", () => {
  const app = quelle("../../../legacy/App.jsx"), team = quelle("../../dispoteam/komm/KommTeam.jsx");
  expect(mal(app, '{view==="showroom"&&<WilyGast wily={wily}/>}')).toBe(1); expect(mal(app, "<WilyGast")).toBe(1);
  expect(quelle("../buero/WilyGast.jsx")).toContain("wilyBueroAn() ? <Gast"); expect(mal(team, "<WilyZeile ")).toBe(1); expect(mal(team, "<WilyPlatz ")).toBe(1);
  expect(quelle("../buero/WilyGast.jsx")).toMatch(/faul\(\(\) => import\("\.\/WilyBuero\.jsx"\)\)/);
});

describe("la table de travail, les liens et le fil gardé (CSS-BUERO)", () => {
  const an = { mein: true, stadt: true }, antwort = (text, mehr = {}) => ({ id: "a1", text, f: { art: "antwort", ...mehr } });
  it("chaque profil a trois vues du Zwilling, toutes différentes et toutes vraies ; sans la ville : seulement « Mein Zwilling » ; éteint : rien", () => {
    expect(Object.keys(MOTOR_JE_PROFIL).sort()).toEqual([...BUERO_PROFILE].sort());
    for (const d of BUERO_PROFILE) { const l = linksFuer(d, an); expect(l.map((x) => x.id).slice(0, 2), d).toEqual(["mein", "stadt"]); expect(new Set(l.map((x) => x.wort)).size, d).toBe(5); }
    expect(linksFuer("lohn", { mein: true, stadt: false }).map((x) => x.id)).toEqual(["mein"]); expect(linksFuer("lohn", { mein: false, stadt: true })).toEqual([]);
  });
  it("sous une réponse : l'endroit dont elle parle ; une question en cours, un ordre, une réponse qui a déjà son bouton : rien", () => {
    expect(endroitsFuer(antwort("Bei 1 Fahrzeug läuft der TÜV bald ab."), "fuhrpark", an).map((x) => x.id)).toEqual(["haus-fuhrpark", "motor-5"]);
    for (const x of [null, { ...antwort("Fahrzeug"), denkt: true }, { ...antwort("Fahrzeug"), befehl: {} }, antwort("Fahrzeug", { gesten: [{ art: "zwilling" }] })]) expect(endroitsFuer(x, "fuhrpark", an)).toEqual([]);
    expect(endroitsFuer(antwort("Fahrzeug"), "fuhrpark", { mein: true, stadt: false })).toEqual([]); for (const [id] of HAUS) expect(HAUS_LISTE[id], id).toBeTruthy();
  });
  it("le fil reste pour ce compte ; un autre compte commence à vide", () => {
    const a = halterFuer("k1"); let n = 0; const ab = a.hoere(() => { n += 1; }); a.setze([{ id: "a1" }]); expect(halterFuer("k1").faden()).toEqual([{ id: "a1" }]); expect(n).toBe(1); ab(); expect(halterFuer("k2").faden()).toEqual([]);
  });
  it("Smart et les Aufträge sont les pièces de l'app, montées telles quelles : rien de copié, rien d'écrit ici", () => {
    const w = quelle("../buero/Werkbank.jsx"); expect(w).toContain('import("../../wilyPlattform1224/SmartReiter.jsx")'); expect(w).toContain('import("../../wilyPlattform1224/AuftraegeReiter.jsx")'); expect(w).toContain("ctxBauen({"); expect(w).not.toMatch(/supabase|\.rpc\(|repository\.[a-z]+\(/i);
  });
  it("une question déjà répondue ne quitte plus l'accueil ; le fil qui revient s'ouvre sur la conversation, avec le chemin vers l'accueil", () => {
    const buero = { unter: BERUF.lohn, fragen: bueroFragen("lohn"), stelle: { current: null }, stadt: null, stadtKnopf: () => null, leiste: () => h("i", { id: "leiste" }) }, wily = { Feld: AssistentFrage, sprache: "de", kontext: { drole: "lohn" }, welt: () => ({}), tueren: { gehZu() {} } };
    const zu = r(h(WilyFaden, { wily, onZurueck() {}, buero })), auf = r(h(WilyFaden, { wily, onZurueck() {}, buero: { ...buero, weiter: true, bekannt: "a1" } }));
    expect(zu).toContain('data-wtm="start"'); expect(zu).not.toContain('id="leiste"'); expect(auf).toContain('data-wtm="gespraech"'); expect(auf).toContain('id="leiste"');
  });
});

it("die Zeile in der Liste folgt der letzten Antwort : wer sie zeigt, erfährt jeden Eintrag (26.12.2026)", async () => {
  const G = await import("../../../lib/assistent/gedaechtnis.js"), m = new Map(), sp = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: (k) => { m.delete(k); } };
  let n = 0; const ab = G.verlaufAbo(() => { n++; }), vor = G.verlaufStand();
  G.verlaufMerken(sp, G.verlaufEintrag({ text: "Was wartet?", saetze: [{ text: "Autopilot: 8 Aufträge warten auf ein Ja." }] })); expect([n, G.verlaufStand() - vor]).toEqual([1, 1]);
  G.verlaufLeeren(sp); expect(n).toBe(2); ab(); G.verlaufLeeren(sp); expect(n).toBe(2);
});
