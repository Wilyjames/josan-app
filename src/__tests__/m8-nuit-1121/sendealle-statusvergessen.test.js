// ============================================================
//  NUIT 21.11.2026 · M8.fuhrpark · n°88 (M6 sjrh) — kv.sendeAlle : UN MESSAGE REMPLACÉ N'EST PAS UN MESSAGE DÉJÀ LU.
//
//  `sende` (S-085) efface l'accusé de lecture d'une cloche dont le CONTENU change sous le même id (statusVergessen) ;
//  `sendeAlle` remplaçait l'entrée sans rien effacer : la consigne nouvelle héritait du « déjà lu » de l'ancienne.
//  Correctif sans clé (parité avec sende ; chemin KV, mort en prod qui est en tables) : les ids réellement remplacés sont
//  collectés, puis UN statusVergessenAlle après l'écriture. Une réémission À L'IDENTIQUE garde son statut. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";

const WHO = { art: "dispo", drole: "fuhrpark" };
const AN = "dispo:fuhrpark";
const X = { id: "nuit-88:X", an: AN, typ: "fz_tuev", prioritaet: "wichtig", titel: "TÜV-Termin planen", text: "NT-88 — TÜV in 2 Monaten." };
const Y = { id: "nuit-88:Y", an: AN, typ: "fz_tuev", prioritaet: "wichtig", titel: "TÜV-Termin planen", text: "NT-89 — TÜV in 2 Monaten." };
const lies = async (id) => (await _kvBackend.list(WHO)).find((n) => n.id === id) || null;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);   // le chemin KV
  setVerlaufAkteur({ name: "Nuit", rolle: "Administrator" });
  _resetDemo && _resetDemo();
});

describe("NUIT 21.11 · n°88 — sendeAlle efface l'accusé d'une cloche dont le contenu change (parité avec sende)", () => {
  it("garde-fou : sende le fait déjà (S-085)", async () => {
    await _kvBackend.sende(X); await _kvBackend.markGelesen(WHO, X.id);
    expect((await lies(X.id)).gelesen_am).toBeTruthy();
    await _kvBackend.sende({ ...X, text: "NT-88 — TÜV ABGELAUFEN." });
    expect((await lies(X.id)).gelesen_am).toBeFalsy();
  });
  it("X lue, puis sendeAlle avec X au texte changé → X revient NON LUE (et l'accusé kritisch part aussi)", async () => {
    await _kvBackend.sende(X); await _kvBackend.markGelesen(WHO, X.id); await _kvBackend.bestaetigen(WHO, X.id);
    expect((await lies(X.id)).gelesen_am).toBeTruthy();
    await _kvBackend.sendeAlle([{ ...X, text: "NT-88 — TÜV ABGELAUFEN." }, Y]);
    const x = await lies(X.id);
    expect(x.text).toContain("ABGELAUFEN");
    expect(x.gelesen_am, "la consigne nouvelle n'hérite pas du « déjà lu »").toBeFalsy();
    expect(x.bestaetigt_am).toBeFalsy();
    expect(await lies(Y.id)).toBeTruthy();
  });
  it("deux cloches lues remplacées dans le même lot : les deux reviennent non lues", async () => {
    await _kvBackend.sendeAlle([X, Y]); await _kvBackend.markGelesen(WHO, X.id); await _kvBackend.markGelesen(WHO, Y.id);
    await _kvBackend.sendeAlle([{ ...X, text: "neu X" }, { ...Y, text: "neu Y" }]);
    expect((await lies(X.id)).gelesen_am).toBeFalsy(); expect((await lies(Y.id)).gelesen_am).toBeFalsy();
  });
  it("témoin : réémission À L'IDENTIQUE par sendeAlle → reste lue ; une AUTRE cloche lue du lot n'est pas touchée", async () => {
    await _kvBackend.sendeAlle([X, Y]); await _kvBackend.markGelesen(WHO, X.id); await _kvBackend.markGelesen(WHO, Y.id);
    await _kvBackend.sendeAlle([X, { ...Y, text: "neu Y" }]);
    expect((await lies(X.id)).gelesen_am, "identique : statut gardé").toBeTruthy();
    expect((await lies(Y.id)).gelesen_am).toBeFalsy();
  });
});
