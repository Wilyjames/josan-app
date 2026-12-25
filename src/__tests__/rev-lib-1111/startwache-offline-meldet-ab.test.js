// Repris du parcours 020 (P020-F4), vert depuis rev-lib 11.11.
// ROUGE VOULU : une PWA de la Disposition rechargée SANS RÉSEAU déconnecte son utilisateur au bout de ~10 s
// (« Deine Sitzung ist abgelaufen. Bitte melde dich erneut an. ») — et sans réseau il ne peut plus se
// reconnecter. À verdir par la correction dans src/lib/startWache.js (`startWacheEntscheid` : hors ligne,
// jamais « anmelden ») et src/components/StartWache.jsx (passer `offline: navigator.onLine === false`).
//
// PARCOURS 020 (Teamleiter, téléphone 390×844, 11.11.2026), monde de banc local, SW actif, réseau coupé
// (requêtes Supabase refusées) puis rechargement : 3 essais sur 3 → formulaire de connexion à +10,2 s,
// jeton `sb-…-auth-token` effacé par `onZurAnmeldung` (src/AuthGate.jsx:344) à +9,6 s.
// Chaîne : profil illisible hors ligne → veilleur S57 entre « par la mémoire de l'appareil »
// (`notausgang` = true) → l'app attend ses lectures de démarrage → la garde (8 s) voit l'écran de
// démarrage ET `durchNotausgang` → « anmelden » → session locale effacée. Mesuré aussi : la garde
// neutralisée, la même PWA s'ouvre hors ligne sur ses données gardées (bandeau « Kein Netz · Du siehst
// zuletzt geladene Daten ») — c'est la garde, et elle seule, qui met dehors.
// La décision du 05.11 (session incertaine EN LIGNE → la porte) reste vraie : témoin ci-dessous.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const effekte = [];
vi.mock("react", () => ({ useEffect: (f) => { effekte.push(f); }, useRef: (v) => ({ current: v }) }));

function fauxDocument() {
  return { boot: true, body: { appendChild() {} }, createElement: () => ({ setAttribute() {}, appendChild() {}, addEventListener() {} }),
    querySelector(sel) { return sel === ".boot[data-boot='app']" && this.boot ? {} : null; } };
}

let onLine = true;
beforeEach(() => {
  effekte.length = 0;
  vi.useFakeTimers();
  vi.stubGlobal("document", fauxDocument());
  vi.stubGlobal("navigator", { get onLine() { return onLine; } });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

async function garde({ offline }) {
  onLine = !offline;
  const { useStartWache: wacheStarten } = await import("../../components/StartWache.jsx");
  const { START_WACHE_MS } = await import("../../lib/startWache.js");
  const zurAnmeldung = vi.fn();
  const abmelden = vi.fn();
  // une session gardée dans l'appareil, entrée par la mémoire (veilleur S57), jeton encore valable
  const session = { access_token: "jeton-p020", expires_at: Math.floor(Date.now() / 1000) + 3600 };
  wacheStarten({ session, aktiv: true, notausgang: { current: true }, onZurAnmeldung: zurAnmeldung, onAbmelden: abmelden });
  effekte.forEach((f) => f());
  vi.advanceTimersByTime(START_WACHE_MS * 3);
  return { zurAnmeldung, abmelden };
}

describe("PARCOURS 020 · hors ligne, la garde de démarrage ne met personne dehors", () => {
  it("réseau coupé, entrée par la mémoire de l'appareil, écran de démarrage encore là : pas de retour forcé au formulaire", async () => {
    const { zurAnmeldung, abmelden } = await garde({ offline: true });
    expect(zurAnmeldung).not.toHaveBeenCalled();
    expect(abmelden).not.toHaveBeenCalled();
  });
  it("témoin (décision du 05.11) : EN LIGNE, la session incertaine retourne à la porte", async () => {
    const { zurAnmeldung } = await garde({ offline: false });
    expect(zurAnmeldung).toHaveBeenCalledTimes(1);
  });
});
