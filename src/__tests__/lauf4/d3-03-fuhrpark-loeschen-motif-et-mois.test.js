// ============================================================
//  LAUF 4 · LOT D3 · LES TROIS PORTES DE SUPPRESSION DU FUHRPARK — LE MOTIF
//  EXIGÉ QUI N'ENTRE PAS AU JOURNAL, ET DEUX MOIS CLOS QUI N'EN SONT PAS.
//
//  D'OÙ ELLES VIENNENT. `BEFUNDE-M4-PART-D-APP.jsonl`, `chez: "D3"` — cinq
//  lignes du ledger de M4 sur trois portes :
//    · `D-JOURNAL-MUET` ×3 : `fuhrparkRepository.ereignisLoeschen`,
//      `kfzKostenLoeschen`, `versicherungLoeschen` ;
//    · `D-MOIS-CLOS-SANS-GARDE` ×2 : `ereignisLoeschen`, `kfzKostenLoeschen`.
//
//  LA QUESTION POSÉE AVANT TOUTE POSE, celle que la coordination impose après
//  le tour de D1 : « **rien ne passe, ou ça passe ?** », JAMAIS « y a-t-il un
//  motif de refus ? ». Une kontrolle qui cherche un motif de refus conclut au
//  passage dès qu'elle n'en trouve pas — et l'on bâtit alors une garde qui
//  existe déjà, ou pire, on transforme un saut en refus. Les cinq lignes ont
//  donc été JOUÉES, pas lues. **Deux verdicts, et ils diffèrent.**
//
//  ① `D-JOURNAL-MUET` — **DÉFAUT CONFIRMÉ sur les trois portes.** Chacune
//     EXIGE un motif (« Grund ist Pflicht ») et n'en met AUCUN dans sa ligne
//     de Verlauf : mesuré, `grund` y est `undefined`. Une suppression qui
//     réclame un motif à l'homme et ne le garde pas transforme l'exigence en
//     formalité : au journal, la ligne dit QUOI a disparu, jamais POURQUOI.
//     C'est la seconde moitié exacte de la définition de la famille — « la
//     porte a accepté et n'a rien écrit au journal, **ou son motif n'y est
//     pas** ». Et la maison sait le faire : le MÊME fichier écrit
//     `grund: clean(grund)` à quatre autres endroits (l.406, 432, 1044, 1248).
//
//  ② `D-MOIS-CLOS-SANS-GARDE` — **PAS UN DÉFAUT, sur les deux portes.** Deux
//     lignes de preuve pour chacune, et c'est tout ce qu'il faut :
//       · la garde est DANS le corps et elle REFUSE — joué, pas lu :
//         `monatsWache(alt.datum …)` lève « Monat 2026-11 ist geschlossen » ;
//       · le champ de date qu'elle lit NE PEUT PAS être vide, donc le repli
//         silencieux de `monatsWache` sur un mois illisible n'est pas
//         atteignable : `ereignisFehler` rend « Datum ist Pflicht »
//         (`fuhrpark/logic.js:540`), et `kfzKostenSpeichern` écrit
//         `datum: k.datum || isoDay(new Date())` — toujours rempli.
//     C'est précisément le piège annoncé : la kontrolle voit la garde, ne
//     trouve pas de motif de refus par ligne, et conclut au passage. **Je ne
//     fabrique pas de correctif pour vider une file.** Ces deux portes
//     restent intactes, et trois clauses les gardent sous mesure.
//
//  CONTRAINTE DE FORME, mesurée : `<jour>.kontrolle.json` cite 11 lignes de
//  `fuhrpark/repository.js`, aujourd'hui 0 périmée, et la clause ⑦ de
//  `kontrollen.test.js` relit chaque motif dans une fenêtre de sept lignes.
//  Le correctif n'ajoute donc AUCUNE ligne : `grund` est posé sur la ligne
//  d'appel de `spure` qui existe déjà.
//
//  MÉTHODE. Les portes sont JOUÉES sur le magasin en mémoire (MEM/DEMO). Le
//  droit d'écriture n'est pas éprouvé ici (il a ses bancs) : les appels ne
//  portent pas de rôle, et `fuhrparkRechtFehler` ne juge que si un rôle est
//  donné.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { fuhrparkRepository, FUHRPARK_KEY } = await import("../../modules/fuhrpark/repository.js");

const SRC = readFileSync(new URL("../../modules/fuhrpark/repository.js", import.meta.url), "utf8");
const MONAT_ZU = "2026-11";
const GRUND = "Doppelt erfasst — Beleg lag zweimal vor.";

async function monatSchliessen(monat) {
  const alt = (await S.sGet(ABSCHLUSS_KEY, {})) || {};
  await S.sSet(ABSCHLUSS_KEY, { ...alt,
    [monat]: { monat, status: "geschlossen", von: "Wilfrid", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

const fahrzeug = () => fuhrparkRepository.speichern({ kennzeichen: "SB-VT 2604", typ: "auto" });
const ereignis = (fahrzeugId, datum) => fuhrparkRepository.ereignisSpeichern({
  fahrzeugId, typ: "unfall", datum, beschreibung: "Delle hinten links", kosten: 400 });
const kosten = (datum) => fuhrparkRepository.kfzKostenSpeichern({
  art: "reparatur", betrag: 300, bezeichnung: "Bremsen", datum });
const police = (fahrzeugId) => fuhrparkRepository.versicherungSpeichern({
  fahrzeugId, versicherungsnummer: "POL-2604", von: "2026-11-01", beitrag: 120 });

const spur = async (aktion) => (await verlaufListe()).filter((e) => e.aktion === aktion);
/** Le module n'expose aucune porte de lecture des polices : on relit le magasin. */
const policen = async () => ((await S.sGet(FUHRPARK_KEY, null)) || {}).versicherungen || [];

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LE MOTIF EXIGÉ DOIT ENTRER AU JOURNAL — les trois portes
// ------------------------------------------------------------
describe("① `D-JOURNAL-MUET` : le motif exigé n'entrait pas dans la trace", () => {
  it("TÉMOIN : les trois portes EXIGENT le motif (c'est l'exigence qui rend le trou absurde)", async () => {
    const f = await fahrzeug();
    const e = await ereignis(f.id, "2026-12-07");
    const k = await kosten("2026-12-05");
    const p = await police(f.id);
    await expect(fuhrparkRepository.ereignisLoeschen({ id: e.id, grund: "  " }))
      .rejects.toThrow(/Grund ist Pflicht/);
    await expect(fuhrparkRepository.kfzKostenLoeschen({ id: k.id, grund: "" }))
      .rejects.toThrow(/Grund ist Pflicht/);
    await expect(fuhrparkRepository.versicherungLoeschen({ id: p.id, grund: null }))
      .rejects.toThrow(/Grund ist Pflicht/);
  });

  it("`ereignisLoeschen` : sa ligne de Verlauf porte le motif", async () => {
    const f = await fahrzeug();
    const e = await ereignis(f.id, "2026-12-07");
    await fuhrparkRepository.ereignisLoeschen({ id: e.id, grund: GRUND });
    const s = await spur("fahrzeug_ereignis_geloescht");
    expect(s).toHaveLength(1);
    expect(s[0].grund).toBe(GRUND);
  });

  it("`kfzKostenLoeschen` : sa ligne de Verlauf porte le motif", async () => {
    const k = await kosten("2026-12-05");
    await fuhrparkRepository.kfzKostenLoeschen({ id: k.id, grund: GRUND });
    const s = await spur("kfz_kosten_geloescht");
    expect(s).toHaveLength(1);
    expect(s[0].grund).toBe(GRUND);
  });

  it("`versicherungLoeschen` : sa ligne de Verlauf porte le motif", async () => {
    const f = await fahrzeug();
    const p = await police(f.id);
    await fuhrparkRepository.versicherungLoeschen({ id: p.id, grund: GRUND });
    const s = await spur("versicherung_geloescht");
    expect(s).toHaveLength(1);
    expect(s[0].grund).toBe(GRUND);
  });

  it("TÉMOIN : la maison sait écrire un motif — le MÊME fichier le fait ailleurs", () => {
    // Ce n'est donc pas une forme à inventer : c'est celle d'à côté.
    expect((SRC.match(/grund: clean\(/g) || []).length).toBeGreaterThanOrEqual(4);
  });

  it("et ce qui était DÉJÀ tracé reste tracé : la suppression nomme ce qui disparaît", async () => {
    // n°129 (« la suppression nomme ») : le correctif AJOUTE le motif, il ne
    // remplace rien. Si cette clause rougit, on a échangé une perte contre
    // une autre.
    const k = await kosten("2026-12-05");
    await fuhrparkRepository.kfzKostenLoeschen({ id: k.id, grund: GRUND });
    const s = (await spur("kfz_kosten_geloescht"))[0];
    expect(s.vorher).toContain("Bremsen");
    expect(s.details.betrag).toBe(300);
    expect(s.details.datum).toBe("2026-12-05");
  });
});

// ------------------------------------------------------------
//  ② LE MOIS CLOS — MESURÉ, ET CE N'EST PAS UN DÉFAUT
// ------------------------------------------------------------
describe("② `D-MOIS-CLOS-SANS-GARDE` : les deux portes refusent déjà", () => {
  it("`ereignisLoeschen` REFUSE un événement daté d'un mois clos", async () => {
    const f = await fahrzeug();
    const e = await ereignis(f.id, "2026-11-07");
    await monatSchliessen(MONAT_ZU);
    await expect(fuhrparkRepository.ereignisLoeschen({ id: e.id, grund: GRUND }))
      .rejects.toThrow(/Monat 2026-11 ist geschlossen/);
    // Rien n'est passé : l'événement est toujours là, et rien n'est tracé.
    expect(await spur("fahrzeug_ereignis_geloescht")).toHaveLength(0);
  });

  it("`kfzKostenLoeschen` REFUSE une ligne de coût datée d'un mois clos", async () => {
    const k = await kosten("2026-11-05");
    await monatSchliessen(MONAT_ZU);
    await expect(fuhrparkRepository.kfzKostenLoeschen({ id: k.id, grund: GRUND }))
      .rejects.toThrow(/Monat 2026-11 ist geschlossen/);
    expect(await spur("kfz_kosten_geloescht")).toHaveLength(0);
  });

  it("LA SECONDE LIGNE DE PREUVE : le champ de date que la garde lit ne peut pas être vide", async () => {
    // C'est ce qui distingue ces deux portes de l'échéancier du logement, où
    // le même repli silencieux ÉTAIT atteignable (banc
    // `d3-02-echeance-mois-clos`). Ici, non — et sans cette seconde ligne, on
    // ne peut pas conclure « pas un défaut ».
    const f = await fahrzeug();
    // Un événement SANS date est refusé à la source.
    await expect(fuhrparkRepository.ereignisSpeichern({
      fahrzeugId: f.id, typ: "unfall", beschreibung: "Ohne Datum",
    })).rejects.toThrow(/Datum ist Pflicht/);
    // Une ligne de coût sans date en reçoit une : celle du jour.
    const k = await fuhrparkRepository.kfzKostenSpeichern({
      art: "reparatur", betrag: 300, bezeichnung: "Ohne Datum" });
    expect(k.datum).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("LES DEUX GARDES RESTENT DANS LE CORPS : on ne touche pas une porte mesurée saine", () => {
    // Si une main future « corrige » ces deux portes pour vider une file,
    // cette clause et les deux précédentes le disent.
    const corps = (nom, suivant) =>
      SRC.slice(SRC.indexOf(`async ${nom}(a) {`), SRC.indexOf(`async ${suivant}(`));
    expect(corps("ereignisLoeschen", "kfzKostenSpeichern"))
      .toMatch(/await monatsWache\(alt\.datum \|\| alt\.ts, "Ereignis loeschen"\)/);
    expect(corps("kfzKostenLoeschen", "versicherungSpeichern"))
      .toMatch(/await monatsWache\(alt\.datum, "Kfz-Kosten loeschen"\)/);
  });
});

// ------------------------------------------------------------
//  ③ L'ASYMÉTRIE DE LA POLICE — l'entrée garde le mois, la SORTIE non
//
//  Trouvée par la seconde fenêtre D3 (banc `contre-d3b-fuhrpark-loeschen`
//  sur `l4c-d3-b`, clause ③) et reprise ici parce que `fuhrpark/repository.js`
//  est le fichier de cette fenêtre : deux fenêtres n'écrivent jamais le même.
//
//  La file de M4 ne range `versicherungLoeschen` que sous `D-JOURNAL-MUET` ;
//  cette seconde moitié n'y figure pas. Elle se mesure pourtant comme le
//  constat ① de M4 — `freigeben` écrivait là où `belegungWiederOeffnen`
//  refusait — sur une autre porte : `versicherungSpeichern` REFUSE une prime
//  dont le début tombe dans un mois clos, `versicherungLoeschen` retirait la
//  même prime du même mois sans rien demander. Une prime est un coût que la
//  Statistik répartit : la retirer d'un mois arrêté retire de l'argent d'un
//  mois DÉJÀ réparti.
// ------------------------------------------------------------
describe("③ `versicherungLoeschen` : la prime ne sort plus d'un mois clos", () => {
  it("TÉMOIN CONTRAIRE : l'ENTRÉE garde déjà le mois", async () => {
    const f = await fahrzeug();
    await monatSchliessen(MONAT_ZU);
    await expect(fuhrparkRepository.versicherungSpeichern({
      fahrzeugId: f.id, versicherungsnummer: "POL-2605", von: "2026-11-01", beitrag: 120,
    })).rejects.toThrow(/Monat 2026-11 ist geschlossen/);
  });

  it("LE DÉFAUT : la SORTIE le garde maintenant aussi", async () => {
    const f = await fahrzeug();
    const p = await police(f.id);
    expect(p.von).toBe("2026-11-01");
    await monatSchliessen(MONAT_ZU);
    await expect(fuhrparkRepository.versicherungLoeschen({ id: p.id, grund: GRUND }))
      .rejects.toThrow(/Monat 2026-11 ist geschlossen/);
    // Rien n'est passé : la police est toujours au dossier, rien n'est tracé.
    expect(await spur("versicherung_geloescht")).toHaveLength(0);
    expect((await policen()).map((x) => x.id)).toContain(p.id);
  });

  it("un mois OUVERT reste ouvert : la garde ne ferme pas la porte", async () => {
    const f = await fahrzeug();
    const p = await police(f.id);
    await monatSchliessen("2026-10");
    await fuhrparkRepository.versicherungLoeschen({ id: p.id, grund: GRUND });
    expect(await spur("versicherung_geloescht")).toHaveLength(1);
    expect(await policen()).toHaveLength(0);
  });

  it("la garde lit la MÊME date que l'entrée, et le repli n'est pas atteignable à vide", async () => {
    // `versicherungSpeichern` range la prime par son DÉBUT (`von || datum`) :
    // la sortie doit lire le même champ, sinon les deux portes ne parlent pas
    // du même mois. Et une police SANS date du tout ne se supprime pas en
    // silence par le repli de `monatsWache` : elle n'a aucun mois à juger,
    // donc rien à protéger — c'est le cas de la seconde ligne de preuve de ②.
    const corps = SRC.slice(SRC.indexOf("async versicherungLoeschen(a) {"),
      SRC.indexOf("async fuehrerscheinSetzen("));
    expect(corps).toMatch(/await monatsWache\(alt\.von \|\| alt\.datum, "Versicherung loeschen"\)/);
    // posée AVANT l'écriture, comme chez `ereignisLoeschen`.
    expect(corps.indexOf("monatsWache")).toBeLessThan(corps.indexOf("await sSet("));
  });

  it("le motif reste exigé AVANT le mois : la porte ne change pas d'ordre", async () => {
    const f = await fahrzeug();
    const p = await police(f.id);
    await monatSchliessen(MONAT_ZU);
    await expect(fuhrparkRepository.versicherungLoeschen({ id: p.id, grund: "  " }))
      .rejects.toThrow("Grund ist Pflicht");
  });
});
