// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, n°211) — les dates encore affichées en AAAA-MM-JJ (hors Lohn, hors les
//  cinq sites du n°242) passent en TT.MM.JJJJ. Affichage pur : sans clé. Textes ENREGISTRÉS (cloche TÜV de
//  Kraftstoff, problèmes de Fahrgemeinschaft) : sous la clé AUS `datum:klartext_gespeicherte_texte_1121`
//  ("an" seul allume) — un texte changé rendrait « nouveau » un avis renvoyé. Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const KLE = "datum:klartext_gespeicherte_texte_1121";
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });
const lies = (p) => fs.readFileSync(p, "utf8");

describe("NUIT 21.11 · n°211 — affichage pur, sans clé", () => {
  it("Kraftstoff, plausibilité : le groupe dit « 18.11.2026 », pas « 2026-11-18 »", async () => {
    const { gruppierbar } = await import("../../modules/kraftstoff/plausibilitaet.js");
    const a = (id) => ({ id, datum: "2026-11-18", fgId: "fg-1", betrag: 10 });
    const g = gruppierbar([a("a1"), a("a2")]);
    expect(g).toHaveLength(1);
    expect(g[0].text).toContain("18.11.2026");
    expect(g[0].text).not.toContain("2026-11-18");
    expect(g[0].datum, "la clé de groupe reste le jour machine").toBe("2026-11-18");
  });

  it("les six écrans passent le jour par anzeigeTag (qui laisse passer ce qui n'est pas une date)", async () => {
    const { anzeigeTag } = await import("../../lib/dates.js");
    expect(anzeigeTag("2026-11-18")).toBe("18.11.2026");
    expect(anzeigeTag("KW47")).toBe("KW47");
    const sites = {
      "src/modules/ln/components/SakraLnBereich.jsx": '<span className="fns">{anzeigeTag(n.datum)}{n.uhrzeit',
      "src/modules/dateien/components/BaustellenPostfach.jsx": '<span className="b w150">{anzeigeTag(f.datum)}</span>',
      "src/modules/verwaltung/components/BestaetigungenTab.jsx": '<b className="kf-item-t">{anzeigeTag(r.tag)} · {tt(STAND_WORT',
      "src/modules/material/components/LagerAbgleich.jsx": '<div className="fns">{anzeigeTag(x.tag)} · {tt("Artikel")}',
      "src/modules/projekte/components/KontrolleVorbereiten.jsx": "<span>{anzeigeTag(t.datum)}</span>",
      "src/modules/ln/components/ErloesSchirm.jsx": "${s.baustelle} · ${anzeigeTag(s.datum)}`, okLabel",
    };
    for (const [p, txt] of Object.entries(sites)) {
      const s = lies(p);
      expect(s, p).toContain(txt);
      expect(s, p + " importe anzeigeTag").toMatch(/import \{[^}]*\banzeigeTag\b[^}]*\} from "[./]+lib\/dates\.js"/);
    }
  });
});

describe("NUIT 21.11 · n°211 — textes enregistrés, clé AUS", () => {
  const FG = { id: "fg-1", status: "Bestätigt", baustelle: "BS Nord", datum: "2026-11-18", fahrer: { name: "Fahrer Erfunden", maId: "m-x" }, mitfahrer: [] };

  it("clé « an » : le problème de Fahrgemeinschaft dit « am 18.11.2026 »", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const { fgAktualitaet } = await import("../../modules/fahrgemeinschaft/logic.js");
    const p = fgAktualitaet(FG, { eintraege: [] }).find((x) => x.typ === "fahrer_ausgefallen");
    expect(p && p.text).toContain("am 18.11.2026 eingeplant");
  });

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ${name} : le texte enregistré reste celui d'aujourd'hui (« am 2026-11-18 »)`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      const { fgAktualitaet } = await import("../../modules/fahrgemeinschaft/logic.js");
      const { textTag } = await import("../../lib/datumKlartext1121.js");
      expect(fgAktualitaet(FG, { eintraege: [] }).find((x) => x.typ === "fahrer_ausgefallen").text).toContain("am 2026-11-18 eingeplant");
      expect(textTag("2026-11-18")).toBe("2026-11-18");
    });

  it("carte illisible = AUS ; textTag ne lève jamais", async () => {
    const B = await import("../../data/backendFlag.js");
    vi.spyOn(B, "schalterAn").mockImplementation(() => { throw new Error("Karte kaputt"); });
    const { textTag } = await import("../../lib/datumKlartext1121.js");
    expect(textTag("2026-11-18")).toBe("2026-11-18");
  });

  it("les cinq textes enregistrés passent par textTag", () => {
    const sites = {
      "src/modules/kraftstoff/repository.js": "— ${sperre.wort} ${textTag(sperre.datum)}.`",
      "src/modules/fahrgemeinschaft/logic.js": "(Stand ${textTag(fg.datum)}) — darf nicht fahren",
      "src/modules/fahrgemeinschaft/repository.js": "(${fg.baustelle} ${textTag(fg.datum)}): ${clean(grund)}",
      "src/modules/maDesign2/plan/planGesten.js": "(${f.fg.baustelle} ${textTag(f.fg.datum)}): ${a.text}",
      "src/modules/ma-profil/ProfilMaquette.jsx": "(${f.baustelle} ${textTag(f.datum)}): ${a.text}",
    };
    for (const [p, txt] of Object.entries(sites)) expect(lies(p), p).toContain(txt);
  });
});
