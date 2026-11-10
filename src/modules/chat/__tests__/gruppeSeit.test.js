// ============================================================
//  10.11.2026 · SERVEUR RAPIDE — le client de la lecture « depuis » du groupe Dispo
//  (chat/gruppeSeit.js) et du fil sans photo (chat/bilderSchlank.js · gruppeLesenSchlank).
//  ORDRE « lecteur tolérant → écrivain » : le code est en prod AVANT la migration
//  20261110110900. Le banc joue LES DEUX ÉTATS du serveur, par les vrais chemins
//  (dispoGruppeRepository.lesen, gruppenServer.lesen) :
//   ÉTAT A — migration absente (PGRST202) : exactement la lecture d'avant, et pas de
//            nouvel essai avant dix minutes ;
//   ÉTAT B — migration posée : une lecture complète, puis seulement ce qui a changé ; ce que
//            l'écran reçoit est TOUJOURS ce qu'une lecture complète aurait rendu — après un
//            envoi, un retrait, une modification, une lecture, une réaction ;
//   et les filets : complète toutes les dix minutes, au changement de compte, après une erreur.
//  Le serveur inventé applique la règle de la migration (ts / retiré / modifié / Vermerk > seit).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const srv = vi.hoisted(() => ({ rufe: [], antwort: () => ({ data: null, error: null }) }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { srv.rufe.push([name, args]); return srv.antwort(name, args); } } }));

import { _gruppenRpc } from "../gruppen.js";
import { dispoGruppeRepository, gruppeNormalisieren } from "../../dispoteam/gruppe.js";
import { gruppeLeeren } from "../../dispoteam/gruppeSpeicher.js";
import { _bilderZuruecksetzen, SCHLANK_WIEDER_MS } from "../bilderSchlank.js";
import { dispoGruppeSeit, gruppeFusion, gruppeSeitVergessen, _gruppeSeitZuruecksetzen, VOLL_MS } from "../gruppeSeit.js";

const ICH = { email: "tom.leiter@t2k.test", id: "u-1", name: "Tom Leiter" };
const FOTO = "data:image/jpeg;base64," + "A".repeat(28_000);
const FOTO_V = "v".repeat(32);
const octets = (o) => new TextEncoder().encode(JSON.stringify(o)).length;
const iso = (t) => new Date(t).toISOString();
const T0 = Date.parse("2026-11-10T08:00:00Z");

// Le serveur inventé : un groupe Dispo de 4 membres, 120 messages, un Vermerk par (message × membre).
function welt() {
  const w = { migration: false, uhr: T0, nachrichten: [], vermerke: [], reaktionen: [], fehler: null };
  const mitglieder = ["u-1", "u-2", "u-3", "u-4"].map((id, i) => ({ id, email: ["tom.leiter", "eva.einsatz", "ida.innen", "max.muster"][i] + "@t2k.test", name: "Person " + i, drole: "einsatzleiter" }));
  for (let i = 0; i < 120; i++) {
    const ts = iso(T0 - (200 - i) * 3600_000);
    w.nachrichten.push({ id: "m" + i, von: mitglieder[i % 4].id, ts, inhalt: { art: i % 17 === 0 ? "erinnerung" : "nachricht", text: "Nachricht " + i }, zurueckgezogen_am: null, geaendert: ts, ...(i % 17 === 0 ? { erledigt: false } : {}) });
    for (const m of mitglieder) w.vermerke.push({ n: "m" + i, p: m.id, z: ts, g: (i + m.id.length) % 3 ? ts : null, geaendert: ts });
  }
  const ohneGeaendert = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== "geaendert"));
  const nachricht = (x) => { const n = ohneGeaendert(x); return n.zurueckgezogen_am ? { ...n, inhalt: null } : n; };
  const vermerk = ohneGeaendert;
  const rahmen = (schlank) => ({ reaktionen: w.reaktionen.map((r) => ({ ...r })), mitglieder, stumm: false,
    gruppe: { name: "Ganzes Team", beschreibung: null, darf_verwalten: true, ...(schlank ? { bild_v: FOTO_V } : { bild: FOTO }) } });
  const voll = (schlank) => ({ nachrichten: w.nachrichten.map(nachricht), vermerke: w.vermerke.map(vermerk), ...rahmen(schlank) });
  const seit = (p_seit) => {
    if (p_seit == null) return { ...voll(true), stand: iso(w.uhr), teil: false };
    const ab = Date.parse(p_seit) - 120_000;   // la marge de la migration
    return { ...rahmen(true), nachrichten: w.nachrichten.filter((n) => Date.parse(n.geaendert) > ab).map(nachricht),
      vermerke: w.vermerke.filter((v) => Date.parse(v.geaendert) > ab).map(vermerk), stand: iso(w.uhr), teil: true };
  };
  const fehlt = (name) => ({ data: null, error: { code: "PGRST202", message: "Could not find the function public." + name + " in the schema cache" } });
  srv.antwort = (name, args) => {
    if (w.fehler) return { data: null, error: w.fehler };
    if (name === "dispo_gruppe_lesen") return { data: voll(false), error: null };
    if (name === "team_gruppe_lesen") return { data: w.faden(false), error: null };
    if (name === "dispo_gruppe_lesen_schlank") return w.migration111000 || w.migration ? { data: voll(true), error: null } : fehlt(name);
    if (name === "team_bilder_lesen") return w.migration111000 || w.migration
      ? { data: { ...(args.p_dispo ? { dispo: { v: FOTO_V, bild: FOTO } } : {}), ...Object.fromEntries((args.p_gruppen || []).filter(() => w.fadenFoto).map((g) => ["g:" + g, { v: FOTO_V, bild: FOTO }])) }, error: null } : fehlt(name);
    if (!w.migration) return fehlt(name);
    if (name === "dispo_gruppe_seit_lesen") return { data: seit(args.p_seit), error: null };
    if (name === "team_gruppe_schlank_lesen") return { data: w.faden(true), error: null };
    return fehlt(name);
  };
  w.fadenFoto = true;
  w.faden = (schlank) => ({ id: "g-1", name: "Kolonne", typ: "allgemein", verwalter: true, mitglieder: [{ id: "u-1", name: "Tom", verwalter: true, ich: true }],
    nachrichten: [{ id: "tg-msg-1", am: iso(T0), mein: true, wer: "Tom", text: "Hallo", zurueckgezogen: false, bestaetigung: false, dringend: false, bestaetigt: false, bestaetigt_zahl: 0, bestaetigt_von: [] }],
    ...(schlank ? { bild_v: w.fadenFoto ? FOTO_V : null } : { bild: w.fadenFoto ? FOTO : null }) });
  // les écritures (le temps avance d'une minute à chacune)
  const tick = () => { w.uhr += 60_000; return iso(w.uhr); };
  w.senden = (id, von, text) => { const ts = tick(); w.nachrichten.push({ id, von, ts, inhalt: { art: "nachricht", text }, zurueckgezogen_am: null, geaendert: ts }); w.vermerke.push({ n: id, p: von, z: ts, g: ts, geaendert: ts }); };
  w.zurueckziehen = (id) => { const ts = tick(); const n = w.nachrichten.find((x) => x.id === id); n.zurueckgezogen_am = ts; n.geaendert = ts; };
  w.bearbeiten = (id, text) => { const ts = tick(); const n = w.nachrichten.find((x) => x.id === id); n.inhalt = { ...n.inhalt, text }; n.geaendert = ts; };
  w.erledigt = (id) => { const ts = tick(); const n = w.nachrichten.find((x) => x.id === id); n.erledigt = true; n.geaendert = ts; };
  w.lesen = (id, p) => { const ts = tick(); const v = w.vermerke.find((x) => x.n === id && x.p === p); if (v) { v.g = v.g || ts; v.geaendert = ts; } else w.vermerke.push({ n: id, p, z: ts, g: ts, geaendert: ts }); };
  w.reagieren = (n, p, e) => { tick(); const i = w.reaktionen.findIndex((r) => r.n === n && r.p === p && r.e === e); if (i < 0) w.reaktionen.push({ n, p, e }); else w.reaktionen.splice(i, 1); };
  return { w, voll };
}
const namen = () => srv.rufe.map((r) => r[0]);
const rpc = async (name, args) => { srv.rufe.push([name, args]); const { data, error } = srv.antwort(name, args); if (error) { const e = new Error(error.message); e.code = error.code; throw e; } return data; };
const vSort = (r) => ({ ...r, vermerke: [...r.vermerke].sort((a, b) => (a.n + "|" + a.p < b.n + "|" + b.p ? -1 : 1)) });

beforeEach(() => {
  const lager = new Map();
  globalThis.localStorage = { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, x) => { lager.set(k, String(x)); }, removeItem: (k) => { lager.delete(k); } };
  _bilderZuruecksetzen(); _gruppeSeitZuruecksetzen(); srv.rufe.length = 0;
});

describe("ÉTAT A — la migration n'est pas posée : exactement comme avant", () => {
  it("ni 110900 ni 111000 : la lecture d'origine, telle quelle ; l'écran reçoit la même chose", async () => {
    const { voll } = welt();
    expect(await dispoGruppeSeit(rpc, "u-1")).toEqual(voll(false));
    expect(namen()).toEqual(["dispo_gruppe_seit_lesen", "dispo_gruppe_lesen_schlank", "dispo_gruppe_lesen"]);
    srv.rufe.length = 0;
    expect(await dispoGruppeRepository.lesen(ICH, {})).toEqual(gruppeNormalisieren(voll(false), {}));
    expect(namen()).toEqual(["dispo_gruppe_lesen"]);   // « manque » retenu pour les deux
  });
  it("111000 posée, 110900 pas encore : la lecture « schlank » d'avant, photo par empreinte", async () => {
    const { w, voll } = welt(); w.migration111000 = true;
    expect(await dispoGruppeSeit(rpc, "u-1")).toEqual(voll(false));
    expect(namen()).toEqual(["dispo_gruppe_seit_lesen", "dispo_gruppe_lesen_schlank", "team_bilder_lesen"]);
    srv.rufe.length = 0;
    for (let i = 0; i < 4; i++) expect(await dispoGruppeSeit(rpc, "u-1")).toEqual(voll(false));
    expect(namen()).toEqual(Array(4).fill("dispo_gruppe_lesen_schlank"));   // plus d'essai « depuis », plus de photo
  });
  it("« la fonction manque » se retient dix minutes, puis le client la trouve seul", async () => {
    const { w, voll } = welt(); w.migration111000 = true;
    const t = Date.now();
    await dispoGruppeSeit(rpc, "u-1", t); w.migration = true; srv.rufe.length = 0;
    expect(await dispoGruppeSeit(rpc, "u-1", t + SCHLANK_WIEDER_MS - 1000)).toEqual(voll(false));
    expect(namen()).toEqual(["dispo_gruppe_lesen_schlank"]);
    srv.rufe.length = 0;
    expect(await dispoGruppeSeit(rpc, "u-1", t + SCHLANK_WIEDER_MS + 1000)).toEqual(voll(false));
    expect(srv.rufe).toEqual([["dispo_gruppe_seit_lesen", { p_seit: null }]]);
  });
  it("une AUTRE erreur (refus, réseau) remonte, sans repli silencieux ; la lecture suivante est complète", async () => {
    const { w, voll } = welt(); w.migration = true;
    await dispoGruppeSeit(rpc, "u-1");
    w.fehler = { code: "42501", message: "Keine Berechtigung" };
    await expect(dispoGruppeSeit(rpc, "u-1")).rejects.toMatchObject({ code: "42501" });
    expect(await dispoGruppeRepository.lesen(ICH, {})).toBeNull();   // le dépôt : null, comme avant
    w.fehler = null; srv.rufe.length = 0;
    expect(await dispoGruppeSeit(rpc, "u-1")).toEqual(voll(false));
    expect(srv.rufe[0]).toEqual(["dispo_gruppe_seit_lesen", { p_seit: null }]);
  });
});

describe("ÉTAT B — la migration est posée : seulement ce qui a changé, la même réponse", () => {
  it("la première lecture est complète ; la suivante envoie le 'stand' du SERVEUR", async () => {
    const { w, voll } = welt(); w.migration = true;
    expect(await dispoGruppeSeit(rpc, "u-1")).toEqual(voll(false));           // la forme d'AVANT : ni stand, ni teil, gruppe.bild rempli
    expect(srv.rufe).toEqual([["dispo_gruppe_seit_lesen", { p_seit: null }], ["team_bilder_lesen", { p_gruppen: [], p_dispo: true, p_alle: false }]]);
    srv.rufe.length = 0;
    expect(vSort(await dispoGruppeSeit(rpc, "u-1"))).toEqual(vSort(voll(false)));
    expect(srv.rufe).toEqual([["dispo_gruppe_seit_lesen", { p_seit: iso(T0) }]]);   // et la photo ne repasse pas
  });
  it("envoi, RETRAIT d'un vieux message, MODIFICATION, « erledigt », lecture, réaction posée puis retirée : toujours la lecture complète", async () => {
    const { w, voll } = welt(); w.migration = true;
    await dispoGruppeSeit(rpc, "u-1");
    const schritte = [
      () => w.senden("neu-1", "u-2", "Neu von Eva"),
      () => w.zurueckziehen("m4"),
      () => w.bearbeiten("m9", "geändert"),
      () => w.erledigt("m17"),
      () => { w.lesen("m5", "u-3"); w.lesen("neu-1", "u-1"); },
      () => w.reagieren("m3", "u-2", "x"),
      () => w.reagieren("m3", "u-2", "x"),
      () => { w.senden("neu-2", "u-1", "Antwort"); w.zurueckziehen("neu-1"); },
      () => {},
    ];
    for (const s of schritte) {
      s();
      const r = await dispoGruppeSeit(rpc, "u-1");
      expect(vSort(r)).toEqual(vSort(voll(false)));
      expect(r.nachrichten.map((n) => n.id)).toEqual(voll(false).nachrichten.map((n) => n.id));   // l'ordre du serveur
    }
    expect(namen().filter((n) => n === "dispo_gruppe_seit_lesen").length).toBe(1 + schritte.length);
    expect(namen()).not.toContain("dispo_gruppe_lesen"); expect(namen()).not.toContain("dispo_gruppe_lesen_schlank");
  });
  it("par le vrai chemin (dispoGruppeRepository.lesen) : l'écran reçoit ce qu'une lecture complète aurait donné", async () => {
    const { w, voll } = welt(); w.migration = true;
    await dispoGruppeRepository.lesen(ICH, {});
    w.senden("neu-1", "u-2", "Neu"); w.zurueckziehen("m4"); w.bearbeiten("m9", "geändert"); w.lesen("m5", "u-3");
    const r = await dispoGruppeRepository.lesen(ICH, {});
    expect(r).toEqual(gruppeNormalisieren(voll(false), {}));
    expect(r.nachrichten.some((n) => n.id === "m4")).toBe(false);                       // retiré : parti de l'écran
    expect(r.nachrichten.find((n) => n.id === "m9").text).toBe("geändert");
    expect(srv.rufe.filter((x) => x[0] === "dispo_gruppe_seit_lesen").map((x) => x[1].p_seit)).toEqual([null, iso(T0)]);
  });
  it("MESURE : octets reçus pour dix rafraîchissements, avant / après", async () => {
    const { w, voll } = welt(); w.migration = true;
    const avant = 10 * octets(voll(false));
    await dispoGruppeSeit(rpc, "u-1"); srv.rufe.length = 0;
    for (let i = 0; i < 10; i++) { if (i % 3 === 0) w.senden("x" + i, "u-2", "Text " + i); await dispoGruppeSeit(rpc, "u-1"); }
    const apres = srv.rufe.reduce((s, [name, args]) => s + octets(srv.antwort(name, args).data), 0);
    console.log(`[serveur rapide · client] groupe Dispo, 120 messages × 4 membres, dix rafraîchissements : ${avant} octets → ${apres} octets`);
    expect(apres * 8).toBeLessThan(avant);
  });
});

describe("les filets : la lecture complète revient", () => {
  it("au moins toutes les dix minutes", async () => {
    const { w } = welt(); w.migration = true;
    const t = Date.now();
    await dispoGruppeSeit(rpc, "u-1", t); await dispoGruppeSeit(rpc, "u-1", t + VOLL_MS - 1000); await dispoGruppeSeit(rpc, "u-1", t + VOLL_MS + 1000); await dispoGruppeSeit(rpc, "u-1", t + VOLL_MS + 2000);
    expect(srv.rufe.filter((x) => x[0] === "dispo_gruppe_seit_lesen").map((x) => x[1].p_seit === null)).toEqual([true, false, true, false]);
  });
  it("au changement de compte, à gruppeLeeren (déconnexion), à l'horloge qui recule", async () => {
    const { w } = welt(); w.migration = true;
    const t = Date.now();
    await dispoGruppeSeit(rpc, "u-1", t); await dispoGruppeSeit(rpc, "u-2", t + 1);          // un autre compte : jamais la mémoire du premier
    await dispoGruppeSeit(rpc, "u-2", t + 2); gruppeLeeren(); await dispoGruppeSeit(rpc, "u-2", t + 3);
    await dispoGruppeSeit(rpc, "u-2", t - 5000);
    gruppeSeitVergessen(); await dispoGruppeSeit(rpc, "u-2", t + 4);
    expect(srv.rufe.filter((x) => x[0] === "dispo_gruppe_seit_lesen").map((x) => x[1].p_seit === null)).toEqual([true, true, false, true, true, true]);
  });
  it("un non-membre : null, comme avant — et rien n'est gardé", async () => {
    const { w } = welt(); w.migration = true;
    await dispoGruppeSeit(rpc, "u-1");
    const antwort = srv.antwort; srv.antwort = (name, args) => (name === "dispo_gruppe_seit_lesen" ? { data: null, error: null } : antwort(name, args));
    expect(await dispoGruppeSeit(rpc, "u-1")).toBeNull();
    expect(await dispoGruppeRepository.lesen(ICH, {})).toBeNull();
    srv.antwort = antwort; srv.rufe.length = 0;
    await dispoGruppeSeit(rpc, "u-1");
    expect(srv.rufe[0]).toEqual(["dispo_gruppe_seit_lesen", { p_seit: null }]);
  });
  it("une part sans base, ou une réponse sans 'stand' : jamais fusionnée à vide", async () => {
    const { w, voll } = welt(); w.migration = true;
    const antwort = srv.antwort;
    srv.antwort = (name, args) => (name === "dispo_gruppe_seit_lesen" ? { data: { ...antwort(name, { p_seit: iso(T0) }).data }, error: null } : antwort(name, args));   // « teil » alors qu'on demandait tout
    expect(await dispoGruppeSeit(rpc, "u-1")).toEqual(voll(false));
    expect(namen().slice(0, 2)).toEqual(["dispo_gruppe_seit_lesen", "dispo_gruppe_lesen_schlank"]);
    srv.antwort = (name, args) => { const a = antwort(name, args); if (name === "dispo_gruppe_seit_lesen") delete a.data.stand; return a; };
    srv.rufe.length = 0;
    await dispoGruppeSeit(rpc, "u-1"); await dispoGruppeSeit(rpc, "u-1");
    expect(srv.rufe.filter((x) => x[0] === "dispo_gruppe_seit_lesen").map((x) => x[1].p_seit)).toEqual([null, null]);   // sans stand : toujours complète
  });
});

describe("gruppeFusion", () => {
  const alt = { nachrichten: [{ id: "a", ts: "2026-11-10T08:00:00+00:00", inhalt: { text: "a" } }, { id: "b", ts: "2026-11-10T09:00:00+00:00", inhalt: { text: "b" } }],
    vermerke: [{ n: "a", p: "u-1", z: "z1", g: null }, { n: "b", p: "u-1", z: "z2", g: null }], reaktionen: [{ n: "a", p: "u-1", e: "x" }], mitglieder: [1], stumm: false, gruppe: { name: "A" } };
  it("le neuf remplace par id, s'ajoute dans l'ordre du temps ; un Vermerk par (message, profil)", () => {
    const f = gruppeFusion(alt, { nachrichten: [{ id: "c", ts: "2026-11-10T08:30:00+00:00", inhalt: { text: "c" } }, { id: "a", ts: "2026-11-10T08:00:00+00:00", inhalt: null, zurueckgezogen_am: "x" }],
      vermerke: [{ n: "a", p: "u-1", z: "z1", g: "g1" }, { n: "a", p: "u-2", z: "z3", g: null }], reaktionen: [], mitglieder: [1, 2], stumm: true, gruppe: { name: "B" } });
    expect(f.nachrichten.map((n) => n.id)).toEqual(["a", "c", "b"]);
    expect(f.nachrichten[0]).toMatchObject({ inhalt: null, zurueckgezogen_am: "x" });
    expect(f.vermerke).toEqual([{ n: "a", p: "u-1", z: "z1", g: "g1" }, { n: "b", p: "u-1", z: "z2", g: null }, { n: "a", p: "u-2", z: "z3", g: null }]);
    expect(f).toMatchObject({ reaktionen: [], mitglieder: [1, 2], stumm: true, gruppe: { name: "B" } });   // le cadre vient entier de la part
  });
  it("ne touche pas ses entrées ; tolère l'absent", () => {
    const kopie = JSON.stringify(alt);
    gruppeFusion(alt, { nachrichten: [{ id: "a", ts: "x" }], vermerke: [] });
    expect(JSON.stringify(alt)).toBe(kopie);
    expect(gruppeFusion({}, {})).toEqual({ nachrichten: [], vermerke: [] });
    expect(gruppeFusion(null, { nachrichten: [null, { ts: "sans id" }, { id: "k", ts: "t" }] }).nachrichten).toEqual([{ id: "k", ts: "t" }]);
  });
});

describe("le fil d'un groupe Team sans sa photo (gruppenServer.lesen)", () => {
  it("ÉTAT A : la réponse d'origine, telle quelle ; « manque » retenu", async () => {
    const { w } = welt();
    expect(await _gruppenRpc.lesen("g-1")).toEqual(w.faden(false));
    expect(await _gruppenRpc.lesen("g-1")).toEqual(w.faden(false));
    expect(srv.rufe).toEqual([["team_gruppe_schlank_lesen", { p_gruppe: "g-1" }], ["team_gruppe_lesen", { p_gruppe: "g-1" }], ["team_gruppe_lesen", { p_gruppe: "g-1" }]]);
  });
  it("ÉTAT B : la même forme (bild rempli, pas de bild_v) ; la photo lue une fois, puis plus", async () => {
    const { w } = welt(); w.migration = true;
    expect(await _gruppenRpc.lesen("g-1")).toEqual(w.faden(false));
    expect(srv.rufe).toEqual([["team_gruppe_schlank_lesen", { p_gruppe: "g-1" }], ["team_bilder_lesen", { p_gruppen: ["g-1"], p_dispo: false, p_alle: false }]]);
    srv.rufe.length = 0;
    for (let i = 0; i < 3; i++) expect(await _gruppenRpc.lesen("g-1")).toEqual(w.faden(false));
    expect(namen()).toEqual(Array(3).fill("team_gruppe_schlank_lesen"));
    console.log(`[serveur rapide · client] fil d'un groupe (un message) : ${octets(w.faden(false))} octets → ${octets(w.faden(true))} octets par ouverture`);
  });
  it("ÉTAT B, groupe sans photo : bild null, aucune lecture de photo", async () => {
    const { w } = welt(); w.migration = true; w.fadenFoto = false;
    expect(await _gruppenRpc.lesen("g-1")).toEqual(w.faden(false));
    expect(namen()).toEqual(["team_gruppe_schlank_lesen"]);
  });
  it("un refus (non-membre) remonte tel quel", async () => {
    const { w } = welt(); w.migration = true; w.fehler = { code: "42501", message: "Keine Berechtigung" };
    await expect(_gruppenRpc.lesen("g-1")).rejects.toMatchObject({ code: "42501" });
  });
});

describe("les noms suivent la règle de la maison (lib/leseAufrufe.js) : un POST qui ne fait que lire", () => {
  it("dispo_gruppe_seit_lesen et team_gruppe_schlank_lesen sont des Lese-RPCs", async () => {
    const { istLeseRpc } = await import("../../../lib/leseAufrufe.js");
    welt().w.migration = true;
    await dispoGruppeSeit(rpc, "u-1"); await _gruppenRpc.lesen("g-1");
    const neu = namen().filter((n) => n !== "team_bilder_lesen");
    expect(neu).toEqual(["dispo_gruppe_seit_lesen", "team_gruppe_schlank_lesen"]);
    for (const n of neu) expect(istLeseRpc(n)).toBe(true);
  });
});
