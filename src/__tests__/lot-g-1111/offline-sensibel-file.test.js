// ============================================================
//  LOT G 1 (11.11.2026) — LA FILE HORS LIGNE N'ÉCRASE JAMAIS EN SILENCE UN
//  CHAMP SENSIBLE. Banc de COMPORTEMENT : le vrai lib/storage.js, sur la
//  doublure des bancs de fusion H2 (formes réelles de supabase.js).
//
//  Ce que le banc exige :
//   ① même champ sensible changé des deux côtés → RIEN n'est écrit ; la saisie
//      reste en file, garée « sensibel », avec les DEUX valeurs — que le
//      serveur soit plus récent OU plus ancien que la saisie (avant : « le plus
//      récent gagne, tracé ») ;
//   ② « Meine Eingabe senden » : ma valeur part, celle du collègue est tracée ;
//   ③ « Gespeicherten Wert behalten » : la valeur enregistrée reste, le reste
//      de ma saisie part, ma valeur écartée est tracée ;
//   ④ champs différents / champ ordinaire : passe seul, comme avant ;
//   ⑤ le serveur change encore après le parcage : la décision ne vaut plus,
//      l'entrée est regarée sur les valeurs fraîches ;
//   ⑥ « Verwerfen » : au Papierkorb, jamais à la trappe.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage, NETZ } from "../h2/_fusion-welt.js";

let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  S.offlineSensibelSetzen("ein");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const IST = "state:ist";
const Z1 = "05.10.26_3_1", Z2 = "05.10.26_4_1";
const start = () => ({ [Z1]: { von: "06:00", bis: "15:00", pause: 30 }, [Z2]: { von: "07:00", bis: "16:00", pause: 45 } });
const eintrag = (k) => S.ausstehendeSchreibungen().find((x) => x.key === k);

/** Hors ligne : je corrige la fin de Z1 (14:00) et la pause de Z2 (60). Pendant ce temps le collègue met la fin de Z1 à 13:00. */
async function kreuzung(serverAm) {
  W.legeAn(IST, start(), Date.now() - 3_600_000);
  await S.sGet(IST, null);
  W.wirf(NETZ());
  await S.sSet(IST, { [Z1]: { von: "06:00", bis: "14:00", pause: 30 }, [Z2]: { von: "07:00", bis: "16:00", pause: 60 } });
  W.heile();
  W.fremdSchreibt(IST, { [Z1]: { von: "06:00", bis: "13:00", pause: 30 }, [Z2]: { von: "07:00", bis: "16:00", pause: 45 } }, serverAm);
  await S.ausstandSenden();
}

describe("LOT G 1 · ① un champ sensible changé des deux côtés ne se tranche pas seul", () => {
  for (const [nom, decalage] of [["le serveur est PLUS RÉCENT que la saisie", 60_000], ["le serveur est PLUS ANCIEN que la saisie", -60_000]]) {
    it(`${nom} : rien n'est écrit, la saisie est garée avec les deux valeurs`, async () => {
      await kreuzung(Date.now() + decalage);
      expect(W.wert(IST)[Z1].bis, "la valeur du collègue n'est pas écrasée").toBe("13:00");
      expect(W.wert(IST)[Z2].pause, "rien de ma saisie n'est parti à moitié").toBe(45);
      const e = eintrag(IST);
      expect(e, "la saisie n'est pas perdue : elle attend dans la file").toBeTruthy();
      expect(e.wartetAufBestaetigung).toBe(true);
      expect(e.geparkt.ursache).toBe("sensibel");
      const f = e.geparkt.felder.find((x) => x.feld === "bis");
      expect(f, "le champ en conflit est nommé").toBeTruthy();
      expect(f.meins).toBe("14:00");
      expect(f.server).toBe("13:00");
      expect(e.geparkt.felder.some((x) => x.feld === "pause"), "un champ que le collègue n'a pas touché n'est pas un conflit").toBe(false);
      expect((S.ueberschriebeneWerte()[IST] || []).length, "aucune fusion muette n'a eu lieu").toBe(0);
      expect(P.m.get("ausstand:schreiben"), "ma saisie entière reste sur l'appareil").toContain("14:00");
    });
  }
  it("une saisie garée ne repart pas seule au tour suivant", async () => {
    await kreuzung(Date.now() + 60_000);
    const avant = W.setsAuf(IST).length;
    await S.ausstandSenden(); await S.ausstandSenden();
    expect(W.wert(IST)[Z1].bis).toBe("13:00");
    expect(eintrag(IST).geparkt.ursache).toBe("sensibel");
    expect(W.setsAuf(IST).length, "aucun envoi tant que la personne n'a pas choisi").toBe(avant);
  });
});

describe("LOT G 1 · ② « Meine Eingabe senden »", () => {
  it("ma valeur part même si le serveur était plus récent, et la valeur du collègue est tracée", async () => {
    await kreuzung(Date.now() + 60_000);
    expect(S.ausstandBestaetigen(IST)).toBe(true);
    await S.ausstandSenden();
    expect(W.wert(IST)[Z1].bis).toBe("14:00");
    expect(W.wert(IST)[Z2].pause, "le reste de ma saisie part aussi").toBe(60);
    expect(eintrag(IST), "la décision a été exécutée").toBeUndefined();
    const spur = S.ueberschriebeneWerte()[IST] || [];
    expect(spur.length, "ce qui est remplacé est gardé sur l'appareil").toBe(1);
    expect(spur[0].seite).toBe("server");
    expect(JSON.parse(spur[0].json)[Z1].bis, "la valeur du collègue, entière").toBe("13:00");
  });
});

describe("LOT G 1 · ③ « Gespeicherten Wert behalten »", () => {
  it("la valeur enregistrée reste même si ma saisie était plus récente ; le reste de ma saisie part ; ma valeur est tracée", async () => {
    await kreuzung(Date.now() - 60_000);
    expect(S.ausstandServerBehalten(IST)).toBe(true);
    await S.ausstandSenden();
    expect(W.wert(IST)[Z1].bis, "le champ en conflit garde la valeur enregistrée").toBe("13:00");
    expect(W.wert(IST)[Z2].pause, "ce que j'étais seul à changer passe").toBe(60);
    expect(eintrag(IST)).toBeUndefined();
    const spur = S.ueberschriebeneWerte()[IST] || [];
    expect(spur.length).toBe(1);
    expect(spur[0].seite, "c'est MA valeur qui est mise de côté, visible").toBe("meins");
    expect(JSON.parse(spur[0].json)[Z1].bis).toBe("14:00");
  });
  it("n'agit que sur une entrée garée « sensibel »", async () => {
    expect(S.ausstandServerBehalten(IST)).toBe(false);
    W.legeAn(IST, start()); await S.sGet(IST, null);
    W.wirf(NETZ()); await S.sSet(IST, { ...start(), [Z1]: { von: "06:00", bis: "14:00", pause: 30 } });
    expect(S.ausstandServerBehalten(IST), "une saisie qui attend seulement le réseau ne se décide pas").toBe(false);
  });
});

describe("LOT G 1 · ④ ce qui passait seul passe toujours seul", () => {
  it("deux champs sensibles DIFFÉRENTS : fusion sans question, les deux gardés", async () => {
    W.legeAn(IST, start(), Date.now() - 3_600_000);
    await S.sGet(IST, null);
    W.wirf(NETZ());
    await S.sSet(IST, { ...start(), [Z2]: { von: "07:00", bis: "16:00", pause: 60 } });
    W.heile();
    W.fremdSchreibt(IST, { ...start(), [Z1]: { von: "06:00", bis: "13:00", pause: 30 } }, Date.now() + 60_000);
    await S.ausstandSenden();
    expect(eintrag(IST)).toBeUndefined();
    expect(W.wert(IST)[Z1].bis).toBe("13:00");
    expect(W.wert(IST)[Z2].pause).toBe(60);
  });
  it("un champ ORDINAIRE changé des deux côtés (note d'un projet) : le plus récent gagne, tracé, sans parcage", async () => {
    const K = "state:projekte";
    W.legeAn(K, { liste: [{ id: "p1", name: "Gleis 4", notiz: "alt" }] }, Date.now() - 3_600_000);
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { liste: [{ id: "p1", name: "Gleis 4", notiz: "von mir" }] });
    W.heile();
    W.fremdSchreibt(K, { liste: [{ id: "p1", name: "Gleis 4", notiz: "vom Kollegen" }] }, Date.now() - 60_000);
    await S.ausstandSenden();
    expect(eintrag(K), "pas de question pour une note").toBeUndefined();
    expect(W.wert(K).liste[0].notiz).toBe("von mir");
    expect((S.ueberschriebeneWerte()[K] || []).length, "la trace d'avant reste").toBe(1);
  });
  it("hors d'un domaine sensible, un champ d'ARGENT changé des deux côtés est quand même garé", async () => {
    const K = "state:projekte";
    W.legeAn(K, { liste: [{ id: "p1", name: "Gleis 4", betrag: 100 }] }, Date.now() - 3_600_000);
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { liste: [{ id: "p1", name: "Gleis 4", betrag: 250 }] });
    W.heile();
    W.fremdSchreibt(K, { liste: [{ id: "p1", name: "Gleis 4", betrag: 300 }] }, Date.now() - 60_000);
    await S.ausstandSenden();
    expect(W.wert(K).liste[0].betrag).toBe(300);
    const f = eintrag(K).geparkt.felder[0];
    expect([f.feld, f.meins, f.server]).toEqual(["betrag", "250", "300"]);
  });
});

describe("LOT G 1 · ⑤ la décision vaut pour ce que la personne a VU", () => {
  it("le serveur change encore après le parcage : regarée sur les valeurs fraîches, rien n'est écrit", async () => {
    await kreuzung(Date.now() + 60_000);
    expect(S.ausstandBestaetigen(IST)).toBe(true);
    W.fremdSchreibt(IST, { [Z1]: { von: "06:00", bis: "12:00", pause: 30 }, [Z2]: { von: "07:00", bis: "16:00", pause: 45 } }, Date.now() + 120_000);
    await S.ausstandSenden();
    expect(W.wert(IST)[Z1].bis, "la troisième valeur n'est pas écrasée par une décision prise sur la deuxième").toBe("12:00");
    const e = eintrag(IST);
    expect(e.geparkt.ursache).toBe("sensibel");
    expect(e.geparkt.felder.find((x) => x.feld === "bis").server).toBe("12:00");
  });
});

describe("LOT G 1 · ⑧ TRANCHÉ (délégation du 10.11) : le choix vaut pour TOUTE la saisie garée", () => {
  // Une saisie garée qui porte un conflit sensible ET un conflit ordinaire : la personne a les deux sous les yeux
  // et tranche une fois. Alternative écartée : laisser le champ ordinaire « à l'heure » pendant que le sensible suit
  // le choix — deux règles dans une même saisie, et une trace à deux côtés.
  const P = "state:projekte";
  async function gemischt() {
    W.legeAn(P, { liste: [{ id: "p1", betrag: 100, notiz: "alt" }] }, Date.now() - 3_600_000);
    await S.sGet(P, null);
    W.wirf(NETZ());
    await S.sSet(P, { liste: [{ id: "p1", betrag: 250, notiz: "von mir" }] });
    W.heile();
    W.fremdSchreibt(P, { liste: [{ id: "p1", betrag: 300, notiz: "vom Kollegen" }] }, Date.now() - 60_000);   // plus ANCIEN que ma saisie
    await S.ausstandSenden();
    expect(eintrag(P).geparkt.felder.map((f) => f.feld), "seul le champ sensible est montré comme conflit à décider").toEqual(["betrag"]);
  }
  it("« Gespeicherten Wert behalten » : le montant ET la note enregistrés restent, ma saisie entière est tracée", async () => {
    await gemischt();
    expect(S.ausstandServerBehalten(P)).toBe(true);
    await S.ausstandSenden();
    expect(W.wert(P).liste[0]).toEqual({ id: "p1", betrag: 300, notiz: "vom Kollegen" });
    const spur = S.ueberschriebeneWerte()[P];
    expect(spur.length).toBe(1);
    expect(spur[0].seite).toBe("meins");
    expect(JSON.parse(spur[0].json).liste[0]).toEqual({ id: "p1", betrag: 250, notiz: "von mir" });
  });
  it("« Meine Eingabe senden » : mon montant ET ma note partent, la version enregistrée entière est tracée", async () => {
    await gemischt();
    expect(S.ausstandBestaetigen(P)).toBe(true);
    await S.ausstandSenden();
    expect(W.wert(P).liste[0]).toEqual({ id: "p1", betrag: 250, notiz: "von mir" });
    const spur = S.ueberschriebeneWerte()[P];
    expect(spur[0].seite).toBe("server");
    expect(JSON.parse(spur[0].json).liste[0]).toEqual({ id: "p1", betrag: 300, notiz: "vom Kollegen" });
  });
});

describe("LOT G 1 · ⑦ l'interrupteur, AUS par défaut", () => {
  it("AUS : la règle du 22.10 à l'octet — réglé seul, à l'heure, tracé, sans question", async () => {
    S.offlineSensibelSetzen(null);
    expect(S.offlineSensibelIstAn()).toBe(false);
    await kreuzung(Date.now() - 60_000);
    expect(eintrag(IST), "rien n'attend un geste").toBeUndefined();
    expect(W.wert(IST)[Z1].bis, "ma saisie, plus récente, gagne comme avant").toBe("14:00");
    expect((S.ueberschriebeneWerte()[IST] || []).length, "la valeur remplacée est tracée comme avant").toBe(1);
  });
  it("seule la valeur exacte « ein » allume", () => {
    for (const w of ["an", "EIN", true, 1, "", undefined]) { S.offlineSensibelSetzen(w); expect(S.offlineSensibelIstAn(), String(w)).toBe(false); }
    S.offlineSensibelSetzen("ein"); expect(S.offlineSensibelIstAn()).toBe(true);
  });
  it("la carte read_from lue par backendFlag pose l'interrupteur, et le retire", async () => {
    const F = await import("../../data/backendFlag.js");
    const St = await import("../../lib/storage.js");
    F._readFromFuerBank({ offline_sensibel: "ein" }); expect(St.offlineSensibelIstAn()).toBe(true);
    F._readFromFuerBank({ verlauf: "tables" }); expect(St.offlineSensibelIstAn()).toBe(false);
    F._readFromFuerBank(null); expect(St.offlineSensibelIstAn()).toBe(false);
  });
});

describe("LOT G 1 · ⑥ « Verwerfen » ne jette rien", () => {
  it("la saisie écartée va au Papierkorb, entière", async () => {
    await kreuzung(Date.now() + 60_000);
    const r = await S.ausstandVerwerfen(IST, "Kollege hat recht", "Bank");
    expect(r.ok).toBe(true);
    expect(eintrag(IST)).toBeUndefined();
    expect(W.wert(IST)[Z1].bis).toBe("13:00");
    const korb = S.papierkorbListen();
    expect(JSON.stringify(korb)).toContain("14:00");
  });
});
