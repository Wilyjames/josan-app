// ============================================================
//  05.11.2026 — UNE PIÈCE QUE LA FILE D'ATTENTE NOMME NE SE RETIRE PAS.
//
//  Trouvé par la revue adversariale du train 17 (coordination, BLOQUANT sur
//  f7214c247) : deux appareils, collision CAS sur le carnet ; la relecture
//  suivante tombe (réseau) ; la garde n°428 met en file notre carnet, qui
//  nomme notre dépôt doku-X ; la relecture d'après réussit et trouve la même
//  pièce chez l'autre (`schon`) ; archivieren retirait alors doku-X. Au
//  retour du réseau, ausstandSenden règle l'entrée retenue : le serveur
//  portait une pièce archivée dont le fichier n'existait plus.
//
//  LA RÈGLE : tant qu'une entrée en file pour le carnet existe (ou en nomme
//  le fichier), le dépôt reste ; l'entrée retenue n'est jamais levée ici.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

import { normArchiv, archivEintragBauen } from "../archiv.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
await import("../repository.js");
await import("../../../lib/files.js");
vi.resetModules();

const CARNET = "state:dokumentationen";
const JETZT = new Date("2026-12-06T08:00:00.000Z");
const SPANNE = { art: "monat", schluessel: "2026-11", label: "November 2026" };
const stueck = (titel) => ({
  dok: { titel, meta: [["Nummer", "vorläufig"]], dateiname: titel + ".pdf",
    bloecke: [{ typ: "abschnitt", ebene: 1, titel: "Inhalt" }, { typ: "tabelle", zeilen: [["Anna", "40"]] }] },
  datei: { name: titel + ".pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" },
});
const args = (abteilungId, titel, extra = {}) =>
  ({ abteilungId, spanne: SPANNE, ...stueck(titel), akteur: "Chefin", drole: "chefin", jetzt: JETZT, ...extra });

function welt() {
  const tisch = new Map(); const lager = new Map();
  const zustand = { vorSchreiben: null, vorLesen: null };
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) { if (zustand.vorLesen) zustand.vorLesen(key); const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        if (zustand.vorSchreiben) zustand.vorSchreiben(key);
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da && (!r || r.version !== erwartung.v)) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: (r ? r.version : 0) + 1 });
        return { version: (r ? r.version : 0) + 1 };
      },
      subscribe() { return () => {}; },
    },
  });
  const lies = (key) => { const r = tisch.get(key); return r && r.value != null ? JSON.parse(r.value) : null; };
  return {
    tisch, zustand, lies,
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    andererSchreibt: (key, wert) => { const r = tisch.get(key); tisch.set(key, { value: JSON.stringify(wert), version: (r ? r.version : 0) + 1 }); },
    dateien: () => [...tisch.keys()].filter((k) => k.startsWith("file:") && lies(k) != null),
  };
}
const fremd = (abteilungId, titel, fokus = "") =>
  archivEintragBauen(normArchiv(null), { abteilungId, art: SPANNE.art, schluessel: SPANNE.schluessel, fokus, dok: stueck(titel).dok, jetzt: JETZT });

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });



const CARNET_DATEIEN = (U) => ((U.lies(CARNET) || {}).eintraege || []).map((e) => e.dateiId).filter(Boolean);

describe("archivieren : un dépôt nommé par la file d'attente reste au magasin", () => {
  it("collision, relecture tombée, garde n°428 : après le retour réseau, chaque pièce du carnet a son fichier", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const st = await import("../../../lib/storage.js");
    const { dokumentationRepository: doku } = await import("../repository.js");
    const ihre = fremd("verwaltung", "Personalbuch November 2026");
    let geschrieben = 0, netz = 0;
    // l'autre appareil range la même pièce juste avant ma première écriture du carnet…
    U.zustand.vorSchreiben = (key) => { if (key === CARNET && !geschrieben++) { U.andererSchreibt(CARNET, ihre.archiv); netz = 1; } };
    // …et la relecture qui suit la collision tombe une fois.
    U.zustand.vorLesen = (key) => { if (key === CARNET && netz === 1) { netz = 2; throw new Error("Netz weg"); } };
    const r = await doku.archivieren(args("verwaltung", "Personalbuch November 2026"));
    expect(netz, "le chemin de la relecture tombée a bien été joué").toBe(2);
    expect(r.neu).toBe(false);
    const inDerSchlange = st.ausstandEintrag(CARNET);
    expect(inDerSchlange, "la garde n°428 a mis notre carnet en file").not.toBe(null);
    const genannt = (JSON.parse(inDerSchlange.json).eintraege || []).map((e) => e.dateiId).filter(Boolean);
    for (const id of genannt) expect(U.lies("file:" + id), `la file nomme ${id} : son fichier reste`).not.toBe(null);
    // le réseau revient : l'entrée retenue part
    await st.ausstandSenden();
    for (const id of CARNET_DATEIEN(U)) expect(U.lies("file:" + id), `le carnet du serveur nomme ${id}`).not.toBe(null);
  });
});
