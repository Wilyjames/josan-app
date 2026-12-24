// 24.12.2026 — BASE EN PANNE (J5, MA-2) ET STOCKAGE MUET, ENSEMBLE, par le vrai saveFile. Une seule règle : la base décide.
// Avant : 30 s d'attente, puis la pièce restait « en attente » sur l'appareil et repartait sans fin, alors que la base l'avait déjà.
// Elle a le fichier → enregistré, rien n'attend sur l'appareil, même si le stockage se tait. Elle est en panne → la pièce attend.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
let magasin, basis, wartend;
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), DEMO: false, istTeamModus: () => true,
  // la borne de 30 s des écritures (storage.js, mitSchreibFrist)
  sSet: (k, v) => { let uhr; return Promise.race([magasin.set(k, v), new Promise((_, nein) => { uhr = setTimeout(() => nein(Object.assign(new Error("Schreiben hat nicht geantwortet"), { status: 408, frist: true })), 30000); })]).finally(() => clearTimeout(uhr)).then(() => true); },
  sKopf: async (k) => ({ da: k in basis }), sGet: async (k, d) => basis[k] ?? d }));
const { dateienAnbinden } = await import("../../lib/dateienSpeicher.js");
const { saveFile, _dateiWarteschlangeSetzen } = await import("../../lib/files.js");
const LN = { name: "ln.pdf", type: "application/pdf", data: "data:application/pdf;base64,AAAA" };
let panne, uploads;
const ECHT = setTimeout;   // la vraie montre, prise avant les fausses
// WebCrypto répond hors des microtâches : on laisse passer un vrai tour à chaque seconde simulée
const vergehen = async (s) => { for (let i = 0; i < s; i++) { await new Promise((r) => ECHT(r, 5)); await vi.advanceTimersByTimeAsync(1000); } };
beforeEach(() => { vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] }); panne = 0; uploads = 0; basis = {}; wartend = new Map();
  magasin = { get: async (k) => (k in basis ? { value: basis[k], version: 1 } : null), getViele: async () => ({}), set: async (k, v) => { if (panne) throw Object.assign(new Error("<html>"), { status: panne }); basis[k] = v; return { version: 1 }; } };
  dateienAnbinden(magasin, { modus: () => "dual", onlineQuelle: null, localStorage: null, warn: () => {}, stand: async () => ({}), bucket: () => ({ upload: () => { uploads += 1; return new Promise(() => {}); } }) });
  _dateiWarteschlangeSetzen({ get: async (k) => wartend.get(k), set: async (k, v) => { wartend.set(k, v); }, del: async (k) => { wartend.delete(k); }, keys: async () => [...wartend.keys()] }); });
afterEach(async () => { panne = 0; await vergehen(60); vi.useRealTimers(); _dateiWarteschlangeSetzen(null); });

it("stockage muet, base saine : enregistré en 10 s, rien n'attend sur l'appareil, rien n'est renvoyé", async () => {
  let id; saveFile("ln-1", LN).then((x) => { id = x; }); await vergehen(11);
  expect(id).toBe("ln-1"); expect(basis["file:ln-1"].data).toBe(LN.data); expect(wartend.size).toBe(0);
  await vergehen(120); expect(uploads).toBe(1);
});
it("base en panne : la pièce attend sur l'appareil (J5) ; la base revient, stockage toujours muet : elle part et la file se vide", async () => {
  panne = 503; let id; saveFile("ln-2", LN).then((x) => { id = x; }); await vergehen(4);
  expect(id).toBe("ln-2"); expect([...wartend.keys()]).toEqual(["ln-2"]); expect(uploads).toBe(0);
  panne = 0; await vergehen(45); expect(basis["file:ln-2"].data).toBe(LN.data); expect(wartend.size).toBe(0);
});
