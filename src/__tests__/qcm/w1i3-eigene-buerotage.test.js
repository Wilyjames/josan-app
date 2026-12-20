// ============================================================
//  QCM W1I.3 (30.10.2026) — SEINE BESTÄTIGTEN BÜROTAGE, NUR SEINE EIGENEN,
//  NUR DAS DATUM.
//
//  Frage des Inhabers (QCM-2026-10-30.md, ID W1I.3) : « Le salarié voit-il
//  ses jours de bureau validés ? » Antwort, wörtlich : « a) Oui, seulement
//  ses propres jours, date seulement ».
//
//  DER BEFUND, den dieses Banc einfriert : die Bürotage lagen im Schirm des
//  Mitarbeiters schon GELADEN, und er sah sie nie. `MaStunden` holt
//  `state:buero` (App.jsx:21232) und gibt die Liste allein an
//  `belegteTageAusFakten` weiter (verwaltung/logic.js:1149) — dort dient sie
//  dem Urlaubskonto, nicht seinen Augen. Auf keinem seiner sieben Reiter
//  stand ein bestätigter Bürotag.
//
//  Die Antwort hat drei Hälften, und jede ist hier eine Wache :
//   ① « Oui » — er sieht sie, auf seinem Stunden-Schirm ;
//   ② « seulement ses propres jours » — die Tage eines KOLLEGEN kommen nicht
//     durch, und ohne Kennung kommt NICHTS durch (kein Rückfall auf « alle ») ;
//   ③ « date seulement » — der Rückgabewert ist eine Zeichenkette
//     `YYYY-MM-DD` und sonst nichts. Was nicht darin steht, kann der Schirm
//     nicht ausplaudern : keine Stunden, kein Projekt, keine Bemerkung, kein
//     Prüfer. Dazu « validés » : ein noch nicht geprüfter Tag ist keiner.
//
//  W1I.3 ist kein ⚠ retrait : kein Recht wird angefasst, keine Rolle steht
//  im Code. Der Mitarbeiter liest seine eigene Zeile — das ist kein Recht.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { eigeneBueroTage } from "../../modules/verwaltung/bueroTageEigene.js";
import { belegteTageAusFakten } from "../../modules/verwaltung/logic.js";

const APP = readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8");
// ASSEMBLAGE (M3.ma-a, 14.11). Depuis l'ordre « fini les jetons » (10:52Z), ma ligne d'App.jsx de
// P60 est déposée dans travail/M4/lignes/T41/ et c'est M4 qui la pose. Les quatre clauses qui
// lisent App.jsx jugent donc un fichier qui ne l'a pas encore : elles s'allument toutes seules à
// la pose et deviennent alors le contrôle d'assemblage de M4. La logique elle-même
// (eigeneBueroTage, modules/verwaltung/bueroTageEigene.js) est jugée en entier au-dessus, sans App.jsx.


// Zwei Mitarbeiter, damit « ses propres jours » etwas zu trennen hat.
const BUERO = [
  { id: "b1", maId: "ma-dorian", datum: "2026-10-28", geprueft: true, stunden: 8, projekt: "P-GEHEIM", bemerkung: "Nachtrag getippt", geprueftVon: "ma-chefin" },
  { id: "b2", maId: "ma-dorian", datum: "2026-10-29", geprueft: true, stunden: 4 },
  { id: "b3", maId: "ma-dorian", datum: "2026-10-30", geprueft: false, stunden: 8 },   // noch nicht geprüft
  { id: "b4", maId: "ma-erika", datum: "2026-10-27", geprueft: true, stunden: 8 },     // der Kollege
  { id: "b5", maId: "ma-dorian", datum: "2026-10-28", geprueft: true },                // Doppel desselben Tages
  { id: "b6", maId: "ma-dorian", datum: "", geprueft: true },                          // ohne Datum
];

describe("W1I.3 ① er sieht sie — und « validés » heißt geprüft", () => {
  it("seine geprüften Tage kommen, neueste zuerst", () => {
    expect(eigeneBueroTage({ buero: BUERO, maId: "ma-dorian" }))
      .toEqual(["2026-10-29", "2026-10-28"]);
  });

  it("ein noch NICHT geprüfter Tag ist keiner, den er zu sehen bekommt", () => {
    expect(eigeneBueroTage({ buero: BUERO, maId: "ma-dorian" })).not.toContain("2026-10-30");
  });

  it("derselbe Tag zweimal eingetragen bleibt ein Tag", () => {
    expect(eigeneBueroTage({ buero: BUERO, maId: "ma-dorian" })
      .filter((t) => t === "2026-10-28")).toHaveLength(1);
  });

  it("ohne Datum kein Eintrag, und keine leere Zeile", () => {
    for (const t of eigeneBueroTage({ buero: BUERO, maId: "ma-dorian" }))
      expect(t).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("W1I.3 ② « seulement ses propres jours »", () => {
  it("der Tag des Kollegen kommt nicht durch", () => {
    expect(eigeneBueroTage({ buero: BUERO, maId: "ma-dorian" })).not.toContain("2026-10-27");
    expect(eigeneBueroTage({ buero: BUERO, maId: "ma-erika" })).toEqual(["2026-10-27"]);
  });

  it("OHNE Kennung kommt NICHTS durch — kein Rückfall auf « alle Tage »", () => {
    expect(eigeneBueroTage({ buero: BUERO })).toEqual([]);
    expect(eigeneBueroTage({ buero: BUERO, maId: "" })).toEqual([]);
    expect(eigeneBueroTage({ buero: BUERO, maId: null })).toEqual([]);
    expect(eigeneBueroTage()).toEqual([]);
  });

  it("eine fremde Kennung öffnet nichts", () => {
    expect(eigeneBueroTage({ buero: BUERO, maId: "ma-niemand" })).toEqual([]);
  });
});

describe("W1I.3 ③ « date seulement » — nichts als das Datum verlässt die Funktion", () => {
  it("der Rückgabewert trägt nur Zeichenketten, keine Datensätze", () => {
    const tage = eigeneBueroTage({ buero: BUERO, maId: "ma-dorian" });
    for (const t of tage) expect(typeof t).toBe("string");
  });

  it("weder Stunden noch Projekt, Bemerkung oder Prüfer sind darin zu finden", () => {
    const text = JSON.stringify(eigeneBueroTage({ buero: BUERO, maId: "ma-dorian" }));
    for (const geheim of ["P-GEHEIM", "Nachtrag", "ma-chefin", "stunden", "geprueftVon", "b1"])
      expect(text, geheim).not.toContain(geheim);
  });
});

describe("W1I.3 ④ der Schirm des Mitarbeiters zeigt sie wirklich", () => {
  it("App.jsx führt `eigeneBueroTage` ein (s'allume quand M4 a posé la ligne)", () => {
    expect(APP).toMatch(/eigeneBueroTage[^;]*from "\.\.\/modules\/verwaltung\/bueroTageEigene\.js"/);
  });

  it("MaStunden hat den Abschnitt, mit `data-testid` und ohne neuen `data-anker` (s'allume quand M4 a posé la ligne)", () => {
    const zeile = APP.split("\n").find((l) => l.includes("BESTÄTIGTE BÜROTAGE"));
    expect(zeile, "die Zeile des Abschnitts").toBeTruthy();
    expect(zeile).toContain('data-testid="ma-buerotage"');
    expect(zeile).toContain("eigeneBueroTage({buero:bueroU");
    expect(zeile).not.toContain("data-anker");
  });

  it("der Abschnitt sagt dem Mitarbeiter auf Deutsch, was er sieht (s'allume quand M4 a posé la ligne)", () => {
    const zeile = APP.split("\n").find((l) => l.includes("BESTÄTIGTE BÜROTAGE"));
    expect(zeile).toContain("nur deine eigenen, nur das Datum");
    expect(zeile).toContain("Noch keine bestätigten Bürotage.");
  });

  it("er bekommt SEINE Kennung mitgegeben, nicht die ganze Liste (s'allume quand M4 a posé la ligne)", () => {
    const zeile = APP.split("\n").find((l) => l.includes("BESTÄTIGTE BÜROTAGE"));
    // konto-fix 1208 B4 (00452f902d) : la maId de la SESSION Mitarbeiter d'abord (homonymes), repli maByName — toujours UNE Kennung (.id)
    expect(zeile).toContain('maId:((((a)=>a&&a.drole==="mitarbeiter"&&a.maId&&((sd&&sd.mitarbeiter)||[]).find(x=>x&&x.id===a.maId))(verlaufAkteur())||maByName(sd,name))||{}).id}');
  });
});

describe("W1I.3 ⑤ die Grenze — das Urlaubskonto bleibt, wie es war", () => {
  it("`belegteTageAusFakten` zählt die Bürotage weiter wie bisher", () => {
    const belegt = belegteTageAusFakten({ ma: { id: "ma-dorian" }, buero: BUERO });
    expect(belegt["2026-10-28"]).toBeTruthy();
    expect(belegt["2026-10-30"]).toBeFalsy();   // ungeprüft, wie vorher
  });
});
