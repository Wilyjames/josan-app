// ============================================================
//  PR-gf-c-16 (M2.p-gf-c, 11.11.2026, passage 2) — ROUGE VOULU.
//  Anträge › Tausch accordé pendant qu'une autre écriture touche `state:sonstige_antraege`.
//  Règle du 03.09 : « la première acceptée gagne la case » — toute AUTRE demande
//  ouverte sur la même Schicht tombe « entfallen », avec son motif et sa cloche.
//  `antragBearbeiten` écrit d'abord la décision (1er `sSet`), puis le balayage
//  `antraegeEntfallenLassen` écrit la même clé (2e `sSet`). Si ce second `sSet`
//  tombe en collision, la file rejoue toute la porte — qui s'arrête aussitôt sur
//  `if (… a.status === status) return a;` (repository.js:513-514) : la décision est
//  déjà là, donc le balayage ne repart JAMAIS. L'autre demandeur attend une
//  décision sur une case qui ne lui reviendra pas ; aucune cloche.
//
//  Cause : src/modules/antraege/repository.js:513-514 (retour anticipé au rejeu) et
//  :642-646 (balayage dans un second `sSet`, après la décision).
//  À verdir : faire tomber les demandes concurrentes DANS la même liste, avant
//  l'unique `sSet` de la décision (les suites — cloches — après) ; ou, au retour
//  anticipé « déjà genehmigt », rejouer le balayage (il est idempotent : il ne
//  touche que les demandes encore ouvertes).
//  Montage repris de src/modules/antraege/__tests__/agenten-axe-r18-a5-bords-repetition-temps-poids.test.js.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const falle = vi.hoisted(() => ({ scharf: false, n: 0, ausgeloest: 0 }));
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  const w = {
    sSet: async (...a) => {
      if (falle.scharf && a[0] === "state:sonstige_antraege" && ++falle.n === 2) {
        falle.scharf = false; falle.ausgeloest += 1;
        throw Object.assign(new Error("Kollision (veraltet): state:sonstige_antraege"), { kollision: true });
      }
      return echt.sSet(...a);
    },
  };
  return new Proxy(echt, { get: (t, k) => (k in w ? w[k] : t[k]) });
});
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, sendeAlle: async (l) => l, zurueckziehen: async () => {} } };
});
const { MEM, setDemo } = await import("../../lib/storage.js");
const { emptyBlock } = await import("../../lib/woche.js");
const { planungRepository } = await import("../../data/repositories/planung.js");
const { sonstigeAntraegeRepository: repo } = await import("../../modules/antraege/repository.js");

const TAG = "17.08-23.08.26"; const MI = 2;
const ANNA = "p-gfc16-anna", BODO = "p-gfc16-bodo", CARL = "p-gfc16-carl";
function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill(""); b.titles[MI] = "P-GFC16"; b.days[MI].uhrzeit = "07:00-15:00"; b.days[MI].kunde = "Kunde";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[MI].gemeldet = "ANNA MUSTER";
  return { tag: TAG, monday: "2026-08-17", blocks: [b] };
}
async function ablauf({ kollision }) {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k];
  falle.scharf = false; falle.n = 0; falle.ausgeloest = 0;
  await planungRepository.writeWeek(TAG, woche());
  const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster", typ: "tausch", zielMitarbeiterId: BODO,
    grund: "Arzttermin (erfunden)", schichtRef: { weekTag: TAG, block: 0, tag: MI, label: "Mi" } });
  // Une seconde demande ouverte sur la même case (base plus ancienne ou course — comme le banc modèle) :
  MEM["state:sonstige_antraege"].antraege.push({ ...a, id: "sa-gfc16-doublon", mitarbeiterId: CARL, name: "Carl Dritt", status: "kollege", kollegeAntwort: null });
  await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
  falle.scharf = kollision; falle.n = 0;
  await repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "GF (erfunden)", darfEntscheiden: true });
  const alle = (await repo.uebersicht()).antraege;
  return { entscheid: alle.find((x) => x.id === a.id).status, doublon: alle.find((x) => x.id === "sa-gfc16-doublon").status, kollisionen: falle.ausgeloest };
}
beforeEach(() => { falle.scharf = false; });

describe("PR-gf-c-16 · la demande concurrente tombe, même si l'accord a été rejoué après une collision", () => {
  it("témoin : sans collision, l'autre demande est « entfallen »", async () => {
    expect(await ablauf({ kollision: false })).toEqual({ entscheid: "genehmigt", doublon: "entfallen", kollisionen: 0 });
  });
  it("avec UNE collision sur le second sSet : même résultat", async () => {
    expect(await ablauf({ kollision: true })).toEqual({ entscheid: "genehmigt", doublon: "entfallen", kollisionen: 1 });
  });
});
