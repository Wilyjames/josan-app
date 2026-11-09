// 08.11.2026 · LAUF 4 · B1 — la lecture de « Gesendet » (EI-12) : la même source et le même
// filtre que MaGesendet (chat/components/MaGesendet.jsx) — `state:antraege`, les siens par
// le nom (gleicherName) — rendus en groupes par destinataire (gesendetGruppen).
import { useEffect, useState } from "react";
import { sGet } from "../../lib/storage.js";
import { gleicherName } from "../../lib/format.js";
import { gesendetGruppen } from "./gesendetGruppen.js";

export async function teamMaGesendetLesen(name) {
  let r;
  try { r = await sGet("state:antraege", []); } catch { r = []; }
  return gesendetGruppen(Array.isArray(r) ? r : [], (a) => gleicherName(a.name, name));
}

// FIX-TEAM 09.11 (A, n°6 : « Gesendet doit lire la MÊME source que la bande ») : en prod, « Ein Antrag von dir wartet… »
// (beifahrerMitarbeiterBand, App.jsx) lit les antraege de l'HÔTE ; Gesendet lisait state:antraege et disait « 0 ».
// Avec les antraege de l'hôte, Gesendet les prend, triés comme la bande les attribue (offeneAntraege : mitarbeiterId,
// sinon le nom) ; sans eux (palette, banc), la lecture d'avant.
export const istEigenerAntrag = (name, meId) => (a) => {
  const aId = String((a && a.mitarbeiterId) || "").trim();
  if (meId && aId) return aId === String(meId);
  return gleicherName(a && a.name, name);
};
export function teamMaGesendetAusHost(antraege, name, meId = null) {
  return Array.isArray(antraege) ? gesendetGruppen(antraege, istEigenerAntrag(name, meId)) : null;
}

export function useTeamMaGesendet(name, { antraege = null, meId = null } = {}) {
  const [gruppen, setGruppen] = useState(null);
  const host = Array.isArray(antraege);
  useEffect(() => {
    if (host) return undefined;
    let ab = false;
    teamMaGesendetLesen(name).then((g) => { if (!ab) setGruppen(g); });
    return () => { ab = true; };
  }, [name, host]);
  return host ? teamMaGesendetAusHost(antraege, name, meId) : gruppen;
}
