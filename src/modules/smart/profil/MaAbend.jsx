// S3-PROFILE (23.12.2026) — « Dein Abend » du Mitarbeiter, dans Heute, à partir de 16 h (Berlin). Clé josan:zwilling_eins_1223 ; AUS : rien.
import { useInsertionEffect } from "react";
import { tt } from "../../../i18n.js";
import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";
import { maAbend } from "./maAbend.js";
import { profilTagStil } from "./stil.js";
import { tagKurz } from "./rechner.js";

export function MaAbendAnsicht({ a, onPlan = null }) {
  useInsertionEffect(() => { profilTagStil(); }, []);
  if (!a) return null;
  return (
    <section className="pt" data-anker="profil.ma.abend" aria-labelledby="pt-ma-t">
      <div className="pt-kopf"><h3 id="pt-ma-t">{tt("Morgen")}</h3><span className="pt-leise">{tagKurz(a.tag)}</span></div>
      {!a.gelesen ? <p className="pt-leise">{tt("Dein Plan ist nicht gelesen.")}</p>
        : !a.schichten.length ? <p>{tt("Morgen hast du keine Schicht.")}</p>
          : <ul>{a.schichten.map((s, i) => <li key={i}><div className={`pt-z pt-${s.unbestaetigt ? "gelb" : "ok"}`}><span className="pt-w">
            <b>{[s.uhrzeit || tt("ohne Uhrzeit"), s.baustelle].filter(Boolean).join(" · ")}</b>
            <span className="pt-leise">{tt("Treffpunkt")}: {s.treffpunkt || tt("noch nicht eingetragen")}</span>
          </span></div></li>)}</ul>}
      {a.tun.length ? <><h4>{tt("Heute noch zu tun")}</h4><ul>{a.tun.map((t) => { const x = <span className="pt-w"><b>{tt(t.text)}</b>{t.wo ? <span className="pt-leise">{t.wo}</span> : null}</span>;
        return <li key={t.id} data-tun={t.id}>{onPlan ? <button type="button" className="pt-z pt-gelb" onClick={onPlan}>{x}<span className="pt-n">{t.zahl || ""}</span></button> : <div className="pt-z pt-gelb">{x}</div>}</li>; })}</ul></>
        : a.gelesen && a.schichten.length && a.kompassGelesen ? <p>{tt("Für morgen ist alles bereit.")}</p> : null}
      {a.gelesen && a.schichten.length && !a.kompassGelesen ? <p className="pt-leise">{tt("Nicht gelesen")}: {tt("was für die Schicht noch fehlt")}</p> : null}
    </section>
  );
}
export default function MaAbend({ lage, data, person, jetzt, onPlan }) {
  if (!zwillingEinsAn()) return null;
  return <MaAbendAnsicht a={maAbend({ lage, data, person, jetzt: jetzt instanceof Date ? jetzt : new Date() })} onPlan={onPlan} />;
}
