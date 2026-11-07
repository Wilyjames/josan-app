// ============================================================
//  notif-bout-en-bout · P6 — LE DOIGT SUR LE PUSH OUVRE L'AVIS, PAS SEULEMENT
//  LA CLOCHE. Le service worker ouvre « /?notif=<id> » (id que la cloche
//  connaît : quelle_id || id, push-dispatch). NotificationBell ouvrait le
//  panneau et JETAIT l'id : l'homme devait retrouver lui-même, dans la liste,
//  l'avis sur lequel il venait d'appuyer. Désormais, dès que la liste est
//  lue, l'avis désigné s'ouvre comme sous un clic (lu + écran visé) ; s'il
//  n'est pas dans la liste (retiré, résumé de plusieurs), la cloche reste
//  ouverte, comme avant.
//  Limite déclarée : le dépôt n'a pas d'environnement DOM ; l'effet est
//  tenu par la fonction pure `tieflinkMeldung` et par la source de la cloche.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import * as logic from "../../modules/notifications/logic.js";
import { notifKey } from "../../modules/notifications/repository.js";
import NotificationBell from "../../modules/notifications/components/NotificationBell.jsx";

const BELL = fs.readFileSync("src/modules/notifications/components/NotificationBell.jsx", "utf8");
const WHO = { art: "ma", id: "dorian-hellmann" };
const m = (id, titel) => ({ id, an: "ma:dorian-hellmann", typ: "schicht_aenderung", prioritaet: "wichtig", titel,
  text: "", ziel: { tab: "plan" }, created_at: new Date().toISOString(), gelesen_am: null, bestaetigt_am: null });
afterEach(() => { vi.unstubAllGlobals(); queryClient.clear(); });

describe("P6 · tieflinkMeldung (pure)", () => {
  it("rend l'avis dont l'id est celui du lien", () => {
    expect(typeof logic.tieflinkMeldung).toBe("function");
    const l = [m("schicht:1", "A"), m("schicht:2", "B")];
    expect(logic.tieflinkMeldung(l, "schicht:2")).toBe(l[1]);
  });
  it("rien pour un id absent, vide ou une liste manquante", () => {
    expect(logic.tieflinkMeldung([m("a", "A")], "b")).toBeNull();
    expect(logic.tieflinkMeldung([m("a", "A")], "")).toBeNull();
    expect(logic.tieflinkMeldung(null, "a")).toBeNull();
    expect(logic.tieflinkMeldung([{ ...m("x", "X"), id: "null" }], null), "un lien sans id ne désigne pas « null »").toBeNull();
    expect(logic.tieflinkMeldung([{ ...m("x", "X"), id: "" }], ""), "ni un id vide").toBeNull();
  });
  it("l'id est comparé en texte (un lien porte toujours une chaîne)", () => {
    const l = [{ ...m("x", "X"), id: 42 }];
    expect(logic.tieflinkMeldung(l, "42")).toBe(l[0]);
  });
});

describe("P6 · la cloche se sert de l'id", () => {
  it("l'id du lien est GARDÉ (état initial pur), pas seulement l'ouverture", () => {
    expect(BELL).toMatch(/tieflinkLesen\(window\.location\.href\)\s*\)?\s*;?[\s\S]{0,80}\.id/);
  });
  it("une fois la liste lue, l'avis désigné s'ouvre par le même chemin qu'un clic (oeffne)", () => {
    expect(BELL).toMatch(/tieflinkMeldung\(list,/);
    const effekt = BELL.slice(BELL.indexOf("tieflinkMeldung(list,") - 400, BELL.indexOf("tieflinkMeldung(list,") + 300);
    expect(effekt).toMatch(/bereit/);
    expect(effekt).toMatch(/oeffne\(/);
  });
  it("premier rendu inchangé : la cloche est ouverte et montre l'avis", () => {
    vi.stubGlobal("window", { location: { href: "https://app.example/?notif=schicht:2" } });
    queryClient.setQueryData(["notifications", notifKey(WHO)], [m("schicht:1", "Erste Schicht"), m("schicht:2", "Zweite Schicht")]);
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
      createElement(NotificationBell, { who: WHO, toast: () => {} })));
    expect(html).toContain("Zweite Schicht");
  });
});
