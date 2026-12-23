// ============================================================
//  M3 · 08.12.2026 · audit modC — « Einzelne Personen » (RechteJeKonto) :
//  ce que l'écran PROPOSE doit être ce que le serveur ACCEPTE
//  (rechte_je_konto_geben, migration 20261113432720).
//   ① son propre compte : le serveur refuse (42501) → le Haken ne s'offre pas ;
//   ② une fin passée : le serveur refuse (22023) → elle ne part pas, le champ
//      porte `min` = aujourd'hui à Berlin ; la fin « jour J » = 23:59:59 Berlin ;
//   ③ un compte désactivé : le serveur n'applique pas la ligne → l'écran le dit (donner à l'avance reste possible) ;
//   ④ les dates affichées : le jour de Berlin, pas celui du poste ;
//   ⑤ un double appui ne part qu'une fois.
//  CAS INVENTÉS.
// ============================================================
import { describe, it, expect, afterEach, afterAll, vi } from "vitest";
import { createElement, Children, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import RechteJeKonto from "../RechteJeKonto.jsx";
import { jeKontoBisIso, jeKontoBisMin } from "../jeKontoBis.js";
import { setJeKontoSchalterLeser, JE_KONTO_SCHALTER } from "../../../lib/rechte.js";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { _readFromFuerBank, readFromKarte } from "../../../data/backendFlag.js";
import { berlinTag } from "../../../lib/dates.js";
vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-10T10:00:00+01:00") }); afterAll(() => vi.useRealTimers());   // C2-JAHRESWECHSEL 23.12 : les dates de ce banc sont de 2026 — l'horloge aussi, sinon il devient rouge au 01.01.2027

const RECHT = "baustellen.adresse_bearbeiten";
const ICH = "00000000-0000-4000-8000-0000000000d4";
const K = "00000000-0000-4000-8000-0000000000a1";
const KONTEN = [{ id: ICH, email: "leitung@firma.test", drole: "einsatzleiter", aktiv: true },
  { id: K, email: "kraft1@firma.test", drole: "kraftstoff", aktiv: true },
  { id: "00000000-0000-4000-8000-0000000000e5", email: "alt@firma.test", drole: "kraftstoff", aktiv: false }];

// Revue modC : le poste du banc est mis HORS de Berlin (UTC), pour que le défaut de fuseau sorte rouge
// sur la base même sur une machine réglée en CET ; rendu à la fin (pool « forks » : ce processus seul).
const TZ_AVANT = process.env.TZ;
process.env.TZ = "UTC";
afterAll(() => { if (TZ_AVANT === undefined) delete process.env.TZ; else process.env.TZ = TZ_AVANT; });
afterEach(() => { setRechteZeilen(null); _readFromFuerBank(null); setJeKontoSchalterLeser(null); });
const ein = () => { _readFromFuerBank({ [JE_KONTO_SCHALTER]: "ein" }); setJeKontoSchalterLeser(readFromKarte); setRechteZeilen([{ rolle: "administrator", permission: RECHT }]); };
const sammle = (n, aus = []) => { if (Array.isArray(n)) n.forEach((x) => sammle(x, aus)); else if (isValidElement(n)) { aus.push(n); Children.forEach(n.props.children, (c) => sammle(c, aus)); } return aus; };
function baum(props) { let b = null; const H = () => { b = RechteJeKonto(props); return null; }; renderToStaticMarkup(createElement(H)); return sammle(b); }
const haken = (b) => b.find((e) => e.props["data-anker"] === "je-konto." + RECHT);
function fauxSb() {
  const log = [];
  return { log, auth: { getSession: async () => ({ data: { session: { user: { id: ICH } } } }) },
    from: () => { const c = { select: () => c, eq: () => c, then: (ok) => Promise.resolve({ data: [], error: null }).then(ok) }; return c; },
    rpc: async (n, p) => { log.push({ rpc: n, p }); await new Promise((r) => setTimeout(r, 5)); return { data: { ok: true }, error: null }; } };
}

describe("audit modC · RechteJeKonto propose ce que le serveur accepte", () => {
  it("① son propre compte : pas de Haken offert, la raison dite, aucun RPC", async () => {
    ein();
    const sb = fauxSb(), toasts = [];
    const b = baum({ supabase: sb, kontenStart: KONTEN, wahlStart: ICH, ichStart: ICH, toast: (t) => toasts.push(t), melden: () => {} });
    expect(haken(b).props.disabled).toBe(true);
    expect(b.some((e) => e.props["data-anker"] === "rechte.je-konto.selbst")).toBe(true);
    await haken(b).props.onChange({ target: { checked: true } });
    expect(sb.log).toEqual([]);
    // une autre personne : offert comme avant
    expect(haken(baum({ supabase: sb, kontenStart: KONTEN, wahlStart: K, ichStart: ICH })).props.disabled).toBe(false);
  });

  it("② la fin : min = aujourd'hui à Berlin, jour J = 23:59:59 Berlin, jamais une fin passée", () => {
    ein();
    const b = baum({ kontenStart: KONTEN, wahlStart: K, ichStart: ICH });
    const feld = b.find((e) => e.props["data-anker"] === "je-konto.bis." + RECHT);
    expect(feld.props.min).toBe(berlinTag(new Date()));
    const jetzt = new Date("2026-12-08T23:30:00Z");   // à Berlin : le 09.12, 00:30
    expect(jeKontoBisMin(jetzt)).toBe("2026-12-09");
    expect(jeKontoBisIso("2026-12-08", jetzt).fehler).toMatch(/Vergangenheit/);
    expect(jeKontoBisIso("2026-12-09", jetzt)).toEqual({ iso: "2026-12-09T22:59:59.000Z" });
    expect(jeKontoBisIso("2026-07-01", new Date("2026-06-30T12:00:00Z"))).toEqual({ iso: "2026-07-01T21:59:59.000Z" });   // heure d'été
    expect(jeKontoBisIso("", jetzt)).toEqual({ iso: null });
    expect(jeKontoBisIso("2026-02-31", jetzt).fehler).toBeTruthy();
  });

  it("③ un compte désactivé : l'écran dit que le droit ne s'applique pas encore ; le donner à l'avance reste possible (le serveur l'accepte)", () => {
    ein();
    const b = baum({ kontenStart: KONTEN, wahlStart: KONTEN[2].id, ichStart: ICH });
    expect(b.some((e) => e.props["data-anker"] === "rechte.je-konto.deaktiviert")).toBe(true);
    expect(haken(b).props.disabled).toBe(false);
    expect(b.some((e) => e.props["data-anker"] === "je-konto.bis." + RECHT)).toBe(true);
    // une ligne active : on peut toujours la finir
    const b2 = baum({ kontenStart: KONTEN, wahlStart: KONTEN[2].id, ichStart: ICH, zeilenStart: [{ konto: KONTEN[2].id, recht: RECHT, gegeben_am: "2026-11-12T10:00:00Z", bis: null }] });
    expect(haken(b2).props).toMatchObject({ checked: true, disabled: false });
  });

  it("④ les dates : le jour de Berlin", () => {
    ein();
    const html = renderToStaticMarkup(createElement(RechteJeKonto, { kontenStart: KONTEN, wahlStart: K, ichStart: ICH,
      zeilenStart: [{ konto: K, recht: RECHT, gegeben_am: "2026-11-12T23:30:00Z", bis: "2026-12-31T22:59:59Z", grund: null }] }));
    expect(html).toContain("Freigegeben seit 13.11.2026");
    expect(html).toContain("bis 31.12.2026");
  });

  it("⑤ un double appui ne donne qu'une fois", async () => {
    ein();
    const sb = fauxSb();
    const b = baum({ supabase: sb, kontenStart: KONTEN, wahlStart: K, ichStart: ICH, toast: () => {}, melden: () => {} });
    const h = haken(b);
    await Promise.all([h.props.onChange({ target: { checked: true } }), h.props.onChange({ target: { checked: true } })]);
    expect(sb.log.filter((x) => x.rpc === "rechte_je_konto_geben")).toHaveLength(1);
  });
});
