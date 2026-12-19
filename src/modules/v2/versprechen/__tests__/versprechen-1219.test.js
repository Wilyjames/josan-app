// V2 · VERSPRECHEN (C2-AUDIT-00-01, 19.12.2026) — banc ciblé sur les écarts du chapitre 01 relevés par
// docs/plan-1217/audit/AUDIT-00-01.md : concept 1.1 (cinq questions dans l'ordre), 1.2 (quatre états), 1.3 (amélioré ou
// seulement déplacé), 1.4 (critère directeur). Données fictives, aucun nom réel. TZ=UTC et TZ=Europe/Berlin : même résultat.
import { describe, it, expect, afterEach } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join, relative } from "node:path";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readdirSync, readFileSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { fuenfFragen, FRAGEN, dienstStand, dienstZaehlen, belegteEntlastung, verbessertOderVerlagert } from "../versprechen.js";
import { V2_VERSPRECHEN, v2VersprechenAn } from "../schalter.js";
import { verdikt, schichtSegment, GRUND } from "../../kern/index.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const MOD = resolve(HIER, ".."), V2 = resolve(MOD, ".."), SRC = resolve(V2, "../..");
const SEG = schichtSegment("2026-12-14", "22:00", "06:00");

describe("concept 1.1 · le premier écran répond à cinq questions, dans cet ordre", () => {
  it("ordre fixe 1 → 5, textes allemands, sans réponse → « nicht gelesen » (rien d'inventé)", () => {
    const r = fuenfFragen({ zusammen: { text: "2 von 3 Zusagen zusammen haltbar" } });
    expect(r.map((x) => x.nr)).toEqual([1, 2, 3, 4, 5]);
    expect(r.map((x) => x.frage)).toEqual(["Was müssen wir sicherstellen?", "Was können wir zusammen halten?",
      "Was kann den Plan noch scheitern lassen?", "Was ändert jede Option?", "Was ist wirklich passiert?"]);
    expect(r.map((x) => x.zustand)).toEqual(["nicht gelesen", "gelesen", "nicht gelesen", "nicht gelesen", "nicht gelesen"]);
    expect(r[1].antwort).toBe("2 von 3 Zusagen zusammen haltbar");
    expect(r[0].antwort).toBe("nicht gelesen");
    expect(fuenfFragen(null).every((x) => x.antwort === "nicht gelesen")).toBe(true);
    expect(FRAGEN.every((f) => f.quelle)).toBe(true);
  });
});

describe("concept 1.2 · tenir le service : bereit, fragil, verhindert, zu prüfen — avec chemin de résolution", () => {
  const v = (zustand, extra = {}) => verdikt({ engagementId: "A", segment: SEG, domaene: "personal", zustand, ...extra });
  it("les quatre états sont distincts ; « fragil » ≠ « zu prüfen »", () => {
    const bereit = dienstStand(v("bereit"));
    const fragil = dienstStand(v("bereit"), { einzelpunkte: ["F-1"] });
    const verh = dienstStand(v("nicht_moeglich", { fehlend: [{ funktion: "SI", anzahl: 1, segment: SEG }], gruende: [{ code: GRUND.FEHLT, text: "SI fehlt" }] }));
    const pruef = dienstStand(v("bereit", { quellen: { personal: "nicht gelesen" } }));
    expect([bereit.stand, fragil.stand, verh.stand, pruef.stand]).toEqual(["bereit", "fragil", "verhindert", "zu_pruefen"]);
    expect([bereit.text, fragil.text, verh.text, pruef.text]).toEqual(["bereit", "fragil", "verhindert", "zu prüfen"]);
    expect(fragil.weg).toEqual(["Hängt allein an F-1: Reserve oder Ersatz vorsehen"]);
    expect(verh.weg).toEqual(["Fehlt: SI × 1 – Ersatz suchen oder Zusage neu verhandeln"]);
    expect(pruef.weg[0]).toBe("Quelle nicht gelesen: personal. Prüfe sie, bevor du dich darauf verlässt.");
    expect(dienstStand(null).stand).toBe("zu_pruefen");
    expect(dienstZaehlen([bereit, fragil, verh, pruef, pruef])).toEqual({ bereit: 1, fragil: 1, verhindert: 1, zu_pruefen: 2 });
    for (const s of [bereit, fragil, verh, pruef]) expect(s.weg.length).toBeGreaterThan(0);
  });
});

describe("concept 1.4 · critère directeur : quelles vacations changent, quand, à quelles conditions, avec quelle preuve", () => {
  const e = { engagementId: "T", baustelle: "Baustelle T", segment: SEG, fest: false, posten: [{ funktion: "SI", anzahl: 2, pflicht: true }] };
  const p = (id, bestaetigt = true) => ({ typ: "person", id, verfuegbar: [SEG], eigenschaften: { funktionen: ["SI"], hebel: "intern", bestaetigt } });
  const mandat = { ziel: { neue: ["T"] }, geschuetzt: [] };
  it("tout lu, renfort confirmé → belegt : la vacation, son heure Berlin, 8 Std.", () => {
    const r = belegteEntlastung({ mandat, zustand: { engagements: [e], ressourcen: [p("X")], quellen: { personal: "gelesen" } },
      aktionen: [{ id: "y", label: "Y einsetzen", ressourcen: [p("Y")] }] });
    expect(r.belegt).toBe(true);
    expect(r.schichten.map((s) => [s.engagementId, s.ab, s.bis, s.vorher, s.nachher, s.minuten])).toEqual([["T", "14.12. 22:00", "15.12. 06:00", "nicht bereit", "bereit", 480]]);
    expect(r.text).toBe("8 Std. belegt: Baustelle T ab 14.12. 22:00");
    expect(r.belege).toEqual(["personal: gelesen"]);
    expect(r.kopie).toBe(true);
  });
  it("renfort non confirmé ou source non lue → « Prüfhinweis », jamais un gain affirmé", () => {
    const offen = belegteEntlastung({ mandat, zustand: { engagements: [e], ressourcen: [p("X")], quellen: { personal: "gelesen" } },
      aktionen: [{ id: "y", label: "Y einsetzen", ressourcen: [p("Y", false)] }] });
    expect(offen.belegt).toBe(false);
    expect(offen.text).toBe("Prüfhinweis: 8 Std. möglich, erst prüfen – Y noch nicht bestätigt (Y einsetzen)");
    const ungelesen = belegteEntlastung({ mandat, zustand: { engagements: [e], ressourcen: [p("X")], quellen: { personal: "nicht gelesen" } },
      aktionen: [{ id: "y", label: "Y einsetzen", ressourcen: [p("Y")] }] });
    expect(ungelesen.belegt).toBe(false);
    expect(ungelesen.text).toContain("Quelle nicht gelesen: personal");
    const nichts = belegteEntlastung({ mandat, zustand: { engagements: [e], ressourcen: [], quellen: {} }, aktionen: [] });
    expect(nichts.text).toBe("Prüfhinweis: erst prüfen – keine Schicht wechselt nachweisbar auf bereit");
  });
});

describe("concept 1.3 · le mois suivant : amélioré ou seulement déplacé ?", () => {
  const ev = (objekt, n) => Array.from({ length: n }, () => ({ objekt }));
  it("baisse sur l'objet traité compensée ailleurs → « nur verlagert » ; vraie baisse → « verbessert »", () => {
    const verl = verbessertOderVerlagert({ vorher: [...ev("A", 5), ...ev("B", 1)], nachher: [...ev("A", 1), ...ev("B", 5)], behandelt: ["A"], wochenVorher: 4, wochenNachher: 4 });
    expect([verl.urteil, verl.text]).toEqual(["nur_verlagert", "Nur verlagert: 4 weniger an den behandelten Stellen, 4 mehr an anderen"]);
    const bess = verbessertOderVerlagert({ vorher: [...ev("A", 5), ...ev("B", 1)], nachher: [...ev("A", 1), ...ev("B", 2)], behandelt: ["A"], wochenVorher: 4, wochenNachher: 4 });
    expect([bess.urteil, bess.zahlen.gesamt]).toEqual(["verbessert", -3]);
    expect(verbessertOderVerlagert({ vorher: ev("A", 2), nachher: ev("A", 3), behandelt: ["A"], wochenVorher: 4, wochenNachher: 4 }).urteil).toBe("nicht_verbessert");
  });
  it("périodes inégales → « nicht vergleichbar » ; rien lu → « nicht gemessen »", () => {
    expect(verbessertOderVerlagert({ vorher: [], nachher: [], behandelt: [], wochenVorher: 4, wochenNachher: 3 }).urteil).toBe("nicht_vergleichbar");
    expect(verbessertOderVerlagert({}).text).toBe("nicht gemessen");
  });
});

describe("pureté, paie, clé AUS", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("aucun supabase, paquet, réseau ; reste dans v2 ; n'importe jamais la paie", () => {
    expect(reinheit(join(MOD, "versprechen.js"), { erlaubtUnter: V2 }).verboten).toEqual([]);
    expect([...readFileSync(join(MOD, "versprechen.js"), "utf8").matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1])
      .filter((x) => /lohn|woche\.js|vertretungQuelle|Abwesenheiten/i.test(x))).toEqual([]);
  });
  it("la clé ne vaut que pour « an » ; absente, aus ou ja → AUS", () => {
    expect(V2_VERSPRECHEN).toBe("concept:v2_versprechen_1219");
    for (const [karte, an] of [[{}, false], [{ [V2_VERSPRECHEN]: "aus" }, false], [{ [V2_VERSPRECHEN]: "ja" }, false], [{ [V2_VERSPRECHEN]: "an" }, true]]) {
      schalterLeserSetzen(() => karte);
      expect(v2VersprechenAn()).toBe(an);
    }
  });
  it("AUS = l'app identique à l'octet : aucun fichier de src n'importe versprechen/ (hors ce banc)", () => {
    const alle = [];
    const lauf = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== "node_modules") lauf(p); } else if (/\.(js|jsx|mjs)$/.test(n)) alle.push(p); } };
    lauf(SRC);
    const importeure = alle.filter((p) => p !== fileURLToPath(import.meta.url) && !p.includes("/__tests__/") && !p.startsWith(MOD + "/versprechen.js") && !p.startsWith(join(MOD, "schalter.js"))
      && /from\s+["'][^"']*\/versprechen\/(versprechen|schalter)(\.js)?["']/.test(readFileSync(p, "utf8"))).map((p) => relative(SRC, p));
    expect(importeure).toEqual([]);
  });
});
