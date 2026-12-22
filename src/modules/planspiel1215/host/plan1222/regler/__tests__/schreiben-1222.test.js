// PLAN 1222 · REGLER — enregistrer et revenir : la fonction de l'app, ses arguments, ses refus. Aucun réseau. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { reglerKatalog, reglerNach, reglerNurFuer, reglerUebernehmen, reglerZurueck } from "../index.js";
import { probeQuellen } from "../_probe.js";

/** Un petit serveur d'essai : les portes modifient `q`, les lectures le relisent. */
function welt() {
  const q = probeQuellen(), rufe = [], leser = Object.fromEntries(Object.keys(q).filter((n) => !["bekannt", "stufe5An"].includes(n)).map((n) => [n, async () => structuredClone(q[n])]));
  const ruf = (name, f) => async (a) => { rufe.push([name, a]); return f(a) || { ok: true }; };
  const porten = { leser,
    soll: { sollSetzen: ruf("soll", ({ ziel, geste, wert }) => { q.soll.soll = q.soll.soll.filter((z) => z.ziel !== ziel); if (geste !== "zuruecksetzen") q.soll.soll.push({ ziel, wert, einheit: "anteil", art: "ersetzt" }); }) },
    regler: { fristSetzen: ruf("frist", (a) => { q.regler.fristen = q.regler.fristen.filter((f) => !(f.art === a.art && f.element === a.element && f.portee === a.portee && f.portee_ref === a.ref)); if (a.wert != null) q.regler.fristen.push({ art: a.art, element: a.element, portee: a.portee, portee_ref: a.ref, wert: a.wert, einheit: a.einheit, aktiv: true, herkunft: "leitung" }); }),
      autonomieSetzen: ruf("autonomie", ({ id, stufe }) => { const z = q.autonomie.zeilen.find((x) => x.id === id), vorher = z.stufe; Object.assign(z, { stufe, gesetzt: true }); return { vorher }; }) },
    selbst: { setzen: ruf("selbst", ({ stufe, bereich }) => { if (bereich) { const b = q.selbst.bereiche.find((x) => x.bereich === bereich); b.stufe = stufe; b.wirksam = stufe ?? q.selbst.global; } else q.selbst.global = stufe; }) },
    vertretungSetzen: ruf("vertretung", ({ profil, vertretung }) => { q.regler.matrix.find((m) => m.profil === profil).vertretung = vertretung; }),
    traegerSetzen: ruf("traeger", ({ profil, konten }) => { const p = q.traeger.profile.find((x) => x.profil === profil); p.gewaehlt = konten.map((konto) => ({ konto })); p.konten = konten; }),
    zeileSetzen: ruf("verteilung", ({ id, profile }) => { q.katalog.zeilen.find((z) => z.id === id).v = profile; }),
    profilSetzen: ruf("profilziel", ({ profil, ziel, wert }) => { q.profilziel.soll = q.profilziel.soll.filter((s) => !(s.profil === profil && s.ziel === ziel)); if (wert != null) q.profilziel.soll.push({ profil, ziel, wert }); }),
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
  ["selbst.global", 4, "selbst", { stufe: 4 }], ["selbst.bereich.terrain", "wie_ueberall", "selbst", { stufe: null, bereich: "terrain" }], ["autonomie.z1", 3, "autonomie", { id: "z1", stufe: 3 }],
  ["soll.profil.lnb.ln_3t", 0, "profilziel", { profil: "lnb", ziel: "ln_3t", wert: 0 }], ["soll.profil.qm.nk_5t", 1, "profilziel", { wert: 1 }],
  ["ablauf.D1.x", 4, "ablauf", { ablauf: "D1.x", stufe: 4, grund: "Im Planspiel eingestellt" }], ["schwelle.s5", { min: 20, max: 40 }, "schwelle", { id: "s5", min: 20, max: 40 }],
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
  it("sans droit, Lohn, raison trop courte", async () => {
    expect(await nichts("frist.objektiv.ln_3t", 3, { profil: "lnb" })).toMatch(/Geschäftsführung/); expect(await nichts("selbst.global", 4, { profil: "master" })).toMatch(/nur die Geschäftsführung/);
    expect(await nichts("frist.objektiv.vorschuss_2t", 3)).toMatch(/Lohn/); expect(await nichts("vertretung.lohn", "chefin")).toMatch(/Lohn/); expect(await nichts("ablauf.D1.x", 4, { grund: "x" })).toMatch(/Grund/);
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
