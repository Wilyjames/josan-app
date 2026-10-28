// ============================================================
//  R3.5.5 · DER SCHLANKE MA-EINSTIEG (Schalter `ma_schlank`, lib/maSchlank.js).
//  BESITZER : EXT-52. Platzhalter von EXT-27 : rendert vorerst die ganze App,
//  gleiches Verhalten. Vertrag : default export, Props { account, onSignOut,
//  welt, onWeltVerweigert } ; kein statischer Import von legacy/App.jsx ; was
//  der Einstieg nicht kann, schaltet auf App (lazy).
// ============================================================
import { faul } from "../components/FaulerBildschirm.jsx";

const App = faul(() => import("../legacy/App.jsx"));

export default function MaSchlank(props) {
  return <App {...props} />;
}
