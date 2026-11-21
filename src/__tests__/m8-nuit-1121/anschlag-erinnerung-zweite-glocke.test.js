// ============================================================
//  NUIT 21.11.2026 (M8.material) — SCHWARZES BRETT : LE DEUXIÈME RAPPEL « LESEBESTÄTIGUNG FEHLT »
//  ET LE DEUXIÈME « ANSCHLAG GEÄNDERT » NE SONNAIENT PAS.
//
//  Les deux cloches ont un id fixe (annonce × destinataire) et un texte fixe (le titre de l'Aushang).
//  Le bureau clique « Erinnern » : le Mitarbeiter lit la cloche, ne signe pas. Le bureau reclique trois
//  jours plus tard, le toast dit « 1 Erinnerung gesendet » : même id, même texte → `sende` garde l'entrée
//  LUE (meldungUnveraendert ; glocke_senden fait de même). Rien ne sonne. Idem pour une 2e modification
//  d'un Aushang dont le titre ne change pas.
//  Même famille que fz-zuordnung, ks-chat et « Material übernommen » (cette nuit) : l'instant de l'ACTE
//  voyage dans la cloche (`seit`). Backend KV réel, envoi UNITAIRE (`sende`) : sur ce backend, `sendeAlle` ne remet
//  pas à « non lu » une entrée remplacée (constat signalé, hors prod : la prod écrit la table par glocke_senden —
//  le chemin `sendeAlle` du geste est joué au banc PGlite voisin). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { notificationsRepository, _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import * as H from "../../modules/anschlaege/hooks.js";

const ALI = { art: "ma", id: "M1", name: "P-Bank-Ali" };
const AUSHANG = { id: "a-1", titel: "P-Bank Materialausgabe ab 06:00", von: "Lager-Bank", zielgruppe: "alle" };
const OFFEN = [{ an: "ma:M1", name: "P-Bank-Ali" }];
const QUELLE = fs.readFileSync("src/modules/anschlaege/hooks.js", "utf8");
const vomTyp = async (typ) => (await _kvBackend.list(ALI)).filter((n) => n.typ === typ);
const allesLesen = async () => { for (const n of await _kvBackend.list(ALI)) await _kvBackend.markGelesen(ALI, n.id); };
const erinnern = async () => { for (const n of H.erinnerungNotifs(AUSHANG, OFFEN)) await notificationsRepository.sende(n); };
const spaeter = (min) => vi.setSystemTime(new Date(Date.now() + min * 60000));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-23T07:00:00.000Z") });
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
});
afterEach(() => { vi.useRealTimers(); });

describe("NUIT 21.11 · Schwarzes Brett — un rappel répété sonne de nouveau", () => {
  it("témoin : le premier rappel sonne, avec son texte", async () => {
    await erinnern();
    const g = await vomTyp("anschlag_erinnerung");
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ id: "anschlag_erinnerung:a-1:ma:M1", titel: "Lesebestätigung fehlt", text: AUSHANG.titel, prioritaet: "wichtig" });
    expect(g[0].gelesen_am).toBeFalsy();
  });
  it("2e « Erinnern » trois jours plus tard, cloche lue entre-temps : UNE cloche, de nouveau NON LUE", async () => {
    await erinnern();
    await allesLesen();
    spaeter(3 * 24 * 60);
    await erinnern();
    const g = await vomTyp("anschlag_erinnerung");
    expect(g).toHaveLength(1);
    expect(g[0].gelesen_am, "le 2e rappel re-sonne").toBeFalsy();
  });
  it("2e « Anschlag geändert » (titre inchangé), cloche lue entre-temps : de nouveau NON LUE", async () => {
    expect(typeof H.geaendertNotif, "la cloche « geändert » a UN fabricant, que le geste emploie").toBe("function");
    expect(QUELLE).toMatch(/sendeAlle\(adressen\.map\(\(an\) => \(\{\s*\n\s*\.\.\.geaendertNotif\(an, r\.anschlag\),/);
    await notificationsRepository.sende(H.geaendertNotif("ma:M1", AUSHANG));
    const eins = await vomTyp("anschlag");
    expect(eins[0]).toMatchObject({ id: "anschlag_geaendert:a-1:ma:M1", titel: "Anschlag geändert", text: AUSHANG.titel, prioritaet: "wichtig", ziel: { tab: "chat" } });
    await allesLesen();
    spaeter(60);
    await notificationsRepository.sende(H.geaendertNotif("ma:M1", AUSHANG));
    const zwei = await vomTyp("anschlag");
    expect(zwei).toHaveLength(1);
    expect(zwei[0].gelesen_am, "la 2e modification re-sonne").toBeFalsy();
  });
});
