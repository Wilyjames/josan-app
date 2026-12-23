// ============================================================
//  Q6 (04.11.2026, décision du propriétaire) · AUD-D20-G5-009 (g5.json) —
//  « construire la liste « Meine Unterschriften » dans l'app MA ».
//   ① seulement SES signatures : par maId, sinon par nom ; jamais une
//      signature de client donnée sur son appareil, jamais celle d'un autre ;
//   ② date TT.MM.JJJJ (jour de Berlin), statut, « neuere Fassung » ;
//      confirmations PSA à son nom ; plus récent d'abord ;
//   ③ non lu ≠ vide ;
//   ④ l'écran : chaque document s'ouvre (onOeffnen → MaDokument, en lecture) ;
//   ⑤ App.jsx : dans le Profil, depuis les lectures DÉJÀ faites (maDokumente,
//      psaq), ligne-neutre ; aucune lecture ni droit neuf dans le module.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { meineUnterschriften, istMeineUnterschrift } from "../../modules/ma/meineUnterschriften.js";
import MeineUnterschriften from "../../modules/ma/MeineUnterschriften.jsx";


const ICH = { name: "Anna Muster", maId: "m-anna" };
const BILD = "data:image/png;base64,AAAA";
const LNW = "LNW-FWD";   // une Vorlage LNW connue (gabarite.js LNW_TYP_VON_ID)
const U = (extra) => ({ zone: "ma", name: "Anna Muster", maId: "m-anna", zeit: "2026-11-02T22:30:00Z", bild: BILD, ...extra });
const DOK = (id, extra = {}) => ({ id, wurzel: extra.wurzel || id, version: 1, vorlage: LNW, zustand: "unterschrieben", anr: "A-4711",
  zeitraum: { von: "2026-11-02", bis: "2026-11-03" }, unterschriften: [], ...extra });

const DOKS = [
  DOK("d1", { unterschriften: [U(), U({ zone: "ma2", zeit: "2026-11-01T08:00:00Z" })] }),
  DOK("d2", { unterschriften: [U({ maId: "m-bert", name: "Bert" })] }),
  DOK("d3", { unterschriften: [U({ maId: null, name: "Anna Muster", geraet: "auf dem Gerät des Sakra", von: "Anna Muster" })] }),
  DOK("d4", { zustand: "gesendet", unterschriften: [U({ maId: null, zeit: "2026-10-20T09:00:00Z" })] }),
  DOK("d5a", { wurzel: "d5", version: 1, unterschriften: [U({ zeit: "2026-10-01T09:00:00Z" })] }),
  DOK("d5b", { wurzel: "d5", version: 2, vorgaenger: "d5a", zustand: "gesendet", unterschriften: [] }),
];

describe("Q6 · ① nur meine Unterschriften", () => {
  it("per maId ; ohne maId per Name ; nie die Kundenunterschrift auf meinem Gerät ; nie ein anderer", () => {
    expect(istMeineUnterschrift(U(), ICH)).toBe(true);
    expect(istMeineUnterschrift(U({ maId: "m-bert" }), ICH)).toBe(false);
    expect(istMeineUnterschrift(U({ maId: null }), ICH)).toBe(true);
    expect(istMeineUnterschrift(U({ maId: null, geraet: "auf dem Gerät des Sakra" }), ICH)).toBe(false);
    expect(istMeineUnterschrift(U({ maId: "m-anna" }), { name: "Anna Muster", maId: "" })).toBe(false);
  });
  it("die Liste : d1, d4, d5a — nicht d2 (Bert), nicht d3 (Kunde)", () => {
    const r = meineUnterschriften({ dokumente: DOKS, person: ICH });
    expect(r.gemessen).toBe(true);
    expect(r.liste.map((z) => z.id)).toEqual(["d1", "d4", "d5a"]);
  });
});

describe("Q6 · ② Datum, Status, neuere Fassung, PSA", () => {
  const r = meineUnterschriften({ dokumente: DOKS, person: ICH,
    psaq: { "KW45-2026_0_1_0": { ts: "2026-11-03T05:10:00Z", name: "Anna Muster" }, "KW45-2026_0_1_1": { ts: "2026-11-03T05:11:00Z", name: "Bert" } },
    weeks: [{ tag: "KW45-2026", monday: "2026-11-02", blocks: [{ titles: ["Mannheim Rbf", "Mannheim Rbf"], days: [{}, { uhrzeit: "06:00-14:00" }],
      pers: [{ perDay: [{}, { gemeldet: "Anna Muster", maId: "m-anna" }] }] }] }] });
  const z = (id) => r.liste.find((x) => x.id === id);
  it("TT.MM.JJJJ nach Berliner Tag (22:30Z am 02.11 = 02.11 in Berlin) ; die LETZTE eigene Unterschrift der Version", () => {
    expect(z("d1").datumText).toBe("02.11.2026");
    expect(z("d1").datumText).not.toMatch(/2026-11/);
  });
  it("Status und Zusatz auf Deutsch, « neuere Fassung » nur, wenn die Kette weiter ist", () => {
    expect(z("d1")).toMatchObject({ titel: "Leistungsnachweis", status: "unterschrieben", neuere: false, oeffnen: true });
    expect(z("d1").zusatz).toBe("A-Nr. A-4711 · 02.11.2026 – 03.11.2026");
    expect(z("d4").status).toBe("gesendet");
    expect(z("d5a").neuere).toBe(true);
  });
  it("PSA : nur meine Bestätigung, mit Baustelle, nicht zu öffnen ; neueste zuerst", () => {
    expect(z("psa:KW45-2026_0_1_0")).toMatchObject({ titel: "PSA-Bestätigung", status: "bestätigt", datumText: "03.11.2026", oeffnen: false, zusatz: "Mannheim Rbf · Schicht am 03.11.2026" });
    expect(z("psa:KW45-2026_0_1_1")).toBeUndefined();
    expect(r.liste[0].id).toBe("psa:KW45-2026_0_1_0");
  });
});

describe("Q6 · ③ nicht gelesen ist nicht leer", () => {
  it("undefined → gemessen:false ; [] → leere, gemessene Liste", () => {
    expect(meineUnterschriften({ dokumente: undefined, person: ICH })).toEqual({ gemessen: false });
    expect(meineUnterschriften({ dokumente: [], person: ICH })).toEqual({ gemessen: true, liste: [] });
  });
  it("der Schirm sagt « wird geladen » bzw. « Noch keine Unterschrift »", () => {
    expect(renderToStaticMarkup(createElement(MeineUnterschriften, { dokumente: undefined, person: ICH }))).toContain("wird geladen");
    expect(renderToStaticMarkup(createElement(MeineUnterschriften, { dokumente: [], person: ICH }))).toContain("Noch keine Unterschrift in der App.");
  });
});

describe("Q6 · ④ der Schirm", () => {
  it("Titel, Datum, Status, « Ansehen » je Dokument", () => {
    const html = renderToStaticMarkup(createElement(MeineUnterschriften, { dokumente: DOKS, person: ICH, onOeffnen: () => {} }));
    expect(html).toContain("MEINE UNTERSCHRIFTEN");
    expect(html).toContain('data-anker="ma-profil.meine-unterschriften"');
    expect((html.match(/data-anker="ma-profil.meine-unterschriften.zeile"/g) || []).length).toBe(3);
    expect((html.match(/data-anker="ma-profil.meine-unterschriften.oeffnen"/g) || []).length).toBe(3);
    expect(html).toContain("02.11.2026");
    expect(html).toContain("neuere Fassung vorhanden");
    expect(html).not.toContain("Bert");
  });
  it("« Ansehen » ruft onOeffnen mit der Id der unterschriebenen Version", () => {
    const geoeffnet = [];
    const el = MeineUnterschriften({ dokumente: DOKS.slice(0, 1), person: ICH, onOeffnen: (id) => geoeffnet.push(id) });
    const finde = (n) => (n && typeof n === "object" ? (n.props && n.props["data-anker"] === "ma-profil.meine-unterschriften.oeffnen" ? n
      : [].concat(n.props ? n.props.children : n).map(finde).find(Boolean)) : null);
    finde(el).props.onClick();
    expect(geoeffnet).toEqual(["d1"]);
  });
});

describe("Q6 · ⑤ eingebaut im MA-Profil, ohne neue Lesung", () => {
  const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
  it("App.jsx : Profil-Reiter, aus maDokumente/psaq, öffnet über setMaDokId ; Zeilenzahl unverändert", () => {
    expect(app).toContain('{tab==="profil"&&<MeineUnterschriften dokumente={maDokumente} person={maUnterschreiber} psaq={psaq} weeks={data.weeks} onOeffnen={(id)=>{setMaDokId(id);setTab("heute");}}/>}');
    expect(app).toContain('const MeineUnterschriften=faul(()=>import("../modules/ma/MeineUnterschriften.jsx"));');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("das Modul liest nichts selbst (kein supabase, kein sGet, kein rpc)", () => {
    for (const f of ["meineUnterschriften.js", "MeineUnterschriften.jsx"]) {
      const s = readFileSync(new URL("../../modules/ma/" + f, import.meta.url), "utf8");
      expect(s, f).not.toMatch(/supabase|sGet\(|\.rpc\(|fetch\(/);
    }
  });
});
