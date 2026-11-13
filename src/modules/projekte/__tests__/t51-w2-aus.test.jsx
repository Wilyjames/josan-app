// T51 · W2b — AUS : LvLosePanel rendu À L'IDENTIQUE de la prod @41e9dfc9f7 (empreinte gelée), quel que soit `reiterStart`. Données inventées.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: () => false }));
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import { vierLose, register } from "./fixtures/t51-vier-lose.js";

const PROD = readFileSync(new URL("./fixtures/t51-w2-aus-prod.html", import.meta.url), "utf8");
// Les Nachträge à la forme de la PROD : sans `mengeGenehmigt` (clé posée seulement par W3, sous son interrupteur).
// La prod l'ignorait ; depuis W3, lvLose la lit (E4). Avec des données de la prod, AUS reste donc identique.
const nachtraegeProd = () => register().map((n) => ({ ...n, positionen: n.positionen.map(({ mengeGenehmigt, ...p }) => p) }));   // eslint-disable-line no-unused-vars
const rendre = (extra = {}) => { queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [], zuordnung: {}, nachtraege: nachtraegeProd() }); return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={vierLose()} darf darfNachtrag {...extra} /></QueryClientProvider>); };
beforeEach(() => queryClient.clear());

const rendreMitGenehmigt = () => { queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [], zuordnung: {}, nachtraege: register() }); return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={vierLose()} darf darfNachtrag /></QueryClientProvider>); };

describe("AUS", () => {
  it("le rendu est celui de la prod, octet pour octet", () => { expect(rendre()).toBe(PROD.trimEnd()); });
  it("décision M1 (11:01Z) : même avec des Nachträge qui PORTENT mengeGenehmigt (écrits plus tard sous AN), AUS = la prod", () => {
    expect(register().some((n) => n.positionen.some((p) => "mengeGenehmigt" in p))).toBe(true);
    expect(rendreMitGenehmigt()).toBe(PROD.trimEnd());
  });
  it("reiterStart n'a aucun effet sous AUS", () => { for (const r of ["cockpit", "lose", "parameter", "lv", "los:los_010"]) expect(rendre({ reiterStart: r })).toBe(PROD.trimEnd()); });
  it("aucun élément du Tracker", () => { const h = rendre(); for (const s of ["trk-", "tracker-", "tp-", "tlv-", "trl-"]) expect(h).not.toContain(`data-testid="${s}`); });
});
