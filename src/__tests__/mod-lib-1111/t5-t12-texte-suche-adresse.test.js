// ============================================================
//  Audit 11.11.2026 (mod-lib) — textes, recherche, adresses.
//   T5   fehlerKlartext : « clé non admise », « écriture refusé » sortaient
//        en FRANÇAIS à l'écran (`\b` ne voit pas une lettre accentuée).
//   T6   maPasst : « 0171 » ne trouvait pas le numéro rangé « 49171… ».
//   T7   maPasst : « yildiz » ne trouvait pas Yıldız, « lukasz » pas Łukasz.
//   T8   serverWertKurz : coupe au milieu d'un émoji (« � »).
//   T9   adresseZerlegen : « Straße, 69117, Heidelberg » → la ville devenait
//        le pays.
//   T10  treffpunktTeile : parenthèse orpheline, « ! » collé à l'URL.
//   T11  einsatzbereich.istTag : le 31 février passait pour un jour.
//   T12  sucheAlles : un trou (null) dans l'état levait une exception.
//   T13  funktionsCode : « BÜP » en Unicode décomposé (copié de macOS/Excel)
//        n'était pas reconnu.
// ============================================================
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { maPasst, suchFalten } from "../../lib/maSuche.js";
import { serverWertKurz } from "../../lib/kollisionsText.js";
import { adresseZerlegen } from "../../lib/baustellen-adresse.js";
import { treffpunktTeile } from "../../lib/treffpunkt.js";
import { istTag } from "../../lib/einsatzbereich.js";
import { sucheAlles } from "../../lib/globalSuche.js";
import { funktionsCode } from "../../lib/funktionen.js";

describe("T5 · aucun message français ne sort à l'écran", () => {
  for (const roh of ["entfernen : clé non admise state:foo", "écriture refusé", "accès non autorisé", "clé déjà prise"])
    it(`« ${roh} » est traduit`, () => {
      const t = fehlerKlartext(roh);
      expect(t).not.toBe(roh);
      expect(t).not.toMatch(/clé|écriture|refusé|autorisé|déjà/);
    });
  it("un message allemand reste tel quel", () => {
    expect(fehlerKlartext("Bitte zuerst die Uhrzeit eintragen")).toBe("Bitte zuerst die Uhrzeit eintragen");
    expect(fehlerKlartext("Die Lektüre ist Pflicht")).toBe("Die Lektüre ist Pflicht");
  });
});

describe("T6/T7 · la recherche de Mitarbeiter", () => {
  const ma = { name: "Max Muster", tel: "491711234567" };
  it("le téléphone se trouve par sa forme nationale", () => {
    expect(maPasst(ma, "0171")).toBe(true);
    expect(maPasst(ma, "0171 1234567")).toBe(true);
    expect(maPasst(ma, "171 123")).toBe(true);
    expect(maPasst(ma, "+49171")).toBe(true);
  });
  it("un autre numéro ne passe pas", () => {
    expect(maPasst(ma, "0172")).toBe(false);
    expect(maPasst(ma, "0999")).toBe(false);
  });
  it("ı, ł, ø, đ se plient comme leurs lettres de base", () => {
    expect(maPasst({ name: "Ali Yıldız" }, "yildiz")).toBe(true);
    expect(maPasst({ name: "Łukasz Nowak" }, "lukasz")).toBe(true);
    expect(maPasst({ name: "Søren Đorđević" }, "soren dordevic")).toBe(true);
    expect(suchFalten("Straße")).toBe("strasse");
    expect(maPasst({ name: "Jörg Rühl" }, "ruhl")).toBe(true);
    expect(maPasst({ name: "Jörg Rühl" }, "meier")).toBe(false);
  });
});

describe("T8 · une coupe ne tranche pas un émoji", () => {
  it("émoji à cheval sur la limite", () => {
    const k = serverWertKurz("a".repeat(119) + "🚗 und mehr");
    expect(k.endsWith("…")).toBe(true);
    expect(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(k)).toBe(false);
    expect(k).toBe("a".repeat(119) + "…");
  });
  it("texte court ou sans émoji : inchangé", () => {
    expect(serverWertKurz("kurz 🚗")).toBe("kurz 🚗");
    expect(serverWertKurz("b".repeat(200))).toBe("b".repeat(120) + "…");
  });
});

describe("T9 · « Straße, PLZ, Ort » : la ville reste la ville", () => {
  it("PLZ seule entre deux virgules", () => {
    expect(adresseZerlegen("Hauptstr. 1, 69117, Heidelberg")).toEqual({ strasse: "Hauptstr. 1", plz: "69117", ort: "Heidelberg", land: "" });
  });
  it("un vrai pays reste un pays", () => {
    expect(adresseZerlegen("Rue du Port 3, 67000 Strasbourg, Frankreich")).toMatchObject({ plz: "67000", ort: "Strasbourg", land: "Frankreich" });
    expect(adresseZerlegen("Hauptstr. 1, 69117 Heidelberg")).toMatchObject({ plz: "69117", ort: "Heidelberg", land: "" });
  });
});

describe("T10 · le Treffpunkt avec un lien entre parenthèses", () => {
  it("pas de parenthèse orpheline", () => {
    const t = treffpunktTeile("Treffen am Tor (https://maps.example.org/x).");
    expect(t.url).toBe("https://maps.example.org/x");
    expect(t.text).toBe("Treffen am Tor");
  });
  it("un « ! » collé n'entre pas dans le lien", () => {
    expect(treffpunktTeile("Hier: https://maps.example.org/x!").url).toBe("https://maps.example.org/x");
  });
  it("le cas ordinaire ne bouge pas", () => {
    expect(treffpunktTeile("Tor 3, https://maps.example.org/x")).toMatchObject({ text: "Tor 3", url: "https://maps.example.org/x" });
    expect(treffpunktTeile("Tor 3")).toMatchObject({ text: "Tor 3", url: null });
  });
});

describe("T11 · un jour impossible n'est pas un jour", () => {
  it("31 février, 31 avril, mois 13", () => {
    for (const s of ["2026-02-31", "2026-04-31", "2026-13-01", "2026-02-29"]) expect(istTag(s), s).toBe(false);
  });
  it("les vrais jours passent (29.02.2028, changements d'heure, fin d'année)", () => {
    for (const s of ["2028-02-29", "2026-03-29", "2026-10-25", "2026-12-31", "2026-01-01"]) expect(istTag(s), s).toBe(true);
    expect(istTag("")).toBe(false); expect(istTag(null)).toBe(false); expect(istTag("01.01.2026")).toBe(false);
  });
});

describe("T12 · un trou dans l'état ne blanchit pas la recherche", () => {
  it("semaine, Kasten, Mitarbeiter ou Antrag null", () => {
    expect(() => sucheAlles("ab", { weeks: [null] })).not.toThrow();
    expect(() => sucheAlles("ab", { weeks: [{ blocks: [null] }] })).not.toThrow();
    expect(() => sucheAlles("ab", { sd: { mitarbeiter: [null, { name: "Abel Beispiel" }] } })).not.toThrow();
    expect(() => sucheAlles("ab", { antraege: [null] })).not.toThrow();
  });
  it("…et la fiche voisine du trou est toujours trouvée", () => {
    const r = sucheAlles("abel", { sd: { mitarbeiter: [null, { name: "Abel Beispiel" }] } });
    expect(JSON.stringify(r)).toContain("Abel Beispiel");
  });
});

describe("T13 · une fonction écrite en Unicode décomposé est reconnue", () => {
  it("« BÜP » NFD = « BÜP » NFC", () => {
    expect(funktionsCode("BÜP".normalize("NFC"))).toBeTruthy();
    expect(funktionsCode("BÜP".normalize("NFD"))).toBe(funktionsCode("BÜP".normalize("NFC")));
  });
});
