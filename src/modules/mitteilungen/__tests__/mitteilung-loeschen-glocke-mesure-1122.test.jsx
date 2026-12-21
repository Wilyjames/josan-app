// ============================================================
//  22.11.2026 · M8 · paquet C, n°20 (mitteilung-loeschen-glocke) — MESURE J2 sur la prod @fd93c08627.
//
//  Le défaut que visait l'ancienne branche m8/nuit-mitteilung-loeschen-glocke-1121 (@482128f816, jamais posée) :
//  la Disposition écrit à un Mitarbeiter (cloche `mitteilung:<msgId>:ma:<maId>`, mitteilungNotif), puis SUPPRIME
//  son message dans les 30 minutes (🗑 « löschen » de MsgsView) ; le message quitte le fil, la cloche reste chez le
//  Mitarbeiter, avec le texte supprimé, et son clic ouvre un fil où le message n'est plus.
//
//  Ce que la prod montre aujourd'hui :
//   ① l'écran de messages ACTUEL de la Disposition est Team › fil Mitarbeiter (dispoteam/komm/MaFaden.jsx, KOMM-12) :
//     il émet la cloche à l'envoi, mais N'OFFRE AUCUN geste qui retire un message du fil (rendu à plat, chaque
//     geste joué : aucun écrit ne fait disparaître le message ; aucun « löschen » ni 🗑 à l'écran) ;
//   ② l'ancien MsgsView (qui porte encore le 🗑 sans retrait de cloche) n'est plus monté : App.jsx ne le rend que dans
//     le portail `anfrZiel`, dont le setter n'est passé qu'à KommTeam (`anfr`), qui ne l'appelle jamais ;
//   ③ côté Mitarbeiter (Team › Disposition, maTeamB1/DispoFaden.jsx), un message de la Disposition ne se supprime pas
//     (darfAendern exige from:"ma") — la cloche se solde à la lecture (team:dispofaden_glocke_gelesen_1121, n°36).
//  Témoin : le détecteur de ① devient rouge sur un écran qui retire un message (la morsure est jouée ici).
//  Verdict : DÉFAUT ABSENT (le geste qui le produisait n'existe plus sur un écran monté). BANC SEUL. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, vi } from "vitest";
import * as React from "react";
import { readFileSync } from "node:fs";

const GESENDET = [];
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    sendeAlle: async (l) => { GESENDET.push(...l); return { ok: true }; },
    zurueckziehenAlle: async () => ({ entfernt: 0 }),
  },
}));

let MaFaden;
beforeAll(async () => { MaFaden = (await import("../../dispoteam/komm/MaFaden.jsx")).default; });

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

/** Rendu à plat (comme zero-pr-1111/pr-dispo-c-07-ma-faden-senden) : chaque useState rend la valeur posée par le banc. */
function flach(Comp, props, startWerte = {}) {
  const I = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  const alt = I.H; let i = 0;
  const init = (v) => (typeof v === "function" ? v() : v);
  I.H = {
    useState: (v) => { const k = i++; return [k in startWerte ? startWerte[k] : init(v), () => {}]; },
    useReducer: (r, a, f) => [f ? f(a) : a, () => {}],
    useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }),
    useEffect: () => {}, useLayoutEffect: () => {}, useInsertionEffect: () => {},
    useContext: (c) => c._currentValue, useId: () => ":r0:", useDebugValue: () => {},
    useSyncExternalStore: (s, g) => g(), useTransition: () => [false, (f) => f()], useDeferredValue: (v) => v,
  };
  try { return Comp(props); } finally { I.H = alt; }
}
/** Tous les éléments du rendu (les composants enfants ne sont pas déroulés : leurs props suffisent). */
function alle(n, aus = []) {
  if (Array.isArray(n)) { n.forEach((x) => alle(x, aus)); return aus; }
  if (!n || typeof n !== "object" || !n.props) return aus;
  aus.push(n);
  alle(React.Children.toArray(n.props.children), aus);
  return aus;
}
/** Tout le texte visible ou annoncé (enfants texte, aria-label, title, placeholder). */
function texte(baum) {
  const t = [];
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (typeof n === "string" || typeof n === "number") return t.push(String(n));
    if (!n || typeof n !== "object" || !n.props) return;
    for (const k of ["aria-label", "title", "placeholder"]) if (typeof n.props[k] === "string") t.push(n.props[k]);
    walk(n.props.children);
  };
  walk(baum);
  return t.join(" | ");
}
const ev = () => ({ preventDefault() {}, stopPropagation() {}, key: "x", shiftKey: false, nativeEvent: {}, target: { value: "" } });

/** Joue CHAQUE geste (onClick, onSubmit, onKeyDown…) du rendu et rejoue chaque écriture sur `start` : rend les listes écrites. */
async function jedeGeste(baum, setMsgs, start) {
  const geschrieben = [];
  for (const n of alle(baum)) {
    for (const [k, f] of Object.entries(n.props)) {
      if (!/^on[A-Z]/.test(k) || typeof f !== "function" || k === "onChange") continue;
      try { await f(ev()); } catch { /* un geste qui lève n'écrit rien */ }
    }
  }
  for (const [v] of setMsgs.mock.calls) geschrieben.push(typeof v === "function" ? v(start.slice()) : v);
  return geschrieben;
}

const MA = { id: "ma-20", name: "Probe Zwanzig" };
const JETZT = new Date();
const DISPO_MSG = { id: "m-20", maId: MA.id, name: MA.name, from: "dispo", von: "Disponent (erfunden)", topic: "allgemein",
  text: "Morgen 6 Uhr Abfahrt (erfunden)", ts: new Date(JETZT - 60000).toISOString(), rd: true, rm: false };

describe("n°20 · mesure J2 · ① l'écran actuel de la Disposition (Team › fil Mitarbeiter) ne retire aucun message", () => {
  it("l'envoi pose bien la cloche du Mitarbeiter (le point de départ du défaut existe)", async () => {
    GESENDET.length = 0;
    const setMsgs = vi.fn(async () => true);
    const baum = flach(MaFaden, { ma: MA, msgs: [], setMsgs, themen: ["allgemein"], von: "Disponent (erfunden)" }, { 1: "Hallo (erfunden)" });
    alle(baum).find((n) => n.type === "form").props.onSubmit(ev());
    await vi.waitFor(() => expect(GESENDET).toHaveLength(1));
    expect(GESENDET[0].id).toMatch(/^mitteilung:.+:ma:ma-20$/);
  });

  it("un message frais de CETTE Disposition (1 min) : aucun « löschen », aucun 🗑 à l'écran", () => {
    const baum = flach(MaFaden, { ma: MA, msgs: [DISPO_MSG], setMsgs: vi.fn(), themen: ["allgemein"], von: DISPO_MSG.von });
    const t = texte(baum);
    expect(t).toContain(DISPO_MSG.text);                         // le message est bien rendu
    expect(t).not.toMatch(/lösch|loesch|🗑/i);
    expect(alle(baum).filter((n) => /del|loesch|lösch/i.test(String(n.props["data-a"] || n.props["data-anker"] || "")))).toEqual([]);
  });

  it("chaque geste de l'écran joué : aucune écriture ne fait disparaître le message (saisie vide et pleine)", async () => {
    for (const start of [{}, { 1: "Text (erfunden)" }]) {
      const setMsgs = vi.fn(async () => true);
      const baum = flach(MaFaden, { ma: MA, msgs: [DISPO_MSG], setMsgs, themen: ["allgemein"], von: DISPO_MSG.von }, start);
      const listen = await jedeGeste(baum, setMsgs, [DISPO_MSG]);
      for (const l of listen) expect(l.some((x) => x && x.id === DISPO_MSG.id)).toBe(true);
    }
  });

  it("témoin (morsure) : le même détecteur devient ROUGE sur un écran qui retire le message", async () => {
    const setMsgs = vi.fn(async () => true);
    const boese = React.createElement("div", null,
      React.createElement("button", { type: "button", onClick: () => setMsgs((p) => p.filter((x) => x.id !== DISPO_MSG.id)) }, "🗑 löschen"));
    const listen = await jedeGeste(boese, setMsgs, [DISPO_MSG]);
    expect(listen.some((l) => !l.some((x) => x.id === DISPO_MSG.id))).toBe(true);
    expect(texte(boese)).toMatch(/lösch/);
  });

  it("Team ne passe aucun geste de suppression au fil Mitarbeiter (onLoeschen : Ganzes Team, Alle, groupes seulement)", () => {
    const k = lies("../../dispoteam/komm/KommTeam.jsx");
    const zeile = k.split("\n").find((l) => l.includes("<MaFaden "));
    expect(zeile, "le montage de MaFaden").toBeTruthy();
    expect(zeile).not.toMatch(/loesch|lösch|entfern|zurueckzieh/i);
    expect(lies("../../dispoteam/komm/MaFaden.jsx")).not.toMatch(/filter\(\(?x\)?\s*=>\s*x\.id\s*!==|lösch|loesch/i);
  });
});

describe("n°20 · mesure J2 · ② l'ancien MsgsView (🗑 sans retrait de cloche) n'est plus monté", () => {
  const app = lies("../../../legacy/App.jsx");

  it("MsgsView garde son 🗑 d'avant (sans cloche) — c'est le code de l'ancien défaut", () => {
    const z = lies("../MsgsView.jsx").split("\n").find((l) => l.includes('tt("Diese Nachricht löschen?")'));
    expect(z).toMatch(/setMsgs\(p=>\(p\|\|\[\]\)\.filter\(x=>x\.id!==m\.id\)\)/);
    expect(z).not.toMatch(/zurueckzieh|Glocke/);
  });

  it("App.jsx ne rend <MsgsView qu'une fois, DANS le portail anfrZiel", () => {
    const zeilen = app.split("\n").map((l, i) => [i, l]).filter(([, l]) => l.includes("<MsgsView "));
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0][1]).toMatch(/<\/div>,anfrZiel\)\}/);
  });

  it("anfrZiel n'est posé par personne : son setter ne va qu'à KommTeam (`anfr`), qui ne l'appelle ni ne le pose en ref", () => {
    const setterNutzung = app.split("\n").filter((l) => l.includes("setAnfrZiel")).flatMap((l) => l.match(/.{0,12}setAnfrZiel.{0,3}/g));
    expect(setterNutzung.filter((s) => !/\[anfrZiel,setAnfrZiel\]=u|anfr=\{setAnfrZiel\}/.test(s))).toEqual([]);
    const k = lies("../../dispoteam/komm/KommTeam.jsx");
    expect(k).not.toMatch(/\banfr\s*\(|ref=\{anfr\}|anfr\.current|anfr=\{anfr\}/);
    const nutzung = k.match(/(?<!["'])\banfr\b(?!["'])/g) || [];
    expect(nutzung.length).toBe(2);                              // la déstructuration `anfr = null` et le test `anfrAuf && anfr`
  });
});

describe("n°20 · mesure J2 · ③ côté Mitarbeiter, un message de la Disposition ne se supprime pas", () => {
  it("darfAendern / loeschen refusent un message from:\"dispo\", même frais", async () => {
    const { darfAendern, loeschen } = await import("../../maTeamB1/dispoFaden.js");
    expect(darfAendern(DISPO_MSG, JETZT)).toBe(false);
    const r = loeschen([DISPO_MSG], DISPO_MSG.id, JETZT);
    expect(r.ok).toBe(false);
    expect(r.msgs).toEqual([DISPO_MSG]);
  });
});
