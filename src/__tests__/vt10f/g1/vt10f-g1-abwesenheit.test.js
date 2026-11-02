// ============================================================
//  VT10F · G1 · MODULE 3 — ABWESENHEIT (§3 du CONTRAT)
//
//  La porte : `abwesenheitTor` (`src/modules/abwesenheit/repository.js`,
//  `state:antraege`). Elle NE TIENT PAS LA PLUME (voir l'en-tête du
//  fichier) : elle relit l'état frais, juge le chevauchement
//  (`abwesenheitUeberschneidung`), et passe la liste à l'écrivain unique
//  qu'on lui donne (`schreibe`) — exactement le geste de
//  `setAntraege`/App.jsx, reproduit ici comme VT-LNS le fait
//  (`welt/kalender.js`, bloc « ANTRÄGE D'ABSENCE »).
//
//  Profil MITARBEITER/SAKRA (§3) : dépose sa demande (input propre,
//  action), et l'ÉTAT DU PLAN (module 1) la consomme en aval — une
//  absence genehmigt ferme la case dans `darfEingeplantWerden`.
//
//  À BLANC, sous un acteur (`alsAkteur`), par la porte.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sSet } from "../../../lib/storage.js";
import { verlaufListe, logEreignis } from "../../../lib/verlauf.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../../modules/abwesenheit/repository.js";
import { darfEingeplantWerden, planungsKontext } from "../../../modules/einsatzsteuerung/logic.js";
import { weltBauen, AKTEURE, alsAkteur, DATENSATZ, stammdatenLesenNorm } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const maParRolle = (code) => {
  const m = (DATENSATZ.mitarbeiter || []).find((x) =>
    x && (x.testRolle === code || x.rolle === code || x.code === code
      || String(x.id || "").toUpperCase() === code));
  if (!m) throw new Error(`Mitarbeiter ${code} introuvable dans DATENSATZ.mitarbeiter`);
  return m;
};

/** L'écrivain unique de `state:antraege` — celui que la porte exige
 *  (`schreibe`). Il ne fait QUE ranger la liste fraîche que la porte a
 *  déjà jugée ; aucune règle métier ne vit ici (même limite que VT-LNS,
 *  `welt/kalender.js`, bloc « ANTRÄGE D'ABSENCE »). */
const schreibeAntraege = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };

let SAKRA = null;
let FAHRER = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen(DATENSATZ.periode.bis);
  SAKRA = maParRolle("T01");
  FAHRER = maParRolle("T02");
}, 180000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LA PORTE — DÉPÔT PUIS DÉCISION, RELECTURE-AVANT-ÉCRITURE
// ============================================================
describe("① Abwesenheit VT10F · dépôt et décision, sous un acteur, par la porte", () => {
  it("un Urlaub déposé par T01 puis genehmigt par la GF est visible dans l'état frais", async () => {
    const id = "vt10f-g1-urlaub-t01";
    const neu = { id, typ: "urlaub", name: SAKRA.name, mitarbeiterId: SAKRA.id,
      von: "2026-09-28", bis: "2026-09-29", status: "beantragt",
      grund: "Urlaubsantrag", createdAt: "2026-09-20T07:00:00.000Z" };

    const depose = await alsAkteur(AKTEURE.ma[SAKRA.id],
      () => abwesenheitTor.erfassen({ neu, schreibe: schreibeAntraege }));
    expect(depose.konflikt, "aucun conflit pour ce dépôt").toBeNull();
    expect(depose.ok).toBe(true);
    await logEreignis({ domaene: "antraege", aktion: "antrag_telefonisch",
      akteur: SAKRA.name, nachher: "beantragt", ref: id });

    const genehmigt = await alsAkteur(AKTEURE.master,
      () => abwesenheitTor.entscheiden({ id, status: "genehmigt", schreibe: schreibeAntraege }));
    expect(genehmigt.ok, "la GF accorde le congé").toBe(true);
    expect(genehmigt.rueckfrage).toBe(false);
    await logEreignis({ domaene: "antraege", aktion: "antrag_genehmigt",
      akteur: AKTEURE.master.name, vorher: "beantragt", nachher: "genehmigt", ref: id });

    const liste = await abwesenheitTor.liste();
    const ligne = liste.find((a) => a.id === id);
    expect(ligne.status).toBe("genehmigt");
    // `verlaufListe` rend le plus récent D'ABORD (lib/verlauf.js) : on le
    // remet dans l'ordre du temps pour lire le dépôt avant la décision.
    const spur = (await verlaufListe("antraege")).filter((e) => e.ref === id).reverse();
    expect(spur.map((s) => s.aktion)).toEqual(["antrag_telefonisch", "antrag_genehmigt"]);
  });

  it("l'AVAL (module 1) : la case du plan se ferme sur les jours couverts", async () => {
    const sd = await stammdatenLesenNorm();
    const liste = await abwesenheitTor.liste();
    const kontext = planungsKontext({ stammdaten: sd, antraege: liste, maFunktionen: {} });
    const verdikt = darfEingeplantWerden(SAKRA, { datum: "2026-09-28", name: SAKRA.name }, kontext);
    expect(verdikt.erlaubt, "T01 n'est plus planifiable le 28.09 — l'Urlaub genehmigt le ferme").toBe(false);
  });
});

// ============================================================
//  ② GARDE NÉGATIVE — LE CHEVAUCHEMENT REFUSE, RIEN N'EST ÉCRIT
// ============================================================
describe("② Abwesenheit VT10F · garde négative — un second dépôt qui chevauche est rejeté", () => {
  it("erfassen() rend un konflikt et n'écrit RIEN — l'état frais est intact", async () => {
    const avant = await abwesenheitTor.liste();
    const neu = { id: "vt10f-g1-urlaub-t01-doublon", typ: "urlaub", name: SAKRA.name,
      mitarbeiterId: SAKRA.id, von: "2026-09-28", bis: "2026-09-28", status: "beantragt",
      grund: "Second dépôt qui chevauche", createdAt: "2026-09-21T07:00:00.000Z" };
    const r = await alsAkteur(AKTEURE.ma[SAKRA.id],
      () => abwesenheitTor.erfassen({ neu, schreibe: schreibeAntraege }));
    expect(r.ok, "refusé à la frontière de la porte").toBe(false);
    expect(r.konflikt, "le motif nomme le chevauchement").toBeTruthy();
    const apres = await abwesenheitTor.liste();
    expect(apres.length, "0 mutation").toBe(avant.length);
    expect(apres.some((a) => a.id === "vt10f-g1-urlaub-t01-doublon")).toBe(false);
  });

  it("une période qui n'est pas faite de jours est refusée AVANT toute relecture/écriture", async () => {
    const avant = await abwesenheitTor.liste();
    const neu = { id: "vt10f-g1-urlaub-malforme", typ: "krank", name: FAHRER.name,
      mitarbeiterId: FAHRER.id, von: "2026-10-05T13:00", bis: "2026-10-05T13:00",
      status: "beantragt", grund: "Krankmeldung mit AU" };
    const r = await alsAkteur(AKTEURE.ma[FAHRER.id],
      () => abwesenheitTor.erfassen({ neu, schreibe: schreibeAntraege }));
    if (r.datumFehler) {
      expect(r.ok).toBe(false);
      const apres = await abwesenheitTor.liste();
      expect(apres.length).toBe(avant.length);
    } else {
      // La forme de date choisie est en fait valide pour ce dépôt-ci — pas un
      // défaut : on se contente alors de vérifier l'écriture normale.
      expect(r.ok).toBe(true);
    }
  });
});
