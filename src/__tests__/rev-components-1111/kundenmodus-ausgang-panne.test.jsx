// ============================================================
//  REV-COMPONENTS 1 (11.11.2026) — LA SORTIE DU MODE CLIENT SE TAISAIT
//  QUAND LA VÉRIFICATION JETAIT.
//
//  `KundenModusAusgang.pruefen` n'avait qu'un `finally`. L'hôte (MaDokument)
//  passe `async (pw) => (await import("../lib/kundenmodus-gastgeber.js"))…` :
//  hors ligne, ou après un déploiement (ancien chunk), l'import JETTE. Le
//  bouton se rallumait, le mot de passe s'effaçait, et AUCUN mot ne disait
//  pourquoi ; le rejet partait en « unhandled rejection ». Ses deux voisines
//  (`bestaetigen`, `anfrage`, S009-1) attrapent la panne et la montrent.
//
//  Banc de COMPORTEMENT : le composant est appelé avec un `useState` à
//  mémoire (pas de DOM ici), on tape un mot de passe, on presse
//  « Entsperren », la porte jette — la panne doit s'afficher.
// ============================================================
import process from "node:process";
import { it, expect, vi } from "vitest";

const zustaende = [];
let zeiger = 0;
vi.mock("react", async (orig) => {
  const R = await orig();
  return {
    ...R,
    useState: (v) => {
      const i = zeiger++;
      if (!(i in zustaende)) zustaende[i] = typeof v === "function" ? v() : v;
      return [zustaende[i], (x) => { zustaende[i] = typeof x === "function" ? x(zustaende[i]) : x; }];
    },
  };
});

const finde = (el, anker) => {
  if (!el || typeof el !== "object") return null;
  if (el.props && el.props["data-anker"] === anker) return el;
  for (const c of [].concat((el.props && el.props.children) || [])) { const r = finde(c, anker); if (r) return r; }
  return null;
};

it("eine werfende Prüfung wird gesagt, der Knopf wird wieder frei, nichts bleibt unbehandelt", async () => {
  const { KundenModusAusgang } = await import("../../components/KundenModus.jsx");
  const unbehandelt = [];
  const h = (e) => unbehandelt.push(e);
  process.on("unhandledRejection", h);
  const gastgeberPruefen = vi.fn(async () => { throw new Error("Modul nicht geladen (offline)"); });
  const onVerlassen = vi.fn();
  const rendern = () => { zeiger = 0; return KundenModusAusgang({ gastgeber: "Sakra Test", gastgeberPruefen, onVerlassen }); };

  let baum = rendern();
  finde(baum, "kundenmodus.passwort").props.onChange({ target: { value: "geheim-123" } });
  baum = rendern();
  await finde(baum, "kundenmodus.entsperren").props.onClick();
  await new Promise((r) => setTimeout(r, 0));
  baum = rendern();
  process.off("unhandledRejection", h);

  expect(gastgeberPruefen).toHaveBeenCalledWith("geheim-123");
  expect(onVerlassen).not.toHaveBeenCalled();
  const fehler = finde(baum, "kundenmodus.ausgang-fehler");
  expect(fehler, "die Panne steht am Schirm").not.toBeNull();
  expect(String(fehler.props.children)).toMatch(/Netz|Verbindung/);   // fusion avec mod-components 4 : le refus « ohne Netz » en allemand, pas le message technique
  expect(finde(baum, "kundenmodus.entsperren").props.title).not.toBe("Wird geprüft …");
  expect(unbehandelt).toEqual([]);
});
