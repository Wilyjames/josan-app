// ============================================================
//  C21 (17.12.2026) — L'APPEL SERVEUR DU LECTEUR UNIQUE (src/lib/vernetzung/leser.js), posé par la couche d'I/O de l'app.
//  leser.js reste PUR (clés, plafonds, niveaux) : il n'importe plus src/supabase.js. Ce module lui donne l'appel par
//  défaut, le même qu'avant à l'octet (import paresseux du client, supabase.rpc, erreur levée). Importé par
//  src/data/backendFlag.js (chargé au démarrage de l'app, avant toute carte des clés) et par les deux écrans qui lisent
//  au serveur (SchutzRegler.jsx, KettenRegler.jsx). Les lecteurs purs (Planspiel lesen/**, netzSteuerung.js) ne
//  l'importent pas : ils n'atteignent plus supabase (garde H4 ④).
// ============================================================
import { vernetzungRpcSetzen, vernetzungKarteHoererSetzen } from "./leser.js"; import { pontKarteGekommen } from "./pontHoerer.js";   // H4 ④ (18.12) : le pont (LOT 56) est posé ici, pas dans leser.js

vernetzungKarteHoererSetzen((k) => pontKarteGekommen(k)); vernetzungRpcSetzen(async (n, a) => { const { supabase } = await import("../../supabase.js"); const { data, error } = await supabase.rpc(n, a); if (error) throw error; return data; });
