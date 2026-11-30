// ============================================================
//  VAGUE 3 · F3 (C03-ERSATZ, 30.11.2026) — LES PLANUNGS-FÄLLE OUVERTS DES AUTRES SEMAINES SE VOIENT ET SE CLÔTURENT.
//  ① le défaut mesuré : la lecture du board (uebersicht(tag)) ne rend que les Fälle de SA semaine — un Fall ouvert
//     d'une semaine passée n'a plus d'écran (prod 30.11 : 2 Fälle « offen » d'octobre, invisibles) ;
//  ② la lecture neuve rend TOUS les ouverts (le plus ancien d'abord), la vue retire ceux de la semaine ouverte ;
//  ③ la clôture d'un Fall d'une autre semaine passe par la même porte (fallErledigt : statut, trace) et il quitte la liste ;
//  ④ l'écran : clé AUS → aucune lecture (useQuery enabled), clé AN → la liste et le bouton (même verrou busy) ;
//     ni App.jsx ni un chunk neuf : le board (déjà chargé) importe statiquement.
//  Rouge sur la base (264be35ca3) : planungsfaelleAlle.js et offeneFaelleAlle n'existent pas.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { rueckRepository, FAELLE_KEY } from "../../modules/bestaetigung/repository.js";
import { offeneFaelleAlleWochen, faelleAndererWochen, PLANUNGSFAELLE_ALLE_SCHALTER } from "../../modules/bestaetigung/planungsfaelleAlle.js";

const ALT = "26.10-01.11.26", JETZT = "30.11-06.12.26";
const F = (id, tag, status, created_at, name = "Erfunden " + id) => ({ id, tag, name, schichtKey: "0:0", day: 1, beschreibung: "Abwesenheit", status, quelle: "abwesenheit", created_at });
const BESTAND = [F("f1", ALT, "offen", "2026-11-13T08:00:00Z"), F("f2", ALT, "offen", "2026-10-24T08:00:00Z"), F("f3", JETZT, "offen", "2026-11-30T08:00:00Z"), F("f4", ALT, "entschieden", "2026-10-20T08:00:00Z")];

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Erfunden Dispo", rolle: "einsatzleiter" });
  await sSet(FAELLE_KEY, BESTAND);
});

describe("C03 · ① le défaut", () => {
  it("le board de la semaine ouverte ne voit que ses Fälle : ceux d'octobre n'ont plus d'écran", async () => {
    const u = await rueckRepository.uebersicht(JETZT);
    expect(u.faelle.map((f) => f.id)).toEqual(["f3"]);
  });
});

describe("C03 · ② la lecture de toutes les semaines", () => {
  it("tous les ouverts, le plus ancien d'abord ; la vue retire la semaine ouverte", async () => {
    const alle = await rueckRepository.offeneFaelleAlle();
    expect(alle.map((f) => f.id)).toEqual(["f2", "f1", "f3"]);
    expect(faelleAndererWochen(alle, JETZT).map((f) => f.id)).toEqual(["f2", "f1"]);
    expect(offeneFaelleAlleWochen(null)).toEqual([]);
    expect(PLANUNGSFAELLE_ALLE_SCHALTER).toBe("bestaetigung:planungsfaelle_alle_1130");
  });
});

describe("C03 · ③ la clôture", () => {
  it("même porte : statut entschieden, trace au Verlauf, le Fall quitte la liste ; rien d'autre ne bouge", async () => {
    await rueckRepository.fallErledigt("f2", "Erfunden Dispo");
    const nach = await sGet(FAELLE_KEY, []);
    expect(nach).toHaveLength(4);
    expect(nach.find((f) => f.id === "f2")).toMatchObject({ status: "entschieden", entschieden_von: "Erfunden Dispo" });
    expect((await rueckRepository.offeneFaelleAlle()).map((f) => f.id)).toEqual(["f1", "f3"]);
    const log = (await verlaufListe("bestaetigung")).filter((l) => l.aktion === "planungs_fall_entschieden");
    expect(log).toHaveLength(1);
  });
});

describe("C03 · ④ l'écran", () => {
  const SRC = fs.readFileSync(path.join(process.cwd(), "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"), "utf8");
  it("clé AUS : aucune lecture ; clé AN : la liste des autres semaines", () => {
    expect(SRC).toMatch(/useQuery\(\{ queryKey: \["planungsfaelle", "alle"\], queryFn: \(\) => rueckRepository\.offeneFaelleAlle\(\), enabled: alleFaelleAn \}\)/);
    expect(SRC).toMatch(/const andereFaelle = alleFaelleAn \? faelleAndererWochen\(qAlleFaelle\.data, week && week\.tag\) : \[\];/);
    expect(SRC).toContain('data-anker="bestaetigung.faelle-andere"');
  });
  it("le bouton tient le même verrou que celui de la semaine, et relit la liste", () => {
    const i = SRC.indexOf('data-anker="bestaetigung.fall-andere-erledigt"');
    const bout = SRC.slice(i, SRC.indexOf("</button>", i));
    expect(bout).toContain("if (busy) return;");
    expect(bout.indexOf("setBusy(true);")).toBeLessThan(bout.indexOf("rueckRepository.fallErledigt(f.id, wer)"));
    expect(bout).toMatch(/invalidateQueries\(\{ queryKey: \["planungsfaelle", "alle"\] \}\)/);
    expect(bout).toMatch(/finally \{ setBusy\(false\); \}/);
  });
  it("import statique, aucun import() neuf, App.jsx intouché", () => {
    expect(SRC).toMatch(/import \{ planungsfaelleAlleAn, faelleAndererWochen \} from "\.\.\/planungsfaelleAlle\.js";/);
    expect(fs.readFileSync(path.join(process.cwd(), "src/modules/bestaetigung/planungsfaelleAlle.js"), "utf8")).not.toMatch(/import\(/);
  });
});
