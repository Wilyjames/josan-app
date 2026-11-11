// 08.11.2026 · LAUF 4 · B1 — la lecture de « Gesendet » (EI-12) : la même source et le même
// filtre que MaGesendet (chat/components/MaGesendet.jsx) — `state:antraege`, les siens par
// le nom (gleicherName) — rendus en groupes par destinataire (gesendetGruppen).
import { useEffect, useState } from "react";
import { sGet } from "../../lib/storage.js";
import { gleicherName } from "../../lib/format.js";
import { gesendetGruppen } from "./gesendetGruppen.js";
import { teamLeser } from "./teamLeser.js";

// rev-mateam (P005-03) : un Vorschuss ou une Tauschanfrage vit dans `state:sonstige_antraege` (sonstigeAntraegeRepository),
// pas dans `state:antraege` : Gesendet ne les montrait jamais, alors que la feuille « Antrag stellen » promet la réponse
// « unter Für dich › Gesendet ». On y ajoute ces demandes (createdAt → erstellt pour le tri et « gesendet am »).
export const sonstigeAlsGesendet = (s) => (s && Array.isArray(s.antraege) ? s.antraege : [])
  .filter((a) => a && !a.geloescht).map((a) => ({ ...a, erstellt: a.erstellt || a.createdAt || null }));

export async function teamMaGesendetLesen(name, meId = null, { nurLesen = false } = {}) {
  let r;
  try { r = await sGet("state:antraege", []); } catch { r = []; }
  let s;
  try { s = await teamLeser(nurLesen).antraege(); } catch { s = null; }   // Nur-Ansicht / monde palette : rien (porte M3)
  return gesendetGruppen([...(Array.isArray(r) ? r : []), ...sonstigeAlsGesendet(s)], istEigenerAntrag(name, meId));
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
export function teamMaGesendetAusHost(antraege, name, meId = null, sonstige = null) {
  return Array.isArray(antraege) ? gesendetGruppen([...antraege, ...sonstigeAlsGesendet(sonstige)], istEigenerAntrag(name, meId)) : null;
}

// `sonstige` : la lecture sonstigeAntraegeRepository.uebersicht() que Für dich fait déjà (une requête, pas deux)
export function useTeamMaGesendet(name, { antraege = null, meId = null } = {}, sonstige = null) {
  const [gruppen, setGruppen] = useState(null);
  const host = Array.isArray(antraege);
  useEffect(() => {
    if (host) return undefined;
    let ab = false;
    teamMaGesendetLesen(name, meId).then((g) => { if (!ab) setGruppen(g); }, () => {});
    return () => { ab = true; };
  }, [name, meId, host]);
  return host ? teamMaGesendetAusHost(antraege, name, meId, sonstige) : gruppen;
}
