// ============================================================
//  C2-VITESSE · 23.12.2026 — perf:app_tempo_1223 : une feuille ou un morceau de code qui arrive dans <head> ne fait plus recalculer la page.
//  Mesuré (Lage, sans frein) : `<style id=…>` ajouté = 51 ms, `<link rel=modulepreload …>` = 40 ms (au téléphone ×4 : 160 à 200 ms, une
//  cinquantaine de fois au démarrage). La cause : l'app a des `:has([attribut])` ; un nœud qui ARRIVE avec un attribut peut en être un, le
//  navigateur revoit donc tout. Le même nœud ajouté nu, ses attributs posés juste après (même tâche, rien ne s'exécute entre) : 2,4 et 0,7 ms.
//  Seulement <style> et <link>, seulement avec les attributs ci-dessous, seulement un nœud pas encore dans la page. `href` se pose en
//  dernier : le chargement part une fois, avec tous ses réglages. AUS (défaut) : l'ajout d'hier.
// ============================================================
import { perfSchalterAn } from "./imLeerlauf.js";

const ERLAUBT = /^(id|rel|as|crossorigin|href|type|data-[-\w]+)$/;
/** Peut-on l'ajouter nu ? */
export function leichtMoeglich(n) {
  if (!n || n.nodeType !== 1 || n.isConnected || (n.tagName !== "STYLE" && n.tagName !== "LINK") || n.nonce) return false;
  const a = n.attributes; if (!a.length) return false;
  for (const x of a) if (!ERLAUBT.test(x.name)) return false;
  return true;
}
/** `ein(n)` ajoute le nœud ; ses attributs reviennent aussitôt, `href` en dernier. */
export function leichtEinsetzen(n, ein) {
  const a = [...n.attributes].map((x) => [x.name, x.value]).sort((x, y) => (x[0] === "href") - (y[0] === "href"));
  for (const [k] of a) n.removeAttribute(k);
  try { return ein(n); } finally { for (const [k, v] of a) n.setAttribute(k, v); }
}
export function kopfLeichtInstallieren(doc = typeof document !== "undefined" ? document : null, an = () => perfSchalterAn("perf:app_tempo_1223")) {
  const kopf = doc && doc.head; if (!kopf || kopf.__leicht1223) return false;
  const alt = kopf.appendChild; kopf.__leicht1223 = true;
  kopf.appendChild = function appendChild(n) { return this === kopf && leichtMoeglich(n) && an() ? leichtEinsetzen(n, (x) => alt.call(kopf, x)) : alt.call(this, n); };
  return true;
}
kopfLeichtInstallieren();
