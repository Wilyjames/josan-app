// ============================================================
//  Test final 11.08 · DÉFAUT n°64
//  « Le lien de Treffpunkt débordait partout. »
//
//  le propriétaire : « le lien Google Maps pour le Treffpunkt étant très long, c'est
//  disharmonieux même lorsqu'on veut donner le message sur WhatsApp, même sur
//  le compte Mitarbeiter, même sur le Baustellenkasten — partout où ce lien se
//  retrouve. »
//
//  Deux fautes, et la seconde est pire que l'affichage :
//   1) le champ libre était imprimé TEL QUEL — une URL n'a pas d'espace, elle
//      ne peut pas se couper, elle sort de son cadre ;
//   2) le lien de route encodait ce lien DANS une autre URL
//      (`maps/dir/?api=1&destination=https%3A%2F%2F…`) : illisible ET MORT,
//      Google ne sait pas router vers une URL.
// ============================================================
import { describe, it, expect } from "vitest";
import { treffpunktTeile, treffpunktRoute, treffpunktLinkLabel } from "../treffpunkt.js";

const LIEN = "https://maps.app.goo.gl/aBcDeFgHiJkLmNoP12345";

describe("n°64 · séparer le texte du lien", () => {
  it("une adresse simple reste du texte, sans lien inventé", () => {
    const t = treffpunktTeile("Bahnhof Nord, Gleis 3");
    expect(t).toEqual({ text: "Bahnhof Nord, Gleis 3", url: null, host: "" });
  });

  it("un lien seul ne laisse AUCUN texte à imprimer", () => {
    const t = treffpunktTeile(LIEN);
    expect(t.text, "c'est lui qui débordait").toBe("");
    expect(t.url).toBe(LIEN);
    expect(t.host).toBe("maps.app.goo.gl");
  });

  it("texte ET lien : les deux sont rendus, séparés", () => {
    const t = treffpunktTeile(`Bahnhof Nord ${LIEN}`);
    expect(t.text).toBe("Bahnhof Nord");
    expect(t.url).toBe(LIEN);
  });

  it("la ponctuation collée appartient à la phrase, pas au lien", () => {
    const t = treffpunktTeile(`Treffen am Tor (${LIEN}).`);
    expect(t.url, "une parenthèse finale casserait le lien").toBe(LIEN);
  });

  it("vide, nul, espaces : rien, et surtout pas d'exception", () => {
    for (const v of ["", "   ", null, undefined])
      expect(treffpunktTeile(v)).toEqual({ text: "", url: null, host: "" });
  });

  it("ce qui ressemble à une URL sans en être une reste du texte", () => {
    const t = treffpunktTeile("http://");
    expect(t.url, "on n'invente pas un lien").toBe(null);
    expect(t.text).toBe("http://");
  });
});

describe("n°64 · le libellé du lien — jamais l'URL entière", () => {
  it("les raccourcisseurs de carte se nomment « Karte »", () => {
    for (const h of ["maps.app.goo.gl", "goo.gl", "google.com", "maps.google.de"])
      expect(treffpunktLinkLabel(h)).toBe("Karte");
  });

  it("un hôte court et parlant se garde tel quel", () => {
    expect(treffpunktLinkLabel("db.de")).toBe("db.de");
  });

  it("un hôte interminable retombe sur « Karte » — c'est le but du correctif", () => {
    expect(treffpunktLinkLabel("sehr-lange-subdomain.beispiel-firma-gmbh.example.com"))
      .toBe("Karte");
  });
});

describe("n°64 · la route — le défaut FONCTIONNEL", () => {
  it("un Treffpunkt qui EST un lien se suit tel quel", () => {
    const r = treffpunktRoute(LIEN);
    expect(r).toBe(LIEN);
    expect(r, "l'URL dans l'URL, c'était ça le mort").not.toMatch(/destination=https%3A/);
  });

  it("une adresse s'enveloppe, comme avant", () => {
    const r = treffpunktRoute("Bahnhof Nord, Gleis 3");
    expect(r).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=/);
    expect(r).toContain(encodeURIComponent("Bahnhof Nord, Gleis 3"));
  });

  it("sans Treffpunkt, l'adresse du chantier prend le relais", () => {
    expect(treffpunktRoute("", "Hauptstr. 1, Nürnberg")).toContain(encodeURIComponent("Hauptstr. 1, Nürnberg"));
  });

  it("rien du tout → pas de bouton Route", () => {
    expect(treffpunktRoute("", "")).toBe(null);
    expect(treffpunktRoute(null)).toBe(null);
  });

  it("texte + lien : c'est le LIEN qui gagne, pas le texte encodé", () => {
    expect(treffpunktRoute(`Tor 3 ${LIEN}`)).toBe(LIEN);
  });
});

describe("n°64 · le message WhatsApp ne porte le lien qu'une fois", () => {
  it("l'ancien montage produisait deux lignes dont une monstrueuse", () => {
    // ce que faisait l'app AVANT, reproduit ici pour tenir la différence
    const avant = [`📍 Treffpunkt: ${LIEN}`,
      `➡️ Route: https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(LIEN)}`];
    expect(avant.join("\n")).toMatch(/destination=https%3A/);
    expect(avant.filter((l) => l.includes("goo.gl")).length, "deux fois le lien").toBe(2);

    // ce que fait la règle MAINTENANT
    const t = treffpunktTeile(LIEN);
    const apres = [t.text ? `📍 Treffpunkt: ${t.text}` : "", `➡️ Route: ${treffpunktRoute(LIEN)}`]
      .filter(Boolean);
    expect(apres.length, "une seule ligne").toBe(1);
    expect(apres[0]).toBe(`➡️ Route: ${LIEN}`);
  });
});
