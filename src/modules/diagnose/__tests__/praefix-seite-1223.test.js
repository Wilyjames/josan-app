// La page du Leitwerk (public/planspiel-fassung) tourne sur la même adresse que l'app : ce qu'elle garde dans l'appareil passe sous l'œil de Diagnose.
// Le banc du préfixe ne lit que src/ ; celui-ci lit la page livrée. Une clé neuve de la page qui n'est pas inscrite tombe en rouge ici, pas chez quelqu'un.
import fs from "node:fs"; import path from "node:path";
import { describe, it, expect } from "vitest";
import { ERLAUBTE_PREFIXE } from "../sammler.js";

/** Les clés écrites en localStorage par un texte : la chaîne sur place, ou la dernière constante de ce nom AVANT l'écriture (la page réutilise « K »). */
export function schluesselDerSeite(text) {
  const aus = new Set(), offen = [];
  for (const m of text.matchAll(/localStorage\.setItem\(\s*(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$]*))/g)) {
    if (m[1] || m[2]) { aus.add(m[1] || m[2]); continue; }
    const w = [...text.slice(0, m.index).matchAll(new RegExp(`(?:^|[^\\w$.])${m[3].replace("$", "\\$")}\\s*=\\s*'([^']+)'`, "g"))].pop();
    if (w) aus.add(w[1]); else offen.push(m[3]);
  }
  return { schluessel: [...aus], offen };
}
const ORT = process.env.SEITE_ORT || path.join(process.cwd(), "public/planspiel-fassung");
const bekannt = (k) => ERLAUBTE_PREFIXE.some((p) => k.startsWith(p));

describe("Diagnose kennt, was die Seite des Leitwerks im Gerät ablegt", () => {
  const dateien = fs.readdirSync(ORT, { recursive: true }).map(String).filter((n) => n.endsWith(".js"));
  it("jede Ablage der Seite steht in der Liste", () => {
    const alle = dateien.flatMap((n) => { const r = schluesselDerSeite(fs.readFileSync(path.join(ORT, n), "utf8")); expect(r.offen, n).toEqual([]); return r.schluessel; });
    expect(alle.length).toBeGreaterThan(1); expect(alle.filter((k) => !bekannt(k))).toEqual([]);
  });
  it("die vier heute, und eine fremde bleibt ein Befund", () => {
    for (const k of ["josan-planspiel-besuch", "ps-zuletzt", "josan-planspiel-rundgang-gf", "josan-ps-kal"]) expect(bekannt(k), k).toBe(true);
    expect(bekannt("irgendwas-fremdes")).toBe(false);
  });
});
