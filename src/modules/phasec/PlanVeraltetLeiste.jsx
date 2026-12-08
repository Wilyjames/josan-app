// ============================================================
//  17.11.2026 · « TOUT SUR COMMANDE » — LES PIÈCES QUI ATTENDENT UN CLIC.
//  Sous dokument:nachfuehren_auf_kommando (AN), le passage du Wochenplan ne réécrit plus une pièce existante : il la
//  marque « Plan geändert » (lib/dokument/nachfuehrenAufKommando.js). Ici, chaque pièce marquée et SON bouton
//  « Nach Plan aktualisieren » : le geste de la personne, la même porte (`nachfuehren`), le droit `dateien`, la trace
//  à son nom. Un bouton désactivé dit pourquoi (title + ligne visible, garde S38). AUS : ne rend rien.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { nachfuehrenAufKommandoAn, veraltetListe, veraltetAbonnieren } from "../../lib/dokument/nachfuehrenAufKommando.js";
import { dokumentAblage } from "../../lib/dokument/ablage.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { verlaufAkteur } from "../../lib/verlauf.js";
import { istLnwVorlage } from "../../lib/lnwVordruck.js";
import { CHECKLISTE_VORLAGE } from "../../lib/checkliste.js";
import { KONTROLLE_VORLAGE_ID } from "../../lib/kontrolle.js";
import { PVL_ZEIGEN, pvlSicht } from "./planVeraltetSicht.js";

// 04.12 · un type inconnu s'affiche avec sa majuscule (« kontrolle » → « Kontrolle ») ; la valeur stockée ne change pas.
const gross = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : "");
const vorlageName = (v) => (istLnwVorlage(v) ? tt("Leistungsnachweis") : v === CHECKLISTE_VORLAGE ? tt("Checkliste") : v === KONTROLLE_VORLAGE_ID ? tt("Baustellenkontrolle") : gross(String(v || "")));

const datum = (z) => { const v = z && z.von, b = z && z.bis; const f = (t) => (t ? String(t).slice(8, 10) + "." + String(t).slice(5, 7) + "." : ""); return v ? f(v) + (b && b !== v ? "–" + f(b) : "") : ""; };

// La Baustelle s'affiche sans le suffixe de grappe « |0 » (m.baustelle et m.kette restent intacts, la valeur brute
// reste dans le title). 04.12 : la pastille « Plan geändert » par ligne disparaît (le titre de la carte le dit déjà).
const baustelleSicht = (b) => { const t = String(b || ""); const k = t.lastIndexOf("|"); if (k < 0) return t; const n = t.slice(k + 1).trim(); return t.slice(0, k).trim() + (n && n !== "0" ? " (" + n + ")" : ""); };

export default function PlanVeraltetLeiste({ data, drole = "", wer = "", toast = null }) {
  const [liste, setListe] = useState(() => veraltetListe());
  const [laeuft, setLaeuft] = useState("");
  const [alle, setAlle] = useState(false);
  const imFlug = useRef(false);   // audit modA 08.12 : garde SYNCHRONE — deux taps du même tour lisaient `laeuft` vide tous deux ; le second disait « nichts neu erzeugt » juste après « Neue Version … angelegt »
  useEffect(() => veraltetAbonnieren(() => setListe(veraltetListe())), []);
  if (!nachfuehrenAufKommandoAn() || !liste.length) return null;
  const darf = darfSchreiben("dateien", drole, schreibRechteAktuell());
  const sag = (t, art) => { if (typeof toast === "function") toast(t, art); };
  const aktualisieren = async (m) => {
    if (!darf || laeuft || imFlug.current) return;
    imFlug.current = true;
    setLaeuft(m.kette);
    try {
      const { nachPlanAktualisieren } = await import("../../lib/dokument/planFolger.js");
      const von = (verlaufAkteur() && verlaufAkteur().name) || drole || "Disposition";
      const r = await nachPlanAktualisieren(data, { ablage: dokumentAblage, von, wer: wer || drole, kette: m.kette, gruppe: m.gruppe });
      if (r.ohneRecht) sag(tt("Keine Berechtigung, Dokumente zu schreiben."), "err");
      else if (r.refus && r.refus.length) sag(tt("Nicht aktualisiert") + ": " + r.refus.map((x) => String((x && (x.text || x.code)) || x)).join(", "), "err");
      else if (r.geschrieben) sag(tt("Neue Version nach dem aktuellen Plan angelegt."));
      else sag(tt("Keine Änderung gegenüber der letzten Version — nichts neu erzeugt."));
    } catch (e) { sag(tt("Nicht aktualisiert") + ": " + String((e && e.message) || e), "err"); }
    finally { imFlug.current = false; setLaeuft(""); }
  };
  const grund = !darf ? tt("Kein Schreibrecht für Dokumente (dateien).") : laeuft ? tt("Wird aktualisiert …") : "";
  // 04.12 · hotfix (ordre de la propriétaire) : la carte vit EN BAS du Postfach ; liste compacte, bouton secondaire
  // normal, méta en --t-klein muted (feuille refonte/schriftWieAssistent.js, portée [data-anker="plan-veraltet.leiste"]).
  // Repli : les PVL_ZEIGEN premières pièces visibles, le reste derrière « Alle N anzeigen » (rien n'est caché sans le dire).
  const lang = liste.length > PVL_ZEIGEN;
  const sicht = pvlSicht(liste, alle);
  return (
    <section className="card pvl" data-anker="plan-veraltet.leiste">
      <div className="pvl-kopf">
        <b className="pvl-titel">{tt("Plan geändert — Dokumente warten auf Aktualisierung")}</b>
        <span className="lnp-zahl pvl-zahl"><b>{liste.length}</b> {tt(liste.length === 1 ? "Dokument" : "Dokumente")}</span>
      </div>
      <p className="pvl-satz">{tt("Der Wochenplan hat sich nach diesen Dokumenten geändert. Eine neue Version entsteht erst, wenn du sie anstößt.")}</p>
      <ul className="pvl-liste">
        {sicht.map((m) => {
          const aus = !darf || (!!laeuft && laeuft !== m.kette);
          return (
            <li key={m.kette} className="pvl-zeile" data-anker="plan-veraltet.stueck" data-kette={m.kette}>
              <span className="pvl-text">
                <b className="pvl-name">{vorlageName(m.vorlage) || m.vorlage}</b>
                <span className="pvl-meta">
                  {m.baustelle ? <span title={m.baustelle}>{baustelleSicht(m.baustelle)}{" · "}</span> : null}{datum(m.zeitraum) ? datum(m.zeitraum) + " · " : ""}{tt("Version")} {m.version}
                </span>
              </span>
              <span className="pvl-tun">
                <button type="button" className="btn pvl-knopf" data-anker="plan-veraltet.aktualisieren"
                  disabled={aus || laeuft === m.kette} title={aus || laeuft === m.kette ? grund : tt("Neue Version nach dem aktuellen Plan anlegen")}
                  aria-busy={laeuft === m.kette ? "true" : "false"} onClick={() => aktualisieren(m)}>
                  {laeuft === m.kette ? tt("Wird aktualisiert …") : tt("Nach Plan aktualisieren")}</button>
                {!darf && <small className="pvl-grund" data-anker="plan-veraltet.grund">{grund}</small>}
              </span>
            </li>
          );
        })}
      </ul>
      {lang && <button type="button" className="linkbtn pvl-alle" data-anker="plan-veraltet.alle" aria-expanded={alle ? "true" : "false"} onClick={() => setAlle(!alle)}>
        {alle ? tt("Weniger anzeigen") : tt("Alle") + " " + liste.length + " " + tt("anzeigen")}</button>}
    </section>
  );
}
