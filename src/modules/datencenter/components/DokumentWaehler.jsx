// ============================================================
//  SÉLECTEUR DE DOCUMENT — Wortlaut 24.07 (14b) « aller dans sa base de
//  donnée de toutes les LN et zuordner un de là-bas » et (21) « pour remplir
//  le baustelle box on doit pouvoir tout importer du datencenter ».
//
//  Un seul composant sert les deux cas : on l'ouvre soit filtré sur une
//  catégorie (les LN, pour la rattacher à une Baustellenbox), soit sur tout
//  le centre (pour garnir le Baustellen-Postfach). Il LIT le Datencenter —
//  il n'écrit rien : c'est l'appelant qui décide quoi faire du choix.
// ============================================================
import { useMemo, useRef, useState } from "react"; import { jahrStelle } from "../../../lib/dates.js";   // fix:datum_jjjj_1222 (AUS : « 2-digit », hier)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import FilterSuche from "../../suche/FilterSuche.jsx";
import { tt, activeLocale } from "../../../i18n.js";
import { useDatencenter } from "../hooks.js"; import { dialogA11y } from "../../../lib/dialogFokus.js";
import { katMeta, KATEGORIEN, sichtbareKategorien, istAutoName } from "../logic.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { REGISTER_KEY } from "../registerRepository.js";   // T28 (12.11) : la panne n'est pas « rien »

const datumLabel = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "—"
    : d.toLocaleDateString(activeLocale(), { day: "2-digit", month: "2-digit", year: jahrStelle() });
};

export default function DokumentWaehler({
  weeks, titel, kategorie = null, nurMitDatei = true, drole = "", onWaehlen, onSchliessen,
}) {
  // 16.10.2026 · BUGS-947 S103-7 — FUITE DE DONNEES PERSONNELLES. Ce selecteur
  // appelait `useDatencenter(weeks)` SANS le profil et listait `dz.alle`, la
  // liste brute : le voile de la sante et de la paie (`nurSichtbareKategorien`,
  // n°468) ne s'appliquait pas ici. Les Krankmeldungen, les Personalunterlagen
  // et les Lohnabrechnungen de toute la maison apparaissaient a n'importe quel
  // profil qui ouvrait la boite — y compris depuis le Baustellen-Postfach.
  // Le profil voyage donc jusqu'ici comme partout ailleurs dans ce centre, et
  // l'ecran affiche la liste DEJA filtree par la coque (`dz.sichtbar`) au lieu
  // d'en refabriquer une. Un appelant qui ne nomme pas son profil tombe sur
  // `drole: ""`, le repli le plus etroit : il ne voit RIEN de confidentiel.
  // Wortlaut 24.07 (21) « tout importer du datencenter » : la boite regarde
  // TOUTE la maison des le premier rendu, pas le seul domaine du profil —
  // comme le bouton « Ganzes Haus » de la coque. Un selecteur plus pauvre que
  // la coque serait un defaut a son tour : la categorie « ln » qu'impose le
  // Baustellen-Postfach n'appartient qu'au profil `lnb`, et « Mein Bereich »
  // aurait rendu la boite VIDE pour tous les autres. Elargir la vue ne donne
  // pas un droit : le voile tient des deux cotes (n°468).
  const [kat, setKat] = useState(kategorie);
  // 26.10.2026 · W2 P13 — la boîte ouverte sur UNE catégorie ne lit que ses
  // sources ; « toutes » (kat vide) relit le centre entier, comme avant.
  const dz = useDatencenter(weeks || [], { drole, nurMeineStart: false, nurKategorie: kat || null });
  const [q, setQ] = useState(""); const fondGeste = useRef(false);   // ABW-FUHRPARK-02 : les DEUX bouts du geste (l.65). Pas de n°83 ici : cette boite LIT, ses deux champs sont des FILTRES, pas une saisie.

  // Le voile vaut AUSSI pour le choix des categories : une categorie proposee
  // qui ne rendra jamais rien nomme a elle seule ce qu'elle cache.
  const katListe = useMemo(() => {
    const erlaubt = new Set(sichtbareKategorien(drole));
    return KATEGORIEN.filter((k) => erlaubt.has(k.id));
  }, [drole]);

  const liste = useMemo(() => {
    const s = q.trim().toLowerCase();
    return dz.sichtbar
      .filter((d) => (!kat || d.kategorie === kat))
      .filter((d) => (!nurMitDatei || d.dateiId))
      .filter((d) => !s || [d.name, d.bezug, d.wer].some((v) => String(v || "").toLowerCase().includes(s)))
      .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
  }, [dz.sichtbar, kat, q, nurMitDatei]);

  return (
    <div className="modal-bg" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) onSchliessen && onSchliessen(); }}>
      <div className="modal mittel" {...dialogA11y(titel || tt("Aus dem Datencenter wählen"))}>
        <div className="modal-h">
          <span className="antrag-ic blau">🗄</span>
          <b>{titel || tt("Aus dem Datencenter wählen")}</b>
          <button className="m-x" aria-label={tt("Schließen")} onClick={() => onSchliessen && onSchliessen()}>{tt("×")}</button>
        </div>
        <div style={{ padding: "12px 18px 18px" }}>
          <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 6 }}>
            {/* 04.09.2026, audit des champs (R7) — même champ que
                DatencenterView.jsx, donc même classe : `.inp.search`. Deux
                fichiers voisins portaient deux largeurs différentes (260/240)
                pour une recherche identique. */}
            <FilterSuche label={tt("Suche")} wert={q}
              setzen={setQ}
              platzhalter={tt("Suchen: Name, Zuordnung, Person …")} />
            {/* Le filtre reste disponible même quand une catégorie est imposée :
                on peut élargir si le document cherché a été re-classé. */}
            <JosanWahl className="inp w-kurz" value={kat || ""}
              onChange={(e) => setKat(e.target.value || null)}>
              <option value="">{tt("Alle Kategorien")}</option>
              {katListe.map((k) => <option key={k.id} value={k.id}>{k.ic} {tt(k.label)}</option>)}
            </JosanWahl>
          </div>

          {/* 05.09.2026, premium — une liste de forme connue charge en
              squelette ; le mot part au lecteur d'écran, même clef qu'avant.
              Et le vide s'ÉCRIT (cadre pointillé, icône, respiration) au lieu
              d'être un bandeau d'aide perdu au milieu de la boîte. */}
          {dz.laedt &&
            <div className="vw-skel" aria-busy="true" aria-label={tt("Wird geladen …")}>
              <div className="skel-karte">
                <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
              </div>
            </div>}
          {!dz.laedt && !liste.length &&
            <LeerOderFehlerSchalter quelle={REGISTER_KEY}><div className="empty vw-leer"><span className="empty-ic">🗄</span>
              {tt("Kein passendes Dokument im Datencenter.")}</div></LeerOderFehlerSchalter>}

          {!!liste.length &&
            <div className="table-scroll tbl-karten" style={{ marginTop: 10, maxHeight: "50vh" }}>
              <table className="tbl"><thead><tr>
                <th>{tt("Kategorie")}</th><th>{tt("Dokument")}</th><th>{tt("Zuordnung")}</th>
                <th>{tt("Datum")}</th><th />
              </tr></thead><tbody>
                {liste.map((d) => (
                  <tr key={d.id}>
                    <td data-l={tt("Kategorie")}><span className="wchip">{katMeta(d.kategorie).ic} {tt(katMeta(d.kategorie).label)}</span></td>
                    <td className="b" data-l={tt("Dokument")}>{istAutoName(d.name) ? tt(String(d.name).trim()) : d.name}</td>
                    <td data-l={tt("Zuordnung")}>{d.bezug || "—"}</td>
                    <td data-l={tt("Datum")}>{datumLabel(d.datum)}</td>
                    <td className="no-print" data-l={tt("Aktionen")}>
                      <div className="kf-lt-akt">
                        <button className="btn-mini green" onClick={() => onWaehlen && onWaehlen(d)}>
                          ✓ {tt("Übernehmen")}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody></table>
            </div>}
          <div className="hint" style={{ marginTop: 8 }}>
            {tt("Das Dokument wird nur VERKNÜPFT — es bleibt an seinem Ursprungsort und wird nicht kopiert.")}
          </div>
        </div>
      </div>
    </div>
  );
}
