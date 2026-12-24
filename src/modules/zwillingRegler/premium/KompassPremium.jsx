// ============================================================
//  Z1 · D1 (13.12.2026) — LE KOMPASS (file de décisions du profil) EN PREMIUM (clé zwilling:premium_ueberall_1213 ;
//  AUS : le Kompass kp- d'hier, au caractère près). Même file (lib/kompass.js), mêmes gestes (Öffnen, Vertagen, Mit
//  Grund ablehnen), mêmes ancres. Hier : chaque tâche était une fiche de trois champs (Verantwortlich / Frist /
//  Abgeschlossen, wenn) répétée ×n, le compte dans une pastille grise. Ici : un chiffre fort, les manques (sans
//  responsable, sans délai) en tuiles, chaque tâche en UNE ligne — statut par forme, ce qui manque dit en pointillés,
//  « Öffnen » principal sur la première ; ce qui est reporté et ce qui n'est pas mesuré replié, jamais compté comme 0.
// ============================================================
import { tt } from "../../../i18n.js";
import { anzeigeTag } from "../../../lib/dates.js";
import { nichtAllesGeladen, LUECKE_TEXT } from "../../../lib/planUngelesen.js";
import { NICHT_GEMESSEN, OHNE_VERANTWORTLICHEN, OHNE_FRIST, OHNE_ABSCHLUSS } from "../../../lib/kompass.js";
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpListe, ZpZeile, ZpStatus, ZpAktion, ZpLeer, ZpRuhig } from "./Teile.jsx";
import { useGleicherBestand } from "../../smart/lageBestand1224.js"; import { faelleZahl, zeilenVon } from "../../../lib/entscheidungZeilen.js"; import { sortenVon, sortenZahl, teileVon } from "../../../lib/kompassSorten.js"; import FaelleBox from "../../../components/FaelleBox.jsx"; import { useZaehltNoch } from "../../zwillingNeu/kern/zahlFertig.js"; import { spaeterFaelle, zeilenFaelle, zeilenKnopf, zeilenStunden, zeilenTitel, zeileVorOeffnen } from "../../../components/zeilenWorte.js";

const SCHWERE = { rot: "gefahr", orange: "warn", info: "info" };

function Aufgabe({ a, erst, onGehZu, onVertagen, onAblehnen }) {
  const namen = [...new Set([a.baustelle, a.tag ? anzeigeTag(a.tag) : (a.wochentag ? tt(a.wochentag) : null), a.person,
    ...(a.objekte || []).map((o) => (typeof o === "string" ? anzeigeTag(o) : o))].filter(Boolean))];
  const refus = a.aufschub && a.aufschub.ablehnungen ? a.aufschub.ablehnungen : null;
  const abgelehnt = a.aufschub ? a.aufschub.abgelehnt : null;
  const vertagt = a.aufschub ? a.aufschub.vertagt : null;
  return (
    <ZpZeile erst={erst} data-anker="kompass-aufgabe" data-regel={a.regel} data-entscheidung={a.id}
      vorne={<ZpStatus stand={SCHWERE[a.schwere] || "info"} />}
      titel={`${tt(a.text)}${a.anzahl != null && a.anzahl > 1 ? ` ×${a.anzahl}` : ""}`}
      meta={namen.join(" · ")}
      rechts={typeof onGehZu === "function" ? <ZpAktion art={erst ? "prim" : "sek"} data-anker="kompass-aufgabe-oeffnen" data-entscheidung={a.id} onClick={() => onGehZu(a.aktion.view, a, a.aktion.anker)}>{tt("Öffnen")}</ZpAktion> : null}
      mehr={(
        <>
          <div className="zp-chips">
            {a.verantwortlichFehlt ? <ZpStatus stand="ungemessen" anker="kompass-ohne-verantwortlichen">{tt(OHNE_VERANTWORTLICHEN)}</ZpStatus> : <ZpStatus stand="offen" anker="kompass-aufgabe-verantwortlich">{tt(a.verantwortlichLabel)}</ZpStatus>}
            {a.fristFehlt ? <ZpStatus stand="ungemessen" anker="kompass-ohne-frist">{tt(OHNE_FRIST)}</ZpStatus> : <ZpStatus stand="offen" anker="kompass-aufgabe-frist">{tt("Frist")} {anzeigeTag(a.frist)}</ZpStatus>}
            {a.abschlussFehlt ? <ZpStatus stand="ungemessen" anker="kompass-ohne-abschluss">{tt(OHNE_ABSCHLUSS)}</ZpStatus> : null}
            {vertagt ? <ZpStatus stand="info" anker="kompass-aufgabe-vertagt">{tt("Vertagt bis")} {anzeigeTag(vertagt.bis)} · {vertagt.grund}</ZpStatus> : null}
            {abgelehnt ? <ZpStatus stand="warn" anker="kompass-aufgabe-abgelehnt">{tt("Abgelehnt — die Pflicht bleibt bestehen")} · {abgelehnt.grund}{refus && refus.length > 1 ? ` (${refus.length}×)` : ""}</ZpStatus> : null}
          </div>
          {!a.abschlussFehlt && a.abschluss ? <p className="zp-zeile-meta" data-anker="kompass-aufgabe-abschluss">{tt("Abgeschlossen, wenn")}: {tt(a.abschluss)}</p> : null}
          {typeof onVertagen === "function" || typeof onAblehnen === "function" ? (
            <div className="zp-chips">
              {typeof onVertagen === "function" ? <ZpAktion art="leise" data-anker="kompass-aufgabe-vertagen" data-entscheidung={a.id} onClick={() => onVertagen(a)}>{tt("Vertagen")}</ZpAktion> : null}
              {typeof onAblehnen === "function" ? <ZpAktion art="leise" data-anker="kompass-aufgabe-ablehnen" data-entscheidung={a.id} onClick={() => onAblehnen(a)}>{tt("Mit Grund ablehnen")}</ZpAktion> : null}
            </div>
          ) : null}
        </>
      )} />
  );
}

/** S5 (24.12) : la même chose en beaucoup d'exemplaires — une ligne, et ses cas derrière un toucher, chacun avec ses gestes. */
function Gruppe({ z, erst, onGehZu, onVertagen, onAblehnen }) {
  return (
    <ZpZeile erst={erst} data-anker="kompass-gruppe" data-regel={z.regel} data-entscheidung={z.faelle.map((a) => a.id).join(" ")}
      vorne={<ZpStatus stand={SCHWERE[z.schwere] || "info"} />}
      titel={`${zeilenTitel(z)}${z.monat ? "" : ` ×${z.anzahl}`}`}
      meta={[z.dringend ? `${tt("Am dringendsten")}: ${tt(z.dringend)}` : "", zeilenStunden(z), z.verantwortlichLabel ? tt(z.verantwortlichLabel) : ""].filter(Boolean).join(" · ")}
      rechts={typeof onGehZu === "function" ? <ZpAktion art={erst ? "prim" : "sek"} data-anker="kompass-gruppe-oeffnen" onClick={() => { zeileVorOeffnen(z); onGehZu(z.aktion.view, z, z.aktion.anker); }}>{tt(zeilenKnopf(z))}</ZpAktion> : null}
      mehr={<FaelleBox anzahl={z.anzahl} wort={z.monat ? "Schichten zeigen" : "Fälle zeigen"} label={zeilenTitel(z)} anker="kompass-gruppe-faelle">
        {() => <ZpListe>{(z.zeilen || z.faelle).map((a) => (a.gruppe ? <Gruppe key={a.id} z={a} onGehZu={onGehZu} onVertagen={onVertagen} onAblehnen={onAblehnen} /> : <Aufgabe key={a.id} a={a} onGehZu={onGehZu} onVertagen={onVertagen} onAblehnen={onAblehnen} />))}</ZpListe>}
      </FaelleBox>} />
  );
}

export default function KompassPremium({ kompass = null, titel = "Kompass", onGehZu = null, onVertagen = null, onAblehnen = null, sorten = false }) {   // sorten : Zahlen-Cockpit seul (kompassSorten.js)
  const gelesen = kompass && kompass.gelesen === true, zaehlt = useZaehltNoch();
  const aufgaben = gelesen ? kompass.aufgaben : [];
  const zeilen = zeilenVon(aufgaben, gelesen ? kompass.lohnMinuten : null), nachSorten = sorten ? sortenVon(zeilen) : null, gezeigt = nachSorten ? nachSorten.zeilen : zeilen, zahl = nachSorten ? sortenZahl : (l) => l.length, ohneWen = zahl(gezeigt.filter((a) => a.verantwortlichFehlt)), ohneFrist = zahl(gezeigt.filter((a) => a.fristFehlt));   // S5 (24.12) : le nombre dit des lignes, le même partout
  const wieOben = useGleicherBestand(aufgaben.length ? { zeilen: zeilen.length, faelle: faelleZahl(aufgaben) } : null), faelle = wieOben ? wieOben.faelle : 0, teile = nachSorten ? teileVon(gezeigt) : { vorn: gezeigt, weitere: [] };
  const zeile = (a, i) => { const Z = a.gruppe ? Gruppe : Aufgabe; return <Z key={a.id} {...(a.gruppe ? { z: a } : { a })} erst={i === 0} onGehZu={onGehZu} onVertagen={onVertagen} onAblehnen={onAblehnen} />; };
  const vertagt = gelesen ? kompass.vertagt || [] : [];
  const stumm = gelesen ? kompass.stumm || [] : [];
  const luecke = gelesen && !aufgaben.length && nichtAllesGeladen();   // 23.12. : Quellen gefallen → weder « 0 » noch « die Warteschlange wurde gelesen »
  const rot = aufgaben.filter((a) => a.schwere === "rot").length;
  return (
    <Zp anker="kompass">
      <ZpKarte held ton={rot ? "gefahr" : gelesen && !aufgaben.length && !luecke ? "ok" : undefined} labelledby="zp-kp-t">
        <ZpKopf marke={tt("Zwilling · Entscheidungen")} titel={tt(titel)} id="zp-kp-t" klein
          zahl={gelesen && !luecke && zaehlt ? { wert: "…", label: tt("Wird gezählt"), anker: "kompass-anzahl" } : gelesen && !luecke ? { wert: String(nachSorten ? nachSorten.sorten : wieOben ? wieOben.zeilen : zeilen.length), label: (aufgaben.length ? (nachSorten ? `${tt(nachSorten.sorten === 1 ? "Sorte" : "Sorten")} · ${faelle} ${tt(faelle === 1 ? "Fall" : "Fälle")}` : zeilenFaelle(wieOben.zeilen, faelle).replace(/^\d+ /, "")) : tt("offene Entscheidungen")) + spaeterFaelle(vertagt), ton: rot ? "gefahr" : aufgaben.length ? "warn" : "ok", anker: "kompass-anzahl" } : { wert: null }} />
        {!gelesen ? <ZpLeer ungemessen titel={tt("Entscheidungs-Warteschlange")} text={tt(NICHT_GEMESSEN)} anker="kompass-ungelesen" /> : (
          <>
            {ohneWen > 0 || ohneFrist > 0 ? (
              <ZpZahlen label={tt("Lücken")}>
                <ZpZahl label={tt(OHNE_VERANTWORTLICHEN)} wert={String(ohneWen)} ton={ohneWen ? "warn" : "ok"} anker="kompass-luecken-verantwortlich" />
                <ZpZahl label={tt(OHNE_FRIST)} wert={String(ohneFrist)} ton={ohneFrist ? "warn" : "ok"} anker="kompass-luecken-frist" />
              </ZpZahlen>
            ) : null}
            {aufgaben.length ? (
              <>
                <ZpListe label={tt("Offene Entscheidungen")}>{teile.vorn.map(zeile)}</ZpListe>
                {teile.weitere.length ? <FaelleBox anzahl={teile.sorten} label="Weitere Sorten" anker="kompass-weitere" wort={`${tt(teile.sorten === 1 ? "weitere Sorte" : "weitere Sorten")} · ${teile.faelle} ${tt(teile.faelle === 1 ? "Fall" : "Fälle")}${teile.dringend ? ` · ${teile.dringend} ${tt("dringend")}` : ""}`}>
                  {() => <ZpListe label={tt("Weitere Sorten")}>{teile.weitere.map((a) => zeile(a, 1))}</ZpListe>}
                </FaelleBox> : null}
              </>
            ) : luecke ? <ZpLeer ungemessen titel={tt("Entscheidungs-Warteschlange")} text={tt(LUECKE_TEXT)} anker="kompass-ungelesen" /> : zaehlt ? null : <ZpLeer titel={tt("Für diese Rolle steht nichts offen.")} text={tt("Die Warteschlange wurde gelesen.")} anker="kompass-leer" />}
            <ZpRuhig anzahl={vertagt.length} wort={vertagt.length === 1 ? "vertagte Entscheidung" : "vertagte Entscheidungen"} anker="kompass-vertagt-box">
              <ZpListe>{vertagt.map((a) => <Aufgabe key={a.id} a={a} onGehZu={onGehZu} onAblehnen={onAblehnen} />)}</ZpListe>
            </ZpRuhig>
            {stumm.length ? (
              <div className="zp-chips" data-anker="kompass-stumm">
                {stumm.map((a) => <ZpStatus key={a.id} stand="ungemessen" anker="kompass-stumm-punkt">{tt("Nicht gemessen")}: {tt(a.text)}</ZpStatus>)}
              </div>
            ) : null}
            {kompass.aufschuebeGelesen === false ? <ZpLeer ungemessen titel={tt("Vertagungen und Ablehnungen")} text={tt(NICHT_GEMESSEN)} anker="kompass-aufschuebe-stumm" /> : null}
          </>
        )}
      </ZpKarte>
    </Zp>
  );
}
