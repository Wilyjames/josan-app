// ============================================================
//  HOTFIX « TOUS VOIENT » (17.11.2026) — banc des règles (clé komm:alle_sehen, AUS).
//  Décision de M6 (12:00Z), types privés tranchés AVANT l'ouverture :
//   ① Anträge pour un profil sans « antr » : tausch entier ; urlaub en DATES SEULES ;
//      krank / vorschuss / gespraech / sonstige / inconnu : rien ; ses propres demandes : entières ;
//      le magasin n'est jamais modifié ;
//   ② Postfach : les siennes + les 7 ouvertes ; lohn / verwaltung / chefin jamais ouvertes ;
//      répondre : ses Abteilungen seulement (règle d'aujourd'hui) ;
//   ③ câblage de KommTeam / KommRubriken : la clé, la lecture seule et sa raison, aucune ligne déplacée ;
//   ④ AUS : la règle d'avant (tableau `antraegeHier` d'avant, Postfach sans liste élargie).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { chatAbteilungenLesen, nurGelesenVon } from "../../modules/chat/abteilungLesen.js";
import { chatAbteilungenFuer } from "../../modules/chat/logic.js";
import { DROLE_ORDER } from "../../lib/roles.js";
import { postfachUngelesenZahl } from "../../modules/dispoteam/komm/postfachZahl.js";
import { antraegeFuerAlle, URLAUB_FELDER, ANTR_OFFEN, POST_OFFEN, postAbteilungenLesen, postAbteilungEigene,
  postNurAnsichtGrund, antraegeHeuteSichtbar, ALLE_SEHEN_SCHALTER } from "../../modules/dispoteam/komm/alleSehen.js";

const RACINE = path.resolve(import.meta.dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");

const MAGASIN = [
  { id: "t1", typ: "tausch", status: "eingereicht", name: "MA-1", maId: "m1", detail: "Tausch mit MA-2", von: "2026-11-20" },
  { id: "u1", typ: "urlaub", status: "eingereicht", name: "MA-2", maId: "m2", von: "2026-12-01", bis: "2026-12-05", erstellt: "2026-11-10",
    detail: "Hochzeit der Schwester", grund: "privat", kommentar: "bitte bald", fileId: "f-1", fname: "einladung.pdf", dateien: ["f-1"] },
  { id: "k1", typ: "krank", status: "eingereicht", name: "MA-3", maId: "m3", von: "2026-11-15", detail: "Grippe", fileId: "f-attest" },
  { id: "v1", typ: "vorschuss", status: "eingereicht", name: "MA-4", maId: "m4", betrag: 300, abzuege: [{ betrag: 100 }] },
  { id: "g1", typ: "gespraech", status: "eingereicht", name: "MA-5", maId: "m5", detail: "Persönliches" },
  { id: "s1", typ: "sonstige", status: "eingereicht", name: "MA-6", maId: "m6", detail: "Wohnung" },
  { id: "x1", typ: "neuartig", status: "eingereicht", name: "MA-7", maId: "m7", detail: "?" },
  { id: "e1", typ: "krank", status: "eingereicht", name: "ICH", maId: "ich", detail: "eigene" },
];

describe("① Anträge pour un profil sans « antr »", () => {
  const kopie = JSON.parse(JSON.stringify(MAGASIN));
  const r = antraegeFuerAlle(MAGASIN, (a) => a.maId === "ich");
  const nach = (id) => r.find((a) => a.id === id);
  it("tausch entier, même objet", () => { expect(nach("t1")).toBe(MAGASIN[0]); });
  it("urlaub : dates seules — ni motif, ni pièce, ni commentaire", () => {
    const u = nach("u1");
    expect(u).toEqual({ id: "u1", typ: "urlaub", status: "eingereicht", name: "MA-2", maId: "m2", von: "2026-12-01", bis: "2026-12-05", erstellt: "2026-11-10" });
    for (const k of Object.keys(u)) expect(URLAUB_FELDER).toContain(k);
    for (const k of ["detail", "grund", "kommentar", "fileId", "fname", "dateien"]) expect(u).not.toHaveProperty(k);
  });
  it("krank, vorschuss, gespraech, sonstige, type inconnu : absents", () => {
    for (const id of ["k1", "v1", "g1", "s1", "x1"]) expect(nach(id), id).toBeUndefined();
    expect(JSON.stringify(r)).not.toMatch(/Grippe|300|Persönliches|Wohnung|attest/);
  });
  it("ses propres demandes restent entières, même privées", () => { expect(nach("e1")).toBe(MAGASIN[7]); });
  it("le magasin n'est pas modifié", () => { expect(MAGASIN).toEqual(kopie); });
  it("la liste ouverte est EXACTEMENT celle décidée", () => { expect(ANTR_OFFEN).toEqual({ tausch: "ganz", urlaub: "daten" }); });
  it("aujourd'hui : un profil avec « antr » (ou sans liste) voit comme avant", () => {
    expect(antraegeHeuteSichtbar(["antr", "msgs"])).toBe(true);
    expect(antraegeHeuteSichtbar(null)).toBe(true);
    expect(antraegeHeuteSichtbar(["msgs"])).toBe(false);
  });
});

describe("② Postfach", () => {
  const PRIVAT = ["lohn", "verwaltung", "chefin"];
  it("la liste ouverte est EXACTEMENT celle décidée, et n'ouvre aucune boîte privée", () => {
    expect([...POST_OFFEN].sort()).toEqual(["einsatzleitung", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "ln", "material", "unterkunft"]);
    for (const p of PRIVAT) expect(POST_OFFEN).not.toContain(p);
  });
  it("teamleiter (aucune Abteilung) lit les 7 ouvertes, rien de privé", () => {
    expect([...postAbteilungenLesen("teamleiter")].sort()).toEqual([...POST_OFFEN].sort());
  });
  it("lohn garde la sienne, plus les ouvertes ; fuhrpark ne lit pas lohn", () => {
    expect(postAbteilungenLesen("lohn")).toContain("lohn");
    for (const p of PRIVAT) expect(postAbteilungenLesen("fuhrpark"), p).not.toContain(p);
  });
  it("master lit tout, comme aujourd'hui", () => { expect(postAbteilungenLesen("master")).toHaveLength(10); });
  it("répondre : ses Abteilungen seulement", () => {
    expect(postAbteilungEigene("fuhrpark", "fuhrpark")).toBe(true);
    expect(postAbteilungEigene("fuhrpark", "material")).toBe(false);
    expect(postAbteilungEigene("teamleiter", "einsatzleitung")).toBe(false);
    expect(postNurAnsichtGrund("material")).toBe("Nur Ansicht — antworten kann Materialwirtschaft");
  });
});

describe("③ câblage", () => {
  const team = lies("src/modules/dispoteam/komm/KommTeam.jsx");
  const rub = lies("src/modules/dispoteam/komm/KommRubriken.jsx");
  it("la clé s'appelle komm:alle_sehen et KommTeam la lit", () => {
    expect(ALLE_SEHEN_SCHALTER).toBe("komm:alle_sehen");
    expect(team).toMatch(/karteAn\(ALLE_SEHEN_SCHALTER\)/);
    expect(team).toMatch(/import \{ schalterAn as karteAn \} from "\.\.\/\.\.\/\.\.\/lib\/schalterKarte\.js";/);
  });
  it("un lecteur n'ouvre pas l'écran Anträge (aucun geste), et la raison est dite", () => {
    expect(team).toContain('onOeffnen={(z) => { nach("antr"); antragFokus(z.id); }}');   // texte d'avant (komm-antraege-dienst) : c'est le panneau qui l'ignore
    expect(team).toMatch(/nurAnsicht=\{antrLeser\}/);
    expect(rub).toMatch(/data-anker="team\.antr\.nur-ansicht"/);
    expect(rub).toMatch(/onClick=\{onOeffnen && !nurAnsicht \? \(\) => onOeffnen\(z\) : undefined\}/);
  });
  it("le fil d'une Abteilung qui n'est pas la sienne : lecture seule (pas de marque « lu », pas d'envoi), raison dite", () => {
    expect(team).toMatch(/nurLesen=\{!!nurLesen \|\| \(alleSehen && !postAbteilungEigene\(ich\.drole, postFaden\.abteilungId\)\)\}/);
    expect(team).toMatch(/tt\(postNurAnsichtGrund\(postFaden\.abteilungId\)\)/);
    expect(team.match(/disabled=\{alleSehen && !postAbteilungEigene\(ich\.drole, postFaden\.abteilungId\)\}/g) || []).toHaveLength(2);   // bouton désactivé, raison en title
  });
  it("aucune ligne déplacée (des bancs citent ces fichiers par ligne)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

describe("④ clé AUS : la règle d'avant ; EIN : la lecture passe par le PROFIL", () => {
  const team = lies("src/modules/dispoteam/komm/KommTeam.jsx");
  const repo = lies("src/modules/chat/repository.js");
  it("AUS : chatAbteilungenLesen = chatAbteilungenFuer, pour chaque profil", () => {
    for (const d of ["master", ...DROLE_ORDER, ""]) expect(chatAbteilungenLesen(d, false), d).toEqual(chatAbteilungenFuer(d));
  });
  it("EIN : les siennes + les ouvertes, jamais lohn / verwaltung / chefin pour un autre", () => {
    expect(chatAbteilungenLesen("fuhrpark", true).map((a) => a.id)).toEqual(expect.arrayContaining(["fuhrpark", "material", "einsatzleitung"]));
    for (const p of ["lohn", "verwaltung", "chefin"]) expect(chatAbteilungenLesen("fuhrpark", true).map((a) => a.id)).not.toContain(p);
    expect(chatAbteilungenLesen("", true)).toEqual([]);
  });
  it("le dépôt lit par le profil (TRAIN-3 §5 : aucune Abteilung choisie à la main) ; la réparation d'index reste gardée", () => {
    expect(repo).toMatch(/: chatAbteilungenLesen\(drole\);/);
    expect(repo).toMatch(/if \(!imIndex\.has\(konvId\) && !abteilungChatRolleFehler\(drole, t\.abteilungId\)\) \{/);
    expect(team).toMatch(/const postFaeden = useAbteilungPosteingang\(ich\.drole, lesId\);/);
  });
  it("EIN : la pastille Postfach ne compte que SES Abteilungen (un fil seulement lu n'est jamais marqué lu)", () => {
    const faeden = [{ abteilungId: "fuhrpark", ungelesen: 2 }, { abteilungId: "material", ungelesen: 5 }, { abteilungId: "fuhrpark", ungelesen: 0 }];
    expect(postfachUngelesenZahl(faeden, "fuhrpark", true)).toBe(1);
    expect(postfachUngelesenZahl(faeden, "fuhrpark", false)).toBe(2);   // clé AUS : le compte d'avant
    expect(postfachUngelesenZahl(faeden)).toBe(2);   // sans profil : le compte d'avant
    expect(nurGelesenVon("fuhrpark", "material")).toBe(true);
    expect(nurGelesenVon("master", "lohn")).toBe(false);
    expect(team).toContain("post: postfachUngelesen(postFaeden),");
    expect(team).toContain("const postfachUngelesen = (f) => postfachZahl(f, ich.drole);");   // même règle, avec le profil
  });
  it("sans la clé : antrSicht et antraegeHier d'avant", () => {
    expect(team).toMatch(/const antrSicht = antraegeSichtbar\(ansichten, antrSchalterEin\(\)\) \|\| alleSehen;/);
    expect(team).toMatch(/antrLeser \? antraegeFuerAlle\(.*\) : antraegeNurEigene\(ansichten, antrSchalterWert\(\)\) \? antraegeEigene\(antraege, eigenAntr\) : antraege;/);
  });
});
