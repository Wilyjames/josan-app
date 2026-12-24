// ============================================================
//  T34 · M3 · 12.11.2026 — LE TABLEAU DE BORD MÉTIER, sous la Lage des
//  profils Lohn, Verwaltung, LN et Material. LECTURE SEULE : chaque tuile
//  ouvre l'écran que le profil atteint déjà ; rien ne s'écrit d'ici.
//  Derrière `read_from["cockpit:metier"]` (AUS : rien ne se monte, aucune
//  lecture de plus). Chiffres : logik.js (la file existante, ses droits).
// ============================================================
import { useMemo } from "react"; import { useWasFehlt } from "../smart/lageEhrlich.js";
import { tt } from "../../i18n.js"; import { zahlenUngewiss } from "../../lib/planUngelesen.js"; import GeleseneZahl from "../gemeinsam/GeleseneZahl.jsx";   // C4 23.12 : une source tombée → « – », pas 0
import { isoDay } from "../../lib/dates.js";
import { useMeineTodos } from "../todo/hooks.js";
import { istMetier, metierKennzahlen, faelligeAufgaben } from "./logik.js";
import { cockpitMetierAn } from "./schalter.js";

const MAX_AUFGABEN = 8;

function fristText(iso) {
  if (!iso) return "";
  const [j, m, t] = String(iso).split("-");
  return t && m && j ? `${t}.${m}.${j}` : String(iso);
}

/** La vue pure (bancs) : `kennzahlen` et `aufgaben` déjà calculés. */
export function CockpitMetierAnsicht({ kennzahlen, aufgaben, onGehZu, nichtGelesen = false }) {
  const liste = Array.isArray(aufgaben) ? aufgaben : null;
  return (
    <div data-anker="lage.cockpit-metier" data-nur-lesen="1">
      <div className="kpis">
        {(kennzahlen || []).map((k0) => { const k = k0.wert === 0 && zahlenUngewiss() ? { ...k0, wert: null } : k0;   /* MA-3 23.12 : une source tombée → « — », jamais 0 */
          const auf = onGehZu && k.ziel
            ? { className: "kpi klickbar", role: "button", tabIndex: 0, title: tt("Öffnen"),
              onClick: () => onGehZu({ view: k.ziel }),
              onKeyDown: (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onGehZu({ view: k.ziel }); } } }
            : { className: "kpi" };
          return (
            <div key={k.regel} data-kennzahl={k.regel} {...auf}>
              <div className="kpi-row"><div className="kv" data-wert={k.wert === null ? "" : String(k.wert)}>{k.wert === null ? "—" : <GeleseneZahl n={k.wert} />}</div></div>
              <div className="kl">{tt(k.wort)}</div>
            </div>
          );
        })}
      </div>
      <div data-anker="lage.cockpit-metier.aufgaben">
        <div className="kl">{tt("Fällige Aufgaben")}{liste ? ` · ${liste.length}` : ""}</div>
        {liste === null
          ? <div className="empty">{tt(nichtGelesen ? "Aufgaben nicht gelesen" : "Aufgaben nicht geladen")}</div>
          : liste.length === 0
            ? <div className="empty">{tt("Keine fälligen Aufgaben")}</div>
            : liste.slice(0, MAX_AUFGABEN).map((a) => (
              <div key={a.id || a.titel} className="kpi-sub" data-aufgabe={a.id || ""}
                onClick={onGehZu ? () => onGehZu({ view: "todos" }) : undefined}>
                {fristText(a.frist)} · {a.titel}
              </div>
            ))}
      </div>
    </div>
  );
}

function CockpitMetierInnen({ drole, kontoId, welt, onGehZu }) {
  const wer = useMemo(() => ({ rolle: drole, id: kontoId || null }), [drole, kontoId]);
  const td = useMeineTodos(wer);
  const fehlt = useWasFehlt(), kennzahlen = useMemo(() => metierKennzahlen(drole, welt).map((z) => (fehlt && z.wert === 0 ? { ...z, wert: null } : z)), [drole, welt, fehlt]);   // 24.12 : un 0 avant la première lecture n'est pas compté
  const heute = isoDay(new Date());
  const aufgaben = useMemo(() => (td.laedt || td.leseFehler ? null : faelligeAufgaben(td.alleTodos, { rolle: drole, id: kontoId || null, heute })),   // M3 audit-fix 08.12 (11) : non lues → « nicht geladen », jamais « keine fälligen »
    [td.laedt, td.leseFehler, td.alleTodos, drole, kontoId, heute]);
  return <CockpitMetierAnsicht kennzahlen={kennzahlen} aufgaben={aufgaben} onGehZu={onGehZu} nichtGelesen={!td.laedt && !!td.leseFehler} />;
}

/** Le point d'entrée (App.jsx, sous la Lage). Interrupteur AUS ou autre
 *  profil : null, aucun hook de lecture monté. */
export default function CockpitMetier({ drole, kontoId, welt, onGehZu, an }) {
  if (!istMetier(drole) || !cockpitMetierAn({ an })) return null;
  return <CockpitMetierInnen drole={drole} kontoId={kontoId} welt={welt} onGehZu={onGehZu} />;
}
