// ============================================================
//  MA-TELEFON 23.12.2026 — UNE RÉPONSE DU MIROIR N'EST PAS UNE NOUVELLE.
//  Hors ligne, « offlineFirst » rend ce que le téléphone garde, et la réponse compte `staleTime` secondes comme
//  fraîche : après une coupure de 8 s, l'écran montrait l'état d'avant comme neuf et ne relisait pas le serveur.
//  Chaque lecture rendue sans réseau est donc notée, et refaite une fois au retour. Une lecture mise en pause repart
//  d'elle-même (« continue ») et n'est pas demandée deux fois. En ligne : deux `Set` vides, aucune lecture de plus.
//  Banc : __tests__/ma-telefon-offline-lesen-1223.test.js ③ ④ ⑤
//  Branché une fois, dans main.jsx, à côté du Provider.
// ============================================================
import { onlineManager } from "@tanstack/react-query";

export function spiegelLesungenNachholen(client, netz = onlineManager) {
  const begonnen = new Set(), ausSpiegel = new Set();   // queryHash : partie sans réseau · rendue sans réseau
  const neu = (hashes) => { if (hashes.size) client.invalidateQueries({ predicate: (q) => hashes.has(q.queryHash) && q.state.fetchStatus === "idle" }).catch(() => {}); };
  const ab = client.getQueryCache().subscribe((e) => {
    const h = e.query && e.query.queryHash;
    if (e.type === "removed") { begonnen.delete(h); ausSpiegel.delete(h); return; }
    const a = e.type === "updated" && e.action; if (!a) return;
    if (a.type === "fetch") { if (netz.isOnline()) begonnen.delete(h); else begonnen.add(h); }
    else if (a.type === "continue" || a.type === "error") begonnen.delete(h);
    else if (a.type === "success" && !a.manual) {
      const ohne = begonnen.delete(h);
      if (!netz.isOnline()) ausSpiegel.add(h);
      else if (ohne) setTimeout(() => neu(new Set([h])), 0);   // partie dans la coupure, rendue juste après le retour
      else ausSpiegel.delete(h);
    }
  });
  const abNetz = netz.subscribe((online) => { if (!online || !ausSpiegel.size) return; const alle = new Set(ausSpiegel); ausSpiegel.clear(); neu(alle); });
  return () => { ab(); abNetz(); };
}
