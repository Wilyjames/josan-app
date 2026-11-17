// ============================================================
//  K2 · 01.10.2026, LE NACHWEIS-PAKET DEPUIS LE DATENCENTER.
//  (Concept Datencenter v3 §11 ; mission K2, livrable ⑤ ; R16 du concept DB.)
//
//  UN COMPOSANT NEUF, ET IL NE TOUCHE À AUCUN ÉCRAN EXISTANT. L'écran du
//  Datencenter se redessine ailleurs ; ce panneau se MONTE par une ligne
//  d'hôte dans `DatencenterView` (rapportée par ancre de texte). Il choisit
//  un Kasten et une période, prépare le paquet AVEC sa couverture
//  (`nachweisPaketVorbereiten`), le fait descendre, et dit ce qu'il contient.
//
//  CE QU'IL AFFICHE NE PROMET RIEN DE PLUS QUE LE MANIFESTE. La pastille
//  « vollständig » ne s'allume que si le manifeste n'a plus aucune lacune ; la
//  couverture se dit par son résultat et son périmètre ; les Schichten encore
//  ouvertes se NOMMENT ; et la phrase finale rappelle qu'un export réussi
//  n'est pas un dossier complet. Un refus (rien de choisi) se dit sur le
//  bouton, dans son `title`.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { kaestenAusWochen } from "../../ln/postfachAdapter.js";
import { nachweisPaketVorbereiten } from "../nachweisPaketVorbereiten.js";
import { nachweisPaketHerunterladen, nachweisPaketPdfHerunterladen } from "../../../lib/dokument/geraet.js";
import { DECKUNG_SATZ } from "../../../lib/dokument/deckung.js";
import { berlinDatum } from "../../../lib/dates.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { kastenZeitraumHinweis, kaestenImZeitraum } from "../paketZeitraum.js";   // BA06-B4

export default function DatencenterNachweisPaket({ weeks = null, drole = null, akteur = null, einstellungen = null }) {
  const kaesten = useMemo(() => (kaestenAusWochen(weeks) || []).filter((k) => k.titel), [weeks]);
  const [kasten, setKasten] = useState("");
  const [von, setVon] = useState("");
  const [bis, setBis] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [paket, setPaket] = useState(null);
  const [fehler, setFehler] = useState("");

  const gewaehlt = kaesten.find((k) => k.key === kasten) || null;
  const [ganzeBaustelle, setGanzeBaustelle] = useState(false);   // BA06-B4 étape 2 : le mois d'une Baustelle (Wortlaut l.4188)
  const zielKaesten = ganzeBaustelle ? kaestenImZeitraum(kaesten, gewaehlt, von, bis) : (gewaehlt ? [gewaehlt] : []);
  const abdeckung = { tage: Object.fromEntries(zielKaesten.flatMap((k) => Object.values(k.tage || {})).map((t, i) => [i, t])) };
  const grund = !gewaehlt ? tt("Zuerst einen Kasten wählen.")
    : (!von || !bis) ? tt("Zuerst den Zeitraum wählen.")
      : von > bis ? tt("Der Zeitraum endet vor seinem Beginn.") : "";

  const vorbereiten = async () => {
    if (grund || laeuft) return;
    setFehler("");
    setLaeuft(true);
    try {
      const r = await nachweisPaketVorbereiten({
        ziel: { art: "kasten", id: gewaehlt.key, bezeichnung: gewaehlt.titel },
        ziele: (zielKaesten.length ? zielKaesten : [gewaehlt]).map((k) => ({ art: "kasten", id: k.key, bezeichnung: k.titel })),
        zeitraum: { von, bis }, weeks: weeks || [], von: akteur, drole, einstellungen,
      });
      setPaket(r);
      await nachweisPaketHerunterladen(r.manifest); try { await nachweisPaketPdfHerunterladen(r.manifest, { erstelltVon: r.manifest.erstelltVon || null }); } catch (e) { setFehler(klartextBreit(tt("Das Manifest ist gespeichert; die PDF-Fassung konnte nicht erzeugt werden.") + (e && e.message ? ` (${e.message})` : ""))); }   // P80/G21 (22 #5) : la version PDF lisible part avec, comme dans l'Akte ; le JSON d'abord, c'est lui qui prouve
    } catch (e) {
      setFehler(klartextBreit(tt(e && e.message ? e.message : "Das Nachweis-Paket konnte nicht vorbereitet werden.")));
    } finally { setLaeuft(false); }
  };

  const m = paket && paket.manifest;
  const d = paket && paket.deckung;
  return (
    <section className="akt" aria-label={tt("Nachweis-Paket")} data-anker="datencenter.nachweis-paket">
      <div className="akt-akt">
        <label className="akt-klein">
          {tt("Kasten")}{" "}
          {/* 16.10.2026 · BUGS-947 S102-3 — LE RÉSULTAT RESTAIT SOUS LE
              CHOIX SUIVANT. `paket` n'était effacé par aucun des trois
              champs : changer de chantier ou de dates laissait à l'écran le
              manifeste et la deckung du paquet PRÉCÉDENT, sous les nouvelles
              valeurs. Le fichier, lui, était déjà parti — ce qui restait
              n'était qu'un compte rendu qui ne parlait plus de ce choix. */}
          <JosanWahl value={kasten} onChange={(e) => { setKasten(e.target.value); setPaket(null); }} data-anker="datencenter.nachweis-paket.kasten">
            <option value="">{tt("Bitte wählen")}</option>
            {kaesten.map((k) => <option key={k.key} value={k.key}>{k.titel} · {k.weekTag}</option>)}
          </JosanWahl>
        </label>
        <label className="akt-klein">
          {tt("von")}{" "}
          <DatumFeld value={von} onChange={(e) => { setVon(e.target.value); setPaket(null); }} data-anker="datencenter.nachweis-paket.von" />
        </label>
        <label className="akt-klein">
          {tt("bis")}{" "}
          <DatumFeld value={bis} onChange={(e) => { setBis(e.target.value); setPaket(null); }} data-anker="datencenter.nachweis-paket.bis" />
        </label>
        <label className="akt-klein">
          <input type="checkbox" checked={ganzeBaustelle} onChange={(e) => { setGanzeBaustelle(e.target.checked); setPaket(null); }} data-anker="datencenter.nachweis-paket.ganze-baustelle" />{" "}
          {tt("alle Wochen dieser Baustelle im Zeitraum")}{ganzeBaustelle && zielKaesten.length ? ` (${zielKaesten.length})` : ""}
        </label>
        <button type="button" className="akt-mehr" data-anker="datencenter.nachweis-paket.vorbereiten"
          onClick={vorbereiten} disabled={!!grund || laeuft}
          title={laeuft ? tt("Wird vorbereitet …") : (grund || tt("Die Nachweise des Kastens im Zeitraum mit Prüfsummen, Deckung und Mängelverzeichnis zusammenstellen"))}>
          {tt("Nachweis-Paket vorbereiten")}
        </button>
      </div>
      {fehler && <div className="akt-hinweis">{fehler}</div>}
      {(() => { const h = gewaehlt && kastenZeitraumHinweis(abdeckung, von, bis); return h ? (   /* BA06-B4 : un Kasten est une semaine — la période réellement couverte est dite */
        <div className="akt-hinweis" role="status" data-anker="datencenter.nachweis-paket.zeitraum-hinweis">
          {tt("Der Kasten deckt nur")} {berlinDatum(h.von)} – {berlinDatum(h.bis)}: {tt("das Paket enthält nur diese Tage.")}
        </div>) : null; })()}
      {m && (
        <div className="akt-klein akt-quelle" data-anker="datencenter.nachweis-paket.stand">
          {tt("Nachweis-Paket vorbereitet")}: {m.anzahl} {tt("Dokument(e)")}
          {" · "}{tt("Lücken")}: {m.luecken.length}
          {" · "}<span className={`wchip ${m.vollstaendig ? "green" : "amber"}`}>
            {m.vollstaendig ? tt("vollständig") : tt("nicht vollständig")}</span>
          <div data-anker="datencenter.nachweis-paket.deckung">
            {tt(DECKUNG_SATZ[d.ergebnis] || d.erklaerung)}
            {d.anteil ? ` · ${d.anteil.gedeckt} / ${d.anteil.anwendbar} ${tt("Schichten gedeckt")}` : ""}
          </div>
          {Array.isArray(d.fehlend) && d.fehlend.length > 0 && (
            <ul className="akt-liste" data-anker="datencenter.nachweis-paket.offen">
              {d.fehlend.map((f, i) => (
                <li key={`${f.sid || f.art || "x"}|${i}`}>
                  {f.datum ? berlinDatum(f.datum) + " · " : ""}{tt(f.text)}
                </li>
              ))}
            </ul>
          )}
          <div className="akt-hinweis" data-anker="datencenter.nachweis-paket.aussage">
            {tt("Ein erfolgreicher Export ist kein vollständiges Dossier: vollständig ist ein Paket erst, wenn es keine Lücke mehr meldet.")}
          </div>
        </div>
      )}
    </section>
  );
}
