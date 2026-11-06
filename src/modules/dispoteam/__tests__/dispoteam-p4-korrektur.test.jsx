// ============================================================
//  06.11.2026 · DISPO-TEAM — CORRECTIONS DE LA RELECTURE P4 (côté client, SSR).
//  M4 : le statut part au serveur par dispo_status_setzen, jamais tout l'annuaire.
//  Mineurs : voir chaque bloc. Noms et adresses INVENTÉS.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { statusSpeichern, statusBauen, meinStatusSpeichern } from "../modern.js";

const P = {
  "tom.leiter@example.test": { email: "tom.leiter@example.test", name: "Tom Leiter", drole: "teamleiter", id: "k-tom" },
  "eva.einsatz@example.test": { email: "eva.einsatz@example.test", name: "Eva Einsatz", drole: "einsatzleiter", id: "k-eva" },
};
const TOM = { email: "tom.leiter@example.test", kontoId: "k-tom", name: "Tom Leiter" };

describe("M4 · statut côté serveur", () => {
  it("mode serveur : un seul appel dispo_status_setzen avec MON statut ; l'annuaire n'est jamais réécrit", async () => {
    const schreiben = vi.fn(), rpc = vi.fn(async () => ({}));
    const s = statusBauen({ text: "Auf Baustelle", emoji: "🏗️", dauer: "aendern" });
    await statusSpeichern({ dispoProfiles: P, ich: TOM, fuer: TOM, status: s, schreiben, rpc });
    expect(schreiben).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc.mock.calls[0]).toEqual(["dispo_status_setzen", { p_text: "Auf Baustelle", p_emoji: "🏗️", p_bis: null }]);
  });
  it("mode serveur : effacer = texte vide ; pour un autre : refus AVANT tout appel", async () => {
    const rpc = vi.fn(async () => null);
    await statusSpeichern({ dispoProfiles: P, ich: TOM, fuer: TOM, status: null, schreiben: vi.fn(), rpc });
    expect(rpc.mock.calls[0]).toEqual(["dispo_status_setzen", { p_text: "", p_emoji: "", p_bis: null }]);
    expect(() => statusSpeichern({ dispoProfiles: P, ich: TOM, fuer: { email: "eva.einsatz@example.test" }, status: statusBauen({ text: "x" }), schreiben: vi.fn(), rpc })).toThrow(/eigene/);
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});

// ---- mineurs P4 ------------------------------------------------------------
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { EMOJIS, emojiSuche } from "../emojiTabelle.js";
import { zitatBauen, zitatNorm, zitatName, statusVon, zustellerBauen } from "../modern.js";
import { nachrichtenZusammenfuehren } from "../logic.js";
import { schreibtPruefen } from "../praesenzSpeicher.js";
import DispoTeamPanel from "../components/DispoTeamPanel.jsx";
import { ZitatKarte } from "../components/Moderne.jsx";

describe("m2 · emojis", () => {
  it("aucun emoji en double ; « wasser » : des clés React uniques", () => {
    const z = EMOJIS.map((x) => x.e);
    expect(z.length).toBe(new Set(z).size);
    const w = emojiSuche("wasser").map((x) => x.e);
    expect(w).toContain("💧");
    expect(w.length).toBe(new Set(w).size);
  });
});

describe("m3 · citation", () => {
  it("sans fromId : pas de citation (jamais d'e-mail stocké) ; avec : von = l'id", () => {
    expect(zitatBauen({ id: "a", from: "tom.leiter@example.test", text: "x" })).toBeNull();
    expect(zitatBauen({ id: "a", from: "tom.leiter@example.test", fromId: "k-tom", fromName: "Tom Leiter", text: "x" }).von).toBe("k-tom");
    expect(zitatNorm({ id: "a", von: "tom.leiter@example.test", name: "Tom", text: "x" }), "une adresse comme von : refusée").toBeNull();
  });
  it("le nom passe par la fonction de nom unique ; ma propre citation porte MON nom", () => {
    const ich = { email: "ida@example.test", kontoId: "k-ida", name: "Ida Ich" };
    expect(zitatName({ von: "k-x", name: "max.muster@firma.example" }, ich)).toBe("Max Muster");
    expect(zitatName({ von: "k-ida", name: "" }, ich, "Ben Bauer")).toBe("Ida Ich");
    expect(zitatName({ von: "k-ben", name: "" }, ich, "Ben Bauer")).toBe("Ben Bauer");
    const html = renderToStaticMarkup(<ZitatKarte z={{ id: "a", von: "k-x", name: "max.muster@firma.example", text: "x" }} ich={ich} onZiel={() => {}} />);
    expect(html).toContain("Max Muster");
    expect(html).not.toContain("@");
  });
});

describe("m5 / mutant M4 · fusion des réactions", () => {
  const base = { id: "r1", from: "a@example.test", fromId: "k-a", text: "x", ts: "2026-11-06T09:00:00.000Z", readBy: [] };
  it("U1 : entre deux appareils, la réaction de l'autre reste (serveur {👍:[k-c]}, alt {}, neu {👍:[k-b]})", () => {
    const aus = nachrichtenZusammenfuehren([{ ...base, reaktionen: { "👍": ["k-c"] } }], [base], [{ ...base, reaktionen: { "👍": ["k-b"] } }]);
    expect(aus[0].reaktionen).toEqual({ "👍": ["k-c", "k-b"] });
  });
  it("U2 : un message absent d'alt ne retire pas les réactions des autres", () => {
    const aus = nachrichtenZusammenfuehren([{ ...base, reaktionen: { "👍": ["k-c"] } }], [], [{ ...base, readBy: ["k-b"] }]);
    expect(aus[0].reaktionen).toEqual({ "👍": ["k-c"] });
  });
});

describe("m6 · « schreibt… » à la réception", () => {
  it("von doit être une clé de présence, pas moi ; an = moi ou la Gruppe", () => {
    const anw = { "k-ben": [{}], "k-ida": [{}] };
    expect(schreibtPruefen({ von: "k-ben", an: "k-ida" }, anw, "k-ida")).toBe(true);
    expect(schreibtPruefen({ von: "k-ben", an: "gruppe:dispo" }, anw, "k-ida")).toBe(true);
    expect(schreibtPruefen({ von: "k-geist", an: "k-ida" }, anw, "k-ida"), "pas présent").toBe(false);
    expect(schreibtPruefen({ von: "k-ida", an: "k-ida" }, anw, "k-ida"), "moi").toBe(false);
    expect(schreibtPruefen({ von: "k-ben", an: "k-clara" }, anw, "k-ida"), "pas pour moi").toBe(false);
  });
});

describe("m9 · la Schnellwahl montre « abwesend »", () => {
  it("Clara abwesend : point orange dans la Schnellwahl", () => {
    const P2 = { ...P, "clara@example.test": { email: "clara@example.test", name: "Clara Conrad", drole: "verwaltung", id: "k-clara" } };
    const praesenz = { personen: [{ email: "clara@example.test", name: "Clara Conrad", kontoId: "k-clara", seit: "2026-11-06T08:00:00.000Z", zustand: "abwesend", abwesendSeit: "2026-11-06T09:00:00.000Z" }] };
    const html = renderToStaticMarkup(<QueryClientProvider client={queryClient}><DispoTeamPanel ich={TOM} dispoProfiles={P2} dispoMsgs={[]} praesenz={praesenz} konten={null} /></QueryClientProvider>);
    const s = html.slice(html.indexOf('class="dt-schnell"'));
    expect(s).toContain("dt-punkt-weg");
  });
});

describe("mutant M16 · statut lu tronqué à 80", () => {
  it("un statut trop long au registre est lu à 80", () => {
    const p = { "eva.einsatz@example.test": { ...P["eva.einsatz@example.test"], status: { text: "y".repeat(500), emoji: "☕", bis: null } } };
    expect(statusVon(p, { email: "eva.einsatz@example.test" }).text).toBe("y".repeat(80));
  });
});

describe("mutant M14 · zustellen : une arrivée pendant une écriture en vol n'est pas perdue", () => {
  it("deuxième demande pendant le vol → relancée après", async () => {
    let fertig;
    const lauf = vi.fn(() => new Promise((f) => { fertig = f; }));
    const z = zustellerBauen(lauf);
    z.anstossen("eins");
    z.anstossen("zwei");
    expect(lauf).toHaveBeenCalledTimes(1);
    fertig(); await new Promise((f) => setTimeout(f, 0));
    expect(lauf).toHaveBeenCalledTimes(2);
    expect(lauf.mock.calls[1][0]).toBe("zwei");
    fertig(); await new Promise((f) => setTimeout(f, 0));
    expect(lauf).toHaveBeenCalledTimes(2);
  });
});

describe("m7 · après dispo_status_setzen, mon statut local suit tout de suite", () => {
  it("mode serveur : la vue locale prend MON statut renvoyé par le serveur ; l'annuaire n'est jamais écrit", async () => {
    const schreiben = vi.fn(), rpc = vi.fn(async () => ({ text: "Auf Baustelle", emoji: "🏗️", bis: null })), lokal = vi.fn();
    await meinStatusSpeichern({ dispoProfiles: P, ich: TOM, status: statusBauen({ text: "Auf Baustelle", emoji: "🏗️", dauer: "aendern" }), schreiben, rpc, lokal });
    expect(schreiben).not.toHaveBeenCalled();
    expect(lokal).toHaveBeenCalledTimes(1);
    const sicht = lokal.mock.calls[0][0];
    expect(statusVon(sicht, TOM)).toMatchObject({ text: "Auf Baustelle", emoji: "🏗️" });
    expect(sicht["eva.einsatz@example.test"]).toBe(P["eva.einsatz@example.test"]);
  });
  it("mode serveur, effacer : la vue locale n'a plus de statut ; démo : pas de vue locale (le setter suffit)", async () => {
    const mitStatus = { ...P, "tom.leiter@example.test": { ...P["tom.leiter@example.test"], status: { text: "alt", emoji: "", bis: null } } };
    const lokal = vi.fn();
    await meinStatusSpeichern({ dispoProfiles: mitStatus, ich: TOM, status: null, schreiben: vi.fn(), rpc: vi.fn(async () => null), lokal });
    expect(statusVon(lokal.mock.calls[0][0], TOM)).toBeNull();
    const lokal2 = vi.fn(), schreiben = vi.fn(async () => true);
    await meinStatusSpeichern({ dispoProfiles: P, ich: TOM, status: statusBauen({ text: "x" }), schreiben, rpc: null, lokal: lokal2 });
    expect(schreiben).toHaveBeenCalledTimes(1);
    expect(lokal2).not.toHaveBeenCalled();
  });
});

describe("m-b · le panneau passe la vue locale à meinStatusSpeichern (m7 branché)", () => {
  it("mode serveur : la RPC et lokal → { basis, sicht } ; branché dans le panneau", async () => {
    const { meinStatusAufruf } = await import("../modern.js");
    const setLokal = vi.fn(), setDispoProfiles = vi.fn(), rpc = vi.fn();
    const a = meinStatusAufruf({ dispoProfiles: P, ich: TOM, status: null, setDispoProfiles, setLokal, rpc });
    expect([a.rpc, a.schreiben]).toEqual([rpc, setDispoProfiles]);
    expect(typeof a.lokal).toBe("function");
    a.lokal({ x: 1 });
    expect(setLokal).toHaveBeenCalledWith({ basis: P, sicht: { x: 1 } });
    const fs = await import("node:fs");
    const panel = fs.readFileSync(new URL("../components/DispoTeamPanel.jsx", import.meta.url), "utf8");
    expect(panel).toMatch(/meinStatusSpeichern\(meinStatusAufruf\(\{[^}]*setLokal, rpc: DEMO \? null : dispoRpc \}\)\)/);
  });
});
