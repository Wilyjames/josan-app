// JUMEAU-2 (24.12.2026) : « + Neu » n'offre que ce qui peut partir ; « Laufend » suit une seule règle ; un Ablauf démarré ici retrouve sa ligne du catalogue.
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
const karte = vi.hoisted(() => ({ an: true }));
vi.mock("../../../../lib/schalterKarte.js", async (alt) => ({ ...(await alt()), schalterAn: () => karte.an }));
import ALT from "../../../../lib/altWeg1217.gen.json";
import { istAltesDossier } from "../../../../lib/altWeg1217.js";
import { heuteVon } from "../../../planspiel1215/host/plan1222/ablaeufe/katalog700.js";
import { ablaufPruefen, ablaufKopie, folgeKontextFehler } from "../../../tagesbericht/ablauf.js";
import { ABLAUF_PROFILE } from "../../../tagesbericht/profilEmpfang.js";
import { startbar, suchen, vorgewaehlt, modellAus, eigene, MAX } from "../neuStart.js";
import { vomServer, _serverWiederFragen } from "../laden.js";
import { ablaeufeSicht } from "../sicht.js";

beforeEach(() => { karte.an = true; _serverWiederFragen(); }); afterEach(() => vi.clearAllMocks());
const alle = () => startbar().flatMap((b) => b.ablaeufe);

describe("« + Neu »", () => {
  it("chaque Ablauf offert passe la porte du départ et reçoit un profil par étape ; la paie jamais", () => {
    const l = alle(); expect(l.length).toBeGreaterThan(100);
    for (const a of l) {
      const nrs = vorgewaehlt(a), { modell, funktionen } = modellAus(a, nrs, 2);
      expect(nrs.length).toBeGreaterThan(0); expect(nrs.length).toBeLessThanOrEqual(MAX);
      expect({ id: a.id, r: ablaufPruefen(modell, { funktionen }) }).toEqual({ id: a.id, r: { ok: true } });
      expect(folgeKontextFehler({ folge: ablaufKopie(modell, funktionen), anlass: "Musterbau" })).toBeNull();
      expect(modell.schritte.every((s) => ABLAUF_PROFILE.includes(s.profil) && s.profil !== "lohn")).toBe(true);
    }
  });
  it("le dossier démarré se rattache à SA ligne du catalogue, et n'est pas un ancien Ablauf", () => {
    for (const a of alle()) { const { modell } = modellAus(a, vorgewaehlt(a), 2); expect((heuteVon(modell.id, null) || {}).id).toBe(a.id); expect(ALT.alt).not.toContain(modell.id); }
  });
  it("une étape qui défait se montre sans être cochée d'avance ; si toutes défont, toutes", () => {
    expect(vorgewaehlt({ schritte: [{ nr: 1, titel: "Fahrt anlegen" }, { nr: 2, titel: "Fahrt löschen" }] })).toEqual([1]);
    expect(vorgewaehlt({ schritte: [{ nr: 1, titel: "Fahrt löschen" }] })).toEqual([1]);
  });
  it("les 52 anciens modèles ne s'offrent plus, un modèle à soi oui ; archivé : non", () => {
    const m = [...ALT.alt.map((id) => ({ id, schritte: [] })), { id: "mein_ablauf", schritte: [] }, { id: "weg", archiviert: true, schritte: [] }];
    expect(eigene(m).map((x) => x.id)).toEqual(["mein_ablauf"]);
  });
  it("clé des profils AUS : rien du catalogue (le serveur refuserait) ; la recherche demande deux lettres", () => {
    expect(startbar(false)).toEqual([]); expect(suchen("a", startbar())).toBeNull(); expect(suchen("schaden", startbar()).length).toBeGreaterThan(0);
  });
});

describe("« Laufend » : une seule règle", () => {
  const kette = (id, modell) => ({ id, kette: "funktion_folge", kontext: { anlass: "Musterbau", folge: { modell: { id: modell, name: modell, version: 1 }, schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 2 }] } }, schritte: [] });
  const server = async () => ({ tag: "2026-12-24", teile: { laufend: { gezeigt: 2, offen: 2, todos: [], ketten: [kette("k1", ALT.alt[0]), kette("k2", "mein_ablauf")] } } });
  it("la lecture en un appel cache le dossier d'un ancien Ablauf, comme la liste du dépôt", async () => {
    const q = await vomServer(server); expect(q.dossiers.ketten.map((d) => d.kette.id)).toEqual(["k2"]);
    expect(ablaeufeSicht(q, { heute: "2026-12-24" }).zahl).toBe(1);
  });
  it("clé AUS : tout reste ; la paie n'est jamais un ancien Ablauf caché", async () => {
    karte.an = false; expect((await vomServer(server)).dossiers.ketten).toHaveLength(2);
    karte.an = true; expect(istAltesDossier(kette("k", "monatsabschluss_lohn"))).toBe(false);
  });
});
