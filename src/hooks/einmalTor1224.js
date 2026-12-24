// ============================================================
//  START-APP-TEILE 24.12.2026 — LA PORTE RÉSEAU DE v2/kanal/einmal.js, SEULE.
//  Elle vivait sur la dernière ligne de hooks/useC2Quellen.js. Au build, ce crochet du bureau arrive avec la coque du bureau
//  (scripts/lib/app-teile.mjs) ; la porte, elle, reste chargée avec le noyau de l'app, chez tout le monde, comme avant.
// ============================================================
import { einmalTorSetzen } from "../modules/v2/kanal/einmal.js"; import { zustandNeuLesen } from "../modules/zwillingZustand/laden.js";

einmalTorSetzen({ rpc: async (n, a) => { const { supabase } = await import("../supabase.js"); const { data, error } = await supabase.rpc(n, a); if (error) throw error; return data; }, nachher: () => zustandNeuLesen() });
