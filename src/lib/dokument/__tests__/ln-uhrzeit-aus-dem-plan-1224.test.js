// 24.12.2026 — L'HEURE EST AU WOCHENPLAN, LE LN GARDE SON VIEUX MANQUE : un geste la prend, un geste la rend, et rien ne s'écrit seul.
// Vraies portes (naissance du plan, ablage, signature), magasin en mémoire, noms inventés.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { emptyBlock } from "../../woche.js";
vi.mock("../../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../../modules/notifications/repository.js", () => ({ notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } } }));

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const N = ["P-Anna Muster", "P-Bert Muster", "P-Cem Muster"];
const SD = { mitarbeiter: [...N, "P-Dora Muster"].map((name, i) => ({ id: "m" + i, name, personalnr: "47" + i, funktionen: ["130 SIPO"] })),
  kunden: [{ name: "P-Infrago", lnwTyp: "infrago", vorlageVersion: "erfunden" }] };
const PROJEKT = { id: "p-of1", name: "P-Projekt Büro", anrs: ["A-9001"], ln_modus: "infrago_buero" };
/** Le plan : l'heure vit au Kasten. Le lundi, la personne 0 a son propre Kasten (`zeit0`), les autres 00:00–08:00 ; `mehr` : un Kasten de plus, la nuit. */
function plan({ zeit0 = "", mehr = "", mehrLeute = ["P-Dora Muster"], stand = null, namen = N } = {}) {
  const kasten = (sid, tage, leute) => { const b = emptyBlock(); b.titles = Array(7).fill("P-Baustelle Muster");
    for (const [d, uhrzeit] of Object.entries(tage)) b.days[d] = { ...b.days[d], uhrzeit, kunde: "P-Infrago", anr: "A-9001", sid: sid + d, ...(stand ? { stand: { von: "P-Dispo", am: stand } } : {}) };
    b.pers = leute.map((name) => ({ perDay: Array(7).fill(null).map((_, d) => (tage[d] === undefined ? {} : { funktion: "130 SIPO", gemeldet: name })) })); return b; };
  return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [kasten("a-", { 0: zeit0 }, namen.slice(0, 1)), kasten("b-", { 0: "00:00-08:00" }, namen.slice(1)), kasten("c-", { 1: "06:00-14:30" }, namen),
    ...(mehr ? [kasten("n-", { 0: mehr }, mehrLeute)] : [])] }];
}
beforeEach(() => {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", { addEventListener: () => {}, atob: (s) => globalThis.atob(s), btoa: (s) => globalThis.btoa(s), storage: {
    async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value) { const r = tisch.get(key); const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v }; }, subscribe() { return () => {}; } } });
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function geboren(start = {}) {
  vi.resetModules();
  const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
  _readFromFuerBank(Object.fromEntries(["ln:projekt_buero_1203", "ln:freigabe_buero_lnprojekt_1204", "ln:audit_fix_1208", "ln:auf_kommando", "dokument:nachfuehren_auf_kommando", "ln:buero_kopf_1212",
    "ln:vorbereitet_nur_auf_wunsch", "ln:bestellung_gebiert", "dokument:unterschrift_nach_freigabe", "dokument:freigabe_je_fassung"].map((k) => [k, "an"])));
  const { dokumentAblage: A } = await import("../ablage.js"), PF = await import("../planFolger.js"), P = await import("../planAbgleich1224.js"), { durchziehen } = await import("../../inSchritten1223.js");
  const { offenePflicht } = await import("../objekt.js"), { gabaritFuerDokument } = await import("../gabarite.js"), { fassungUeberholt } = await import("../fassungStand.js");
  await PF.planFolgen({ weeks: start.weeks || plan(start), stammdaten: start.sd || SD }, { ablage: A, von: "P-Dispo", bueroProjekte: [PROJEKT] });
  const id = (await A.liste()).find((d) => d.vorlage === "LNW-INFRAGO").id;
  const lies = async () => (await A.liste()).find((d) => d.id === id);
  const entwurf = (o, dok) => durchziehen(P.planEntwurfSchritte({ weeks: plan(o), stammdaten: SD }, dok, [PROJEKT]));
  const signieren = async () => { const dok = await lies(); return A.unterschreiben(id, gabaritFuerDokument(dok, { variante: "infrago_buero" }), { zone: "ln_management", bild: STRICH, person: { name: "P-LN", drole: "lnb" }, einsaetze: [], kundenName: "" }); };
  return { A, P, PF, id, lies, entwurf, offenePflicht, fassungUeberholt, signieren };
}
const zeit = (d) => d.zuErgaenzen.filter((z) => /^zeit_/.test(z.feld));
const inhalt = (d) => JSON.parse(JSON.stringify([d.felder, d.tabellen, [...d.zuErgaenzen].sort((a, b) => (a.feld < b.feld ? -1 : 1)), d.zustand]));
const kurz = (l) => l.map((x) => `${x.name} ${x.tag} ${x.jetzt}→${x.plan}`);

describe("L'heure du Wochenplan, prise par un geste", () => {
  it("le plan l'a, le LN non : proposée, prise avec la pause, le manque fermé, la signature ouverte ; le retour remet tout", async () => {
    const { A, P, id, lies, entwurf, offenePflicht, signieren } = await geboren();
    const v0 = await lies(); expect(zeit(v0).map((z) => z.label)).toEqual(["Arbeitszeit — P-Anna Muster, 15.06.2026"]);
    const e = entwurf({ zeit0: "00:00-08:00" }, v0), a = P.planAbgleich(v0, e);
    expect(kurz(a.zeiten)).toEqual(["P-Anna Muster 15.06. →00:00–08:00"]);
    expect(P.planGeaendert(a)).toBe(false); expect(inhalt(await lies())).toEqual(inhalt(v0));   // regarder n'écrit rien
    expect((await P.planGeste(A, id, "zeit", a.zeiten[0], { von: "P-LN" })).refus).toBeUndefined();
    const v1 = await lies(), z = v1.tabellen.blatt1.find((r) => r.name === N[0]);
    expect([z.von, z.bis, z.pause, z.svs]).toEqual(["00:00", "08:00", "30", "7,5"]); expect(offenePflicht(v1).filter((o) => /^zeit/.test(o.feld))).toEqual([]);
    const a1 = P.planAbgleich(v1, e); expect(a1.zeiten).toEqual([]); expect(kurz(a1.genommen)).toEqual(["P-Anna Muster 15.06. 00:00–08:00→"]);
    expect((await P.planGeste(A, id, "zurueck", a1.genommen[0], { von: "P-LN" })).refus).toBeUndefined();
    expect(inhalt(await lies())).toEqual(inhalt(v0));
    await P.planGeste(A, id, "zeit", P.planAbgleich(await lies(), e).zeiten[0], { von: "P-LN" });
    expect((await signieren()).refus).toBeUndefined();
    const s = await P.planGeste(A, id, "zurueck", P.planAbgleich(await lies(), e).genommen[0], { von: "P-LN" });   // signé : plus rien ne bouge
    expect(s.refus.code).toBe("zustand");
  }, 60000);
  it("le vieux texte « 00: 00 - 08:00 » du plan se lit comme l'heure qu'il est", async () => {
    const { P, lies, entwurf } = await geboren(); const { _readFromFuerBank } = await import("../../../data/backendFlag.js"); _readFromFuerBank({ "hotfix:uhrzeit_lesen_1215": "an", "ln:projekt_buero_1203": "an" });
    const d = await lies(); expect(kurz(P.planAbgleich(d, entwurf({ zeit0: "00: 00 - 08:00" }, d)).zeiten)).toEqual(["P-Anna Muster 15.06. →00:00–08:00"]);
  }, 60000);
  it("le plan a changé d'heure depuis (00:00–08:00 → 00:00–10:00) : c'est l'heure d'aujourd'hui, avec sa pause ; une heure écrite à la main n'est pas reprise", async () => {
    const { A, P, id, lies, entwurf } = await geboren({ zeit0: "00:00-08:00" });
    const d = await lies(), e = entwurf({ zeit0: "00:00-10:00" }, d), a = P.planAbgleich(d, e);
    expect(kurz(a.anders)).toEqual(["P-Anna Muster 15.06. 00:00–08:00→00:00–10:00"]); expect(P.planGeaendert(a)).toBe(true);
    await P.planGeste(A, id, "zeit", a.anders[0], { von: "P-LN" });
    expect(P.planGeaendert(P.planAbgleich(await lies(), e))).toBe(false);
    await P.planGeste(A, id, "zurueck", P.planAbgleich(await lies(), e).genommen[0], { von: "P-LN" });
    expect(inhalt(await lies())).toEqual(inhalt(d));
    const { gabaritFuerDokument } = await import("../gabarite.js"), i = d.tabellen.blatt1.findIndex((r) => r.name === N[0]);
    await A.korrigieren(id, gabaritFuerDokument(d, { variante: "infrago_buero" }), { von: "P-LN", aenderungen: [{ art: "zelle", tabelle: "blatt1", zeile: i, feld: "bis", wert: "09:00" }] });
    expect(P.planAbgleich(await lies(), e).anders).toEqual([]);
  }, 60000);
  it("l'heure seulement sur le LN : dit que le plan l'attend encore, rien à prendre", async () => {
    const { A, P, id, lies, entwurf } = await geboren(); const { gabaritFuerDokument } = await import("../gabarite.js"); const d = await lies(), i = d.tabellen.blatt1.findIndex((r) => r.name === N[0]);
    await A.korrigieren(id, gabaritFuerDokument(d, { variante: "infrago_buero" }), { von: "P-LN", aenderungen: [["von", "06:00"], ["bis", "14:00"]].map(([feld, wert]) => ({ art: "zelle", tabelle: "blatt1", zeile: i, feld, wert })) });
    const a = P.planAbgleich(await lies(), entwurf({}, d)); expect(a.planOhne.map((x) => x.name)).toEqual([N[0]]); expect(a.zeiten).toEqual([]);
  }, 60000);
});

describe("Les jours du LN, et eux seuls", () => {
  it("le même chantier court sur plusieurs semaines et mois : le « 15. » d'un autre mois ne se mêle pas au LN", async () => {
    const { P, lies } = await geboren({ zeit0: "00:00-08:00" }); const { durchziehen } = await import("../../inSchritten1223.js"); const d = await lies();
    const mehrere = [["15.06-21.06.26", "2026-06-15"], ["22.06-28.06.26", "2026-06-22"], ["13.07-19.07.26", "2026-07-13"]].map(([tag, monday]) => ({ ...plan({ zeit0: "00:00-08:00" })[0], tag, monday }));
    const monat = { ...SD, kunden: [{ ...SD.kunden[0], lnPeriode: "gesamt" }] };
    const a = P.planAbgleich(d, durchziehen(P.planEntwurfSchritte({ weeks: mehrere, stammdaten: monat }, d, [PROJEKT])));
    expect([a.zeilen, a.planZeilen, P.planGeaendert(a)]).toEqual([6, 6, false]);
    expect(durchziehen(P.planEntwurfSchritte({ weeks: mehrere, stammdaten: SD }, { ...d, zeitraum: { von: "2026-06-15", bis: "2026-07-19" } }, [PROJEKT]))).toBeNull();
  }, 60000);
});

describe("« Plan seither geändert » : la personne choisit", () => {
  it("une Schicht de plus la nuit : montrée, jamais prise seule ; prise, elle est à sa place ; rendue, le LN est celui d'avant", async () => {
    const { A, P, PF, id, lies, entwurf, fassungUeberholt } = await geboren({ zeit0: "00:00-08:00" });
    const d = await lies(), o = { zeit0: "00:00-08:00", mehr: "20:00-06:00", stand: new Date(Date.now() + 1500).toISOString() }, e = entwurf(o, d), a = P.planAbgleich(d, e);
    expect(kurz(a.neu)).toEqual(["P-Dora Muster 15.06. →20:00–06:00"]); expect([a.zeilen, a.planZeilen]).toEqual([6, 7]);
    await PF.planFolgen({ weeks: plan(o), stammdaten: SD }, { ablage: A, von: "P-Dispo", bueroProjekte: [PROJEKT] }); expect(inhalt(await lies())).toEqual(inhalt(d));   // le passage du plan n'écrit rien
    expect((await P.planGeste(A, id, "zeile", a.neu[0], { von: "P-LN", entwurf: e })).refus).toBeUndefined();
    const v = await lies(); expect(v.tabellen.blatt1.map((r) => (r.leer ? "—" : r.name + " " + r.datumLang))).toEqual(e.tabellen.blatt1.map((r) => (r.leer ? "—" : r.name + " " + r.datumLang)));
    expect(v.tabellen.blatt1.map((r) => r.nr)).toEqual(e.tabellen.blatt1.map((r) => r.nr)); expect(P.planGeaendert(P.planAbgleich(v, e))).toBe(false);
    await P.planGeste(A, id, "zurueck", P.planAbgleich(v, e).genommen[0], { von: "P-LN" }); expect(inhalt(await lies())).toEqual(inhalt(d));
    expect(fassungUeberholt(d, plan(o), SD, { jetzt: Date.now() + 9000 })).toBeTruthy();   // sans choix, la porte de signature existante garde son mot
  }, 60000);
  it("la Schicht de plus compte comme couverte dès que sa ligne est au LN, et redevient manquante quand la dernière est rendue", async () => {
    const { A, P, id, lies, entwurf } = await geboren({ zeit0: "00:00-08:00" }); const { abgeleiteteLnIndex, abgeleiteterLn } = await import("../abgeleitet.js");
    const d = await lies(), o = { zeit0: "00:00-08:00", mehr: "20:00-06:00", mehrLeute: ["P-Dora Muster", "P-Eva Muster"] }, e = entwurf(o, d), gedeckt = async (s) => !!abgeleiteterLn(abgeleiteteLnIndex(await A.liste()), s);
    expect([d.sids.slice().sort(), await gedeckt("n-0")]).toEqual([["a-0", "b-0", "c-1"], false]);
    const nimm = async () => P.planGeste(A, id, "zeile", P.planAbgleich(await lies(), e).neu[0], { von: "P-LN", entwurf: e }), gib = async () => P.planGeste(A, id, "zurueck", P.planAbgleich(await lies(), e).genommen[0], { von: "P-LN" });
    await nimm(); expect(await gedeckt("n-0")).toBe(true); await nimm(); expect((await lies()).sids.filter((s) => s === "n-0")).toHaveLength(1);
    await gib(); expect(await gedeckt("n-0")).toBe(true); await gib(); expect(await gedeckt("n-0")).toBe(false); expect((await lies()).sids).toEqual(d.sids);
  }, 60000);
  it("une personne de plus dans une Schicht du LN : ses Schichten ne bougent pas, ni à la prise ni au retour", async () => {
    const { A, P, id, lies, entwurf } = await geboren({ zeit0: "00:00-08:00", namen: N.slice(0, 2) }), d = await lies(), e = entwurf({ zeit0: "00:00-08:00" }, d);
    await P.planGeste(A, id, "zeile", P.planAbgleich(d, e).neu[0], { von: "P-LN", entwurf: e }); expect((await lies()).sids).toEqual(d.sids);
    await P.planGeste(A, id, "zurueck", P.planAbgleich(await lies(), e).genommen[0], { von: "P-LN" }); expect((await lies()).sids).toEqual(d.sids);
  }, 60000);
  it("une personne retirée du plan : dite, la ligne reste", async () => {
    const { P, lies, entwurf } = await geboren({ zeit0: "00:00-08:00" }); const d = await lies();
    const a = P.planAbgleich(d, entwurf({ zeit0: "00:00-08:00", namen: N.slice(0, 2) }, d)); expect(a.weg.map((x) => x.name)).toEqual([N[2], N[2]]);
  }, 60000);
  it("la feuille pleine reçoit une deuxième feuille, et la rend", async () => {
    const viele = [...N, "P-Eva Muster", "P-Finn Muster"], g = await geboren({ zeit0: "00:00-08:00", namen: viele.slice(0, 4) }), v0 = await g.lies(); expect(Object.keys(v0.tabellen).filter((t) => /^blatt/.test(t))).toEqual(["blatt1"]);
    const e = g.entwurf({ zeit0: "00:00-08:00", namen: viele }, v0); expect(Object.keys(e.tabellen).filter((t) => /^blatt/.test(t))).toHaveLength(2);
    for (let n = 0; n < 2; n += 1) expect((await g.P.planGeste(g.A, g.id, "zeile", g.P.planAbgleich(await g.lies(), e).neu[0], { von: "P-LN", entwurf: e })).refus).toBeUndefined();
    const v = await g.lies(); expect(v.tabellen.blatt2.map((r) => r.name || "—")).toEqual(e.tabellen.blatt2.map((r) => r.name || "—")); expect(Object.keys(v.felder).some((k) => k.startsWith("b2_"))).toBe(true);
    for (let n = 0; n < 2; n += 1) await g.P.planGeste(g.A, g.id, "zurueck", g.P.planAbgleich(await g.lies(), e).genommen[0], { von: "P-LN" });
    expect(inhalt(await g.lies())).toEqual(inhalt(v0));
  }, 60000);
});

describe("Six nuits au plan, pas au LN : quel que soit le chemin, elles finissent couvertes, et le retour rend le LN d'avant", () => {
  const TAG = ["P-Tag A", "P-Tag B", "P-Tag C", "P-Tag D"], NACHT = ["P-Nacht U", "P-Nacht V", "P-Nacht W", "P-Nacht X", "P-Nacht Y", "P-Nacht Z"], sechs = [0, 1, 2, 3, 4, 5];
  const sd = { ...SD, mitarbeiter: [...TAG, ...NACHT].map((name, i) => ({ id: "x" + i, name, personalnr: "48" + i, funktionen: ["130 SIPO"] })) };
  /** Une semaine pleine de jour (26 lignes) et, au choix, un Kasten de six nuits : une personne par nuit. */
  const woche = (nacht) => { const k = (sid, u, tage, reihen) => { const b = emptyBlock(); b.titles = Array(7).fill("P-Baustelle Muster");
    for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "P-Infrago", anr: "A-9001", sid: sid + d };
    b.pers = reihen.map((wer) => ({ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d) ? { funktion: "130 SIPO", gemeldet: wer(d) } : {})) })); return b; };
    return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [k("a-", "00:00-08:00", [...sechs, 6], [() => TAG[0], () => TAG[1]]), k("b-", "08:00-16:00", sechs, [() => TAG[2], () => TAG[3]]),
      ...(nacht ? [k(nacht.sid, nacht.u, sechs, [(d) => (nacht.leute || NACHT)[d]])] : [])] }]; };
  const heute = { sid: "n-", u: "20:00-06:00" };
  it.each([
    ["six personnes de plus", null, heute, "neu"], ["des personnes qui ont aussi un poste ce jour-là", null, { ...heute, leute: [...TAG, TAG[0], TAG[1]] }, "neu"],
    ["le Kasten refait, avec une autre heure", { sid: "f-", u: "22:00-06:00" }, heute, "anders"], ["le Kasten refait, même heure : la ligne est juste, seule la Schicht manque", { sid: "f-", u: "20:00-06:00" }, heute, "schicht"],
  ])("%s", async (_, vorher, jetzt, wo) => {
    const { A, P, id, lies, offenePflicht } = await geboren({ weeks: woche(vorher), sd }), { abgeleiteteLnIndex, abgeleiteterLn } = await import("../abgeleitet.js"), { durchziehen } = await import("../../inSchritten1223.js");
    const d0 = await lies(), e = durchziehen(P.planEntwurfSchritte({ weeks: woche(jetzt), stammdaten: sd }, d0, [PROJEKT])), ab = async () => P.planAbgleich(await lies(), e), gedeckt = (d) => sechs.filter((n) => abgeleiteterLn(abgeleiteteLnIndex([d]), "n-" + n)).length;
    expect([(await ab())[wo].length, P.planGeaendert(await ab()), gedeckt(d0)]).toEqual([6, true, 0]);
    for (let n = 0; n < 6; n += 1) expect((await P.planGeste(A, id, { neu: "zeile", anders: "zeit", schicht: "schicht" }[wo], (await ab())[wo][0], { von: "P-LN", entwurf: e })).refus).toBeUndefined();
    const v = await lies(); expect([gedeckt(v), P.planGeaendert(await ab()), (await ab()).zeilen, offenePflicht(v).length]).toEqual([6, false, 32, 0]);
    expect(Object.keys(v.tabellen).filter((t) => /^blatt/.test(t))).toEqual(Object.keys(e.tabellen).filter((t) => /^blatt/.test(t)));
    for (let n = 0; n < 6; n += 1) expect((await P.planGeste(A, id, "zurueck", (await ab()).genommen[0], { von: "P-LN" })).refus).toBeUndefined();
    const w = await lies(); expect(inhalt(w)).toEqual(inhalt(d0)); expect(w.sids.slice().sort()).toEqual(d0.sids.slice().sort());
  }, 60000);
  it("« Alle übernehmen » : une seule écriture, le même LN que les boutons un par un ; « Alle rückgängig » rend le LN d'avant ; ce qui n'était pas montré reste", async () => {
    const jetzt = woche(heute); jetzt[0].blocks[0].days[1].uhrzeit = "00:00-10:00"; const { durchziehen } = await import("../../inSchritten1223.js"), ohneZeit = (o) => JSON.parse(JSON.stringify(o, (k, v) => (k === "am" || k === "geaendertAm" || k === "verlauf" ? undefined : v)));
    const lauf = async (alle) => { const g = await geboren({ weeks: woche(null), sd }), d0 = await g.lies(), e = durchziehen(g.P.planEntwurfSchritte({ weeks: jetzt, stammdaten: sd }, d0, [PROJEKT])), ab = async () => g.P.planAbgleich(await g.lies(), e);
      const l = g.P.planPosten(await ab(), { buero: true }); expect(l.map((x) => x[0]).sort()).toEqual(["zeile", "zeile", "zeile", "zeile", "zeile", "zeile", "zeit", "zeit"]); let n = 0; const o = { von: "P-LN", entwurf: e };
      const sp = vi.spyOn(g.A, "speichern"); if (alle) { const r = await g.P.planGeste(g.A, g.id, "alle", l, o); expect([r.refus, r.zahl, r.hinweis]).toEqual([undefined, 8, null]); } else for (;;) { const [p] = g.P.planPosten(await ab(), { buero: true }); if (!p) break; await g.P.planGeste(g.A, g.id, p[0], p[1], o); }
      n = sp.mock.calls.length; return { g, d0, n, ab, o, v: await g.lies() }; };
    const einzeln = await lauf(false), v1 = ohneZeit(einzeln.v); window.storage.set("state:dokumente", "[]"); const x = await lauf(true);
    expect([einzeln.n, x.n]).toEqual([8, 1]); const gl = (d) => { const { id, wurzel, erstelltAm, ...r } = ohneZeit(d); void id; void wurzel; void erstelltAm; return r; }; expect(gl(x.v)).toEqual(gl(v1)); expect(x.v.verlauf.length).toBe(einzeln.v.verlauf.length);
    const gen = (await x.ab()).genommen.map((y) => ["zurueck", y]); expect((await x.g.P.planGeste(x.g.A, x.g.id, "alle-zurueck", gen, x.o)).zahl).toBe(8); const w = await x.g.lies(); expect(inhalt(w)).toEqual(inhalt(x.d0)); expect(w.sids.slice().sort()).toEqual(x.d0.sids.slice().sort());
    const l = x.g.P.planPosten(await x.ab(), { buero: true }); await x.g.P.planGeste(x.g.A, x.g.id, "alle", l.slice(0, 3), x.o); expect(x.g.P.planPosten(await x.ab(), { buero: true })).toHaveLength(5);
  }, 60000);
  it("un LN d'un mois entier se compare aussi ; plus d'un mois, jamais (InfraGO n'imprime que le jour)", async () => {
    const { P, lies } = await geboren({ zeit0: "00:00-08:00" }), { durchziehen } = await import("../../inSchritten1223.js"), d = await lies();
    const mit = (von, bis) => P.planAbgleich({ ...d, zeitraum: { von, bis } }, durchziehen(P.planEntwurfSchritte({ weeks: plan({ zeit0: "00:00-08:00", mehr: "20:00-06:00" }), stammdaten: SD }, { ...d, zeitraum: { von, bis } }, [PROJEKT])));
    expect(kurz(mit("2026-05-25", "2026-06-24").neu)).toEqual(["P-Dora Muster 15.06. →20:00–06:00"]); expect(kurz(mit("2026-06-01", "2026-06-30").neu)).toHaveLength(1); expect(mit("2026-06-01", "2026-07-05")).toBeNull();
  }, 60000);
});
