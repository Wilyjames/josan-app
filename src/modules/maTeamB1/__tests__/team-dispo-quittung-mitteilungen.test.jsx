// 08.11.2026 · LAUF 4 · B1-r2 — M4 (rejet C.rel-k4) : CE QUE LE JETON NE DOIT PAS PERDRE DE MaChat.
//  ① la ligne « Disposition » ouvre le fil MA ↔ Dispo ; l'envoi a la forme de sendDispo (from:"ma", topic, rm:true) ;
//  ② la lecture n'est quittancée (rm) que si `quittiert` (maAnsichtLesequittung(viewAs)) — jamais en vue empruntée ;
//  ③ Nur-Ansicht : pas de barre d'écriture, le mot de la Nur-Ansicht ;
//  ④ la pastille « Mitteilungen » = zaehleUngelesen de la cloche du MA, plus de 0 forcé.
//  Contre-preuve : ①④ ROUGE sur bb064a9b9e (onDisposition non relié, mitteilungen: 0).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { dispoNachricht, alsGelesen } from "../dispoFaden.js";
import DispoFaden from "../DispoFaden.jsx";
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const ME = { id: "ma-13" };
const MSGS = [{ id: "d1", maId: "ma-13", from: "dispo", text: "Verfügbarkeit für KW 47 melden", ts: "2026-11-09T07:10:00Z", rm: false },
  { id: "x", maId: "ma-7", from: "dispo", text: "fremd", ts: "2026-11-09T07:11:00Z", rm: false }];

describe("Team MA · Disposition, quittance, Mitteilungen", () => {
  it("① l'envoi a la forme de sendDispo", () => {
    const n = dispoNachricht({ me: ME, name: "MA-13", topic: "lohn", text: "  Frage  ", jetzt: new Date("2026-11-09T09:00:00Z") });
    expect(n).toMatchObject({ maId: "ma-13", name: "MA-13", from: "ma", topic: "lohn", text: "Frage", ts: "2026-11-09T09:00:00.000Z", rd: false, rm: true });
    expect(dispoNachricht({ me: ME, text: "   " })).toBe(null);
  });
  it("② quittance seulement si quittiert, et seulement pour ce MA", () => {
    expect(alsGelesen(MSGS, "ma-13", false)).toBe(MSGS);
    const g = alsGelesen(MSGS, "ma-13", true);
    expect(g.find((m) => m.id === "d1").rm).toBe(true);
    expect(g.find((m) => m.id === "x").rm).toBe(false);
  });
  it("③ fil : messages du MA seulement ; Nur-Ansicht sans barre d'écriture", () => {
    const h = renderToStaticMarkup(<DispoFaden me={ME} name="MA-13" msgs={MSGS} />);
    expect(h).toContain("Verfügbarkeit für KW 47 melden"); expect(h).not.toContain("fremd"); expect(h).toContain("mx-comp");
    const r = renderToStaticMarkup(<DispoFaden me={ME} name="MA-13" msgs={MSGS} nurLesen quittiert={false} />);
    expect(r).not.toContain("mx-comp"); expect(r).toContain(MA_ANSICHT_SPERRWORT);
  });
  it("①④ le conteneur relie la Dispo, la quittance et la cloche", () => {
    const s = readFileSync(join(M, "TeamMaB1.jsx"), "utf8");
    expect(s).toMatch(/z\.art === "dispo"\) return setAnsicht\("dispo"\)/);
    expect(s).toMatch(/maAnsichtLesequittung\(viewAs\)\.quittiert/);
    expect(s).toMatch(/zaehleUngelesen\(glocke\.list\)/);
    expect(s).not.toMatch(/mitteilungen: 0/);
  });
});
