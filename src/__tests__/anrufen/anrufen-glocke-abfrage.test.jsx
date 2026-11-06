// ============================================================
//  06.11.2026 · LOT « anrufen-glocke » — LE BOUTON PAR LA VRAIE REQUÊTE DE
//  LA CLOCHE (M1 de PREUVE-B, puis n1/n2/n3-K3 de PREUVE-B2).
//
//  La clé du Melder vit sous un Symbol (anrufMa.js). Le partage structurel de
//  TanStack (`replaceEqualDeep`) recopiait un avis changé avec `Object.keys`
//  seulement : le Symbol tombait. Tour 2 : `structuralSharing: false` (le
//  Symbol tient, mais chaque relecture identique notifiait les abonnés).
//  Tour 3 : `glockeTeilen` garde le partage ET le Symbol, et il est posé en
//  défaut de la racine ["notifications"] pour un autre lecteur de la clé.
//
//  Le banc passe par le vrai `queryClient` de l'app, `glockeAbfrage`, un
//  QueryObserver abonné (ce que `useQuery` monte) et un rendu `useQuery` :
//   ① Notfall qui arrive en tête, cloche chargée ; ② puis `gelesen_am` ;
//   les 7 scénarios de PREUVE-B2 : a refetchQueries, b invalidateQueries,
//   c retour de focus, d 2ᵉ Notfall d'un autre Melder, e glockeVorab (lu
//   optimiste), f autre lecteur aux options par défaut, g 2ᵉ lecteur par
//   glockeAbfrage ; ⑧ 50 relectures identiques : 0 notification aux abonnés.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider, QueryObserver, useQuery, focusManager } from "@tanstack/react-query";

const lesen = vi.hoisted(() => ({ zeilen: [], n: 0 }));
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  const repo = Object.create(echt.notificationsRepository);
  repo.list = async () => { lesen.n += 1; return lesen.zeilen.map((z) => echt.zeileAlsMeldung(z)); };
  return { ...echt, notificationsRepository: repo };
});

const { glockeAbfrage, glockeVorab, glockeTeilen } = await import("../../modules/notifications/hooks.js");
const { notifKey, zeileAlsMeldung } = await import("../../modules/notifications/repository.js");
const { queryClient: qc } = await import("../../data/queryClient.js");
const { default: NotificationCenter } = await import("../../modules/notifications/components/NotificationCenter.jsx");
const { AnrufStammdaten } = await import("../../modules/notifications/anrufKontext.js");
const { ANRUFEN_MA } = await import("../../modules/notifications/anrufMa.js");

const WHO = { art: "dispo", rolle: "einsatzleiter" };
const KEY = ["notifications", notifKey(WHO)];
const SD = { mitarbeiter: [
  { id: "ma-a01", name: "Erster Melder", tel: "0170 1234567" },
  { id: "ma-a02", name: "Zweiter Melder", tel: "0171 7654321" },
] };
const jetzt = Date.now();
const INFO = { id: "r-info", quelle_id: "info-1", an: "dispo", typ: "nachricht", prioritaet: "info",
  titel: "Eine Info", text: "x", ziel: null, created_at: new Date(jetzt - 60000).toISOString(), daten: null };
const notfall = (gelesen = null, { q = "ma-meldung:m1:dispo:einsatzleiter", ma = "ma-a01", dt = 0 } = {}) => ({
  id: "r-" + q, quelle_id: q, an: "dispo:einsatzleiter", typ: "ma_notfall", prioritaet: "kritisch",
  titel: "🚨 Notfall-Standort", text: "Standort", ziel: { view: "msgs" },
  created_at: new Date(jetzt + dt).toISOString(), gelesen_am: gelesen, daten: { anrufen_ma: ma } });
const NF2 = (g = null) => notfall(g, { q: "ma-meldung:m2:dispo:einsatzleiter", ma: "ma-a02", dt: 5000 });

const ab = [];
afterEach(() => { while (ab.length) ab.pop()(); qc.clear(); lesen.n = 0; focusManager.setFocused(undefined); });

const anzeige = (liste) => renderToStaticMarkup(
  <AnrufStammdaten.Provider value={SD}>
    <NotificationCenter list={liste || []} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} />
  </AnrufStammdaten.Provider>);
function Glocke() { return anzeigeEl(useQuery(glockeAbfrage(WHO)).data); }
const anzeigeEl = (liste) => (
  <AnrufStammdaten.Provider value={SD}>
    <NotificationCenter list={liste || []} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} />
  </AnrufStammdaten.Provider>);
const perUseQuery = () => renderToStaticMarkup(<QueryClientProvider client={qc}><Glocke /></QueryClientProvider>);
const KNOPF1 = "📞 Erster Melder anrufen";
const KNOPF2 = "📞 Zweiter Melder anrufen";

function beobachter(extra = {}) {
  const obs = new QueryObserver(qc, { ...glockeAbfrage(WHO), notifyOnChangeProps: ["data", "isLoading", "error"], ...extra });
  let mal = 0;
  ab.push(obs.subscribe(() => { mal += 1; }));
  return { obs, mal: () => mal, daten: () => obs.getCurrentResult().data };
}
async function geladen(extra) {
  lesen.zeilen = [INFO];
  const b = beobachter(extra);
  await b.obs.refetch();
  return b;
}
const bouton = (liste, k = KNOPF1) => { expect(liste.find((n) => n.typ === "ma_notfall")).toBeTruthy(); expect(anzeige(liste)).toContain(k); };

describe("le bouton par la vraie requête de la cloche", () => {
  it("① une Notfall qui arrive en tête, cloche déjà chargée : le bouton est là", async () => {
    const b = await geladen();
    lesen.zeilen = [notfall(), INFO];
    await b.obs.refetch();
    expect(b.daten()[0][ANRUFEN_MA]).toBe("ma-a01");
    bouton(b.daten());
    expect(perUseQuery()).toContain('href="tel:+491701234567"');
  });

  it("② puis gelesen_am change : le bouton est toujours là", async () => {
    const b = await geladen();
    lesen.zeilen = [notfall(), INFO];
    await b.obs.refetch();
    lesen.zeilen = [notfall(new Date(jetzt + 1000).toISOString()), INFO];
    await b.obs.refetch();
    expect(b.daten()[0].gelesen_am).toBeTruthy();
    bouton(b.daten());
    expect(perUseQuery()).toContain(KNOPF1);
  });

  it("a. refetchQueries, deux fois après l'arrivée", async () => {
    const b = await geladen();
    lesen.zeilen = [notfall(), INFO];
    await qc.refetchQueries({ queryKey: KEY });
    bouton(b.daten());
    await qc.refetchQueries({ queryKey: KEY });
    bouton(b.daten());
  });

  it("b. invalidateQueries(['notifications']) : arrivée, puis gelesen_am", async () => {
    const b = await geladen();
    lesen.zeilen = [notfall(), INFO];
    await qc.invalidateQueries({ queryKey: ["notifications"] });
    bouton(b.daten());
    lesen.zeilen = [notfall(new Date(jetzt + 1000).toISOString()), INFO];
    await qc.invalidateQueries({ queryKey: ["notifications"] });
    expect(b.daten()[0].gelesen_am).toBeTruthy();
    bouton(b.daten());
  });

  it("c. retour de focus : arrivée, puis lu", async () => {
    qc.mount();                        // ce que QueryClientProvider fait au montage : écoute du focus
    ab.push(() => qc.unmount());
    const b = await geladen({ staleTime: 0 });
    for (const zeilen of [[notfall(), INFO], [notfall(new Date(jetzt + 1000).toISOString()), INFO]]) {
      lesen.zeilen = zeilen;
      const vor = lesen.n;
      focusManager.setFocused(false);
      focusManager.setFocused(true);
      await vi.waitFor(() => expect(lesen.n).toBeGreaterThan(vor));
      await vi.waitFor(() => expect(b.daten()[0].gelesen_am).toBe(zeilen[0].gelesen_am));
      bouton(b.daten());
    }
  });

  it("d. une 2ᵉ Notfall d'un autre Melder arrive en tête : deux boutons, chacun le sien", async () => {
    const b = await geladen();
    lesen.zeilen = [notfall(), INFO];
    await b.obs.refetch();
    lesen.zeilen = [NF2(), notfall(), INFO];
    await b.obs.refetch();
    const html = anzeige(b.daten());
    expect(html).toContain(KNOPF2);
    expect(html).toContain(KNOPF1);
    expect(b.daten()[0][ANRUFEN_MA]).toBe("ma-a02");
    expect(b.daten()[1][ANRUFEN_MA]).toBe("ma-a01");
  });

  it("e. glockeVorab (lu optimiste), puis relecture", async () => {
    const b = await geladen();
    lesen.zeilen = [notfall(), INFO];
    await b.obs.refetch();
    const id = b.daten()[0].id;
    await glockeVorab(qc, notifKey(WHO), () => ({ gelesen_am: new Date(jetzt + 2000).toISOString() }), id);
    expect(b.daten()[0].gelesen_am).toBeTruthy();
    bouton(b.daten());
    lesen.zeilen = [notfall(new Date(jetzt + 2000).toISOString()), INFO];
    await b.obs.refetch();
    bouton(b.daten());
  });

  it("f. un autre lecteur de la même clé, options par défaut : le Symbol tient (n2)", async () => {
    const b = await geladen();
    lesen.zeilen = [notfall(), INFO];
    const autre = await qc.fetchQuery({ queryKey: KEY, queryFn: () => lesen.zeilen.map((z) => zeileAlsMeldung(z)), staleTime: 0 });
    expect(autre[0][ANRUFEN_MA]).toBe("ma-a01");
    bouton(b.daten());
    lesen.zeilen = [notfall(new Date(jetzt + 1000).toISOString()), INFO];
    await qc.fetchQuery({ queryKey: KEY, queryFn: () => lesen.zeilen.map((z) => zeileAlsMeldung(z)), staleTime: 0 });
    expect(b.daten()[0].gelesen_am).toBeTruthy();
    bouton(b.daten());
  });

  it("g. un 2ᵉ lecteur par glockeAbfrage (coque Dispo et cloche) : les deux ont le bouton", async () => {
    const b1 = await geladen();
    const b2 = beobachter();
    lesen.zeilen = [notfall(), INFO];
    await qc.invalidateQueries({ queryKey: ["notifications"] });
    bouton(b1.daten());
    bouton(b2.daten());
  });

  it("⑧ 50 relectures identiques : 0 notification aux abonnés, même référence (n1)", async () => {
    lesen.zeilen = [notfall(), INFO];
    const b = beobachter();
    await b.obs.refetch();
    const ref = b.daten();
    const vor = b.mal();
    for (let i = 0; i < 50; i += 1) await b.obs.refetch();
    expect(b.mal() - vor).toBe(0);
    expect(b.daten()).toBe(ref);
    bouton(b.daten());
  });

  it("glockeTeilen : même clés, autre Melder → l'avis neuf ; tout égal → l'ancien", () => {
    const alt = [zeileAlsMeldung(notfall())];
    const gleich = [zeileAlsMeldung(notfall())];
    expect(glockeTeilen(alt, gleich)).toBe(alt);
    const anderer = [zeileAlsMeldung({ ...notfall(), daten: { anrufen_ma: "ma-a02" } })];
    const r = glockeTeilen(alt, anderer);
    expect(r).not.toBe(alt);
    expect(r[0][ANRUFEN_MA]).toBe("ma-a02");
    expect(glockeAbfrage(WHO).structuralSharing).toBe(glockeTeilen);
    expect(qc.getQueryDefaults(KEY).structuralSharing).toBe(glockeTeilen);
  });
});
