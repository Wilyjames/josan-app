// ============================================================
//  Z1 · D1 (13.12.2026) — L'APERÇU D'IMPACT EN PREMIUM (clé zwilling:premium_ueberall_1213 ; AUS : le volet ziv- d'hier).
//  Même calcul (impakt.js, raccord7/stimme.js), toujours replié sous le bouton qui enregistre, rien n'est écrit.
//  Hier : une phrase grise entassée (« 3 Schichten · 24 Std. laut Plan · 2 Profile betroffen … ») et des puces de 6 px.
//  Ici : replié, les chiffres en statuts lisibles (forme + couleur) ; ouvert, les options rangées par effet en lignes,
//  ce qui s'ouvre/se ferme dans la file, ce qui attend déjà, la leçon d'Erfahrung — chacun avec son statut.
// ============================================================
import { tt } from "../../../i18n.js";
import { lektionKurz } from "../../../lib/smart/erfahrungSaetze.js";
import { ZpStil, ZpListe, ZpZeile, ZpStatus, ZpAbschnitt, ZpFuss, ZpChips, ZpChip, ZwillingZeichen } from "./Teile.jsx"; import { STD } from "./zahlen.js";
import ImpaktFolgen from "../q2rest/ImpaktFolgen.jsx"; import { folgenPruefen } from "../q2rest/impaktFolgen.js";   // N3 Q2 6.P1 (13.12) : `i.folgen` n'existe que sous n3:q2_reste_1213

const ART = { rot: "gefahr", ok: "ok", info: "info" };
const SCHWERE = { rot: "gefahr", orange: "warn", info: "info" };
const zahl = (n, eins, viele) => `${n} ${tt(n === 1 ? eins : viele)}`;
const std = (x) => String(x).replace(".", ",");

export default function ImpaktPremium({ i, lektionen }) {
  const lehren = (Array.isArray(lektionen) ? lektionen : []).slice(0, 2);
  const gestuft = new Set(i.optionen.map((o) => `${o.offeneStunden ?? "?"}|${o.rot || 0}`)).size > 1;
  const profile = new Set(i.optionen.flatMap((o) => o.betroffen.map((b) => b.profil)));
  return (
    <details className="zp zp-impakt no-print" data-anker="zwilling.impakt" data-geste={i.geste} data-zp="1213">
      <ZpStil />
      <summary className="zp-impakt-sum">
        <span className="zp-marke"><ZwillingZeichen g={14} />{tt("Vorschau")}</span>
        <span className="zp-chips">
          {i.schichten ? <ZpStatus stand="info">{zahl(i.schichten, "Schicht", "Schichten")}</ZpStatus> : null}
          {i.stunden != null ? <ZpStatus stand="info">{std(i.stunden)} {STD} {tt("laut Plan")}</ZpStatus> : i.schichten ? <ZpStatus stand="ungemessen">{tt("Stunden nicht im Plan")}</ZpStatus> : null}
          {profile.size ? <ZpStatus stand="warn">{zahl(profile.size, "Profil betroffen", "Profile betroffen")}</ZpStatus> : null}
          {i.folgen && folgenPruefen(i.folgen) ? <ZpStatus stand="warn">{zahl(folgenPruefen(i.folgen), "Folge prüfen", "Folgen prüfen")}</ZpStatus> : null}
          {i.rot ? <ZpStatus stand="gefahr">{zahl(i.rot, "Punkt wird rot", "Punkte werden rot")}</ZpStatus> : null}
          {i.schliesst.length ? <ZpStatus stand="ok">{zahl(i.schliesst.length, "Punkt schließt sich", "Punkte schließen sich")}</ZpStatus> : null}
          {!i.schichten && !profile.size && !i.rot && !i.schliesst.length && !i.oeffnet.length ? <ZpStatus stand="ok">{tt("Keine Wirkung auf den Plan")}</ZpStatus> : null}
        </span>
        <span className="zp-impakt-auf">{tt("Wirkung ansehen")}</span>
      </summary>
      <div className="zp-impakt-k">
        <ZpAbschnitt titel={`${tt(i.titel)}${gestuft ? ` · ${tt("nach Wirkung geordnet")}` : ""}`}>
          <ZpListe als="ol">
            {i.optionen.map((o) => (
              <ZpZeile key={o.key} data-option={o.key} rang={gestuft ? o.rang : null} erst={gestuft && o.rang === 1} titel={tt(o.label)}
                mehr={(
                  <>
                    <div className="zp-chips">
                      {o.punkte.map((p, k) => <ZpStatus key={k} stand={ART[p.art] || "info"}>{p.zahl != null ? `${p.zahl} ` : ""}{tt(p.text)}</ZpStatus>)}
                      {o.offeneStunden ? <ZpStatus stand="gefahr">{std(o.offeneStunden)} {tt("Std. ohne Besetzung")}</ZpStatus> : null}
                    </div>
                    {o.betroffen.length ? <ZpChips label={tt("Betroffene Profile")}>{o.betroffen.map((b) => <ZpChip key={b.profil} title={tt(b.was)}><span><b>{tt(b.label)}</b> · {tt(b.was)}</span></ZpChip>)}</ZpChips> : null}
                  </>
                )} />
            ))}
          </ZpListe>
        </ZpAbschnitt>
        {i.schliesst.length || i.oeffnet.length ? (
          <ZpAbschnitt titel={tt("In der Liste der offenen Punkte")}>
            <ZpListe>
              {i.schliesst.map((e) => <ZpZeile key={"z" + e.id} titel={tt(e.text)} rechts={<ZpStatus stand="ok">{tt("schließt sich")}</ZpStatus>} />)}
              {i.oeffnet.map((e) => <ZpZeile key={"o" + e.id} titel={tt(e.text)} meta={e.stunden != null ? `${e.stunden} ${tt("Std.")}` : ""} rechts={<ZpStatus stand={SCHWERE[e.schwere] || "info"}>{tt("öffnet sich")}</ZpStatus>} />)}
            </ZpListe>
          </ZpAbschnitt>
        ) : null}
        {i.beruehrt.length ? (
          <ZpAbschnitt titel={tt("Schon offen auf diesen Schichten")}>
            <ZpListe>{i.beruehrt.map((e) => <ZpZeile key={"b" + e.id} titel={tt(e.text)} rechts={<ZpStatus stand={SCHWERE[e.schwere] || "info"}>{tt(e.schwere === "rot" ? "dringend" : e.schwere === "orange" ? "wichtig" : "Hinweis")}</ZpStatus>} />)}</ZpListe>
          </ZpAbschnitt>
        ) : null}
        {i.folgen ? <ImpaktFolgen f={i.folgen} /> : null}
        {lehren.length ? (
          <ZpAbschnitt titel={tt("Aus der Erfahrung")}>
            <ZpListe>{lehren.map((l) => <ZpZeile key={"l" + l.id} titel={lektionKurz(l.text, 140)} meta={l.baustelle || ""} rechts={<ZpStatus stand={l.stand === "treffen" ? "info" : "warn"}>{tt(l.stand === "treffen" ? "gilt hier" : "vielleicht einschlägig")}</ZpStatus>} />)}</ZpListe>
          </ZpAbschnitt>
        ) : null}
        <ZpFuss>{tt("Nur eine Vorschau — gespeichert wird erst mit dem Knopf oben. Stunden laut Plan, Pause mitgezählt.")}</ZpFuss>
      </div>
    </details>
  );
}
