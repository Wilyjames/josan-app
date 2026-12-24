// MA-1 · 24.12.2026 (J2 de MA-RECETTE) — une réponse à la Fahrgemeinschaft encore sur le téléphone : l'Einsatzleitung ne la connaît pas,
// l'écran ne dit donc pas « organisiert neu » ni « gute Fahrt ». La phrase d'avant revient seule quand la réponse est partie.
import WartetAufNetz from "../../../components/WartetAufNetz.jsx";
export default function FgWartet({ id, children = null }) {
  return <WartetAufNetz schluessel="state:fahrgemeinschaften" liste="fahrgemeinschaften" id={id} klasse="" wort="wartet auf Netz, die Einsatzleitung weiß es noch nicht">{children}</WartetAufNetz>;
}
