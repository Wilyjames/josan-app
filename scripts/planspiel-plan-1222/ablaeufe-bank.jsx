// PLAN 1222 · ABLÄUFE — page de banc : les vraies vues et la vraie feuille, sur la donnée INVENTÉE de ablaeufe/_probe.js.
import { Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "../../src/lib/schalterKarte.js";
import { PLAN_DESIGN_CSS } from "../../src/modules/planspiel1215/host/plan1222/design/index.js";
import Kopf from "../../src/modules/planspiel1215/host/plan1222/ablaeufe/ansicht/Kopf.jsx";
import Strecken from "../../src/modules/planspiel1215/host/plan1222/ablaeufe/ansicht/Strecken.jsx";
import Fahrplan from "../../src/modules/planspiel1215/host/plan1222/ablaeufe/ansicht/Fahrplan.jsx";
import Fiche from "../../src/modules/planspiel1215/host/plan1222/ablaeufe/ansicht/Fiche.jsx";
import { nachladen } from "../../src/modules/planspiel1215/host/plan1222/ablaeufe/daten.js";
import * as P from "../../src/modules/planspiel1215/host/plan1222/ablaeufe/_probe.js";

schalterLeserSetzen(() => ({ "zwilling:katalog_1204": "an", "netz:profil_teile_1206": "an", "planspiel:plan_konzept_1222": "an" }));
const q = new URLSearchParams(location.search), leer = q.has("ungelesen");
document.head.appendChild(Object.assign(document.createElement("style"), { textContent: PLAN_DESIGN_CSS }));
const lesung = (extra) => (leer ? { dossiers: null, netzVerlauf: null, draehte: null } : { dossiers: P.probeDossiers(extra), netzVerlauf: P.probeVerlauf(), draehte: [], meinZwilling: null });
const app = { _q: lesung(), _heute: P.PROBE_HEUTE, _profil: "einsatzleiter" }, stand = leer ? null : P.probeStandKlein();

// eslint-disable-next-line react-refresh/only-export-components -- page d'entrée du banc
function Bank() {
  const [, neu] = useState(0), [wahl, waehlen] = useState(q.get("wahl"));
  const k = { app, stand, profil: app._profil, wahl, waehlen, neu: () => neu((n) => n + 1), sicht: "netz", zoom: {}, schmal: innerWidth < 700 };
  useEffect(() => { window.weiter = () => { app._q = lesung({ v2: [["erledigt", "18", "21", "18"], ["erledigt", "18", "23", "22"]] }); neu((n) => n + 1); }; }, []);
  const S = { kopf: Kopf, unter_kette: Strecken, abhaengigkeiten: Fahrplan, fiche: Fiche };
  return <Suspense fallback={null}>{(q.get("platz") || "kopf,unter_kette").split(",").map((n) => { const T = S[n]; return <div key={n} className="pab-wurzel" style={{ marginBottom: "2rem", maxWidth: n === "fiche" ? "26rem" : undefined }}><T k={k} /></div>; })}</Suspense>;
}
nachladen(app, () => {}, { laden: async () => (leer ? { messung: null, kettenDossiers: null } : { messung: P.probeMessung(), kettenDossiers: P.probeKetten() }) });
setTimeout(() => createRoot(document.getElementById("wurzel")).render(<Bank />), 50);
