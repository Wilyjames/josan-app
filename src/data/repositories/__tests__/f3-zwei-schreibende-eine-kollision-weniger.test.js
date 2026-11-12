// ============================================================
//  28.09.2026 · F3 — LE BANC DE COLLISION : DEUX SALARIES DIFFERENTS NE SE
//  REFUSENT PLUS L'UN L'AUTRE.
//
//  LE FAIT MESURE, et d'où il vient. U14 §5, rang 1 : `app:stammdaten` porte
//  les soixante-six fiches dans UNE valeur, et la version d'`app_state` est
//  portée par la clé entière. « Deux personnes qui éditent deux salariés
//  différents écrivent la même ligne. La file `letzteSchreibfolge` sérialise
//  l'onglet, pas les appareils. » La seconde reçoit « Ein anderes Gerät war
//  schneller — deine Änderung wurde NICHT gespeichert ».
//
//  CE BANC MESURE LES DEUX MONDES AVEC LA MEME MAIN. ① Le monde du bloc, avec
//  son CAS (la colonne `version` de `20260806000000_app_state_version_cas.sql`)
//  refuse la seconde écriture — et le banc l'EXIGE : sans ce rouge-là, le vert
//  du monde des lignes ne prouverait rien, il commenterait le désastre. ② Le
//  monde des lignes laisse passer les deux, et les deux changements sont là.
//
//  OBJET D'ESSAI ET MONDE, séparés : l'objet d'essai est
//  `mitarbeiterZeileSchreiben` / `lohnsatzZeileSchreiben` ; le monde est le
//  faux serveur. Le CAS du bloc est reconstruit ici, en dix lignes, parce que
//  `lib/storage.js` est hors de cette main — et parce qu'un banc qui appelle
//  le vrai magasin mesurerait le réseau, pas la règle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { falscherSupabase } from "./_falscher_supabase.js";
import { mitarbeiterZeileSchreiben, lohnsatzZeileSchreiben } from "../stammdatenTabellen.js";

vi.mock("../../../supabase.js", () => ({
  get supabase() { return globalThis.__f3kSupabase; },
}));

beforeEach(() => { globalThis.__f3kSupabase = falscherSupabase(); });
afterEach(() => { delete globalThis.__f3kSupabase; });

// ---------------------------------------------------------------------------
//  ① LE MONDE DU BLOC — une ligne, une version, un refus.
//     Miroir fidèle de `app_state` + `version` : on écrit en citant la version
//     qu'on a lue, et le serveur refuse si elle a bougé.
// ---------------------------------------------------------------------------
function blockWelt(anfang) {
  let wert = anfang;
  let version = 1;
  return {
    lesen: () => ({ wert: JSON.parse(JSON.stringify(wert)), version }),
    schreiben(neu, gelesenVersion) {
      if (gelesenVersion !== version) {
        const e = new Error("Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert.");
        e.kollision = true;
        throw e;
      }
      wert = neu; version += 1;
      return true;
    },
  };
}

const ZWEI = () => ({
  mitarbeiter: [
    { id: "k-01", name: "K Adrian Kessler", tel: "+49 170 0000001" },
    { id: "k-02", name: "K Lena Brandt", tel: "+49 170 0000002" },
  ],
});

describe("F3 ① le monde du bloc — le refus que ce câblage existe pour supprimer", () => {
  it("deux mains sur DEUX salariés différents : la seconde est refusée", () => {
    const welt = blockWelt(ZWEI());
    const a = welt.lesen();     // la Verwaltung ouvre la fiche de k-01
    const b = welt.lesen();     // le Lohn ouvre celle de k-02, au même instant
    a.wert.mitarbeiter[0].tel = "+49 170 1111111";
    b.wert.mitarbeiter[1].tel = "+49 170 2222222";
    expect(welt.schreiben(a.wert, a.version)).toBe(true);
    let refus = null;
    try { welt.schreiben(b.wert, b.version); } catch (e) { refus = e; }
    expect(refus, "le bloc DOIT refuser — sinon le banc suivant ne prouve rien").not.toBeNull();
    expect(refus.kollision).toBe(true);
    // Et la saisie du second est perdue : c'est le fait que le propriétaire voit.
    expect(welt.lesen().wert.mitarbeiter[1].tel).toBe("+49 170 0000002");
  });
});

// ---------------------------------------------------------------------------
//  ② LE MONDE DES LIGNES — deux gestes, deux lignes, aucun refus.
// ---------------------------------------------------------------------------
describe("F3 ② le monde des lignes — deux salariés, deux lignes, aucun refus", () => {
  it("les deux écritures passent, et les deux changements sont là", async () => {
    await mitarbeiterZeileSchreiben({ ref: "k-01", name: "K Adrian Kessler", tel: "+49 170 1111111" });
    await mitarbeiterZeileSchreiben({ ref: "k-02", name: "K Lena Brandt", tel: "+49 170 2222222" });
    const w = globalThis.__f3kSupabase.welt.mitarbeiter;
    expect(w.length).toBe(2);
    expect(w.find((r) => r.source_key.endsWith("k-01")).tel).toBe("+49 170 1111111");
    expect(w.find((r) => r.source_key.endsWith("k-02")).tel).toBe("+49 170 2222222");
  });

  it("lancées EN MEME TEMPS, elles ne s'attendent ni ne se refusent", async () => {
    const resultats = await Promise.allSettled([
      mitarbeiterZeileSchreiben({ ref: "k-01", name: "K Adrian Kessler", tel: "+49 170 1111111" }),
      mitarbeiterZeileSchreiben({ ref: "k-02", name: "K Lena Brandt", tel: "+49 170 2222222" }),
    ]);
    expect(resultats.map((r) => r.status)).toEqual(["fulfilled", "fulfilled"]);
    const w = globalThis.__f3kSupabase.welt.mitarbeiter;
    expect(w.find((r) => r.source_key.endsWith("k-01")).tel).toBe("+49 170 1111111");
    expect(w.find((r) => r.source_key.endsWith("k-02")).tel).toBe("+49 170 2222222");
  });

  // Le geste du rôle `lohn` (régler UN taux) et celui du rôle `verwaltung`
  // (éditer UNE fiche) écrivaient la même ligne d'`app_state` — c'est la
  // fenêtre de collision du n°428, nommée dans lohnsaetze.js. Deux tables,
  // deux lignes : elle se referme.
  it("régler le taux de l'un et éditer la fiche de l'autre ne se croisent plus", async () => {
    await Promise.all([
      lohnsatzZeileSchreiben({ ref: "k-01", art: "grundlohn", funktion: null, satz: 44.4 }),
      mitarbeiterZeileSchreiben({ ref: "k-02", name: "K Lena Brandt", tel: "+49 170 2222222" }),
    ]);
    expect(globalThis.__f3kSupabase.welt.lohn_stundensaetze.length).toBe(1);
    expect(globalThis.__f3kSupabase.welt.mitarbeiter.length).toBe(1);
  });

  // La deuxième écriture sur le MEME salarié doit, elle, rester une écriture
  // qui écrase : ce câblage supprime la collision ENTRE personnes, il ne
  // promet aucune détection de conflit à l'intérieur d'une fiche. Le dire ici
  // évite qu'une main plus tard le croie acquis.
  it("deux mains sur le MEME salarié : la dernière écrit, et rien ne le détecte encore", async () => {
    await mitarbeiterZeileSchreiben({ ref: "k-01", name: "K Adrian Kessler", tel: "A" });
    await mitarbeiterZeileSchreiben({ ref: "k-01", name: "K Adrian Kessler", tel: "B" });
    const w = globalThis.__f3kSupabase.welt.mitarbeiter;
    expect(w.length).toBe(1);
    expect(w[0].tel).toBe("B");
  });
});
