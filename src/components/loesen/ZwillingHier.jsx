// ============================================================
//  25.12.2026 · DER ZWILLING IN JEDEM SCHIRM (ZWILLING-SMART-2 ; CONCEPTS-100, Konzept 1 Nr. 1) — ein Import und ein Element neben die Sache, um die es geht :
//    <ZwillingHier ursache="beleg" dinge={[{ id: `anfrage:${a.id}`, name: a.name }]} satz="Ohne Beleg bleibt die Ausgabe offen." titel="Tankbeleg fehlt" ort={a.ort} />
//  Es zeigt : was sonst passiert (`satz`, nur was der Schirm wirklich weiß), die beste Lösung als Knopf (ein Druck, mit « Rückgängig »), die anderen dahinter, und « Im Zwilling ansehen ».
//  `ursache` und die Kennungen der `dinge` stehen in lib/zwilling/loesen/vertrag.js. Keine Lösung für dieses Profil und kein `satz` : es zeichnet nichts.
//  Vor einer Geste, die der Motor rechnet (Person, Schicht, Fahrzeug, Bett) : modules/zwillingFolgen/FolgenTor.jsx.
//  Schalter : zwilling:folgen_vor_geste_1224 und zwilling:loest_alles_1224 ; einer aus : null, nichts wird geladen. « Im Zwilling ansehen » : zwilling:dossier_1225.
// ============================================================
import { folgenVorGesteAn } from "../../modules/zwillingFolgen/schalter.js";
import { faul } from "../FaulerBildschirm.jsx";
import { loestAn } from "./schalter.js";

const Teil = faul(() => import("./ZwillingHierTeil.jsx"), { still: true });
export default function ZwillingHier(p) {
  return folgenVorGesteAn() && loestAn() && p.ursache && Array.isArray(p.dinge) && p.dinge.length ? <Teil {...p} /> : null;
}
