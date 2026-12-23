// Z4-ABLAEUFE : l'écran « Abläufe » dans « Tagesberichte · Team » (onglet de la Leitung, mêmes droits qu'hier). Qui est là vient de l'acteur de l'app.
import { useState } from "react";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import Ablaeufe from "./Ablaeufe.jsx";
export default function AblaeufeHost({ heute = null, weiteres = null }) {
  const [ich] = useState(() => { let a; try { a = verlaufAkteur(); } catch { a = null; } return { name: (a && a.name) || "", drole: (a && a.drole) || "" }; });
  return <Ablaeufe heute={heute} profil={ich.drole || null} ich={ich} darf weiteres={weiteres} />;
}
