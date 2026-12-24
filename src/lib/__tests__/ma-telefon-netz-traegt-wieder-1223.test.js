// MA-TELEFON 23.12.2026 — réseau annoncé mais mort, puis revenu sans « online » : cloche, « vor Ort » et photo de profil doivent partir quand même.
import { it, expect, beforeEach, afterEach } from "vitest";
import { netzTraegtWieder, wasWartet } from "../netzTraegtWieder.js";
let m, netz, signale, fragen, fenster, w;
const lager = { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => m.get(k) ?? null };
beforeEach(() => { m = new Map(); netz = false; signale = 0; fragen = 0; const e = new EventTarget(); e.addEventListener("online", () => { signale++; });
  fenster = { navigator: { onLine: true }, document: { visibilityState: "visible" }, storage: { aenderungenSeit: async () => { fragen++; if (!netz) throw new TypeError("Failed to fetch"); return []; } }, dispatchEvent: (x) => e.dispatchEvent(x) };
  w = netzTraegtWieder({ fenster, lager, takt: 1e9, frist: 50 }); });
afterEach(() => w.ab());
it("rien n'attend : aucune demande, aucun signal", async () => { netz = true; m.set("josan.glocke.warteschlange", "[]"); await w.tour(); expect([fragen, signale]).toEqual([0, 0]); });
it("une cloche, un « vor Ort » ou une photo attend : dès que le réseau porte, un signal, un seul", async () => {
  for (const k of ["josan.glocke.warteschlange", "josan:ma:status_wartet", "josan:profil:warten:u1", "material:rueckgaben:ausstand:u1", "bautagebuch:ausstehend"]) { m.clear(); netz = false; signale = 0; await w.tour(); m.set(k, '[{"id":1}]');
    await w.tour(); await w.tour(); expect(signale, k).toBe(0); netz = true; await w.tour(); expect(signale, k).toBe(1); await w.tour(); await w.tour(); expect(signale, k).toBe(1); }
});
it("un geste refusé reste sans faire tourner l'app ; un nouveau geste, ou une nouvelle panne, redonne un signal", async () => {
  netz = true; m.set("josan:profil:warten:u1", '[{"id":"foto","fehler":"nein"}]'); await w.tour(); await w.tour(); expect([signale, fragen]).toEqual([1, 1]);
  m.set("josan:ma:status_wartet", '[{"ref":"a"}]'); await w.tour(); expect(signale).toBe(2);
});
it("hors ligne, onglet caché ou demande sans réponse : pas de signal", async () => {
  netz = true; m.set("josan:ma:status_wartet", "[1]"); fenster.navigator.onLine = false; await w.tour(); fenster.navigator.onLine = true; fenster.document.visibilityState = "hidden"; await w.tour(); expect(fragen).toBe(0);
  fenster.document.visibilityState = "visible"; fenster.storage.aenderungenSeit = () => new Promise(() => {}); await w.tour(); expect(signale).toBe(0);
});
it("les autres clés de l'appareil ne comptent pas", () => { m.set("josan:sonst", "[1]"); m.set("fremd:warten:x", "[1]"); expect(wasWartet(lager)).toBe(""); });
it("J3 (24.12) : la lecture passe, la réponse de l'écriture se perd — le même contenu est réessayé après 1, 2, 4 … puis 15 minutes, et s'arrête une fois parti", async () => {
  let zeit = 0; const min = 60000; w.ab(); w = netzTraegtWieder({ fenster, lager, takt: 1e9, frist: 50, jetzt: () => zeit });
  netz = true; m.set("josan:ma:status_wartet", '[{"ref":"a","status":"feierabend"}]'); const wann = [];
  for (; zeit <= 62 * min; zeit += 15000) { const v = signale; await w.tour(); if (signale > v) wann.push(zeit / min); }
  expect(wann).toEqual([0, 1, 3, 7, 15, 30, 45, 60]);
  m.set("josan:ma:status_wartet", "[]"); const v = signale; for (let i = 0; i < 80; i++) { zeit += 15000; await w.tour(); } expect(signale).toBe(v);
});
