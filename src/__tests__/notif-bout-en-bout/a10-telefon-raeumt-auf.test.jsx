// ============================================================
//  notif-bout-en-bout · A10, 2e moitié (audit C.aud-notif) — UNE CLOCHE
//  RETIRÉE (ou déjà lue) NE RESTE PAS DANS LA BARRE DU TÉLÉPHONE.
//  Un push « de fermeture » est exclu : le Web Push exige qu'un push affiche
//  une notification (userVisibleOnly), sinon le navigateur le sanctionne.
//  Donc à l'OUVERTURE de l'app, la liste lue, la cloche ferme les
//  notifications du téléphone (tag « josan-<id> », push-dispatch) dont
//  l'avis n'est plus ouvert ; le résumé « josan-sammel » part quand plus
//  rien n'est non lu. Vue empruntée : rien (ce n'est pas son téléphone).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("react", async (orig) => {
  const R = await orig();
  const useEffect = (fn) => { fn(); };
  return { ...R, useEffect, default: { ...R.default, useEffect } };
});
let LISTE = [];
let BEREIT = true;   //  m-A10 (C.aud-notif) : la garde `bereit` de la cloche a son banc
vi.mock("../../modules/notifications/hooks.js", () => ({
  useNotifications: () => ({ list: LISTE, laedt: !BEREIT, bereit: BEREIT, markGelesen: () => {},
    markAlleGelesen: () => {}, bestaetigen: () => {}, ablehnen: () => {}, erinnern: () => {}, refresh: () => {},
    markUngelesen: () => {}, quittungZuruecknehmen: () => {}, letzteLesemarkierungZuruecknehmen: () => {},
    ablehnungGrundKorrigieren: () => {}, lesemarkierungOffen: false }),
}));
const { veralteteTelefonTags } = await import("../../modules/notifications/telefonAufraeumen.js");
const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { queryClient } = await import("../../data/queryClient.js");
const NotificationBell = (await import("../../modules/notifications/components/NotificationBell.jsx")).default;

const m = (id, o = {}) => ({ id, an: "ma:x", typ: "schicht_aenderung", prioritaet: "wichtig", titel: id, text: "",
  created_at: "2026-11-06T10:00:00Z", gelesen_am: null, bestaetigt_am: null, ...o });

describe("A10 · veralteteTelefonTags (pure)", () => {
  it("ferme ce qui n'est plus ouvert : retiré (absent), lu ; garde le non lu", () => {
    const tags = ["josan-a", "josan-b", "josan-c", "autre-app"];
    expect(veralteteTelefonTags(tags, [m("a"), m("b", { gelesen_am: "x" })])).toEqual(["josan-b", "josan-c"]);
  });
  it("le résumé reste tant qu'un avis est non lu, part quand tout est lu", () => {
    expect(veralteteTelefonTags(["josan-sammel"], [m("a")])).toEqual([]);
    expect(veralteteTelefonTags(["josan-sammel"], [m("a", { gelesen_am: "x" })])).toEqual(["josan-sammel"]);
  });
  it("un kritisch non accusé reste, même lu", () => {
    expect(veralteteTelefonTags(["josan-k"], [m("k", { prioritaet: "kritisch", gelesen_am: "x" })])).toEqual([]);
  });
  it("liste pas encore lue (null) : on ne ferme rien", () => {
    expect(veralteteTelefonTags(["josan-a"], null)).toEqual([]);
  });
});

describe("A10 · la cloche range la barre du téléphone à l'ouverture", () => {
  let fermees; let notifs;
  beforeEach(() => {
    fermees = [];
    notifs = ["josan-a", "josan-weg"].map((tag) => ({ tag, close: () => fermees.push(tag) }));
    vi.stubGlobal("window", { location: { href: "https://app.example/" }, history: { replaceState: () => {} },
      addEventListener: () => {}, removeEventListener: () => {} });
    vi.stubGlobal("document", { title: "Josan", addEventListener: () => {}, removeEventListener: () => {} });
    vi.stubGlobal("navigator", { serviceWorker: { ready: Promise.resolve({ getNotifications: async () => notifs }) } });
  });
  afterEach(() => { vi.unstubAllGlobals(); queryClient.clear(); BEREIT = true; });
  const rendere = async (props = {}, liste = [m("a")]) => {
    LISTE = liste;
    renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
      createElement(NotificationBell, { who: { art: "ma", id: "x" }, toast: () => {}, onOpen: () => {}, ...props })));
    for (let i = 0; i < 5; i++) await Promise.resolve();
  };
  it("la notification d'un avis retiré est fermée, celle d'un avis ouvert reste", async () => {
    await rendere();
    expect(fermees).toEqual(["josan-weg"]);
  });
  it("m-A10 · liste pas encore chargée (bereit:false, list:[]) : on ne ferme RIEN, pas même le résumé", async () => {
    //  Avant le chargement, hooks.js rend list = [] : sans la garde `bereit`, chaque
    //  ouverture de l'app fermerait toutes les notifications josan-* et le résumé.
    notifs.push({ tag: "josan-sammel", close: () => fermees.push("josan-sammel") });
    BEREIT = false;
    await rendere({}, []);
    expect(fermees).toEqual([]);
    BEREIT = true;
    await rendere({}, [m("a")]);
    expect(fermees, "une fois chargée, la cloche range comme avant").toEqual(["josan-weg"]);
  });
  it("vue empruntée : on ne touche pas au téléphone", async () => {
    await rendere({ quittiert: false });
    expect(fermees).toEqual([]);
  });
});
