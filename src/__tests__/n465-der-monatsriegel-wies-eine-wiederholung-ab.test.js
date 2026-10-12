// ============================================================
//  n°465 — LE VERROU DU MOIS REFUSAIT UNE RÉPÉTITION QUI N'ÉCRIVAIT RIEN.
//
//  Trouvé le 12.10.2026 en écrivant le lot K7 du LAUF 4 (la troisième semaine
//  du Vollunternehmenstest), par lecture du code et non en jouant.
//
//  CE QUI SE PASSAIT. Les trois portes de la Zuordnung d'une Rechnung
//  (`bestaetigen`, `zeitraumZuordnen`, `ablehnen`) demandaient d'abord si le
//  mois du Leistungszeitraum était clos, et seulement ensuite si le geste
//  était déjà posé à l'identique. Une fois novembre clos, rejouer le MÊME
//  geste levait donc une erreur, alors qu'il n'avait rien à écrire : le
//  second clic, la recette qui se relance, le jour rejoué depuis son
//  instantané. Le Gate Sweep marque IDEMPOTENCE et DOUBLE CLICK en vert sur
//  ces portes ; ce vert cessait d'être vrai dès la clôture.
//
//  POURQUOI C'EST UN DÉFAUT, et pas une sévérité voulue : le verrou du mois
//  protège un CHIFFRE DÉJÀ COMPTÉ contre une écriture nouvelle. Un geste qui
//  rend l'attribution déjà écrite ne touche aucun chiffre. Refuser là, c'est
//  refuser de LIRE ce que la maison a déjà décidé.
//
//  ET LES DEUX CHEMINS DIVERGEAIENT. La fonction serveur
//  `rechnung_zeitraum_zuordnen` (migration 20260717360000) juge la répétition
//  en premier, par `log_event`, et n'a aucun verrou de mois : le chemin KV
//  refusait ce que le chemin des tables acceptait. C'est un écart de classe C
//  au sens du comparateur du LAUF 4, et il disparaît ici du côté de l'app.
//
//  CE QUI NE CHANGE PAS, et c'est volontaire : une écriture RÉELLE datée d'un
//  mois clos reste refusée, avec son motif. Le verrou n'est pas assoupli ; il
//  passe seulement après la question « y a-t-il quelque chose à écrire ? ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const magazin = new Map();
let geschlossene = new Set();
const ereignisse = [];
const glocken = [];

vi.mock("../lib/storage.js", () => ({
  sGet: async (k, d) => (magazin.has(k) ? magazin.get(k) : d),
  sSet: async (k, v) => { magazin.set(k, v); },
  seriellesRepository: (_key, roh) => roh,
}));
vi.mock("../lib/torwache.js", () => ({ torWache: () => ({}) }));
vi.mock("../data/queryClient.js", () => ({ queryClient: { invalidateQueries: () => {} } }));
vi.mock("../modules/ln/managementRepository.js", () => ({
  logEreignis: async (e) => { ereignisse.push(e); },
}));
vi.mock("../modules/notifications/repository.js", () => ({
  notificationsRepository: { sende: async (n) => { glocken.push(n); } },
}));
vi.mock("../modules/abschluss/repository.js", () => ({
  abschlussRepository: { istGeschlossen: async (m) => geschlossene.has(m) },
}));

const { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } = await import("../modules/ln/rechnungRepository.js");

const KEY = "26.11-02.12.26|3";
const NR = "RE-VT2609-9003-N1";

beforeEach(() => {
  magazin.clear();
  geschlossene = new Set();
  ereignisse.length = 0;
  glocken.length = 0;
});

describe("n°465 · la répétition passe devant le verrou du mois", () => {
  it("① bestaetigen : le même geste rejoué après la clôture rend l'attribution, sans écrire ni sonner", async () => {
    await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", zrVon: "2026-11-26", zrBis: "2026-12-09" });
    expect(magazin.get(RECHNUNG_ZUORDNUNG_KEY)[KEY].bestaetigt).toBe(true);
    const zuvor = ereignisse.length;
    const glockenZuvor = glocken.length;

    geschlossene.add("2026-11");
    const wieder = await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", zrVon: "2026-11-26", zrBis: "2026-12-09" });

    expect(wieder.rec.nr).toBe(NR);
    expect(wieder.rec.bestaetigt).toBe(true);
    expect(ereignisse.length, "aucune seconde ligne au Verlauf").toBe(zuvor);
    expect(glocken.length, "aucune seconde cloche").toBe(glockenZuvor);
  });

  it("② bestaetigen : une écriture RÉELLE datée du mois clos reste refusée, avec son motif", async () => {
    geschlossene.add("2026-11");
    await expect(rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", zrVon: "2026-11-26", zrBis: "2026-12-09" }))
      .rejects.toThrow(/2026-11/);
    expect(magazin.has(RECHNUNG_ZUORDNUNG_KEY), "rien n'est écrit").toBe(false);
  });

  it("③ bestaetigen : un MONTANT corrigé sur le mois clos est refusé, ce n'est pas une répétition", async () => {
    await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", zrVon: "2026-11-26" });
    geschlossene.add("2026-11");
    await expect(rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 9999,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", zrVon: "2026-11-26" }))
      .rejects.toThrow(/2026-11/);
    expect(magazin.get(RECHNUNG_ZUORDNUNG_KEY)[KEY].betrag, "le montant d'avant tient").toBe(2600);
  });

  it("④ zeitraumZuordnen : le lot entier rejoué passe, un lot élargi est refusé", async () => {
    const keys = [KEY, "26.11-02.12.26|4"];
    await rechnungRepository.zeitraumZuordnen({ keys, nr: NR, betrag: 2600, von: "2026-11-26",
      bis: "2026-12-09", akteur: "LN-Management", baustellen: ["VT2609-B03 Karlsruhe"] });
    const zuvor = ereignisse.length;

    geschlossene.add("2026-11");
    await expect(rechnungRepository.zeitraumZuordnen({ keys, nr: NR, betrag: 2600, von: "2026-11-26",
      bis: "2026-12-09", akteur: "LN-Management", baustellen: ["VT2609-B03 Karlsruhe"] })).resolves.toBeTruthy();
    expect(ereignisse.length, "le lot rejoué n'écrit rien").toBe(zuvor);

    await expect(rechnungRepository.zeitraumZuordnen({ keys: [...keys, "26.11-02.12.26|5"],
      nr: NR, betrag: 2600, von: "2026-11-26", bis: "2026-12-09", akteur: "LN-Management",
      baustellen: ["VT2609-B03 Karlsruhe"] })).rejects.toThrow(/2026-11/);
  });

  it("⑤ ablehnen : le refus rejoué tel quel passe, un refus nouveau sur le mois clos ne passe pas", async () => {
    await rechnungRepository.ablehnen({ key: KEY, nr: NR, betrag: 2600, akteur: "LN-Management",
      baustelle: "VT2609-B03 Karlsruhe", grund: "Vorschlag unpassend" });
    const zuvor = ereignisse.length;

    geschlossene.add("2026-11");
    const wieder = await rechnungRepository.ablehnen({ key: KEY, nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", grund: "Vorschlag unpassend" });
    expect(wieder.rec.abgelehnt).toBe(true);
    expect(ereignisse.length, "aucune seconde trace de refus").toBe(zuvor);

    await expect(rechnungRepository.ablehnen({ key: "26.11-02.12.26|9", nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", grund: "Vorschlag unpassend" }))
      .rejects.toThrow(/2026-11/);
  });

  it("⑥ le motif du refus reste celui de la maison, et il nomme le mois et la sortie", async () => {
    geschlossene.add("2026-11");
    await expect(rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", zrVon: "2026-11-26" }))
      .rejects.toThrow(/Monatsabschluss/);
  });
});
