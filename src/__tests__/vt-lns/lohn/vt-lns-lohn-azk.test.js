// ============================================================
//  VT-LNS · LOHN ① — LE COMPTE-TEMPS SUR DEUX MOIS (cahier §7)
//
//  « Septembre : AZK Vormonat +4,0 / −2,0 / +6,0 ; pendant le mois Aufbau,
//    Abbau, calcul NEU. Octobre : le NEU septembre doit automatiquement
//    devenir Vormonat octobre. Puis sur NW02 on saisit volontairement une
//    valeur manuelle. On vérifie que la valeur manuelle prend le dessus. Puis
//    on efface le manuel. On doit revenir à la chaîne automatique. »
//
//  Et la règle que le cahier ne dit pas : n°143 — deux Nachweise, DEUX
//  chaînes AZK, chacune avec sa mémoire (`azkMerkKey`). Le compte du bureau
//  ne connaît AUCUN Einsatz et ne se juge que contre SON Soll ; le compte du
//  chantier ignore les jours de bureau. Décision 29 les tient séparés jusque
//  dans leur clôture.
//
//  LE TEMPS SE PILOTE. `laufenderMonat()` (abschluss/repository.js) lit
//  `new Date()` : fermer septembre demande d'y être — l'horloge est posée au
//  02.10.2026, honnêtement, jamais contournée.
//
//  L'UNIQUE ÉCRITURE DIRECTE, ET POURQUOI : `state:nachweis`. Le Vormonat AZK
//  saisi À LA MAIN vit dans le sidecar de l'écran Nachweis (`NachweisTab.jsx`,
//  `NACHWEIS_KEY`), qui n'a pas de repository ; `azkMerkSchreiben`
//  (lohn/nachweis.js) est la LOGIQUE PURE qui décide de l'entrée — on la
//  traverse, et on dépose ce qu'elle rend, exactement comme l'écran. C'est la
//  même écriture nommée que `welt.js` ; il n'y en a pas d'autre ici.
// ============================================================
import "../../_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sSet, sGet } from "../../../lib/storage.js";
import { azkMerkKey, azkMerkSchreiben, azkVormonatAuto, azkJournalFuer,
  nachweisMonat, ohneEigenenSollFuer } from "../../../modules/lohn/nachweis.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { AKTEURE, alsAkteur } from "../welt/welt.js";
import { ORAKEL, ORAKEL_LOHN, MONATE, D, E2, DATENSATZ, NACHWEIS_KEY,
  weltAufbauen, quellenLesen, maVonQ, kategorienVonFuer, bueroSollMonat } from "./bank.js";

let Q = null;

/** La chaîne AZK d'un homme, telle que l'écran Nachweis la lit : le Vormonat
 *  vient de `azkVormonatAuto` (main d'abord, chaîne ensuite), le mois de
 *  `nachweisMonat`. Une seule autorité, deux appels — ceux de `NachweisTab`. */
function azkVon(maId, monat, bereich) {
  const ma = maVonQ(Q, maId);
  const soll = bereich === "buero" ? bueroSollMonat(Q, maId) : null;
  const kategorienVon = kategorienVonFuer(Q, maId, bereich);
  const vormonat = azkVormonatAuto({ monat, name: ma.name, sd: Q.sd, ist: Q.ist,
    einsaetze: Q.einsaetze, kategorienVon, merk: Q.merk, maId,
    bereich, sollStunden: soll });
  const nw = nachweisMonat({ monat, name: ma.name, sd: Q.sd,
    einsaetze: bereich === "buero" ? [] : Q.einsaetze,
    kategorien: kategorienVon(monat), azkVormonat: vormonat, ist: Q.ist,
    sollStunden: soll, ohneEigenenSoll: ohneEigenenSollFuer(bereich, soll) });
  return { vormonat, ...nw.azk };
}

/** La saisie manuelle du Vormonat, par la logique pure de l'écran. */
async function vormonatSetzen(maId, monat, bereich, eingabe) {
  const key = azkMerkKey(maId, monat, bereich);
  const merk = await sGet(NACHWEIS_KEY, {});
  const autoWert = azkVormonatAuto({ monat, name: maVonQ(Q, maId).name, sd: Q.sd,
    ist: Q.ist, einsaetze: Q.einsaetze, kategorienVon: kategorienVonFuer(Q, maId, bereich),
    merk, maId, bereich, sollStunden: bereich === "buero" ? bueroSollMonat(Q, maId) : null });
  const r = azkMerkSchreiben({ merk, key, eingabe, autoWert,
    akteur: AKTEURE.lohn.name, datum: "2026-11-01" });
  await sSet(NACHWEIS_KEY, r.merk);
  Q.merk = await sGet(NACHWEIS_KEY, {});
  return r;
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  await weltAufbauen("2026-10-31");
  Q = await quellenLesen();
  // Le compte du BUREAU n'a de référence que par SES Konditionen (n°63) :
  // sans elles `ohneEigenenSollFuer` le déclare sans repère et il ne bouge
  // pas. On les pose PAR LA PORTE du bureau, sous le nom de la paie.
  await alsAkteur(AKTEURE.lohn, async () => {
    for (const m of DATENSATZ.mitarbeiter) {
      await bueroRepository.konditionSetzen(m.id,
        { modus: "stunden", stundenMonat: ORAKEL_LOHN.azk_buero.sollStundenMonat },
        AKTEURE.lohn.name, "2026-09");
    }
  });
  Q.bkonfig = await bueroRepository.konfigListe();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① SEPTEMBRE — le Vormonat saisi, l'Aufbau, l'Abbau, le NEU
// ============================================================
describe("① AZK · septembre part du Vormonat saisi et rend son NEU", () => {
  it("le Vormonat de septembre est celui du cahier : +4,0 / −2,0 / +6,0", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const a = azkVon(m.id, "2026-09", "baustelle");
      expect(a.vormonat, `${m.name} : le solde repris de l'ancien système`)
        .toBe(m.azkVormonat["2026-09"]);
      expect(a.vormonat).toBe(ORAKEL.azk[m.id.toUpperCase()]["2026-09"].vormonat);
    }
  });

  it("Soll, Ist, Aufbau, Abbau et NEU tombent sur l'oracle — au centième d'heure", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const o = ORAKEL.azk[m.id.toUpperCase()]["2026-09"];
      const a = azkVon(m.id, "2026-09", "baustelle");
      expect(a.soll, `${m.name} soll (contrat ${m.vertrag})`).toBe(o.soll);
      expect(E2(a.ist), `${m.name} ist`).toBe(o.ist);
      expect(E2(a.aufbau), `${m.name} aufbau`).toBe(o.aufbau);
      expect(E2(a.abbau), `${m.name} abbau`).toBe(o.abbau);
      expect(E2(a.neu), `${m.name} neu`).toBe(o.neu);
      // La ligne du template : NEU = Vormonat + Aufbau − Abbau.
      expect(E2(a.neu)).toBe(E2(a.vormonat + a.aufbau - a.abbau));
    }
  });

  it("le mois porte les DEUX sens : NW02 part d'un solde NÉGATIF et le comble", () => {
    const a = azkVon("nw02", "2026-09", "baustelle");
    expect(a.vormonat, "−2,0 h dues au départ").toBeLessThan(0);
    expect(a.aufbau, "…et 32 h faites au-dessus du contrat").toBe(32);
    expect(a.neu, "le compte repasse au-dessus de zéro").toBe(30);
    expect(a.unterdeckung, "aucun découvert à signaler").toBe(false);
  });

  it("le journal AZK nomme le mouvement du mois ET la reprise manuelle", () => {
    const journal = azkJournalFuer({ name: maVonQ(Q, "nw01").name, sd: Q.sd,
      einsaetze: Q.einsaetze, ist: Q.ist, kategorienVon: kategorienVonFuer(Q, "nw01", "baustelle"),
      merk: Q.merk, maId: "nw01", bisMonat: "2026-09", bereich: "baustelle" });
    const korr = journal.find((z) => z.art === "korrektur" && z.monat === "2026-09");
    expect(korr, "le +4,0 h repris de l'ancien système est un MOUVEMENT").toBeTruthy();
    expect(korr.danach).toBe(4);
    expect(korr.autor).toBe(AKTEURE.lohn.name);
    const auf = journal.find((z) => z.art === "aufbau" && z.monat === "2026-09");
    expect(auf.stunden).toBe(15);
    expect(auf.davor).toBe(4);
    expect(auf.danach).toBe(19);
    expect(auf.autor).toBe("System (berechnet)");
  });
});

// ============================================================
//  ② OCTOBRE — le NEU de septembre EST le Vormonat d'octobre
// ============================================================
describe("② AZK · octobre hérite du NEU de septembre, septembre une fois clos", () => {
  it("septembre se ferme à l'horloge du 02.10.2026, sous un profil habilité", async () => {
    vi.setSystemTime(D("2026-10-02"));
    const rec = await alsAkteur(AKTEURE.lohn, () => abschlussRepository.schliessen({
      monat: "2026-09", akteur: AKTEURE.lohn.name, rolle: "lohn" }));
    expect(rec.status).toBe("geschlossen");
    expect(rec.geschlossenVon).toBe(AKTEURE.lohn.name);
    expect(await abschlussRepository.istGeschlossen("2026-09")).toBe(true);
  });

  it("le Vormonat d'octobre EST le NEU de septembre — pour les trois, sans une saisie", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const sept = azkVon(m.id, "2026-09", "baustelle");
      const okt = azkVon(m.id, "2026-10", "baustelle");
      expect(E2(okt.vormonat), `${m.name} : le report d'un mois à l'autre`).toBe(E2(sept.neu));
      const o = ORAKEL.azk[m.id.toUpperCase()]["2026-10"];
      expect(E2(okt.vormonat)).toBe(o.vormonat);
      expect(E2(okt.ist), `${m.name} ist octobre`).toBe(o.ist);
      expect(E2(okt.aufbau), `${m.name} aufbau octobre`).toBe(o.aufbau);
      expect(E2(okt.neu), `${m.name} neu octobre`).toBe(o.neu);
    }
  });

  it("le mois clos ne fige PAS le compte — il continue de se lire, il ne se réécrit pas", () => {
    // Le compte d'octobre se calcule sur un septembre CLOS : la photo arrête
    // les chiffres du mois, elle n'interrompt pas la chaîne qui les traverse.
    const okt = azkVon("nw03", "2026-10", "baustelle");
    // B-05 (K1E-16, 31.10.2026) : septembre/octobre sont avant le Stichtag UP (01.11.2026) — ancienne règle, UP payée et créditée.
    // 06.11.2026 · AUDIT L-B1 (décision A 20261106T205849Z-A-B-7h5o) : les 8 h de Krank NON payé de NW03 (Teilzeit, 182,5 h payées ≫ Soll 100) ne créent plus d'Aufbau — Ist 09 190,5 → 182,5, NEU 09 96,5 → 88,5, NEU 10 187,19 → 179,19.
    expect(E2(okt.vormonat)).toBe(88.5);
    expect(E2(okt.neu)).toBe(179.19);
  });
});

// ============================================================
//  ③ LA MAIN PRIME, ET SE RETIRE (n°228)
// ============================================================
describe("③ AZK · la valeur manuelle prime sur la chaîne, et l'effacement la rend", () => {
  it("avant la saisie, NW02 lit la chaîne : 30,0 h héritées de septembre", () => {
    expect(E2(azkVon("nw02", "2026-10", "baustelle").vormonat))
      .toBe(ORAKEL_LOHN.azk_hand.auto_davor);
  });

  it("la valeur saisie PREND LE DESSUS — et le mois se recalcule sur elle", async () => {
    const r = await vormonatSetzen("nw02", "2026-10", "baustelle",
      String(ORAKEL_LOHN.azk_hand.wert));
    expect(r.zurueck, "poser n'est pas retirer").toBe(false);
    expect(r.ereignis, "la trace dit d'où l'on vient et où l'on va")
      .toEqual(ORAKEL_LOHN.azk_hand.ereignis_hin);
    const eintrag = Q.merk[azkMerkKey("nw02", "2026-10", "baustelle")];
    expect(eintrag.azkVormonat).toBe(ORAKEL_LOHN.azk_hand.wert);
    expect(eintrag.autor, "un geste porte un nom (n°159)").toBe(AKTEURE.lohn.name);
    expect(eintrag.grund).toBe("AZK Vormonat von Hand gesetzt");
    const a = azkVon("nw02", "2026-10", "baustelle");
    expect(a.vormonat).toBe(ORAKEL_LOHN.azk_hand.wert);
    expect(E2(a.neu), "le NEU suit la main, pas la chaîne")
      .toBe(E2(ORAKEL_LOHN.azk_hand.wert + a.aufbau - a.abbau));
    expect(E2(a.neu)).not.toBe(ORAKEL.azk.NW02["2026-10"].neu);
  });

  it("la main de NW02 ne déplace NI son septembre NI le compte des deux autres", () => {
    expect(E2(azkVon("nw02", "2026-09", "baustelle").neu),
      "le mois d'avant reste ce qu'il était").toBe(30);
    for (const id of ["nw01", "nw03"]) {
      expect(E2(azkVon(id, "2026-10", "baustelle").vormonat), `${id} : rien n'a bougé`)
        .toBe(ORAKEL.azk[id.toUpperCase()]["2026-10"].vormonat);
    }
  });

  it("le journal AZK inscrit la correction comme un MOUVEMENT daté et motivé", () => {
    const journal = azkJournalFuer({ name: maVonQ(Q, "nw02").name, sd: Q.sd,
      einsaetze: Q.einsaetze, ist: Q.ist, kategorienVon: kategorienVonFuer(Q, "nw02", "baustelle"),
      merk: Q.merk, maId: "nw02", bisMonat: "2026-10", bereich: "baustelle" });
    const korr = journal.find((z) => z.art === "korrektur" && z.monat === "2026-10");
    expect(korr, "la reprise doit se voir au journal (Bloc 12)").toBeTruthy();
    expect(korr.davor).toBe(30);
    expect(korr.danach).toBe(12.5);
    expect(korr.richtung).toBe("−");
    expect(korr.stunden).toBe(17.5);
    expect(korr.autor).toBe(AKTEURE.lohn.name);
    expect(korr.datum).toBe("2026-11-01");
  });

  it("le champ VIDÉ retire la correction : la chaîne automatique reprend la main", async () => {
    const r = await vormonatSetzen("nw02", "2026-10", "baustelle", "");
    expect(r.zurueck, "vider EST le geste de retrait (n°228)").toBe(true);
    expect(r.ereignis).toEqual(ORAKEL_LOHN.azk_hand.ereignis_zurueck);
    expect(Q.merk[azkMerkKey("nw02", "2026-10", "baustelle")],
      "le mémo part — il ne reste pas un 0 déguisé").toBeUndefined();
    expect(E2(azkVon("nw02", "2026-10", "baustelle").vormonat))
      .toBe(ORAKEL_LOHN.azk_hand.auto_danach);
    expect(E2(azkVon("nw02", "2026-10", "baustelle").neu))
      .toBe(ORAKEL.azk.NW02["2026-10"].neu);
  });

  it("un 0 TAPÉ reste un 0 VOULU — il ne se confond pas avec le champ vide", async () => {
    const r = await vormonatSetzen("nw02", "2026-10", "baustelle", "0");
    expect(r.zurueck).toBe(false);
    expect(Q.merk[azkMerkKey("nw02", "2026-10", "baustelle")].azkVormonat).toBe(0);
    expect(azkVon("nw02", "2026-10", "baustelle").vormonat).toBe(0);
    // …et il se retire comme les autres.
    await vormonatSetzen("nw02", "2026-10", "baustelle", "");
    expect(E2(azkVon("nw02", "2026-10", "baustelle").vormonat)).toBe(30);
  });
});

// ============================================================
//  ④ DEUX CHAÎNES, DEUX MÉMOIRES (n°143 · décision 29)
// ============================================================
describe("④ AZK · le chantier et le bureau tiennent deux comptes qui ne se touchent pas", () => {
  it("les deux mémoires portent des clefs différentes", () => {
    expect(azkMerkKey("nw01", "2026-10", "baustelle")).toBe("nw01|2026-10");
    expect(azkMerkKey("nw01", "2026-10", "buero")).toBe("nw01|buero|2026-10");
  });

  it("le compte du BUREAU se juge contre SES Konditionen, jamais contre le contrat", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of MONATE) {
        const o = ORAKEL_LOHN.azk_buero[m.id.toUpperCase()][monat];
        const a = azkVon(m.id, monat, "buero");
        expect(a.soll, `${m.name} ${monat} : le Soll du bureau`).toBe(o.soll);
        expect(a.soll, "…et surtout pas les 168/100 h du chantier")
          .not.toBe(ORAKEL.azk[m.id.toUpperCase()][monat].soll);
        expect(E2(a.ist), `${m.name} ${monat} ist`).toBe(o.ist);
        expect(E2(a.vormonat), `${m.name} ${monat} vormonat`).toBe(o.vormonat);
        expect(E2(a.aufbau), `${m.name} ${monat} aufbau`).toBe(o.aufbau);
        expect(E2(a.neu), `${m.name} ${monat} neu`).toBe(o.neu);
      }
      // La chaîne du bureau se referme aussi d'un mois à l'autre.
      expect(E2(azkVon(m.id, "2026-09", "buero").neu))
        .toBe(E2(azkVon(m.id, "2026-10", "buero").vormonat));
    }
  });

  it("une main posée sur le compte du BUREAU ne déplace pas celui du chantier", async () => {
    const avantChantier = azkVon("nw01", "2026-10", "baustelle");
    await vormonatSetzen("nw01", "2026-10", "buero", "40");
    expect(azkVon("nw01", "2026-10", "buero").vormonat, "le bureau suit la main").toBe(40);
    expect(E2(azkVon("nw01", "2026-10", "baustelle").vormonat),
      "le chantier, lui, n'a rien senti").toBe(E2(avantChantier.vormonat));
    expect(E2(azkVon("nw01", "2026-10", "baustelle").neu)).toBe(E2(avantChantier.neu));
    await vormonatSetzen("nw01", "2026-10", "buero", "");
    expect(E2(azkVon("nw01", "2026-10", "buero").vormonat),
      "et le retrait rend la chaîne du bureau à elle-même").toBe(2);
  });

  it("le compte du bureau ignore les Einsätze, celui du chantier ignore les jours de bureau", () => {
    // NW03 : 190,5 h de chantier en septembre, 8 h de bureau — deux Ist, et
    // aucune heure n'est comptée deux fois.
    // B-05 (K1E-16, 31.10.2026) : septembre/octobre sont avant le Stichtag UP (01.11.2026) — ancienne règle, UP payée et créditée.
    // 06.11.2026 · AUDIT L-B1 (décision A 20261106T205849Z-A-B-7h5o) : les 8 h de Krank NON payé de NW03 (Teilzeit, 182,5 h payées ≫ Soll 100) ne créent plus d'Aufbau — Ist 09 190,5 → 182,5, NEU 09 96,5 → 88,5, NEU 10 187,19 → 179,19.
    expect(E2(azkVon("nw03", "2026-09", "baustelle").ist)).toBe(182.5);
    expect(E2(azkVon("nw03", "2026-09", "buero").ist)).toBe(8);
    const jChantier = azkJournalFuer({ name: maVonQ(Q, "nw03").name, sd: Q.sd,
      einsaetze: Q.einsaetze, ist: Q.ist, kategorienVon: kategorienVonFuer(Q, "nw03", "baustelle"),
      merk: Q.merk, maId: "nw03", bisMonat: "2026-10", bereich: "baustelle" });
    const jBuero = azkJournalFuer({ name: maVonQ(Q, "nw03").name, sd: Q.sd,
      einsaetze: Q.einsaetze, ist: Q.ist, kategorienVon: kategorienVonFuer(Q, "nw03", "buero"),
      merk: Q.merk, maId: "nw03", bisMonat: "2026-10", bereich: "buero",
      sollStunden: bueroSollMonat(Q, "nw03") });
    const derniers = (j) => j.filter((z) => z.monat === "2026-10" && z.art !== "korrektur");
    expect(derniers(jChantier)[0].danach).toBe(179.19);
    expect(derniers(jBuero)[0].danach, "deux journaux, deux soldes").toBe(8);
  });
});
