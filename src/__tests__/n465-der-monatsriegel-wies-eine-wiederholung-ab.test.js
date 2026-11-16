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
//
//  28.10.2026 · EXT-05b — ASSERTIONS ②–⑥ ADAPTÉES, datées. L'Inhaber a
//  tranché (28.10.2026, Koordinator PR #6) : « Eine Rechnung darf auch einem
//  abgeschlossenen Lohnmonat zugeordnet werden, denn die Rechnung ändert keinen
//  Lohn. Der Vorgang wird im Verlauf vermerkt. ablehnen und aufheben folgen
//  derselben Regel. » L'écriture réelle d'un mois clos PASSE donc, et elle est
//  NOTÉE (`nach_abschluss`, Verlauf « nach Abschluss zugeordnet »). Ce que le
//  n°465 a posé tient intact : la RÉPÉTITION n'écrit rien (① et la première
//  moitié de ④ et ⑤) — sinon chaque double clic laisserait un second Vermerk.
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

  // 28.10.2026 (Inhaber-Entscheid) — avant : refusée, rien d'écrit.
  it("② bestaetigen : une écriture RÉELLE datée du mois clos passe, et elle est notée", async () => {
    geschlossene.add("2026-11");
    await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", zrVon: "2026-11-26", zrBis: "2026-12-09" });
    expect(magazin.get(RECHNUNG_ZUORDNUNG_KEY)[KEY]).toMatchObject({ nr: NR, bestaetigt: true, nach_abschluss: ["2026-11"] });
    expect(ereignisse[ereignisse.length - 1].details).toMatchObject({ vermerk: "nach Abschluss zugeordnet" });
  });

  // 28.10.2026 (Inhaber-Entscheid) — avant : refusé, le montant d'avant tenait.
  it("③ bestaetigen : un MONTANT corrigé sur le mois clos n'est pas une répétition — il s'écrit, noté", async () => {
    await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", zrVon: "2026-11-26" });
    const zuvor = ereignisse.length;
    geschlossene.add("2026-11");
    await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 9999,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", zrVon: "2026-11-26" });
    expect(magazin.get(RECHNUNG_ZUORDNUNG_KEY)[KEY]).toMatchObject({ betrag: 9999, nach_abschluss: ["2026-11"] });
    expect(ereignisse.length, "une écriture, une ligne au Verlauf").toBe(zuvor + 1);
  });

  // 28.10.2026 (Inhaber-Entscheid) — avant : le lot élargi était refusé.
  it("④ zeitraumZuordnen : le lot entier rejoué n'écrit rien, un lot élargi s'écrit, noté", async () => {
    const keys = [KEY, "26.11-02.12.26|4"];
    await rechnungRepository.zeitraumZuordnen({ keys, nr: NR, betrag: 2600, von: "2026-11-26",
      bis: "2026-12-09", akteur: "LN-Management", baustellen: ["VT2609-B03 Karlsruhe"] });
    const zuvor = ereignisse.length;

    geschlossene.add("2026-11");
    await expect(rechnungRepository.zeitraumZuordnen({ keys, nr: NR, betrag: 2600, von: "2026-11-26",
      bis: "2026-12-09", akteur: "LN-Management", baustellen: ["VT2609-B03 Karlsruhe"] })).resolves.toBeTruthy();
    expect(ereignisse.length, "le lot rejoué n'écrit rien").toBe(zuvor);

    await rechnungRepository.zeitraumZuordnen({ keys: [...keys, "26.11-02.12.26|5"],
      nr: NR, betrag: 2600, von: "2026-11-26", bis: "2026-12-09", akteur: "LN-Management",
      baustellen: ["VT2609-B03 Karlsruhe"] });
    expect(ereignisse.length, "le lot élargi écrit").toBe(zuvor + 1);
    expect(ereignisse[ereignisse.length - 1].details).toMatchObject({ vermerk: "nach Abschluss zugeordnet", nachAbschluss: ["2026-11"] });
  });

  // 28.10.2026 (Inhaber-Entscheid) — avant : le refus nouveau ne passait pas.
  it("⑤ ablehnen : le refus rejoué tel quel n'écrit rien, un refus nouveau sur le mois clos passe, noté", async () => {
    await rechnungRepository.ablehnen({ key: KEY, nr: NR, betrag: 2600, akteur: "LN-Management",
      baustelle: "VT2609-B03 Karlsruhe", grund: "Vorschlag unpassend" });
    const zuvor = ereignisse.length;

    geschlossene.add("2026-11");
    const wieder = await rechnungRepository.ablehnen({ key: KEY, nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", grund: "Vorschlag unpassend" });
    expect(wieder.rec.abgelehnt).toBe(true);
    expect(ereignisse.length, "aucune seconde trace de refus").toBe(zuvor);

    const neu = await rechnungRepository.ablehnen({ key: "26.11-02.12.26|9", nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", grund: "Vorschlag unpassend" });
    expect(neu.rec).toMatchObject({ abgelehnt: true, nach_abschluss: ["2026-11"] });
    expect(ereignisse[ereignisse.length - 1].details).toMatchObject({ vermerk: "nach Abschluss abgelehnt" });
  });

  // 28.10.2026 (Inhaber-Entscheid) — avant : le motif du refus nommait le mois
  // et la sortie (« Erst den Monatsabschluss öffnen »). Il n'y a plus de refus ;
  // c'est le Vermerk qui nomme le mois, avec le Wortlaut de l'Inhaber.
  it("⑥ le Vermerk nomme le mois et dit le Wortlaut de l'Inhaber", async () => {
    geschlossene.add("2026-11");
    await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 2600,
      akteur: "LN-Management", baustelle: "VT2609-B03 Karlsruhe", zrVon: "2026-11-26" });
    expect(ereignisse[ereignisse.length - 1].details).toMatchObject({ nachAbschluss: ["2026-11"], vermerk: "nach Abschluss zugeordnet" });
  });
});
