// Z0 · 24.12.2026 — UNE lecture par fichier. La liste des comptes, par la même porte et la même mémoire de 60 s que Stammdaten et Konto.
import { useQuery } from "@tanstack/react-query";
import { adminAufruf, vorfuehrmodus } from "../../../../lib/adminTuer.js";
import { kontenAusCache, kontenMerken } from "../../../../lib/kontenCache.js";
import { kontenMitStand } from "../../../verwaltung/einladung.js";

const schluessel = (drole) => `${drole || ""}|${vorfuehrmodus() ? "demo" : "live"}`;
export const useAdminKonten = (drole) => useQuery({ queryKey: ["admin-morgen", "konten", drole], staleTime: 60000, retry: false, refetchOnWindowFocus: false,
  queryFn: async () => kontenAusCache(schluessel(drole)) || kontenMerken(schluessel(drole), kontenMitStand(await adminAufruf({ action: "list" }))) });
/** Après un envoi : la liste relue au serveur, dans la mémoire commune aussi. */
export const kontenNeu = async (drole) => kontenMerken(schluessel(drole), kontenMitStand(await adminAufruf({ action: "list" })));
