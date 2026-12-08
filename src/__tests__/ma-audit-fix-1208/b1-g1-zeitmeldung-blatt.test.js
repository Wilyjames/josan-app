// ============================================================
//  ma-audit-fix-1208 · B1 + G1 — les feuilles « Tag nachmelden » / « Reklamieren » (zeitMeldung/ZeitMeldung.jsx).
//   · B1 : le justificatif partait en File BRUT (sans `data`) → la porte jetait « Datei ist leer ». Attendu : prepFile(f, 1400).
//   · G1 : la feuille se fermait (onFertig) même quand la porte refusait. Attendu : seulement sur { ok: true }.
//   · CONFORT 1 (clé ma:audit_fix_1208) : le motif du refus se lit dans la feuille.
//  ROUGE sur c7856fce90, VERT après correctif. Répartiteur de hooks minimal (comme t05). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const schalter = new Set();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));
const prepSpy = vi.fn(async (f, max) => ({ name: f.name, type: "image/jpeg", data: "data:image/jpeg;base64,QQ==", max }));
vi.mock("../../lib/files.js", async (orig) => ({ ...(await orig()), prepFile: (...a) => prepSpy(...a) }));

const { NachmeldenForm, ReklamierenForm } = await import("../../modules/zeitMeldung/ZeitMeldung.jsx");

const R = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
function flach(Comp, props, st) {
  const slots = st.slots || (st.slots = []); let i = 0; const vorher = R.H;
  R.H = { useState: (init) => { const k = i++; if (!(k in slots)) slots[k] = typeof init === "function" ? init() : init; return [slots[k], (v) => { slots[k] = typeof v === "function" ? v(slots[k]) : v; }]; },
    useRef: (init) => { const k = i++; if (!(k in slots)) slots[k] = { current: init }; return slots[k]; },
    useEffect() {}, useMemo: (f) => f(), useCallback: (f) => f, useContext: (c) => c._currentValue };
  try { return Comp(props); } finally { R.H = vorher; }
}
function finde(el, pred) {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const x of el) { const f = finde(x, pred); if (f) return f; } return null; }
  if (el.props && pred(el)) return el;
  return el.props ? finde(el.props.children, pred) : null;
}
const tid = (id) => (e) => e.props["data-testid"] === id;
const r = { id: "e7", site: "BS-1", src: "ist", net: 480 };
beforeEach(() => { schalter.clear(); prepSpy.mockClear(); });

async function reklamieren(onMeldung, { mitDatei = true } = {}) {
  const onFertig = vi.fn(); const st = {}; const props = { r, datumIso: "2026-10-05", monatZu: true, onMeldung, onFertig };
  let el = flach(ReklamierenForm, props, st);
  finde(el, tid("reklamieren-motiv")).props.onChange({ target: { value: "Abgerechnet 6 h, waren 8 h" } });
  el = flach(ReklamierenForm, props, st);
  if (mitDatei) finde(el, tid("reklamieren-datei")).props.ref.current = { files: [{ name: "zettel.jpg", type: "image/jpeg" }] };
  await finde(el, tid("reklamieren-senden")).props.onClick();
  return { onFertig, html: () => renderToStaticMarkup(flach(ReklamierenForm, props, st)) };
}
async function nachmelden(onMeldung) {
  const onFertig = vi.fn(); const st = {}; const props = { heuteIso: "2026-11-09", onMeldung, onFertig };
  let el = flach(NachmeldenForm, props, st);
  for (const [id, v] of [["nachmelden-datum", "2026-10-20"], ["nachmelden-baustelle", "BS-9"], ["nachmelden-stunden", "8"], ["nachmelden-motiv", "Kolonne Süd ausgeholfen"]]) {
    finde(el, tid(id)).props.onChange({ target: { value: v } }); el = flach(NachmeldenForm, props, st);
  }
  await finde(el, tid("nachmelden-senden")).props.onClick();
  return { onFertig, html: () => renderToStaticMarkup(flach(NachmeldenForm, props, st)) };
}

describe("B1 — le justificatif est préparé avant de partir", () => {
  it("prepFile(fichier, 1400) : la porte reçoit { name, type, data }, jamais le File brut", async () => {
    const onMeldung = vi.fn(async () => ({ ok: true }));
    const { onFertig } = await reklamieren(onMeldung);
    expect(prepSpy).toHaveBeenCalledWith(expect.objectContaining({ name: "zettel.jpg" }), 1400);
    expect(onMeldung.mock.calls[0][1].fileAtt).toMatchObject({ name: "zettel.jpg", data: expect.stringMatching(/^data:/) });
    expect(onFertig).toHaveBeenCalledTimes(1);
  });
  it("un fichier illisible (prepFile lève) : rien ne part, la feuille reste et le dit", async () => {
    prepSpy.mockRejectedValueOnce(new Error("Datei zu groß (max. ~2,5 MB)"));
    const onMeldung = vi.fn(async () => ({ ok: true }));
    const { onFertig, html } = await reklamieren(onMeldung);
    expect(onMeldung).not.toHaveBeenCalled(); expect(onFertig).not.toHaveBeenCalled();
    expect(html()).toContain("Datei zu groß");
  });
});

describe("G1 — la feuille ne se ferme que sur un oui de la porte", () => {
  it("Reklamieren : { ok:false } → onFertig n'est pas appelé", async () => {
    const { onFertig } = await reklamieren(vi.fn(async () => ({ ok: false, fehler: "Nicht gespeichert" })), { mitDatei: false });
    expect(onFertig).not.toHaveBeenCalled();
  });
  it("Nachmelden : { ok:false } → onFertig n'est pas appelé ; { ok:true } → appelé une fois", async () => {
    expect((await nachmelden(vi.fn(async () => ({ ok: false })))).onFertig).not.toHaveBeenCalled();
    expect((await nachmelden(vi.fn(async () => ({ ok: true })))).onFertig).toHaveBeenCalledTimes(1);
  });
  it("CONFORT 1 (clé EIN) : le motif du refus se lit dans la feuille ; clé AUS : pas de mot neuf (le toast de la porte reste)", async () => {
    let w = await nachmelden(vi.fn(async () => ({ ok: false, fehler: "Bitte erneut" })));
    expect(w.html()).not.toContain("Bitte erneut");
    schalter.add("ma:audit_fix_1208");
    w = await nachmelden(vi.fn(async () => ({ ok: false, fehler: "Bitte erneut" })));
    expect(w.html()).toContain("Bitte erneut");
    w = await reklamieren(vi.fn(async () => ({ ok: false, fehler: "Konflikt" })), { mitDatei: false });
    expect(w.html()).toContain("Konflikt");
  });
});
