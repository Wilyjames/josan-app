// ============================================================
//  MOD-DATENCENTER 1111 · ⑥ et ⑦ — DEUX ÉTATS D'ÉCRAN QUI MENTAIENT.
//
//  ⑥ « ✎ Bearbeiten » : un clic sur le fond avec une saisie en cours pose
//     « Nicht gespeichert — deine Eingabe bleibt stehen … » (n°83). Ce
//     message n'était JAMAIS retiré : on fermait par « Abbrechen », on
//     rouvrait la boîte sur une AUTRE pièce, et elle s'ouvrait déjà en
//     rouge, « Nicht gespeichert », sans qu'on ait rien tapé.
//
//  ⑦ Le filtre de catégorie survit au passage « Ganzes Haus » → « Mein
//     Bereich ». Si la catégorie choisie n'a plus aucune pièce dans la
//     nouvelle portée, sa puce DISPARAISSAIT (seules les catégories comptées
//     étaient peintes) : liste vide, « Kein Dokument passt zur Suche » avec
//     un champ de recherche vide, et plus rien à l'écran ne disait qu'un
//     filtre était encore actif.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = vi.hoisted(() => ({ dz: {} }));
vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("./_werkbank.js");
  return reactDoppel(await orig());
});
vi.mock("../../modules/datencenter/hooks.js", async () => {
  const { dzDoppel } = await import("./_werkbank.js");
  return { useDatencenter: () => dzDoppel(welt.dz), QUELLEN_QK: ["datencenter", "quellen"] };
});
vi.mock("../../modules/datencenter/lesungHook.js", () => ({
  useDatencenterLesung: () => ({ lesung: null, lage: null, zeiger: null, registerFehler: null, refresh: () => {} }),
}));
// Le profil du banc écrit le domaine « dateien » : les boutons d'écriture existent.
vi.mock("../../lib/roles.js", async (orig) => ({ ...(await orig()), darfSchreiben: () => true }));

const { krochenNeu, rendern, knopfMit, mitKlasse, textVon } = await import("./_werkbank.js");
const { default: DatencenterView } = await import("../../modules/datencenter/components/DatencenterView.jsx");

const A = { id: "fz:banc-a", name: "HU-Bericht A.pdf", kategorie: "fahrzeug", bezug: "B-JS 100", datum: "2026-10-01T08:00:00.000Z", dateiId: "f-a", bearbStatus: "neu" };
const B = { id: "fz:banc-b", name: "HU-Bericht B.pdf", kategorie: "fahrzeug", bezug: "B-JS 200", datum: "2026-10-02T08:00:00.000Z", dateiId: "f-b", bearbStatus: "neu" };
const LN = { id: "ln:2026-KW40|0|1", name: "LN KW40.pdf", kategorie: "ln", bezug: "Banc-Baustelle", datum: "2026-10-03T08:00:00.000Z", dateiId: "f-ln", bearbStatus: "neu" };

let toasts;
const sicht = () => rendern(DatencenterView, { data: { weeks: [] }, toast: (t, ton) => toasts.push([t, ton]), drole: "lnb" });
beforeEach(() => { krochenNeu(); toasts = []; welt.dz = {}; });

describe("⑦ la puce du filtre actif reste visible quand sa catégorie est vide", () => {
  const chips = (k) => k.filter((n) => n.tag === "button" && n.el.props["aria-pressed"] !== undefined
    && String(n.el.props.className || "").includes("btn-ghost sm") && /\(\d+\)$/.test(textVon(n.el)));

  it("« Mein Bereich » sans Fahrzeug-Dokument, filtre Fahrzeug encore actif : la puce est là, enfoncée, (0)", () => {
    welt.dz = { kategorie: "fahrzeug", nurMeine: true, meine: [LN], alleSichtbar: [LN, A], sichtbar: [], sichtbarOhneSuche: [], zaehler: { ln: 1 } };
    const k = sicht();
    const aktiv = chips(k).filter((c) => c.el.props["aria-pressed"] === true);
    expect(aktiv.map((c) => textVon(c.el)), "une seule puce enfoncée, et c'est le filtre actif").toHaveLength(1);
    expect(textVon(aktiv[0].el)).toContain("Fahrzeug-Dokumente");
    expect(textVon(aktiv[0].el)).toMatch(/\(0\)$/);
  });

  it("sans filtre actif, une catégorie vide n'a toujours pas de puce", () => {
    welt.dz = { kategorie: null, nurMeine: true, meine: [LN], alleSichtbar: [LN], sichtbar: [LN], sichtbarOhneSuche: [LN], zaehler: { ln: 1 } };
    const texte = chips(sicht()).map((c) => textVon(c.el));
    expect(texte.some((t) => t.includes("Fahrzeug-Dokumente"))).toBe(false);
    expect(texte.some((t) => t.includes("Leistungsnachweise") && /\(1\)$/.test(t))).toBe(true);
  });
});
