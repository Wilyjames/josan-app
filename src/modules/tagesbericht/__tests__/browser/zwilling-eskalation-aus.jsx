// M10 (04.12) lot G2 — la scène AUS du banc Chromium : la scène de bout en bout des lots L + R + QV-2 (3 clés AN), plus
// ?g2=<valeur> pour la clé zwilling:eskalation_1204 (absente sans le paramètre). N'importe QUE des modules de la base prod
// 3ae450df14 : l'empreinte AUS (fixtures/zwilling-eskalation-1204-browser-aus.json) a été prise sur la base, avant le lot.
import { szene } from "./_zwilling-jumeau-szene.jsx";
import { KARTE_AN } from "./_zwilling-jumeau-daten.js";
import { _bancReglageClientSetzen } from "../../rejeuReglageDienst.js";
const g2 = new URLSearchParams(location.search).get("g2");
_bancReglageClientSetzen(szene(g2 === null ? KARTE_AN : { ...KARTE_AN, "zwilling:eskalation_1204": g2 }));
