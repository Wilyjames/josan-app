// ============================================================
//  Z1-HF4 (13.12.2026) — contre-audit l. 208 : « Warum? » remonte au premier événement PARTOUT. Hier, la bande Zwilling
//  et le drill premium le faisaient (warum.js) ; la bande Josan (JosanBand / Lage / tiroir) récitait encore le texte
//  statique de la règle. Clé NEUVE zwilling:warum_ueberall_1213 (AUS : null, la bande d'hier au caractère près).
//  AN : sous le texte d'hier, la chaîne VIVANTE de warum.js (même juge, mêmes faits du serveur — zwillingZustand),
//  sans répéter ce que la bande montre déjà (constat, cause écrite, Frist) ; le maillon le plus ancien est « erstes
//  Ereignis ». Aucun fait protégé (warum.js les exclut). Rien de daté : « Erstes Ereignis nicht bekannt ».
// ============================================================
import { useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { zustandStand, zustandAbonnieren, zustandVersion } from "../../zwillingZustand/zustand.js";
import { warumLebendig, zeitDe } from "./warum.js";

export const WARUM_UEBERALL_SCHALTER = "zwilling:warum_ueberall_1213";
export const warumUeberallAn = () => { try { return schalterAn(WARUM_UEBERALL_SCHALTER) === true; } catch { return false; } };
const SCHON_DA = new Set(["fakt", "ursache", "frist"]);
const WORT = Object.freeze({ aufgetreten: "Aufgetreten", betroffen: "Betroffen", schicht: "Schicht", ln: "Leistungsnachweis", ereignis: "Ereignis",
  ungemessen: "Nicht gemessen", ausloeser: "Regel", katalog: "Im Katalog", unbekannt: "Erstes Ereignis" });

/** La chaîne à montrer sous la bande (pure) : warum.js sans ce que la bande dit déjà. */
export function warumZusatz(s, { fakten = [], jetzt = new Date() } = {}) {
  return warumLebendig(s, { fakten, jetzt }).filter((x) => !SCHON_DA.has(x.art));
}

export default function WarumUeberall({ s, jetzt = null, fakten = undefined }) {
  useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion);
  if (!warumUeberallAn() || !s) return null;
  const f = fakten !== undefined ? fakten : ((zustandStand() && zustandStand().fakten) || []);
  const kette = warumZusatz(s, { fakten: f, jetzt: jetzt ? new Date(jetzt) : new Date() });
  const erstes = kette.some((x) => x.erstes);
  return (
    <ol className="jd-warum-kette" data-anker="josan-warum-kette" aria-label={tt("Ursachenkette")} style={{ margin: "4px 0", paddingLeft: 18, fontSize: "var(--fs-sm)", overflowWrap: "anywhere" }}>
      {kette.map((x, i) => (
        <li key={i} data-art={x.art} {...(x.erstes ? { "data-erstes": "" } : {})}>
          <span className="jd-k">{tt(WORT[x.art] || x.art)}{x.erstes ? ` · ${tt("erstes Ereignis")}` : ""}:</span>{" "}
          {x.art === "betroffen" ? `${x.zahl} ${tt(x.text)}` : tt(x.text)}
          {x.zeit && /T/.test(String(x.zeit)) ? <> · <span className="jd-wert">{zeitDe(x.zeit)}</span></> : null}
          {x.alter ? <> · {tt(x.alter)}</> : null}
        </li>
      ))}
      {!erstes ? <li data-art="unbekannt"><span className="jd-k">{tt("Erstes Ereignis")}:</span> {tt("nicht bekannt")}</li> : null}
    </ol>
  );
}
