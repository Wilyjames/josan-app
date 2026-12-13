// ============================================================
//  Z1 · D1 (13.12.2026) — « ABLAUF-KONTROLLE » (Lage) EN PREMIUM (clé zwilling:premium_ueberall_1213 ; AUS : la carte d'hier).
//  Même lecture (ablaufKontrolleLesen), mêmes constats. Ce qui change :
//   · UN chiffre fort : combien de Schritte sortent du plan ; trois tuiles (in Verzug · ohne Vertretung · übersprungen) ;
//   · un Schritt = UNE ligne : hier, « in Verzug » et « ohne Vertretung » du même Schritt faisaient deux cartes identiques ;
//     ici, ses constats sont ses statuts (forme + couleur) ;
//   · « Warum? » déplie la chaîne des causes en frise ; repos, chargement et échec ont chacun un état soigné.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { ART, befundZeile, traegerText, ursacheText, sortieren } from "../etape6/kontrolle.js";
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpListe, ZpZeile, ZpStatus, ZpAktion, ZpLeer, ZpFehler } from "./Teile.jsx";

const ZEIGEN = 4;

/** Les constats d'un même Schritt (kette_id + nr) réunis, dans l'ordre de gravité. */
export function nachSchritt(befunde) {
  const m = new Map();
  for (const b of sortieren(befunde)) {
    const k = `${b.kette_id}:${b.nr}`;
    if (!m.has(k)) m.set(k, { ...b, arten: [], ursachen: [] });
    const s = m.get(k);
    s.arten.push(b);
    for (const u of Array.isArray(b.ursachen) ? b.ursachen : []) if (!s.ursachen.some((x) => x.art === u.art && x.am === u.am && x.text === u.text)) s.ursachen.push(u);
  }
  return [...m.values()];
}

function Schritt({ s, erst }) {
  const [auf, setAuf] = useState(false);
  const id = `zp-ak-${s.kette_id}-${s.nr}`.replace(/[^a-z0-9_-]/gi, "-");
  return (
    <ZpZeile erst={erst} titel={s.titel || tt("Ohne Titel")} data-kette={s.kette_id} data-befund={s.arten.map((b) => b.art).join(" ")}
      meta={`${s.name} · ${tt("Schritt")} ${s.nr}/${s.anzahl} · ${tt("Träger")}: ${tt(traegerText(s.traeger))}`}
      rechts={s.ursachen.length ? <ZpAktion art="leise" aria-expanded={auf} aria-controls={id} data-geste="warum" onClick={() => setAuf(!auf)}>{tt(auf ? "Weniger" : "Warum?")}</ZpAktion> : null}
      mehr={(
        <>
          <div className="zp-chips">{s.arten.map((b) => <ZpStatus key={b.art} stand={(ART[b.art] || ART.uebersprungen).ton}>{tt(befundZeile(b))}</ZpStatus>)}</div>
          {auf ? <ol className="zp-ursachen" id={id} aria-label={tt("Ursachenkette")}>{s.ursachen.map((u, i) => <li key={i} data-ursache={u.art}>{tt(ursacheText(u))}</li>)}</ol> : null}
        </>
      )} />
  );
}

/** `d` : la réponse lue (null = en cours) ; `laden` : relire. */
export default function KontrollePremium({ d, laden }) {
  const [alle, setAlle] = useState(false);
  const befunde = d && !d.fehler ? sortieren(d.befunde) : [];
  const schritte = nachSchritt(befunde);
  const n = (art) => befunde.filter((b) => b.art === art).length;
  const sicht = alle ? schritte : schritte.slice(0, ZEIGEN);
  return (
    <Zp anker="zwilling.ablauf-kontrolle">
      <ZpKarte held ton={schritte.length ? "gefahr" : d && !d.fehler ? "ok" : undefined} labelledby="zp-ak-t">
        <ZpKopf marke={tt("Zwilling · Abläufe")} titel={tt("Ablauf-Kontrolle")} id="zp-ak-t" satz={tt("Jeder laufende Ablauf gegen seinen Plan: Frist, Reihenfolge, Träger.")}
          zahl={d && !d.fehler ? (schritte.length ? { wert: String(schritte.length), label: tt(schritte.length === 1 ? "Schritt außer Plan" : "Schritte außer Plan"), ton: "gefahr" } : { wert: "0", label: tt("Schritte außer Plan"), ton: "ok" }) : null} />
        {!d ? <ZpLeer neutral titel={tt("Abläufe werden geprüft …")} /> : null}
        {d && d.fehler ? <ZpFehler titel="Die Abläufe konnten nicht geprüft werden." text={tt("Es wird nichts angezeigt, was nicht geprüft ist.")} onErneut={laden} /> : null}
        {d && !d.fehler && !schritte.length ? <ZpLeer titel={tt("Alle laufenden Abläufe sind im Plan.")} text={tt("Kein Schritt in Verzug, keiner übersprungen, jeder Träger da oder vertreten.")} anker="zwilling.ablauf-kontrolle.ruhe" /> : null}
        {schritte.length ? (
          <>
            <ZpZahlen label={tt("Überblick")}>
              <ZpZahl label={tt("In Verzug")} wert={n("verspaetet")} ton={n("verspaetet") ? "gefahr" : "ok"} />
              <ZpZahl label={tt("Ohne Vertretung")} wert={n("ohne_vertretung")} ton={n("ohne_vertretung") ? "gefahr" : "ok"} />
              <ZpZahl label={tt("Übersprungen")} wert={n("uebersprungen")} ton={n("uebersprungen") ? "warn" : "ok"} />
            </ZpZahlen>
            <ZpListe label={tt("Schritte außer Plan")}>{sicht.map((s, i) => <Schritt key={`${s.kette_id}:${s.nr}`} s={s} erst={i === 0} />)}</ZpListe>
            {schritte.length > ZEIGEN ? <ZpAktion art="sek" breit data-geste="alle-befunde" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : `Alle ${schritte.length} zeigen`)}</ZpAktion> : null}
          </>
        ) : null}
      </ZpKarte>
    </Zp>
  );
}
