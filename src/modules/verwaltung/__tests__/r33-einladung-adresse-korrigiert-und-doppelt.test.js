// ============================================================
//  r33 · VERWALTUNG — Stammdaten › Konto (Mitarbeiter einladen).
//
//  Gemessen im Browser (Demo-Welt, Profil Verwaltung, 27.10.2026):
//   ① Einladung an eine vertippte Adresse → E-Mail der Akte korrigiert →
//     die Zeile zeigte weiter « ⏳ Eingel. » + « Erneut senden »; der Renvoi
//     ging an die NEUE Adresse, wo der Server kein Konto kennt (« Kein Konto
//     zu dieser E-Mail — bitte normal einladen »), « Einladen » gab es nicht
//     mehr. Sackgasse.
//   ② Zwei Akten mit derselben E-Mail (doppelt angelegter Mitarbeiter): die
//     zweite bot « Einladen », der Server antwortete 409 « lässt sich erneut
//     senden », und nichts ließ sich erneut senden.
//   ③ Die Kopfzeile der Tabelle kannte die Spalte « Konto » nur für den
//     Admin; die Verwaltung sah die Zelle ohne Überschrift, alle folgenden
//     Spalten verrutscht.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mailGleich, mailAndererTraeger, kontoDerAdresse, einladungAnAlteAdresse }
  from "../einladung.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const TUER = readFileSync(
  new URL("../../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");

describe("① die korrigierte Adresse hat wieder einen Weg", () => {
  const m = { id: "ma1", name: "Arvid Brachfeld", email: "arvid.brachfeld@example.org" };
  const alt = { id: "u1", mitarbeiter_id: "ma1", role: "mitarbeiter", email: "fabian.nak@exmple.org", confirmed: false };
  const neu = { id: "u2", mitarbeiter_id: "ma1", role: "mitarbeiter", email: "arvid.brachfeld@example.org", confirmed: false };

  it("ein unbestätigtes Konto mit anderer Adresse wird neu eingeladen, nicht erneut gesendet", () => {
    expect(einladungAnAlteAdresse(alt, m)).toBe(true);
    expect(einladungAnAlteAdresse(neu, m)).toBe(false);
    expect(einladungAnAlteAdresse({ ...alt, confirmed: true }, m), "ein aktives Konto behält seine Login-Adresse").toBe(false);
    expect(einladungAnAlteAdresse({ ...alt, aktiv: false }, m), "ein gesperrtes bleibt gesperrt").toBe(false);
    expect(einladungAnAlteAdresse({ ...neu, email: " Arvid.Brachfeld@Example.org " }, m), "Groß/Klein und Leerraum zählen nicht").toBe(false);
  });

  it("zwei Konten auf derselben Akte: das der AKTUELLEN Adresse zählt", () => {
    expect(kontoDerAdresse([alt, neu], m)).toBe(neu);
    expect(kontoDerAdresse([alt], m)).toBe(alt);
    expect(kontoDerAdresse([], m)).toBe(undefined);
  });

  it("der Schirm benutzt beide Regeln", () => {
    expect(APP).toMatch(/const accOf=\(m\)=>kontoDerAdresse\(/);
    expect(APP).toMatch(/return einladungAnAlteAdresse\(a,m\)\?\{st:"einladbar"/);
  });

  it("der Server räumt die nie beantwortete Einladung derselben Akte ab — nur unbestätigte", () => {
    expect(TUER).toMatch(/\.eq\("mitarbeiter_id", mitarbeiter_id\)\.neq\("id", inv!\.user\.id\)/);
    expect(TUER).toMatch(/if \(!au\?\.user \|\| au\.user\.email_confirmed_at \|\| au\.user\.last_sign_in_at\) continue;/);
  });
});

describe("② dieselbe E-Mail auf zwei Akten", () => {
  const a = { id: "ma1", name: "Arvid Brachfeld", email: "arvid.brachfeld@example.org" };
  const b = { id: "ma2", name: "Sverre Morgental", email: " ARVID.brachfeld@example.org" };
  const c = { id: "ma3", name: "Linus Tannreich", email: "" };

  it("die andere Akte wird genannt", () => {
    expect(mailAndererTraeger(b, [a, b, c])).toBe(a);
    expect(mailAndererTraeger(a, [a, c])).toBe(null);
    expect(mailAndererTraeger(c, [a, b, c]), "leere Adressen sind keine Dubletten").toBe(null);
    expect(mailGleich("", "")).toBe(false);
  });

  it("der Schirm bietet kein Einladen an, das der Server ablehnen muss", () => {
    expect(APP).toMatch(/const dop=mailAndererTraeger\(m,sd\.mitarbeiter\);return dop\?\{st:"doppelt"/);
    expect(APP).toContain('if(stand.st==="doppelt")return(<button className="btn-ghost sm" title={stand.titel} disabled>');
  });
});

describe("③ die Spalte « Konto » hat ihre Überschrift für jeden, der sie sieht", () => {
  it("Kopf und Zelle hängen an derselben Bedingung", () => {
    expect(APP).toContain('{(isAdmin||darfEinladen)&&<th>{tt("Konto")}</th>}');
    // registre exact : 164d54c901 (18.12, ladewache ⑦) a ajouté l'écouteur local de la cellule ; la condition est inchangée
    expect(APP).toContain('{(isAdmin||darfEinladen)&&<td data-lbl={tt("Konto")} onClickCapture={maAnlage?maEinladenKlick(m):undefined}>');
  });
});
