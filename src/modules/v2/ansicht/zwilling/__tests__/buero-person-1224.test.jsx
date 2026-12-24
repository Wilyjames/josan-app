// ============================================================
//  JUMEAU-3 (24.12.2026) — concept 11.2 (AUDIT-11 n°16) sur l'écran Büro et l'écran Organisation :
//   ① une personne à deux comptes : choisir l'un fait manquer les deux ; la tâche que l'autre compte « reprenait » ne l'est plus ;
//   ② clé concept:v2_audit11_1219 éteinte, ou serveur d'avant (sans « person ») : l'écran d'hier, le choix tel quel ;
//   ③ l'écran dit en une phrase, sous le choix, quel autre compte manque avec la personne ;
//   ④ Organisation : avec « person », les personnes distinctes et « mit mehreren Funktionen » sont comptées ; sans : nicht gelesen.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { bueroBild, bueroWeg, bueroKonten } from "../echt.js";
import { kontenAusBuero } from "../organisationKonten1220.js";

const AN = { "concept:v2_audit11_1219": "an" };
afterEach(() => schalterLeserSetzen(null));
const antwort = (mitPerson = true) => {
  const k = (id, name, person) => ({ id, name, ...(mitPerson ? { person } : {}) });
  return { profile: [
    { profil: "einsatzleiter", vertretung: "teamleiter", konten: [k("k1", "Konto Eins", "p1")] },
    { profil: "teamleiter", vertretung: null, konten: [k("k2", "Konto Zwei", "p1"), k("k3", "Konto Drei", "k3")] },
    { profil: "fuhrpark", vertretung: null, konten: [k("k4", "Konto Vier", "k4")] } ],
    offen: [{ id: "f1", titel: "Ersatz einplanen", frist: "2026-12-28", schwere: "wichtig", profile: ["einsatzleiter"], inhaber: [] },
      { id: "f2", titel: "Plan freigeben", frist: "2026-12-29", schwere: "wichtig", profile: ["teamleiter"], inhaber: [] }], gelesen_am: "2026-12-24T18:00:00Z" };
};

describe("Büro · une personne, plusieurs comptes", () => {
  it("① choisir un compte fait manquer tous les comptes de la personne", () => {
    schalterLeserSetzen(() => AN);
    expect(bueroWeg(antwort(), ["k1"])).toEqual({ weg: ["k1", "k2"], dazu: [{ id: "k2", name: "Konto Zwei" }] });
    const b = bueroBild(antwort(), ["k1"]);
    expect(b.mitPerson).toEqual([{ id: "k2", name: "Konto Zwei" }]);
    expect(b.faellig.map((x) => x.id)).toEqual(["f1", "f2"]);                       // f2 est touchée aussi : son compte k2 manque avec la personne
    expect(b.kapazitaet.map((x) => [x.id, x.durch])).toEqual([["f1", ["Konto Drei"]]]);   // la Vertretung n'est plus tenue que par l'autre personne
    expect(b.uebernommen.map((x) => [x.id, x.durch])).toEqual([["f2", ["Konto Drei"]]]);
    expect(bueroWeg(antwort(), ["k4"])).toEqual({ weg: ["k4"], dazu: [] });         // une personne à un seul compte : rien de plus
    expect(bueroWeg(antwort(), ["k1", "k2"]).dazu).toEqual([]);                     // les deux déjà choisis : rien d'ajouté
  });
  it("② clé éteinte, ou serveur sans « person » : le choix tel quel, l'écran d'hier", () => {
    schalterLeserSetzen(() => ({}));
    expect(bueroWeg(antwort(), ["k1"])).toEqual({ weg: ["k1"], dazu: [] });
    const b = bueroBild(antwort(), ["k1"]); expect("mitPerson" in b).toBe(false); expect(b.faellig.map((x) => x.id)).toEqual(["f1"]);
    schalterLeserSetzen(() => AN);
    expect(bueroWeg(antwort(false), ["k1"])).toEqual({ weg: ["k1"], dazu: [] });
    expect(bueroKonten(antwort(false)).some((k) => "person" in k)).toBe(false);
  });
  it("③ l'écran le dit en une phrase, sous le choix ; rien quand personne d'autre ne manque", async () => {
    schalterLeserSetzen(() => AN);
    const { BueroMit1224 } = await import("../BueroEcht.jsx");
    const html = r(h(BueroMit1224, { mit: bueroBild(antwort(), ["k1"]).mitPerson }));
    expect(html).toBe('<p class="v2e-leise" data-mit-person-satz="">Dieselbe Person hat noch ein Konto, es fehlt mit: <b>Konto Zwei</b></p>');
    expect(r(h(BueroMit1224, { mit: [{ id: "a", name: "Konto A" }, { id: "b", name: "Konto B" }] }))).toContain("Dieselbe Person hat noch 2 Konten, sie fehlen mit: <b>Konto A, Konto B</b>");
    expect(r(h(BueroMit1224, { mit: bueroBild(antwort(), ["k4"]).mitPerson }))).toBe("");
  });
  it("③b la présentation relue (CSS-BUERO, MA-TELEFON) : quatre comptes en boutons ; plus : la liste de la maison, les choisis dessous ; vide = data-leer", async () => {
    schalterLeserSetzen(() => AN);
    const { BueroAnsicht1224 } = await import("../bueroAnsicht1224.jsx");
    const P = { setWeg: () => {}, um: new Date("2026-12-24T18:56:00Z"), erneut: () => {}, profilName: (p) => p, fristText: (f) => f };
    const zeig = (konten, weg) => r(h(BueroAnsicht1224, { ...P, konten, weg, bild: bueroBild(antwort(), weg) }));
    const vier = bueroKonten(antwort()), a4 = zeig(vier, ["k1"]);
    expect(vier).toHaveLength(4); expect(a4.match(/data-konto=/g)).toHaveLength(4); expect(a4).not.toContain("v2-buero-wer");
    expect(a4).toContain("Gelesen um 19:56"); expect(a4).toContain("Dieselbe Person hat noch ein Konto, es fehlt mit: <b>Konto Zwei</b>");
    expect(a4).toContain('data-buero-liste="ohne" data-leer=""><h3>Ohne Empfänger</h3><p>keine</p>');
    expect(a4).toContain("<h3>Vertretung da · 1</h3>"); expect(a4).toContain("Konto Drei · Kapazität offen");
    const viele = [...vier, { id: "k5", name: "Konto Fünf" }], a5 = zeig(viele, ["k1"]);
    expect(a5).toContain("Noch jemand fehlt …"); expect(a5.match(/data-konto=/g)).toHaveLength(1); expect(zeig(viele, [])).not.toContain("data-konto=");
  });
  it("④ Organisation : personnes et « mit mehreren Funktionen » comptées avec « person » ; sans : nicht gelesen", () => {
    const P = ["einsatzleiter", "teamleiter", "fuhrpark", "chefin"];
    expect(kontenAusBuero(antwort(), P)).toEqual({
      einsatzleiter: { stand: "gelesen", konten: 1, personen: 1, mehrfach: 1, besetzt: null },
      teamleiter: { stand: "gelesen", konten: 2, personen: 2, mehrfach: 1, besetzt: null },
      fuhrpark: { stand: "gelesen", konten: 1, personen: 1, mehrfach: 0, besetzt: null } });
    expect(kontenAusBuero(antwort(false), P).teamleiter).toEqual({ stand: "gelesen", konten: 2, personen: null, mehrfach: null, besetzt: null });
  });
});
