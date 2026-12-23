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
import { startpunktGeaendertNotif, STARTPUNKT_EMPFAENGER, startpunktMeldungSenden, STARTPUNKT_SCHALTER, STARTPUNKT_PROFIL_SCHALTER }
  from "../../modules/notifications/startpunktMeldung.js";   // T44.9 P60 (a) : la décision d'envoyer
import { passtZuWho, sicheresZiel } from "../../modules/notifications/logic.js";
import { DISPO_ALLOW } from "../../lib/roles.js";

const APP = readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8");
// ASSEMBLAGE (M3.ma-a, 14.11). Depuis l'ordre « fini les jetons » (10:52Z), mes lignes d'App.jsx
// ne vivent plus dans ma branche : elles sont déposées dans travail/M4/lignes/ et c'est M4 qui
// les pose au gel. Les clauses qui LISENT App.jsx jugent donc un fichier qui ne les a pas encore.
// Elles ne sont pas désarmées : elles s'allument toutes seules à la pose et deviennent alors le
// contrôle d'assemblage de M4. Les laisser rouges avant la pose dirait faux — ce n'est pas un
// défaut du code, c'est une pose qui n'a pas eu lieu.


const MA = { id: "ma-dorian", name: "Enno Sandmark", start: "Hauptstr. 1, 68159 Mannheim" };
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
      expect(n.text).toContain("Enno Sandmark");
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
  it("App.jsx führt `startpunktGeaendertNotif` ein (s'allume quand M4 a posé la ligne)", () => {
    expect(APP).toMatch(/startpunktGeaendertNotif[^;]*from "\.\.\/modules\/notifications\/startpunktMeldung\.js"/);
  });

  it("das Feld « Startpunkt / Adresse » meldet nach `updMe` und verschickt (s'allume quand M4 a posé la ligne)", () => {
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

// ============================================================
//  T44.9 · PORTAGE MQ_PROFIL — P60 (a) : LA CLOCHE ARRIVE DANS L'ÉCRAN VIVANT.
//
//  Les clauses ci-dessus jugent App.jsx — c'est-à-dire MaProfil, qui n'est plus
//  monté depuis MQ_PROFIL=true (App.jsx:654). Elles ne sont ni retirées ni
//  désarmées : elles restent le contrôle d'assemblage de la zone morte. Mais
//  elles ne prouvent plus que quiconque entend la cloche.
//
//  CE QUE LE PORTAGE A TROUVÉ, ET QUI VAUT PLUS QUE LE PORTAGE. La source
//  lisait `kastenKarte(STARTPUNKT_SCHALTER) === "an"`. `readFromKarte()` ne
//  prend AUCUN argument : elle rend la CARTE. Comparer un objet à "an" est
//  toujours faux — la cloche de B9 n'aurait JAMAIS sonné, même la clé allumée,
//  même l'écran vivant. Le lot « porter » était en fait un lot « réparer ».
// ============================================================
describe("T44.9 P60 (a) — la décision d'envoyer, mesurée", () => {
  const ma = { id: "ma-7", name: "A. Beispiel" };
  const avec = (karte, senden) => startpunktMeldungSenden({ ma, zeit: "2026-11-16T10:00:00.000Z", karte, senden });

  it("ÉTEINT (défaut, carte vide) : rien ne part", () => {
    const envois = [];
    expect(avec(() => ({}), (a) => { envois.push(a); })).toBe(0);
    expect(envois).toHaveLength(0);
  });

  it("clé à une autre valeur que « an » : rien ne part", () => {
    const envois = [];
    expect(avec(() => ({ "ma:startpunkt_meldung": "ein" }), (a) => { envois.push(a); })).toBe(0);
    expect(avec(() => ({ "ma:startpunkt_meldung": true }), (a) => { envois.push(a); })).toBe(0);
    expect(envois).toHaveLength(0);
  });

  it("ALLUMÉ : UN envoi, les deux destinataires, en une fois", () => {
    const envois = [];
    expect(avec(() => ({ "ma:startpunkt_meldung": "an", "ma:startpunkt_meldung_profil": "an" }), (a) => { envois.push(a); })).toBe(2);
    expect(envois).toHaveLength(1);                       //  une seule mise en route : pas de cloche en double
    expect(envois[0].map((n) => n.an)).toEqual(["dispo:kraftstoff", "dispo:einsatzleiter"]);
    expect(envois[0].every((n) => n.typ === "startpunkt_geaendert")).toBe(true);
  });

  it("LE DÉFAUT DE LA SOURCE : lire la carte AVEC un argument ne donne jamais « an »", () => {
    //  C'est exactement ce que faisait App.jsx. Gardé ici pour que personne ne
    //  le réécrive : la carte se lit PUIS s'indexe.
    const karteMitArg = (k) => ({ "ma:startpunkt_meldung": "an", "ma:startpunkt_meldung_profil": "an" })[k];   //  ce que la source CROYAIT appeler
    const readFromKarteEchte = () => ({ "ma:startpunkt_meldung": "an", "ma:startpunkt_meldung_profil": "an" }); //  ce qu'elle appelait vraiment
    expect(karteMitArg("ma:startpunkt_meldung")).toBe("an");
    expect(readFromKarteEchte("ma:startpunkt_meldung")).not.toBe("an");
    //  et la vraie lecture, elle, marche :
    expect(avec(readFromKarteEchte, () => {})).toBe(2);
  });

  it("sans identité : aucun demi-événement, même allumé", () => {
    const envois = [];
    expect(startpunktMeldungSenden({ ma: null, karte: () => ({ "ma:startpunkt_meldung": "an", "ma:startpunkt_meldung_profil": "an" }), senden: (a) => envois.push(a) })).toBe(0);
    expect(envois).toHaveLength(0);
  });

  it("l'envoi qui tombe ne remonte pas : le profil ne casse pas pour un avis", () => {
    expect(() => avec(() => ({ "ma:startpunkt_meldung": "an", "ma:startpunkt_meldung_profil": "an" }), () => Promise.reject(new Error("réseau")))).not.toThrow();
    expect(() => avec(() => { throw new Error("carte injoignable"); }, () => {})).not.toThrow();
    expect(avec(() => { throw new Error("carte injoignable"); }, () => {})).toBe(0);
  });
});

describe("T44.9 P60 (a) — l'écran VIVANT l'appelle, et seulement après une écriture tenue", () => {
  const PM = readFileSync(fileURLToPath(new URL("../../modules/ma-profil/ProfilMaquette.jsx", import.meta.url)), "utf8");

  it("vivant : la cible est l'écran monté", () => {
    expect(APP).toMatch(/const MQ_PROFIL=true;/);
    expect(APP).toMatch(/tab==="profil"&&MQ_PROFIL&&<ProfilMaquette/);
    const code = PM.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(code).not.toMatch(/!MQ_PROFIL\s*&&/);
  });

  it("saveStart passe la cloche en `nachOk` — donc APRÈS r.ok, jamais avant", () => {
    expect(PM).toMatch(/speichern\(\{ start: v \}[^;]*, startpunktMelden\)/);
    expect(PM).toMatch(/if \(r\.ok\) \{ toast\([^;]*\); if \(nachOk\) \{ try \{ nachOk\(r\); \}/);
  });

  it("la cloche ne part que si la valeur a CHANGÉ (la garde d'avant est intacte)", () => {
    // MA-3 (23.12) : même garde, dite dans l'autre sens — sans changement, la fonction SORT (avec une phrase) avant d'écrire et de sonner.
    expect(PM).toMatch(/const v = clean\(refA\.current \? refA\.current\.value : ""\); if \(v === \(me\.start \|\| ""\)\) return nichtsGeaendert\(\); speichern\(\{ start: v \}/);
  });

  it("un refus d'écriture ne sonne pas : `nachOk` est hors du chemin `else`", () => {
    const sp = PM.slice(PM.indexOf("const speichern = ("), PM.indexOf("const feld = ("));
    expect(sp).toMatch(/else toast\(tt\(NICHT_GESPEICHERT\), "warn"\)/);
    expect(sp.indexOf("nachOk(r)")).toBeLessThan(sp.indexOf("else toast(tt(NICHT_GESPEICHERT)"));
  });
});

// ============================================================
//  T44.9 (décision M6 c97p, 16.11) — DEUX CLÉS, ET IL EN FAUT DEUX.
//
//  `ma:startpunkt_meldung` sera POSÉE en V5. Le portage de T44.9 branche la
//  cloche sur l'écran VIVANT : déployé APRÈS cette pose, il se serait allumé
//  tout seul, et chaque changement de Startpunkt aurait sonné chez tout le
//  monde — sans que personne ne l'ait demandé. C'est la différence entre une
//  clé qu'on allume et une clé qui s'allume toute seule sous vos pieds.
//
//  La cloche du profil exige donc LES DEUX à « an ». Les essais ci-dessous
//  séparent les deux clés DANS LES DEUX SENS : aucune des deux, seule, ne
//  suffit.
// ============================================================
describe("T44.9 · la cloche du profil exige LES DEUX clés", () => {
  const ma = { id: "ma-7", name: "A. Beispiel" };
  const essai = (karte) => { const envois = []; const n = startpunktMeldungSenden({ ma, zeit: "2026-11-16T10:00:00.000Z", karte: () => karte, senden: (a) => envois.push(a) }); return { n, envois }; };

  it("les deux noms de clés sont ceux attendus", () => {
    expect(STARTPUNKT_SCHALTER).toBe("ma:startpunkt_meldung");
    expect(STARTPUNKT_PROFIL_SCHALTER).toBe("ma:startpunkt_meldung_profil");
  });

  it("LE CAS DE V5 : la clé du train 41 posée, celle du profil PAS — rien ne part", () => {
    //  C'est exactement ce que CTRL a vu venir. Sans cet essai, la pose de V5
    //  ce soir aurait suffi à faire sonner l'écran vivant.
    const { n, envois } = essai({ "ma:startpunkt_meldung": "an" });
    expect(n).toBe(0);
    expect(envois).toHaveLength(0);
  });

  it("l'inverse : la clé du profil posée, celle du train 41 PAS — rien ne part non plus", () => {
    const { n, envois } = essai({ "ma:startpunkt_meldung_profil": "an" });
    expect(n).toBe(0);
    expect(envois).toHaveLength(0);
  });

  it("les DEUX à « an » : la cloche part, UNE fois, aux deux destinataires", () => {
    const { n, envois } = essai({ "ma:startpunkt_meldung": "an", "ma:startpunkt_meldung_profil": "an" });
    expect(n).toBe(2);
    expect(envois).toHaveLength(1);
    expect(envois[0].map((x) => x.an)).toEqual(["dispo:kraftstoff", "dispo:einsatzleiter"]);
  });

  it("une autre valeur que « an » sur l'une OU l'autre ne suffit pas", () => {
    expect(essai({ "ma:startpunkt_meldung": "an", "ma:startpunkt_meldung_profil": "ein" }).n).toBe(0);
    expect(essai({ "ma:startpunkt_meldung": "ein", "ma:startpunkt_meldung_profil": "an" }).n).toBe(0);
    expect(essai({ "ma:startpunkt_meldung": true, "ma:startpunkt_meldung_profil": true }).n).toBe(0);
  });

  it("carte vide (le défaut d'aujourd'hui) : rien ne part", () => {
    expect(essai({}).n).toBe(0);
  });
});
