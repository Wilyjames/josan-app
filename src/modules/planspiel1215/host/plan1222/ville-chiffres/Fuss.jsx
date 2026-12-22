// PLANSPIEL 1222 · ville-chiffres — le même bloc que dans la fiche, sous l'intérieur du lieu. Le HTML vient de ansicht.js : tout texte y est échappé.
export function Fuss({ ort }) {
  const P = typeof window !== "undefined" && window.PL ? window.PL.p22Chiffren : null, html = P ? P.html(ort) : null;
  return html ? <div className="vc-fuss" dangerouslySetInnerHTML={{ __html: html }} /> : null;
}
