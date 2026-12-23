// Z4-ABLAEUFE : l'écran « Abläufe » dans « Tagesberichte · Team » (onglet de la Leitung, mêmes droits qu'hier). Qui est là : comme « Meine Ablauf-Schritte ».
import { useState } from "react";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { kontoAktuell } from "../../../lib/storage.js";
import { ablaufSichtAn, sitzungsIch } from "../../tagesbericht/ablaufSicht.js";
import Ablaeufe from "./Ablaeufe.jsx";
const sicher = (f) => { try { return f(); } catch { return null; } };
export default function AblaeufeHost({ heute = null, weiteres = null, onVertretung = null }) {
  const [ich] = useState(() => { const a = sicher(verlaufAkteur), kontoId = sicher(kontoAktuell) || ""; return sicher(() => (ablaufSichtAn() ? sitzungsIch(kontoId, a) : null)) || { kontoId, name: (a && a.name) || "", drole: (a && a.drole) || "" }; });
  return <Ablaeufe heute={heute} profil={ich.drole || null} ich={ich} darf weiteres={weiteres} onVertretung={onVertretung} />;
}
