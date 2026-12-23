// ============================================================
//  22.08 · DÉFAUT n°332 — « FÜHRERSCHEIN FEHLT » ET « FÜHRERSCHEIN
//  ABGELAUFEN » SORTAIENT PAR LA MÊME PORTE, ET CETTE PORTE SE TAISAIT
//  JUSQU'À CE QUE LE GESTE SOIT FAIT.
//
//  MESURÉ À L'ÉCRAN (production, josan-cockpit.de, chunk `index-Q3qZkP4m.js`,
//  profil 🚐 Fuhrpark, 22.08.2026) en jouant le TEST 71, dont l'énoncé dit :
//  « Teste le permis dans ses quatre états : absent · valide · bientôt
//  expiré · expiré. Vérifie que ABSENT ET EXPIRÉ NE SONT PAS TRAITÉS PAREIL :
//  l'expiré est un fait établi (refus), l'absent est une lacune de dossier
//  (dit, avec l'endroit où compléter). »
//
//  Terrain : véhicule `P-TEST71-FZ` (TÜV 2027-06-30, donc aucune Sperre TÜV),
//  écran « Auto ↔ Mitarbeiter », `<select>` « AKTUELLER FAHRER (SOFORT) ».
//
//    absent   (T14-MA-C, aucune entrée)      → toast `.toast err` :
//      « Zuordnung gesperrt: Führerschein fehlt — Führerschein zuerst im
//        Fuhrpark erfassen/prüfen. »
//    expiré   (T4-MA-STORNO, 2026-07-31)     → toast `.toast err` :
//      « Zuordnung gesperrt: Führerschein abgelaufen — Führerschein zuerst im
//        Fuhrpark erfassen/prüfen. »
//
//  La même phrase à trois mots près. Même préfixe « gesperrt », même queue.
//  Aucun des deux ne nomme l'homme ; le périmé ne dit pas depuis quand ; et
//  le `<select>` offrait ses 70 options — les 69 salariés — SANS UN SEUL
//  marqueur : 0 option mentionnait le permis (mesuré au DOM).
//
//  FAMILLE (ii) — une valeur que personne ne lit. `fuehrerscheinStatus` est
//  juste, calculée, et rendue par DEUX autres surfaces du même module : le
//  tableau `FÜHRERSCHEIN-DATENBANK` (chip vert/orange/rouge) et la feuille
//  `FahrzeugProtokollSheet`, qui l'annonce dès qu'on nomme l'homme
//  (« 🪪 Führerschein: Führerschein abgelaufen — Übernahme nicht möglich »,
//  relevé au DOM ce tick). La carte de Zuordnung — l'écran que l'énoncé
//  désigne — ne la lisait nulle part.
//
//  LA DOCTRINE N'EST PAS INVENTÉE ICI : elle est déjà écrite, motivée, et en
//  production dans `fahrgemeinschaft/logic.js#fuehrerscheinPruefen` —
//  « abgelaufen → on SAIT que le permis n'est plus valable : c'est un fait,
//  on refuse ; fehlt → on ne sait RIEN : le dossier est incomplet. On le DIT
//  […] on ne condamne pas ». Le Fuhrpark, lui, refuse LES DEUX, et cela ne
//  change pas : décision de Proprietaire du 07.08 (JOSAN-P1-033), inscrite dans
//  `repository.js`. Ce qui change est ce que la porte DIT, et QUAND.
//  La divergence entre les deux modules est portée à `FRAGEN-PROPRIETAIRE.md` Q16
//  (numérotée Q10 jusqu'au 26.08 — collision, defaut n°340) et n'est tranchée
//  par personne d'autre que lui.
//
//  ATTENDUS : dérivés de l'énoncé du TEST 71 et du Wortlaut 23.07 (1)
//  (« contrôle avant Zuordnung d'un véhicule »), jamais recopiés de
//  l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";

// 16.09.2026 — CE BANC VIVAIT SUR DEUX HORLOGES : `AUJ` (22.08.2026) pour les
// fonctions pures, et l'horloge RÉELLE pour le dépôt (`zuordnen` lit
// `new Date()`). Tant que le vrai jour restait avant le 15.09, les deux se
// taisaient ; au 16.09 le permis « 2026-09-15 = dans 24 jours » était expiré
// depuis la veille et ⑪ tombait. Une seule horloge désormais, celle d'`AUJ`,
// pour tout le fichier. Seule `Date` est figée : les minuteries restent réelles.
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-08-22T09:00:00")); });
afterAll(() => { vi.useRealTimers(); });
import {
  fuehrerscheinStatus, fuehrerscheinSperre, fuehrerscheinSperrText, fahrerOptionLabel,
} from "../logic.js";
// KETTE amont/aval — le VRAI dépôt Fuhrpark : c'est lui qui garde les permis
// et lui qui tient les trois portes (Zuordnung, période, remise des clés).
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
// KETTE latérale — le VRAI module voisin qui lit le MÊME fait, et qui porte
// depuis le n°151 la doctrine « fehlt ≠ abgelaufen ».
import { fuehrerscheinPruefen } from "../../fahrgemeinschaft/logic.js";

const AUJ = new Date("2026-08-22T09:00:00");
const MA_ID = "74mhuf0";
const MA_NOM = "T4-MA-STORNO";
const OU_COMPLETER = "In der Akte ist keiner eingetragen. Fuhrpark oder Geschäftsführung können ihn im Fuhrpark unter „Führerscheine“ eintragen, danach geht es weiter.";
const FAIT_ETABLI = "Fahren ist nicht erlaubt — erst den neuen Führerschein eintragen.";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : les quatre états, et la séparation des deux refus.
// ════════════════════════════════════════════════════════════
describe("n°332 · UNIT — les quatre états du permis, un par un", () => {
  it("① ABSENT — aucune entrée : lacune de dossier, et l'endroit où compléter est nommé", () => {
    const st = fuehrerscheinStatus(undefined, AUJ);
    expect(st.status).toBe("fehlt");
    expect(st.fahrbereit).toBe(false);
    const sp = fuehrerscheinSperre(st);
    expect(sp.art).toBe("fehlt");
    expect(sp.grund).toBe("Kein Führerschein erfasst");
    expect(sp.hinweis).toBe(OU_COMPLETER);
    expect(sp.hinweis, "l'énoncé exige l'ENDROIT où compléter").toContain("Führerscheine");
  });

  it("② VALIDE — 2028-12-31 : rien à dire, la porte ne se ferme pas", () => {
    const st = fuehrerscheinStatus({ nummer: "P-TEST17-FS-0001", klasse: "B", gueltigBis: "2028-12-31" }, AUJ);
    expect(st.status).toBe("gueltig");
    expect(st.fahrbereit).toBe(true);
    expect(fuehrerscheinSperre(st)).toBeNull();
  });

  it("③ BIENTÔT EXPIRÉ — 2026-09-15 = dans 24 jours : orange, et la porte reste ouverte", () => {
    const st = fuehrerscheinStatus({ nummer: "P-TEST17-FS-0001", gueltigBis: "2026-09-15" }, AUJ);
    expect(st.status).toBe("laeuft_ab");
    expect(st.tage, "22.08 → 15.09 : 9 jours d'août + 15 de septembre").toBe(24);
    expect(st.farbe).toBe("orange");
    expect(st.fahrbereit).toBe(true);
    expect(fuehrerscheinSperre(st), "un permis encore valable ne ferme rien").toBeNull();
  });

  it("④ EXPIRÉ — 2026-07-31 : fait établi, refus, et la date est citée", () => {
    const fs = { nummer: "P-TEST17-FS-0001", gueltigBis: "2026-07-31" };
    const st = fuehrerscheinStatus(fs, AUJ);
    expect(st.status).toBe("abgelaufen");
    expect(st.tage).toBe(-22);
    expect(st.fahrbereit).toBe(false);
    const sp = fuehrerscheinSperre(st);
    expect(sp.art).toBe("abgelaufen");
    expect(sp.grund).toBe("Führerschein abgelaufen");
    expect(sp.hinweis).toBe(FAIT_ETABLI);
    // RESSERRÉ le 05.09.2026 — DÉCISION DE PROPRIETAIRE n°26c-date (ENTSCHEIDUNGEN-26
    // §C) : « la maison partout, SAUF LA DATE EN CLAIR — `fuehrerscheinSperrText`
    // dit “abgelaufen seit 30.06.2026” (quatre portes) ». Ce banc épinglait la
    // forme MACHINE « (2026-07-31) » ; il épingle maintenant celle que l'homme
    // lit. La clause qu'il défend — « la date est citée, pas seulement l'état »
    // — n'est pas desserrée d'un cran : elle gagne l'interdit de l'ISO.
    expect(fuehrerscheinSperrText(fs, MA_NOM, AUJ),
      "la date du document périmé est citée EN CLAIR, pas seulement son état")
      .toContain("seit 31.07.2026");
    expect(fuehrerscheinSperrText(fs, MA_NOM, AUJ),
      "et plus jamais en ISO (n°26c-date)").not.toContain("2026-07-31");
  });

  it("⑤ LE CŒUR DE L'ÉNONCÉ — absent et expiré ne disent PAS la même chose", () => {
    const absent = fuehrerscheinSperre(fuehrerscheinStatus(undefined, AUJ));
    const expire = fuehrerscheinSperre(fuehrerscheinStatus({ nummer: "X", gueltigBis: "2026-07-31" }, AUJ));
    expect(absent.art).not.toBe(expire.art);
    expect(absent.grund).not.toBe(expire.grund);
    expect(absent.hinweis).not.toBe(expire.hinweis);
    // et chacun dit ce que l'énoncé lui demande de dire
    expect(absent.hinweis).toMatch(/Akte/);          // lacune de dossier
    expect(expire.hinweis).toMatch(/nicht erlaubt/); // fait établi
  });

  it("⑥ LA LIGNE COMPLÈTE NOMME L'HOMME, ET LE PÉRIMÉ DIT DEPUIS QUAND", () => {
    expect(fuehrerscheinSperrText(undefined, MA_NOM, AUJ))
      .toBe(`${MA_NOM} · Kein Führerschein erfasst — ${OU_COMPLETER}`);
    // RESSERRÉ 05.09.2026 (n°26c-date) : la ligne complète, mot pour mot, dans
    // la forme que Proprietaire a tranchée — « <Nom> · Führerschein abgelaufen seit
    // <JJ.MM.AAAA> — <où compléter> ».
    expect(fuehrerscheinSperrText({ nummer: "X", gueltigBis: "2026-07-31" }, MA_NOM, AUJ))
      .toBe(`${MA_NOM} · Führerschein abgelaufen seit 31.07.2026 — ${FAIT_ETABLI}`);
    expect(fuehrerscheinSperrText({ nummer: "X", gueltigBis: "2028-12-31" }, MA_NOM, AUJ))
      .toBeNull();
  });

  it("⑦ LE CHOIX SE LIT AVANT LE GESTE — les 4 états dans le libellé de l'option", () => {
    const F = (g) => fuehrerscheinStatus(g === null ? undefined : { nummer: "X", gueltigBis: g }, AUJ);
    expect(fahrerOptionLabel(MA_NOM, F("2028-12-31"))).toBe(MA_NOM);
    expect(fahrerOptionLabel(MA_NOM, F("2026-09-15"))).toBe(`⏳ ${MA_NOM} — läuft in 24 Tagen ab`);
    expect(fahrerOptionLabel(MA_NOM, F("2026-07-31"))).toBe(`⛔ ${MA_NOM} — Führerschein abgelaufen`);
    expect(fahrerOptionLabel(MA_NOM, F(null))).toBe(`⛔ ${MA_NOM} — Kein Führerschein erfasst`);
  });

  // LE PIÈGE, MESURÉ À L'ÉCRAN PUIS ÉPINGLÉ ICI. Le premier jet du correctif
  // composait la date depuis le STATUT ; en production le refus est sorti
  // SANS sa date, là où le dépôt la citait. Le statut ne porte pas la date :
  // toute surface qui veut la citer doit lire la FICHE.
  it("⑧′ le STATUT ne porte pas la date — seule la FICHE la porte", () => {
    const akte = { nummer: "X", gueltigBis: "2026-07-31" };
    const st = fuehrerscheinStatus(akte, AUJ);
    expect(st.gueltigBis, "lire la date ici rend `undefined`").toBeUndefined();
    expect(st.tage).toBe(-22);
    // RESSERRÉ 05.09.2026 (n°26c-date) — la fiche porte toujours la date ; ce
    // qui change est la FORME qu'elle prend en sortant.
    expect(fuehrerscheinSperrText(akte, MA_NOM, AUJ)).toContain("seit 31.07.2026");
    // et la fonction refuse de mentir si on lui passe le statut par erreur :
    // sans `nummer`, un statut ressemble à un dossier vide, jamais à un périmé
    expect(fuehrerscheinSperrText(st, MA_NOM, AUJ)).toContain("Kein Führerschein erfasst");
  });

  it("⑧ le libellé traduit ses parties FIXES et laisse le nom intact", () => {
    const st = fuehrerscheinStatus(undefined, AUJ);
    const t = (s) => (s === "Kein Führerschein erfasst" ? "Aucun permis enregistré" : s);
    expect(fahrerOptionLabel("Hans Müller", st, t)).toBe("⛔ Hans Müller — Aucun permis enregistré");
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : les VRAIS modules voisins, dans les deux sens.
//    amont : la carte de Zuordnung → le dépôt (les trois portes refusent)
//    aval  : le dépôt Fuhrpark     → la Fahrgemeinschaft (même doctrine)
// ════════════════════════════════════════════════════════════
describe("n°332 · KETTE — de l'écran de Zuordnung aux modules qui lisent le même fait", () => {
  const poseVehicule = () => fuhrparkRepository.speichern(
    { kennzeichen: "P-TEST71-FZ", name: "TEST71 Fuehrerschein", typ: "auto",
      status: "verfuegbar", tuevBis: "2027-06-30" });
  const posePermis = (gueltigBis) => fuhrparkRepository.fuehrerscheinSetzen(MA_ID,
    { nummer: "P-TEST17-FS-0001", klasse: "B", gueltigBis });

  it("⑨ AMONT · ABSENT — la Zuordnung immédiate refuse, nomme l'homme et l'endroit", async () => {
    const fz = await poseVehicule();
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: "qj97n7h",
      mitarbeiterName: "T14-MA-C", akteur: "Fuhrpark-Manager" }))
      .rejects.toThrow(`T14-MA-C · Kein Führerschein erfasst — ${OU_COMPLETER}`);
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((x) => x.id === fz.id).mitarbeiterId,
      "le refus n'écrit rien").toBeNull();
    expect(S.zuordnungen.filter((z) => z.fahrzeugId === fz.id)).toHaveLength(0);
  });

  it("⑩ AMONT · EXPIRÉ — même porte, AUTRE phrase, et la date y est", async () => {
    const fz = await poseVehicule();
    await posePermis("2026-07-31");
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: MA_ID,
      mitarbeiterName: MA_NOM, akteur: "Fuhrpark-Manager" }))
      // RESSERRÉ 05.09.2026 (n°26c-date) : le refus de la PORTE, lu tel quel
      // dans le toast, cite sa date en clair.
      .rejects.toThrow(`${MA_NOM} · Führerschein abgelaufen seit 31.07.2026 — ${FAIT_ETABLI}`);
  });

  it("⑪ AMONT · VALIDE puis BIENTÔT EXPIRÉ — les deux passent, et la voiture change de main", async () => {
    const fz = await poseVehicule();
    await posePermis("2028-12-31");
    await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: MA_ID,
      mitarbeiterName: MA_NOM, akteur: "Fuhrpark-Manager" });
    let S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((x) => x.id === fz.id).mitarbeiterId).toBe(MA_ID);

    await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: null,
      mitarbeiterName: null, akteur: "Fuhrpark-Manager" });
    await posePermis("2026-09-15");
    await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: MA_ID,
      mitarbeiterName: MA_NOM, akteur: "Fuhrpark-Manager" });
    S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((x) => x.id === fz.id).mitarbeiterId,
      "un permis qui expire dans 24 jours reste un permis").toBe(MA_ID);
  });

  it("⑫ AMONT · RETIRER reste toujours permis, même permis périmé (décision 07.08)", async () => {
    const fz = await poseVehicule();
    await posePermis("2028-12-31");
    await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: MA_ID,
      mitarbeiterName: MA_NOM, akteur: "Fuhrpark-Manager" });
    await posePermis("2026-07-31");
    await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: null,
      mitarbeiterName: null, akteur: "Fuhrpark-Manager" });
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((x) => x.id === fz.id).mitarbeiterId).toBeNull();
  });

  it("⑬ AMONT · LA PORTE PAR PÉRIODE parle exactement comme la porte immédiate", async () => {
    const fz = await poseVehicule();
    await posePermis("2026-07-31");
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: fz.id,
      mitarbeiterId: MA_ID, mitarbeiterName: MA_NOM, von: "2026-08-24", bis: "2026-08-28",
      akteur: "Fuhrpark-Manager" }))
      // RESSERRÉ 05.09.2026 (n°26c-date) : « exactement comme la porte
      // immédiate » reste vrai — les deux disent la date en clair.
      .rejects.toThrow(`${MA_NOM} · Führerschein abgelaufen seit 31.07.2026 — ${FAIT_ETABLI}`);
    const S = await fuhrparkRepository.uebersicht();
    expect(S.zuordnungen.filter((z) => z.fahrzeugId === fz.id)).toHaveLength(0);
  });

  it("⑭ AMONT · LA REMISE DES CLÉS parle la même langue que la Zuordnung", async () => {
    const fz = await poseVehicule();
    await expect(fuhrparkRepository.protokollAnlegen({ fahrzeugId: fz.id, art: "uebernahme",
      maId: "qj97n7h", maName: "T14-MA-C", km: 12000, tank: "voll", zustand: "in Ordnung",
      bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "sig-p-test71",
      wer: "Fuhrpark-Manager" }))
      .rejects.toThrow(`T14-MA-C · Kein Führerschein erfasst — ${OU_COMPLETER}`);
    const S = await fuhrparkRepository.uebersicht();
    expect(S.protokolle.filter((p) => p.fahrzeugId === fz.id)).toHaveLength(0);
  });

  it("⑮ AVAL · LA FAHRGEMEINSCHAFT LIT LE MÊME FAIT — et refuse au même endroit", async () => {
    await posePermis("2026-07-31");
    const S = await fuhrparkRepository.uebersicht();
    // le module voisin ne reçoit RIEN d'autre que le magasin du Fuhrpark
    expect(() => fuehrerscheinPruefen(MA_ID, S.fuehrerscheine, "2026-08-24"))
      .toThrow(/abgelaufen/);
    expect(fuehrerscheinSperre(fuehrerscheinStatus(S.fuehrerscheine[MA_ID], AUJ)).art)
      .toBe("abgelaufen");
  });

  it("⑯ AVAL · LA DIVERGENCE EST TRANCHÉE : les DEUX portes refusent l'absent (n°347, Wortlaut 170)", async () => {
    const S = await fuhrparkRepository.uebersicht();      // aucun permis posé
    // Fahrgemeinschaft : depuis la décision du 26.08 (« Q16)a »), le
    // dossier vide REFUSE ici aussi — la divergence que ce cas nommait
    // est morte, et les deux portes parlent d'une seule voix.
    expect(() => fuehrerscheinPruefen(MA_ID, { [MA_ID]: null }, "2026-08-24"))
      .toThrow(/ohne Führerschein im Dossier/);
    // Fuhrpark : le même dossier vide FERME la porte (décision 07.08)
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "P-TEST71-FZ2", typ: "auto",
      status: "verfuegbar", tuevBis: "2027-06-30" });
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: MA_ID,
      mitarbeiterName: MA_NOM, akteur: "Fuhrpark-Manager" })).rejects.toThrow(/Kein Führerschein erfasst/);
    expect(S.fuehrerscheine[MA_ID]).toBeUndefined();
  });
});
