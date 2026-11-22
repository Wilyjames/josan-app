// PREUVE LOCALE n°459 (M8, 22.11) — NON VERSÉE. La VRAIE coque <App> (export default de src/legacy/App.jsx) en mode
// DEMO (compte de recette __devDemo, comme `?dev=dispo` : tout en mémoire, aucune lecture/écriture Supabase), profil Dispo
// SIMULÉ (?drole=), écran ouvert au montage par `?ort=/<vue>` (App.jsx l.4948). Clé posée EN MÉMOIRE (_readFromFuerBank).
// notificationsRepository.sendeAlle / raeumeAuf sont REMPLACÉS par des compteurs qui ne font RIEN (ni magasin, ni rpc).
// Le monde : la démo d'App + trois Krankmeldungen INVENTÉES, genehmigt, SANS AU (3 / 7 / 14 jours), posées par
// window.__weltPatch (la sonde enveloppe demoData() côté navigateur). Paramètres : ?drole=…&an=1|0&ort=/…
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../src/styles.js";
import { _readFromFuerBank } from "../src/data/backendFlag.js";
import { notificationsRepository } from "../src/modules/notifications/repository.js";
import { auFehltNichtBeimLesenAn, abwesenheitWaechterAktiv } from "../src/lib/waechterGate.js";
import { auMahnungen } from "../src/modules/abwesenheit/logic.js";
import App from "../src/legacy/App.jsx";

const q = new URLSearchParams(location.search);
const AN = q.get("an") === "1", DROLE = q.get("drole") || "master";
const K = "abwesenheit:waechter_nicht_beim_lesen_1121";
// prod : mae:client = an (cf. zz-sakra) ; la clé mesurée seulement sous ?an=1
_readFromFuerBank({ "mae:client": "an", ...(AN ? { [K]: "an" } : {}) });
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
document.body.style.margin = "0";

// --- compteurs (aucun effet) ---
const Z = { sendeAlle: [], raeumeAuf: [] };
const wo = () => ({ t: Date.now(), pfad: location.pathname, view: (document.querySelector("button.on[data-view]") || {}).dataset?.view || null });
notificationsRepository.sendeAlle = async (lot) => { Z.sendeAlle.push({ ...wo(), ids: (lot || []).map((m) => m.id) }); return (lot || []).map(() => ({ ok: true })); };
notificationsRepository.raeumeAuf = async (o) => { Z.raeumeAuf.push({ ...wo(), praefix: o && o.praefix, soll: (o && o.sollIds || []).length }); return { entfernt: 0 }; };
window.__z = Z;
window.__an = () => auFehltNichtBeimLesenAn();
window.__aktiv = (ansicht) => abwesenheitWaechterAktiv(DROLE, null, ansicht);

// --- le monde inventé : trois Krank genehmigt sans AU ---
const KRANK = [
  { id: "erf-krank-3", name: "Kranka Erfunden-Drei", von: "2026-11-19", bis: "2026-11-21" },    // 4 j → étage 3
  { id: "erf-krank-7", name: "Kranko Erfunden-Sieben", von: "2026-11-15", bis: "2026-11-18" },  // 8 j → étage 7
  { id: "erf-krank-14", name: "Kranki Erfunden-Vierzehn", von: "2026-11-06", bis: "2026-11-10" }, // 17 j → étage 14 (+ dispo:verwaltung/lohn)
];
window.__weltPatch = (d) => {
  try {
    const mas = d.stammdaten.mitarbeiter || [];
    const vorlage = mas[0] || {};
    KRANK.forEach((k, i) => mas.push({ ...vorlage, id: "erf-ma-" + i, name: k.name, email: "", telefon: "", setupOk: true }));
    d.stammdaten.mitarbeiter = mas;
    const S = d.demoStates || (d.demoStates = {});
    S.antraege = [...(S.antraege || []), ...KRANK.map((k) => ({ id: k.id, typ: "krank", name: k.name, status: "genehmigt",
      erstellt: k.von + "T07:00:00.000Z", von: k.von, bis: k.bis, detail: "Krank " + k.von, fileId: "", fname: "" }))];
    window.__erwartet = auMahnungen(S.antraege, mas);
    window.__welt = { antraege: S.antraege.length, krankOhneAu: KRANK.length };
  } catch (e) { window.__weltFehler = String(e && e.message || e); }
  return d;
};

const konto = { role: "disposition", id: "dev-konto-dispo", drole: DROLE, droles: [DROLE], email: "probe-" + DROLE + "@josan.local", mitarbeiter_id: null, __devDemo: true };
window.__fall = { DROLE, AN, ort: q.get("ort") };
createRoot(document.getElementById("root")).render(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, h(App, { account: konto, welt: "disposition" })));
