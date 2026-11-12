// ============================================================
//  05.09.2026 · S73 « Nichts klingelt zweimal » — LA CLOCHE RETIRÉE
//  LAISSAIT SON ACCUSÉ DE LECTURE DERRIÈRE ELLE.
//
//  CE QUI L'A FAIT NAÎTRE. Le tableau d'impact de S73 porte trois lignes de
//  Notifications qui se tiennent par le même fil :
//    · « 1 cloche TÜV, jamais 2 malgré 6 recharges — created_at = 18.09 07:00
//      aux 6 passages » (l'id est DÉRIVÉ, `sende` rend l'entrée d'origine) ;
//    · « la cloche d'un fait RÉGLÉ part, même en snooze — 0 cloche TÜV le
//      19.09 à 09 h 01 » (`raeumeAuf` → `zurueckziehenAlle`) ;
//    · et le sol du scénario : « TÜV remis au 18.11.2026 » — c'est-à-dire que
//      LE MÊME FAIT REVIENT, et que la sentinelle repose LE MÊME ID.
//
//  Le statut lu/accusé ne vit pas dans la notification : il vit dans un
//  sidecar INDEXÉ PAR ID (`state:notifstatus`, `wendeStatusAn`). `sende`
//  n'efface cet accusé que quand une entrée EXISTANTE change de contenu
//  (S-085, test final 10.08). Le retrait, lui, ne touchait que la liste.
//  Enchaînement mesuré ici, dans l'ordre exact du terrain S73 :
//     sende(id)  →  markGelesen(id)  →  zurueckziehen(id)  →  sende(id)
//  Avant : la quatrième étape rendait un avertissement NEUF déjà porteur de
//  `gelesen_am`, donc hors de « Zu erledigen », donc sans badge. Le TÜV de
//  JO-SA 214 pouvait expirer sans que la cloche sonne une seconde fois, et
//  tout paraissait marcher — le pire des cas (audit 24.07).
//
//  CE QUI EST MESURÉ : le backend KV réel (`_kvBackend` — « c'est CE chemin
//  qui tourne en production »), sur un stockage mémoire vide, relu par
//  `list(who)`, le lecteur de l'écran. Aucun mock, aucun écran supposé.
//  Les DEUX portes de retrait sont gardées : l'unitaire et le lot (celle
//  qu'emprunte `raeumeAuf`, donc la sentinelle du Fuhrpark).
//
//  RÈGLE NÉGATIVE gardée au même titre : une réémission À L'IDENTIQUE ne
//  perd toujours PAS son accusé (S-085 dit l'inverse du retrait, et les deux
//  doivent tenir ensemble).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _kvBackend, _resetDemo } from "../repository.js";
import { istOffen } from "../logic.js";

// Le destinataire du terrain S73 : la Disposition Fuhrpark (Bernd Lutz).
const WHO = { art: "dispo", drole: "fuhrpark" };
const AN = "dispo:fuhrpark";
// L'id DÉTERMINISTE de la sentinelle (FuhrparkWaechter : `fz-tuev:<fzId>:<stufe>:<an>`).
const ID = `fz-tuev:P-KETTE-S73-01:60:${AN}`;

const meldung = () => ({
  id: ID, an: AN, typ: "fz_tuev", prioritaet: "wichtig",
  titel: "TÜV-Termin planen",
  text: "P-KETTE-S73-01 — TÜV läuft in weniger als 2 Monaten ab (2026-11-18).",
});

const lies = async () => (await _kvBackend.list(WHO)).find((n) => n.id === ID) || null;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le chemin KV : celui qui tourne en production
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  _resetDemo && _resetDemo();
});

describe("S73 · Notifications — le retrait emporte l'accusé de lecture", () => {
  it("① le terrain, dans l'ordre : posée, lue, retirée, REPOSÉE — elle renaît NON LUE", async () => {
    await _kvBackend.sende(meldung());
    await _kvBackend.markGelesen(WHO, ID);
    const lue = await lies();
    expect(lue, "la cloche a bien été posée").toBeTruthy();
    expect(lue.gelesen_am, "elle est bien lue avant le retrait").toBeTruthy();

    // 19.09 09 h 00 — le TÜV est fait : la sentinelle retire sa cloche.
    const r = await _kvBackend.zurueckziehen(ID);
    expect(r.entfernt).toBe(1);
    expect(await lies(), "retirée, elle ne se lit plus").toBeNull();

    // Sol rendu (S73) : le TÜV revient au 18.11.2026 — MÊME id déterministe.
    await _kvBackend.sende(meldung());
    const neuf = await lies();
    expect(neuf, "la sentinelle repose bien sa cloche").toBeTruthy();
    expect(neuf.gelesen_am, "un avertissement NEUF ne naît pas déjà lu").toBeFalsy();
    expect(istOffen(neuf), "il entre dans « Zu erledigen », il ne dort pas en Infos").toBe(true);
  });

  it("② l'accusé `kritisch` (bestaetigt_am) part avec elle, pas seulement la lecture", async () => {
    await _kvBackend.sende({ ...meldung(), prioritaet: "kritisch", titel: "TÜV ist ABGELAUFEN" });
    await _kvBackend.bestaetigen(WHO, ID);
    expect((await lies()).bestaetigt_am, "accusé posé").toBeTruthy();

    await _kvBackend.zurueckziehen(ID);
    await _kvBackend.sende({ ...meldung(), prioritaet: "kritisch", titel: "TÜV ist ABGELAUFEN" });
    const neuf = await lies();
    expect(neuf.bestaetigt_am, "l'accusé de l'ancienne ne vaut pas pour la neuve").toBeFalsy();
    expect(istOffen(neuf), "un kritisch non accusé reste un devoir").toBe(true);
  });

  it("③ LE LOT — `zurueckziehenAlle`, la porte de `raeumeAuf` (sentinelle Fuhrpark)", async () => {
    const zweiter = `fz-tuev:P-KETTE-S73-02:30:${AN}`;
    await _kvBackend.sendeAlle([meldung(), { ...meldung(), id: zweiter, titel: "TÜV läuft JETZT ab" }]);
    await _kvBackend.markGelesen(WHO, ID);
    await _kvBackend.markGelesen(WHO, zweiter);

    const r = await _kvBackend.zurueckziehenAlle([ID, zweiter]);
    expect(r.entfernt).toBe(2);

    await _kvBackend.sendeAlle([meldung(), { ...meldung(), id: zweiter, titel: "TÜV läuft JETZT ab" }]);
    const liste = await _kvBackend.list(WHO);
    for (const id of [ID, zweiter]) {
      const n = liste.find((x) => x.id === id);
      expect(n, `« ${id} » reposée`).toBeTruthy();
      expect(n.gelesen_am, `« ${id} » ne renaît pas déjà lue`).toBeFalsy();
    }
  });

  it("④ un retrait À VIDE n'efface rien — il n'y a rien eu à retirer", async () => {
    await _kvBackend.sende(meldung());
    await _kvBackend.markGelesen(WHO, ID);
    // Un id voisin, jamais posé : la sentinelle passe et ne retire rien.
    const r = await _kvBackend.zurueckziehen(`fz-tuev:UNBEKANNT:60:${AN}`);
    expect(r.entfernt).toBe(0);
    expect((await lies()).gelesen_am, "la cloche lue reste lue").toBeTruthy();
  });

  it("⑤ RÈGLE NÉGATIVE (S-085) — une réémission À L'IDENTIQUE garde son accusé", async () => {
    await _kvBackend.sende(meldung());
    await _kvBackend.markGelesen(WHO, ID);
    const avant = await lies();
    // Les 6 recharges de la page de Bernd : la sentinelle repasse, rien ne bouge.
    for (let i = 0; i < 6; i++) await _kvBackend.sende(meldung());
    const apres = await lies();
    expect(apres.gelesen_am, "lire ne se défait pas tout seul").toBe(avant.gelesen_am);
    expect(apres.created_at, "et la date de naissance ne rajeunit pas").toBe(avant.created_at);
    expect((await _kvBackend.list(WHO)).filter((n) => n.id === ID).length,
      "une seule cloche, jamais six").toBe(1);
  });
});
