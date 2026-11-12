// ============================================================
//  JOSAN-P1-010 — UNE FAHRT PARTAIT AVEC LA VOITURE DU GARAGE (06.08.2026).
//
//  Cahier §12 : « L'objectif est de limiter … les incohérences entre planning
//  et Fuhrpark. » Et le Wortlaut 289, chez le Fuhrpark : « le système
//  bloque-t-il l'utilisation d'un Fahrzeug dont le TÜV est expiré ? » — un TÜV
//  dépassé est une interdiction LÉGALE de rouler.
//
//  DÉFAUT TROUVÉ. La règle `fahrzeugNutzungssperre` était lue à trois endroits
//  — la liste du Fuhrpark, l'affectation d'un conducteur, la prise en charge
//  (Protokoll). L'écran de la Fahrgemeinschaft, lui, offrait `fahrzeuge.map(...)`
//  SANS AUCUN FILTRE, et son repository ne validait que le trajet, les places et
//  le motif du second véhicule — rien sur l'état du véhicule.
//
//  On pouvait donc planifier un trajet vers un chantier avec :
//   · une voiture au TÜV expiré — interdite de rouler ;
//   · une voiture EN ATELIER — celle que l'app elle-même signale
//     « Sprinter noch in der Werkstatt (Getriebe) » dans le rapport Fuhrpark ;
//   · une voiture stillgelegt.
//
//  C'est exactement l'incohérence entre planning et Fuhrpark que le §12 nomme.
//  Rien ne la signalait : le trajet s'enregistrait sans un mot.
//
//  Le correctif RÉUTILISE la règle du Fuhrpark au lieu de la recopier — deux
//  copies d'une même règle finissent toujours par diverger.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
import { MEM, setDemo } from "../lib/storage.js";
import { fahrgemeinschaftRepository } from "../modules/fahrgemeinschaft/repository.js";
import { fahrzeugEinsatzFehler } from "../modules/fahrgemeinschaft/logic.js";
import { fahrzeugNutzungssperre } from "../modules/fuhrpark/logic.js";

const morgen = (n) => {
  const d = new Date("2026-08-06T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

const FLOTTE = [
  { id: "fz-ok", kennzeichen: "KL-JO 100", status: "verfuegbar", tuevBis: morgen(300) },
  { id: "fz-tuev", kennzeichen: "KL-JO 200", status: "verfuegbar", tuevBis: morgen(-2) },
  { id: "fz-werk", kennzeichen: "KL-JO 300", status: "werkstatt", tuevBis: morgen(300) },
  { id: "fz-still", kennzeichen: "KL-JO 400", status: "stillgelegt", tuevBis: morgen(300) },
];

const fahrt = (extra = {}) => ({
  datum: "2026-08-10", baustelle: "Kaiserslautern Hbf", abfahrtOrt: "Lager",
  abfahrtZeit: "05:30", fahrerId: "ma-1", fahrerName: "Dorian Hellmann",
  plaetze: 3, fahrzeuge: FLOTTE, ...extra,
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("la règle pure : quel véhicule peut prendre la route", () => {
  it("un véhicule sain ne pose aucun problème", () => {
    const fz = FLOTTE[0];
    expect(fahrzeugEinsatzFehler(fz, { sperre: fahrzeugNutzungssperre(fz) })).toBeNull();
  });

  it("TÜV expiré : c'est la règle du Fuhrpark qui parle, mot pour mot", () => {
    const fz = FLOTTE[1];
    const attendu = fahrzeugNutzungssperre(fz);
    expect(attendu, "la règle du Fuhrpark doit bien bloquer").toMatch(/TÜV abgelaufen/);
    expect(fahrzeugEinsatzFehler(fz, { sperre: attendu })).toBe(attendu);
  });

  it("en atelier et stillgelegt sont refusés, chacun avec son motif", () => {
    expect(fahrzeugEinsatzFehler(FLOTTE[2])).toMatch(/Werkstatt/);
    expect(fahrzeugEinsatzFehler(FLOTTE[3])).toMatch(/stillgelegt/);
  });

  it("aucun véhicule : rien à juger, et surtout rien d'inventé", () => {
    expect(fahrzeugEinsatzFehler(null)).toBeNull();
    expect(fahrzeugEinsatzFehler(undefined)).toBeNull();
  });
});

describe("le repository refuse la Fahrt — pas seulement l'écran", () => {
  it("avec le véhicule sain, la Fahrt est créée", async () => {
    const f = await fahrgemeinschaftRepository.anlegen(fahrt({ fahrzeugId: "fz-ok" }), "Einsatzleitung");
    expect(f.fahrzeugId).toBe("fz-ok");
  });

  it("TÜV expiré : refusé — c'était le trou", async () => {
    await expect(fahrgemeinschaftRepository.anlegen(fahrt({ fahrzeugId: "fz-tuev" }), "EL"))
      .rejects.toThrow(/TÜV abgelaufen/);
  });

  it("voiture en atelier : refusée", async () => {
    await expect(fahrgemeinschaftRepository.anlegen(fahrt({ fahrzeugId: "fz-werk" }), "EL"))
      .rejects.toThrow(/Werkstatt/);
  });

  it("voiture stillgelegt : refusée", async () => {
    await expect(fahrgemeinschaftRepository.anlegen(fahrt({ fahrzeugId: "fz-still" }), "EL"))
      .rejects.toThrow(/stillgelegt/);
  });

  it("un véhicule disparu du Fuhrpark est nommé comme tel", async () => {
    await expect(fahrgemeinschaftRepository.anlegen(fahrt({ fahrzeugId: "fz-inconnu" }), "EL"))
      .rejects.toThrow(/existiert nicht mehr im Fuhrpark/);
  });

  it("la voiture PRIVÉE n'est pas du Fuhrpark : elle n'est pas jugée", async () => {
    const f = await fahrgemeinschaftRepository.anlegen(fahrt({ fahrzeugId: "privat" }), "EL");
    expect(f.fahrzeugId).toBe("privat");
  });

  it("sans flotte transmise, on ne juge pas — mais on n'autorise rien de plus", async () => {
    // Un appelant qui ne connaît pas le Fuhrpark ne doit pas planter ; la règle
    // s'applique là où l'information existe. Même choix que `gueltigeBaustellen`
    // côté Material — cohérence de la maison, pas exception locale.
    const sansFlotte = fahrt({ fahrzeugId: "fz-tuev" });
    delete sansFlotte.fahrzeuge;
    const f = await fahrgemeinschaftRepository.anlegen(sansFlotte, "EL");
    expect(f.fahrzeugId).toBe("fz-tuev");
  });
});

describe("modifier une Fahrt passe par le même contrôle", () => {
  it("on ne peut pas GLISSER la voiture du garage par une modification", async () => {
    const f = await fahrgemeinschaftRepository.anlegen(fahrt({ fahrzeugId: "fz-ok" }), "EL");
    await expect(fahrgemeinschaftRepository.aendern(f.id,
      { fahrzeugId: "fz-werk", fahrzeuge: FLOTTE }, "EL")).rejects.toThrow(/Werkstatt/);
    const liste = await fahrgemeinschaftRepository.liste();
    expect(liste[0].fahrzeugId, "la Fahrt garde son véhicule sain").toBe("fz-ok");
  });

  it("un échange vers un véhicule sain passe, et la flotte ne s'enregistre pas", async () => {
    const f = await fahrgemeinschaftRepository.anlegen(fahrt({ fahrzeugId: "fz-ok" }), "EL");
    await fahrgemeinschaftRepository.aendern(f.id, { fahrzeugId: "privat", fahrzeuge: FLOTTE }, "EL");
    const [enregistree] = await fahrgemeinschaftRepository.liste();
    expect(enregistree.fahrzeugId).toBe("privat");
    expect(enregistree.fahrzeuge, "la flotte est un paramètre, pas une donnée de la Fahrt")
      .toBeUndefined();
  });

  it("une modification qui ne touche pas au véhicule n'est pas gênée", async () => {
    const f = await fahrgemeinschaftRepository.anlegen(fahrt({ fahrzeugId: "fz-ok" }), "EL");
    const neu = await fahrgemeinschaftRepository.aendern(f.id, { abfahrtZeit: "06:00" }, "EL");
    expect(neu.abfahrtZeit).toBe("06:00");
  });
});
