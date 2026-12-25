// 25.12.2026 (Z1) — « Leistungsnachweise fehlen » : ein Nachweis, der in der App ausgefüllt und
// unterschrieben ist, liegt als Dokument (LNW) vor. LN-Management, Wily und die Stadt sehen ihn;
// Menü, Cockpits und Aufgaben-Ecke zählten ihn weiter als fehlend, weil sie `lnManagementListe`
// ohne die Dokumente fragten. Hier dieselbe Liste (Köpfe, derselbe Schlüssel im Zwischenspeicher).
// Gelesen wird nur für die Profile, für die das LN-Menü diese Köpfe schon beim Start liest: keine neue Lesung.
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { dokumenteListeAbfrage } from "../../lib/dokument/listenLeser.js";
import { brauchtQuelle } from "../../lib/entscheidungen.js";
import { LN_MENUE_QUELLEN } from "./menueQuellen.js";

export const liestLnDokumente = (drole) => brauchtQuelle(drole, LN_MENUE_QUELLEN);

/** Die Köpfe der Dokumente, oder null (nicht gelesen, kein Recht) — dann zählt die Liste wie ohne sie. */
export function useLnDokumente(aktiv = true) {
  const q = useQuery({ ...dokumenteListeAbfrage(), enabled: !!aktiv }, queryClient);
  return aktiv && Array.isArray(q.data) ? q.data : null;
}

/** Dasselbe außerhalb von React (Wily). */
export async function lnDokumenteLesen(drole) {
  if (!liestLnDokumente(drole)) return null;
  try { const d = await queryClient.fetchQuery({ ...dokumenteListeAbfrage(), staleTime: 60000 }); return Array.isArray(d) ? d : null; } catch { return null; }
}
