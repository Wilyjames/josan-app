// ============================================================
//  11.11.2026 · revue mod-mitteilungen · R1 — LA ZENTRALE (Team › Anfragen, App.jsx `imTeam`) DIT VRAI ET N'AGIT QU'UNE FOIS.
//   ① une lecture EN ÉCHEC (403, réseau) laissait le squelette « en chargement » pour toujours ;
//   ② l'en-tête disait « Alles beantwortet — niemand wartet. » avant d'avoir tout lu (n°450) ;
//   ③ un double tap sur « Archivieren » archivait deux fois (le 2e appel finissait en « Archivieren fehlgeschlagen ») ;
//   ④ un écran refusé par go() donnait DEUX toasts (go nomme déjà le refus, App.jsx) ;
//   ⑤ la file entière était refaite à chaque rendu (liste `mitarbeiter` neuve quand elle manque).
//  Pas de DOM dans ce dépôt : rendu par react-dom/server ; les gestes sont pris dans les props des éléments (faux jsx-runtime).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = { quellen: {}, gesten: {}, runden: 1, schlangen: 0 };
const wickle = (echt) => {
  const fang = (f) => (typ, props, ...rest) => {
    if (props && props["data-anker"] && typeof props.onClick === "function") welt.gesten[props["data-anker"]] = props.onClick;
    if (props && props.className === "mz-btn mz-btn-leise" && typeof props.onClick === "function") welt.gesten["leise:" + String(props.children)] = props.onClick;
    return f(typ, props, ...rest);
  };
  return { ...echt, jsx: echt.jsx && fang(echt.jsx), jsxs: echt.jsxs && fang(echt.jsxs), jsxDEV: echt.jsxDEV && fang(echt.jsxDEV) };
};
vi.mock("react/jsx-runtime", async (o) => wickle(await o()));
vi.mock("react/jsx-dev-runtime", async (o) => wickle(await o()));
vi.mock("../../modules/mitteilungen/useAnfragen.js", async () => {
  const { useState } = await import("react");
  return { useQuellen: () => {   // les sources lues ; `runden` rejoue le rendu de la Zentrale (mise à jour pendant le rendu)
    const [n, setN] = useState(1);
    if (n < welt.runden) setN(n + 1);
    return welt.quellen;
  } };
});
vi.mock("../../modules/mitteilungen/warteschlange.js", async (o) => {
  const echt = await o();
  return { ...echt, anfragenWarteschlange: (a) => { if (a && a.quellen) welt.schlangen += 1; return echt.anfragenWarteschlange(a); } };
});
const archivieren = vi.fn(() => new Promise(() => {}));   // reste en vol : le 2e tap arrive pendant l'archivage
vi.mock("../../modules/chat/repository.js", () => ({ chatRepository: { archivieren: (...a) => archivieren(...a) } }));
vi.mock("../../modules/chat/components/DispoChatFaeden.jsx", () => ({ DispoFaden: () => null }));
const qc = { invalidateQueries: vi.fn(), refetchQueries: vi.fn() };
vi.mock("../../data/queryClient.js", () => ({ queryClient: qc }));

const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { default: MitteilungenZentrale } = await import("../../modules/mitteilungen/components/MitteilungenZentrale.jsx");

const LEER = { posteingang: [], mitteilungen: [], antraege: [], sonstige: [], kraftstoff: [], material: [], ln: [], unterkunft: [], stellungnahmen: [], fehler: [] };
const FADEN = { konvId: "k-1", wer: "Probe Eins", maId: "ma-1", abteilung: { label: "Disposition" }, letzterText: "Frage", letzteTs: "2026-11-11T07:00:00Z", ungelesen: 1 };
const male = (props = {}) => renderToStaticMarkup(createElement(MitteilungenZentrale, {
  imTeam: true, data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "ma-1", name: "Probe Eins" }] } }, drole: "master",
  ansichten: ["msgs", "antr"], msgs: [], antraege: [], michId: "dp-1", michName: "Disponent Probe", ...props }));

beforeEach(() => {
  welt.quellen = { ...LEER }; welt.gesten = {}; welt.runden = 1; welt.schlangen = 0;
  archivieren.mockClear(); qc.invalidateQueries.mockClear(); qc.refetchQueries.mockClear();
});

describe("R1 ① ② · une source en panne n'est ni « en chargement » ni « rien d'ouvert »", () => {
  it("Tausch und Vorschuss en échec, tout le reste lu et vide → « Nicht geladen », pas de squelette, pas « Alles beantwortet »", () => {
    welt.quellen = { ...LEER, sonstige: undefined, fehler: ["sonstige"] };
    const html = male();
    expect(html).not.toContain('aria-busy="true"');
    expect(html).toContain("Nicht geladen");
    expect(html).toContain("Tausch und Vorschuss");
    expect(html).not.toContain("Alles beantwortet");
  });
  it("« Erneut laden » relance les lectures en échec (et seulement elles)", () => {
    welt.quellen = { ...LEER, sonstige: undefined, fehler: ["sonstige"] };
    male();
    welt.gesten["leise:Erneut laden"]();
    expect(qc.refetchQueries).toHaveBeenCalledTimes(1);
    const { predicate, type } = qc.refetchQueries.mock.calls[0][0];
    expect(type).toBe("active");
    expect(predicate({ state: { status: "error" } })).toBe(true);
    expect(predicate({ state: { status: "success" } })).toBe(false);
  });
  it("une source encore en cours (pas en échec) garde le squelette — on n'annonce jamais « rien » trop tôt", () => {
    welt.quellen = { ...LEER, sonstige: undefined };
    const html = male();
    expect(html).toContain('aria-busy="true"');
    expect(html).not.toContain("Alles beantwortet");
  });
  it("tout lu, rien d'ouvert → « Alles beantwortet » (inchangé)", () => {
    const html = male();
    expect(html).toContain("Alles beantwortet");
    expect(html).not.toContain("Nicht geladen");
  });
  it("hors Team (en-tête présent) : l'en-tête ne dit pas « niemand wartet » tant qu'une source n'est pas lue", () => {
    welt.quellen = { ...LEER, sonstige: undefined };
    const html = male({ imTeam: false });
    expect(html).toContain("Noch nicht alles gelesen.");
    expect(html).not.toContain("niemand wartet");
  });
});

describe("R1 ③ ④ · les gestes n'agissent qu'une fois", () => {
  it("double tap sur « Archivieren » pendant l'archivage → UN seul appel", () => {
    welt.quellen = { ...LEER, posteingang: [FADEN] };
    male();
    const tap = welt.gesten["mitteilungen.aktion.archivieren"];
    expect(typeof tap).toBe("function");
    tap(); tap();
    expect(archivieren).toHaveBeenCalledTimes(1);
    expect(archivieren).toHaveBeenCalledWith("k-1", { akteur: "Disponent Probe", drole: "master" });
  });
  it("go() refuse l'écran (il nomme lui-même le refus) → la Zentrale n'ajoute pas un second toast", () => {
    welt.quellen = { ...LEER, sonstige: [{ id: "s1", typ: "sonstige", status: "offen", name: "Probe Eins", mitarbeiterId: "ma-1", grund: "Arbeitskleidung", createdAt: "2026-11-10T08:00:00Z" }] };
    const go = vi.fn(() => false), toast = vi.fn();
    male({ go, toast });
    welt.gesten["mitteilungen.aktion.oeffnen"]();
    expect(go).toHaveBeenCalledTimes(1);
    expect(toast).not.toHaveBeenCalled();
  });
});

describe("R1 ⑤ · mêmes entrées, la file n'est pas refaite", () => {
  it("trois rendus sans changement (Stammdaten sans liste de Mitarbeiter) → la file est calculée une fois", () => {
    welt.runden = 3;
    welt.quellen = { ...LEER, posteingang: [FADEN] };
    male({ data: { weeks: [], stammdaten: {} } });
    expect(welt.schlangen).toBe(1);
  });
});
