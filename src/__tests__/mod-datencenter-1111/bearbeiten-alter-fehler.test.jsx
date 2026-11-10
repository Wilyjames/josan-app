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

describe("⑥ la boîte « Dokument bearbeiten » ne garde pas l'erreur de la précédente", () => {
  const liste = { sichtbar: [A, B], sichtbarOhneSuche: [A, B], meine: [A, B], alleSichtbar: [A, B], zaehler: { fahrzeug: 2 } };
  const bearbeitenKnoepfe = (k) => k.filter((n) => n.tag === "button" && textVon(n.el).includes("Bearbeiten"));
  const fehler = (k) => mitKlasse(k, "dz-form-fehler");

  it("fond cliqué avec une saisie → l'erreur ; Abbrechen ; une AUTRE pièce s'ouvre sans erreur", () => {
    welt.dz = liste;
    let k = sicht();
    bearbeitenKnoepfe(k)[0].el.props.onClick();
    k = sicht();
    // une saisie, puis le geste complet sur le fond (les deux bouts, puis le clic)
    k.find((n) => n.tag === "input" && n.el.props.value === A.name).el.props.onChange({ target: { value: "HU neu" } });
    k = sicht();
    const fond = mitKlasse(k, "modal-bg")[0].el;
    const ev = { target: fond, currentTarget: fond };
    fond.props.onMouseDown(ev); fond.props.onMouseUp(ev); fond.props.onClick(ev);
    k = sicht();
    expect(fehler(k), "le n°83 tient : la saisie reste, l'erreur se dit").toHaveLength(1);

    knopfMit(k, "Abbrechen").el.props.onClick();
    k = sicht();
    expect(mitKlasse(k, "modal-bg"), "la boîte est fermée").toHaveLength(0);

    bearbeitenKnoepfe(k)[1].el.props.onClick();
    k = sicht();
    expect(k.some((n) => n.tag === "input" && n.el.props.value === B.name), "la boîte de la pièce B").toBe(true);
    expect(fehler(k), "une boîte neuve ne s'ouvre pas sur « Nicht gespeichert »").toHaveLength(0);
  });
});
