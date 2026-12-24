// 24.12.2026 — welche Konten im Jahr des Ein- oder Austritts eine andere Zahl tragen als den Anteil. Nur gelesen : geändert wird im Konto selbst.
import { tt } from "../../../i18n.js";
import { prorataPruefen } from "../urlaubProrataFiche1224.js";
import { urlaubAnspruchStandardFest } from "../urlaubSaisieFest.js";
import { zahl } from "../urlaubVoraus1223.js";

export default function UrlaubProrataPruefen({ mitarbeiter, urlaubKonto, onOeffnen = null }) {
  const liste = prorataPruefen({ mitarbeiter, urlaubKonto, anteilFuer: urlaubAnspruchStandardFest });
  if (!liste.length) return null;
  return (
    <div className="hint orange no-print" role="status" data-testid="urlaub-prorata-pruefen">
      <b>{tt("Ein- oder Austritt im Jahr: Urlaubsanspruch bitte prüfen")}</b>
      <div>{tt("Im Konto steht eine andere Zahl als der anteilige Anspruch. Ist sie so vereinbart, bleibt sie stehen.")}</div>
      {liste.map((z) => (
        <div key={z.ma.id}>{z.ma.name} · {z.jahr} · {tt("im Konto")} {zahl(z.konto)} · {tt("anteilig")} {zahl(z.anteil)}
          {onOeffnen && <>{" "}<button type="button" className="linkbtn" onClick={() => onOeffnen(z.ma)}>→ {tt("Zum Konto")}</button></>}</div>))}
    </div>);
}
