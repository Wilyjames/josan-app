// S2-HANDELN (24.12.2026) — un ordre du Zwilling après un Ja, quand le serveur ne répond pas : la personne lit la vérité, et l'ordre va dans la liste « unklar ».
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { STUMM_TEXT, jaSagen, auftragAusfuehren, rueckgaengigMachen } from "../ausfuehren.js";
import { ANTWORT_FEHLT } from "../../assistent/antwortFehlt.js";

const NETZ = async () => { throw new TypeError("Failed to fetch"); }; let tun, rueck;
beforeEach(() => { vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k)); tun = vi.fn(async () => ({ ok: 1 })); rueck = vi.fn(async () => {});
  gesteRegistrieren({ id: "b.x", ablauf: "B.plan", text: "Bett anfragen", entwurf: () => ({}), ausfuehren: (...a) => tun(...a), rueckgaengig: (...a) => rueck(...a) }); });
afterEach(() => { _bancGestenLeeren(); vernetzungLeserKarteSetzen(null); });
const A = { id: "1", geste: "b.x", ablauf: "B.plan", stufe: 3, status: "wartet_ja", entwurf: {} }, F = { ...A, status: "faellig" };
const S = (mehr = {}) => ({ ja: vi.fn(async () => F), erledigt: vi.fn(async (a) => ({ ...F, status: a.p_ok ? "ausgefuehrt" : "fehler" })), rueckgaengig: vi.fn(async () => ({ ...F, status: "rueckgaengig" })), ...mehr });

it("le Ja reste sans réponse : rien n'est exécuté, et ce n'est pas « nicht ausgeführt, noch einmal »", async () => { const s = S({ ja: vi.fn(async () => ({ fehler: true, code: "" })) }); expect(await jaSagen(A, {}, s)).toEqual({ lief: false, grund: "server", code: "", text: STUMM_TEXT.ja }); expect(tun).not.toHaveBeenCalled(); });
it("quelqu'un d'autre a déjà répondu : le refus d'hier, sans « vielleicht »", async () => { expect(await jaSagen(A, {}, S({ ja: vi.fn(async () => ({ fehler: true, code: "22023" })) }))).toEqual({ lief: false, grund: "server", code: "22023" }); });
it("l'écriture reste sans réponse : l'ordre va dans la liste « unklar », pas dans les échecs", async () => { tun = vi.fn(NETZ); const s = S(); expect(await jaSagen(A, {}, s)).toEqual({ lief: false, grund: "unklar", text: ANTWORT_FEHLT.text }); expect(s.erledigt).toHaveBeenCalledWith({ p_id: "1", p_ok: false, p_ergebnis: { fehler: "unklar" } }); });
it("un vrai refus reste un échec", async () => { tun = vi.fn(async () => { throw Object.assign(new Error("Nein"), { code: "42501" }); }); expect(await auftragAusfuehren(F, {}, S())).toMatchObject({ grund: "fehler" }); });
it("fait, mais le résultat n'est pas confirmé : c'est dit", async () => { expect(await auftragAusfuehren(F, {}, S({ erledigt: vi.fn(async () => ({ fehler: true, code: "" })) }))).toEqual({ lief: false, grund: "server", text: STUMM_TEXT.ergebnis }); });
it("le retour sans réponse : « bitte prüfen »", async () => { rueck = vi.fn(NETZ); const s = S(); expect(await rueckgaengigMachen({ ...A, status: "ausgefuehrt" }, {}, s)).toEqual({ lief: false, grund: "unklar", text: STUMM_TEXT.rueck }); expect(s.rueckgaengig).not.toHaveBeenCalled(); });
