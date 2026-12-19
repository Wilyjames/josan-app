// fix:fuhrpark_gleichzeitig_1218 — deux onglets, le même champ du Fuhrpark.
// AUS : la seconde écriture écrase la première (comportement d'avant, inchangé).
// AN  : le même champ changé des deux côtés → rien ne s'écrit, la question
//       « Meine behalten / Die andere behalten » ; champs différents → fusion.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { gleichzeitigeFelder, gleichzeitigAufloesen, istGleichzeitig, wertNorm, GLEICHZEITIG_SCHALTER } from "../gleichzeitig.js";
import GleichzeitigFrage from "../components/GleichzeitigFrage.jsx";
import { unterkunftRepository } from "../../unterkunft/repository.js";

const R = {};
let gelesen = 0;
const an = (wert) => schalterLeserSetzen(() => { gelesen += 1; return wert ? { [GLEICHZEITIG_SCHALTER]: "an" } : {}; });
const FORM = (f) => ({ id: f.id, kennzeichen: f.kennzeichen, name: f.name || "", typ: f.typ, verbrauch: f.verbrauch == null ? "" : String(f.verbrauch),
  tuevBis: f.tuevBis || "", status: f.status, notiz: f.notiz || "", adac: !!f.adac, adacNummer: f.adacNummer || "", adacBis: f.adacBis || "" });
const stand = async (id) => (await sGet(FUHRPARK_KEY, null)).fahrzeuge.find((x) => x.id === id);
const fehlerVon = async (p) => { try { await p; return null; } catch (e) { return e; } };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); gelesen = 0;
  setVerlaufAkteur({ name: "P-GF Banc", rolle: "Geschäftsführung" }); });
afterEach(() => { schalterLeserSetzen(null); });
// les boutons de l'arbre rendu (sans DOM) : on lit leurs `onClick`
const knoepfe = (el, aus = []) => { if (!el || typeof el !== "object") return aus; if (Array.isArray(el)) { el.forEach((x) => knoepfe(x, aus)); return aus; }
  if (el.type === "button") aus.push(el); knoepfe(el.props && el.props.children, aus); return aus; };

describe("gleichzeitig.js — pur", () => {
  it("9,4 / 9.4 / 9.4 sont le même chiffre ; vide = null", () => {
    expect(wertNorm("9,4")).toBe(wertNorm(9.4)); expect(wertNorm("9.40")).toBe("9.4");
    expect(wertNorm("")).toBe(wertNorm(null)); expect(wertNorm(false)).toBe("false");
  });
  it("seul le champ changé des DEUX côtés, vers deux valeurs, est un conflit", () => {
    const vorher = { a: "5,5", b: "x", c: "1", d: "2" };
    const meins = { a: "7", b: "x", c: "3", d: "4" };
    const aktuell = { a: 6, b: "y", c: 1, d: 4 };
    expect(gleichzeitigeFelder({ felder: ["a", "b", "c", "d"], vorher, meins, aktuell }))
      .toEqual([{ feld: "a", vorher: "5,5", meins: "7", server: 6 }]);
  });
  it("aufloesen : meins → la base devient la valeur enregistrée ; server → je reprends la valeur enregistrée", () => {
    const k = [{ feld: "a", meins: "7", server: 6 }];
    expect(gleichzeitigAufloesen({ a: "7", vorher: { a: "5" } }, k, { a: "meins" })).toEqual({ a: "7", vorher: { a: 6 } });
    expect(gleichzeitigAufloesen({ a: "7", vorher: { a: "5" } }, k, { a: "server" })).toEqual({ a: 6, vorher: { a: 6 } });
  });
});

describe("Fahrzeug — deux onglets, le même champ", () => {
  const anlegen = () => fuhrparkRepository.speichern({ kennzeichen: "KA-GZ 1", name: "Caddy", typ: "auto", verbrauch: "5.5", status: "verfuegbar", ...R });

  it("AUS : B écrase A sans un mot (comme avant) — et la clé n'est lue qu'une fois la saisie portée", async () => {
    an(false);
    const v = await anlegen(); const o1 = FORM(v), o2 = FORM(v);
    await fuhrparkRepository.speichern({ ...o1, verbrauch: "6", vorher: o1, ...R });
    expect(await fehlerVon(fuhrparkRepository.speichern({ ...o2, verbrauch: "7", vorher: o2, ...R }))).toBe(null);
    expect((await stand(v.id)).verbrauch).toBe(7);
  });

  it("AN : B est arrêté, la valeur de A reste, l'erreur porte le champ, les deux valeurs et le message allemand", async () => {
    an(true);
    const v = await anlegen(); const o1 = FORM(v), o2 = FORM(v);
    await fuhrparkRepository.speichern({ ...o1, verbrauch: "6", vorher: o1, ...R });
    const e = await fehlerVon(fuhrparkRepository.speichern({ ...o2, verbrauch: "7", vorher: o2, ...R }));
    expect(istGleichzeitig(e)).toBe(true);
    expect(e.message).toMatch(/Gleichzeitig geändert/);
    expect(e.gleichzeitig).toEqual([{ feld: "verbrauch", vorher: "5.5", meins: 7, server: 6 }]);
    expect((await stand(v.id)).verbrauch).toBe(6);
  });

  it("AN : « Meine behalten » écrit 7 ; « Die andere behalten » garde 6", async () => {
    an(true);
    for (const [wahl, erwartet] of [["meins", 7], ["server", 6]]) {
      for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
      const v = await anlegen(); const o1 = FORM(v), o2 = FORM(v);
      await fuhrparkRepository.speichern({ ...o1, verbrauch: "6", vorher: o1, ...R });
      const eingabe = { ...o2, verbrauch: "7", vorher: o2, ...R };
      const e = await fehlerVon(fuhrparkRepository.speichern(eingabe));
      const neu = gleichzeitigAufloesen(eingabe, e.gleichzeitig, { verbrauch: wahl });
      expect(await fehlerVon(fuhrparkRepository.speichern(neu))).toBe(null);
      expect((await stand(v.id)).verbrauch, wahl).toBe(erwartet);
    }
  });

  it("AN : deux champs différents → les deux survivent, aucune question", async () => {
    an(true);
    const v = await anlegen(); const o1 = FORM(v), o2 = FORM(v);
    await fuhrparkRepository.speichern({ ...o1, name: "Caddy Tab1", vorher: o1, ...R });
    expect(await fehlerVon(fuhrparkRepository.speichern({ ...o2, verbrauch: "7", vorher: o2, ...R }))).toBe(null);
    const f = await stand(v.id); expect(f.name).toBe("Caddy Tab1"); expect(f.verbrauch).toBe(7);
  });

  it("AN : la même valeur des deux côtés (9.4 et 9.40 ; le formulaire lit déjà 9,4 en 9.4) n'est pas un conflit", async () => {
    an(true);
    const v = await anlegen(); const o1 = FORM(v), o2 = FORM(v);
    await fuhrparkRepository.speichern({ ...o1, verbrauch: "9.4", vorher: o1, ...R });
    expect(await fehlerVon(fuhrparkRepository.speichern({ ...o2, verbrauch: "9.40", vorher: o2, ...R }))).toBe(null);
    expect((await stand(v.id)).verbrauch).toBe(9.4);
  });
});

describe("Einstellungen Verbrauch Auto/Bus — deux onglets", () => {
  const E = (a, b) => ({ verbrauchAuto: a, verbrauchBus: b });
  const lesen = async () => (await sGet(FUHRPARK_KEY, null)).einstellungen;

  it("AUS : sans `vorher`, B écrase l'Auto de A et remet le Bus (comme avant)", async () => {
    an(false);
    await fuhrparkRepository.einstellungenSpeichern({ ...E(8, 12), ...R });
    await fuhrparkRepository.einstellungenSpeichern({ ...E(9.4, 12), ...R });
    await fuhrparkRepository.einstellungenSpeichern({ ...E(10, 12), ...R });
    expect(await lesen()).toMatchObject(E(10, 12));
  });

  it("AN : « Auto l/100 km » changé dans les deux onglets → question, 9,4 de A reste ; puis Meine behalten → 10", async () => {
    an(true);
    await fuhrparkRepository.einstellungenSpeichern({ ...E(8, 12), ...R });
    const offen = E(8, 12);
    await fuhrparkRepository.einstellungenSpeichern({ ...E(9.4, 12), vorher: offen, ...R });
    const eingabe = { ...E(10, 12), vorher: offen, ...R };
    const e = await fehlerVon(fuhrparkRepository.einstellungenSpeichern(eingabe));
    expect(istGleichzeitig(e)).toBe(true);
    expect(e.gleichzeitig).toEqual([{ feld: "verbrauchAuto", vorher: 8, meins: 10, server: 9.4 }]);
    expect(await lesen()).toMatchObject(E(9.4, 12));
    await fuhrparkRepository.einstellungenSpeichern(gleichzeitigAufloesen(eingabe, e.gleichzeitig, { verbrauchAuto: "meins" }));
    expect(await lesen()).toMatchObject(E(10, 12));
  });

  it("AN : A change Auto, B change Bus → les deux restent (le champ non touché garde la valeur enregistrée)", async () => {
    an(true);
    await fuhrparkRepository.einstellungenSpeichern({ ...E(8, 12), ...R });
    const offen = E(8, 12);
    await fuhrparkRepository.einstellungenSpeichern({ ...E(9.4, 12), vorher: offen, ...R });
    expect(await fehlerVon(fuhrparkRepository.einstellungenSpeichern({ ...E(8, 13), vorher: offen, ...R }))).toBe(null);
    expect(await lesen()).toMatchObject(E(9.4, 13));
  });
});

describe("Unterkunft — la même maison changée dans deux onglets (RACCORD unterkunft-gleiches-haus)", () => {
  const AK = "P-GF Banc";
  const haus = () => unterkunftRepository.anlegen({ name: "R7TEST Haus N", typ: "Pension", plaetze: 2, adresse: "P-GZ-Weg 1, 67059 Ludwigshafen", baustelle: "P-GZ-BAU" }, AK);
  const name = async (id) => (await unterkunftRepository.liste()).find((x) => x.id === id).name;

  it("AUS : B écrase A sans un mot (comme avant), même avec la photo d'ouverture", async () => {
    an(false);
    const u = await haus(); const basis = { name: "R7TEST Haus N", plaetze: "2" };
    await unterkunftRepository.aendern(u.id, { name: "X" }, AK, { basis });
    expect(await fehlerVon(unterkunftRepository.aendern(u.id, { name: "Y" }, AK, { basis }))).toBe(null);
    expect(await name(u.id)).toBe("Y");
  });
  it("AN : B est arrêté, X reste ; « Meine behalten » (behalten) écrit Y", async () => {
    an(true);
    const u = await haus(); const basis = { name: "R7TEST Haus N", plaetze: "2" };
    await unterkunftRepository.aendern(u.id, { name: "X" }, AK, { basis });
    const e = await fehlerVon(unterkunftRepository.aendern(u.id, { name: "Y" }, AK, { basis }));
    expect(istGleichzeitig(e)).toBe(true);
    expect(e.gleichzeitig).toEqual([{ feld: "name", vorher: "R7TEST Haus N", meins: "Y", server: "X" }]);
    expect(await name(u.id)).toBe("X");
    await unterkunftRepository.aendern(u.id, { name: "Y" }, AK, { basis, behalten: ["name"] });
    expect(await name(u.id)).toBe("Y");
  });
  it("AN : champs différents → pas de question ; sans photo d'ouverture → comme avant", async () => {
    an(true);
    const u = await haus(); const basis = { name: "R7TEST Haus N", plaetze: "2" };
    await unterkunftRepository.aendern(u.id, { name: "X" }, AK, { basis });
    expect(await fehlerVon(unterkunftRepository.aendern(u.id, { plaetze: 3 }, AK, { basis }))).toBe(null);
    expect(await fehlerVon(unterkunftRepository.aendern(u.id, { name: "Z" }, AK))).toBe(null);
    expect(await name(u.id)).toBe("Z");
  });
});

describe("GleichzeitigFrage — l'écran pose la question", () => {
  it("montre les deux valeurs à l'allemande et rend la réponse", () => {
    const wahl = [];
    const props = { konflikte: [{ feld: "verbrauchAuto", meins: 10, server: 9.4 }], onWahl: (f, w) => wahl.push([f, w]) };
    const html = renderToStaticMarkup(<GleichzeitigFrage {...props} />);
    for (const t of ["Gleichzeitig geändert", "Auto l/100 km", "<strong>9,4</strong>", "<strong>10</strong>", "Meine behalten", "Die andere behalten"]) expect(html).toContain(t);
    expect(html).not.toMatch(/<select|\d+px/);
    const [meins, server] = knoepfe(GleichzeitigFrage(props));
    meins.props.onClick(); server.props.onClick();
    expect(wahl).toEqual([["verbrauchAuto", "meins"], ["verbrauchAuto", "server"]]);
  });
  it("aucun conflit → rien n'est rendu", () => {
    expect(renderToStaticMarkup(<GleichzeitigFrage konflikte={[]} />)).toBe("");
  });
});
