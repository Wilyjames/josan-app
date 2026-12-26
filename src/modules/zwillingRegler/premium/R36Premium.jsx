// ============================================================
//  Z1 · D1 (13.12.2026) — RACCORDS 3 ET 6 EN PREMIUM (clé zwilling:premium_ueberall_1213 ; AUS : les cartes z36- d'hier).
//  Mêmes calculs (gedaechtnis.js), mêmes gestes. Hier : une pastille minuscule portait le chiffre, le titre et la marque
//  se répétaient sur la même ligne. Ici : en-tête de section, chiffre fort (« nicht gemessen » jamais lu comme 0),
//  statut par forme et couleur, action principale quand il y en a une, états vide/échec dits en clair.
//   · LehrenPremium        — « Aus der Erfahrung » (LehrenNebenan.jsx)
//   · LueckePremium        — « Lücke in Stunden » (VorschlagWirkung.jsx, Planungsassistent)
//   · VorschlagPremium     — la ligne d'effet d'une proposition (VorschlagWirkung.jsx)
//   · GerettetPremium      — « Gerettete Stunden » (BilanzStunden.jsx, Bilanz der Woche)
//   · RadarPremium         — « Compliance-Radar » en carte courte (RadarKurzKarte.jsx, Lage)
// ============================================================
import { tt } from "../../../i18n.js";
import { lektionKurz } from "../../../lib/smart/erfahrungSaetze.js";
import { BEREICH_WORT, gerettetText } from "../r36/gedaechtnis.js";
import { lueckeText } from "../r36/klassement.js"; import { tagWort } from "../../../lib/smart/verbundenEins.js";
import { Zp, ZpKarte, ZpKopf, ZpListe, ZpZeile, ZpStatus, ZpAktion, ZpLeer, ZpFuss, ZpChips } from "./Teile.jsx";

const std = (x) => String(x).replace(".", ",");
const ACHSE = { plus: "ok", minus: "gefahr", neutral: "info", ungemessen: "ungemessen" };

export function LehrenPremium({ r, ort = "" }) {
  const leer = r.stand === "gelesen" && !r.treffen.length;
  return (
    <Zp anker="zwilling.lehren" data-ort={ort} className="zp no-print">
      <ZpKarte label={tt("Aus der Erfahrung")}>
        <ZpKopf marke={tt("Zwilling · Erfahrung")} titel={tt("Aus der Erfahrung")} klein
          zahl={r.stand === "gelesen" ? { wert: String(r.treffen.length), label: tt(r.treffen.length === 1 ? "Lektion gilt hier" : "Lektionen gelten hier"), ton: r.treffen.length ? "akzent" : "ok" } : null} />
        {r.stand === "laedt" ? <ZpLeer neutral titel={tt("Lektionen werden gelesen …")} />
          : r.stand === "stumm" ? <ZpLeer ungemessen titel={tt("Lektionen nicht gelesen")} text={tt("Nichts wird angenommen.")} anker="zwilling.lehren-stumm" />
            : r.stand === "ohne_ort" ? <ZpLeer neutral titel={tt("Kunde und Funktion nicht bekannt")} text={tt("Keine Lektion lässt sich zuordnen.")} anker="zwilling.lehren-ohne" />
              : leer ? <ZpLeer titel={tt("Keine Lektion gilt für diesen Kunden oder diese Funktion.")} anker="zwilling.lehren-leer" />
                : (
                  <ZpListe label={tt("Lektionen")}>
                    {r.treffen.slice(0, 3).map((l, i) => (
                      <ZpZeile key={l.id} erst={i === 0} data-anker="zwilling.lehre" data-id={l.id} titel={lektionKurz(l.text, 120)}
                        rechts={<ZpStatus stand="info">{tt(BEREICH_WORT[l.bereich] || l.bereich)}</ZpStatus>} />
                    ))}
                  </ZpListe>
                )}
        {r.stand === "gelesen" && (r.treffen.length > 3 || r.unklar) ? (
          <ZpFuss>{[r.treffen.length > 3 ? `${tt("Weitere Lektionen")}: ${r.treffen.length - 3}` : "", r.unklar ? `${tt("Vielleicht einschlägig")}: ${r.unklar}` : ""].filter(Boolean).join(" · ")}</ZpFuss>
        ) : null}
      </ZpKarte>
    </Zp>
  );
}

export function LueckePremium({ luecke }) {
  const held = luecke.stunden != null ? { wert: std(luecke.stunden), einheit: tt("Std."), label: tt(luecke.posten ? "ohne Besetzung" : "keine Lücke"), ton: luecke.posten ? "gefahr" : "ok" }
    : luecke.posten ? { wert: null } : { wert: "0", einheit: tt("Std."), label: tt("keine Lücke"), ton: "ok" };
  return (
    <Zp anker="planung.zwilling-luecke">
      <ZpKarte held ton={luecke.posten ? "gefahr" : "ok"} label={tt("Lücke in Stunden")}>
        <ZpKopf marke={tt("Zwilling")} titel={tt("Lücke in Stunden")} satz={tt(lueckeText(luecke))} klein zahl={held} />
        <ZpFuss>{tt("Vorschläge unten nach Wirkung auf Unterkunft, Weg, Material und LV-Rahmen geordnet; offene Posten zuletzt.")}</ZpFuss>
      </ZpKarte>
    </Zp>
  );
}

export function VorschlagPremium({ w }) {
  if (w.leer) {
    return (
      <Zp anker="planung.zwilling-wirkung" data-leer="1">
        <div><ZpStatus stand={w.offeneStunden != null ? "gefahr" : "ungemessen"}>{w.offeneStunden != null ? `${std(w.offeneStunden)} ${tt("Std. ohne Besetzung")}` : tt("Stunden nicht im Plan")}</ZpStatus></div>
      </Zp>
    );
  }
  return (
    <Zp anker="planung.zwilling-wirkung">
      <ZpChips label={tt("Wirkung")}>
        <li style={{ display: "contents" }}><ZpStatus stand={w.rang === 1 ? "ok" : "offen"}>{tt("Rang")} {w.rang}</ZpStatus></li>
        {(w.achsen || []).map((a) => <li key={a.key} style={{ display: "contents" }}><ZpStatus stand={ACHSE[a.stand] || "info"}>{tt(a.text)}</ZpStatus></li>)}
      </ZpChips>
      {w.grund ? <ZpFuss>{tt(w.grund)}</ZpFuss> : null}
    </Zp>
  );
}

export function GerettetPremium({ g, zusatz = null }) {   // Q3 · 138 : `zusatz` (la ligne « Gemessen: … ») dans la carte ; absent = hier
  const held = !g.gemessen ? { wert: null }
    : g.stunden != null ? { wert: std(g.stunden), einheit: tt("Std."), label: tt("gerettet diese Woche"), ton: "ok" }
    : { wert: String(g.faelle), label: tt(g.faelle === 1 ? "Fall angenommen und erledigt" : "Fälle angenommen und erledigt"), ton: "akzent" };
  return (
    <Zp anker="bilanz.gerettet">
      <ZpKarte held ton={g.gemessen ? "ok" : undefined} label={tt("Gerettete Stunden")}>
        <ZpKopf marke={tt("Zwilling · Bilanz")} titel={tt("Gerettete Stunden")} satz={g.gemessen && g.stunden == null ? tt("Die Stunden sind aus den vorhandenen Daten nicht messbar — gezählt werden die Fälle.") : tt(gerettetText(g))} klein zahl={held} />
        {zusatz}
      </ZpKarte>
    </Zp>
  );
}

export function RadarPremium({ k, onGehZu = null }) {
  const s = k.schwaechste;
  const held = k.stand === "ungemessen" ? { wert: null }
    : k.stand === "leer" ? null
    : { wert: s && s.score != null ? String(s.score) : String((/(\d+) %/.exec(k.text) || [])[1] || ""), einheit: "%", label: s ? `${tt("schwächste Baustelle")}: ${s.name}` : tt("Gesamtwert"), ton: k.stand === "luecken" ? "gefahr" : "ok" };
  return (
    <Zp anker="lage.radar-kurz" data-stand={k.stand} aria-label={tt("Compliance-Radar")}>
      <ZpKarte held ton={k.stand === "luecken" ? "gefahr" : k.stand === "ok" ? "ok" : undefined}>
        <ZpKopf marke={tt("Zwilling · Radar")} titel={tt("Compliance-Radar")} klein zahl={held && held.wert === "" ? { wert: null } : held} />
        <div className="zp-chips">
          <ZpStatus stand={k.stand === "luecken" ? "gefahr" : k.stand === "ok" ? "ok" : k.stand === "ungemessen" ? "ungemessen" : "offen"}>{tt(k.text)}</ZpStatus>
        </div>
        {k.stand === "ungemessen" ? <ZpFuss>{tt("Der Radar hat nicht geantwortet — nichts wird angenommen.")}</ZpFuss> : null}
        {k.stand === "leer" ? <ZpLeer neutral titel={tt("Noch keine Audit-Probe")} text={tt("Sobald eine Baustelle geprüft ist, steht hier ihr Wert.")} /> : null}
        {s && s.am ? <ZpFuss>{tt("Geprüft am")} {tagWort(s.am, tt)}</ZpFuss> : null}
        {s && typeof onGehZu === "function" ? (
          <ZpAktion breit data-anker="lage.radar-kurz.oeffnen" onClick={() => onGehZu({ view: "projekte", anker: null, ...(s.akteVon ? { akteVon: s.akteVon } : {}) })}>{tt("Schwächste Baustelle öffnen")}</ZpAktion>
        ) : null}
      </ZpKarte>
    </Zp>
  );
}
