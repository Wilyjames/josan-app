// ============================================================
//  05.11.2026 — UN DÉPÔT QUE LE CARNET RELU NOMME NE SE RETIRE JAMAIS.
//
//  Trouvé par la revue adversariale du train 17 (coordination, réserve sur
//  f69aac0cf) : la garde de la file regardait si la file portait UNE entrée
//  pour le carnet, pas si le carnet qui fait foi nomme NOTRE fichier.
//  Onglet A, réseau instable. Essai 1 : collision CAS (un autre appareil a
//  écrit autre chose). Essai 2 : la relecture tombe, la garde n°428 met
//  notre carnet (qui nomme doku-X) en file et lève. Avant la lecture de
//  l'essai 3, la personne confirme l'envoi (Leiste) : ausstandSenden écrit
//  notre carnet au serveur et vide la file. Essai 3 : la relecture rend
//  NOTRE propre entrée (`schon` = doku-X), la file est vide, et archivieren
//  retirait doku-X — le fichier que le registre du serveur nomme.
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
const args = (abteilungId, titel) =>
  ({ abteilungId, spanne: SPANNE, ...stueck(titel), akteur: "Chefin", drole: "chefin", jetzt: JETZT });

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
      async get(key) { if (zustand.vorLesen) await zustand.vorLesen(key); const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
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
  };
}
const fremd = (abteilungId, titel) =>
  archivEintragBauen(normArchiv(null), { abteilungId, art: SPANNE.art, schluessel: SPANNE.schluessel, dok: stueck(titel).dok, jetzt: JETZT });

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("archivieren : le dépôt que le carnet relu nomme reste au magasin", () => {
  it("collision, relecture tombée, file envoyée avant l'essai 3 : la pièce retrouvée est la nôtre, son fichier reste", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const st = await import("../../../lib/storage.js");
    const { dokumentationRepository: doku } = await import("../repository.js");
    // l'autre appareil écrit AUTRE CHOSE (une autre Abteilung) juste avant ma première écriture du carnet…
    const andere = fremd("lohn", "Lohnjournal November 2026");
    let geschrieben = 0, netz = 0, gesendet = 0;
    U.zustand.vorSchreiben = (key) => { if (key === CARNET && !geschrieben++) { U.andererSchreibt(CARNET, andere.archiv); netz = 1; } };
    U.zustand.vorLesen = async (key) => {
      if (key !== CARNET) return;
      // …la relecture qui suit la collision tombe une fois (garde n°428 : notre carnet part en file)…
      if (netz === 1) { netz = 2; throw new Error("Netz weg"); }
      // …et avant la lecture de l'essai 3, la personne confirme l'envoi de la file.
      if (netz === 2 && st.ausstandEintrag(CARNET) && !gesendet) {
        gesendet = 1;
        await st.ausstandSenden();
      }
    };
    const r = await doku.archivieren(args("verwaltung", "Personalbuch November 2026"));
    expect(netz, "la relecture tombée a été jouée").toBe(2);
    expect(gesendet, "la file a été envoyée entre l'essai 2 et l'essai 3").toBe(1);
    expect(st.ausstandEintrag(CARNET), "la file est vide après l'envoi").toBe(null);
    const carnet = U.lies(CARNET) || {};
    const unsere = (carnet.eintraege || []).filter((e) => e.abteilungId === "verwaltung");
    expect(unsere.length, "notre pièce est au carnet du serveur, une seule fois").toBe(1);
    expect(r.eintrag && r.eintrag.dateiId).toBe(unsere[0].dateiId);
    // le registre du serveur nomme ce fichier : il doit exister
    for (const e of carnet.eintraege || []) if (e.dateiId) expect(U.lies("file:" + e.dateiId), `le carnet du serveur nomme ${e.dateiId}`).not.toBe(null);
  });
});
