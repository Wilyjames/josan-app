// ============================================================
//  BANC DU DÉFAUT n°370 — LES TAUX HORAIRES PASSENT DERRIÈRE LA SERRURE.
//
//  ROUGE-AVANT, mesuré en production le 28.08 (N370-AVANT.json) : le
//  compte `p-rolle-verwaltung`, qui n'a AUCUN droit sur la paie, obtenait
//  par une seule requête REST `app:stammdaten` entier — 13 921 signes,
//  `loehne` à 12 clés et `zuschlaege` à 2. La serrure du 13.08 nomme
//  `state:lohn%` ; le blob n'en faisait pas partie.
//
//  Ce banc tient les DEUX étages (doctrine des bancs à deux étages) :
//   · UNIT  — les quatre fonctions pures de la séparation ;
//   · KETTE — la chaîne réelle lecture → écriture → relecture à travers
//     le magasin, pour chacun des rôles qui comptent, plus les deux
//     pièges qui font disparaître un salaire en silence (la cascade qui
//     réécrit le blob, la sauvegarde qui oublie la clé neuve).
//
//  Ce que ce banc NE PROUVE PAS, et qui se joue au navigateur : que la
//  base refuse vraiment la lecture au rôle `verwaltung`. Un banc n'est
//  pas un navigateur — la RLS se mesure en production, des deux côtés,
//  et le 28.08 elle a répondu NON à la question (défaut n°388 : une
//  policy fantôme disait oui à tout).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { setDemo, MEM, sSet, sGet } from "../storage.js";
import { LOHNSAETZE_KEY, STAMMDATEN_KEY, LOHN_FELDER, lohnTeil, ohneLohnTeil,
  verschmelzen, darfLohnsaetze, stammdatenLesen, stammdatenSchreiben,
  lohnsaetzeVergessen, gemerkteLohnsaetze } from "../lohnsaetze.js";
import { sammleBackup } from "../backup.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../baustelleCascade.js";

const SD_VOLL = {
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bo Test" }],
  baustellenAdr: { Ziel: "Alt", Sued: "Neu" },
  psa: { std: 3 },
  dispoPin: "2026", chefTel: "+49 170 000",
  loehne: { m1: { std: 18.5 }, m2: { std: 21 } },
  zuschlaege: { regeln: [{ id: "z1", proz: 25 }], feiertage: ["01.01."] },
  funktionsZusaetze: { 150: 2.5 },
  // 05.09.2026 · BEFUND LNS-005 — le régime du VMA est un réglage de PAIE (il
  // décide si 14,00 €/jour se VERSENT), donc il passe derrière la MÊME serrure
  // que les taux et les Zuschläge : `LOHN_FELDER` le porte depuis ce jour, et
  // ce jeu d'essai — qui vérifie que la part paie se sépare ENTIÈREMENT du
  // blob — doit le porter aussi, sinon il ne prouverait plus rien de lui.
  vma: { modus: "hinweis", satz: 14, schwelle: 8, gueltigAb: "" },
};

const frisch = () => JSON.parse(JSON.stringify(SD_VOLL));

describe("n°370 · UNIT — la part paie se sépare et se recolle", () => {
  it("lohnTeil ne retient que les trois champs de paie, et seulement s'ils existent", () => {
    expect(Object.keys(lohnTeil(frisch())).sort()).toEqual([...LOHN_FELDER].sort());
    expect(lohnTeil({ mitarbeiter: [] })).toEqual({});
    // `dispoPin` et `chefTel` sont une question VOISINE, pas celle-ci.
    expect(lohnTeil(frisch()).dispoPin).toBeUndefined();
  });

  it("ohneLohnTeil rend le blob sans un seul taux, et garde tout le reste", () => {
    const blob = ohneLohnTeil(frisch());
    for (const f of LOHN_FELDER) expect(blob[f], f + " ne doit plus être dans le blob").toBeUndefined();
    expect(blob.mitarbeiter).toHaveLength(2);
    expect(blob.baustellenAdr).toEqual({ Ziel: "Alt", Sued: "Neu" });
    expect(blob.dispoPin).toBe("2026");
    expect(JSON.stringify(blob)).not.toMatch(/18\.5|21|2\.5/);
    expect(ohneLohnTeil(null)).toBeNull();
  });

  it("verschmelzen : la clé de paie fait foi, le blob n'est QUE le repli", () => {
    const blob = ohneLohnTeil(frisch());
    const paie = lohnTeil(frisch());
    expect(verschmelzen(blob, paie)).toEqual(frisch());
    // Repli (la migration de données n'a pas encore couru) : rien n'est perdu.
    expect(verschmelzen(frisch(), null)).toEqual(frisch());
    // La clé neuve gagne quand les deux portent la valeur.
    const vieux = { ...frisch(), loehne: { m1: { std: 1 } } };
    expect(verschmelzen(vieux, { loehne: { m1: { std: 18.5 } } }).loehne).toEqual({ m1: { std: 18.5 } });
    // Le `null` d'avant reste un `null` : `normSd(null)` et `sdRoh||{…}` en dépendent.
    expect(verschmelzen(null, null)).toBeNull();
  });

  it("darfLohnsaetze suit DISPO_ALLOW, pas une liste recopiée", () => {
    expect(darfLohnsaetze("lohn")).toBe(true);
    expect(darfLohnsaetze("master")).toBe(true);
    expect(darfLohnsaetze("chefin")).toBe(true);
    // Le piège ① : `verwaltung` a l'écran Stammdaten et AUCUN droit sur la paie.
    expect(darfLohnsaetze("verwaltung")).toBe(false);
    expect(darfLohnsaetze("einsatzleiter")).toBe(false);
    expect(darfLohnsaetze(undefined)).toBe(false);
  });
});

describe("n°370 · KETTE — écrire, relire, et ne rien perdre en route", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); });

  it("le rôle lohn écrit : la paie va dans state:lohnsaetze, le blob part sans elle", async () => {
    await stammdatenSchreiben(frisch(), { schreiben: sSet, drole: "lohn" });
    const blob = await sGet(STAMMDATEN_KEY, null);
    const paie = await sGet(LOHNSAETZE_KEY, null);
    for (const f of LOHN_FELDER) expect(blob[f], f + " hors du blob").toBeUndefined();
    expect(paie.loehne).toEqual({ m1: { std: 18.5 }, m2: { std: 21 } });
    expect(paie.zuschlaege.regeln).toHaveLength(1);
    expect(paie.funktionsZusaetze).toEqual({ 150: 2.5 });
    // Et la relecture rend EXACTEMENT ce qui a été écrit : au centime.
    expect(await stammdatenLesen()).toEqual(frisch());
  });

  it("le rôle verwaltung enregistre ses Stammdaten SANS toucher la clé de paie", async () => {
    await sSet(LOHNSAETZE_KEY, lohnTeil(frisch()));
    await sSet(STAMMDATEN_KEY, ohneLohnTeil(frisch()));
    // Ce que la Verwaltung voit : la base ne lui sert pas la clé de paie.
    // On simule la RLS en la vidant de SA vue, puis elle enregistre un ajout.
    const vue = { ...ohneLohnTeil(frisch()), mitarbeiter: [...frisch().mitarbeiter, { id: "m3", name: "Neu" }] };
    await stammdatenSchreiben(vue, { schreiben: sSet, drole: "verwaltung" });
    // La paie n'a PAS bougé — ni écrasée, ni vidée.
    expect(await sGet(LOHNSAETZE_KEY, null)).toEqual(lohnTeil(frisch()));
    // Et son ajout a bien été enregistré.
    expect((await sGet(STAMMDATEN_KEY, null)).mitarbeiter).toHaveLength(3);
    // Le blob ne porte toujours aucun taux.
    for (const f of LOHN_FELDER) expect((await sGet(STAMMDATEN_KEY, null))[f]).toBeUndefined();
  });

  it("garde-fou ② : si la paie ne tient pas, le blob n'est pas écrit du tout", async () => {
    await sSet(STAMMDATEN_KEY, { mitarbeiter: [{ id: "alt" }] });
    // `spiegelSchreiben` n'a pas jeté : il rend `false` (n°119). Les deux
    // formes d'échec doivent arrêter la sauvegarde.
    const rendFalse = async (k) => (k === LOHNSAETZE_KEY ? false : sSet(k, {}));
    await expect(stammdatenSchreiben(frisch(), { schreiben: rendFalse, drole: "lohn" })).rejects.toThrow();
    const jette = async (k, v) => { if (k === LOHNSAETZE_KEY) throw new Error("RLS"); return sSet(k, v); };
    await expect(stammdatenSchreiben(frisch(), { schreiben: jette, drole: "lohn" })).rejects.toThrow();
    expect((await sGet(STAMMDATEN_KEY, null)).mitarbeiter).toEqual([{ id: "alt" }]);
  });

  it("repli : tant que la migration n'a pas couru, les taux se lisent encore dans le blob", async () => {
    await sSet(STAMMDATEN_KEY, frisch());       // l'état d'AVANT, mesuré en production
    const sd = await stammdatenLesen();
    expect(sd.loehne).toEqual({ m1: { std: 18.5 }, m2: { std: 21 } });
    expect(gemerkteLohnsaetze()).toBeNull();
  });

  it("piège ④ : supprimer une Baustelle ne remet JAMAIS les taux dans le blob", async () => {
    // Le pire cas : un blob encore FUSIONNÉ (avant migration), et la cascade
    // qui le réécrit entier pour ne changer qu'une adresse de chantier.
    await sSet(STAMMDATEN_KEY, frisch());
    await sSet("plan:index", ["KW1"]);
    const weeks = [{ tag: "KW1", blocks: [{ titles: ["Ziel", "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] }] }];
    const plan = baustellenLoeschplan(weeks, { weekTag: "KW1", bi: 0, baustelle: "Ziel" });
    await baustelleSidecarsLoeschen(plan);
    const blob = await sGet(STAMMDATEN_KEY, {});
    expect(blob.baustellenAdr).toEqual({ Sued: "Neu" });      // le travail attendu est fait
    for (const f of LOHN_FELDER) expect(blob[f], f + " ne revient pas par la cascade").toBeUndefined();
    expect(JSON.stringify(blob)).not.toMatch(/18\.5/);
  });

  it("piège ③ : la sauvegarde emporte la clé neuve — sinon une restauration rend une entreprise sans aucun taux", async () => {
    await stammdatenSchreiben(frisch(), { schreiben: sSet, drole: "master" });
    const bk = await sammleBackup();
    expect(bk.keys[LOHNSAETZE_KEY], "state:lohnsaetze doit être DANS la photo").toBeTruthy();
    expect(bk.keys[LOHNSAETZE_KEY].loehne).toEqual({ m1: { std: 18.5 }, m2: { std: 21 } });
  });

  it("la clé neuve tombe du bon côté de la serrure du 13.08 (state:lohn%)", () => {
    expect(LOHNSAETZE_KEY.startsWith("state:lohn")).toBe(true);
  });
});
