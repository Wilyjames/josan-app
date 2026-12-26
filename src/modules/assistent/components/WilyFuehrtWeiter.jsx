// MA-3, 26.12.2026 (zwilling:vier_apps_1226) — unter der letzten Antwort oder Karte von Wily : dieselbe Sache in Smart, Team und Zwilling (components/vierApps/Weiter.jsx).
// Keine Sache, kein Recht, oder der Schalter ist aus : es wird nichts gezeichnet.
// Kam die Person gerade mit dieser Sache an, stehen die Wege schon oben (Ankunft.jsx) ; hier nicht noch einmal.
import { useMemo } from "react";
import Weiter from "../../../components/vierApps/Weiter.jsx";
import { reiseFuer } from "../../../lib/vierApps/reise.js";
import { dingeFuer, sacheZu } from "../voll1224/vierWeiter1226.js";

export default function WilyFuehrtWeiter({ eintrag, welt, drole, gross = false }) {
  const sache = useMemo(() => { if (typeof welt !== "function") return null; try { return sacheZu(eintrag, dingeFuer(welt(), drole)); } catch (e) { console.warn("[vier-apps] wily", e && e.message); return null; } }, [eintrag, drole]);   // eslint-disable-line react-hooks/exhaustive-deps -- die Welt wächst bei jedem Lesen ; die Sache gehört zur Antwort
  const r = gross ? reiseFuer("wily") : null; return sache && !(r && r.sache.name === sache.name) ? <Weiter von="wily" sache={sache} /> : null;
}
