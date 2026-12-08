// ============================================================
//  AUDIT 08.12.2026 (G14) — CE QUE LE MA A DÉCLARÉ, LU PAR LE FUHRPARK.
//  `schadenMelden` écrit la sorte (Panne / Schaden / Unfall), le moment déclaré,
//  le lieu et le motif d'une déclaration tardive ; la ligne de l'Ereignis n'en
//  montrait que la description. Rendu seulement sous la clé
//  fuhrpark:audit_fix_1208 (FuhrparkBereich). Lecture seule.
// ============================================================
import { tt } from "../../../i18n.js";
import { berlinDatum } from "../../../lib/dates.js";
import { SCHADEN_ART_WORT } from "../schadenMelden.js";
import { fzI } from "../fzIkon.jsx";

const uhr = (iso) => { try { return new Date(iso).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };

export function SchadenAngabenZeile({ e }) {
  if (!e) return null;
  return (
    <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }} data-anker="fuhrpark-schaden-angaben" data-id={e.id}>
      {e.schadenArt && <span className="kf-chip orange">{fzI("⚠")}{tt(SCHADEN_ART_WORT[e.schadenArt] || e.schadenArt)}</span>}
      {e.zeitpunkt && <span className="kf-chip grau">{fzI("🕑")}{berlinDatum(e.zeitpunkt)} {uhr(e.zeitpunkt)}</span>}
      {e.ort && <span className="kf-chip grau">{fzI("📍")}{e.ort}</span>}
      {e.spaetGrund && <span className="fns">{tt("Spät gemeldet")}: {e.spaetGrund}</span>}
    </div>
  );
}
