// ============================================================
//  ADAPT-JUMEAU-2 (16.12.2026), lot 6 — dans le tiroir « Mein Zwilling » de l'App Mitarbeiter, ce que le catalogue tiré du
//  code lui confie. Clé concept:jumeau_ablaeufe_1216. AUS : useMaJumeau rend null, rien n'est chargé, le tiroir reste
//  celui d'hier (mêmes ancres). AN : deux sections en lecture, « In der App erledigst du » et, sous la clé SIGNALE aussi,
//  « Darüber wirst du benachrichtigt ». Les deux rendus du tiroir (d'hier et Premium) les montrent.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { ZpAbschnitt, ZpListe, ZpZeile } from "../premium/Teile.jsx";

/** La clé du jumeau (même valeur que katalogTor.JUMEAU_SCHALTER, que le banc compare) : lue ici sans charger le catalogue. */
export const MA_JUMEAU_SCHALTER = "concept:jumeau_ablaeufe_1216";

/** Clé AN : charge maJumeau.js à la demande et rend maKatalog() ; AUS : null, rien n'est chargé. */
export function useMaJumeau(an = schalterAn) {
  let ein = false;
  try { ein = an(MA_JUMEAU_SCHALTER) === true; } catch { ein = false; }
  const [k, setK] = useState(null);
  useEffect(() => {
    if (!ein) return undefined;
    let weg = false;
    import("./maJumeau.js").then((m) => { if (!weg) setK(m.maKatalog()); }).catch(() => {});
    return () => { weg = true; };
  }, [ein]);
  return ein ? k : null;
}

const schritteText = (n) => `${n} ${tt(n === 1 ? "Schritt" : "Schritte")}`;

export function MaJumeauTeile({ k, premium = false }) {
  if (!k) return null;
  if (premium) {
    return (
      <>
        <ZpAbschnitt titel={tt("In der App erledigst du")} zahl={k.gesten.length || null} anker="zwilling.ma-tiroir.app-schritte">
          <ZpListe>{k.gesten.map((g) => <ZpZeile key={g.id} data-ablauf={g.id} titel={tt(g.name)} meta={g.schritte.map((t) => tt(t)).join(" · ")} rechts={schritteText(g.schritte.length)} />)}</ZpListe>
        </ZpAbschnitt>
        {k.signale ? (
          <ZpAbschnitt titel={tt("Darüber wirst du benachrichtigt")} zahl={k.signale.length || null} anker="zwilling.ma-tiroir.signale">
            <ZpListe>{k.signale.map((s) => <ZpZeile key={s.typ} data-signal={s.typ} titel={tt(s.name)} meta={tt(s.wann)} />)}</ZpListe>
          </ZpAbschnitt>
        ) : null}
      </>
    );
  }
  return (
    <>
      <section className="mzw-teil" data-anker="zwilling.ma-tiroir.app-schritte" aria-label={tt("In der App erledigst du")}>
        <h3>{tt("In der App erledigst du")}{k.gesten.length ? ` · ${k.gesten.length}` : ""}</h3>
        <ul className="mzw-liste">{k.gesten.map((g) => (
          <li className="mzw-f" key={g.id} data-ablauf={g.id}>
            <div className="mzw-fz"><b>{tt(g.name)}</b><span className="mzw-pille" data-ton="grau">{schritteText(g.schritte.length)}</span></div>
            <small>{g.schritte.map((t) => tt(t)).join(" · ")}</small>
          </li>))}</ul>
      </section>
      {k.signale ? (
        <section className="mzw-teil" data-anker="zwilling.ma-tiroir.signale" aria-label={tt("Darüber wirst du benachrichtigt")}>
          <h3>{tt("Darüber wirst du benachrichtigt")}{k.signale.length ? ` · ${k.signale.length}` : ""}</h3>
          <ul className="mzw-liste">{k.signale.map((s) => (
            <li className="mzw-f" key={s.typ} data-signal={s.typ}><div className="mzw-fz"><b>{tt(s.name)}</b></div>{s.wann ? <small>{tt(s.wann)}</small> : null}</li>))}</ul>
        </section>
      ) : null}
    </>
  );
}
