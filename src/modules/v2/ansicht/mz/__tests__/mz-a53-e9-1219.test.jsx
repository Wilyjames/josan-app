// V2-MZ · A53-2 — E-9 « für mein Profil » dans la liste commune (AUDIT-FINAL-V2 l. 263), clé fix:v2_a53_rueckweg_1219.
//  Le serveur (migration 20261219540000, à poser par la coordination) dit pour chaque fait servi s'il est à MON profil
//  (`fuer_mich`) ou à un profil que je couvre (Vertretung). Sous la clé, « Auch in deiner Liste » s'ouvre sur « Für mein
//  Profil » et propose « Alle ». Clé éteinte, ou champ absent (serveur d'hier) : la liste d'hier, au caractère près.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_A53_SCHALTER } from "../../../a53/schalter.js";
import { GemeinsameListe, gemeinsamOffen } from "../../../../zwillingRegler/conceptReste/EinZustand.jsx";
import { gemeinsamFiltern } from "../../../../zwillingRegler/conceptReste/gemeinsamFilter.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const fakt = (id, titel, fuer_mich) => ({ id, quelle: "assistent", titel, schwere: "info", frist: "2026-12-21", ...(fuer_mich === undefined ? {} : { fuer_mich }) });
const MIT = { fakten: [fakt("a", "Bett prüfen", true), fakt("b", "Material bereitstellen", false), fakt("c", "Posten besetzen", true), { ...fakt("n", "Netzschritt", true), quelle: "netz" }] };
const OHNE = { fakten: MIT.fakten.map((f) => { const o = { ...f }; delete o.fuer_mich; return o; }) };
const VERTR = { fakten: [fakt("b", "Material bereitstellen", false)] };

describe("A53-2 · E-9 « für mein Profil »", () => {
  it("① clé éteinte : le champ n'est pas lu, la liste d'hier au caractère près (avec ou sans fuer_mich)", () => {
    karte({});
    expect(r(h(GemeinsameListe, { stand: MIT }))).toBe(r(h(GemeinsameListe, { stand: OHNE })));
    expect(gemeinsamOffen(MIT).some((e) => "fuerMich" in e)).toBe(false);
    const html = r(h(GemeinsameListe, { stand: MIT }));
    expect(html).not.toContain("Für mein Profil");
    expect(html).toContain("Material bereitstellen");
  });
  it("② clé allumée, serveur d'hier (champ absent) : aucun filtre proposé, rien d'affirmé", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    const an = r(h(GemeinsameListe, { stand: OHNE }));
    karte({});
    expect(an).toBe(r(h(GemeinsameListe, { stand: OHNE })));
  });
  it("③ clé allumée : s'ouvre sur « Für mein Profil » (les points de la Vertretung cachés), « Alle » proposé", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    const html = r(h(GemeinsameListe, { stand: MIT }));
    expect(html).toContain('data-anker="zwilling.gemeinsame-liste.filter"');
    expect(html).toMatch(/aria-pressed="true"[^>]*>Für mein Profil · 2</);
    expect(html).toMatch(/aria-pressed="false"[^>]*>Alle · 3</);
    expect(html).toContain("Bett prüfen"); expect(html).toContain("Posten besetzen");
    expect(html).not.toContain("Material bereitstellen");
    expect(html).not.toContain("Netzschritt");
    expect(html).not.toMatch(/<select/);
  });
  it("④ « Alle » : les trois points ; « Für mein Profil » : les deux miens", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    const alle = gemeinsamOffen(MIT);
    expect(gemeinsamFiltern(alle, false).liste.map((e) => e.id).sort()).toEqual(["a", "b", "c"]);
    expect(gemeinsamFiltern(alle, true).liste.map((e) => e.id).sort()).toEqual(["a", "c"]);
    expect(gemeinsamFiltern(gemeinsamOffen(OHNE), true)).toMatchObject({ filter: false });
    expect(gemeinsamFiltern(null, true)).toEqual({ filter: false, meine: [], liste: [] });
  });
  it("⑤ rien pour mon profil, seulement des Vertretungen : dit tel quel, « Alle » reste possible", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    const html = r(h(GemeinsameListe, { stand: VERTR }));
    expect(html).toContain("Für dein Profil ist nichts offen — 1 Punkt aus einer Vertretung");
    expect(html).toMatch(/>Alle · 1</);
    expect(html).not.toContain("<ul>");
  });
  it("⑥ migration : le corps d'hier au caractère près + le seul champ fuer_mich (mes profils, pas la Vertretung) ; inverse = hier", () => {
    const lire = (p) => readFileSync(new URL(`../../../../../../${p}`, import.meta.url), "utf8");
    const hier = lire("supabase/migrations/20261213121300_zwilling_nur_hauptprofil.sql").split("\n").slice(340, 378).join("\n");
    const neu = lire("supabase/migrations/20261219540000_zwilling_fakt_fuer_mich.sql");
    const inv = lire("supabase/rollback/20261219540000_zwilling_fakt_fuer_mich_inverse.sql");
    expect(hier.startsWith("create or replace function public.zwilling_fakten_lesen()")).toBe(true);
    expect(inv.endsWith(`${hier}\n`)).toBe(true);
    const zurueck = neu.replace(",\n           'fuer_mich', (m.inhaber && meine) or (m.kp is not null and public.zwilling_zeile_profile(m.kp) && meine))", ")");
    expect(zurueck).not.toBe(neu);
    expect(zurueck.endsWith(`${hier}\n`)).toBe(true);
    expect(neu).not.toMatch(/fuer_mich[^\n]*vertr/);
  });
});
