// ============================================================
//  24.09.2026 · SENTINELLE S1 — LE JOURNAL QUI MENTAIT AU DÉMARRAGE.
//
//  CE QUI ÉTAIT MESURÉ. La Sentinelle (S1, « schreiben_beim_laden », famille
//  i) constate les écritures nées du seul CHARGEMENT, avant le premier geste.
//  L'une d'elles venait de la décision 25 de le propriétaire (05.09) : au boot, si la
//  semaine courante manque au plan, l'app la crée. Six lignes d'App.jsx
//  faisaient alors DEUX choses en parallèle, et non l'une après l'autre :
//
//      planungRepository.writeWeek(neuW.tag,neuW)
//        .then(()=>planungRepository.writeIndex(idx))
//        .catch(e=>console.warn("[plan] laufende Woche nicht angelegt",e));
//      logEreignis({domaene:"plan",aktion:"woche_angelegt",…}).catch(()=>{});
//
//  Or `writeWeek` REFUSE un profil sans le droit `plan` (`planRechtFehler`,
//  data/repositories/planung.js ; la matrice standard `DISPO_PLAN_SCHREIBT`
//  ne nomme que master, chefin, teamleiter, einsatzleiter). Chez la
//  Lohnbuchhaltung, chez le Mitarbeiter, chez le Statistiker, chez le
//  Kraftstoff-Manager : la semaine n'était JAMAIS posée, `plan:index` restait
//  sans elle — et le Verlauf affirmait quand même « plan/woche_angelegt ».
//  Un fait qui n'a pas eu lieu, écrit comme s'il avait eu lieu.
//
//  ET IL SE RÉPÉTAIT. La semaine restant absente, `laufendeWocheFehlt` la
//  redemandait au boot suivant, et la ligne repartait : une entrée de journal
//  par ouverture de page, pour rien.
//
//  POURQUOI CE BANC-CI EXISTE. Le seul banc qui parlait de ces six lignes
//  (src/__tests__/agenten-phase2-wochenplan-s53-…) les lisait comme du TEXTE,
//  dans la source d'App.jsx. Un texte ne dit pas qu'une porte refuse. La
//  séquence vit maintenant dans `lib/laufendeWoche.js` et ce banc la JOUE :
//  vraie porte (`planRechtFehler` + `torWache`), vrai magasin (MEM, mode
//  démo), vrai journal (`logEreignis` → `state:eventlog`). Rien n'est simulé
//  ici — la leçon du n°447 (« le faux du banc était plus généreux que le
//  vrai ») est prise au mot.
//
//  CE QUI N'EST PAS TRANCHÉ ICI, et qui appartient à le propriétaire : un profil sans
//  droit continue de TENTER la création à chaque boot. L'empêcher en amont
//  serait un choix de conception, pas la correction d'un défaut.
//
//  ④ EST VENU D'UNE RELECTURE ADVERSE (24.09, même jour). Les six premiers
//  cas restaient TOUS VERTS — mesuré, pas supposé — sur une version qui pose
//  la ligne de Verlauf ENTRE `writeWeek` et `writeIndex`. Le contrat du
//  module dit « et seulement si les DEUX écritures ont abouti » ; seule la
//  première moitié était gardée. ④ garde la seconde.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../storage.js";
import { setVerlaufAkteur, EVENTLOG_KEY } from "../verlauf.js";
import { setSchreibRechteAktuell } from "../roles.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { wochenFenster, laufendeWocheFehlt, indexMitWoche } from "../ladeplan.js";
import { laufendeWocheAnlegen } from "../laufendeWoche.js";
import { weekTagFor } from "../dates.js";

/** Mercredi 09.09.2026, midi — le jour du terrain de S99/S100 (décision 25). */
const HEUTE = new Date(2026, 8, 9, 12, 0, 0);
const TAG_HEUTE = "07.09-13.09.26";

const woche = (jahr, monat, tag) => {
  const m = new Date(jahr, monat - 1, tag); m.setHours(0, 0, 0, 0);
  return { tag: weekTagFor(m), monday: m.toISOString(), blocks: [] };
};
/** Le plan tel que le mesureur l'a trouvé : des semaines anciennes, et pas
 *  une qui contienne aujourd'hui. */
const ALTE = [woche(2026, 3, 2), woche(2026, 3, 9), woche(2026, 4, 6)];

/** Le monde : les trois semaines au magasin, l'index qui les nomme. Semé
 *  HORS session (`setVerlaufAkteur(null)`) — la porte se tait devant le
 *  doute, c'est sa règle depuis le 10.09, et le semis n'est pas le sujet. */
async function weltSaen() {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  for (const w of ALTE) await planungRepository.writeWeek(w.tag, w);
  await planungRepository.writeIndex(ALTE.map((w) => w.tag));
}

/** LE BOOT, dans l'ordre exact d'App.jsx (effet de chargement) : l'index,
 *  la fenêtre de semaines, PUIS la décision, PUIS l'écriture. Les deux
 *  gestes de la décision 25 se suivent ici comme là-bas. */
async function bootPlan(heute = HEUTE) {
  const idx0 = await planungRepository.listWeeks();
  const fenster = wochenFenster(idx0 || [], heute);
  const weeks = (await Promise.all(
    fenster.sofort.map((t) => planungRepository.readWeek(t).catch(() => null)))).filter(Boolean);
  // ① la décision (module pur)
  const neuW = laufendeWocheFehlt(weeks, heute, idx0 || []);
  if (!neuW) return { neuW: null, geschrieben: false };
  // ② l'écriture et sa trace (la séquence extraite d'App.jsx)
  const idx = indexMitWoche(idx0 || [], neuW.tag);
  const geschrieben = await laufendeWocheAnlegen(neuW, idx);
  return { neuW, geschrieben };
}

/** Les lignes « plan/woche_angelegt » RÉELLEMENT posées au Verlauf. */
async function angelegtZeilen() {
  const log = await sGet(EVENTLOG_KEY, []);
  return (Array.isArray(log) ? log : []).filter((e) => e && e.aktion === "woche_angelegt");
}

let warnung;
beforeEach(async () => {
  await weltSaen();
  warnung = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warnung.mockRestore();
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});

describe("① LE DÉFAUT — un profil sans droit sur le plan", () => {
  it("la semaine n'est pas posée, et le Verlauf ne l'invente pas", async () => {
    setVerlaufAkteur({ name: "Lisa", rolle: "lohn", drole: "lohn" });
    // Le monde est propre : ce qu'on comptera ensuite vient bien du boot.
    expect(await angelegtZeilen(), "le semis a déjà écrit une ligne").toHaveLength(0);

    const { neuW, geschrieben } = await bootPlan();

    // La DÉCISION tire — c'est voulu, et le propriétaire ne l'a pas retirée.
    expect(neuW && neuW.tag, "la semaine courante manque bien au plan").toBe(TAG_HEUTE);
    // LES FAITS DU MONDE D'ABORD, la valeur de retour ensuite : un banc qui
    // juge d'abord ce que la fonction DIT d'elle-même ne mesure qu'elle.
    expect(await planungRepository.readWeek(TAG_HEUTE),
      "la semaine n'existe pas — la porte l'a refusée").toBeNull();
    expect(await planungRepository.listWeeks(),
      "l'index n'a pas reçu la semaine non écrite").not.toContain(TAG_HEUTE);
    // ET LE JOURNAL SE TAIT. C'est le défaut du 24.09, mesuré.
    expect(await angelegtZeilen(),
      "le Verlauf affirme une semaine que personne n'a posée").toHaveLength(0);
    expect(geschrieben, "la séquence ne peut pas dire « écrit »").toBe(false);
    // Le refus se DIT quand même — à la console, comme avant.
    expect(warnung, "le refus est devenu muet").toHaveBeenCalled();
    expect(String(warnung.mock.calls[0][0])).toContain("[plan] laufende Woche nicht angelegt");
    expect(String(warnung.mock.calls[0][1] && warnung.mock.calls[0][1].message))
      .toMatch(/Berechtigung|Rolle/);
  });

  it("rejoué — le boot suivant redemande la semaine et n'écrit toujours rien", async () => {
    setVerlaufAkteur({ name: "Lisa", rolle: "lohn", drole: "lohn" });
    await bootPlan();
    expect(await angelegtZeilen()).toHaveLength(0);

    // Deuxième ouverture de page : la semaine manque TOUJOURS, la décision
    // retire donc — c'est exactement le rejeu sans fin que la Sentinelle
    // constate. Ce qui ne doit plus se répéter, c'est la LIGNE.
    const zweiter = await bootPlan();
    expect(zweiter.neuW && zweiter.neuW.tag, "la semaine manque encore").toBe(TAG_HEUTE);
    expect(await angelegtZeilen(), "une entrée de Verlauf par chargement").toHaveLength(0);
    expect(await planungRepository.readWeek(TAG_HEUTE)).toBeNull();
  });

  it("le Mitarbeiter et le Statistiker n'écrivent pas davantage", async () => {
    for (const drole of ["mitarbeiter", "statistiker", "kraftstoff"]) {
      await weltSaen();
      setVerlaufAkteur({ name: "Quelqu'un", rolle: drole, drole });
      const { geschrieben } = await bootPlan();
      expect(await angelegtZeilen(), `« ${drole} » a laissé une ligne`).toHaveLength(0);
      expect(await planungRepository.readWeek(TAG_HEUTE),
        `« ${drole} » a franchi la porte du plan`).toBeNull();
      expect(geschrieben).toBe(false);
    }
  });
});

describe("② LE TÉMOIN POSITIF — un profil qui a le droit", () => {
  it("la semaine est posée, l'index la nomme, et la ligne part UNE fois", async () => {
    setVerlaufAkteur({ name: "Nina Kessler", rolle: "Administrator", drole: "master" });
    const { neuW, geschrieben } = await bootPlan();

    expect(neuW.tag).toBe(TAG_HEUTE);
    expect(geschrieben).toBe(true);
    expect((await planungRepository.readWeek(TAG_HEUTE)).tag,
      "la semaine est bel et bien au magasin").toBe(TAG_HEUTE);
    expect(await planungRepository.listWeeks(),
      "…et à SA place dans l'index, pas à la fin")
      .toEqual(["02.03-08.03.26", "09.03-15.03.26", "06.04-12.04.26", TAG_HEUTE]);

    const zeilen = await angelegtZeilen();
    expect(zeilen, "un fait qui a eu lieu s'écrit").toHaveLength(1);
    expect(zeilen[0].domaene).toBe("plan");
    expect(zeilen[0].ref).toBe(TAG_HEUTE);
    expect(zeilen[0].nachher).toBe(TAG_HEUTE);
    expect(zeilen[0].details.quelle, "n°158 : la ligne dit son motif")
      .toBe("laufende_woche_fehlte");
    expect(zeilen[0].akteur, "la personne, jamais le rôle (n°159)").toBe("Nina Kessler");
    expect(warnung, "rien n'a échoué : la console n'a rien à dire").not.toHaveBeenCalled();
  });

  it("rejoué — le boot suivant ne trouve plus rien à créer : JAMAIS deux", async () => {
    setVerlaufAkteur({ name: "Nina Kessler", rolle: "Administrator", drole: "master" });
    await bootPlan();
    expect(await angelegtZeilen()).toHaveLength(1);

    const zweiter = await bootPlan();
    expect(zweiter.neuW, "la semaine est là : la décision se tait").toBeNull();
    expect(zweiter.geschrieben).toBe(false);
    expect(await angelegtZeilen(), "la ligne ne se redouble pas au rechargement")
      .toHaveLength(1);
  });
});

describe("③ LE BORD QUE LE VÉRIFICATEUR A NOMMÉ — un journal muet", () => {
  it("l'écriture a réussi, le Verlauf tombe : on ne dit PAS « nicht angelegt »", async () => {
    // Le journal est mis en panne par le MAGASIN lui-même, sur sa seule clé :
    // `sSet` pose `MEM[key]=val` et ce poseur-là lève. Les deux clés du plan
    // (`plan:week:…`, `plan:index`) ne sont pas touchées — c'est donc bien le
    // cas « la semaine est posée, sa trace ne part pas ».
    let versuche = 0;
    Object.defineProperty(MEM, EVENTLOG_KEY, {
      configurable: true,
      get() { return []; },
      set() { versuche++; throw new Error("Journal stumm"); },
    });
    try {
      setVerlaufAkteur({ name: "Nina Kessler", rolle: "Administrator", drole: "master" });
      const { geschrieben } = await bootPlan();
      expect(geschrieben, "l'écriture a abouti — le journal n'est pas l'écriture").toBe(true);
      expect((await planungRepository.readWeek(TAG_HEUTE)).tag).toBe(TAG_HEUTE);
      expect(await planungRepository.listWeeks()).toContain(TAG_HEUTE);
      expect(warnung,
        "un journal muet faisait dire « laufende Woche nicht angelegt » d'une semaine posée")
        .not.toHaveBeenCalled();
      expect(versuche,
        "le journal n'a même pas été tenté : le montage ne mesure rien")
        .toBeGreaterThan(0);
    } finally {
      delete MEM[EVENTLOG_KEY];
    }
  });
});

describe("④ LA MOITIÉ DU MONDE — la semaine est posée, l'index la refuse", () => {
  it("le Verlauf se tait aussi : un demi-monde ne se raconte pas comme un monde", async () => {
    // 24.09.2026, relecture adverse — POURQUOI CE CAS EXISTE. Les six cas
    // ci-dessus restaient tous VERTS sur une version qui écrit la ligne de
    // Verlauf ENTRE les deux écritures (`writeWeek`, puis la ligne, puis
    // `writeIndex`). La promesse du module — « et seulement si les DEUX
    // écritures ont abouti » — n'était donc gardée que sur sa première
    // moitié : un futur remaniement pouvait rendre le journal menteur à
    // nouveau sans faire rougir un seul banc.
    //
    // Le refus vient du MAGASIN, sur la seule clé `plan:index` : `sSet` pose
    // `MEM[key]=val` et ce poseur-là lève — c'est la forme exacte que prend
    // une collision CAS ou un refus ferme du serveur (src/lib/storage.js,
    // « le refus définitif est ANNONCÉ »). `plan:week:…` n'est pas touchée :
    // la semaine est donc BEL ET BIEN écrite, et c'est tout le sujet.
    //
    // CE QUE CE CAS ACTE, et qu'il faut lire en face : une écriture RÉELLE
    // (`plan:week:…`) ne laisse alors aucune trace au Verlauf. C'est le prix
    // assumé du correctif, et il se tient parce qu'une semaine que
    // `plan:index` ignore n'existe pas pour l'app — `ordneNachIndex` range
    // PAR l'index et ne la rendra jamais. L'échec, lui, se dit à la console.
    const gesaet = MEM["plan:index"];
    let versuche = 0;
    Object.defineProperty(MEM, "plan:index", {
      configurable: true,
      get() { return gesaet; },
      set() { versuche++; throw new Error("plan:index abgelehnt"); },
    });
    try {
      setVerlaufAkteur({ name: "Nina Kessler", rolle: "Administrator", drole: "master" });
      const { geschrieben } = await bootPlan();
      expect(versuche, "l'index n'a pas été tenté : le montage ne mesure rien")
        .toBeGreaterThan(0);
      // LA MOITIÉ ÉCRITE : la semaine est au magasin…
      expect((await planungRepository.readWeek(TAG_HEUTE)).tag,
        "la première écriture devait aboutir — sinon ce cas mesure autre chose")
        .toBe(TAG_HEUTE);
      // …et l'index, lui, ne la nomme pas.
      expect(await planungRepository.listWeeks(),
        "l'index a été refusé").not.toContain(TAG_HEUTE);
      // ET LE JOURNAL SE TAIT.
      expect(await angelegtZeilen(),
        "le Verlauf affirme une semaine que l'index n'a jamais reçue").toHaveLength(0);
      expect(geschrieben, "la séquence ne peut pas dire « écrit »").toBe(false);
      expect(warnung, "le refus de l'index est devenu muet").toHaveBeenCalled();
    } finally {
      delete MEM["plan:index"];
    }
  });
});
