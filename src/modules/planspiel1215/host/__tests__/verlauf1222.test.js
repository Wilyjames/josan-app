// VERLAUF 1222 (planspiel:tempo_1222 ; audit du Chef §3 bis « Verlauf », A3 ; §9) — le lecteur pur et l'horloge de la relecture. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { verlaufDerWoche, abschnitt, bisWann, wertSicher, uhrText, mitternacht, korrekturText } from "../../lesen/verlauf1222.js";
import { verlaufBauen, JE_TAKT } from "../verlauf1222.js";
import { modusLage, zurueckZuJetzt, modusStarten, _modusLeer } from "../plan1222/leben/modus.js";

const MO = "2026-12-14", J = Date.parse("2026-12-22T11:00:00Z"), ts = (tag, zeit) => new Date(mitternacht(tag) + (Number(zeit.slice(0, 2)) * 60 + Number(zeit.slice(3))) * 60000).toISOString();
const e = (id, tag, zeit, domaene, aktion, rest = {}) => ({ id, ts: ts(tag, zeit), domaene, aktion, rolle: "dispo", ...rest });
const E = [
  e("b", MO, "09:10", "material", "ausgegeben"), e("a", MO, "05:40", "plan", "bestaetigt"), e("a", MO, "05:40", "plan", "bestaetigt"),   // la même entrée lue deux fois
  e("p", MO, "10:00", "lohnfreigabe", "freigegeben"), e("d", MO, "11:00", "plan", "bestaetigt", { demo: true }),
  e("k", "2026-12-16", "10:00", "plan", "geaendert", { ref: { korrigiert: "a" }, vorher: "offen", nachher: "bestaetigt" }),
  e("n", "2026-12-16", "10:30", "plan", "geaendert", { ref: { korrigiert: "a" }, vorher: "Muster, Max", nachher: "Beispiel, Eva" }),
  e("u", "2026-12-16", "11:30", "abwesenheit", "krank_gemeldet", { ref: { korrigiert: "a" }, vorher: "offen", nachher: "genehmigt" }),
  e("z", "2026-12-21", "08:00", "plan", "bestaetigt"),   // la semaine d'après
];
const woche = (x = {}) => verlaufDerWoche({ eintraege: E, netz: null, montag: MO, jetzt: J, ...x });

describe("les faits d'une semaine", () => {
  it("dans l'ordre de réception, une seule fois ; paie, démo et autre semaine : jamais", () => {
    const V = woche(); expect(V.gelesen).toBe(true); expect(V.fakten.map((f) => uhrText(f.t))).toEqual(["14.12., 05:40", "14.12., 09:10", "16.12., 10:00", "16.12., 10:30", "16.12., 11:30"]);
    expect(V.tage.map((d) => d.n)).toEqual([2, 0, 3, 0, 0, 0, 0]); expect(JSON.stringify(V)).not.toMatch(/lohn/i);
  });
  it("pas lu ≠ rien : null → gelesen false ; [] → gelesen true ; Netz-Motor non lu ou trop ancien : dit", () => {
    expect(woche({ eintraege: null }).gelesen).toBe(false); expect(woche({ eintraege: [] })).toMatchObject({ gelesen: true, fakten: [] });
    expect(woche().netzGelesen).toBe(false); expect(woche({ netz: { vorschlaege: [] } }).netzGelesen).toBe(true); expect(woche({ netz: { vorschlaege: [] }, montag: "2026-10-05" }).netzGelesen).toBe(false);
  });
  it("une correction tardive : à SON heure, avec l'heure du fait, l'ancienne et la nouvelle valeur ; jamais un nom, jamais une absence", () => {
    const [k, n, u] = woche().fakten.slice(2);
    expect(k.korrekturText).toBe("Korrektur zu 14.12., 05:40: vorher offen, jetzt bestätigt");
    expect(n.korrekturText).toBe("Korrektur zu 14.12., 05:40: alter und neuer Wert stehen im Verlauf der App"); expect(u.korrektur.werte).toBe(false);
    expect(JSON.stringify(woche())).not.toMatch(/Muster|Beispiel|krank/i); expect(korrekturText({ zu: null, werte: false })).toMatch(/^Korrektur eines früheren Eintrags/);
    expect(["bestätigt", "2026-12-14", "09:10", "12,50", "Max", "", null].map(wertSicher)).toEqual(["bestätigt", "14.12.2026", "09:10", null, null, null, null]);
  });
  it("ce qui n'était pas encore arrivé à l'heure montrée n'y est pas ; le futur jamais", () => {
    const V = woche(); expect(bisWann(V.fakten, Date.parse(ts(MO, "05:40")))).toBe(1); expect(bisWann(V.fakten, Date.parse(ts("2026-12-16", "09:59")))).toBe(2);
    expect(woche({ jetzt: Date.parse(ts("2026-12-16", "10:15")) }).fakten).toHaveLength(3); expect(woche({ montag: "2026-12-28" }).fakten).toEqual([]);
  });
  it("début et fin à l'heure pleine ; un jour sans fait : null ; semaine du changement d'heure", () => {
    const A = abschnitt(woche(), MO); expect([uhrText(A.von), uhrText(A.bis)]).toEqual(["14.12., 05:00", "14.12., 10:00"]); expect(abschnitt(woche(), "2026-12-15")).toBeNull();
    const V = verlaufDerWoche({ eintraege: [e("s", "2026-10-25", "04:00", "plan", "bestaetigt")], montag: "2026-10-19", jetzt: J }); expect(V.tage[6].n).toBe(1); expect((mitternacht("2026-10-26") - mitternacht("2026-10-25")) / 3600000).toBe(25);
  });
});

describe("la relecture", () => {
  let jetzt, ticks, gesehen, arg, v, app;
  const warten = () => new Promise((r) => setTimeout(r, 0));
  const bauen = async (eintraege = E) => {
    app = { _q: { netzVerlauf: { vorschlaege: [] } } }; v = verlaufBauen(app, { uhr: () => jetzt, takt: (f) => { ticks.push(f); return ticks.length; }, taktAus: () => { ticks.length = 0; }, porten: { lesbar: async () => true, lesen: async (a) => { arg.push(a); return eintraege ? { eintraege, abgeschnitten: false } : null; } } });
    v.hoeren((art, d) => gesehen.push([art, d])); v.woche(MO); await warten(); await warten();
  };
  const takt = (n = 1) => { for (let k = 0; k < n && ticks.length; k += 1) ticks[0](); };
  beforeEach(() => { _modusLeer(); jetzt = J; ticks = []; gesehen = []; arg = []; });

  it("lit la semaine choisie une seule fois, exactement ses bornes ; rien pour une semaine à venir", async () => {
    await bauen(); v.woche(MO); v.woche(MO); expect(arg).toHaveLength(1); expect(arg[0]).toMatchObject({ von: "2026-12-13T23:00:00.000Z", bis: "2026-12-20T22:59:59.999Z" });
    expect(v.woche("2026-12-28").kommt).toBe(true); expect(arg).toHaveLength(1);
  });
  it("lecture, pause, pas suivant, vitesse ; l'heure montrée passe par le contrat des modes", async () => {
    await bauen(); v.tag(MO); v.los(); expect(modusLage()).toMatchObject({ id: "verlauf", titel: "Montag", uhr: "14.12., 05:00", stand: "22.12., 12:00" });
    takt(4); expect(v.stand()).toMatchObject({ uhr: "14.12., 05:15", n: 0, laeuft: true }); v.tempo(60); takt(4); expect(v.stand()).toMatchObject({ uhr: "14.12., 06:15", n: 1 }); expect(modusLage().uhr).toBe("14.12., 06:15");
    v.halt(); expect(v.stand().laeuft).toBe(false); expect(ticks).toHaveLength(0); v.schritt(); expect(v.stand()).toMatchObject({ uhr: "14.12., 09:10", n: 2, laeuft: false });
  });
  it("jamais de boucle : elle s'arrête à la fin ; relancée, elle s'annonce", async () => {
    await bauen(); v.tag(MO); v.tempo(60); v.los(); takt(100); expect(v.stand()).toMatchObject({ fertig: true, laeuft: false, n: 2, uhr: "14.12., 10:00", runde: 1 }); expect(ticks).toHaveLength(0);
    v.los(); expect(v.stand()).toMatchObject({ runde: 2, n: 0, uhr: "14.12., 05:00" }); expect(modusLage().titel).toBe("Montag · Wiederholung 2");
  });
  it("chaque fait est dit une seule fois ; un pic : tous comptés, au plus trois dessinés", async () => {
    await bauen(Array.from({ length: 100 }, (_, i) => e(`x${i}`, MO, "08:30", "plan", "bestaetigt"))); v.tag(MO); v.tempo(60); v.los(); takt(100);
    const S = gesehen.filter(([a, d]) => a === "schritt" && d.fakten.length); expect(S).toHaveLength(1); expect(S[0][1]).toMatchObject({ mehr: 100 - JE_TAKT }); expect(S[0][1].fakten).toHaveLength(JE_TAKT); expect(v.stand()).toMatchObject({ n: 100, gesamt: 100 });
  });
  it("« Zurück zu Jetzt », un autre mode ou une autre semaine la terminent ; PL_APP n'a pas bougé (A3)", async () => {
    await bauen(); const vor = JSON.stringify(app); v.los(); takt(3); zurueckZuJetzt(); expect(v.stand().an).toBe(false); expect(ticks).toHaveLength(0); expect(modusLage().ruhe).toBe(true);
    v.los(); takt(2); const a = modusStarten("simulation", { titel: "Fall A" }); expect(v.stand().an).toBe(false); expect(modusLage().id).toBe("simulation"); a.beenden();
    v.los(); v.woche("2026-12-07"); expect(v.stand().an).toBe(false); expect(modusLage().ruhe).toBe(true); expect(JSON.stringify(app)).toBe(vor);
    expect(gesehen.filter(([x]) => x === "ende")).toHaveLength(3);
  });
  it("journal non lu : « nicht gelesen », rien à jouer, aucune erreur", async () => { await bauen(null); expect(v.stand()).toMatchObject({ gelesen: false, gesamt: 0 }); v.los(); v.schritt(); expect(v.stand().an).toBe(false); });
});
