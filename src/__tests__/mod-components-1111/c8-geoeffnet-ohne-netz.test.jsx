// ============================================================
//  MOD-COMPONENTS 8 (11.11.2026) — « GEÖFFNET » OHNE ANTWORT BLEIBT STILL.
//  Beim Öffnen eines Dokuments hält MaDokument die Tatsache fest
//  (`dokumentAblage.geoeffnet` : eine Lesung, dann eine Schreibung). Der Aufruf
//  stand ohne catch : antwortete der Server nicht (statement timeout, Netz
//  weg zwischen Lesung und Schreibung), blieb eine VERWORFENE ZUSAGE liegen —
//  sie landete als Fehler im Diagnose-Journal, bei jedem Öffnen. Die
//  Feststellung ist ein Zusatz : ihr Ausfall darf nichts kosten.
//  Die Bank öffnet ein Dokument mit einer Tür, die verwirft, und horcht auf
//  « unhandledRejection ».
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import process from "node:process";
import { hakenLauf } from "./hakenLauf.js";

const lauf = { jetzt: null };
const tuer = { geoeffnet: vi.fn() };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useMemo: durch("useMemo"), useEffect: durch("useEffect") };
});
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQueryClient: () => ({ invalidateQueries: () => {} }) }));
vi.mock("../../lib/dokument/useEinDokument.js", async (orig) => ({ ...(await orig()), useEinDokument: () => null }));
vi.mock("../../lib/dokument/useVersionenArchiv.js", async (orig) => ({ ...(await orig()), useVolleVersionsKette: (k) => k }));
vi.mock("../../lib/dokument/dokumenteFrisch.js", () => ({ dokumenteFrisch: () => true }));
vi.mock("../../lib/dokument/ablage.js", async (orig) => { const A = await orig(); return { ...A, dokumentAblage: { ...A.dokumentAblage, geoeffnet: (...a) => tuer.geoeffnet(...a) } }; });

const verworfen = [];
const horcher = (e) => verworfen.push(e);
beforeEach(() => { lauf.jetzt = hakenLauf(); verworfen.length = 0; tuer.geoeffnet.mockReset(); process.on("unhandledRejection", horcher); });
afterEach(() => { process.off("unhandledRejection", horcher); });
const ruhe = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 5)); };

async function oeffnen(nr) {
  const { default: MaDokument } = await import("../../components/MaDokument.jsx");
  const { neuesDokument } = await import("../../lib/dokument/objekt.js");
  const dok = neuesDokument({ id: "dok-c8-" + nr, vorlage: "baustellen-checkliste", titel: "Checkliste Erfunden", jetzt: "2026-11-11T08:00:00.000Z", erstelltVon: "Disposition" });
  lauf.jetzt.rendern(MaDokument, { id: dok.id, dokumente: [dok], data: { weeks: [], stammdaten: { mitarbeiter: [] } }, person: { name: "Alpha Erfunden", maId: "m-c8-" + nr, drole: "mitarbeiter" } });
  await ruhe();
}

it("die Tür verwirft (Zusage) → keine unbehandelte Ablehnung", async () => {
  // Eine NACKTE Funktion, kein vi.fn : vitest hängt sich an die Zusagen seiner Stellvertreter, die Ablehnung gälte dann als behandelt.
  let rufe = 0; const alt = tuer.geoeffnet;
  tuer.geoeffnet = () => { rufe += 1; return Promise.reject(new Error("canceling statement due to statement timeout")); };
  try { await oeffnen(1); } finally { tuer.geoeffnet = alt; }
  expect(rufe, "die Feststellung wird versucht").toBe(1);
  expect(verworfen).toEqual([]);
});

it("die Tür wirft sofort → der Schirm bleibt stehen, nichts bleibt liegen", async () => {
  tuer.geoeffnet.mockImplementation(() => { throw new Error("kein Speicher"); });
  await expect(oeffnen(2)).resolves.toBeUndefined();
  expect(tuer.geoeffnet).toHaveBeenCalledTimes(1);
  expect(verworfen).toEqual([]);
});

it("die Tür antwortet → ein Aufruf, mit Person und Dokument", async () => {
  tuer.geoeffnet.mockImplementation(async () => ({ wiederholung: false }));
  await oeffnen(3);
  expect(tuer.geoeffnet).toHaveBeenCalledWith("dok-c8-3", { von: "Alpha Erfunden", maId: "m-c8-3" });
});
