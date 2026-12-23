// A4 (23.12.2026) : tant que les données ne sont pas lues, un panneau du Zwilling ne dit pas « rien à signaler ».
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaterialZwillingPanel from "../verhalten/MaterialZwilling.jsx";
import UnterkunftZwillingPanel from "../verhalten/UnterkunftZwilling.jsx";
import { queryClient } from "../../../data/queryClient.js";
import { UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import FuhrparkZwillingPanel from "../verhalten/FuhrparkZwilling.jsx";

const r = (el) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, el));
const mat = (gelesen) => h(MaterialZwillingPanel, { an: true, mat: { inventar: [], bewegungen: [], gelesen }, weeks: [], nurRueckgaben: true, heute: "2026-12-23" });
const fz = (view, geladen) => h(FuhrparkZwillingPanel, { an: true, view, fp: { geladen, fahrzeuge: [], zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [] }, data: { weeks: [] }, heute: "2026-12-23" });

describe("pas encore lu ≠ rien", () => {
  it("Material : rien pendant la lecture, la phrase une fois lu", () => {
    expect(r(mat(false))).toBe("");
    expect(r(mat(true))).toContain("Keine Rückgabe überfällig");
  });
  it("Fuhrpark : rien pendant la lecture, un constat une fois lu", () => {
    for (const v of ["fzliste", "fzwartung", "fzkosten"]) {
      expect(r(fz(v, false))).toBe("");
      expect(r(fz(v, true))).not.toBe("");
    }
  });
  it("Unterkunft : rien pendant la lecture, le constat une fois lu", () => {
    const uk = () => r(h(UnterkunftZwillingPanel, { an: true, unterkuenfte: [], weeks: [], heute: "2026-12-23" }));
    queryClient.getQueryCache().build(queryClient, { queryKey: UNTERKUNFT_QK });
    expect(uk()).toBe("");
    queryClient.setQueryData(UNTERKUNFT_QK, []);
    expect(uk()).not.toBe("");
    queryClient.removeQueries({ queryKey: UNTERKUNFT_QK });
  });
});
