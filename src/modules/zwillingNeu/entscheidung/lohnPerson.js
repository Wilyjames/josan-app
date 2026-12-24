// ZWILLING NACH PLANSPIEL 1223 · Z3 : « Stundenlöhne öffnen » et « Vertragsstunden eintragen » ouvrent LA personne, pas la liste.
// Deux portes qui existent déjà : la coque (oeffneZiel) pose le nom dans la recherche des Stundenlöhne ; suche/ziel.js garde une cible pour le tableau
// des Vertragsstunden. La coque juge le droit, comme avant. Rien n'est lu, rien n'est écrit. false : pas de personne, pas de porte → l'ancien chemin.
import { verbundenHost, hostDarf } from "../../smart/verbundenHost.js";
import { VERTRAG_ZIEL, zielSetzen } from "../../suche/ziel.js";
import { zeigen } from "../kern/zeigen.js";

const nachLoehne = (z) => !!z && (z.view === "loehne" || /^\/(?:\?ort=(?:%2F|\/))?loehne(?:$|[?&#])/i.test(String(z.ziel || "")));

export function lohnPerson(z, { name, id = "" }, { von, host = verbundenHost(), zeig = zeigen } = {}) {
  if (!name || !nachLoehne(z) || !host || typeof host.oeffne !== "function" || !hostDarf("loehne", host)) return false;
  const vertrag = /^Vertragsstunden/.test(String(z.name || ""));
  if (vertrag) zielSetzen(VERTRAG_ZIEL, id || name);
  if (host.oeffne(vertrag ? { view: "loehne" } : { view: "loehne", name }) === false) return false;
  if (vertrag) zeig([], { von, such: [VERTRAG_ZIEL] });   // les Stundenlöhne se posent eux-mêmes sur la personne : deux défilements se battraient
  return true;
}
