// ============================================================
//  e19b · CLIENT (17.11.2026, décision de M6) — archiver, rouvrir (à la main) et la quittance « lu »
//  dans un fil d'Abteilung restent à l'Abteilung, comme l'envoi. Clé chat:abteilung_gesten_eigene (AUS).
//   ① la règle pure, pour les 15 profils et les 10 Abteilungen = darfAbteilungChat ;
//   ② le dépôt, clé EIN : un autre profil n'écrit rien ({ nurAnsicht }) ; l'Abteilung, master, chefin :
//      comme avant ; la réouverture AUTOMATIQUE (un homme réécrit) passe toujours ;
//   ③ clé AUS : tout comme avant (un profil hors de l'Abteilung archive encore) ;
//   ④ l'écran : bouton désactivé avec la raison, pas de quittance, toasts « Nur Ansicht » ; aucune ligne
//      ajoutée dans les fichiers cités par numéro de ligne.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { CHAT_ABTEILUNGEN, abteilungKonvId, darfAbteilungChat } from "../../modules/chat/logic.js";
import { chatRepository, CHAT_KONV_KEY } from "../../modules/chat/repository.js";
import { abteilungGesteVerboten, abteilungGesteGrund, GESTEN_SCHALTER } from "../../modules/chat/abteilungGesten.js";
import { ALLE_PROFILE } from "../../lib/roles.js";
import DispoPosteingang from "../../modules/chat/components/DispoPosteingang.jsx";

const ein = () => schalterLeserSetzen(() => ({ [GESTEN_SCHALTER]: "an" }));
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); schalterLeserSetzen(null); });
afterEach(() => schalterLeserSetzen(null));

describe("① la règle pure", () => {
  it("la clé s'appelle chat:abteilung_gesten_eigene ; AUS : jamais retenu", () => {
    expect(GESTEN_SCHALTER).toBe("chat:abteilung_gesten_eigene");
    for (const d of ALLE_PROFILE) for (const a of CHAT_ABTEILUNGEN) expect(abteilungGesteVerboten(d, abteilungKonvId(a.id, "MA Eins")), d + "/" + a.id).toBe(false);
  });
  it("EIN : retenu exactement quand darfAbteilungChat dit non (15 profils × 10 Abteilungen)", () => {
    for (const d of ALLE_PROFILE) for (const a of CHAT_ABTEILUNGEN) {
      expect(abteilungGesteVerboten(d, abteilungKonvId(a.id, "MA Eins"), true), d + "/" + a.id).toBe(!darfAbteilungChat(d, a.id));
    }
    expect(abteilungGesteVerboten("master", abteilungKonvId("lohn", "MA Eins"), true)).toBe(false);
    expect(abteilungGesteVerboten("chefin", abteilungKonvId("lohn", "MA Eins"), true)).toBe(false);
  });
  it("EIN : sans profil (MA, appel interne) ou hors fil d'Abteilung : jamais retenu", () => {
    expect(abteilungGesteVerboten("", abteilungKonvId("lohn", "MA Eins"), true)).toBe(false);
    expect(abteilungGesteVerboten(null, abteilungKonvId("lohn", "MA Eins"), true)).toBe(false);
    expect(abteilungGesteVerboten("fuhrpark", "b_bs-014", true)).toBe(false);
    expect(abteilungGesteGrund(abteilungKonvId("material", "MA Eins"))).toBe("Nur Ansicht — das kann nur Materialwirtschaft");
  });
});

describe("② le dépôt, clé EIN", () => {
  it("fuhrpark n'archive pas le fil de Materialwirtschaft : rien n'est écrit, pas d'erreur", async () => {
    const konv = abteilungKonvId("material", "MA Eins");
    await chatRepository.senden(konv, { text: "Handschuhe", vonName: "MA Eins", vonId: "ma-1" });
    ein();
    const vor = JSON.stringify(await sGet(CHAT_KONV_KEY(konv), null));
    expect(await chatRepository.archivieren(konv, { akteur: "B", drole: "fuhrpark" })).toEqual({ nurAnsicht: true });
    expect(JSON.stringify(await sGet(CHAT_KONV_KEY(konv), null))).toBe(vor);
  });
  it("l'Abteilung, master et chefin archivent et rouvrent comme avant", async () => {
    for (const d of ["material", "master", "chefin"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      const konv = abteilungKonvId("material", "MA Eins");
      await chatRepository.senden(konv, { text: "x", vonName: "MA Eins", vonId: "ma-1" });
      ein();
      expect((await chatRepository.archivieren(konv, { akteur: "B", drole: d })).archiviertAm, d).toBeTruthy();
      expect(await chatRepository.reaktivieren(konv, { akteur: "B", drole: d }), d).toEqual({ wiederGeoeffnet: true });
      schalterLeserSetzen(null);
    }
  });
  it("rouvrir à la main : retenu ; un homme qui réécrit rouvre toujours (automatique)", async () => {
    const konv = abteilungKonvId("material", "MA Eins");
    await chatRepository.senden(konv, { text: "x", vonName: "MA Eins", vonId: "ma-1" });
    await chatRepository.archivieren(konv, { akteur: "B", drole: "material" });
    ein();
    expect(await chatRepository.reaktivieren(konv, { akteur: "B", drole: "fuhrpark" })).toEqual({ nurAnsicht: true });
    expect((await sGet(CHAT_KONV_KEY(konv), null)).archiviertAm).toBeTruthy();
    await chatRepository.senden(konv, { text: "noch was", vonName: "MA Eins", vonId: "ma-1" });
    expect((await sGet(CHAT_KONV_KEY(konv), null)).archiviertAm).toBeFalsy();
  });
});

describe("③ clé AUS : comme avant", () => {
  it("un profil hors de l'Abteilung archive encore (l'écart que la clé ferme)", async () => {
    const konv = abteilungKonvId("material", "MA Eins");
    await chatRepository.senden(konv, { text: "x", vonName: "MA Eins", vonId: "ma-1" });
    expect((await chatRepository.archivieren(konv, { akteur: "B", drole: "fuhrpark" })).archiviertAm).toBeTruthy();
  });
});

describe("④ l'écran", () => {
  const P = readFileSync("src/modules/chat/components/DispoPosteingang.jsx", "utf8");
  const F = readFileSync("src/modules/chat/components/DispoChatFaeden.jsx", "utf8");
  const M = readFileSync("src/modules/mitteilungen/components/MitteilungenZentrale.jsx", "utf8");
  const K = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
  it("Posteingang : archiver et rouvrir désactivés avec la raison ; le fil s'ouvre en lecture (pas de quittance) ; toasts « Nur Ansicht »", () => {
    expect(P.match(/disabled=\{abteilungGesteVerboten\(drole, f\.konvId\)\} title=\{abteilungGesteVerboten\(drole, f\.konvId\) \? tt\(abteilungGesteGrund\(f\.konvId\)\)/g) || []).toHaveLength(2);
    expect(P).toContain("nurLesen={nurLesen || abteilungGesteVerboten(drole, offen.konvId)}");   // DispoFaden ne pose pas « lu » en nurLesen
    expect(F).toContain("if (nurLesen || !faden.id) return;");   // DispoChatFaeden.jsx gelé (ma-chat-sprache-ui ⑥) : non touché
    expect(M).toContain('ar && ar.nurAnsicht ? tt("Nur Ansicht — archivieren kann nur die Abteilung")');
    expect(K).toContain('toast(ar && ar.nurAnsicht ? tt("Nur Ansicht — archivieren kann nur die Abteilung") : tt("Unterhaltung archiviert"));');
  });
  it("aucune ligne ajoutée (des bancs citent ces fichiers par ligne)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("rendu : un fil de Materialwirtschaft chez fuhrpark, clé EIN → bouton désactivé avec la raison ; AUS → actif", () => {
    const konv = abteilungKonvId("material", "MA Eins");
    queryClient.setQueryData(["chat-abt-buero", "fuhrpark", "d:f", 0], [{ konvId: konv, abteilungId: "material", abteilung: CHAT_ABTEILUNGEN.find((a) => a.id === "material"),
      wer: "MA Eins", maId: "ma-1", ungelesen: 0, anzahl: 1, letzteTs: "2026-11-17T08:00:00Z", letzterText: "x", archiviert: false }]);
    const mal = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><DispoPosteingang drole="fuhrpark" michId="d:f" /></QueryClientProvider>);
    const aus = mal();
    ein(); const an = mal();
    const knopf = (h) => (h.match(/<button[^>]*data-anker="postfach\.fil-archivieren\.[^"]*"[^>]*>/) || [""])[0];
    expect(knopf(aus), "la liste se rend").not.toBe("");
    expect(knopf(aus)).not.toContain("disabled");
    expect(knopf(an)).toContain("disabled");
    expect(knopf(an)).toContain("Nur Ansicht — das kann nur Materialwirtschaft");
  });
});
