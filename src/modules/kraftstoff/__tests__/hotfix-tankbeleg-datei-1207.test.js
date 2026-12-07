// ============================================================
//  HOTFIX 07.12.2026 — la couche fichiers des Tankbelege. DONNÉES INVENTÉES, aucun nom de personne.
//  H3 : `belegEinreichen` lisait le binaire ENTIER (getFile, jusqu'à 3,4 Mo) pour la seule empreinte sha256, avant
//       l'écriture de state:fuelreq. Attendu : les métadonnées sans octets (sDateiMeta) d'abord, getFile seulement
//       quand elles ne disent rien — et la même empreinte au Beleg.
//  M1 : DateiLink confondait « absent », « lecture tombée » et « refus de lecture » : tous levaient la garde
//       « Beleg zuerst öffnen » (onOpened(null)). Attendu : seul le VRAI absent la lève ; une lecture en échec ne
//       compte pas comme ouverte et dit « später erneut öffnen ».
//  M2 : la file hors ligne des binaires (files.js) : une entrée refusée définitivement (42501/403) bloquait toutes les
//       suivantes à jamais (`catch { break; }`). Attendu : marquée en échec, la suivante part ; panne réseau : on s'arrête.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Children, isValidElement } from "react";

const ctl = vi.hoisted(() => ({ meta: null, m2: false, server: new Map(), sets: [], refus: new Set(), netzweg: new Set(), ohneQuittung: new Set(), hooks: false, state: [], i: 0 }));

// Le rendu de DateiLink sans DOM : useState branché sur un tableau (seulement quand `ctl.hooks`).
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (init) => { if (!ctl.hooks) return R.useState(init);   // eslint-disable-line react-hooks/rules-of-hooks -- doublure de banc, pas un composant
    const k = ctl.i++; if (!(k in ctl.state)) ctl.state[k] = init; return [ctl.state[k], (v) => { ctl.state[k] = typeof v === "function" ? v(ctl.state[k]) : v; }]; } };
});
vi.mock("../../../lib/storage.js", async (orig) => {
  const m = await orig();
  return { ...m,
    sDateiMeta: vi.fn(async (keys) => (ctl.meta == null ? null : Object.fromEntries((keys || []).filter((k) => k in ctl.meta).map((k) => [k, ctl.meta[k]])))),
    sSet: async (k, v, ...x) => {
      if (!ctl.m2) return m.sSet(k, v, ...x);
      ctl.sets.push(k);
      if (ctl.refus.has(k)) throw Object.assign(new Error("new row violates row-level security policy"), { code: "42501", status: 403 });
      if (ctl.netzweg.has(k)) throw new TypeError("Failed to fetch");
      if (!ctl.ohneQuittung.has(k)) ctl.server.set(k, v);
      return { ok: true };
    },
    sKopf: async (k, ...x) => (ctl.m2 ? { da: ctl.server.has(k) } : m.sKopf(k, ...x)) };
});
vi.mock("../../../lib/files.js", async (orig) => {
  const m = await orig();
  return { ...m, getFile: vi.fn(m.getFile), getFileStand: vi.fn(m.getFileStand), __echt: { getFile: m.getFile, getFileStand: m.getFileStand } };
});

const S_A = "a".repeat(64), S_B = "b".repeat(64);
const { MEM, setDemo, sSet, sDateiMeta } = await import("../../../lib/storage.js");
const Files = await import("../../../lib/files.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { kraftstoffRepository, FUELREQ_KEY } = await import("../repository.js");
const { _resetDemo } = await import("../../notifications/repository.js");
const { default: DateiLink } = await import("../components/DateiLink.jsx");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "Banc", rolle: "Administrator" });
  Object.assign(ctl, { meta: null, m2: false, server: new Map(), sets: [], refus: new Set(), netzweg: new Set(), ohneQuittung: new Set(), hooks: false, state: [], i: 0 });
  Files.getFile.mockReset().mockImplementation(Files.__echt.getFile); Files.getFileStand.mockReset().mockImplementation(Files.__echt.getFileStand); sDateiMeta.mockClear();   // chaque test repart du vrai lecteur
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); Files._dateiWarteschlangeSetzen(null); });

// ------------------------------------------------------------ H3
const MA = "ma-probe-1";
async function freigabe() {
  await sSet(FUELREQ_KEY, { anfragen: [{ id: "an-1", maId: MA, name: "Probe Fahrer", status: "eingereicht", betragVorschlag: 50, createdAt: "2026-12-07T07:00:00.000Z" }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [] });
  return (await kraftstoffRepository.annehmen({ anfrageId: "an-1", betragFreigegeben: 50, notiz: "ok", bearbeiter: "Probe KM" })).transaktionId;
}
const belegVon = (tx) => MEM[FUELREQ_KEY].belege.find((b) => b.transaktionId === tx);

describe("H3 · belegEinreichen : l'empreinte vient des métadonnées, pas du binaire", () => {
  it("métadonnées connues : AUCUN getFile, la même empreinte au Beleg", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-07T09:00:00.000Z"), toFake: ["Date"] });
    const tx = await freigabe();
    ctl.meta = { "file:d-1": { name: "t1.jpg", typ: "image/jpeg", groesse: 3_400_000, sha256: S_A.toUpperCase() }, "file:d-2": { name: "t2.jpg", typ: "image/jpeg", groesse: 10, sha256: S_B } };
    Files.getFile.mockImplementation(async (id) => ({ sha256: id === "d-1" ? S_A : S_B, data: "data:image/jpeg;base64,QUJD" }));
    await kraftstoffRepository.belegEinreichen({ maId: MA, transaktionId: tx, dateiId: "d-1", dateiIds: ["d-2"], belegBetrag: 50, clientRequestId: "k-1" });
    expect(Files.getFile, "le binaire entier ne se télécharge plus pour la seule empreinte").not.toHaveBeenCalled();
    expect(belegVon(tx).dateienSha256).toEqual([S_A, S_B]);
  });
  it("métadonnées muettes (démo / hôte sans meta / fichier d'avant K0) : getFile en dernier recours, même résultat", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-07T09:00:00.000Z"), toFake: ["Date"] });
    const tx = await freigabe();
    ctl.meta = { "file:d-1": { name: "t1.jpg", typ: "image/jpeg", groesse: 10, sha256: null } };   // d-2 : absente de la réponse
    Files.getFile.mockImplementation(async (id) => ({ sha256: id === "d-1" ? S_A : S_B, data: "data:image/jpeg;base64,QUJD" }));
    await kraftstoffRepository.belegEinreichen({ maId: MA, transaktionId: tx, dateiId: "d-1", dateiIds: ["d-2"], belegBetrag: 50, clientRequestId: "k-2" });
    expect(Files.getFile.mock.calls.map((c) => c[0]).sort()).toEqual(["d-1", "d-2"]);
    expect(belegVon(tx).dateienSha256).toEqual([S_A, S_B]);
  });
  it("une seule question groupée à sDateiMeta, puis rien d'autre", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-07T09:00:00.000Z"), toFake: ["Date"] });
    const tx = await freigabe();
    ctl.meta = { "file:d-1": { sha256: S_A } };
    await kraftstoffRepository.belegEinreichen({ maId: MA, transaktionId: tx, dateiId: "d-1", belegBetrag: 50, clientRequestId: "k-3" });
    expect(sDateiMeta).toHaveBeenCalledTimes(1);
    expect(sDateiMeta.mock.calls[0][0]).toEqual(["file:d-1"]);
    expect(Files.getFile).not.toHaveBeenCalled();
  });
});

// ------------------------------------------------------------ M1
const alle = (el, out = []) => { if (Array.isArray(el)) { el.forEach((x) => alle(x, out)); return out; }
  if (!isValidElement(el)) return out; out.push(el); Children.forEach(el.props.children, (c) => alle(c, out)); return out; };
const texte = (el) => alle(el).flatMap((e) => Children.toArray(e.props.children).filter((c) => typeof c === "string")).join(" ");
function link(onOpened) {
  const rendu = () => { ctl.i = 0; return DateiLink({ dateiId: "d-9", name: "beleg.jpg", onOpened }); };
  const klick = async () => { await alle(rendu()).find((e) => e.type === "button").props.onClick(); return rendu(); };
  return { rendu, klick };
}
const fehltWort = "Datei nicht mehr vorhanden — Entscheidung trotzdem möglich.";

describe("M1 · DateiLink : une lecture en échec n'est pas un fichier ouvert", () => {
  beforeEach(() => { ctl.hooks = true; });
  afterEach(() => { ctl.hooks = false; });
  it("le magasin LÈVE (refus de droits, réseau) : la garde reste, « später erneut öffnen »", async () => {
    const opened = vi.fn();
    Files.getFile.mockImplementation(async () => { throw Object.assign(new Error("permission denied"), { code: "42501" }); });
    Files.getFileStand.mockImplementation(async () => { throw Object.assign(new Error("permission denied"), { code: "42501" }); });
    const r = await link(opened).klick();
    expect(opened, "un refus de lecture ne vaut pas « Beleg geöffnet »").not.toHaveBeenCalled();
    expect(texte(r)).not.toContain(fehltWort);
    expect(texte(r)).toMatch(/später erneut öffnen/);
  });
  it("lecture tombée (getFileStand « nicht_lesbar », getFile rend null) : la garde reste", async () => {
    const opened = vi.fn();
    Files.getFile.mockImplementation(async () => null);
    Files.getFileStand.mockImplementation(async () => ({ datei: null, stand: "nicht_lesbar" }));
    const r = await link(opened).klick();
    expect(opened).not.toHaveBeenCalled();
    expect(texte(r)).toMatch(/später erneut öffnen/);
  });
  it("après un échec, un nouveau clic relit (pas un simple repli de l'encart) et la pièce lue ouvre", async () => {
    const opened = vi.fn(); const f = { name: "beleg.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,QUJD" };
    Files.getFile.mockImplementationOnce(async () => null).mockImplementation(async () => f);
    Files.getFileStand.mockImplementationOnce(async () => ({ datei: null, stand: "nicht_lesbar" })).mockImplementation(async () => ({ datei: f, stand: "da" }));
    const l = link(opened);
    await l.klick(); expect(opened).not.toHaveBeenCalled();
    await l.klick(); expect(opened).toHaveBeenCalledWith(f);
  });
  it("contre-preuve : le VRAI absent (le serveur a répondu : rien) lève la garde, comme avant", async () => {
    const opened = vi.fn();
    Files.getFile.mockImplementation(async () => null);
    Files.getFileStand.mockImplementation(async () => ({ datei: null, stand: "fehlt" }));
    const r = await link(opened).klick();
    expect(opened).toHaveBeenCalledWith(null);
    expect(texte(r)).toContain(fehltWort);
  });
  it("contre-preuve : la pièce lue s'ouvre et lève la garde avec elle", async () => {
    const opened = vi.fn(); const f = { name: "beleg.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,QUJD" };
    Files.getFile.mockImplementation(async () => f);
    Files.getFileStand.mockImplementation(async () => ({ datei: f, stand: "da" }));
    await link(opened).klick();
    expect(opened).toHaveBeenCalledWith(f);
  });
});

// ------------------------------------------------------------ M2
const memLager = (eintraege) => { const m = new Map(eintraege); return { m, get: async (k) => m.get(k), set: async (k, v) => { m.set(k, v); }, del: async (k) => { m.delete(k); }, keys: async () => [...m.keys()] }; };
const W = (n) => ({ wert: { name: n + ".jpg", type: "image/jpeg", data: "data:image/jpeg;base64,QUJD" }, am: "2026-12-07T08:00:00.000Z" });

describe("M2 · file hors ligne des binaires : un refus définitif ne bloque plus les suivants", () => {
  beforeEach(() => { ctl.m2 = true; });
  it("refus 42501 sur la 1re entrée : marquée en échec, la 2e part quand même", async () => {
    const l = memLager([["f-refus", W("a")], ["f-ok", W("b")]]); Files._dateiWarteschlangeSetzen(l);
    ctl.refus.add("file:f-refus");
    const rest = await Files.dateiWarteschlangeNachholen();
    expect(ctl.server.has("file:f-ok"), "l'entrée suivante n'est plus bloquée").toBe(true);
    expect(l.m.has("f-ok")).toBe(false);
    expect(l.m.get("f-refus").wert, "rien n'est perdu : le binaire reste sur l'appareil").toEqual(W("a").wert);
    expect(l.m.get("f-refus").verweigert, "l'entrée refusée est marquée").toBeTruthy();
    expect(rest).toEqual(["f-refus"]);
    // au passage suivant, l'entrée refusée n'est pas renvoyée en boucle
    await Files.dateiWarteschlangeNachholen();
    expect(ctl.sets.filter((k) => k === "file:f-refus").length).toBe(1);
    expect((await Files.getFile("f-refus")).data, "elle se lit toujours sur l'appareil").toBe(W("a").wert.data);
  });
  it("pas de reçu pour une entrée : elle reste, la suivante part", async () => {
    const l = memLager([["f-sans", W("a")], ["f-ok", W("b")]]); Files._dateiWarteschlangeSetzen(l);
    ctl.ohneQuittung.add("file:f-sans");
    expect(await Files.dateiWarteschlangeNachholen()).toEqual(["f-sans"]);
    expect(ctl.server.has("file:f-ok")).toBe(true);
    expect(l.m.get("f-sans").verweigert).toBeFalsy();
  });
  it("contre-preuve : panne réseau → on s'arrête, tout reste, rien n'est marqué", async () => {
    const l = memLager([["f-netz", W("a")], ["f-ok", W("b")]]); Files._dateiWarteschlangeSetzen(l);
    ctl.netzweg.add("file:f-netz");
    expect(await Files.dateiWarteschlangeNachholen()).toEqual(["f-netz", "f-ok"]);
    expect(ctl.sets).toEqual(["file:f-netz"]);
    expect(l.m.get("f-netz").verweigert).toBeFalsy();
  });
});
