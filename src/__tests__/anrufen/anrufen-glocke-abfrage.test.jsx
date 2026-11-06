// ============================================================
//  06.11.2026 · LOT « anrufen-glocke » (B, M1 de la relecture PREUVE-B) —
//  LE BOUTON PAR LA VRAIE REQUÊTE DE LA CLOCHE.
//
//  La clé du Melder vit sous un Symbol (anrufMa.js). Le partage structurel de
//  TanStack (`replaceEqualDeep`) recopiait un avis changé avec `Object.keys`
//  seulement : le Symbol tombait. Ce banc passe par `glockeAbfrage` (les
//  options de LA requête), un QueryObserver abonné (ce que `useQuery` monte)
//  et un rendu `useQuery` dans un QueryClientProvider :
//   ① premier chargement, puis une Notfall qui arrive EN TÊTE : bouton ;
//   ② puis son `gelesen_am` change : le bouton est toujours là ;
//   ③ la requête de la cloche coupe le partage structurel, elle seule.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider, QueryObserver, useQuery } from "@tanstack/react-query";

const lesen = vi.hoisted(() => ({ zeilen: [] }));
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  const repo = Object.create(echt.notificationsRepository);
  repo.list = async () => lesen.zeilen.map((z) => echt.zeileAlsMeldung(z));
  return { ...echt, notificationsRepository: repo };
});

const { glockeAbfrage } = await import("../../modules/notifications/hooks.js");
const { default: NotificationCenter } = await import("../../modules/notifications/components/NotificationCenter.jsx");
const { AnrufStammdaten } = await import("../../modules/notifications/anrufKontext.js");
const { ANRUFEN_MA } = await import("../../modules/notifications/anrufMa.js");

const WHO = { art: "dispo", rolle: "einsatzleiter" };
const SD = { mitarbeiter: [{ id: "ma-a01", name: "Erster Melder", tel: "0170 1234567" }] };
const jetzt = Date.now();
const INFO = { id: "r-info", quelle_id: "info-1", an: "dispo", typ: "nachricht", prioritaet: "info",
  titel: "Eine Info", text: "x", ziel: null, created_at: new Date(jetzt - 60000).toISOString(), daten: null };
const notfall = (gelesen = null) => ({ id: "r-nf", quelle_id: "ma-meldung:m1:dispo:einsatzleiter", an: "dispo:einsatzleiter",
  typ: "ma_notfall", prioritaet: "kritisch", titel: "🚨 Notfall-Standort", text: "Standort", ziel: { view: "msgs" },
  created_at: new Date(jetzt).toISOString(), gelesen_am: gelesen, daten: { anrufen_ma: "ma-a01" } });

let qc, obs, ab;
afterEach(() => { if (ab) ab(); ab = null; if (qc) qc.clear(); });

const anzeige = (liste) => renderToStaticMarkup(
  <AnrufStammdaten.Provider value={SD}>
    <NotificationCenter list={liste || []} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} />
  </AnrufStammdaten.Provider>);
function Glocke() {
  const q = useQuery(glockeAbfrage(WHO));
  return anzeigeKomponente(q.data);
}
const anzeigeKomponente = (liste) => (
  <AnrufStammdaten.Provider value={SD}>
    <NotificationCenter list={liste || []} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} />
  </AnrufStammdaten.Provider>);
const perUseQuery = () => renderToStaticMarkup(<QueryClientProvider client={qc}><Glocke /></QueryClientProvider>);
const nf = (liste) => (liste || []).find((n) => n.typ === "ma_notfall");

async function laden() {
  qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } });
  obs = new QueryObserver(qc, glockeAbfrage(WHO));
  ab = obs.subscribe(() => {});
  await obs.refetch();
}

describe("M1 — le bouton par la vraie requête de la cloche", () => {
  it("① une Notfall qui arrive en tête, cloche déjà chargée : le bouton est là", async () => {
    lesen.zeilen = [INFO];
    await laden();
    expect(nf(obs.getCurrentResult().data)).toBeUndefined();
    lesen.zeilen = [notfall(), INFO];
    await obs.refetch();
    const liste = obs.getCurrentResult().data;
    expect(nf(liste)[ANRUFEN_MA]).toBe("ma-a01");
    expect(anzeige(liste)).toContain("📞 Erster Melder anrufen");
    const html = perUseQuery();
    expect(html).toContain("📞 Erster Melder anrufen");
    expect(html).toContain('href="tel:+491701234567"');
  });

  it("② puis gelesen_am change : le bouton est toujours là", async () => {
    lesen.zeilen = [INFO];
    await laden();
    lesen.zeilen = [notfall(), INFO];
    await obs.refetch();
    lesen.zeilen = [notfall(new Date(jetzt + 1000).toISOString()), INFO];
    await obs.refetch();
    const liste = obs.getCurrentResult().data;
    expect(nf(liste).gelesen_am).toBeTruthy();
    expect(nf(liste)[ANRUFEN_MA]).toBe("ma-a01");
    expect(anzeige(liste)).toContain("📞 Erster Melder anrufen");
    expect(perUseQuery()).toContain("📞 Erster Melder anrufen");
  });

  it("③ la requête de la cloche coupe le partage structurel", () => {
    expect(glockeAbfrage(WHO).structuralSharing).toBe(false);
  });
});
