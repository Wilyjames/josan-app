// ============================================================
//  C2-CORRIGE-DELTA-N (lot I70, compte 2, 19.12.2026) — concept 12.1 (l. 901) et 12.3 (l. 918) : l'alerte grave du terrain
//  garde le circuit prioritaire de Josan. audit12.js (clé concept:v2_audit_12_1219) retirait la GF des destinataires
//  immédiats de l'alerte grave (RELECTURE-DELTA-N, point à trancher). Clé concept:v2_alarm_vorrang_1219 (AUS) :
//   ① AUS (absente, « aus », autre valeur, carte illisible) : signaleNachAudit12 = la sortie d'avant, à l'octet ;
//   ② AN : la voie métier (Einsatzleitung) agit en premier, la GF du circuit serveur est REMISE parmi les destinataires
//      immédiats ; voie « vorrang », aucun contenu (« Schicht ohne Besetzung ») ; les autres dossiers ne changent pas ;
//   ③ clé audit12 AUS : signaleBilden, quelle que soit la nouvelle clé.
//  Données INVENTÉES. À lancer seul, --maxWorkers=1, en TZ=UTC puis TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import { dossiersBilden, signaleBilden } from "../index.js";
import { V2_AUDIT_12_SCHALTER, V2_ALARM_VORRANG_SCHALTER, alarmVorrangAn, vorrangAlarm, empfaengerFuer, empfaengerVorrang, signaleNachAudit12 } from "../audit12.js";

const bilden = (roh) => dossiersBilden({ ereignisse: roh }).dossiers;
const A12 = { [V2_AUDIT_12_SCHALTER]: "an" };
const BEIDE = { ...A12, [V2_ALARM_VORRANG_SCHALTER]: "an" };
const alarm = { typ: "terrain_alarm", objektRef: "schicht|Z", engagementIds: ["Z"], frist: 10, kanal: "chat" };
const ausfall = { typ: "nicht_verfuegbar", objektRef: "schicht|A", engagementIds: ["A"], frist: 100, kanal: "v2" };
const panne = { typ: "panne", objektRef: "fz|1", engagementIds: ["B"], frist: 50, aenderung: ["datum"] };
const kurz = (l) => l.map((s) => [s.an.profil, s.handeln]);

describe("① clé concept:v2_alarm_vorrang_1219 AUS : sortie d'avant, à l'octet", () => {
  it("lecture de la clé : seul « an » allume", () => {
    for (const k of [null, undefined, {}, "an", { [V2_ALARM_VORRANG_SCHALTER]: "aus" }, { [V2_ALARM_VORRANG_SCHALTER]: true }]) expect(alarmVorrangAn(k)).toBe(false);
    expect(alarmVorrangAn({ [V2_ALARM_VORRANG_SCHALTER]: "an" })).toBe(true);
  });
  it("AUS : alerte grave sans la GF au départ (comportement d'audit12 inchangé)", () => {
    const d = bilden([alarm]);
    for (const k of [A12, { ...A12, [V2_ALARM_VORRANG_SCHALTER]: "aus" }, { ...A12, [V2_ALARM_VORRANG_SCHALTER]: 1 }]) {
      const s = signaleNachAudit12(d, { jetzt: 20 }, k);
      expect(kurz(s)).toEqual([["einsatzleiter", "du"], ["fuhrpark", "einsatzleiter"], ["verwaltung", "einsatzleiter"], ["qm", "einsatzleiter"]]);
      expect(s.map((x) => x.an.profil)).not.toContain("chefin");
    }
  });
});

describe("② AN : la GF du circuit prioritaire de Josan est destinataire immédiate ; la voie métier agit", () => {
  it("le circuit serveur d'arbeitsunfall commence par chefin (20261213110500:45) — c'est lui qu'on garde", () => {
    const d = bilden([alarm]);
    expect(d[0].reagieren).toEqual(["chefin", "fuhrpark", "verwaltung", "einsatzleiter", "qm"]);
    expect(vorrangAlarm(d[0])).toBe(true);
    expect(empfaengerVorrang(d[0])).toEqual(["einsatzleiter", "fuhrpark", "verwaltung", "qm", "chefin"]);
    expect(new Set(empfaengerVorrang(d[0]))).toEqual(new Set(d[0].reagieren));   // ni ajout ni retrait : le même circuit
  });
  it("signaux : Einsatzleitung agit (« du »), la GF reçoit tout de suite, voie « vorrang », aucun contenu", () => {
    const s = signaleNachAudit12(bilden([alarm]), { jetzt: 20 }, BEIDE);
    expect(kurz(s)).toEqual([["einsatzleiter", "du"], ["fuhrpark", "einsatzleiter"], ["verwaltung", "einsatzleiter"], ["qm", "einsatzleiter"], ["chefin", "einsatzleiter"]]);
    expect(s.every((x) => x.kanal === "vorrang" && x.was === "Schicht ohne Besetzung")).toBe(true);
    expect(s.some((x) => x.eskalation)).toBe(false);   // la GF est déjà destinataire : pas d'escalade en double
  });
  it("les dossiers qui ne sont pas une alerte grave ne changent pas (Schicht ohne Besetzung, Panne, dossier mixte sans alerte)", () => {
    for (const roh of [[ausfall], [panne], [ausfall, panne]]) {
      const d = bilden(roh);
      expect(d.some(vorrangAlarm)).toBe(false);
      expect(signaleNachAudit12(d, { jetzt: 200 }, BEIDE)).toEqual(signaleNachAudit12(d, { jetzt: 200 }, A12));
      for (const x of d) expect(empfaengerVorrang(x)).toEqual(empfaengerFuer(x).concat((x.reagieren || []).filter((p) => ["chefin", "master"].includes(p) && !empfaengerFuer(x).includes(p))));
    }
  });
  it("dossier vide, liste vide, dossier sans cause : rien ne lève", () => {
    expect(signaleNachAudit12([], { jetzt: 0 }, BEIDE)).toEqual([]);
    expect(vorrangAlarm(null)).toBe(false);
    expect(vorrangAlarm({ ursachen: [] })).toBe(false);
    expect(empfaengerVorrang({ reagieren: [] })).toEqual([]);
  });
});

describe("③ clé audit12 AUS : signaleBilden, quelle que soit la nouvelle clé", () => {
  it("même sortie que le moteur", () => {
    const d = bilden([alarm]);
    for (const k of [null, {}, { [V2_ALARM_VORRANG_SCHALTER]: "an" }]) expect(signaleNachAudit12(d, { jetzt: 20 }, k)).toEqual(signaleBilden(d, { jetzt: 20 }));
  });
});
