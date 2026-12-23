// Banc seulement : le Teil « szenen » dans un Worker, avec les mêmes outils des métiers et les mêmes clés que la page (essai de K2, 23.12.2026).
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../src/modules/fuhrpark/logic.js";
import { sitzplaetze } from "../../../src/modules/fahrgemeinschaft/logic.js";
import { artikelStand, materialVerlauf } from "../../../src/modules/material/logic.js";
import { suchLinks, suchFiche } from "../../../src/modules/unterkunft/entscheidung.js";
import { v2WerkzeugeSetzen } from "../../../src/modules/v2/anschluss/werkzeugTor.js";
import { schalterLeserSetzen } from "../../../src/lib/schalterKarte.js";
import { teil } from "../../../src/modules/planspielFassung/direkt/teile/szenen.js";
v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche });
self.postMessage({ da: true });
self.onmessage = async (e) => { const { EIN, karte } = e.data; schalterLeserSetzen(() => karte); const t = performance.now(); try { const r = await teil.rechne({ EIN }, {}); self.postMessage({ ms: performance.now() - t, r }); } catch (f) { self.postMessage({ fehler: String((f && f.stack) || f).slice(0, 400) }); } };
