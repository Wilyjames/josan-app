// 08.11.2026 · LAUF 4 · B1 — la lecture de « Gesendet » (EI-12) : la même source et le même
// filtre que MaGesendet (chat/components/MaGesendet.jsx) — `state:antraege`, les siens par
// le nom (gleicherName) — rendus en groupes par destinataire (gesendetGruppen).
import { useEffect, useState } from "react";
import { sGet } from "../../lib/storage.js";
import { gleicherName } from "../../lib/format.js";
import { gesendetGruppen } from "./gesendetGruppen.js";

export async function teamMaGesendetLesen(name) {
  let r = [];
  try { r = await sGet("state:antraege", []); } catch { r = []; }
  return gesendetGruppen(Array.isArray(r) ? r : [], (a) => gleicherName(a.name, name));
}

export function useTeamMaGesendet(name) {
  const [gruppen, setGruppen] = useState(null);
  useEffect(() => {
    let ab = false;
    teamMaGesendetLesen(name).then((g) => { if (!ab) setGruppen(g); });
    return () => { ab = true; };
  }, [name]);
  return gruppen;
}
