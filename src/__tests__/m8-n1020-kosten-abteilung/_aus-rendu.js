// Le rendu de la vue Überwachung tel que le banc AUS le mesure (date figée, données fixes).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createHash } from "node:crypto";

export const KO = { todos: [
  { id: "t1", titel: "A (erfunden)", besitzerRolle: "einsatzleiter", status: "offen", frist: "2026-11-20" },
  { id: "t2", titel: "B (erfunden)", besitzerRolle: "kraftstoff", status: "erledigt" },
], todoOrganisationAkzeptieren: async () => {}, todoOrganisationZurueckziehen: async () => {} };

export function rendreUeberwachung(UeberwachungTab, { akteur = "teamleiter", erreichbar = ["fuel", "unterkunft", "todosall"], client = new QueryClient() } = {}) {
  return renderToStaticMarkup(createElement(QueryClientProvider, { client },
    createElement(UeberwachungTab, { ko: KO, toast: null, akteur, istErreichbar: (v) => erreichbar.includes(v), goto: () => {} })));
}
export const empreinte = (html) => createHash("sha256").update(html).digest("hex");
