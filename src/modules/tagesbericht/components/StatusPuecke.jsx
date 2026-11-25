// ============================================================
//  TAGESBERICHT · F1 — les puces de statut (fiche TB.2 FICHE 3, règle 1 ; clé tagesbericht:schnell).
//
//  <StatusPuecke id labelId wert zuletzt imVoraus onWahl(key) describedBy />
//   · role="radiogroup", une puce role="radio" par statut fixe : Büro · Homeoffice · Außendienst · Urlaub (annexe v7,
//     positions stables) ; un jour futur ≤ J+90 : Urlaub et Frei seulement (VORAUS_STATUS) ;
//   · « Mehr … » : le JosanWahl d'hier (Wortlaut 459 : jamais de liste native), avec les autres statuts et
//     « — kein Status — » ;
//   · le statut du dernier rapport (`zuletzt`) est ENTOURÉ (tb-status-puck--zuletzt, « wie zuletzt » lu à voix
//     d'écran), JAMAIS choisi : aria-checked suit le brouillon seul. Sous « Mehr » (Krank compris) : rien d'entouré.
//   · un tap (ou Espace/Entrée) = onWahl(key) ; les flèches ne font que déplacer le focus (rien ne s'écrit sans geste).
//  Aucune couleur ici : les classes tb-* du contrat (§4).
// ============================================================
import { tt } from "../../../i18n.js";
import { STATUS, statusLabel } from "../konstanten.js";
import { STATUS_PUECKE } from "../schnell.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de liste native

const VORAUS_PUECKE = Object.freeze(["urlaub", "frei"]);

/** Flèches, Pos1, Ende : le focus passe à la puce voisine (sans la choisir). */
function taste(e) {
  const k = e && e.key;
  if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(k)) return;
  const gruppe = e.currentTarget;
  const knoepfe = gruppe && typeof gruppe.querySelectorAll === "function" ? [...gruppe.querySelectorAll("[role=radio]")] : [];
  if (!knoepfe.length) return;
  e.preventDefault();
  const i = Math.max(0, knoepfe.indexOf(typeof document !== "undefined" ? document.activeElement : null));
  const n = knoepfe.length;
  const ziel = k === "Home" ? 0 : k === "End" ? n - 1 : (k === "ArrowRight" || k === "ArrowDown") ? (i + 1) % n : (i + n - 1) % n;
  if (typeof knoepfe[ziel].focus === "function") knoepfe[ziel].focus();
}

export default function StatusPuecke({ id, labelId, wert = "", zuletzt = "", imVoraus = false, onWahl, describedBy }) {
  const puecke = imVoraus ? VORAUS_PUECKE : STATUS_PUECKE;
  const status = wert || "";
  const mehr = imVoraus
    ? STATUS.filter((s) => !puecke.includes(s.key) && s.key === status)
    : STATUS.filter((s) => !puecke.includes(s.key));
  const imMehr = !!status && !puecke.includes(status);
  const fokusKey = puecke.includes(status) ? status : puecke[0];
  const waehlen = (v) => { if (v !== status && typeof onWahl === "function") onWahl(v); };

  return (
    <>
      <div className="tb-status-puecke" role="radiogroup" aria-labelledby={labelId} aria-describedby={describedBy} onKeyDown={taste}>
        {puecke.map((k) => {
          const an = status === k;
          const wieZuletzt = zuletzt === k;
          return (
            <button key={k} type="button" role="radio" aria-checked={an ? "true" : "false"} tabIndex={k === fokusKey ? 0 : -1}
              className={"tb-status-puck" + (an ? " tb-status-puck--an" : "") + (wieZuletzt ? " tb-status-puck--zuletzt" : "")}
              aria-label={wieZuletzt ? tt(statusLabel(k)) + " (" + tt("wie zuletzt") + ")" : undefined}
              data-status={k} onClick={() => waehlen(k)}>
              {tt(statusLabel(k))}
            </button>
          );
        })}
      </div>
      <JosanWahl id={id} value={imMehr ? status : "mehr"} platzhalter={tt("Mehr …")} data-anker="tagesbericht.status.mehr"
        aria-describedby={describedBy}
        onChange={(e) => waehlen(String((e && e.target && e.target.value) || ""))}>
        <option value="">{tt("— kein Status —")}</option>
        {mehr.map((s) => <option key={s.key} value={s.key}>{tt(s.label)}</option>)}
      </JosanWahl>
    </>
  );
}
