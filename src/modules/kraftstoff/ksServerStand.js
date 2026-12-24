// ============================================================
//  K7 · 24.12.2026 — LE SERVEUR POSE-T-IL VRAIMENT LA CLOCHE DU CARBURANT ?
//  L'interrupteur « kraftstoff:alarm_server » = "an" dit que le serveur DOIT mener ; il ne dit pas qu'il est
//  déployé. La base répond (ks_schaetz_server_laeuft, 20261224008400) : un passage réussi depuis moins de 2 heures.
//  Tout ce qui n'est pas un « oui » net (migration absente, erreur, réseau, démo) → false : l'écran continue de poser
//  la cloche, comme avant l'interrupteur. Mêmes identifiants des deux côtés (ks-schaetzung:<semaine>:<personne>) et une
//  ligne par destinataire : jamais deux cloches pour un même dépassement.
// ============================================================
export async function ksServerLaeuft() {
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("ks_schaetz_server_laeuft");
    return !error && data === true;
  } catch { return false; }
}
