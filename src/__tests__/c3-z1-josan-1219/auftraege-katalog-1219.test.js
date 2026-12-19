// ============================================================
//  c3/z1-josan-1219 — LES PHRASES-ORDRES DU CATALOGUE SMART (Z1, reste n°2).
//
//  CE QUE LE BANC TIENT.
//   ① la clé `josan:auftraege_katalog_1219` : lue « an » seulement ;
//   ② AUS (absente, "", "aus", "ein", true, "AN") : pour les 90 phrases-ordres
//     du catalogue, sous 3 jeux d'ajouts × 2 jeux de portes, `auftragAusSatz`
//     rend EXACTEMENT ce que rend le chemin d'hier (lesen → zuAuftrag),
//     recopié ici comme témoin ;
//   ③ la table : chaque identifiant existe, est une phrase-ordre, n'est pas
//     Projekte ; chaque écran est celui du catalogue et une vraie vue (au
//     moins un profil l'a au menu) ;
//   ④ AN : chaque phrase de la table rend son ordre ; toutes les autres
//     rendent ce que rend AUS (contre-épreuve) ; niveau « zeigen », porte
//     `gehZu` seule ; paie = ouvrir l'écran ;
//   ⑤ AN : une phrase voisine (un mot de plus) garde le chemin d'hier ; la
//     casse et la ponctuation ne comptent pas ; sans la porte `gehZu`, le
//     manque se dit ;
//   ⑥ la source : aucun lookbehind, aucune autre clé lue.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { auftragAusSatz, tuerNamen } from "../../lib/assistent/auftragAusSatz.js";
import { lesen } from "../../lib/assistent/grammatik.js";
import { zuAuftrag, TUER, TUEREN_VORHANDEN } from "../../lib/assistent/auftragKatalog.js";
import { STUFE } from "../../lib/assistent/auftraege.js";
import {
  AUFTRAEGE_KATALOG_SCHALTER, auftraegeKatalogAn, KATALOG_AUFTRAG_1219, katalogAuftrag, katalogEintragFuer,
} from "../../lib/assistent/auftragKatalog1219.js";
import { SMART_KATALOG, ART } from "../../lib/smart/katalog.js";
import { profileMitAnsicht } from "../../lib/roles.js";

const CLE = "josan:auftraege_katalog_1219";
const JETZT = "2026-12-19T10:00:00Z";
const ALLE = Object.freeze(Object.fromEntries(Object.values(TUER).map((t) => [t, () => null])));
const DREI = Object.freeze(Object.fromEntries(TUEREN_VORHANDEN.map((t) => [t, () => null])));
const OHNE_GEH = Object.freeze(Object.fromEntries(Object.values(TUER).filter((t) => t !== TUER.GEH_ZU).map((t) => [t, () => null])));
const ZUSAETZE = [null, ["antrag"], ["antrag", "buero"]];
const PORTEN = [ALLE, DREI];

const AUFTRAEGE = SMART_KATALOG.filter((e) => e.art === ART.AUFTRAG);

/** Le chemin d'hier, recopié de `auftragAusSatz` (essai 2b0364e542), sans la ligne du lot. */
function gestern(text, { erkannt = false, tueren = null, woerter = null, jetzt = null, zusatz = null } = {}) {
  if (erkannt) return null;
  const t = String(text || "").trim();
  if (!t) return null;
  const lesart = lesen(t, { woerter: woerter || undefined, jetzt: jetzt ? new Date(jetzt) : undefined, ...(zusatz ? { zusatz } : {}) });
  if (!lesart || !lesart.verb) return null;
  const r = zuAuftrag(lesart, { tueren: tuerNamen(tueren), ...(zusatz ? { zusatz } : {}) });
  if (!r.auftrag && !r.titel) return null;
  return { auftrag: r.auftrag, fehlt: r.fehlt || [], titel: r.auftrag ? r.auftrag.titel : r.titel, lesart };
}

const jetztOpt = (o) => ({ ...o, jetzt: JETZT });

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("① la clé", () => {
  it("son nom ; lue « an » seulement", () => {
    expect(AUFTRAEGE_KATALOG_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(auftraegeKatalogAn(), JSON.stringify(k)).toBe(false);
    }
    _readFromFuerBank({ [CLE]: "an" }); expect(auftraegeKatalogAn()).toBe(true);
  });
});

describe("② AUS = le chemin d'hier, pour les 90 phrases-ordres", () => {
  it("le catalogue a bien 90 phrases-ordres (témoin de la mesure)", () => {
    expect(AUFTRAEGE.length).toBe(90);
  });
  for (const k of [null, { [CLE]: "aus" }, { [CLE]: "AN" }, { [CLE]: true }]) {
    it(`carte ${JSON.stringify(k)}`, () => {
      _readFromFuerBank(k);
      let n = 0;
      for (const e of AUFTRAEGE) for (const zusatz of ZUSAETZE) for (const tueren of PORTEN) {
        const o = jetztOpt({ tueren, zusatz });
        expect(auftragAusSatz(e.satz, o), `${e.id} ${JSON.stringify(zusatz)}`).toEqual(gestern(e.satz, o));
        expect(katalogAuftrag(e.satz, null, { tueren: tuerNamen(tueren), zusatz })).toBeNull();
        n++;
      }
      expect(n).toBe(90 * 6);
    });
  }
});

describe("③ la table", () => {
  const ids = Object.keys(KATALOG_AUFTRAG_1219);
  it("chaque identifiant est une phrase-ordre du catalogue, hors Projekte", () => {
    expect(ids.length).toBeGreaterThan(50);
    for (const id of ids) {
      const e = SMART_KATALOG.find((x) => x.id === id);
      expect(e, id).toBeTruthy();
      expect(e.art, id).toBe(ART.AUFTRAG);
      expect(e.domaene, id).not.toBe("projekte");
      expect(e.ansicht || null, id).not.toBe("projekte");
    }
  });
  it("chaque écran ouvert est celui du catalogue, et une vraie vue", () => {
    for (const id of ids) {
      const r = KATALOG_AUFTRAG_1219[id];
      const e = SMART_KATALOG.find((x) => x.id === id);
      const v = r.oeffnen || r.sonst;
      if (r.oeffnen) expect(r.oeffnen, id).toBe(e.ansicht);
      if (v) expect(profileMitAnsicht(v).length, `${id} → ${v}`).toBeGreaterThan(0);
      if (r.als) expect(["buero", "antrag"]).toContain(r.zusatz);
    }
  });
  it("les phrases du Mitarbeiter sans écran au catalogue ne sont pas dans la table", () => {
    for (const e of AUFTRAEGE) if (!e.ansicht && e.id !== "ma-a7") expect(KATALOG_AUFTRAG_1219[e.id], e.id).toBeUndefined();
  });
});

describe("④ AN", () => {
  beforeEach(() => _readFromFuerBank({ [CLE]: "an" }));

  it("chaque phrase de la table rend son ordre (toutes portes, tous ajouts)", () => {
    for (const e of AUFTRAEGE) {
      const regel = KATALOG_AUFTRAG_1219[e.id];
      if (!regel) continue;
      const r = auftragAusSatz(e.satz, jetztOpt({ tueren: ALLE, zusatz: ["antrag", "buero"] }));
      expect(r && r.auftrag, e.id).toBeTruthy();
      expect(r.fehlt, e.id).toEqual([]);
      expect(r.auftrag.stufe, e.id).toBe(STUFE.ZEIGEN);
      expect(r.auftrag.schritte.every((s) => s.porte === TUER.GEH_ZU), e.id).toBe(true);
      if (regel.oeffnen) {
        expect(r.auftrag.id, e.id).toBe("oeffnen");
        expect(r.auftrag.schritte.map((s) => s.args.view), e.id).toEqual([regel.oeffnen]);
      }
      expect(r.auftrag.vorschau.length, e.id).toBe(r.auftrag.schritte.length + 1);
    }
  });

  it("ce qui change : les ordres attendus (corrections nommées)", () => {
    const id = (sid, zusatz = ["antrag", "buero"]) => {
      const e = SMART_KATALOG.find((x) => x.id === sid);
      const r = auftragAusSatz(e.satz, jetztOpt({ tueren: ALLE, zusatz }));
      return r && r.auftrag ? `${r.auftrag.id}:${r.auftrag.schritte[0].args.view || r.auftrag.schritte[0].args.modal}` : null;
    };
    expect(id("mat-a1")).toBe("oeffnen:material");          // hier : aufgabe-zuweisen
    expect(id("mat-a4")).toBe("oeffnen:material");          // hier : nachtrag-anlegen (Projekte)
    expect(id("qm-a3")).toBe("oeffnen:qmcockpit");          // hier : nachtrag-anlegen (Projekte)
    expect(id("qm-a6")).toBe("oeffnen:notation");           // hier : nachtrag-anlegen (Projekte)
    expect(id("kom-a2")).toBe("oeffnen:wa");                // hier : plan-schreiben
    expect(id("ln-a6")).toBe("oeffnen:datencenter");        // hier : ln-vorbereiten
    expect(id("qm-a4")).toBe("oeffnen:datencenter");        // hier : ln-vorbereiten
    expect(id("koo-a4")).toBe("oeffnen:koord");             // hier : « Es fehlt ein Name »
    expect(id("ma-a7")).toBe("krank-melden:krank");         // hier : nachricht-senden
    expect(id("fg-a1")).toBe("fahrgemeinschaft-zusammenstellen:fahrgemeinschaft");
    expect(id("fg-a1", ["antrag"])).toBe("oeffnen:fahrgemeinschaft");
  });

  it("ma-a7 sans l'ajout « antrag » : le chemin d'hier", () => {
    const e = SMART_KATALOG.find((x) => x.id === "ma-a7");
    for (const zusatz of [null, ["buero"]]) {
      const o = jetztOpt({ tueren: ALLE, zusatz });
      expect(auftragAusSatz(e.satz, o)).toEqual(gestern(e.satz, o));
    }
  });

  it("paie : ouvrir l'écran, seulement", () => {
    const lohn = AUFTRAEGE.filter((e) => e.domaene === "lohn");
    expect(lohn.length).toBeGreaterThan(0);
    for (const e of lohn) {
      const r = auftragAusSatz(e.satz, jetztOpt({ tueren: ALLE, zusatz: ["antrag", "buero"] }));
      expect(r.auftrag.id, e.id).toBe("oeffnen");
      expect(r.auftrag.schritte.length, e.id).toBe(1);
      expect(Object.keys(r.auftrag.schritte[0].args).sort(), e.id).toEqual(["view", "ziel"]);
    }
  });

  it("contre-épreuve : toutes les phrases hors table rendent ce que rend AUS", () => {
    let n = 0;
    for (const e of AUFTRAEGE) {
      if (KATALOG_AUFTRAG_1219[e.id]) continue;
      for (const zusatz of ZUSAETZE) for (const tueren of PORTEN) {
        const o = jetztOpt({ tueren, zusatz });
        expect(auftragAusSatz(e.satz, o), e.id).toEqual(gestern(e.satz, o));
        n++;
      }
    }
    expect(n).toBeGreaterThan(0);
  });

  it("la mesure : plus aucune phrase de la table sans réponse", () => {
    const sans = AUFTRAEGE.filter((e) => KATALOG_AUFTRAG_1219[e.id]
      && !auftragAusSatz(e.satz, jetztOpt({ tueren: ALLE, zusatz: ["antrag", "buero"] })));
    expect(sans.map((e) => e.id)).toEqual([]);
  });
});

describe("⑤ AN : bords", () => {
  beforeEach(() => _readFromFuerBank({ [CLE]: "an" }));
  it("casse et ponctuation ne comptent pas ; un mot de plus = le chemin d'hier", () => {
    const e = SMART_KATALOG.find((x) => x.id === "mat-a1");
    expect(katalogEintragFuer(e.satz.toUpperCase().replace(/\.$/, "!"))?.id).toBe("mat-a1");
    const voisin = `${e.satz.replace(/\.$/, "")} und mehr.`;
    expect(katalogEintragFuer(voisin)).toBeNull();
    const o = jetztOpt({ tueren: ALLE, zusatz: ["antrag", "buero"] });
    expect(auftragAusSatz(voisin, o)).toEqual(gestern(voisin, o));
  });
  it("sans la porte gehZu, le manque se dit", () => {
    const e = SMART_KATALOG.find((x) => x.id === "fuel-a1");
    const r = auftragAusSatz(e.satz, jetztOpt({ tueren: OHNE_GEH, zusatz: ["antrag", "buero"] }));
    expect(r.auftrag).toBeNull();
    expect(r.fehlt).toEqual([`tuer:${TUER.GEH_ZU}`]);
  });
  it("une phrase que le Faktenraum reconnaît reste une question", () => {
    const e = SMART_KATALOG.find((x) => x.id === "fuel-a1");
    expect(auftragAusSatz(e.satz, jetztOpt({ erkannt: true, tueren: ALLE }))).toBeNull();
  });
});

describe("⑥ la source", () => {
  it("aucun lookbehind ; une seule clé lue, la sienne", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../lib/assistent/auftragKatalog1219.js"), "utf8");
    expect(src.includes("(?<!") || src.includes("(?<=")).toBe(false);
    const cles = [...src.matchAll(/"([a-z0-9_]+:[a-z0-9_]+)"/g)].map((m) => m[1]);
    expect([...new Set(cles)]).toEqual([CLE]);
  });
});
