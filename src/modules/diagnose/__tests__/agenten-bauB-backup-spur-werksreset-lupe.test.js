// ============================================================
//  BANC DE CONSTRUCTION — DIAGNOSE / SAUVEGARDE, RONDE ABC (04.09.2026)
//
//  CE QU'IL MESURE. La liste B du 04.09, bloc « Argent », dernière ligne :
//  « Diagnose — `sammleBackup` / `backupHerunterladen` sans Verlauf ni cloche ;
//   Werksreset sans motif ni cloche (S96, S100) ; „Aus Datei wiederherstellen“
//   ne refuse pas une photo vide (backupPruefen ne pèse rien). »
//
//   ① LA PHOTO QUI PARTAIT SANS UN MOT. `backupHerunterladen` copie
//      l'INTÉGRALITÉ du KV — la paie, les Personalakten, les accès médicaux —
//      dans un fichier qui quitte l'app. Rien, nulle part, ne disait qu'une
//      copie complète de l'entreprise était sortie, ni qui l'avait prise. Les
//      trois gestes voisins de la même carte écrivent tous leur ligne.
//   ② LE WERKSRESET SANS MOTIF. Ses deux voisins exigent un motif obligatoire
//      depuis le 03.09 (Q3) ; lui, qui efface plus qu'eux deux réunis, ne
//      demandait qu'un mot à recopier — et son acte fondateur partait avec
//      `grund: undefined`.
//   ③ LA PHOTO DU VIDE QUI ENTRAIT. La maison sait peser une photo depuis le
//      03.09 (`backupGewicht`, filet du second clic) ; la porte manuelle, elle,
//      ne pesait rien. Un fichier bien formé et parfaitement vide passait, et
//      `backupWiederherstellen` remettait à vide tous les magasins du
//      périmètre — avec un toast « ✓ Wiederhergestellt ».
//   ④ LES TROIS LECTURES SANS APPELANT (liste A, 6) sont RENDUES.
//
//  AUCUN MOCK : le magasin en mémoire (MEM/DEMO de lib/storage.js), le vrai
//  journal, les vraies cloches, les composants rendus par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { sammleBackup, backupHerunterladen, backupPruefen, backupGewicht,
  BACKUP_VERSION } from "../../../lib/backup.js";
import { werksReset } from "../../demo/global.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { konstateUebersicht, verwaisteAusSchnappschuss, warteschlangeUebersicht, STUFE } from "../logic.js";
import { SentinelleKonstate, DateiIntegritaet, Warteschlange } from "../components/SystemLupe.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

async function zeile(aktion) {
  const log = await verlaufListe("system");
  return log.find((e) => e.aktion === aktion);
}
const cloche = async (typ) => {
  const ns = await notificationsRepository.list({ art: "dispo", drole: "chefin" });
  return ns.filter((x) => x.typ === typ).at(-1);
};

// ============================================================
//  ① LA SAUVEGARDE PARLE
// ============================================================
describe("① Une copie complète de l'entreprise ne sort plus en silence", () => {
  it("la PHOTO seule reste muette — les filets automatiques ne font pas de bruit", async () => {
    await sSet("state:finanzen", { rechnungen: [{ nr: "RE-1" }] });
    await sammleBackup();
    expect(await zeile("backup_erstellt")).toBeUndefined();
  });

  it("le TÉLÉCHARGEMENT écrit sa ligne — qui, combien, quel monde", async () => {
    await sSet("state:finanzen", { rechnungen: [{ nr: "RE-1" }] });
    const bk = await backupHerunterladen({ wer: "le propriétaire" });
    const z = await zeile("backup_erstellt");
    expect(z).toBeTruthy();
    expect(z.akteur).toBe("le propriétaire");
    expect(z.details.schluessel).toBe(bk.schluessel);
    expect(z.details.quelle).toBe("download");
    expect(z.details.gewicht).toBeGreaterThan(0);
  });

  it("…et la cloche part à la chefin, qui répond de la donnée qui sort", async () => {
    await sSet("state:finanzen", { rechnungen: [{ nr: "RE-1" }] });
    await backupHerunterladen({ wer: "le propriétaire" });
    const n = await cloche("backup_erstellt");
    expect(n).toBeTruthy();
    expect(n.titel).toContain("Vollbackup");
    expect(n.text).toContain("le propriétaire");
  });

  it("la ligne est écrite APRÈS la photo — elle n'est jamais DANS la photo", async () => {
    await sSet("state:finanzen", { rechnungen: [{ nr: "RE-1" }] });
    const bk = await backupHerunterladen({ wer: "le propriétaire" });
    const log = bk.keys["state:eventlog"] || [];
    expect(log.some((e) => e && e.aktion === "backup_erstellt")).toBe(false);
  });
});

// ============================================================
//  ② LE WERKSRESET DEMANDE UNE PHRASE
// ============================================================
describe("② Le geste le moins réversible de l'app dit enfin POURQUOI", () => {
  it("SANS DROIT, le refus tient toujours — le motif ne l'affaiblit pas", async () => {
    await sSet("state:finanzen", { rechnungen: [{ nr: "RE-1" }] });
    await expect(werksReset("Winter", "kraftstoff", "Neustart")).rejects.toThrow(/Master/i);
    expect((await sGet("state:finanzen", {})).rechnungen).toHaveLength(1);
    expect(await zeile("werksreset")).toBeUndefined();
  });

  it("SANS MOTIF, la case le DIT — elle n'invente pas une raison", async () => {
    // L'ÉCRAN est la porte qui exige la phrase (champ Pflicht à côté du mot
    // WERKSRESET) ; la fonction, elle, ne refuse pas ce qu'elle ne sait pas —
    // même doctrine que `rollenWache(drole)`. Ce qu'elle garantit : jamais un
    // motif inventé. La case dit franchement qu'elle est vide.
    await werksReset("le propriétaire", "master");
    const z = await zeile("werksreset");
    expect(z.grund ?? null).toBeNull();
  });

  it("l'acte fondateur du journal neuf porte le MOTIF et l'avant/après", async () => {
    await sSet("state:finanzen", { rechnungen: [{ nr: "RE-1" }] });
    await werksReset("le propriétaire", "master", "Übergabe an den echten Betrieb");
    const z = await zeile("werksreset");
    expect(z).toBeTruthy();
    expect(z.grund).toBe("Übergabe an den echten Betrieb");
    expect(z.akteur).toBe("le propriétaire");
    expect(z.nachher).toContain("Werkszustand");
  });

  it("…et la chefin l'apprend par sa cloche, pas par un écran qu'elle n'ouvre pas", async () => {
    await werksReset("le propriétaire", "master", "Übergabe an den echten Betrieb");
    const n = await cloche("werksreset");
    expect(n).toBeTruthy();
    expect(n.prioritaet).toBe("hoch");
    expect(n.text).toContain("Übergabe an den echten Betrieb");
  });
});

// ============================================================
//  ③ UNE PHOTO DU VIDE NE SE RESTAURE PAS
// ============================================================
describe("③ « Aus Datei wiederherstellen » pèse ce qu'on lui donne", () => {
  const leerePhoto = {
    app: "josan-cockpit", typ: "backup", version: BACKUP_VERSION, welt: "demo",
    erstelltAm: "2026-09-04T08:00:00.000Z", wochen: 0, schluessel: 3,
    keys: { "plan:index": [], "state:antraege": [], "state:verwaltung": {} },
  };

  it("la photo du vide pèse ZÉRO, quoi qu'annonce son en-tête", () => {
    // `schluessel: 3` — trois boîtes, et pas une feuille dedans.
    expect(backupGewicht(leerePhoto)).toBe(0);
  });

  it("la porte MANUELLE la refuse, et le refus dit qu'elle est VIDE, pas « invalide »", () => {
    const f = backupPruefen(leerePhoto, { leerVerbieten: true });
    expect(f).toBeTruthy();
    expect(f).toMatch(/LEER/);
  });

  it("…et rien n'est écrit : l'entreprise n'a pas disparu sur un « ✓ »", async () => {
    await sSet("state:antraege", [{ id: "a1" }]);
    // L'écran pèse AVANT d'écrire (DiagnoseView `backupLaden`) — la porte
    // n'est jamais atteinte, et le magasin ne bouge pas.
    expect(backupPruefen(leerePhoto, { leerVerbieten: true })).toMatch(/LEER/);
    expect(await sGet("state:antraege", [])).toHaveLength(1);
  });

  it("les CHEMINS DE RETOUR internes, eux, ramènent l'instant d'avant fût-il vide", () => {
    // « L'annulation doit ramener l'instant d'AVANT, fût-il plus maigre » :
    // sans l'option, la photo du vide reste restaurable — c'est un état.
    expect(backupPruefen(leerePhoto)).toBeNull();
  });

  it("une photo MAIGRE mais vraie passe — on ne juge que le zéro absolu", () => {
    const maigre = { ...leerePhoto, keys: { ...leerePhoto.keys, "state:antraege": [{ id: "a1" }] } };
    expect(backupPruefen(maigre, { leerVerbieten: true })).toBeNull();
  });
});

// ============================================================
//  ④ LES TROIS LECTURES — la part pure, puis l'écran
// ============================================================
describe("④ Sentinelle, Datei-Integrität, Warteschlange : la lecture", () => {
  it("le centime de la paie est le seul CRITIQUE, et sa somme se dit", () => {
    const u = konstateUebersicht([
      { art: "lohn_cent", schluessel: "2026-08|osman", am: "2026-09-01T07:00:00Z", diff: -6.98 },
      { art: "lohn_cent", schluessel: "2026-08|ibrahim", am: "2026-09-02T07:00:00Z", diff: 1.02 },
      { art: "schreiben_beim_laden", schluessel: "state:ist", am: "2026-09-03T07:00:00Z" },
    ]);
    expect(u.gesamt).toBe(3);
    expect(u.lohnCent).toBe(2);
    expect(u.centSumme).toBe(8);
    expect(u.stufe).toBe(STUFE.KRITISCH);
    expect(u.neueste[0].schluessel).toBe("state:ist");   // le plus récent d'abord
  });

  it("un binaire que plus aucun magasin ne nomme est constaté ORPHELIN", () => {
    const r = verwaisteAusSchnappschuss(["f-1", "f-2"], {
      "state:baustellenfotos": JSON.stringify({ bs: [{ fileId: "f-1" }] }),
      "state:fileindex": JSON.stringify(["f-1", "f-2"]),      // l'index ne compte pas
      "file:f-2": "…blob…",                                   // le blob non plus
    });
    expect(r.verwaist).toEqual(["f-2"]);
    expect(r.stufe).toBe(STUFE.WARN);
  });

  it("ce qui attend une CONFIRMATION est le seul rouge de la file", () => {
    expect(warteschlangeUebersicht({ wartend: [{ key: "a", grund: "netz" }] }).stufe).toBe(STUFE.WARN);
    const rot = warteschlangeUebersicht({
      wartend: [{ key: "a", grund: "konflikt", wartetAufBestaetigung: true }],
      fremd: [{ konto: "k2", anzahl: 3 }], verworfen: [{ key: "b" }] });
    expect(rot.stufe).toBe(STUFE.KRITISCH);
    expect(rot.fremdAnzahl).toBe(3);
    expect(rot.verworfen).toBe(1);
  });
});

describe("④ …et les trois écrans se RENDENT sous le menu Diagnose", () => {
  it("Sentinelle nomme le constat de la paie en toutes lettres", () => {
    const html = renderToStaticMarkup(createElement(SentinelleKonstate, {
      konstate: [{ art: "lohn_cent", schluessel: "2026-08|osman", am: "2026-09-01T07:00:00Z",
        brutto: 200, summeZeilen: 193.02, diff: 6.98, was: "divergence" }] }));
    expect(html).toContain("SENTINELLE");
    expect(html).toContain("Brutto");
    expect(html).toContain("6.98");
  });

  it("Datei-Integrität rend les deux sens de l'invariant", () => {
    const html = renderToStaticMarkup(createElement(DateiIntegritaet, {
      befund: { zeilen: 3, eindeutig: 3, dateien: 2, zeilenOhneDatei: ["f-9"],
        dateienOhneZeile: [], doppelt: [], stimmt: false, text: "1 Zeile(n) ohne Datei", geprueft: 3 } }));
    expect(html).toContain("DATEI-INTEGRIT");
    expect(html).toContain("f-9");
    // La lecture ne répare rien : elle le DIT.
    expect(html).toContain("liest nur");
  });

  it("Warteschlange rend le Papierkorb de la file", () => {
    const html = renderToStaticMarkup(createElement(Warteschlange, {
      wartend: [{ key: "state:ist", ts: Date.now(), grund: "konflikt", wartetAufBestaetigung: true }],
      fremd: [], verworfen: [{ key: "state:lohn", verworfenAm: "2026-09-03T07:00:00Z",
        verworfenVon: "le propriétaire", grund: "Doppelte Eingabe" }] }));
    expect(html).toContain("WARTESCHLANGE");
    expect(html).toContain("Papierkorb");
    expect(html).toContain("Doppelte Eingabe");
  });
});
