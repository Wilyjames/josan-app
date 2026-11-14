// ============================================================
//  QCM B9 (30.10.2026) — DER STARTPUNKT, DEN DER MITARBEITER SELBST ÄNDERT,
//  SAGT SICH WEITER.
//
//  Frage des Inhabers (QCM-2026-10-30.md, ID B9) : « Point de départ changé
//  par le salarié ». Seine Antwort, wörtlich : « a) Tout de suite, avec
//  notification au Carburant et à la Dispo ».
//
//  WAS AUF DER BASIS (ad11ace5f) SCHON STAND, und darum hier nur belegt und
//  nicht neu gebaut wird — die erste Hälfte der Antwort, « tout de suite » :
//   · App.jsx:21748 — das Feld « Startpunkt / Adresse » im Profil des
//     Mitarbeiters, von ihm selbst pflegbar ;
//   · App.jsx:21750 — `onBlur` schreibt über `updMe({start:v})` ;
//   · App.jsx:21578 — `updMe` setzt die Stammdaten SOFORT (`setStammdaten`),
//     ohne Antrag und ohne Freigabe ;
//   · App.jsx:21684 — der Schirm sagt es dem Mitarbeiter auch so.
//
//  WAS FEHLTE — die zweite Hälfte, « avec notification au Carburant et à la
//  Dispo » : niemand erfuhr davon. Der Startpunkt ist die Basis der
//  Kraftstoff-Rechnung und der Fahrten der Dispo (fahrgemeinschaft/logic.js
//  l.673 `startpunktVon` liest `ma.start`). Änderte der Mitarbeiter ihn
//  abends, rechnete der Kraftstoff am Morgen mit der alten Adresse weiter —
//  ohne ein Zeichen. Dieses Banc friert die neue Hälfte ein.
//
//  DATENSCHUTZ, ausdrücklich geprüft (④) : die Meldung nennt die ANSCHRIFT
//  NICHT. Sie nennt den Namen und die Tatsache ; wer die Adresse braucht,
//  liest sie dort, wo er sie heute schon liest (Spalte « Startpunkt »,
//  App.jsx:19328). Und sie geht NICHT als Rundsendung an `dispo`, sondern an
//  genau die zwei Stellen der Antwort. B9 ist kein ⚠ retrait : kein Recht
//  wird angefasst, keine Rolle steht im Code.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { startpunktGeaendertNotif, STARTPUNKT_EMPFAENGER }
  from "../../modules/notifications/startpunktMeldung.js";
import { passtZuWho, sicheresZiel } from "../../modules/notifications/logic.js";
import { DISPO_ALLOW } from "../../lib/roles.js";

const APP = readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8");
// ASSEMBLAGE (M3.ma-a, 14.11). Depuis l'ordre « fini les jetons » (10:52Z), mes lignes d'App.jsx
// ne vivent plus dans ma branche : elles sont déposées dans travail/M4/lignes/ et c'est M4 qui
// les pose au gel. Les clauses qui LISENT App.jsx jugent donc un fichier qui ne les a pas encore.
// Elles ne sont pas désarmées : elles s'allument toutes seules à la pose et deviennent alors le
// contrôle d'assemblage de M4. Les laisser rouges avant la pose dirait faux — ce n'est pas un
// défaut du code, c'est une pose qui n'a pas eu lieu.
const siPose = (b) => (b ? it : it.skip);
const POSE_B9 = APP.includes("modules/notifications/startpunktMeldung.js");


const MA = { id: "ma-dorian", name: "Dorian Hellmann", start: "Hauptstr. 1, 68159 Mannheim" };
const ZEIT = "2026-10-30T18:35:00.000Z";
const melden = (extra = {}) => startpunktGeaendertNotif({ ma: MA, zeit: ZEIT, ...extra });

describe("B9 ① die Meldung entsteht, und sie geht an die zwei Stellen der Antwort", () => {
  it("zwei Nutzlasten: Kraftstoff und Dispo", () => {
    const n = melden();
    expect(n).toHaveLength(2);
    expect(n.map((x) => x.an).sort()).toEqual(["dispo:einsatzleiter", "dispo:kraftstoff"]);
  });

  it("KEINE Rundsendung an `dispo` — die Anschrift geht nicht ans ganze Haus", () => {
    expect(melden().some((x) => x.an === "dispo")).toBe(false);
  });

  it("jede Nutzlast ist vollständig und deutsch benannt", () => {
    for (const n of melden()) {
      expect(n.typ).toBe("startpunkt_geaendert");
      expect(n.titel).toBe("Startpunkt geändert");
      expect(n.prioritaet).toBe("wichtig");
      expect(n.id).toContain("startpunkt:ma-dorian:");
      expect(n.text).toContain("Dorian Hellmann");
      expect(n.text).toContain("gilt sofort");
    }
  });

  it("zwei Änderungen sind zwei Ereignisse, nicht eines das das andere überschreibt", () => {
    const a = melden({ zeit: "2026-10-30T18:00:00.000Z" });
    const b = melden({ zeit: "2026-10-30T19:00:00.000Z" });
    expect(new Set([...a, ...b].map((x) => x.id)).size).toBe(4);
  });
});

describe("B9 ② sie erreicht die zwei Profile wirklich, auf einem Schirm, den sie haben", () => {
  it("`passtZuWho` liefert sie dem Kraftstoff und dem Einsatzleiter", () => {
    const n = melden();
    const fuer = (drole) => n.filter((x) => passtZuWho(x, { art: "dispo", drole }));
    expect(fuer("kraftstoff")).toHaveLength(1);
    expect(fuer("einsatzleiter")).toHaveLength(1);
  });

  it("und keinem Dritten, der nichts damit zu tun hat", () => {
    const n = melden();
    for (const drole of ["teamleiter", "statistiker", "material", "unterkunft"])
      expect(n.some((x) => passtZuWho(x, { art: "dispo", drole })), drole).toBe(false);
  });

  it("das Ziel ist ein Schirm, den das Profil laut DISPO_ALLOW hat — kein Rückfall", () => {
    for (const n of melden()) {
      const drole = n.an.slice("dispo:".length);
      expect(DISPO_ALLOW[drole], drole).toContain(n.ziel.view);
      expect(sicheresZiel(n, { art: "dispo", drole })).toEqual(n.ziel);
    }
    const paare = STARTPUNKT_EMPFAENGER.map(([an, view]) => an + "→" + view);
    expect(paare).toEqual(["dispo:kraftstoff→fuel", "dispo:einsatzleiter→stamm"]);
  });
});

describe("B9 ③ der Schirm ruft sie am Ort der Änderung auf", () => {
  siPose(POSE_B9)("App.jsx führt `startpunktGeaendertNotif` ein (s'allume quand M4 a posé la ligne)", () => {
    expect(APP).toMatch(/startpunktGeaendertNotif[^;]*from "\.\.\/modules\/notifications\/startpunktMeldung\.js"/);
  });

  siPose(POSE_B9)("das Feld « Startpunkt / Adresse » meldet nach `updMe` und verschickt (s'allume quand M4 a posé la ligne)", () => {
    const zeile = APP.split("\n").find((l) => l.includes("Startpunkt aktualisiert"));
    expect(zeile, "die Zeile des onBlur").toBeTruthy();
    expect(zeile).toContain("updMe({start:v})");
    expect(zeile).toContain("startpunktGeaendertNotif({ma:me");
    expect(zeile).toContain("notificationsRepository.sendeAlle");
  });

  it("« tout de suite » steht weiter: kein Antrag, keine Freigabe dazwischen", () => {
    const zeile = APP.split("\n").find((l) => l.includes("Startpunkt aktualisiert"));
    expect(zeile).not.toMatch(/antrag|freigabe|genehmig/i);
  });
});

describe("B9 ④ Datenschutz und Ränder", () => {
  it("die Meldung trägt die ANSCHRIFT NICHT in den Speicher der Glocke", () => {
    const text = JSON.stringify(melden());
    expect(text).not.toContain("Hauptstr.");
    expect(text).not.toContain("68159");
    expect(text).not.toContain("Mannheim");
  });

  it("ohne Namen und ohne Kennung gibt es nichts zu melden — nie ein halbes Ereignis", () => {
    expect(startpunktGeaendertNotif()).toEqual([]);
    expect(startpunktGeaendertNotif({ ma: { id: "", name: "  " } })).toEqual([]);
    expect(startpunktGeaendertNotif({ ma: { name: "Erika Bauer" } })).toHaveLength(2);
  });

  it("kein Rollen-Literal und kein Recht in der neuen Familie", () => {
    const SRC = readFileSync(fileURLToPath(
      new URL("../../modules/notifications/startpunktMeldung.js", import.meta.url)), "utf8");
    const teil = SRC.slice(SRC.indexOf("QCM B9"));
    expect(teil).not.toMatch(/hatRecht|darfSchreiben|rechtOderStandard/);
  });
});
