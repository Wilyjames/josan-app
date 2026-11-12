// ============================================================
//  D5 · 30.09.2026 (clause 219, section 5, écran 16) — LA SAKRA-MAPPE.
//
//  L'ACCUEIL DU JOUR DU MITARBEITER. Dix sections, dans l'ordre du concept :
//  la Schicht du jour, les contacts, les consignes, la propriété de la mesure,
//  l'Einweisung à faire signer, la checklist, le LNW à faire signer, LES
//  DOCUMENTS À OUVRIR ET À SIGNER (Wortlaut 260, 263 ④⑤), le matériel attendu,
//  le fil de la Schicht.
//
//  CE QU'IL N'INVENTE PAS. Ce composant ne calcule rien : `lib/sakra-mappe.js`
//  lui remet une Mappe où chaque section dit elle-même si elle a été MESURÉE.
//  L'écran ne fait que la rendre — et quand une section n'a pas été mesurée,
//  il écrit « nicht gemessen » sous son nom, à la place d'un vide qui
//  rassurerait. Sur la voie, un homme qui lit « aucune consigne » se comporte
//  autrement que celui qui lit « les consignes n'ont pas été chargées ».
//
//  CE QU'IL NE DÉCIDE PAS. Aucune signature, aucun accusé, aucune écriture :
//  une lecture n'est pas un acte (Q8). Signer l'Einweisung, déposer le
//  Nachweis, répondre au fil — chacun de ces gestes appartient à l'écran qui
//  le porte déjà, et la Mappe y ENVOIE (`onGehZu`). Elle est une porte, pas
//  une seconde vérité.
//
//  LE RENDU (Wortlaut 228). Une colonne, toujours : cet écran vit dans une
//  poche. Cartes sur les jetons de P0, cibles à `--tap`, zone sûre comprise,
//  focus visible, aucune couleur en dur — donc le thème sombre est complet
//  sans qu'une seule règle sombre soit écrite.
// ============================================================
import { tt } from "../i18n.js"; import { anrufHref } from "../lib/kontakt.js";
import { berlinDatum } from "../lib/dates.js";
import { NICHT_GEMESSEN, ABSCHNITT_LABEL, stummeAbschnitte, ZU_ART } from "../lib/sakra-mappe.js";
// L6 · 01.10.2026 (concept LN digital §8) — la bande « Unterwegs » : d'où vient
// ce que la Mappe montre, la copie du jour sur l'appareil, et les gestes pris
// sans réseau avec leur état. Elle se tait quand elle n'a rien à dire.
import UnterwegsLeiste from "./UnterwegsLeiste.jsx";
// 07.10.2026 — « consigne modifiée depuis sa dernière consultation » (concept
// SMART) : le bloc lit le Schwarzes Brett et nomme ce qui reste à confirmer.
import MappeAushaenge from "../modules/anschlaege/components/MappeAushaenge.jsx";

/** Le bandeau d'une section qui n'a pas été lue. Il porte le NOM de la section
 *  et le mot exact de la maison : deux formulations pour une idée finiraient
 *  par vouloir dire deux choses. */
function Stumm({ anker, titel }) {
  return (
    <div className="sm-stumm" data-anker={anker}>
      <span className="sm-stumm-t">{tt(titel)}</span>
      <em className="sm-stumm-w">{tt(NICHT_GEMESSEN)}</em>
    </div>
  );
}

function Abschnitt({ anker, titel, chip, children }) {
  return (
    <section className="sm-abs" data-anker={anker}>
      <h3 className="sm-abs-h">
        <span>{tt(titel)}</span>
        {chip ? <span className="sm-chip">{chip}</span> : null}
      </h3>
      <div className="sm-abs-b">{children}</div>
    </section>
  );
}

/** Une valeur absente ne s'écrit pas avec un tiret muet : elle se nomme. */
const Wert = ({ v }) => (v ? <>{v}</> : <em className="sm-leer">{tt("nicht angegeben")}</em>); const NACHWEIS_STAND = { offen: "offen", hochgeladen: "hochgeladen", digital: "digital erfasst", whatsapp: "per WhatsApp erhalten", geprueft: "geprüft ✓", abgelehnt: "abgelehnt" };   // mod-components 5 : die Wörter der Disposition (LN_STATI im Wochenplan), nicht der Speicher-Code

/** 01.10.2026 · S4 (§5) — L'EN-TÊTE DE LA VACATION.
 *
 *  « En haut, elle lit : Deux points restent ouverts avant la vacation :
 *  preuve d'Einweisung attendue ; remise du GSM-R non confirmée. »
 *
 *  LE NOMBRE N'ENTRE PAS DANS LA PHRASE. « Une phrase qui porte un nombre
 *  n'est pas une clé » : le titre reste nu et traduisible, le compte vit dans
 *  sa pastille. Et si la file n'a pas été lue, l'en-tête écrit « nicht
 *  gemessen » — jamais « aucun point ». */
function Kopfpunkte({ kopf }) {
  if (!kopf || kopf.gelesen !== true) {
    return <Stumm anker="sakra-mappe-kopfpunkte-stumm" titel="Noch offen vor der Schicht" />;
  }
  if (!kopf.punkte.length && !kopf.stumm.length) {
    return (
      <p className="sm-leer" data-anker="sakra-mappe-kopfpunkte-leer">
        {tt("Vor dieser Schicht ist nichts mehr offen.")}
      </p>
    );
  }
  return (
    <section className="sm-kopfpunkte" data-anker="sakra-mappe-kopfpunkte">
      <h3 className="sm-abs-h">
        <span>{tt("Noch offen vor der Schicht")}</span>
        {kopf.punkte.length
          ? <span className="sm-chip" data-anker="sakra-mappe-kopfpunkte-anzahl">{kopf.punkte.length}</span>
          : null}
      </h3>
      {kopf.punkte.length
        ? <ul className="sm-liste">
          {kopf.punkte.map((p) => (
            <li key={p.id} data-anker="sakra-mappe-kopfpunkt" data-regel={p.regel}
              className={p.schwere === "rot" ? "sm-kritisch" : ""}>
              <span aria-hidden="true">{p.ic} </span>{tt(p.text)}
              {p.objekte && p.objekte.length
                ? <span className="sm-sub"> · {p.objekte.join(" · ")}</span> : null}
            </li>))}
        </ul>
        : null}
      {/* UNE RÈGLE DE SA FAMILLE DONT LA SOURCE S'EST TUE : on le dit. Un
          point qu'on n'a pas pu mesurer n'est pas un point qui n'existe pas. */}
      {kopf.stumm.length
        ? <div className="sm-stumm" data-anker="sakra-mappe-kopfpunkte-ungemessen">
          <span className="sm-stumm-t">{tt("Nicht gemessen")}</span>
          {kopf.stumm.map((p) => (
            <span key={p.id} className="sm-stumm-punkt" data-regel={p.regel}>
              {tt(p.text)}</span>))}
        </div>
        : null}
    </section>
  );
}

export default function SakraMappe({
  mappe = null, name = "", onGehZu = null, jetztText = "",
  // Wortlaut 260 / 263 ④⑤ — la porte du document. L'hôte la câble ou ne la
  // câble pas ; sans elle la section montre les documents et n'offre AUCUN
  // bouton, parce qu'un bouton qui ne mène nulle part est pire qu'un manque.
  onDokument = null,
  // 01.10.2026 · S4 (§5) — LE GESTE « NICHT ERHALTEN ». Même règle : sans
  // porte câblée, aucun bouton n'est rendu. L'hôte reçoit la Schicht et
  // l'équipement ; il appelle `materialRepository.nichtErhaltenMelden`.
  onNichtErhalten = null,
  // L6 · 01.10.2026 — ce que l'hôte a lu (`anzeigeDokumente`) : `live`,
  // `geraet` avec « gelesen am », `keine` avec la cause, ou `laedt`. Absent,
  // la bande ne montre que les gestes en file.
  unterwegs = null, maId = null, person = null,
}) {
  // La PORTE de la bande au registre des écrans : une ancre à elle, qui n'est
  // pas une ancre de l'écran de la Mappe (le registre refuse qu'une ancre serve
  // aux deux).
  const leiste = (
    <div className="sm-unterwegs" data-anker="sakra-mappe-unterwegs-tor">
      <UnterwegsLeiste unterwegs={unterwegs} mappe={mappe} name={name} maId={maId}
        person={person} onDokument={onDokument} />
    </div>);
  // ============================================================
  //  02.10.2026 — CE QUI ATTEND SA SIGNATURE, QUEL QUE SOIT LE JOUR.
  //
  //  le propriétaire : « celui qui reçoit le Leistungsnachweis a-t-il un écran pour
  //  gérer et pour signer ? », puis « même checkliste n existe pas chez
  //  franknami ». Les documents de la Mappe ne vivaient que dans la Schicht
  //  DU JOUR : sans Schicht aujourd'hui, ou pour un LN signé après ses
  //  Schichten, la personne ne voyait rien. Cette section les montre tous,
  //  rendus par `dokumenteZurUnterschrift`, dans les DEUX branches de la
  //  Mappe. Elle OUVRE le même écran de document que la section du jour, avec
  //  son pad : aucune seconde porte de signature.
  //
  //  Elle se TAIT quand rien n'est lu ou que la liste est vide : la section du
  //  jour dit déjà « nicht gemessen », et une liste vide n'a rien à apprendre.
  // ============================================================
  const zu = mappe && mappe.zurUnterschrift;
  // 07.10.2026 — le compte est celui de ce que la personne PEUT signer
  // maintenant. Il comptait aussi ce qu'elle reçoit pour information, et ce
  // qui attend des indications : un « 3 » pour une seule signature possible.
  const zuOffen = zu && zu.gemessen
    ? zu.liste.filter((d) => d.art === ZU_ART.UNTERSCHREIBEN).length : 0;
  const zurUnterschrift = zu && zu.gemessen && zu.liste.length ? (
    <section className="sm-zu card" data-anker="sakra-mappe-zur-unterschrift">
      <h3 className="sm-zu-t">{tt("Zur Unterschrift")}
        {zuOffen ? <span className="sm-chip" data-anker="sakra-mappe-zu-anzahl">{zuOffen}</span> : null}</h3>
      <ul className="sm-liste">
        {zu.liste.map((d) => (
          <li key={d.id} className={d.fertig ? "sm-zu-fertig" : ""}
            data-anker="sakra-mappe-zu-dokument" data-dokument={d.id} data-vorlage={d.vorlage}>
            {/* La séparation vit DANS le texte, pas seulement dans le dessin :
                sans elle, « Checklist » et le chantier se collaient à l'écran
                (« ChecklistNeustadt »), et un lecteur d'écran ou une copie les
                colle de la même façon. Le CSS ne fait que l'aérer. */}
            <span className="sm-zu-kopf">
              <b>{tt(d.wort || "Dokument")}</b>
              {d.baustelle ? <span className="sm-zu-ort">{" · "}{d.baustelle}</span> : null}
            </span>
            <span className="sm-sub">
              {d.von ? berlinDatum(d.von) : ""}{d.bis && d.bis !== d.von ? ` – ${berlinDatum(d.bis)}` : ""}
              {` · ${tt("Version")} ${d.version}`}
              {d.gabarit ? ` · ${d.unterschrieben}/${d.imApp} ${tt("unterschrieben")}` : ""}
              {d.gabarit && d.fuerMich.length ? ` · ${d.fuerMich.length} ${tt("zu unterschreiben")}` : ""}
            </span>
            {/* CE QUE LA LIGNE ATTEND DE LA PERSONNE, dit en clair : sa zone
                attend des indications (et lesquelles), ou elle reçoit le
                document pour information seulement. */}
            {d.art === ZU_ART.WARTET
              ? <span className="sm-zu-hinweis" data-anker="sakra-mappe-zu-wartet">
                {tt("Deine Unterschrift folgt, sobald diese Pflichtangaben vorliegen:")}
                {" "}{(d.fehlt || []).map((f) => tt(f)).join(", ")}</span>
              : null}
            {d.art === ZU_ART.KENNTNIS
              ? <span className="sm-zu-hinweis" data-anker="sakra-mappe-zu-kenntnis">
                {tt("Nur zur Information: keine Unterschrift von dir auf diesem Dokument.")}</span>
              : null}
            {onDokument
              ? <button type="button"
                className={d.art === ZU_ART.UNTERSCHREIBEN ? "btn-prim" : "btn-ghost"}
                data-anker="sakra-mappe-zu-oeffnen"
                onClick={() => onDokument(d.id)}>
                {tt(d.art === ZU_ART.UNTERSCHREIBEN ? "Öffnen und unterschreiben" : "Öffnen")}</button>
              : null}
          </li>))}
      </ul>
    </section>) : null;
  // Les avis du Schwarzes Brett encore à confirmer, dans les DEUX branches :
  // une consigne qui a changé vaut aussi un jour sans Schicht.
  const aushaenge = (
    <MappeAushaenge leser={{ id: maId || (person && person.maId) || null, name,
      istSakra: !!(mappe && mappe.istSakra) }}
      onGehZu={typeof onGehZu === "function" ? onGehZu : null} />);
  // La Mappe elle-même peut ne pas avoir été lue : le plan n'est pas chargé,
  // ou la personne n'a pas de dossier. On ne rend PAS « aucune Schicht ».
  if (!mappe || mappe.gemessen !== true) {
    return (
      <div className="sm-mappe" data-anker="sakra-mappe">
        <div className="sm-kopf" data-anker="sakra-mappe-kopf">
          <h2 className="sm-titel">{tt("Heute")}</h2>
          {name ? <span className="sm-name">{name}</span> : null}
        </div>
        <Stumm anker="sakra-mappe-ungelesen" titel="Der Plan wurde nicht gelesen" />
        {leiste}
        {zurUnterschrift}
        {aushaenge}
      </div>
    );
  }

  const gehe = (ziel) => { if (typeof onGehZu === "function") onGehZu(ziel); };

  return (
    <div className="sm-mappe" data-anker="sakra-mappe">
      <div className="sm-kopf" data-anker="sakra-mappe-kopf">
        <h2 className="sm-titel">{tt("Heute")}</h2>
        <span className="sm-datum" data-anker="sakra-mappe-datum">{jetztText || berlinDatum(mappe.tag)}</span>
        {name ? <span className="sm-name">{name}</span> : null}
      </div>
      {leiste}
      {zurUnterschrift}
      {aushaenge}

      {/* AUCUNE SCHICHT AUJOURD'HUI — et c'est MESURÉ. La phrase le dit, pour
          qu'on ne la confonde pas avec un plan qui n'a pas été lu. */}
      {!mappe.schichten.length &&
        <div className="sm-frei" data-anker="sakra-mappe-frei">
          <span className="sm-frei-ic" aria-hidden="true">🛌</span>
          {tt("Für heute steht keine Schicht in deinem Plan.")}
        </div>}

      {mappe.schichten.map((s, i) => {
        const e = s.einsatz;
        const stumm = stummeAbschnitte(s);
        return (
          <article key={e.id || i} className="sm-schicht card" data-anker="sakra-mappe-schicht"
            data-schicht={e.id}>
            {/* ① LA SCHICHT DU JOUR */}
            <header className="sm-s-kopf" data-anker="sakra-mappe-schicht-kopf">
              <b className="sm-s-titel">{e.baustelle || tt("Baustelle")}</b>
              <span className="sm-s-zeit" data-anker="sakra-mappe-zeit">
                <Wert v={e.uhrzeit} />
              </span>
            </header>
            {/* ⓪ L'EN-TÊTE DU §5 — ce qui reste ouvert AVANT de partir. Elle
                est en tête de la vacation, parce que c'est la première chose
                que la Sakra lit à 21 h 35 et que c'est elle qui décide si
                elle appelle quelqu'un avant de monter sur la voie. */}
            <Kopfpunkte kopf={s.kopf} />
            <dl className="sm-fakten" data-anker="sakra-mappe-fakten">
              <dt>{tt("Treffpunkt")}</dt><dd data-anker="sakra-mappe-treffpunkt"><Wert v={e.treffpunkt} /></dd>
              <dt>{tt("Funktion")}</dt><dd data-anker="sakra-mappe-funktion">
                <Wert v={[e.funktion, e.zweitfunktion].filter(Boolean).join(" / ")} /></dd>
              <dt>{tt("Kunde")}</dt><dd data-anker="sakra-mappe-kunde"><Wert v={e.kunde} /></dd>
              <dt>{tt("A-Nr.")}</dt><dd data-anker="sakra-mappe-anr"><Wert v={e.anr} /></dd>
            </dl>

            {/* Clause 311 : les neuf sections forment une grille de cartes (deux
                colonnes au bureau, une au téléphone) au lieu d'une pile. */}
            <div className="sm-raster">
            {/* ② LES CONTACTS */}
            {s.kontakte.gemessen
              ? <Abschnitt anker="sakra-mappe-kontakte" titel="Kontakte">
                {s.kontakte.liste.length
                  ? <ul className="sm-liste">
                    {s.kontakte.liste.map((k, j) => (
                      <li key={j} data-anker="sakra-mappe-kontakt">
                        <b>{k.name || tt("ohne Namen")}</b>
                        {k.label ? <span className="sm-sub"> · {tt(k.label)}</span> : null}
                        {k.telefon
                          ? <a className="sm-tel" href={anrufHref(k.telefon) || `tel:${String(k.telefon).replace(/[^\d+]/g, "")}`}>{k.telefon}</a>
                          : <em className="sm-leer"> · {tt("keine Nummer hinterlegt")}</em>}
                      </li>))}
                  </ul>
                  : <p className="sm-leer" data-anker="sakra-mappe-kontakte-leer">
                    {tt("Für diese Schicht ist kein Kontakt hinterlegt.")}</p>}
              </Abschnitt>
              : <Stumm anker="sakra-mappe-kontakte-stumm" titel="Kontakte" />}

            {/* ③ LES CONSIGNES */}
            {s.hinweise.gemessen
              ? <Abschnitt anker="sakra-mappe-hinweise" titel="Hinweise"
                chip={s.hinweise.liste.length ? String(s.hinweise.liste.length) : ""}>
                {s.hinweise.liste.length
                  ? <ul className="sm-liste">
                    {s.hinweise.liste.map((h, j) => (
                      <li key={j} data-anker="sakra-mappe-hinweis"
                        className={h.kritisch ? "sm-kritisch" : ""}>
                        {h.kritisch ? <span className="sm-warn" aria-hidden="true">⚠ </span> : null}
                        {h.text}
                        {h.kategorieLabel ? <span className="sm-sub"> · {tt(h.kategorieLabel)}</span> : null}
                      </li>))}
                  </ul>
                  : <p className="sm-leer" data-anker="sakra-mappe-hinweise-leer">
                    {tt("Für diese Schicht ist kein Hinweis hinterlegt.")}</p>}
              </Abschnitt>
              : <Stumm anker="sakra-mappe-hinweise-stumm" titel="Hinweise" />}

            {/* ④ LA PROPRIÉTÉ DE LA MESURE */}
            {s.eigentum.gemessen
              ? <Abschnitt anker="sakra-mappe-eigentum" titel="Wem gehört diese Maßnahme">
                <ul className="sm-eig">
                  {s.eigentum.liste.map((x) => (
                    <li key={x.feld} data-anker="sakra-mappe-eigentum-feld" data-feld={x.feld}
                      className={x.fremd ? "sm-fremd" : ""}>
                      <span className="sm-eig-f">{tt(x.label)}</span>
                      <span className="sm-eig-w">{tt(x.wertLabel)}</span>
                    </li>))}
                </ul>
              </Abschnitt>
              : <Stumm anker="sakra-mappe-eigentum-stumm" titel="Wem gehört diese Maßnahme" />}

            {/* ⑤ L'EINWEISUNG À FAIRE SIGNER */}
            {s.einweisung.gemessen
              ? <Abschnitt anker="sakra-mappe-einweisung" titel="Einweisung">
                {s.einweisung.einweisung
                  ? <div className={"sm-ein" + (s.einweisung.einweisung.offen ? " sm-ein-offen" : "")}>
                    <span className="sm-pille" data-anker="sakra-mappe-einweisung-stand">
                      {tt(s.einweisung.einweisung.label || NICHT_GEMESSEN)}</span>
                    {s.einweisung.einweisung.pflicht
                      ? <span className="sm-sub">{tt("Pflicht für diese Schicht")}</span> : null}
                  </div>
                  : <p className="sm-leer" data-anker="sakra-mappe-einweisung-leer">
                    {tt("Für diese Schicht ist keine Einweisung eingetragen.")}</p>}
              </Abschnitt>
              : <Stumm anker="sakra-mappe-einweisung-stumm" titel="Einweisung" />}

            {/* ⑥ LA CHECKLISTE DE LA BAUSTELLE (clause 235) */}
            {s.checkliste.gemessen
              ? <Abschnitt anker="sakra-mappe-checkliste" titel="Checkliste"
                chip={s.checkliste.offen ? String(s.checkliste.offen) : ""}>
                {/* 07.10.2026 — la Checkliste est le DOCUMENT de la Schicht :
                    ses manques nommés, ou la phrase qui dit qu'il n'y en a
                    pas, et le geste qui l'ouvre. */}
                {s.checkliste.dokument === null
                  ? <p className="sm-leer" data-anker="sakra-mappe-checkliste-leer">
                    {tt("Für diese Schicht liegt keine Checkliste vor.")}</p>
                  : s.checkliste.liste.length
                    ? <ul className="sm-liste">
                      {s.checkliste.liste.map((p, j) => (
                        <li key={j} data-anker="sakra-mappe-checkliste-punkt">
                          {p && p.erledigt ? "☑ " : "☐ "}{tt((p && p.text) || "")}</li>))}
                    </ul>
                    : <p className="sm-leer" data-anker="sakra-mappe-checkliste-vollstaendig">
                      {tt("Die Checkliste ist vollständig.")}</p>}
                {s.checkliste.dokument && typeof onDokument === "function"
                  ? <span className="aktionen-unten sm-akt">
                    <button className="btn-ghost" data-anker="sakra-mappe-checkliste-oeffnen"
                      data-dokument={s.checkliste.dokument.id}
                      onClick={() => onDokument(s.checkliste.dokument.id)}>{tt("Öffnen")}</button>
                  </span>
                  : null}
              </Abschnitt>
              : <Stumm anker="sakra-mappe-checkliste-stumm" titel="Checkliste" />}

            {/* ⑦ LE NACHWEIS À FAIRE SIGNER */}
            {s.nachweis.gemessen
              ? <Abschnitt anker="sakra-mappe-nachweis" titel="Leistungsnachweis">
                <p data-anker="sakra-mappe-nachweis-stand">
                  {s.nachweis.zustand
                    ? tt(NACHWEIS_STAND[s.nachweis.zustand] || s.nachweis.zustand)
                    : <em className="sm-leer">{tt("Für diesen Tag wurde noch kein Nachweis eingereicht.")}</em>}
                </p>
                <div className="aktionen-unten sm-akt">
                  <button className="btn-ghost" data-anker="sakra-mappe-nachweis-oeffnen"
                    onClick={() => gehe({ tab: "antr", teil: "ln", weekTag: e.weekTag, block: e.block, tag: e.tag })}>
                    {tt("Zum Leistungsnachweis")}</button>
                </div>
              </Abschnitt>
              : <Stumm anker="sakra-mappe-nachweis-stumm" titel="Leistungsnachweis" />}

            {/* ⑧ LES DOCUMENTS À OUVRIR ET À SIGNER (Wortlaut 260, 263 ④⑤)

                CE QUE CETTE SECTION FAIT, ET RIEN DE PLUS. Elle nomme les
                documents de la Schicht, dit où en sont leurs signatures, et
                OUVRE. Elle ne signe pas : le pad vit dans DokumentAnsicht, et
                l'hôte du Mitarbeiter (MaDokument) l'y mène.

                LE BOUTON N'EXISTE QUE S'IL MÈNE QUELQUE PART. Sans
                `onDokument`, aucun bouton n'est rendu — un geste sans porte
                serait un geste mort (audit des gestes morts), et la personne
                sur la voie appuierait sur un bouton qui ne fait rien. */}
            {s.dokumente && s.dokumente.gemessen
              ? <Abschnitt anker="sakra-mappe-dokumente" titel="Dokumente"
                chip={s.dokumente.liste.length ? String(s.dokumente.liste.length) : ""}>
                {s.dokumente.liste.length
                  ? <ul className="sm-liste">
                    {s.dokumente.liste.map((d) => (
                      <li key={d.id} data-anker="sakra-mappe-dokument"
                        data-dokument={d.id} data-vorlage={d.vorlage}>
                        <b>{tt(d.wort || "Dokument")}</b>
                        <span className="sm-sub">
                          {` · ${tt("Version")} ${d.version} · ${tt(d.zustand)}`}
                          {/* SANS MODÈLE, AUCUNE ZONE N'EST MESURÉE : écrire
                              « 0/0 unterschrieben » donnerait un compte à une
                              feuille qu'on ne sait même pas peindre. La ligne
                              d'à côté dit alors ce qui manque, et elle seule. */}
                          {d.gabarit
                            ? ` · ${d.unterschrieben}/${d.imApp} ${tt("unterschrieben")}` : ""}
                          {d.gabarit && d.fuerMich.length
                            ? ` · ${d.fuerMich.length} ${tt("zu unterschreiben")}` : ""}
                        </span>
                        {/* Sans gabarit, la feuille ne se peint pas : on le dit
                            ICI, au lieu d'ouvrir un panneau vide. */}
                        {d.gabarit ? null
                          : <em className="sm-leer">
                            {` · ${tt("Für dieses Dokument ist keine Vorlage hinterlegt.")}`}</em>}
                        {typeof onDokument === "function"
                          ? <span className="aktionen-unten sm-akt">
                            <button className={d.fuerMich.length ? "btn-prim" : "btn-ghost"}
                              data-anker="sakra-mappe-dokument-oeffnen"
                              data-dokument={d.id}
                              onClick={() => onDokument(d.id)}>
                              {tt(d.fuerMich.length ? "Öffnen und unterschreiben" : "Öffnen")}
                            </button>
                          </span>
                          : null}
                      </li>))}
                  </ul>
                  : <p className="sm-leer" data-anker="sakra-mappe-dokumente-leer">
                    {tt("Für diese Schicht liegt kein Dokument vor.")}</p>}
              </Abschnitt>
              : <Stumm anker="sakra-mappe-dokumente-stumm" titel="Dokumente" />}

            {/* ⑨ LE MATÉRIEL ATTENDU */}
            {s.material.gemessen
              ? <Abschnitt anker="sakra-mappe-material" titel="Material">
                {/* ⑨a CE QUI EST ATTENDU, LIGNE PAR LIGNE, ET LE GESTE
                    « NICHT ERHALTEN » (§5). Une ligne par équipement : deux
                    équipements manquants font deux tâches chez la
                    Materialverwaltung, pas une. Le bouton n'existe que si
                    l'hôte a câblé la porte. */}
                {s.material.erwartet === null
                  ? <Stumm anker="sakra-mappe-material-erwartet-stumm" titel="Für diese Schicht erwartet" />
                  : (s.material.posten && s.material.posten.length
                    ? <ul className="sm-liste" data-anker="sakra-mappe-material-erwartet">
                      {s.material.posten.map((p, j) => (
                        <li key={(p.artikelId || p.name || "") + "|" + j} data-anker="sakra-mappe-material-posten"
                          data-artikel={p.artikelId || p.name}>
                          <b>{p.name}</b>
                          {p.menge != null
                            ? <span className="sm-sub"> · {p.menge}{p.einheit ? " " + p.einheit : ""}</span>
                            : null}
                          {typeof onNichtErhalten === "function"
                            ? <span className="aktionen-unten sm-akt">
                              <button className="btn-ghost" data-anker="sakra-mappe-material-nicht-erhalten"
                                data-artikel={p.artikelId || p.name}
                                onClick={() => onNichtErhalten({
                                  weekTag: e.weekTag, block: e.block, tag: e.tag,
                                  baustelle: e.baustelle,
                                  artikel: p.name, artikelId: p.artikelId,
                                  menge: p.menge, person: name,
                                  // LA PROPRIÉTÉ VOYAGE AVEC LE GESTE, telle
                                  // que la cellule la porte. `null` = le Zusatz
                                  // n'a pas été lu, et la tâche le dira.
                                  eigentum: s.material.eigentum ? s.material.eigentum.wert : null,
                                  firma: s.material.eigentum ? s.material.eigentum.firma : null,
                                })}>
                                {tt("Nicht erhalten")}</button>
                            </span>
                            : null}
                        </li>))}
                    </ul>
                    : <p data-anker="sakra-mappe-material-erwartet">
                      <em className="sm-leer">{tt("Für diese Schicht ist kein Material eingetragen.")}</em></p>)}
                {/* CE QUE LA CELLULE DIT DE LA PROPRIÉTÉ. « L'app ne suppose
                    pas que Josan doit le fournir » : quand le matériel est
                    d'une Fremdfirma, la Sakra le lit AVANT d'appuyer. */}
                {s.material.eigentum
                  ? <p className="sm-sub" data-anker="sakra-mappe-material-eigentum"
                    data-eigentum={s.material.eigentum.wert}>
                    {tt("Material der Maßnahme")}: {tt(s.material.eigentum.label)}
                    {s.material.eigentum.firma ? ` · ${s.material.eigentum.firma}` : ""}
                  </p>
                  : <Stumm anker="sakra-mappe-material-eigentum-stumm" titel="Material der Maßnahme" />}
                {s.material.beiMir === null
                  ? <Stumm anker="sakra-mappe-material-beimir-stumm" titel="Bei mir" />
                  : <p data-anker="sakra-mappe-material-beimir">
                    {s.material.beiMir.length
                      ? `${s.material.beiMir.length} ${tt("Stück bei dir")}`
                      : <em className="sm-leer">{tt("Du hast kein Material der Firma bei dir.")}</em>}</p>}
                <div className="aktionen-unten sm-akt">
                  <button className="btn-ghost" data-anker="sakra-mappe-material-oeffnen"
                    onClick={() => gehe({ tab: "material" })}>{tt("Zu meinem Material")}</button>
                </div>
              </Abschnitt>
              : <Stumm anker="sakra-mappe-material-stumm" titel="Material" />}

            {/* ⑩ LE FIL DE LA SCHICHT */}
            {s.chat.gemessen
              ? <Abschnitt anker="sakra-mappe-chat" titel="Schicht-Chat">
                <div className="aktionen-unten sm-akt">
                  <button className="btn-prim" data-anker="sakra-mappe-chat-oeffnen"
                    onClick={() => gehe({ tab: "chat", weekTag: e.weekTag, block: e.block, tag: e.tag })}>
                    {tt("Zum Schicht-Chat")}</button>
                </div>
              </Abschnitt>
              : <Stumm anker="sakra-mappe-chat-stumm" titel="Schicht-Chat" />}
            </div>

            {/* CE QUE CET ÉCRAN N'A PAS PU LIRE, NOMMÉ EN UNE LIGNE. Chaque
                section le dit déjà à sa place ; cette rangée est là pour qu'on
                le voie sans faire défiler la page entière. */}
            {stumm.length > 0 &&
              <footer className="sm-stumm-zeile" data-anker="sakra-mappe-stumm-zeile">
                <span>{tt("Nicht gemessen")}:</span>
                {stumm.map((a) => <span key={a} className="sm-stumm-punkt" data-abschnitt={a}>
                  {tt(ABSCHNITT_LABEL[a] || a)}</span>)}
              </footer>}
          </article>
        );
      })}
    </div>
  );
}
