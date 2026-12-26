// ============================================================
//  T01 · ARBEITSUNFALL — le client (feuille du MA, Problem melden, case Krankmeldung, Verbandbuch PDF).
//  Rouge sans le correctif (aucun module, aucune entrée), vert avec.
//   ① AUS : Problem melden et la Krankmeldung à l'identique (pas de ligne « Arbeitsunfall », pas de case)
//   ② EIN : la ligne « Arbeitsunfall / Verletzung » ouvre la feuille ; la déclaration complète part à la RPC
//   ③ un champ manquant est refusé à l'écran, rien ne part ; hors ligne : la saisie reste, le texte le dit
//   ④ cloche (Verwaltung + Einsatzleitung) et Verlauf : RIEN de médical (ni Körperteil, ni Hergang, ni AU)
//   ⑤ la Krankmeldung, case cochée : la Krankmeldung part, PUIS le lien vers SA déclaration
//   ⑥ le Verbandbuch s'exporte en PDF avec toutes ses lignes
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const H = vi.hoisted(() => ({ vals: [], i: 0 }));
const spy = vi.hoisted(() => ({ an: false, rpc: null, sende: null, log: null, save: null }));
vi.mock("react", () => ({
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init }; return H.vals[k]; },
  useEffect: (fn) => { H.i++; fn(); },
  useMemo: (fn) => { H.i++; return fn(); },
  useCallback: (fn) => { H.i++; return fn; },
}));
vi.mock("../../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => k === "ma:arbeitsunfall" && spy.an }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => { const o = await orig(); return { ...o, schalterWertGemerkt: (k) => (k === "netz:nicht_warten_1226" && spy.nichtWarten ? "an" : o.schalterWertGemerkt(k)) }; });
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => spy.rpc(...a) } }));
vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { sende: (...a) => spy.sende(...a) } }));
vi.mock("../../../lib/verlauf.js", () => ({ logEreignis: (...a) => spy.log(...a), ohneWarten: async (x) => x }));
vi.mock("../../../lib/files.js", async () => ({ prepFile: async (f) => ({ ...f, data: "data:image/jpeg;base64,AA" }),
  anhangOderOhneNetz: async (id) => (await spy.save(id)) || { gespeichert: true } }));   /* T44 P65 : le banc peut dire « sans réseau » en rendant { gespeichert: false } */
vi.mock("../../ma-einreichen/c2Tasten.js", () => ({ useC2Escape: () => {} }));
vi.mock("../../../lib/fehlerInSicht.js", () => ({ fehlerInSicht: () => {} }));

const { C2ProblemWahl } = await import("../../ma-einreichen/MaC2ProblemWahl.jsx");
const { default: BlattFn } = await import("../../ma-einreichen/MaC2EinreichenBlatt.jsx");
const { default: AntragFn } = await import("../../ma-einreichen/MaC2Antrag.jsx");
const { verbandbuchPdf } = await import("../verbandbuchPdf.js");
const { OHNE_NETZ_TEXT, FOTO_SPAETER_TEXT } = await import("../logic.js");
const { unfallFotoSetzen } = await import("../fotoSchalter.js");   /* T44 P65 : la clé `arbeitsunfall:foto`, ÉTEINTE partout sauf où le banc la force */
const { _bancClientSetzen } = await import("../repository.js"); const { _lagerSetzen, wartende } = await import("../warteschlange.js");
_bancClientSetzen({ rpc: (...a) => spy.rpc(...a) });

const EIGENE = new Set(["ArbeitsunfallMelden", "C2ProblemWahl", "C2Menu", "C2Krank", "KrankUnfallFeld", "JaNein"]);
const auf = (el) => {
  if (el == null || typeof el !== "object") return el;
  if (Array.isArray(el)) return el.map(auf);
  if (typeof el.type === "function" && EIGENE.has(el.type.name)) return auf(el.type(el.props));
  if (el.props && el.props.children !== undefined) return { ...el, props: { ...el.props, children: auf(el.props.children) } };
  return el;
};
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const tief = (e) => { if (e == null || typeof e === "boolean") return ""; if (typeof e === "string" || typeof e === "number") return String(e);
  if (Array.isArray(e)) return e.map(tief).join(""); return e.props ? tief(e.props.children) : ""; };
const ruhe = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 0)); };
const blatt = (p) => { H.i = 0; return auf(BlattFn(p)); };
const antrag = (p) => { H.i = 0; return auf(AntragFn(p)); };
const id = (tree, x) => alle(tree, (e) => e.props && e.props.id === x)[0];

const RPC_ANTWORT = { id: "u-1", ma_id: "ma-1", ma_name: "Probe Paul", unfall_am: "2026-11-12T06:40:00Z", baustelle: "Altbaustelle Probe",
  hergang: "Beim Schottern ausgerutscht", koerperteil: "linkes Knie", erste_hilfe: true, arbeitsunfaehig: true, zeuge: null };

beforeEach(() => {
  H.vals = []; H.i = 0; spy.an = false;
  spy.rpc = vi.fn(async (name) => (name === "arbeitsunfaelle_eigene" ? { data: [RPC_ANTWORT], error: null }
    : name === "arbeitsunfall_melden" ? { data: RPC_ANTWORT, error: null } : { data: { ok: true }, error: null }));
  spy.sende = vi.fn(async (n) => n); spy.log = vi.fn(() => ({})); spy.save = vi.fn(async () => {});
  unfallFotoSetzen(null);   /* T44 P65 : chaque cas repart clé AUS — les six premiers sont les TÉMOINS de l écran d aujourd hui */
});

async function feuilleRemplie(p) {
  blatt(p);
  let t;
  // Problem melden → « Arbeitsunfall / Verletzung »
  H.vals[0] = "problem"; t = blatt(p);
  const zeile = alle(t, (e) => e.type === "button" && e.props["data-v"] === "unfall")[0];
  expect(zeile, "la ligne Arbeitsunfall (EIN)").toBeTruthy();
  zeile.props.onClick({ currentTarget: { getAttribute: (n) => ({ "data-a": "w-problem", "data-v": "unfall" })[n] }, preventDefault() {}, stopPropagation() {} });
  t = blatt(p);
  expect(alle(t, (e) => e.props && e.props["data-anker"] === "arbeitsunfall.blatt").length, "la feuille s'ouvre").toBe(1);
  const set = (x, v) => { id(blatt(p), x).props.onChange({ target: { value: v } }); };
  set("au-am", "2026-11-12T07:40"); set("au-bs", "Altbaustelle Probe"); set("au-hg", "Beim Schottern ausgerutscht"); set("au-kt", "linkes Knie");
  return t;
}
const klick = (tree, f) => alle(tree, (e) => e.type === "button" && f(e))[0].props.onClick();

describe("T01 · Arbeitsunfall — client", () => {
  it("① AUS : Problem melden sans ligne Arbeitsunfall ; Krankmeldung sans case ; aucune lecture", async () => {
    const t = auf(C2ProblemWahl({ onAktion: () => {}, mitUnfall: false }));
    expect(alle(t, (e) => e.props && e.props["data-v"] === "unfall")).toHaveLength(0);
    expect(tief(t)).toContain("Bei Unfall bitte zusätzlich anrufen.");
    H.vals = [];
    const b = blatt({ onWahl: () => {}, onClose: () => {} }); H.vals[0] = "problem";
    expect(alle(blatt({ onWahl: () => {}, onClose: () => {} }), (e) => e.props && e.props["data-v"] === "unfall")).toHaveLength(0);
    expect(b).toBeTruthy();
    H.vals = [];
    const k = antrag({ typ: "krank", onClose: () => {}, onSubmit: async () => {} });
    expect(alle(k, (e) => e.props && e.props["data-anker"] === "krank.arbeitsunfall")).toHaveLength(0);
    expect(spy.rpc).not.toHaveBeenCalled();
  });

  it("② EIN : la déclaration complète part à la RPC, avec l'id du brouillon — SANS photo (FAUTE-ARBEITSUNFALL-01, repli)", async () => {
    spy.an = true;
    const p = { onWahl: vi.fn(), onClose: vi.fn() };
    await feuilleRemplie(p);
    klick(blatt(p), (e) => e.props["data-ja"] === "au-eh");
    klick(blatt(p), (e) => e.props["data-ja"] === "au-au");
    expect(alle(blatt(p), (e) => e.props && e.props.id === "au-foto"), "pas de champ photo").toHaveLength(0);
    await klick(blatt(p), (e) => e.props["data-anker"] === "arbeitsunfall.senden"); await ruhe();
    const ruf = spy.rpc.mock.calls.find((c) => c[0] === "arbeitsunfall_melden");
    expect(ruf, "la RPC est appelée").toBeTruthy();
    expect(ruf[1]).toMatchObject({ p_baustelle: "Altbaustelle Probe", p_hergang: "Beim Schottern ausgerutscht", p_koerperteil: "linkes Knie",
      p_erste_hilfe: true, p_arbeitsunfaehig: true });
    expect(ruf[1].p_id).toBeTruthy();
    expect(ruf[1].p_foto_datei, "aucune photo ne part").toBeNull();
    expect(spy.save, "aucun file:* déposé").not.toHaveBeenCalled();
    const fertig = blatt(p);
    expect(alle(fertig, (e) => e.props && e.props["data-anker"] === "arbeitsunfall.fertig")).toHaveLength(1);
    expect(tief(fertig)).toContain("Krankmeldung");   // arbeitsunfähig : il est invité à la Krankmeldung
  });

  it("③ champ manquant refusé à l'écran (rien ne part) ; hors ligne : la saisie reste, le texte le dit", async () => {
    spy.an = true;
    const p = { onWahl: vi.fn(), onClose: vi.fn() };
    await feuilleRemplie(p);
    await klick(blatt(p), (e) => e.props["data-anker"] === "arbeitsunfall.senden"); await ruhe();   // Erste Hilfe ? pas répondu
    expect(spy.rpc.mock.calls.filter((c) => c[0] === "arbeitsunfall_melden")).toHaveLength(0);
    expect(tief(blatt(p))).toContain("Erste Hilfe geleistet? Bitte Ja oder Nein");
    klick(blatt(p), (e) => e.props["data-nein"] === "au-eh"); klick(blatt(p), (e) => e.props["data-nein"] === "au-au");
    spy.rpc = vi.fn(async () => { throw new TypeError("Failed to fetch"); });
    await klick(blatt(p), (e) => e.props["data-anker"] === "arbeitsunfall.senden"); await ruhe();
    const t = blatt(p);
    expect(tief(t)).toContain(OHNE_NETZ_TEXT);
    expect(id(t, "au-kt").props.value, "la saisie reste").toBe("linkes Knie");
  });

  it("④ cloches à Verwaltung et Einsatzleitung, Verlauf : rien de médical", async () => {
    spy.an = true;
    const { arbeitsunfallRepository } = await import("../repository.js");
    await arbeitsunfallRepository.melden({ id: "u-1", am: "2026-11-12T07:40", baustelle: "Altbaustelle Probe", hergang: "x", koerperteil: "linkes Knie", ersteHilfe: true, arbeitsunfaehig: true });
    const an = spy.sende.mock.calls.map((c) => c[0].an).sort();
    expect(an).toEqual(["dispo:einsatzleiter", "dispo:verwaltung"]);
    const alles = JSON.stringify([spy.sende.mock.calls, spy.log.mock.calls]);
    for (const geheim of ["linkes Knie", "Beim Schottern", "arbeitsunfähig", "Arbeitsunfähig", "arbeitsunfaehig", "erste_hilfe", "Erste Hilfe"]) expect(alles, geheim).not.toContain(geheim);
    expect(alles).toContain("Altbaustelle Probe");
    expect(alles).toContain("Probe Paul");
  });

  it("⑤ Krankmeldung, case cochée : la Krankmeldung part, puis le lien vers SA déclaration", async () => {
    spy.an = true;
    const reihenfolge = [];
    const onSubmit = vi.fn(async (typ, payload) => { reihenfolge.push("krank:" + payload.entwurfId); });
    spy.rpc = vi.fn(async (name) => { reihenfolge.push(name); return name === "arbeitsunfaelle_eigene" ? { data: [RPC_ANTWORT], error: null } : { data: {}, error: null }; });
    const p = { typ: "krank", onClose: vi.fn(), onSubmit };
    antrag(p); await ruhe();
    let t = antrag(p);
    const feld = alle(t, (e) => e.props && e.props["data-anker"] === "krank.arbeitsunfall")[0];
    expect(feld, "la case Arbeitsunfall (EIN)").toBeTruthy();
    id(t, "wf-unfall").props.onChange({ target: { checked: true } });
    t = antrag(p);
    expect(id(t, "wf-unfall-id").props.value).toBe("u-1");
    const form = { querySelector: (s) => ({ "#wf-von": { value: "2026-11-12" }, "#wf-bis": { value: "2026-11-14" } }[s] || { value: "" }) };
    H.i = 0; const roh = AntragFn(p);
    const sicht = alle(roh, (e) => typeof e.type === "function" && e.type.name === "C2Krank")[0];
    await sicht.props.onSenden(form); await ruhe();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const entwurf = onSubmit.mock.calls[0][1].entwurfId;
    expect(reihenfolge.slice(-2)).toEqual(["krank:" + entwurf, "arbeitsunfall_krank_verknuepfen"]);
    expect(spy.rpc.mock.calls.find((c) => c[0] === "arbeitsunfall_krank_verknuepfen")[1]).toEqual({ p_id: "u-1", p_antrag: entwurf });
  });

  it("⑥ le Verbandbuch s'exporte en PDF avec toutes ses lignes", async () => {
    const erzeuge = vi.fn(async () => true);
    const dok = await verbandbuchPdf([RPC_ANTWORT, { ...RPC_ANTWORT, id: "u-2", ma_name: "Probe Petra", koerperteil: "rechte Hand" }], { erzeuge, jetzt: new Date("2026-11-12T08:00:00Z") });
    expect(erzeuge).toHaveBeenCalledTimes(1);
    expect(dok.titel).toBe("Verbandbuch");
    expect(dok.dateiname).toBe("Verbandbuch_2026-11-12.pdf");
    const tab = dok.bloecke.find((b) => b.typ === "tabelle");
    expect(tab.zeilen).toHaveLength(2);
    expect(tab.zeilen.map((z) => z[1])).toEqual(["Probe Paul", "Probe Petra"]);
    expect(tab.zeilen[1][4]).toBe("rechte Hand");
    expect(tab.zeilen[0][7]).toBe("ja");
  });

  //  T44 · 41 P65 (verdict M6 20261116T153350Z-M6-M3_ma-b-yczm) — LA PHOTO ROUVERTE,
  //  derrière `arbeitsunfall:foto`. Le cas ② ci-dessus reste le TÉMOIN AUS : clé
  //  éteinte, aucun champ photo, aucun file:* déposé, p_foto_datei null. Les deux cas
  //  qui suivent disent l autre moitié, clé ALLUMÉE.
  it("⑦ AN : le sélecteur existe, la photo part au magasin et la déclaration emporte SON ID", async () => {
    spy.an = true; unfallFotoSetzen(true);
    const p = { onWahl: vi.fn(), onClose: vi.fn() };
    await feuilleRemplie(p);
    const champ = id(blatt(p), "au-foto");
    expect(champ, "le sélecteur de photo existe sous AN").toBeTruthy();
    expect(champ.props.accept).toBe("image/*");
    await champ.props.onChange({ target: { files: [{ name: "knie.jpg", type: "image/jpeg" }] } }); await ruhe();
    klick(blatt(p), (e) => e.props["data-ja"] === "au-eh");
    klick(blatt(p), (e) => e.props["data-ja"] === "au-au");
    await klick(blatt(p), (e) => e.props["data-anker"] === "arbeitsunfall.senden"); await ruhe();
    expect(spy.save, "le binaire part au magasin, pas dans la file").toHaveBeenCalledTimes(1);
    const fid = spy.save.mock.calls[0][0];
    const ruf = spy.rpc.mock.calls.find((c) => c[0] === "arbeitsunfall_melden");
    expect(ruf[1].p_foto_datei, "la déclaration emporte l id du fichier, jamais les octets").toBe(fid);
    expect(typeof ruf[1].p_foto_datei).toBe("string");
    expect(tief(blatt(p))).not.toContain(FOTO_SPAETER_TEXT);
  });

  it("⑧ AN sans réseau : la déclaration part SANS photo et l écran le dit (FOTO_SPAETER_TEXT)", async () => {
    spy.an = true; unfallFotoSetzen(true);
    spy.save = vi.fn(async () => ({ gespeichert: false, ohneNetz: true }));
    const p = { onWahl: vi.fn(), onClose: vi.fn() };
    await feuilleRemplie(p);
    await id(blatt(p), "au-foto").props.onChange({ target: { files: [{ name: "knie.jpg", type: "image/jpeg" }] } }); await ruhe();
    klick(blatt(p), (e) => e.props["data-ja"] === "au-eh");
    klick(blatt(p), (e) => e.props["data-ja"] === "au-au");
    await klick(blatt(p), (e) => e.props["data-anker"] === "arbeitsunfall.senden"); await ruhe();
    const ruf = spy.rpc.mock.calls.find((c) => c[0] === "arbeitsunfall_melden");
    expect(ruf, "la déclaration part quand même — elle n est pas perdue").toBeTruthy();
    expect(ruf[1].p_foto_datei, "sans réseau, aucune photo").toBeNull();
    const fertig = blatt(p);
    expect(alle(fertig, (e) => e.props && e.props["data-anker"] === "arbeitsunfall.foto-spaeter")).toHaveLength(1);
    expect(tief(fertig)).toContain(FOTO_SPAETER_TEXT);
  });

  it("⑨ AUS par défaut : sans clé posée, la garde est fermée", async () => {
    unfallFotoSetzen(null);
    const { unfallFotoAn } = await import("../fotoSchalter.js");
    expect(unfallFotoAn()).toBe(false);
  });

  it("⑩ Z3 26.12 : la photo est encore en route, la déclaration gardée sur l appareil la NOMME déjà (app fermée ici : pas de photo orpheline)", async () => {
    spy.an = true; spy.nichtWarten = true; unfallFotoSetzen(true); let weiter; spy.save = vi.fn(() => new Promise((r) => { weiter = r; }));
    const lager = new Map(); _lagerSetzen({ getItem: (k) => lager.get(k) ?? null, setItem: (k, v) => lager.set(k, v), removeItem: (k) => lager.delete(k) });
    _bancClientSetzen({ rpc: (...a) => spy.rpc(...a), auth: { getSession: async () => ({ data: { session: { user: { id: "konto-A" } } } }) } });
    try {
      const p = { onWahl: vi.fn(), onClose: vi.fn() };
      await feuilleRemplie(p);
      await id(blatt(p), "au-foto").props.onChange({ target: { files: [{ name: "knie.jpg", type: "image/jpeg" }] } }); await ruhe();
      klick(blatt(p), (e) => e.props["data-ja"] === "au-eh");
      klick(blatt(p), (e) => e.props["data-ja"] === "au-au");
      const lauf = klick(blatt(p), (e) => e.props["data-anker"] === "arbeitsunfall.senden"); await ruhe();
      const fid = spy.save.mock.calls[0][0];
      expect(wartende("konto-A").map((e) => e.fotoDatei), "l app fermée ici : la déclaration rejouée retrouve sa photo").toEqual([fid]);
      expect(spy.rpc.mock.calls.some((c) => c[0] === "arbeitsunfall_melden"), "rien n est encore parti").toBe(false);
      weiter({ gespeichert: true }); await lauf; await ruhe();
      expect(spy.rpc.mock.calls.filter((c) => c[0] === "arbeitsunfall_melden").map((c) => c[1].p_foto_datei)).toEqual([fid]);
      expect(wartende("konto-A")).toEqual([]);
    } finally { spy.nichtWarten = false; _lagerSetzen(null); _bancClientSetzen({ rpc: (...a) => spy.rpc(...a) }); }
  });
});
