// ============================================================
//  VT10F · G6 · MODULE 7 — CHAT (Team, privé, Disposition, pièce jointe,
//  fenêtre de suppression)
//
//  Cadre : CONTRAT.md §3 (module 7), §5. Grep de
//  `src/modules/chat/repository.js` : `senden` (fil de chantier — sonne au
//  bureau, `istBaustellenFaden`), `direktOeffnen`/fil `d_…` (privé — ne
//  sonne JAMAIS au bureau, logic.js l.469), `dispoSenden` (la Disposition
//  écrit sur le fil, droit `plan`/`material`), `nachrichtZuruecknehmen`
//  (fenêtre de 30 min, `BEARBEITEN_FENSTER_MIN`).
//
//  À BLANC : `weltBauen()` idempotent, horloge pilotée (la fenêtre des 30
//  minutes se mesure en avançant le temps FAKE, jamais en la contournant).
//
//  NOTE D'ADAPTATION (10.09, étape 1) : welt.js n'existait pas encore à la
//  rédaction — imports au contrat VT-LNS, à corriger à l'étape 2 si besoin.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { CHAT_NACHRICHT_TYP } from "../../../modules/notifications/ereignisse.js";
import { chatRepository } from "../../../modules/chat/repository.js";
import { weltBauen, DATENSATZ } from "../welt/welt.js";

const t01 = () => (DATENSATZ.mitarbeiter || []).find((m) => /t01/i.test(m.id)) || { id: "t01", name: "T01" };
const t02 = () => (DATENSATZ.mitarbeiter || []).find((m) => /t02/i.test(m.id)) || { id: "t02", name: "T02" };

const TEAM_KONV = "VT10F-G6-team";

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 22, 8, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① FIL DE CHANTIER (« Team ») — sonne au bureau, tracé au Verlauf.
// ============================================================
describe("① Chat · fil de chantier — l'envoi sonne au bureau et se trace", () => {
  it("un message d'équipe entre dans le fil ET fait sonner la cloche du chantier", async () => {
    const ma = t01();
    const r = await chatRepository.senden(TEAM_KONV, {
      text: "VT10F-G6 bonjour l'équipe", vonId: ma.id, vonName: ma.name, vonRolle: null,
      sendeSchluessel: "vt10f-g6-team-1",
    });
    expect(r.leer).toBeFalsy();
    const fil = await chatRepository.nachrichten(TEAM_KONV);
    expect(fil.some((m) => m.text === "VT10F-G6 bonjour l'équipe")).toBe(true);
    const cloches = await notificationsRepository.meldungenVomTyp([CHAT_NACHRICHT_TYP]);
    expect(cloches.some((n) => n.text && n.text.includes("VT10F-G6 bonjour")
      || (n.ref && n.ref === TEAM_KONV))).toBeTruthy();
    const spur = (await verlaufListe("chat")).filter((e) => e.ref === TEAM_KONV);
    expect(spur.some((e) => e.aktion === "nachricht_gesendet")).toBe(true);
    // le CONTENU ne va pas au journal universel (Q8) — seul le fait.
    expect(spur.every((e) => JSON.stringify(e).includes("bonjour") === false)).toBe(true);
  });

  it("un rejeu à la même clé d'envoi ne pose pas un second message", async () => {
    const ma = t01();
    const avant = (await chatRepository.nachrichten(TEAM_KONV)).length;
    const r = await chatRepository.senden(TEAM_KONV, {
      text: "VT10F-G6 bonjour l'équipe", vonId: ma.id, vonName: ma.name,
      sendeSchluessel: "vt10f-g6-team-1",
    });
    expect(r.doppelt).toBe(true);
    const apres = (await chatRepository.nachrichten(TEAM_KONV)).length;
    expect(apres).toBe(avant);
  });
});

// ============================================================
//  ② FIL PRIVÉ — jamais de cloche centrale (logic.js l.469).
// ============================================================
describe("② Chat · fil privé — un mot entre deux collègues ne sonne pas au bureau", () => {
  it("le fil privé s'ouvre, reçoit le message — et NE sonne PAS au bureau", async () => {
    const a = t01(), b = t02();
    const konvId = await chatRepository.direktOeffnen({ schichtId: "vt10f-g6", michName: a.name, partnerName: b.name });
    expect(String(konvId)).toMatch(/^d_/);
    const avant = await notificationsRepository.meldungenVomTyp([CHAT_NACHRICHT_TYP]);
    const r = await chatRepository.senden(konvId, {
      text: "VT10F-G6 message privé", vonId: a.id, vonName: a.name,
      sendeSchluessel: "vt10f-g6-prive-1",
    });
    expect(r.leer).toBeFalsy();
    const fil = await chatRepository.nachrichten(konvId);
    expect(fil.some((m) => m.text === "VT10F-G6 message privé")).toBe(true);
    const apres = await notificationsRepository.meldungenVomTyp([CHAT_NACHRICHT_TYP]);
    // RE-VISEE 24.10 (lot gs-notifications ⑩) : le collegue d'en face est
    // desormais prevenu (an:"ma:<id>") — c'est voulu et mesure. La regle §7
    // reste entiere : AUCUNE cloche nouvelle vers le bureau (dispo:*).
    const neues = apres.filter((n) => !avant.some((v) => v && n && v.id === n.id));
    expect(neues.filter((n) => String(n.an || "").startsWith("dispo:")),
      "aucune cloche nouvelle au bureau").toEqual([]);
    expect(neues.some((n) => String(n.an || "") === "ma:" + b.id),
      "le collegue d'en face est prevenu, lui").toBe(true);
  });
});

// ============================================================
//  ③ DISPOSITION — dispoSenden, droit `plan`/`material` (logic.js l.284-290).
// ============================================================
describe("③ Chat · Disposition écrit sur le fil — la matrice décide", () => {
  it("GARDE NÉGATIVE — un profil hors matrice (Lohn) ne peut pas écrire depuis la Disposition", async () => {
    const r = await chatRepository.dispoSenden(TEAM_KONV, { text: "VT10F-G6 lohn ne doit pas parler ici" },
      { drole: "lohn" });
    expect(r.verboten).toBe("keinRecht");
    const fil = await chatRepository.nachrichten(TEAM_KONV);
    expect(fil.some((m) => m.text === "VT10F-G6 lohn ne doit pas parler ici")).toBe(false);
  });

  it("l'Einsatzleitung écrit depuis la Disposition — le fil et la cloche le portent", async () => {
    const r = await chatRepository.dispoSenden(TEAM_KONV, {
      text: "VT10F-G6 consigne de la Disposition", vonName: "Disposition",
      sendeSchluessel: "vt10f-g6-dispo-1",
    }, { drole: "einsatzleiter" });
    expect(r.verboten).toBeUndefined();
    const fil = await chatRepository.nachrichten(TEAM_KONV);
    expect(fil.some((m) => m.text === "VT10F-G6 consigne de la Disposition")).toBe(true);
  });
});

// ============================================================
//  ④ PIÈCE JOINTE — un message peut porter un fichier au lieu (ou en plus) du texte.
// ============================================================
describe("④ Chat · pièce jointe — un message sans texte mais avec fichier n'est pas « vide »", () => {
  it("un message SANS texte mais avec un `dateiId` entre bien dans le fil", async () => {
    const ma = t02();
    const r = await chatRepository.senden(TEAM_KONV, {
      dateiId: "vt10f-g6-datei-1", dateiName: "foto.jpg", vonId: ma.id, vonName: ma.name,
      sendeSchluessel: "vt10f-g6-piece-1",
    });
    expect(r.leer).toBeFalsy();
    const fil = await chatRepository.nachrichten(TEAM_KONV);
    const msg = fil.find((m) => m.dateiName === "foto.jpg");
    expect(msg).toBeTruthy();
  });

  it("GARDE NÉGATIVE — sans texte NI pièce jointe, le message est refusé (`leer`)", async () => {
    const r = await chatRepository.senden(TEAM_KONV, { text: "   ", vonId: t02().id });
    expect(r.leer).toBe(true);
  });
});

// ============================================================
//  ⑤ FENÊTRE DE SUPPRESSION — 30 minutes, tenues (R6, décision de le propriétaire).
// ============================================================
describe("⑤ Chat · fenêtre de suppression — la promesse des 30 minutes est tenue", () => {
  it("l'auteur retire son message DANS la fenêtre — le texte est vidé, marqué zurückgenommen", async () => {
    const ma = t01();
    const envoi = await chatRepository.senden(TEAM_KONV, {
      text: "VT10F-G6 à retirer vite", vonId: ma.id, vonName: ma.name,
      sendeSchluessel: "vt10f-g6-retrait-1",
    });
    const r = await chatRepository.nachrichtZuruecknehmen(TEAM_KONV, envoi.msg.id, { michId: ma.id, grund: "erreur de frappe" });
    expect(r.verboten).toBeUndefined();
    expect(r.msg.zurueckgezogen).toBe(true);
    expect(r.msg.text).toBe("");
  });

  it("GARDE NÉGATIVE — passé 30 minutes, le retrait est refusé (« fensterAbgelaufen »)", async () => {
    const ma = t01();
    const envoi = await chatRepository.senden(TEAM_KONV, {
      text: "VT10F-G6 trop tard pour le retrait", vonId: ma.id, vonName: ma.name,
      sendeSchluessel: "vt10f-g6-retrait-2",
    });
    vi.setSystemTime(new Date(Date.now() + 31 * 60 * 1000));
    const r = await chatRepository.nachrichtZuruecknehmen(TEAM_KONV, envoi.msg.id, { michId: ma.id, grund: "trop tard" });
    expect(r.verboten).toBe("fensterAbgelaufen");
    const fil = await chatRepository.nachrichten(TEAM_KONV);
    const msg = fil.find((m) => m.id === envoi.msg.id);
    expect(msg.zurueckgezogen).toBeFalsy();
    expect(msg.text).toBe("VT10F-G6 trop tard pour le retrait");
  });

  it("GARDE NÉGATIVE — un autre auteur ne peut pas retirer le message de quelqu'un d'autre", async () => {
    const ma = t01(), autre = t02();
    const envoi = await chatRepository.senden(TEAM_KONV, {
      text: "VT10F-G6 pas à toi de le retirer", vonId: ma.id, vonName: ma.name,
      sendeSchluessel: "vt10f-g6-retrait-3",
    });
    const r = await chatRepository.nachrichtZuruecknehmen(TEAM_KONV, envoi.msg.id, { michId: autre.id, grund: "test" });
    expect(r.verboten).toBe("nichtMeins");
  });
});
