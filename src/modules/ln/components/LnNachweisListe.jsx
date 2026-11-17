// ============================================================
//  09.10.2026 · Wortlaut 526 — LA LISTE DES LEISTUNGSNACHWEISE QUI SE
//  VOIENT ET SE TÉLÉCHARGENT, À DEUX ENDROITS.
//
//   ① En tête du LN-Management : « Zurückgemeldete Leistungsnachweise ».
//     Le geste « An den LN-Manager zurück » du téléphone rangeait le retour
//     et sonnait `dispo:<profil>` vers la vue `ln` ; la vue s'ouvrait sur son
//     premier onglet, et le LN signé n'était lisible qu'au septième
//     (« Postfach »), sans marque de retour. Il arrive maintenant là où la
//     cloche mène.
//   ② Au pied de chaque Kasten du Wochenplan : les LN zugeordnet à ce
//     chantier, à voir et à télécharger.
//
//  LA PIÈCE MONTRÉE EST CELLE QUI EST RANGÉE (`file:<id>`), lue au clic
//  seulement : vingt lignes ne vont pas chercher vingt PDF. Une pièce
//  disparue le DIT, elle ne devient pas un bouton muet. Rien n'est écrit
//  ici : l'acceptation reste au Postfach et à l'écran du document, derrière
//  leur porte (`dokumentAblage.akzeptieren`).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { dateLabel, revDate } from "../../../lib/dates.js";
import { getFile } from "../../../lib/files.js";
import { pdfHerunterladen } from "../../../lib/dokument/geraet.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
import DateiVorschau from "./LnDrehAnsicht.jsx";   // HF22 : DateiVorschau, plus l'outil « drehen » sous la clé ln:drehen
import { nachweisDatei, nachweisDateiName, fuerKasten } from "../kastenNachweise.js";
import { useLnDossiers } from "../useLnDossiers.js";

/**
 *  ② LE PIED DU KASTEN. `kastenKey` est la clé de la Zuordnung (`<wtag>|<bi>`),
 *  `anrs` les A-Nr du Kasten, `von`/`bis` la semaine en ISO. Lecture seule :
 *  même dans un plan en lecture seule, un LN se voit et se télécharge.
 */
export function KastenLeistungsnachweise({ weeks, kastenKey, anrs, von, bis }) {
  //  17.10.2026 : la lecture porte les DEUX formes (papier zugeordnet par le
  //  manager dans state:ln, document vorbereitet/signé digitalement), et les
  //  Kästen du plan laissent la Zuordnung faire foi (voir fuerKasten).
  const { lesung, fehler, kaesten } = useLnDossiers(weeks);
  const liste = lesung ? fuerKasten(lesung.dossiers, { kastenKey, anrs, von, bis, kaesten }) : null;
  return (
    <div className="k2-fuel" data-anker="kasten.leistungsnachweise">
      <div className="k2-subh">📄 <span>{tt("Leistungsnachweise dieser Baustelle")}</span>
        {Array.isArray(liste) && liste.length > 0 ? <em className="fns"> · {liste.length}</em> : null}</div>
      {fehler
        ? <div className="k2-empty" data-anker="kasten.leistungsnachweise.refus"><span>{fehler}</span></div>
        : <LnNachweisListe dossiers={liste} anker="kasten.leistungsnachweise.liste"
          leer={tt("Dieser Baustelle ist in dieser Woche kein vollständiger Leistungsnachweis zugeordnet.")} />}
    </div>);
}

function zeit(z) {
  const d = new Date(clean(z));
  return isNaN(d) ? "" : d.toLocaleString("de-DE", {
    timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export default function LnNachweisListe({ dossiers, leer = "", anker = "ln-nachweise" }) {
  const [laedt, setLaedt] = useState("");
  const [fehlt, setFehlt] = useState({});
  const [vorschau, setVorschau] = useState(null);

  const lesen = async (d, datei) => {
    setLaedt(d.id);
    try {
      const f = await getFile(datei.fileId);
      if (f && f.data) return { ...f, name: nachweisDateiName(d), fileId: datei.fileId };
      setFehlt((x) => ({ ...x, [d.id]: true }));
    } catch { setFehlt((x) => ({ ...x, [d.id]: true })); } finally { setLaedt(""); }
    return null;
  };
  const ansehen = async (d, datei) => { const f = await lesen(d, datei); if (f) setVorschau(f); };
  const herunterladen = async (d, datei) => { const f = await lesen(d, datei); if (f) await pdfHerunterladen(f); };

  if (!Array.isArray(dossiers)) {
    return <div className="k2-empty" data-anker={anker + ".ungelesen"}><span>{tt("Wird geladen, noch nichts gelesen.")}</span></div>;
  }
  if (!dossiers.length) {
    return <div className="k2-empty" data-anker={anker + ".leer"}><span className="k2-empty-ic">📄</span><span>{leer}</span></div>;
  }
  return (<>
    <ul className="k2-tblist" data-anker={anker}>
      {dossiers.map((d) => {
        const datei = nachweisDatei(d);
        const r = d.rueckmeldung;
        return (
          <li key={d.id} data-anker={anker + ".zeile"} data-dokument={d.dokumentId || ""}>
            <b>📄 {clean(d.baustelle) || tt("Ohne Baustelle")}</b>
            {d.anr ? <span className="mono"> · {d.anr}</span> : null}
            {d.zeitraum ? <em className="fns"> · {dateLabel(revDate(d.zeitraum.von))} – {dateLabel(revDate(d.zeitraum.bis))}</em> : null}
            {d.version ? <em className="fns"> · {tt("Version")} {d.version}</em> : null}
            <div>
              {(d.lageTeile || []).filter((t) => ["zurueckgemeldet", "digital_unterschrieben", "papier_erhalten",
                "angenommen", "korrektur_angefordert", "zone_offen", "abgelehnt"].includes(t.code))
                .map((t) => <span key={d.id + t.code} className={"wchip " + (["zone_offen", "korrektur_angefordert"].includes(t.code) ? "amber"
                  : t.code === "abgelehnt" ? "red" : "green")}>{tt(t.text)}</span>)}
              {r ? <span className="fns"> {tt("Zurückgemeldet von")} {clean(r.von) || "—"}{r.am ? ` · ${zeit(r.am)}` : ""}</span> : null}
              {datei && datei.vomSystem ? <span className="wchip slate">{tt("Vom System erzeugt")}</span> : null}
            </div>
            {d.nachweise && Array.isArray(d.nachweise.unterschriften) && d.nachweise.unterschriften.length > 0 &&
              <div className="fns" data-anker={anker + ".unterschriften"}>
                ✍ {d.nachweise.unterschriften.map((u) => [u.label ? tt(u.label) : u.zone, clean(u.name), zeit(u.zeit)]
                  .filter(Boolean).join(" · ")).join(" — ")}
              </div>}
            <div className="lnp-akt">
              {datei && !fehlt[d.id] && <>
                <button type="button" className="btn-ghost" disabled={laedt === d.id} data-anker={anker + ".ansehen"}
                  onClick={() => ansehen(d, datei)}>👁 {tt("PDF ansehen")}</button>
                <button type="button" className="btn-ghost" disabled={laedt === d.id} data-anker={anker + ".herunterladen"}
                  onClick={() => herunterladen(d, datei)}>📥 {tt("PDF herunterladen")}</button>
              </>}
              {(!datei || fehlt[d.id]) && <span className="fns" data-anker={anker + ".ohne-datei"}>
                {tt(fehlt[d.id] ? "Anhang nicht mehr im Speicher" : "Zu diesem Leistungsnachweis liegt noch keine Datei vor.")}</span>}
              {d.dokumentId && <button type="button" className="btn-ghost" data-anker={anker + ".oeffnen"}
                title={tt("Den Leistungsnachweis öffnen")}
                onClick={() => phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: d.dokumentId })}>
                📂 {tt("Öffnen")}</button>}
            </div>
          </li>);
      })}
    </ul>
    {vorschau && <DateiVorschau file={vorschau} name={vorschau.name} onClose={() => setVorschau(null)} />}
  </>);
}
