// ============================================================
//  21.10.2026 — LE CPU DE LA PRODUCTION : TOUT REFUS SE RETIENT, AVEC UN RECUL.
//
//  LA MESURE. Du 14.10 au 21.10 au moins, la base de production a reçu 780
//  appels par seconde à `stammdaten_fiche_schreiben`, tous refusés en 40001
//  `fiche_geaendert`, sur deux lignes seulement (`rbz4cl6`, `1nap0aq`) :
//  293 361 509 transactions annulées contre 3 905 796 validées depuis le
//  redémarrage du 16.10, soit 98,7 % du travail de la base. Le refus était
//  invisible dans `pg_stat_statements`, qui ne compte pas une requête qui
//  lève ; il se lisait dans `xact_rollback` et dans le journal.
//
//  LA CAUSE CÔTÉ CLIENT. La règle du 13.10 ne retenait qu'UN refus : le 42501.
//  Tout autre refus repartait au geste suivant, sans mémoire et sans recul.
//
//  LA RÈGLE, mot pour mot celle de le propriétaire : tout refus se retient pour la
//  session, pas seulement `kein_recht`, et avec un recul entre deux essais.
//
//  DEUX ÉTAGES, comme le banc voisin `wortlaut-532-kontowechsel-fichen`.
//    UNIT  — la porte seule (`lib/recht-gedaechtnis.js`), horloge tenue en main.
//    KETTE — le vrai chemin `stammdatenLesen` / `stammdatenSchreiben`, qui
//            rejoue le défaut de production : cent lectures, un seul appel.
//
//  MESURÉ SUR LA TÊTE D'AVANT (f7c4044bd), par une sonde qui n'emploie que
//  l'API commune aux deux têtes et rejoue le ⓹ : cent lectures, CENT appels
//  d'écriture refusés. Avec ce correctif : un. Ce banc lui-même ne peut pas
//  tourner sur l'ancienne tête, qui n'exporte ni `nichtJetzt` ni le recul.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";
import { kontoMelden, rechtGedaechtnisVergessen, rechtVerweigert, nichtJetzt,
  rueckschlagMerken, erfolgMerken, rueckschlagStand, RUECKSCHLAG_STUFEN,
  RECHT_FICHEN, RECHT_LOHN } from "../recht-gedaechtnis.js";

const faux = vi.hoisted(() => ({
  zeilen: [], saetze: [], zusaetze: [], aufrufe: [],
  lesenFehler: null, fichenFehler: null, lohnFehler: null,
}));

vi.mock("../../data/backendFlag.js", async (echt) => {
  const m = await echt();
  return { ...m, backendFuer: () => "tables" };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: (t) => ({
      select: () => ({
        then: (ok, nein) => Promise.resolve({
          data: t === "lohn_stundensaetze" ? faux.saetze : t === "lohn_funktionszusaetze" ? faux.zusaetze : [],
          error: null,
        }).then(ok, nein),
      }),
    }),
    rpc: async (nom, args) => {
      if (nom === "stammdaten_fichen_lesen") {
        faux.aufrufe.push({ art: "lesen", refs: args.p_refs });
        if (faux.lesenFehler) return { data: null, error: faux.lesenFehler };
        return { data: faux.zeilen.filter((r) => !args.p_refs || args.p_refs.includes(r.source_key)), error: null };
      }
      faux.aufrufe.push({ art: "rpc", nom, args });
      if (nom === "stammdaten_fiche_schreiben" && faux.fichenFehler) return { data: null, error: faux.fichenFehler };
      if (nom === "lohnsatz_schreiben" && faux.lohnFehler) return { data: null, error: faux.lohnFehler };
      return { data: { ok: true, fichen: [] }, error: null };
    },
  },
}));

/** Le refus tel que PostgREST le rend depuis la migration 20261021225500 (HTTP 409, code PT409). */
const FICHE_GEAENDERT = { code: "PT409", message: "fiche_geaendert", details: "rbz4cl6" };
/** Un refus d'une autre famille : la session est tombée côté serveur. */
const NICHT_ANGEMELDET = { code: "28000", message: "Nicht angemeldet" };
const SANS_DROIT = { code: "42501", message: "Keine Berechtigung — Mitarbeiter-Stammdaten" };

const ANNA = { id: "rbz4cl6", name: "Anna Muster", tel: "0170 1", funktionen: ["150 SA"] };
const BERND = { id: "1nap0aq", name: "Bernd Muster", tel: "0171 1", funktionen: ["100 SI"] };
const BLOB = () => ({ mitarbeiter: [{ ...ANNA }, { ...BERND }], dokumentRegel: "nur_abgelaufen" });
const zeileVon = (f, version = 3) => ({ id: "uuid-" + f.id, source_key: f.id, fiche_version: version,
  name: f.name, tel: f.tel ?? null, funktionen: f.funktionen || [], aktiv: true, gesperrte_funktionen: [],
  getragene_felder: Object.keys(f).filter((k) => ["name", "tel", "funktionen"].includes(k)), weitere: null });
const LS = () => ({ loehne: { [ANNA.id]: { std: 15.5 } }, funktionsZusaetze: {}, zuschlaege: { regeln: [] } });
const lohnZeile = (satz) => ({ source_key: `state:lohnsaetze|loehne|${ANNA.id}|grundlohn`,
  mitarbeiter_ref: ANNA.id, art: "grundlohn", funktion: null, satz, gueltig_ab: "1970-01-01" });

const schreiber = async (k, v) => { MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const rpcs = (nom) => faux.aufrufe.filter((x) => x.art === "rpc" && (!nom || x.nom === nom));
const T0 = new Date("2026-10-21T18:38:04Z").getTime();
const um = (ms) => vi.setSystemTime(T0 + ms);
/** La somme des reculs jusqu'à l'étape n incluse : l'instant où le n+1-ième essai part. */
const bisStufe = (n) => RUECKSCHLAG_STUFEN.slice(0, n).reduce((a, b) => a + b, 0);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(T0);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  lohnsaetzeVergessen();
  rechtGedaechtnisVergessen();
  kontoMelden("u-verwaltung-0c94");
  faux.zeilen = []; faux.saetze = [lohnZeile(15.5)]; faux.zusaetze = []; faux.aufrufe = [];
  faux.lesenFehler = null; faux.fichenFehler = null; faux.lohnFehler = null;
  MEM[STAMMDATEN_KEY] = BLOB();
  MEM[LOHNSAETZE_KEY] = LS();
});
afterEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  lohnsaetzeVergessen(); rechtGedaechtnisVergessen();
  vi.useRealTimers();
});

// ============================================================
//  UNIT — la porte seule.
// ============================================================
describe("CPU 21.10 · UNIT — la mémoire de tout refus, et son recul", () => {
  it("⓵ un refus quelconque pose un recul : on s'abstient pendant, on retente après", () => {
    expect(nichtJetzt(RECHT_FICHEN)).toBe(false);
    expect(rueckschlagMerken(RECHT_FICHEN)).toBe(RUECKSCHLAG_STUFEN[0]);
    expect(nichtJetzt(RECHT_FICHEN), "dans le recul").toBe(true);
    um(RUECKSCHLAG_STUFEN[0] - 1);
    expect(nichtJetzt(RECHT_FICHEN), "une milliseconde avant la fin").toBe(true);
    um(RUECKSCHLAG_STUFEN[0]);
    expect(nichtJetzt(RECHT_FICHEN), "le recul est écoulé").toBe(false);
    expect(nichtJetzt(RECHT_LOHN), "l'autre domaine n'est pas touché").toBe(false);
  });

  it("⓶ le recul triple à chaque refus d'affilée, et le septième ferme le domaine pour la session", () => {
    expect([...RUECKSCHLAG_STUFEN]).toEqual([5_000, 15_000, 45_000, 135_000, 405_000, 1_215_000]);
    for (let i = 0; i < RUECKSCHLAG_STUFEN.length; i++) {
      expect(rueckschlagMerken(RECHT_FICHEN, T0), `refus n° ${i + 1}`).toBe(RUECKSCHLAG_STUFEN[i]);
    }
    expect(rechtVerweigert(RECHT_FICHEN), "six refus : encore un recul, pas une fermeture").toBe(false);
    expect(rueckschlagMerken(RECHT_FICHEN, T0), "le septième").toBe(Infinity);
    expect(rechtVerweigert(RECHT_FICHEN), "désormais refusé pour la session, comme un 42501").toBe(true);
    um(24 * 3600 * 1000);
    expect(nichtJetzt(RECHT_FICHEN), "une journée plus tard, toujours rien").toBe(true);
  });

  it("⓷ un succès efface le compte : le refus suivant repart du premier recul", () => {
    rueckschlagMerken(RECHT_FICHEN); rueckschlagMerken(RECHT_FICHEN); rueckschlagMerken(RECHT_FICHEN);
    expect(rueckschlagStand(RECHT_FICHEN).anzahl).toBe(3);
    erfolgMerken(RECHT_FICHEN);
    expect(rueckschlagStand(RECHT_FICHEN)).toEqual({ anzahl: 0, frueheste: 0 });
    expect(nichtJetzt(RECHT_FICHEN)).toBe(false);
    expect(rueckschlagMerken(RECHT_FICHEN), "une panne d'une minute ne condamne pas la journée").toBe(RUECKSCHLAG_STUFEN[0]);
  });

  it("⓸ un AUTRE compte vide le recul ; le même compte (jeton rafraîchi) le garde", () => {
    rueckschlagMerken(RECHT_FICHEN);
    expect(kontoMelden("u-verwaltung-0c94"), "même compte : rien n'est oublié").toBe(false);
    expect(nichtJetzt(RECHT_FICHEN)).toBe(true);
    expect(kontoMelden("u-chefin-55aa"), "autre compte : le souvenir tombe, et la porte le dit").toBe(true);
    expect(nichtJetzt(RECHT_FICHEN)).toBe(false);
  });
});

// ============================================================
//  KETTE — le défaut de production, rejoué par le vrai chemin.
//
//  Les deux lignes existent au serveur, et le serveur refuse chaque écriture
//  en 40001. Avant ce correctif, chaque lecture des Stammdaten repartait au
//  serveur : c'est la boucle du 14.10.
// ============================================================
describe("CPU 21.10 · KETTE — cent lectures ne font plus cent refus", () => {
  beforeEach(() => {
    // Les lignes disent AUTRE CHOSE que le bloc : le rattrapage veut écrire.
    faux.zeilen = [zeileVon({ ...ANNA, tel: "0170 9" }), zeileVon({ ...BERND, tel: "0171 9" })];
    faux.fichenFehler = FICHE_GEAENDERT;
  });

  it("⓹ cent lectures dans le même instant : UN appel d'écriture, pas cent", async () => {
    for (let i = 0; i < 100; i++) await stammdatenLesen();
    expect(rpcs("stammdaten_fiche_schreiben"), "la boucle de production faisait cent appels ici").toHaveLength(1);
  });

  it("⓺ les lectures ne cessent pas : le bloc fait foi, et chaque écran lit toujours", async () => {
    for (let i = 0; i < 10; i++) {
      const sd = await stammdatenLesen();
      expect(sd.mitarbeiter.map((m) => m.tel), "le refus ne prive personne de ses Stammdaten").toEqual(["0170 1", "0171 1"]);
    }
  });

  it("⓻ le recul écoulé, un seul nouvel essai ; sept refus d'affilée, et plus rien pour la session", async () => {
    await stammdatenLesen();
    expect(rpcs("stammdaten_fiche_schreiben")).toHaveLength(1);
    for (let n = 1; n <= RUECKSCHLAG_STUFEN.length; n++) {
      um(bisStufe(n) - 1);
      await stammdatenLesen();
      expect(rpcs("stammdaten_fiche_schreiben"), `avant la fin du recul n° ${n}`).toHaveLength(n);
      um(bisStufe(n));
      await stammdatenLesen(); await stammdatenLesen();
      expect(rpcs("stammdaten_fiche_schreiben"), `recul n° ${n} écoulé : un essai, un seul`).toHaveLength(n + 1);
    }
    // Sept refus d'affilée : le domaine est fermé. Une journée de lectures n'y change rien.
    expect(rechtVerweigert(RECHT_FICHEN)).toBe(true);
    for (let h = 1; h <= 24; h++) { um(bisStufe(RUECKSCHLAG_STUFEN.length) + h * 3600 * 1000); await stammdatenLesen(); }
    expect(rpcs("stammdaten_fiche_schreiben"), "sept essais en trente minutes, puis le silence").toHaveLength(7);
  });

  it("⓼ TOUT refus, pas seulement 40001 : la session tombée côté serveur (28000) se retient aussi", async () => {
    faux.fichenFehler = NICHT_ANGEMELDET;
    for (let i = 0; i < 50; i++) await stammdatenLesen();
    expect(rpcs("stammdaten_fiche_schreiben")).toHaveLength(1);
    // Et la LECTURE refusée pour une autre raison que le droit se retient de même.
    faux.aufrufe = []; rechtGedaechtnisVergessen(); kontoMelden("u-verwaltung-0c94");
    faux.lesenFehler = NICHT_ANGEMELDET;
    for (let i = 0; i < 50; i++) await stammdatenLesen();
    expect(faux.aufrufe.filter((x) => x.art === "lesen"), "cinquante lectures, un seul aller-retour").toHaveLength(1);
  });

  it("⓽ les Stundenlöhne portent la même règle : un refus non 42501, un seul appel", async () => {
    faux.fichenFehler = null; faux.zeilen = [zeileVon(ANNA), zeileVon(BERND)];   // les fiches se taisent
    faux.saetze = [lohnZeile(14)];                                               // le taux est en retard
    faux.lohnFehler = { code: "PT409", message: "satz_geaendert" };
    for (let i = 0; i < 50; i++) await stammdatenLesen();
    expect(rpcs("lohnsatz_schreiben")).toHaveLength(1);
    expect(rpcs("stammdaten_fiche_schreiben"), "le domaine des fiches n'a pas été bridé par celui des taux").toHaveLength(0);
  });

  it("⓾ un succès après les refus rouvre le chemin, sans recul hérité", async () => {
    await stammdatenLesen();                                   // refus n° 1
    um(bisStufe(1)); await stammdatenLesen();                  // refus n° 2
    expect(rueckschlagStand(RECHT_FICHEN).anzahl).toBe(2);
    faux.fichenFehler = null;
    um(bisStufe(2)); await stammdatenLesen();                  // le serveur accepte
    expect(rueckschlagStand(RECHT_FICHEN).anzahl, "le succès a effacé le compte").toBe(0);
    expect(nichtJetzt(RECHT_FICHEN)).toBe(false);
  });

  it("⓫ L'ÉCRITURE : la collision reste annoncée une fois, puis la saisie part dans le bloc sans repasser au serveur", async () => {
    // Les lignes disent ce que la page a lu : pas de collision avant de partir.
    faux.zeilen = [zeileVon(ANNA), zeileVon(BERND)];
    await stammdatenLesen();
    faux.aufrufe = [];
    const neu = { ...BLOB(), mitarbeiter: [{ ...ANNA }, { ...BERND, tel: "0171 2" }] };
    await expect(stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" }),
      "le premier refus reste une collision, comme avant").rejects.toThrow();
    expect(rpcs("stammdaten_fiche_schreiben")).toHaveLength(1);
    // Le geste rejoué dans le recul : la ligne attend, la saisie ne se perd pas.
    await expect(stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" })).resolves.not.toBe(false);
    expect(rpcs("stammdaten_fiche_schreiben"), "rejouer le geste ne relance pas la boucle").toHaveLength(1);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[1].tel).toBe("0171 2");
  });

  it("⓬ GARDE-FOU : le 42501 garde sa règle du 13.10, fermé au premier refus", async () => {
    faux.fichenFehler = SANS_DROIT;
    await stammdatenLesen();
    expect(rechtVerweigert(RECHT_FICHEN), "pas de recul pour un droit : il ne viendra jamais").toBe(true);
    um(24 * 3600 * 1000);
    for (let i = 0; i < 10; i++) await stammdatenLesen();
    expect(rpcs("stammdaten_fiche_schreiben")).toHaveLength(1);
  });
});

// 28.10.2026 · EXT-33 · S02 (Koordinator #20, point 6) — la LECTURE n'écrit plus
// (quellenRegister.js : abgleichBeimLesen aktiv:false pour verwaltung et lohn) ;
// le rapprochement est devenu le pas explicite `stammdatenAbgleichen`, qui
// emploie les MÊMES fonctions (fichenAbgleichen / lohnAbgleichen). Ce banc en
// éprouve la mécanique par `stammdatenLesen` : il rallume donc l'interrupteur
// pour lui seul. Aucune assertion n'est changée ni affaiblie.
import { _abgleichFuerBank as _ext33Abgleich } from "../../data/quellenRegister.js";
beforeEach(() => { _ext33Abgleich("verwaltung", true); _ext33Abgleich("lohn", true); });
afterEach(() => { _ext33Abgleich("verwaltung", undefined); _ext33Abgleich("lohn", undefined); });
