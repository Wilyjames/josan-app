// ============================================================
//  PROJEKTIERUNG · LE STRECKENBAND EN SVG
//
//  Trace la liste d'éléments de streckenband.js, sans rien décider. Tout
//  texte est échappé : le nom d'une voie vient d'un PDF lu, pas de la maison.
// ============================================================

export const SVG_FARBEN = Object.freeze({
  schwarz: "#000000", dunkelgrau: "#555555", grau: "#999999", hell: "#e2e2e2", weiss: "#ffffff",
  rot: "#b00020", rosa: "#fbe9ec", blau: "#0b4fa8",
});
const STRICH = { strich: "6 4", punkt: "1.5 3.5", strichpunkt: "8 3 1.5 3" };

export const svgText = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")
  // Les caractères de contrôle ne sont pas permis en XML 1.0.
  // eslint-disable-next-line no-control-regex
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
const f = (name) => SVG_FARBEN[name] || SVG_FARBEN.schwarz;
const ANKER = { l: "start", m: "middle", r: "end" };

function element(e) {
  const rolle = e.rolle ? ` data-rolle="${svgText(e.rolle)}"` : "";
  if (e.t === "linie") {
    return `<line${rolle} x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${f(e.farbe)}" stroke-width="${e.breite ?? 0.8}"${e.strich && STRICH[e.strich] ? ` stroke-dasharray="${STRICH[e.strich]}"` : ""}/>`;
  }
  if (e.t === "rect") {
    return `<rect${rolle} x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" fill="${e.fill ? f(e.fill) : "none"}" stroke="${e.rand ? f(e.farbe) : "none"}" stroke-width="${e.rand || 0}"/>`;
  }
  if (e.t === "poly") {
    return `<polygon${rolle} points="${e.punkte.map((p) => p.join(",")).join(" ")}" fill="${e.fill ? f(e.fill) : "none"}" stroke="${f(e.farbe)}" stroke-width="${e.rand ?? 0.8}"/>`;
  }
  if (e.t === "kreis") {
    return `<circle${rolle} cx="${e.x}" cy="${e.y}" r="${e.r}" fill="${e.fill ? f(e.fill) : "none"}" stroke="${f(e.farbe)}" stroke-width="${e.rand ?? 0.8}"/>`;
  }
  if (e.t === "text") {
    return `<text${rolle} x="${e.x}" y="${e.y}" font-size="${e.size}" text-anchor="${ANKER[e.anker] || "start"}" fill="${f(e.farbe)}"${e.fett ? ' font-weight="700"' : ""}>${svgText(e.text)}</text>`;
  }
  return "";
}

/**
 * @param {{breite:number, hoehe:number, elemente:Array}} band  rendu de streckenband() ou une page de seitenTeilen()
 * @param {{titel?:string}} optionen
 * @returns {string} un document SVG complet (vide et bien formé si le ruban porte une erreur)
 */
export function streckenbandSvg(band, optionen = {}) {
  const b = Math.max(1, Math.round((band && band.breite) || 1));
  const h = Math.max(1, Math.round((band && band.hoehe) || 1));
  const titel = svgText(optionen.titel || "Streckenband");
  const teile = ((band && band.elemente) || []).map(element).filter(Boolean);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}" width="${b}" height="${h}" font-family="Helvetica, Arial, sans-serif" role="img" aria-label="${titel}"><title>${titel}</title><rect x="0" y="0" width="${b}" height="${h}" fill="#ffffff"/>${teile.join("")}</svg>`;
}
