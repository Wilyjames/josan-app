// Der echte Schirm (Host.jsx) in Chromium: Ein anderes Konto mit demselben Profil bekommt eine neue Bühne. Nur erfundene Angaben.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { buendeln, chromiumOeffnen } from '../../../../__tests__/mod-gemeinsam-1111/_chromium.js'

const EINGANG = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import FassungHost from "src/modules/planspielFassung/host/Host.jsx";
window.__z = { neu: 0, halt: 0 }; window.__konto = "admin";
const porten = { antrieb: () => { window.__z.neu++; return { wecken: async () => {}, tabellen: async () => [], stop: () => { window.__z.halt++; } }; },
  horcher: () => ({ zustand: () => ({ netz: "live" }), stop() {} }), letzteHolen: async () => null, wer: () => window.__konto, mensch: () => ({ name: "", darf: false }) };
function Rahmen() { const [n, setN] = useState(0); window.__neuZeichnen = () => setN(n + 1); return h(FassungHost, { profil: "master", onZu: () => {}, porten }); }
createRoot(document.getElementById("wurzel")).render(h(Rahmen));
`
// die App verlangt eine Adresse beim Start ; diese führt ins Leere: Kein Netz, alle Anschlüsse der Bühne sind Attrappen
const UMGEBUNG = '({ VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bank", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bank" })'
let C, skript
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = (await buendeln(EINGANG)).replace(/(\{\}|import_meta\w*(?:\$\d+)?)\.env\b/g, UMGEBUNG) }, 120000)
afterAll(async () => { if (C && C.browser) await C.browser.close() })

describe('der Schirm und das angemeldete Konto', () => {
  it('dasselbe Konto: nichts beginnt neu ; ein anderes mit demselben Profil: die alte Bühne hält an, eine neue liest von vorn', async (ctx) => {
    if (C.grund) return ctx.skip()
    const p = await C.seite(skript); await p.waitForTimeout(1500); if (p.fehler.length) throw new Error(p.fehler.join(' | ')); await p.waitForSelector('[data-anker="planspiel-fassung.host"]'); const z = async (konto) => { await p.evaluate((k) => { window.__konto = k; window.__neuZeichnen() }, konto); await p.waitForTimeout(80); return p.evaluate(() => window.__z) }
    expect(await z('admin')).toEqual({ neu: 1, halt: 0 }); expect(await z('konto-2')).toEqual({ neu: 2, halt: 1 }); expect(await z('konto-2')).toEqual({ neu: 2, halt: 1 })
  }, 60000)
})
