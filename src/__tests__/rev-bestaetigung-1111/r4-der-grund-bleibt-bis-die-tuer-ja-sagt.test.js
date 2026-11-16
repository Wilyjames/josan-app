// ============================================================
//  REVUE bestaetigung · 11.11.2026 · D7 — TRANCHÉ (délégation du 10.11).
//
//  `SchichtBestaetigung` vidait le motif du refus et refermait le formulaire
//  AU CLIC, avant la réponse de la porte. Quand la porte refuse (semaine
//  non libérée, droit, réseau…), l'écran revient à l'état d'avant — et le
//  Mitarbeiter a perdu ce qu'il avait écrit. Désormais le formulaire et le
//  motif restent jusqu'à ce que la réponse soit ENREGISTRÉE (busy retombé et
//  statut = la réponse envoyée, avec ce motif).
//  La carte est JOUÉE (moteur minimal : états gardés entre deux rendus,
//  effets joués), ses boutons cliqués.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const M = await vi.hoisted(async () => (await import("./mini-hooks.js")).moteur());
vi.mock("react", async (orig) => M.reactMock(await orig()));
const { default: SchichtBestaetigung } = await import("../../modules/bestaetigung/components/SchichtBestaetigung.jsx");

const E = { id: "e1", tag: 2, block: 0, pi: 0, name: "Ada Beispiel", baustelle: "Bf", uhrzeit: "07:00-15:00", wirk: { zaehlt: true } };

/** Tous les éléments de l'arbre rendu (sans descendre dans les sous-composants). */
function elemente(n, out = []) {
  if (Array.isArray(n)) { for (const x of n) elemente(x, out); return out; }
  if (!n || typeof n !== "object" || !n.props) return out;
  out.push(n);
  elemente(n.props.children, out);
  return out;
}
const text = (el) => elemente(el).length ? JSON.stringify(el.props.children) : "";
const knopf = (baum, wort) => elemente(baum).find((x) => x.type === "button" && text(x).includes(wort) && !String(x.props.className || "").includes("solid"));
const absenden = (baum) => elemente(baum).find((x) => x.type === "button" && String(x.props.className || "").includes("bst-nein solid"));
const feld = (baum) => elemente(baum).find((x) => x.type === "textarea");

let gesendet;
const karte = (status, busy) => M.rendern(() => SchichtBestaetigung({ e: E, status, busy, onAntwort: (...a) => { gesendet = a; } }));

beforeEach(() => { M.H.slots = []; gesendet = null; });

async function refusTippen() {
  let b = karte({ st: "offen" }, false);
  knopf(b, "Ablehnen").props.onClick();
  b = karte({ st: "offen" }, false);
  feld(b).props.onChange({ target: { value: "Krank seit heute" } });
  b = karte({ st: "offen" }, false);
  absenden(b).props.onClick();
  expect(gesendet.slice(1)).toEqual(["abgelehnt", "Krank seit heute"]);
  karte({ st: "abgelehnt", grund: "Krank seit heute" }, true);   // l'écran optimiste pendant l'envoi
}

describe("D7 · le motif du refus reste jusqu'au oui de la porte", () => {
  it("la porte refuse (l'écran revient à « offen ») → le formulaire est ouvert, le motif est là", async () => {
    await refusTippen();
    karte({ st: "offen" }, false);
    const b = karte({ st: "offen" }, false);
    expect(feld(b)).toBeTruthy();
    expect(feld(b).props.value).toBe("Krank seit heute");
  });

  it("GARDE · la réponse est enregistrée → le formulaire se ferme et se vide", async () => {
    await refusTippen();
    karte({ st: "abgelehnt", grund: "Krank seit heute" }, false);
    const b = karte({ st: "abgelehnt", grund: "Krank seit heute" }, false);
    expect(feld(b)).toBeFalsy();
  });
});
