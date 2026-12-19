// FENÊTRE P · 19.12.2026 — les 5 signaux sans Ablauf ont un intérieur (lesen/innen/signalOhneAblauf.js). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import * as SIG from "../signale.js";
import { SIGNALE as PLAN } from "../../../../signale1216/signalPlan.js";
import {
  OHNE_ABLAUF, LESER_JE_TYP, signalDefinition, lesenInnenSignalOhneAblauf,
  lesenInnenBgAnzeigeFrist, lesenInnenPushFehlt, lesenInnenKvSpiegelFehler, lesenInnenDauerauftrag, lesenInnenNachricht,
} from "../signalOhneAblauf.js";
import { innenLesen } from "../../../host/innen.js";
const lesenInnenSignaleWoche = (o) => SIG.lesenInnenSignale(Q, o).woche;

const RECHTE = ["lage", "cockpit", "koord", "entscheidungen"];
const HEUTE = "2026-12-18";
const M = (id, typ, an, tag, extra = {}) => ({ id, typ, an, created_at: `${tag}T09:00:00Z`, gelesen_am: null, bestaetigt_am: null, titel: "GEHEIMER TITEL", text: "GEHEIMER TEXT", details: { betrag: 999 }, ...extra });
const Q = {
  karte: {},
  mitarbeiter: [{ id: "m1", name: "Test Person" }],
  meldungen: [
    M("n1", "chat_nachricht", "ma:m1", "2026-12-17"),
    M("n2", "team_nachricht", "dispo:chefin", "2026-12-16"),
    M("n3", "dispo_nachricht", "dispo:chefin", "2026-12-09"),
    M("b1", "arbeitsunfall_bg_frist", "ma:m1", "2026-12-17"),
    M("k1", "kv_spiegel_fehler", "dispo:master", "2026-12-17"),
    M("p1", "push_fehlt", "ma:m1", "2026-12-14"),
    M("l1", "lv_alarm", "dispo:chefin", "2026-12-17"),
    M("x1", "lohn_ist_abweichung", "dispo:lohn", "2026-12-17"),
  ],
};
const opt = (o = {}) => ({ profil: "chefin", heute: HEUTE, rechte: RECHTE, ...o });
const LESER = { bg_anzeige_frist: lesenInnenBgAnzeigeFrist, push_fehlt: lesenInnenPushFehlt, kv_spiegel_fehler: lesenInnenKvSpiegelFehler, dauerauftrag: lesenInnenDauerauftrag, nachricht: lesenInnenNachricht };

describe("les 5 types sans Ablauf, lus du catalogue", () => {
  it("exactement les types du catalogue qui portent ohneAblauf, chacun avec son lecteur (V6-1 : 5 + les 6 de la pose n)", () => {
    expect([...OHNE_ABLAUF].sort()).toEqual(Object.keys(LESER_JE_TYP).sort());
    expect(OHNE_ABLAUF).toEqual(PLAN.filter((s) => s.ohneAblauf).map((s) => s.typ));
  });
  it("signale.js (le module que l'hôte charge) exporte un lecteur par type ; le lecteur PAR DÉFAUT du domaine reste lesenInnenSignale", () => {
    for (const [typ, name] of Object.entries(LESER_JE_TYP)) {
      expect(typeof SIG[name], name).toBe("function");
      expect(SIG[name](Q, opt()).signal.code).toBe(typ);
    }
    expect(Object.keys(SIG).find((k) => /^lesenInnen/.test(k))).toBe("lesenInnenSignale");
  });
  it("chaque lecteur : son type, son « pourquoi sans Ablauf », aucun Ablauf, aucun geste", () => {
    for (const [typ, f] of Object.entries(LESER)) {
      const r = f(Q, opt());
      expect(r.signal.code).toBe(typ);
      expect(r.signal.ohneAblauf.length, typ).toBeGreaterThan(10);
      expect(r.ablaeufe).toEqual([]);
      expect(r.gesten).toEqual([]);
    }
  });
  it("la définition : à qui, canal, quand, délai, paliers, pourquoi sans Ablauf — rien d'inventé", () => {
    const d = signalDefinition("bg_anzeige_frist");
    expect(d).toMatchObject({ code: "bg_anzeige_frist", titel: "Frist der BG-Unfallanzeige", an: ["Verwaltung"], frist: "72 Std.", kanal: "sofort (Glocke und Push)" });
    expect(d.stufen).toEqual([{ nach: "0 Std.", an: "wer den Schritt trägt" }, { nach: "24 Std.", an: "die Vertretung" }, { nach: "48 Std.", an: "Geschäftsführung" }]);
    expect(d.ohneAblauf).toBe("Die BG-Anzeige selbst geschieht außerhalb der App (kein Schritt im Katalog aus dem Code).");
    expect(signalDefinition("nachricht").an).toEqual(["Wer angeschrieben wird."]);
    expect(signalDefinition("gibt_es_nicht")).toBeNull();
    expect(lesenInnenSignalOhneAblauf("lv_alarm", Q, opt())).toBeNull();
  });
});

describe("ce que l'app a déjà lu (meldungen), jamais le texte", () => {
  it("nachricht : Chat, Team et Dispo de ce type seulement ; ni titel, ni text, ni details ; aucun autre type", () => {
    const r = lesenInnenNachricht(Q, opt());
    expect(r.domaene).toBe("signale");
    expect(r.signale).toEqual([{ code: "nachricht", titel: "Neue Nachricht", anzahl: 3, objekte: ["meldung:n1", "meldung:n2", "meldung:n3"] }]);
    expect(r.objekte.map((o) => o.id).sort()).toEqual(["meldung:n1", "meldung:n2", "meldung:n3", "signaltyp:nachricht"]);
    expect(r.ablaeufe).toEqual([]);
    const s = JSON.stringify(r);
    for (const w of ["GEHEIM", "999", "lv_alarm", "lohn"]) expect(s).not.toContain(w);
  });
  it("bg_anzeige_frist (accident) : le nombre, jamais un lien vers une personne ni un nom", () => {
    const r = lesenInnenBgAnzeigeFrist(Q, opt());
    expect(r.signale[0].anzahl).toBe(1);
    expect(r.links.some((l) => /^mitarbeiter:/.test(l.nach))).toBe(false);
    expect(r.namen).toBeUndefined();
    expect(JSON.stringify(r)).not.toContain("Test Person");
    expect(r.signal.hinweis).toBe("Nur die Anzahl: nie, wen der Unfall betrifft.");
  });
  it("kv_spiegel_fehler : hors Administrator, aucune Glocke ; l'Administrator la voit", () => {
    const c = lesenInnenKvSpiegelFehler(Q, opt());
    expect(c.signale[0]).toMatchObject({ anzahl: "nicht gelesen", objekte: [] });
    expect(c.objekte.map((o) => o.id)).toEqual(["signaltyp:kv_spiegel_fehler"]);
    expect(c.signal.hinweis).toBe("Nur der Administrator sieht diese Meldungen.");
    expect(lesenInnenKvSpiegelFehler(Q, opt({ profil: "master" })).signale[0]).toMatchObject({ anzahl: 1, objekte: ["meldung:k1"] });
  });
  it("les noms : namenRegel (bureau : le nom de qui attend ; un autre profil : aucun)", () => {
    expect(lesenInnenNachricht(Q, opt()).namen).toEqual({ "mitarbeiter:m1": "Test Person" });
    expect(lesenInnenNachricht(Q, opt({ profil: "gast" })).namen).toBeUndefined();
  });
  it("rien lu : « nicht gelesen », jamais 0 ; droits absents : verweigert", () => {
    const r = lesenInnenDauerauftrag({}, opt());
    expect(r.signale[0].anzahl).toBe("nicht gelesen");
    expect(r.nichtGelesen.length).toBeGreaterThan(0);
    expect(lesenInnenPushFehlt(Q, opt({ rechte: [] })).verweigert).toBe(true);
  });
});

describe("la KW (option kw, contrat ./_kw.js)", () => {
  it("KW 51 (celle de heute) : l'état lu aujourd'hui (tout ce qui attend) ; KW 50 : les Glocken créées cette semaine-là", () => {
    const k51 = lesenInnenNachricht(Q, opt({ kw: "2026-W51" }));
    const k50 = lesenInnenNachricht(Q, opt({ kw: "2026-W50" }));
    expect(k51.signale[0].objekte).toEqual(["meldung:n1", "meldung:n2", "meldung:n3"]);
    expect(k50.signale[0].objekte).toEqual(["meldung:n3"]);
    expect(k50.woche).toEqual(lesenInnenSignaleWoche(opt({ kw: "2026-W50" })));
  });
  it("KW future : aucune Glocke n'existe encore ; jamais une invention", () => {
    const k52 = lesenInnenNachricht(Q, opt({ kw: "2026-W52" }));
    expect(k52.signale[0].objekte).toEqual([]);
  });
});

describe("par l'hôte (host/innen.js) : la clé existante des intérieurs de signaux", () => {
  const TAB = { elemente: { "sig.push_fehlt": { domaene: "signale", datei: "lesen/innen/signale.js", leser: LESER_JE_TYP.push_fehlt, anker: "signale", filter: { code: "push_fehlt" } } } };
  it("clé planspiel:innen_signale_1218 AUS → « aus », rien n'est lu", async () => {
    const r = await innenLesen("sig.push_fehlt", { profil: "chefin", heute: HEUTE, quellen: Q, an: () => false, tabelle: TAB });
    expect(r).toEqual({ art: "aus", domaene: "signale" });
  });
  it("AN → l'intérieur du type, par son lecteur", async () => {
    const an = (k) => k === "planspiel:innen_signale_1218";
    const r = await innenLesen("sig.push_fehlt", { profil: "chefin", heute: HEUTE, quellen: Q, an, tabelle: TAB });
    expect(r.art === "innen" || r.art === "verweigert").toBe(true);
    if (r.art === "innen") expect(r.modell.signal.code).toBe("push_fehlt");
  });
});
