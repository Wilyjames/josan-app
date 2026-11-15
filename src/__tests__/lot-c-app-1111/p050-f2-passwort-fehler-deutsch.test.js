// 050-F2 — « Passwort ändern » sans réseau ou refusé : la boîte montrait « Failed to fetch » et les
// messages anglais bruts. Attendu : la phrase allemande de la maison (fehlerKlartext).
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

// 15.11.2026 (gel 41, M4 8gr2, au 42) : ad71e0d932 (C6) ajoute la longueur minimale réglable (PASSWORT_MIN, gardée par
// typeof) en tête de save ; l ancre suit la ligne, le scope n a rien à recevoir de plus, les attentes ne bougent pas.
const code = block("const save=async()=>{if(p1.length<6||(typeof PASSWORT_MIN===\"function\"&&PASSWORT_MIN()>6&&p1.length<10)){setErr(tt(typeof PASSWORT_MIN===\"function\"&&PASSWORT_MIN()>6?\"Passwort: mindestens 10 Zeichen\":\"Passwort: mindestens 6 Zeichen\"));return;}", 'toast&&toast(tt("Passwort geändert"));onClose();};');
async function speichern(error) {
  const fehler = []; const toasts = []; let zu = 0;
  const save = ausfuehren(`${code}\nreturn save;`, { p1: "geheim-neu-1", p2: "geheim-neu-1", demo: false, tt: (x) => x, fehlerKlartext,
    setErr: (x) => fehler.push(x), setBusy: () => {}, toast: (t) => toasts.push(t), onClose: () => { zu++; },
    supabase: { auth: { updateUser: async () => ({ error }) } } });
  await save();
  return { fehler, toasts, zu };
}
describe("LOT C · 050-F2 — l'échec du changement de mot de passe se dit en allemand", () => {
  it("sans réseau : plus « Failed to fetch »", async () => {
    const { fehler, zu } = await speichern({ message: "Failed to fetch" });
    expect(fehler).toEqual([fehlerKlartext("Failed to fetch")]);
    expect(fehler[0]).not.toMatch(/Failed to fetch/);
    expect(fehler[0]).toMatch(/Verbindung/);
    expect(zu).toBe(0);
  });
  it("refus de Supabase : la phrase allemande", async () => {
    const { fehler } = await speichern({ message: "New password should be different from the old password." });
    expect(fehler[0]).not.toMatch(/New password/);
    expect(fehler[0]).toMatch(/Passwort/);
  });
  it("succès : toast et fermeture (inchangé)", async () => {
    expect(await speichern(null)).toEqual({ fehler: [], toasts: ["Passwort geändert"], zu: 1 });
  });
});
