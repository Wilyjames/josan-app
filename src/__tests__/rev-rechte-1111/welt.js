// REV-RECHTE-1111 — die Welt der Bänke dieses Ordners (keine Bank) : die Standards des Codes
// als role_permissions eines Servers im Speicher (erfundene Welt, kein Rechtewert der App wird gesetzt).
import { setRechteZeilen, setRechteKatalog, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { rollenMitRecht, rechteLaden } from "../../lib/rechte.js";
import { rechteKatalog } from "../../lib/rechteKatalog.js";
import { serverSpiel } from "../mod-rechte-1111/spiel.js";

export function leeren() { setRechteZeilen([]); setRechteKatalog(null); }
export async function welt() {
  const zeilen = [];
  for (const e of rechteKatalog()) for (const d of rollenMitRecht(e.recht)) if (DROLE_ZU_ROLLE[d]) zeilen.push({ rolle: DROLE_ZU_ROLLE[d], permission: e.recht });
  const katalog = rechteKatalog().map((e) => ({ ...e }));
  const server = serverSpiel(zeilen, katalog);
  server.katalog = katalog;   // dieselbe Liste : eine Bank kann eine Server-Zeile anhängen
  server.sofort = true;
  if (!(await rechteLaden(server.supabase))) throw new Error("Tabelle nicht geladen");
  return server;
}
