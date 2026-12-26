// ============================================================
//  SMART · CH13 (M2.t-urgent, 12.11.2026) — « AUCUN MODÈLE » PAR LE VRAI
//  CHEMIN, POUR LES SEIZE PROFILS.
//  kein-modell.test.js (smart-f1) prouve la garde avec un appel INJECTÉ.
//  Ici, rien n'est injecté : kiUmschreiben prend son chemin de la maison
//  (`supabase.functions.invoke("assistent-ki")`), le client supabase est
//  simulé, et `fetch` est un espion — aucun octet ne sort.
//   ① EIN (read_from["smart.kein_modell"] = "ein") : pour chacun des 16
//     profils, 0 invoke, 0 fetch, kiUmschreiben → null, kiBereitFuer faux
//     (l'écran ne pose pas la question au modèle : la réponse non reformulée
//     de la machine locale s'affiche, comme avant le 27.10) ;
//   ② AUS (défaut) : comme la prod — un invoke de « assistent-ki » par
//     question, corps pseudonymisé, les noms reviennent dans la phrase ;
//   ③ source, tout src/ : « assistent-ki » n'est appelé que par ki.js ;
//     chaque `ki=` donné à AssistentFrage(Spaet) dans App.jsx est kiUmschreiben (la
//     garde vaut donc pour tous les écrans, sans PATCH de App.jsx).
//  Le profil ne change pas la garde (elle ne lit que l'interrupteur) : la
//  boucle des 16 le PROUVE au lieu de le supposer.
//  ROUGE AVANT : sans la garde de smart-f1 (prod 33b), ① est rouge.
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import { ROLLEN_16 } from "../../../../scripts/w4/rollen-tabelle.mjs";

const netz = vi.hoisted(() => ({ invoke: [], profil: null }));
vi.mock("../../../supabase.js", () => ({
  supabase: {
    functions: {
      invoke: async (name, { body }) => {
        netz.invoke.push({ name, body, profil: netz.profil });
        return { data: { art: "umschreibung", satz: body.frage } };
      },
    },
  },
}));

import { kiUmschreiben, kiZuruecksetzen, kiBereit, KI_FUNKTION } from "../ki.js";
import { kiBereitFuer } from "../kiFluss.js";
import { pseudonymisieren } from "../../../lib/ki/pseudonym.js";
import { setSmartSchalterLeser } from "../../smart/schalter.js";

const WOERTER = { personen: ["Jonas Weber (erfunden)"], baustellen: ["Musterstadt Hbf"], kunden: ["Kunde X (erfunden)"] };
const FRAGE = "Kann Jonas Weber (erfunden) morgen in Musterstadt Hbf für Kunde X (erfunden)?";
const PROFILE = ROLLEN_16.map(([r]) => r);
let fetchAufrufe;
const echtesFetch = globalThis.fetch;

beforeEach(() => {
  kiZuruecksetzen();
  netz.invoke = [];
  fetchAufrufe = [];
  globalThis.fetch = async (...a) => { fetchAufrufe.push(a); throw new Error("kein Netz im Banc"); };
});
afterEach(() => { setSmartSchalterLeser(null); globalThis.fetch = echtesFetch; netz.profil = null; });

describe("SMART · CH13 — seize profils, chemin de la maison", () => {
  it("les seize profils sont là", () => {
    expect(PROFILE).toHaveLength(16);
  });

  for (const profil of PROFILE) {
    it(`① EIN · ${profil} : 0 appel à ${"assistent-ki"}, 0 fetch, réponse locale`, async () => {
      setSmartSchalterLeser(() => ({ "smart.kein_modell": "ein" }));
      netz.profil = profil;
      expect(kiBereit()).toBe(false);
      expect(kiBereitFuer(kiUmschreiben), "l'écran ne demande pas au modèle").toBe(false);
      expect(await kiUmschreiben(FRAGE, { woerter: WOERTER })).toBeNull();
      expect(netz.invoke).toHaveLength(0);
      expect(fetchAufrufe).toHaveLength(0);
    });
  }

  for (const profil of PROFILE) {
    it(`② AUS · ${profil} : comme la prod — un appel, pseudonymisé`, async () => {
      setSmartSchalterLeser(() => ({}));
      netz.profil = profil;
      expect(kiBereitFuer(kiUmschreiben)).toBe(true);
      const r = await kiUmschreiben(FRAGE, { woerter: WOERTER });
      expect(netz.invoke).toHaveLength(1);
      expect(netz.invoke[0].name).toBe(KI_FUNKTION);
      expect(netz.invoke[0].body.frage).toBe(pseudonymisieren(FRAGE, WOERTER).text);
      for (const geheim of ["Jonas", "Weber", "Musterstadt", "Kunde X"]) expect(JSON.stringify(netz.invoke[0].body)).not.toContain(geheim);
      expect(r && r.satz).toBe(FRAGE);
      expect(fetchAufrufe).toHaveLength(0);
    });
  }
});

describe("SMART · CH13 — source, tout src/", () => {
  const SRC = path.resolve(__dirname, "../../..");
  const dateien = [];
  const lauf = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === "__tests__" || e.name === "node_modules") continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) lauf(p);
      else if (/\.(js|jsx|mjs|ts|tsx)$/.test(e.name) && !/\.test\./.test(e.name)) dateien.push(p);
    }
  };
  lauf(SRC);
  const rel = (f) => path.relative(SRC, f).split(path.sep).join("/");
  const ohneKommentar = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.replace(/(^|[^:"'`])\/\/.*$/, "$1")).join("\n");

  it("« assistent-ki » n'apparaît dans du code (hors commentaires) que dans ki.js", () => {
    const mit = dateien.filter((f) => /assistent-ki/.test(ohneKommentar(fs.readFileSync(f, "utf8")))).map(rel);
    expect(mit).toEqual(["modules/assistent/ki.js"]);
  });

  it("App.jsx : chaque `ki=` d'AssistentFrage est kiUmschreiben (la garde couvre tous les écrans)", () => {
    const app = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
    const werte = [...app.matchAll(/<AssistentFrage(?:Spaet)?\b[^>]*?\bki=\{([^}]*)\}/g)].map((m) => m[1].trim());   // RÉÉCRIT ET DÉCLARÉ (12.11, chef-uniques-a) : le 34 (perfplan) charge l'écran du Plan en différé, <AssistentFrageSpaet> ; il compte aussi
    expect(werte.length, "chaque <AssistentFrage> de l'app porte son ki").toBe([...app.matchAll(/<AssistentFrage(?:Spaet)?\b/g)].length);   // 26.12 : l'écran « Wily » et sa page de départ sont UN même appel (const wily) : trois appels, plus quatre
    expect(werte.length).toBeGreaterThanOrEqual(3);
    expect(new Set(werte)).toEqual(new Set(["kiUmschreiben"]));
  });
});
