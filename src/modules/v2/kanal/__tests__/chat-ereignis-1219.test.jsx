// ============================================================
//  V2 · F16 (compte 2, 19.12.2026) — BANC « canal chat → événement V2 » (concept 12.1, concept 12.2 ; audit L5).
//  Clé zwilling:chat_ereignis_1219. Monde INVENTÉ (aucune donnée réelle).
//   ① un message « Problem » d'une Baustelle → UN événement `chat_problem` / `baustelle` / hachage / jour ;
//      JAMAIS le texte du message (ni copie, ni extrait), ni nom de personne, ni nom de Baustelle
//   ② « ohne Schicht » → rien (rien n'est deviné) ; plusieurs messages d'une Baustelle → un seul ; le dernier jour gagne
//   ③ AN : la MÊME porte zwilling_ereignis_melden, avec la forme attendue par le serveur
//   ④ clé AUS = app identique : aucun appel, rien n'est bâti, le rendu est le même ; useC2Quellen rend le même objet
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});

import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { problemGemeldetQuelle } from "../../../zwillingRegler/q2/chatProblem.js";
import { _bruckeZuruecksetzen } from "../../../zwillingZustand/assistenten.js";
import { _einmalZuruecksetzen } from "../einmal.js";   // C2-RELECTURE : la porte « une fois » vit dans v2/kanal/einmal.js (sans la paie)
import {
  CHAT_EREIGNIS_SCHALTER, CHAT_EREIGNIS_ART, CHAT_EREIGNIS_TITEL, chatEreignisAn, chatEreignisse, baustelleRef,
  chatEreignisMelden, useChatEreignisse, _chatEreignisRpcFuerBank,
} from "../chatEreignis.js";

const ZUSTAND = "zwilling:ein_zustand_1213";
const KANARI = "KANARI-Rückenschmerzen-Lager-7";   // le texte libre d'un message : ne doit JAMAIS sortir
const BS = "Baustelle Erfunden Nord";

// une Schicht du plan inventé : chatProblem.js lie le message à la Schicht unique du jour
const probleme = (liste) => liste.map((p, i) => ({
  id: `m${i}`, sid: "", person: p.person || "Person Erfunden", tag: p.tag, zeit: `${p.tag}T07:00:00.000Z`,
  baustelle: p.baustelle ?? BS, schicht: p.ohne ? null : { konvId: `s_50_b1_t${i}`, weekTag: "2026-W50", block: 1, tag: i, uhrzeit: "07:00" },
  grund: p.ohne ? "Problem gemeldet · ohne Schicht" : `Problem gemeldet · ${p.baustelle ?? BS}`,
}));

beforeEach(() => { KARTE.an = new Set(); schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"]))); _bruckeZuruecksetzen(); _einmalZuruecksetzen(); });
afterEach(() => { schalterLeserSetzen(null); _chatEreignisRpcFuerBank(null); });

describe("concept 12.1 / 12.2 · ① ② le message devient un fait, jamais son texte", () => {
  it("un problème d'une Baustelle → un événement chat_problem / baustelle / hachage / jour", () => {
    const e = chatEreignisse(probleme([{ tag: "2026-12-14" }]));
    expect(e).toEqual([{ art: CHAT_EREIGNIS_ART, objektArt: "baustelle", objektRef: baustelleRef(BS), titel: CHAT_EREIGNIS_TITEL, frist: "2026-12-14" }]);
    expect(e[0].objektRef).toMatch(/^[0-9a-f]{16}$/);
    expect(e[0].objektRef).toMatch(/^[A-Za-z0-9_:.#|-]{1,120}$/);   // le motif de la porte
    expect(CHAT_EREIGNIS_ART).toBe("chat_problem");
  });
  it("aucun texte de message, aucun nom de personne ni de Baustelle ne sort (depuis state:msgs réel de la file)", () => {
    const msgs = [{ id: "x1", from: "ma", name: "Person Erfunden", rd: false, topic: "problem", text: KANARI, t: KANARI, ts: Date.parse("2026-12-14T07:00:00Z") }];
    const file = problemGemeldetQuelle(msgs, null);   // sans plan : « ohne Schicht »
    expect(JSON.stringify(file)).not.toContain(KANARI);
    const avecSchicht = (file || []).map((p) => ({ ...p, baustelle: BS, schicht: { konvId: "s", weekTag: "w", block: 1, tag: 0 }, text: KANARI }));
    const s = JSON.stringify(chatEreignisse(avecSchicht));
    expect(s).not.toContain(KANARI);
    expect(s).not.toMatch(/Rücken|Person|Erfunden|Nord/);
  });
  it("« ohne Schicht » ou Baustelle vide → rien ; plusieurs messages d'une Baustelle → un seul, le dernier jour", () => {
    expect(chatEreignisse(probleme([{ tag: "2026-12-14", ohne: true }, { tag: "2026-12-14", baustelle: "  " }]))).toEqual([]);
    const e = chatEreignisse(probleme([{ tag: "2026-12-14" }, { tag: "2026-12-16", baustelle: "baustelle  erfunden nord" }, { tag: "2026-12-15" }, { tag: "2026-12-15", baustelle: "Andere Erfunden" }]));
    expect(e).toHaveLength(2);
    expect(e.find((x) => x.objektRef === baustelleRef(BS)).frist).toBe("2026-12-16");
    expect(chatEreignisse(undefined)).toBeNull();
    expect(chatEreignisse(null)).toBeNull();
  });
});

describe("concept 12.1 · ③ AN : la même porte zwilling_ereignis_melden", () => {
  it("l'appel porte la forme du serveur, sans texte ; une seule émission par Baustelle", async () => {
    KARTE.an = new Set([ZUSTAND, CHAT_EREIGNIS_SCHALTER]);
    const appels = [];
    const rpc = async (name, args) => { appels.push([name, args]); return { id: "ereignis:chat_problem:baustelle:x", profile: [] }; };
    expect(chatEreignisAn()).toBe(true);
    const [e] = chatEreignisse(probleme([{ tag: "2026-12-14" }]));
    await chatEreignisMelden(e, { rpc });
    await chatEreignisMelden(e, { rpc });
    expect(appels).toEqual([["zwilling_ereignis_melden", { p_art: "chat_problem", p_objekt_art: "baustelle", p_objekt_ref: baustelleRef(BS), p_titel: "Problem im Chat", p_frist: "2026-12-14" }]]);
    expect(JSON.stringify(appels)).not.toContain(KANARI);
  });
  it("une erreur de la porte ne lève jamais", async () => {
    KARTE.an = new Set([ZUSTAND, CHAT_EREIGNIS_SCHALTER]);
    const [e] = chatEreignisse(probleme([{ tag: "2026-12-14" }]));
    const res = await chatEreignisMelden(e, { rpc: async () => { throw Object.assign(new Error("x"), { code: "22023" }); } });
    expect(res === null || typeof res === "object").toBe(true);
  });
});

describe("④ clé AUS = app identique", () => {
  it("AUS : aucun appel, même avec l'état unique allumé", async () => {
    KARTE.an = new Set([ZUSTAND]);
    const rpc = vi.fn();
    _chatEreignisRpcFuerBank(rpc);
    expect(chatEreignisAn()).toBe(false);
    const [e] = chatEreignisse(probleme([{ tag: "2026-12-14" }]));
    expect(chatEreignisMelden(e)).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("C2-MUTATION-BANCS (I44) : seule la valeur « an » allume la clé (« aus », « AN », true, 1 : AUS)", () => {
    for (const v of ["aus", "AN", true, 1, "an "]) { schalterLeserSetzen(() => ({ [CHAT_EREIGNIS_SCHALTER]: v })); expect([v, chatEreignisAn()]).toEqual([v, false]); }
    schalterLeserSetzen(() => ({ [CHAT_EREIGNIS_SCHALTER]: "an" })); expect(chatEreignisAn()).toBe(true);
  });
  it("AUS : le crochet ne bâtit rien et le rendu est le même octet pour octet", () => {
    const P = probleme([{ tag: "2026-12-14" }]);
    const Ohne = () => h("div", null, "x");
    const Mit = () => { useChatEreignisse(P); return h("div", null, "x"); };
    expect(r(h(Mit))).toBe(r(h(Ohne)));
  });
  it("useC2Quellen rend le même objet qu'avant (le useMemo), le crochet n'ajoute qu'un effet", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/hooks/useC2Quellen.js"), "utf8");
    expect(src).toContain("const c2W = useSpaeter(() => {");   // Z4 23.12 : useSpaeter = le même useMemo, clé perf:app_start_spaeter_1223 éteinte (lib/start1223/spaeter.js)
    expect(fs.readFileSync(path.join(process.cwd(), "src/lib/start1223/spaeter.js"), "utf8")).toMatch(/useMemo\(/);
    expect(src).toContain("useChatEreignisse(c2W.problemGemeldet); return c2W;");
    expect(src).not.toMatch(/return useMemo\(/);
  });
});
