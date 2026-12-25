// PLAN 1222 · REGLER — enregistrer et revenir : la fonction de l'app, ses arguments, ses refus. Aucun réseau. DONNÉES INVENTÉES.
import { describe, it, expect, vi } from "vitest";
vi.mock("../../../../../../lib/schalterKarte.js", async (orig) => { const o = await orig(); return { ...o, schalterAn: (k) => k === "fix:soll_bedingung_1222" || o.schalterAn(k) }; });
vi.mock("../../../../../zwillingRegler/selbst/schwellenZahlen.js", async (orig) => ({ ...(await orig()), schwellenAdminAn: () => true }));
import { reglerKatalog, reglerNach, reglerNurFuer, reglerUebernehmen, reglerLesen, reglerZurueck, kundenListe, reglerFuerKunde, kundeUebernehmen, kundeZurueck } from "../index.js";
import { probeQuellen } from "../_probe.js";
import { fristRegler } from "../../../../../zwillingRegler/einstellungen1225/laden1225.js";

/** Un petit serveur d'essai : les portes modifient `q`, les lectures le relisent. */
function welt() {
  const q = { ...probeQuellen(), betriebswerteAn: true, betriebswerte: { darf_regeln: true, werte: [["deadline_bestaetigung_h", 24], ["erinnerung_stufen_intervall_h", 12], ["ln_eskalation_ablehnungen", 2], ["vorabfahrt_erinnerung_h", 96], ["vorabfahrt_dringend_h", 48], ["vorabfahrt_alarm_h", 24], ["vorabfahrt_ersatz_h", 8]].map(([schluessel, wert]) => ({ schluessel, wert })) }, schwellenAn: true, schwellen: { darf: true, zahlen: [["stufe3_faelle", 10], ["stufe4_faelle", 30], ["stufe5_faelle", 5]].map(([schluessel, n]) => ({ schluessel, wert: n, standard: n, geaendert_am: null })) } }, rufe = [], leser = Object.fromEntries(Object.keys(q).filter((n) => !["bekannt", "stufe5An", "schwellenAn", "betriebswerteAn", "bedingungSollAn"].includes(n)).map((n) => [n, async () => structuredClone(q[n])]));
  const ruf = (name, f) => async (a) => { rufe.push([name, a]); return f(a) || { ok: true }; };
  const porten = { leser,
    soll: { sollSetzen: ruf("soll", ({ ziel, geste, wert }) => { q.soll.soll = q.soll.soll.filter((z) => z.ziel !== ziel); if (geste !== "zuruecksetzen") q.soll.soll.push({ ziel, wert, einheit: "anteil", art: "ersetzt" }); }) },
    regler: { fristSetzen: ruf("frist", (a) => { q.regler.fristen = q.regler.fristen.filter((f) => !(f.art === a.art && f.element === a.element && f.portee === a.portee && f.portee_ref === a.ref)); if (a.wert != null) q.regler.fristen.push({ art: a.art, element: a.element, portee: a.portee, portee_ref: a.ref, wert: a.wert, einheit: a.einheit, aktiv: true, herkunft: "leitung" }); }),
      autonomieSetzen: ruf("autonomie", ({ id, stufe }) => { const z = q.autonomie.zeilen.find((x) => x.id === id), vorher = z.stufe; Object.assign(z, { stufe, gesetzt: true }); return { vorher }; }) },
    selbst: { setzen: ruf("selbst", ({ stufe, bereich }) => { if (bereich) { const b = q.selbst.bereiche.find((x) => x.bereich === bereich); b.stufe = stufe; b.wirksam = stufe ?? q.selbst.global; } else q.selbst.global = stufe; }) },
    vertretungSetzen: ruf("vertretung", ({ profil, vertretung }) => { q.regler.matrix.find((m) => m.profil === profil).vertretung = vertretung; }),
    bedingungSetzen: ruf("bedingung", ({ key, wert }) => { const ziel = `bedingung:${key}`; q.soll.soll = q.soll.soll.filter((z) => z.ziel !== ziel); if (wert != null) q.soll.soll.push({ ziel, wert, einheit: key === "kraftstoff" ? "faelle" : "stunden" }); }),
    traegerSetzen: ruf("traeger", ({ profil, konten }) => { const p = q.traeger.profile.find((x) => x.profil === profil); p.gewaehlt = konten.map((konto) => ({ konto })); p.konten = konten; }),
    zeileSetzen: ruf("verteilung", ({ id, profile }) => { q.katalog.zeilen.find((z) => z.id === id).v = profile; }),
    profilSetzen: ruf("profilziel", ({ profil, ziel, wert }) => { q.profilziel.soll = q.profilziel.soll.filter((s) => !(s.profil === profil && s.ziel === ziel)); if (wert != null) q.profilziel.soll.push({ profil, ziel, wert }); }),
    betriebswertSetzen: ruf("betriebswert", ({ key, wert }) => { q.betriebswerte.werte.find((z) => z.schluessel === key).wert = wert; }),
    schwelleZahl: ruf("schwelleZahl", ({ schluessel, wert }) => { q.schwellen.zahlen.find((z) => z.schluessel === schluessel).wert = wert; }),
    schwelleSetzen: ruf("schwelle", ({ min, max }) => { q.stufe5.zeilen[0].grenzen = { min, max, aktiv: true }; }), schwelleAus: ruf("schwelleAus", () => { q.stufe5.zeilen[0].grenzen = null; }),
    ablauf: ruf("ablauf", ({ stufe }) => { q.pult.domaenen[0].ablaeufe[0].stufe = stufe; }),
  };
  return { q, rufe, porten, o: { profil: "chefin", porten }, katalog: (profil = "chefin") => reglerKatalog({ quellen: structuredClone(q), profil }) };
}
const FAELLE = [
  ["soll.glied.3", 92, "soll", { ziel: "glied:3", geste: "ersetzen", wert: 0.92 }], ["soll.glied.5", 85, "soll", { ziel: "glied:5", wert: 0.85 }],
  ["frist.objektiv.ln_3t", 3, "frist", { art: "objektiv", element: "ln_3t", portee: "firma", ref: "", wert: 3, einheit: "werktage" }], ["frist.objektiv.ruecklauf_2t", 1, "frist", { wert: 1 }],
  ["vertretung.lnb", "projektmanager", "vertretung", { profil: "lnb", vertretung: "projektmanager" }], ["vertretung.qm", "keine", "vertretung", { vertretung: null }],
  ["traeger.fuhrpark", ["k2"], "traeger", { profil: "fuhrpark", konten: ["k2"] }], ["verteilung.z1", ["einsatzleiter"], "verteilung", { id: "z1", profile: ["einsatzleiter"] }],
  ["soll.bedingung.unterkunft", 8, "bedingung", { key: "unterkunft", wert: 8 }], ["soll.bedingung.kraftstoff", 2, "bedingung", { key: "kraftstoff", wert: 2 }],
  ["selbst.global", 4, "selbst", { stufe: 4 }], ["selbst.bereich.terrain", "wie_ueberall", "selbst", { stufe: null, bereich: "terrain" }], ["autonomie.z1", 3, "autonomie", { id: "z1", stufe: 3 }],
  ["soll.profil.lnb.ln_3t", 0, "profilziel", { profil: "lnb", ziel: "ln_3t", wert: 0 }], ["soll.profil.qm.nk_5t", 1, "profilziel", { wert: 1 }],
  ["ablauf.D1.x", 4, "ablauf", { ablauf: "D1.x", stufe: 4, grund: "Im Digitalen Zwilling eingestellt" }], ["schwelle.s5", { min: 20, max: 40 }, "schwelle", { id: "s5", min: 20, max: 40 }],
  ["betriebswert.vorabfahrt_dringend_h", 60, "betriebswert", { key: "vorabfahrt_dringend_h", wert: 60, erwartet: 48 }], ["betriebswert.ln_eskalation_ablehnungen", 3, "betriebswert", { key: "ln_eskalation_ablehnungen", wert: 3, erwartet: 2 }],
  ["schwelle.zahl.stufe3_faelle", 12, "schwelleZahl", { schluessel: "stufe3_faelle", wert: 12 }], ["schwelle.zahl.stufe5_faelle", 1, "schwelleZahl", { schluessel: "stufe5_faelle", wert: 1 }],
];
const stand = (w, id) => { const h = reglerNach(w.katalog(), id).heute; return [h.wert, h.text]; };

describe("Übernehmen puis Rückgängig, pour chaque sorte", () => {
  it.each(FAELLE)("%s", async (id, wert, name, args) => {
    const w = welt(), vorher = stand(w, id), r = reglerNach(w.katalog(), id);
    const a = await reglerUebernehmen(r, wert, { ...w.o, quellen: structuredClone(w.q) });
    expect(a).toMatchObject({ ok: true, beleg: { id, vorherText: vorher[1] } }); expect(w.rufe).toHaveLength(1); expect(w.rufe[0][0]).toBe(name); expect(w.rufe[0][1]).toMatchObject(args);
    expect(stand(w, id)[0]).toEqual(wert); expect(a.beleg.nachherText).toBe(stand(w, id)[1]);
    const z = await reglerZurueck(a.beleg, { ...w.o, quellen: a.quellen });
    expect(z.ok, z.text).toBe(true); expect(stand(w, id)).toEqual(vorher);
  });
  it("les Fristen de l'entreprise : les lignes de « Einstellungen » de l'app, un ordre qui tient, et seulement pour qui les demande", async () => {
    const w = welt(), alle = (q) => reglerKatalog({ quellen: structuredClone(q), profil: "einsatzleiter" }).regler.filter((r) => r.art === "betriebswert"), l = alle(w.q), app = fristRegler(w.q.betriebswerte);
    const kurz = (r) => [r.id, r.name, r.satz, r.heute.wert, r.heute.text, r.heute.herkunft.key, r.darf.ja]; expect(l.map(kurz)).toEqual(app.map(kurz)); expect(l).toHaveLength(7);
    const g = (k, von = l) => { const r = von.find((x) => x.id === `betriebswert.vorabfahrt_${k}_h`).grenzen; return [r.min, r.max]; }; expect([g("erinnerung"), g("dringend"), g("alarm"), g("ersatz")]).toEqual([[49, 336], [25, 95], [9, 47], [1, 23]]);
    expect(alle({ ...w.q, betriebswerteAn: undefined })).toEqual([]); expect(alle({ ...w.q, betriebswerte: null }).every((r) => r.heute.nichtGelesen && !r.darf.ja)).toBe(true); expect(alle({ ...w.q, betriebswerte: { ...w.q.betriebswerte, darf_regeln: false } }).some((r) => r.darf.ja)).toBe(false);
    const rufe = [], leser = { betriebswerte: async () => { rufe.push(1); return w.q.betriebswerte; } }; expect((await reglerLesen({ leser })).betriebswerteAn).toBeUndefined(); expect(rufe).toHaveLength(0); expect((await reglerLesen({ leser, betriebswerte: true })).betriebswerte.werte).toHaveLength(7);
  });
  it("ab wie vielen Fällen : mots, bornes, droit et clé comme dans « Selbstständigkeit »", () => {
    const w = welt(), z = (n, q = w.q) => reglerNach(reglerKatalog({ quellen: structuredClone(q), profil: "master" }), `schwelle.zahl.stufe${n}_faelle`);
    expect([z(3), z(4), z(5)].map((r) => [r.heute.text, r.heute.herkunft.key, r.grenzen.min, r.grenzen.max, r.darf.ja])).toEqual([["10 Ausführungen", "standard", 1, 30, true], ["30 Ausführungen", "standard", 10, 500, true], ["5 Fälle", "standard", 1, 500, true]]);
    w.q.schwellen.zahlen[0].wert = 20; expect(z(3)).toMatchObject({ heute: { herkunft: { key: "leitung" } }, empfohlen: { wert: 10 } }); expect(z(4).grenzen.min).toBe(20);
    expect(z(3, { ...w.q, schwellen: { ...w.q.schwellen, darf: false } }).darf.ja).toBe(false); expect(z(3, { ...w.q, schwellen: null }).heute.nichtGelesen).toBeTruthy();
    expect(z(3, { ...w.q, schwellenAn: false })).toBeNull();
  });
  it("une Frist déjà réglée revient à SA valeur d'avant (5), jamais effacée ; pour une Baustelle, à celle du Betrieb", async () => {
    const w = welt(), r = reglerNach(w.katalog(), "frist.objektiv.ln_3t"), a = await reglerUebernehmen(r, 3, w.o); await reglerZurueck(a.beleg, w.o);
    expect(w.rufe[1][1]).toMatchObject({ wert: 5, einheit: "werktage" });
    const p = reglerNurFuer(w.katalog(), r, { projekt: "Baustelle A" }), b = await reglerUebernehmen(p, 2, w.o);
    expect(w.rufe[2][1]).toMatchObject({ portee: "projekt", ref: "Baustelle A", wert: 2 }); expect((await reglerZurueck(b.beleg, w.o)).ok).toBe(true); expect(w.rufe[3][1]).toMatchObject({ portee: "projekt", wert: null });
  });
  it("le Soll dérivé, conseillé : « bestätigen » avec la valeur exacte et son origine, comme le Leitstand", async () => {
    const w = welt(), r = reglerNach(w.katalog(), "soll.glied.3"); await reglerUebernehmen(r, r.empfohlen.wert, w.o);
    expect(w.rufe[0][1]).toMatchObject({ geste: "bestaetigen", wert: r.abgeleitet.wert, abgeleitet: r.abgeleitet });
  });
});

describe("ce qui ne part pas", () => {
  const nichts = async (id, wert, o = {}, vor = null) => { const w = welt(), r = reglerNach(w.katalog(o.profil), id); if (vor) vor(w); const a = await reglerUebernehmen(r, wert, { ...w.o, ...o }); expect(a.ok).toBe(false); expect(w.rufe).toEqual([]); return a.text; };
  it("valeur fausse, valeur déjà en vigueur, choix fermé", async () => {
    expect(await nichts("frist.objektiv.ln_3t", 900)).toMatch(/von 1 bis 20 Werktage/); expect(await nichts("frist.objektiv.ln_3t", "")).toMatch(/Zahl/); expect(await nichts("frist.objektiv.ln_3t", 5)).toMatch(/gilt schon/);
    expect(await nichts("vertretung.lnb", "lohn")).toMatch(/geht hier nicht/); expect(await nichts("verteilung.z1", [])).toMatch(/Mindestens/); expect(await nichts("schwelle.s5", { min: 40, max: 20 })).toMatch(/kleiner/);
  });
  it("sans droit, Lohn, raison trop longue", async () => {
    expect(await nichts("frist.objektiv.ln_3t", 3, { profil: "lnb" })).toMatch(/Geschäftsführung/); expect(await nichts("selbst.global", 4, { profil: "master" })).toMatch(/nur die Geschäftsführung/);
    expect(await nichts("frist.objektiv.vorschuss_2t", 3)).toMatch(/Lohn/); expect(await nichts("vertretung.lohn", "chefin")).toMatch(/Lohn/); expect(await nichts("ablauf.D1.x", 4, { grund: "x".repeat(301) })).toMatch(/Grund/);
  });
  it("quelqu'un a changé la valeur entre-temps, le droit a été retiré, ou la lecture tombe : rien n'est écrit", async () => {
    expect(await nichts("frist.objektiv.ln_3t", 3, {}, (w) => { w.q.regler.fristen[0].wert = 4; })).toMatch(/seitdem geändert/);
    expect(await nichts("frist.objektiv.ln_3t", 3, {}, (w) => { w.q.regler.darf_regeln = false; })).toMatch(/Recht/);
    expect(await nichts("frist.objektiv.ln_3t", 3, {}, (w) => { w.porten.leser.regler = async () => { throw new Error("x"); }; })).toMatch(/nicht lesbar/);
  });
  it("un droit passé par l'écran ne peut jamais en ajouter un", async () => {
    const w = welt(), r = reglerNach(w.katalog(), "frist.objektiv.ln_3t"); w.q.regler.darf_regeln = false;
    expect((await reglerUebernehmen(r, 3, { ...w.o, rechte: { reglerRegeln: true } })).ok).toBe(false); expect(w.rufe).toEqual([]);
  });
  it("Rückgängig refuse si la valeur a encore changé ; le refus du serveur est dit en mots", async () => {
    const w = welt(), a = await reglerUebernehmen(reglerNach(w.katalog(), "frist.objektiv.ln_3t"), 3, w.o); w.q.regler.fristen.find((f) => f.portee === "firma").wert = 9;
    expect((await reglerZurueck(a.beleg, w.o)).text).toMatch(/seitdem geändert/); expect(w.rufe).toHaveLength(1);
    const v = welt(); v.porten.regler.fristSetzen = async () => ({ fehler: true, code: "42501" });
    expect(await reglerUebernehmen(reglerNach(v.katalog(), "frist.objektiv.ln_3t"), 3, v.o)).toMatchObject({ ok: false, code: "42501", text: expect.stringMatching(/Recht/) });
  });
});

describe("une Frist pour un client : la même sur chacune de ses Baustellen", () => {
  const tag = (baustelle, kunde) => ({ titles: [baustelle], days: [{ baustelle, kunde, uhrzeit: "06:00-14:30" }], pers: [{ perDay: [{ gemeldet: "Probe" }] }] });
  const mit = () => { const w = welt(); w.q.leitstand.weeks = [{ tag: "KW51", monday: "2026-12-14", blocks: [tag("Baustelle A", "Kunde X"), tag("Baustelle B", "Kunde X"), tag("Baustelle C", "Kunde Y")] }]; const k = w.katalog(); return { ...w, g: reglerFuerKunde(k, reglerNach(k, "frist.objektiv.ln_3t"), "Kunde X"), k }; };
  const projekte = (w) => w.q.regler.fristen.filter((f) => f.portee === "projekt").map((f) => [f.portee_ref, f.wert]).sort();
  it("les clients et leurs Baustellen ; pas lu = null", () => {
    const w = mit();
    expect(kundenListe(w.q)).toEqual([{ kunde: "Kunde X", baustellen: ["Baustelle A", "Baustelle B"] }, { kunde: "Kunde Y", baustellen: ["Baustelle C"] }]);
    expect(kundenListe({})).toBeNull(); expect(w.g).toMatchObject({ heuteText: "je Baustelle verschieden", baustellen: ["Baustelle A", "Baustelle B"] });
    expect(reglerFuerKunde(w.k, reglerNach(w.k, "frist.objektiv.ln_3t"), "Fremd")).toBeNull(); expect(reglerFuerKunde(w.k, reglerNach(w.k, "soll.glied.3"), "Kunde X")).toBeNull();
  });
  it("posée, puis remise : chaque Baustelle retrouve SA valeur", async () => {
    const w = mit(), a = await kundeUebernehmen(w.g, 4, w.o);
    expect(a).toMatchObject({ ok: true, text: "Übernommen für 2 Baustellen. Es steht im Verlauf." }); expect(projekte(w)).toEqual([["Baustelle A", 4], ["Baustelle B", 4]]);
    expect(await kundeZurueck(a.belege, { ...w.o, quellen: a.quellen })).toMatchObject({ ok: true, belege: [] }); expect(projekte(w)).toEqual([["Baustelle B", 2]]);
  });
  it("là où la valeur vaut déjà, rien ne part", async () => { const w = mit(); expect((await kundeUebernehmen(w.g, 2, w.o)).belege).toHaveLength(1); expect(w.rufe).toHaveLength(1); });
  it("refus à la deuxième : la première est remise, et c'est dit", async () => {
    const w = mit(), setzen = w.porten.regler.fristSetzen; w.porten.regler.fristSetzen = async (a) => (a.ref === "Baustelle B" ? { fehler: true, code: "42501" } : setzen(a));
    const a = await kundeUebernehmen(w.g, 4, w.o); expect(a).toMatchObject({ ok: false, belege: [] }); expect(a.text).toContain("Es wurde nichts geändert."); expect(projekte(w)).toEqual([["Baustelle B", 2]]);
  });
});
