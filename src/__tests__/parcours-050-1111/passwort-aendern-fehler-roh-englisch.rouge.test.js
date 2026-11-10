// ROUGE VOULU : « Mein Konto › 🔑 Passwort ändern » écrit dans la boîte le texte BRUT de Supabase :
// sans réseau « Failed to fetch », mot de passe identique « New password should be different from the old
// password. », trop faible « Password should be at least 8 characters. » — en anglais, incompréhensible
// pour l'utilisateur. La maison a déjà les phrases allemandes (src/lib/fehlerKlartext.js:94, 108-110),
// mais PasswordModal pose `error.message` tel quel dans `setErr` (il ne passe pas par toastText) — à verdir
// par la correction dans src/legacy/App.jsx:3606 :
//   if(error){setErr(tt(fehlerKlartext(error)));return;}
// (fehlerKlartext est déjà importé à App.jsx:35). Les deux autres portes du mot de passe (MaProfil,
// App.jsx:21654 ; ProfilMaquette.jsx:231) passent par `toast`, donc par toastText → fehlerKlartext : saines.
//
// PARCOURS 050 (Verwaltung, téléphone 390×844, 11.11.2026), monde de banc local : PUT /auth/v1/user coupé
// (net::ERR_INTERNET_DISCONNECTED) → la boîte reste ouverte avec « Failed to fetch » sous les champs.
//
// Le banc exécute le VRAI corps de `save` de PasswordModal (lu dans App.jsx) avec des doublures.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const modal = APP.indexOf("function PasswordModal(");
const a = APP.indexOf("  const save=async()=>{", modal);
const b = APP.indexOf("  return(", a);
const KORPUS = APP.slice(a, b);

async function speichern(fehlerText) {
  const zustand = { err: "", busy: false, toasts: [], zu: false };
  const supabase = { auth: { updateUser: async () => ({ error: fehlerText ? { message: fehlerText, name: "AuthError" } : null }) } };
  const save = new Function("p1", "p2", "demo", "setErr", "setBusy", "toast", "onClose", "supabase", "tt", "fehlerKlartext",
    KORPUS + "\nreturn save;")("geheim-123", "geheim-123", false, (e) => { zustand.err = e; }, (v) => { zustand.busy = v; },
    (m) => zustand.toasts.push(m), () => { zustand.zu = true; }, supabase, (s) => s, fehlerKlartext);
  await save();
  return zustand;
}

describe("PARCOURS 050 · Passwort ändern : le refus se lit en allemand", () => {
  it("le corps de save est trouvé dans PasswordModal", () => {
    expect(modal).toBeGreaterThan(0);
    expect(KORPUS).toContain("updateUser");
  });
  for (const roh of ["Failed to fetch", "New password should be different from the old password.", "Password should be at least 8 characters."]) {
    it(`« ${roh} » → une phrase allemande, jamais le texte brut`, async () => {
      const z = await speichern(roh);
      expect(z.zu).toBe(false);
      expect(z.busy).toBe(false);
      expect(z.err).not.toBe(roh);
      expect(z.err).toBe(fehlerKlartext(roh));
    });
  }
  it("témoin : succès → la boîte se ferme avec « Passwort geändert »", async () => {
    const z = await speichern(null);
    expect(z.zu).toBe(true);
    expect(z.toasts).toContain("Passwort geändert");
  });
});
