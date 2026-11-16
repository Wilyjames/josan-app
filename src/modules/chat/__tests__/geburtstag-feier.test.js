// ============================================================
//  10.11.2026 · KOMM-12 — l'anniversaire fêté dans « Alle Mitarbeiter » (geburtstagFeier.js, GeburtstagKarte.jsx) :
//  ① les textes allemands (un, plusieurs) ; ② l'id du vœu : stable, au format du fil, sans adresse ; ③ la liste du serveur
//  nettoyée ; ④ la carte : titre, appel, bouton, « Gratuliert » ; ⑤ branchée chez la Dispo et chez les Mitarbeiter, par la
//  porte d'envoi existante (alleSendenSchritt), jamais une écriture de plus.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { feierTexte, glueckwunschText, glueckwunschId, geburtstagListe, vornameVon, schonGratuliert, berlinTag } from "../geburtstagFeier.js";
import GeburtstagKarte from "../components/GeburtstagKarte.jsx";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ANNA = { ma: "anna-a", name: "Anna Nkem", vorname: "Anna" };
const BEN = { ma: "ben-b", name: "Ben Bauer", vorname: "Ben" };

describe("KOMM-12 · Geburtstag im Kanal Alle Mitarbeiter", () => {
  it("① les textes : une personne, puis deux", () => {
    const t = feierTexte([ANNA]);
    expect(t.titel).toBe("Heute hat Anna Geburtstag!");
    expect(t.text).toContain("Heute feiern wir Anna Nkem!");
    expect(t.text).toContain("Das ganze Josan-Team gratuliert von Herzen zum Geburtstag");
    expect(t.aufruf).toBe("Lasst uns gemeinsam gratulieren – schickt Anna eure Glückwünsche!");
    expect(t.vorschau).toContain("🎂");
    const z = feierTexte([ANNA, BEN]);
    expect(z.titel).toBe("Heute haben Anna und Ben Geburtstag!");
    expect(z.text).toContain("gratuliert euch");
    expect(feierTexte([])).toBe(null);
    expect(glueckwunschText(ANNA)).toMatch(/^🎉 Alles Gute zum Geburtstag, Anna!/);
  });
  it("② l'id du vœu : stable par (personne, jour, moi), au format du fil, sans adresse", () => {
    const a = glueckwunschId(ANNA, "20261110", "Tom.Leiter@firma.de");
    expect(a).toBe(glueckwunschId(ANNA, "20261110", "tom.leiter@firma.de"));
    expect(a).not.toBe(glueckwunschId(ANNA, "20261111", "tom.leiter@firma.de"));
    expect(a).not.toBe(glueckwunschId(ANNA, "20261110", "eva@firma.de"));
    expect(a).toMatch(/^[A-Za-z0-9_.:-]{1,80}$/);
    expect(a).not.toMatch(/tom|firma|@/);
    expect(glueckwunschId({ ma: "x y/ü".repeat(20) }, "20261110", "k")).toMatch(/^[A-Za-z0-9_.:-]{1,80}$/);
    expect(berlinTag(new Date("2026-11-09T23:30:00Z"))).toBe("20261110");   // minuit passé à Berlin
    expect(schonGratuliert([{ id: a }], a)).toBe(true);
    expect(schonGratuliert([], a)).toBe(false);
  });
  it("③ la liste du serveur : nettoyée, sans doublon ni nom vide ; le prénom plein ou le nom entier", () => {
    expect(geburtstagListe([{ ma: "a", name: " Anna  Nkem ", vorname: "Anna" }, { ma: "a", name: "Anna" }, { ma: "", name: "X" }, { ma: "c", name: "" }, null]))
      .toEqual([{ ma: "a", name: "Anna Nkem", vorname: "Anna" }]);
    expect(geburtstagListe(null)).toEqual([]);
    expect(vornameVon({ name: "A Nkem", vorname: "A" })).toBe("A Nkem");
  });
  it("④ la carte : titre, appel, bouton ; envoyé → « Gratuliert » (désactivé, dit pourquoi)", () => {
    const mit = renderToStaticMarkup(createElement(GeburtstagKarte, { liste: [ANNA], onGratulieren: () => {} }));
    expect(mit).toContain("Heute hat Anna Geburtstag!");
    expect(mit).toContain("Glückwunsch senden");
    expect(mit).toContain('data-anker="alle-geburtstag-gratulieren"');
    const ok = renderToStaticMarkup(createElement(GeburtstagKarte, { liste: [ANNA], onGratulieren: () => {}, gesendet: () => true }));
    expect(ok).toContain("Gratuliert");
    expect(ok).toMatch(/disabled="" title="Glückwunsch gesendet"/);
    expect(renderToStaticMarkup(createElement(GeburtstagKarte, { liste: [ANNA] }))).not.toContain("<button");
    expect(renderToStaticMarkup(createElement(GeburtstagKarte, { liste: [] }))).toBe("");
  });
  it("⑤ branchée des deux côtés, par la porte d'envoi existante", () => {
    const K = lies("../../dispoteam/komm/KommTeam.jsx"), A = lies("../components/AlleMitarbeiterKanal.jsx"), F = lies("../geburtstagFeier.js");
    expect(K).toContain("oben={cur === FIX.alle ? gebKarte : null}");
    expect(K).toContain("alleSendenSchritt({ server, zustand: alleZ, text: glueckwunschText(p), id: glueckwunschId(p, gebTag, ichK) })");
    expect(K).toContain('data-anker="team.zeile.geburtstag"');
    expect(A).toContain("alleSendenSchritt({ server, zustand: z, text: glueckwunschText(p), id: glueckwunschId(p, gebTag, ichK) })");
    expect(F).toContain('supabase.rpc("team_alle_geburtstage_heute")');
    expect(F).not.toMatch(/\.rpc\([^)]*\)\s*\.catch/);   // n°447
  });
});
