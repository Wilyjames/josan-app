// ============================================================
//  07.11.2026 · LOT team-alle-offen (B.k2) — BANC.
//  Un MA terrain ÉCRIT dans « Alle Mitarbeiter » ; il ne DIFFUSE toujours pas.
//  Rouge sur la base 98b2f5e33 : le fil n'y a aucun écran (alleKanal.js et
//  AlleMitarbeiterKanal.jsx absents). Le côté serveur (le MA est membre et
//  écrit) est gardé par t2i-alle-mitarbeiter-pglite, joué en voisin.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import { appMitMsgsView } from "../../../__tests__/t36/appMitMsgsView.js";

const { alleKanalZustand, alleSendenSchritt, alleKanalKopf, alleKanalText } = await import("../alleKanal.js");
const { default: AlleMitarbeiterKanal } = await import("../components/AlleMitarbeiterKanal.jsx");
const { themenVon, TOPICS, ROLE_TOPICS } = await import("../../../lib/roles.js");

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
// Ce que `team_alle_lesen` rend à un MA Baustelle actif (forme du serveur, 20261108202200).
const ANTWORT_MA = {
  nachrichten: [
    { id: "a1", ts: "2026-11-07T08:00:00Z", wer: "Anna", seite: "dispo", mein: false, text: "Guten Morgen", zurueckgezogen: false, gelesen: true },
    { id: "a2", ts: "2026-11-07T08:05:00Z", wer: "Bert", seite: "baustelle", mein: true, text: "Bin da", zurueckgezogen: false, gelesen: true },
  ],
  zaehler: { dispo: 4, baustelle: 13 },
};
const fauxServeur = () => ({ alleLesen: vi.fn(async () => ANTWORT_MA), alleSenden: vi.fn(async (id) => ({ id, neu: true })),
  alleGelesen: vi.fn(async () => null), alleZurueckziehen: vi.fn(async () => null) });

describe("team-alle-offen · un MA terrain écrit dans « Alle Mitarbeiter »", () => {
  it("① membre → l'écran propose d'écrire (champ et bouton actifs), le bandeau compte les deux côtés", () => {
    const z = alleKanalZustand(ANTWORT_MA);
    expect(z).toMatchObject({ mitglied: true, darfLesen: true, darfSchreiben: true });
    const html = renderToStaticMarkup(h(AlleMitarbeiterKanal, { server: fauxServeur(), anfang: ANTWORT_MA }));
    expect(html).toContain('data-anker="alle-mitarbeiter"');
    expect(html).toMatch(/<textarea[^>]*data-anker="alle-text"(?![^>]*disabled)[^>]*>/);
    expect(html).toMatch(/<button[^>]*data-anker="alle-senden"(?![^>]*disabled)[^>]*>/);
    expect(html).toContain("4 Dispo · 13 Baustelle · alle sehen alles");
    // Sa propre ligne se retire ; celle d'Anna, non.
    expect((html.match(/data-anker="alle-zurueckziehen"/g) || []).length).toBe(1);
  });

  it("② le geste « Senden » du MA part au serveur, UNE fois, dans CE fil", async () => {
    const s = fauxServeur();
    const r = await alleSendenSchritt({ server: s, zustand: alleKanalZustand(ANTWORT_MA), text: "  Material fehlt  ", id: "alle_x" });
    expect(r.gesendet).toBe(true);
    expect(s.alleSenden).toHaveBeenCalledTimes(1);
    expect(s.alleSenden).toHaveBeenCalledWith("alle_x", "Material fehlt");
  });

  it("③ « Nur-Ansicht » (viewAs) : il lit, il n'écrit pas au nom d'un autre", async () => {
    const z = alleKanalZustand(ANTWORT_MA, { nurLesen: true });
    expect(z).toMatchObject({ darfLesen: true, darfSchreiben: false });
    const s = fauxServeur();
    expect((await alleSendenSchritt({ server: s, zustand: z, text: "x", id: "i" })).grund).toBe("nur_lesen");
    expect(s.alleSenden).not.toHaveBeenCalled();
    const html = renderToStaticMarkup(h(AlleMitarbeiterKanal, { server: s, anfang: ANTWORT_MA, nurLesen: true }));
    expect(html).toMatch(/<textarea[^>]*disabled/);
    expect(html).not.toContain('data-anker="alle-zurueckziehen"');
  });

  it("④ pas membre (le serveur rend null) : rien à l'écran, aucun appel", async () => {
    expect(renderToStaticMarkup(h(AlleMitarbeiterKanal, { server: fauxServeur(), anfang: null }))).toBe("");
    const s = fauxServeur();
    expect((await alleSendenSchritt({ server: s, zustand: alleKanalZustand(null), text: "x", id: "i" })).grund).toBe("kein_mitglied");
    expect(s.alleSenden).not.toHaveBeenCalled();
  });

  it("⑤ le texte suit la borne du serveur (1 à 2000 signes) ; le bandeau ne ment pas sur un compteur absent", () => {
    expect(alleKanalText("   ")).toBe(null);
    expect(alleKanalText("x".repeat(2001))).toBe(null);
    expect(alleKanalText("x".repeat(2000))).toHaveLength(2000);
    expect(alleKanalKopf(null)).toBe("0 Dispo · 0 Baustelle · alle sehen alles");
  });
});

describe("team-alle-offen · il ne DIFFUSE toujours pas", () => {
  it("⑥ le fil n'a aucun chemin de diffusion : ni cloche à tous, ni state:msgs, ni « An ALLE »", () => {
    for (const src of [lies("../components/AlleMitarbeiterKanal.jsx"), lies("../alleKanal.js")]) {
      const code = src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*\*)/.test(l)).join("\n");
      expect(code).not.toMatch(/sendeAlle|notificationsRepository|setMsgs|broadcast|📢/);
    }
  });

  it("⑦ « 📢 An ALLE » reste à Master / GF / TL : les seuls profils qui lisent les six thèmes", () => {
    const alle = Object.keys(TOPICS).length;
    const diffuseurs = Object.keys(ROLE_TOPICS).filter((d) => themenVon(d).length === alle).sort();
    expect(diffuseurs).toEqual(["chefin", "master", "teamleiter"]);
    // Un compte terrain n'est pas un profil Dispo : aucun thème, donc aucune diffusion.
    expect(themenVon("mitarbeiter")).toEqual([]);
    // Et le bouton reste gardé par `allTopics`, dans la vue de la Disposition seulement.
    const app = appMitMsgsView();   // T36 W3 : MsgsView vit dans modules/mitteilungen ; App.jsx lu avec MsgsView remis à sa place (réécriture déclarée)
    expect(app).toMatch(/\{allTopics&&<button className="btn-ghost sm" onClick=\{broadcast\}>\{tt\("📢 An ALLE"\)\}<\/button>\}/);
    expect(app).toMatch(/const allTopics=allowed\.length===Object\.keys\(TOPICS\)\.length;/);
  });
});

describe("team-alle-offen · le fil est monté chez le MA (jeton A 704u, App.jsx:663 et :21430)", () => {
  it("⑧ MaChat porte le fil en tête du segment « Schichten », en Nur-Ansicht si viewAs", () => {
    const app = lies("../../../legacy/App.jsx").split("\n");
    expect(app[662]).toContain('const AlleMitarbeiterKanal=faul(()=>import("../modules/chat/components/AlleMitarbeiterKanal.jsx"));');
    expect(app[21429]).toContain('{seg==="team"&&<AlleMitarbeiterKanal tt={tt} nurLesen={nurLesen} toast={toast}/>}');
    // La ligne vit DANS MaChat, et pas dans la vue de la Disposition.
    const debut = app.findIndex((l) => l.startsWith("function MaChat("));
    expect(debut).toBeGreaterThan(-1);
    expect(debut).toBeLessThan(21429);
    expect(app.slice(debut + 1, 21429).some((l) => /^function /.test(l))).toBe(false);
  });
});
