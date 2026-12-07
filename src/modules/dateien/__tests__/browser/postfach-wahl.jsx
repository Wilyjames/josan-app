/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  HOTFIX 07.12.2026 (M3 · HF-PW) · scène du banc navigateur : Disposition › Baustellen-Postfach, le VRAI
//  BaustellenPostfach (barre .plan-toolbar.feld-reihe, sélecteur « 🗂 Baustelle » = JosanWahl) dans le cadre de App
//  (.shell > aside.side > main.main > .content), feuille RÉELLE (styles.js), mode démo (aucun réseau).
//  DONNÉES INVENTÉES : une Baustelle au nom long, « Bf Bad Friedrichshall-Jagstfeld Nord », KW 50, client « Infrago ». ?theme=dark|light.
//  ?kurz=1 : une valeur COURTE (une ligne), « Bf Ost ». ?schreiben=1 : updateWeek câblé (aucun effet) → le panneau
//  « Dokument hinzufügen » (AktionenPanel) est rendu, avec ses autres JosanWahl .jw.inp (Baustelle (Name), A-Nummer).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schriftAnwenden } from "../../../../lib/ui-schrift.js";
import BaustellenPostfach from "../../components/BaustellenPostfach.jsx";

setDemo(true);
const q = new URLSearchParams(location.search);
document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});

const WEEKS = [{ tag: "07.12-13.12.26", monday: "2026-12-07T00:00:00.000Z",
  blocks: [{ addr: "Bahnhofstraße 1, 00000 Musterstadt", titles: [q.get("kurz") ? "Bf Ost" : "Bf Bad Friedrichshall-Jagstfeld Nord"],
    days: [{ uhrzeit: "07:00-15:00", kunde: "Infrago", anr: "A-9001" }, {}, {}, {}, {}, {}, {}], pers: [] }] }];
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });

function Buehne() {
  return (
    <QueryClientProvider client={qc}>
      <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
        <BaustellenPostfach data={{ weeks: WEEKS, stammdaten: { mitarbeiter: [] } }} drole="master" toast={() => {}}
          updateWeek={q.get("schreiben") ? () => {} : undefined} setLnState={q.get("schreiben") ? () => {} : undefined} />
      </div></main></div>
    </QueryClientProvider>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(<Buehne />);
