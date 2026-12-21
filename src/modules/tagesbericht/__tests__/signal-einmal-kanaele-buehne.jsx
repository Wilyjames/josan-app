// NETZ · LOT T3-bis (M40-T3B, 04.12) — scène du banc visuel signal-einmal-kanaele-1204-browser : le VRAI bloc
// « Wochenvorrat » (WochenVorrat.jsx) de « Mein Tagesbericht › KW », dans un div.tb-modul comme MeinTagesbericht le
// monte, avec la réserve et les Aufgaben du décor des bancs (_signal-einmal-kanaele-daten.js) posées dans le cache
// react-query de l'app (aucune requête : staleTime infini). DONNÉES INVENTÉES. Chargée dans la page par le banc ; n'entre
// dans aucun paquet de l'app.
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import WochenVorrat from "../components/WochenVorrat.jsx";
import { vorratSchluessel } from "../hooks.js";
import { BERICHT, VORRAT, WELT, TODOS, HEUTE, PROD_KARTE, KANAELE_SCHALTER } from "./_signal-einmal-kanaele-daten.js";

/** an = la clé T3-bis ; design = la variante data-design="ja" de MeinTagesbericht (clé tagesbericht:design). */
export function zeigen({ an = true, design = true } = {}) {
  const karte = { ...PROD_KARTE };
  if (an) karte[KANAELE_SCHALTER] = "an";
  schalterLeserSetzen(() => karte);
  // la réserve et les Aufgaben du décor, posées dans le cache (la page de démo a pu lire les siennes avant : on les remplace)
  const KO = ["koordination", "uebersicht", "master", "master", ""];   // useKoordination({ drole, akteur }) sans droits
  queryClient.setQueryDefaults(KO, { staleTime: Infinity, refetchOnMount: false, refetchOnWindowFocus: false });
  queryClient.setQueryDefaults(vorratSchluessel(), { staleTime: Infinity, refetchOnMount: false, refetchOnWindowFocus: false });
  queryClient.setQueryData(KO, { todos: TODOS });
  queryClient.setQueryData(vorratSchluessel(), VORRAT);
  // la page de démo invalide parfois ses lectures (temps réel de démo) : la scène remet son décor, rien d'autre
  const decor = [[JSON.stringify(KO), { todos: TODOS }], [JSON.stringify(vorratSchluessel()), VORRAT]].map(([k, v]) => [k, v, JSON.stringify(v)]);
  queryClient.getQueryCache().subscribe((ev) => {
    const q = ev && ev.query; if (!q || ev.type !== "updated") return;
    const d = decor.find(([k]) => k === JSON.stringify(q.queryKey));
    if (d && JSON.stringify(q.state.data) !== d[2]) queueMicrotask(() => queryClient.setQueryData(q.queryKey, d[1]));
  });
  const d = document.createElement("div");
  d.setAttribute("data-anker", "buehne-vorrat");
  // le fond de la page de l'app (body, sinon html) : la scène couvre l'app, l'écran garde ses couleurs clair / sombre
  const transparent = (c) => !c || c === "transparent" || /rgba\(.*,\s*0\)$/.test(c);
  const fond = [document.body, document.documentElement].map((e) => getComputedStyle(e).backgroundColor).find((c) => !transparent(c)) || "Canvas";
  d.style.cssText = `position:fixed;inset:0;overflow:auto;z-index:99999;background:${fond};padding:var(--sp-4);box-sizing:border-box`;
  document.body.appendChild(d);
  createRoot(d).render(
    <QueryClientProvider client={queryClient}>
      <div className="tb-modul" data-design={design ? "ja" : undefined}>
        <WochenVorrat bericht={BERICHT} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" />
      </div>
    </QueryClientProvider>,
  );
  return true;
}
