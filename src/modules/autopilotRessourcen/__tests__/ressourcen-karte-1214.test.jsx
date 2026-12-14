// ============================================================
//  AUTO-RES (14.12) · la carte des Ressourcen chez la GF : un seul compteur (je_bereich d'AUTO), clés AUS = rien lu,
//  erreur / droit refusé / serveur sans je_bereich = rien à l'écran ; montée sur une ligne EXISTANTE de GfCockpit.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RessourcenKarte, { ressourcenZahlen, ressourcenKarteLaden, RessourcenKarteAnsicht, RES_BEREICH } from "../RessourcenKarte.jsx";
import { autopilotAn } from "../../../lib/autopilot/autopilot.js";

const AN = { automatisch_heute: 52, einspruch: 3, je_bereich: { ressourcen: { automatisch_heute: 12, einspruch: 2 }, planung: { automatisch_heute: 40, einspruch: 1 } } };

describe("ressourcenZahlen : le bereich « ressourcen » de je_bereich", () => {
  it("lit les deux comptes ; bereich absent = 0 ; valeurs illisibles = 0", () => {
    expect(RES_BEREICH).toBe("ressourcen");
    expect(ressourcenZahlen(AN)).toEqual({ erledigt: 12, wartet: 2 });
    expect(ressourcenZahlen({ je_bereich: {} })).toEqual({ erledigt: 0, wartet: 0 });
    expect(ressourcenZahlen({ je_bereich: { ressourcen: { automatisch_heute: -1, einspruch: 1.5 } } })).toEqual({ erledigt: 0, wartet: 0 });
  });
  it("rien à montrer : réponse absente, erreur, serveur d'hier (sans je_bereich), forme inconnue", () => {
    for (const r of [null, undefined, "x", { fehler: "nicht geladen" }, { automatisch_heute: 3 }, { je_bereich: [] }, { je_bereich: "x" }]) expect(ressourcenZahlen(r)).toBeNull();
  });
});

describe("ressourcenKarteLaden : AUS rien lu ; AN une lecture ; toute erreur = rien", () => {
  it("AUS : la lecture n'est jamais appelée", async () => {
    const lesen = vi.fn(async () => AN);
    expect(await ressourcenKarteLaden({ an: false, lesen })).toBeNull();
    expect(lesen).not.toHaveBeenCalled();
  });
  it("AN : une lecture, les chiffres ; rejet (42501 hors Leitung, 55000) → null", async () => {
    const lesen = vi.fn(async () => AN);
    expect(await ressourcenKarteLaden({ an: true, lesen })).toEqual({ erledigt: 12, wartet: 2 });
    expect(lesen).toHaveBeenCalledTimes(1);
    expect(await ressourcenKarteLaden({ an: true, lesen: async () => { throw new Error("42501"); } })).toBeNull();
    expect(await ressourcenKarteLaden({ an: true, lesen: async () => ({ fehler: "Was das Netz heute selbst erledigt hat, konnte nicht geladen werden." }) })).toBeNull();
  });
});

describe("la vue et le montage", () => {
  it("clés AUS par défaut : rien rendu ; AN sans chiffres encore : rien", () => {
    expect(autopilotAn("res")).toBe(false);
    const lesen = vi.fn();
    expect(renderToStaticMarkup(<RessourcenKarte lesen={lesen} />)).toBe("");
    expect(renderToStaticMarkup(<RessourcenKarte an lesen={lesen} />)).toBe("");
  });
  it("vue : textes allemands, deux chiffres, aucun nom", () => {
    const html = renderToStaticMarkup(<RessourcenKarteAnsicht z={{ erledigt: 12, wartet: 2 }} />);
    for (const w of ["Ressourcen", "Heute automatisch erledigt", "Wartet auf dich", ">12<", ">2<", "Einspruch läuft"]) expect(html).toContain(w);
    expect(html).toContain('data-res-karte="1214"');
    expect(/<select|type="(date|time)"/.test(html)).toBe(false);
  });
  it("GfCockpit : import et montage sur des lignes EXISTANTES (14 et 508), avant tout « // »", () => {
    const L = fs.readFileSync(path.join(process.cwd(), "src/modules/koordination/components/GfCockpit.jsx"), "utf8").split("\n");
    const vor = (z, s) => { const i = z.indexOf(s); const c = z.indexOf("//"); return i >= 0 && (c < 0 || i < c); };
    expect(vor(L[13], 'import RessourcenKarte from "../../autopilotRessourcen/RessourcenKarte.jsx";')).toBe(true);
    expect(vor(L[507], "<GfKette kompass={kompass} akteur={akteur} oeffne={oeffne} /><RessourcenKarte />")).toBe(true);
    expect(L.filter((z) => z.includes("<RessourcenKarte")).length).toBe(1);
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/autopilotRessourcen/RessourcenKarte.jsx"), "utf8");
    expect(/\b(?!1px)\d+(\.\d+)?px\b/.test(src)).toBe(false);
    expect(/#000\b/.test(src)).toBe(false);
  });
});
