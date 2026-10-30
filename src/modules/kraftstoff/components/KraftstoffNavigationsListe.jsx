// ============================================================
//  KraftstoffNavigationsListe — « ça doit être bien visible avec un
//  excellent système de navigation » (Inhaber, 30.10.2026).
//
//  CET ÉCRAN NE CALCULE RIEN. Il reçoit ce que `navigation.js` a rangé
//  (compteurs, groupes, lignes) et le MONTRE. Un écran qui refait le compte
//  finit par afficher un autre chiffre que celui du module.
//
//  LA BARRE DE RECHERCHE ET LES CHIPS N'APPARTIENNENT PAS À CE FICHIER.
//  Elles viennent de la composante commune `ModulNavigation` (K1-NAVI), pour
//  que les quatre modules de l'ordre — Material, Leistungsnachweis,
//  Unterkunft, Kraftstoff — se tiennent d'un seul geste. Cet écran lui
//  réserve sa place (`kopf`) et n'en fabrique pas une seconde : deux barres
//  qui se ressemblent presque sont pires qu'une seule.
//
//  UNE LIGNE RESTE LISIBLE DANS N'IMPORTE QUEL REGROUPEMENT. Qui, quel
//  véhicule, quel chantier, quelle station, combien — les cinq, toujours.
//  Grouper par véhicule en cachant l'homme obligerait à ouvrir chaque carte
//  pour savoir de qui l'on parle, et la navigation ne ferait que déplacer le
//  travail.
//
//  « OHNE BELEG » SE VOIT SUR LA LIGNE, à côté du statut et non à sa place :
//  c'est de l'argent sorti dont la pièce manque. Même marque et même mot que
//  chez le Mitarbeiter (`MeineAnfragen`) — un même fait ne se nomme pas de
//  deux façons selon l'écran.
//
//  LE VIDE DIT LEQUEL. « Rien du tout » et « rien qui corresponde » ne se
//  disent pas avec le même mot : le second se répare en effaçant un filtre,
//  et l'homme doit pouvoir le deviner sans chercher.
//
//  NON LU NE S'AFFICHE PAS EN ZÉRO (clause 305) : tant que la liste n'est
//  pas revenue du dépôt, l'écran dit qu'il charge.
// ============================================================
import { tt } from "../../../i18n.js";
import { euro, clean } from "../../../lib/format.js";
import { statusInfo, periodenLabel } from "../logic.js";
import { NAV_LAGEN, GRUPPIER_ACHSEN } from "../navigation.js";
// Clause 459 : plus une seule liste de choix NATIVE dans l'app.
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

/** Le mot allemand de chaque axe. Les trois sont offerts — « wahlweise »
 *  veut dire que l'homme choisit, pas que trois écrans existent. */
const ACHSEN_WORT = { baustelle: "Baustelle", fahrzeug: "Fahrzeug", person: "Person" };

/** Le titre d'une ligne : ce que son GROUPE ne dit pas déjà. Groupée par
 *  chantier, la ligne nomme l'homme ; groupée par homme ou par véhicule, elle
 *  nomme le chantier. Répéter le titre du groupe sur chaque ligne occupe la
 *  place la plus lisible pour n'y rien apprendre. */
function zeilenTitel(z, achse) {
  if (z.besonderheit) return "⭐ " + tt("Besonderheit");
  if (achse === "baustelle") return "👤 " + (z.person || tt("Ohne Namen"));
  return "🛠 " + (z.baustelle || tt("Schicht"));
}

/** Ce qui descend sur la ligne du dessous : tout le reste, dans l'ordre, et
 *  jamais ce qui vient d'être mis en titre — rien n'est retiré, la PLACE
 *  change. */
function zeilenZusatz(z, achse) {
  const teile = achse === "baustelle" ? [z.baustelle] : [z.person || tt("Ohne Namen")];
  teile.push(z.kennzeichen || (z.fahrzeugTyp === "bus" ? tt("Bus") : z.fahrzeugId ? tt("Fahrzeug") : null));
  teile.push(z.tankstelle || null);
  teile.push(z.kw ? periodenLabel(z.kw, "woche") : null);
  return teile.filter(Boolean).join(" · ");
}

/** La ligne de la navigation : compacte, mais complète sur les trois axes. */
function NavZeile({ z, achse }) {
  const st = statusInfo(z.status);
  return (
    <div className={"kf-item " + st.farbe} data-anker="kraftstoff.navi-zeile" data-id={z.id}>
      <div className="kf-item-h">
        <b className="kf-item-t">{zeilenTitel(z, achse)}</b>
        {/* La CLASSE (st.farbe) ne distingue pas tous les statuts entre eux ;
            `data-status` porte la clé de `statusInfo`, jamais le mot traduit. */}
        <span className={"kf-chip " + st.farbe} data-status={st.key}>{tt(st.label)}</span>
        {z.ohneBeleg && <span className="kf-chip rot">🧾 {tt("Tankbeleg fehlt")}</span>}
        <span className="kf-item-d">{z.iso ? z.iso.split("-").reverse().join(".") : "—"}</span>
      </div>
      <div className="kf-item-g">{zeilenZusatz(z, achse)}</div>
      <div className="kf-item-z">
        {/* Les Wege : d'eux sort le montant (km × Verbrauch/100 × Preis, plus
            la Weg-Toleranz). Sans eux, on ne peut pas lire pourquoi une
            demande coûte 24,87 € et sa voisine 13,00 €. */}
        {z.km != null && <span>≈ {String(z.km).replace(".", ",")} km</span>}
        {z.betragFreigegeben != null
          ? <span className="kf-frei">✓ {tt("Freigegeben")}: <b>{euro(z.betragFreigegeben)}</b></span>
          : z.betragVorschlag != null
            ? <span>{tt("Vorschlag")}: <b>{euro(z.betragVorschlag)}</b></span>
            : <span className="leer">{tt("Betrag offen")}</span>}
      </div>
    </div>
  );
}

/** Le compteur d'un groupe ou de la file entière, en mots de la maison. */
function Zaehler({ z, titel = null }) {
  if (!z) return null;
  return (
    <div className="kf-zahlen">
      {titel && <span className="kf-item-g">{titel}</span>}
      {NAV_LAGEN.map((l) => {
        const n = l.key === "ohne_beleg" ? z.ohneBeleg
          : l.key === "offen" ? z.offen
            : l.key === "freigegeben" ? z.freigegeben : z.abgelehnt;
        // Un compteur à zéro se dit quand même : « 0 offen » est une réponse,
        // et son absence se lit comme une colonne oubliée. Mais il reste GRIS :
        // la couleur annonce un fait, et zéro n'en est pas un.
        return <span key={l.key} className={"kf-chip " + (n > 0 ? l.farbe : "grau")}
          data-lage={l.key}>{n} {tt(l.label)}</span>;
      })}
    </div>
  );
}

export default function KraftstoffNavigationsListe({ nav, kopf = null, onAchse = null }) {
  // L'écran n'a PAS de mémoire : l'axe courant et son changement viennent de
  // l'appelant. `useModulNavigation` (K1-NAVI) tiendra cet état avec les
  // autres — un second endroit qui s'en souvient finirait par se contredire.
  const achsenWahl = onAchse ? (
    <label className="kf-item-g" data-anker="kraftstoff.navi-achse">
      {tt("Gruppieren nach")}{" "}
      <JosanWahl value={nav && nav.achse ? nav.achse : "baustelle"}
        onChange={(e) => onAchse(e.target.value)}>
        {GRUPPIER_ACHSEN.map((a) => <option key={a} value={a}>{tt(ACHSEN_WORT[a])}</option>)}
      </JosanWahl>
    </label>
  ) : null;
  if (!nav || !nav.gelesen)
    return (
      <div className="kf-lt">
        {kopf}
        <div className="leer">⛽ {tt("Kraftstoff wird geladen …")}</div>
      </div>
    );
  return (
    <div className="kf-lt">
      {kopf}
      {achsenWahl}
      <Zaehler z={nav.zaehler} />
      {/* La fenêtre cache une partie de la file : « 3 von 7 » se lit, « 3 »
          tout seul ne se lit pas. */}
      {nav.gesamtZaehler && nav.zaehler && nav.zaehler.gesamt !== nav.gesamtZaehler.gesamt &&
        <div className="kf-item-g">
          {nav.zaehler.gesamt} {tt("von")} {nav.gesamtZaehler.gesamt} {tt("Anfragen im Zeitraum")}
        </div>}
      {nav.leer
        ? <div className="leer">
            {nav.gefiltert
              ? "🔍 " + tt("Nichts gefunden — Suche oder Filter zurücknehmen.")
              : "⛽ " + tt("Keine Kraftstoff-Anfragen.")}
          </div>
        : <div className="kf-liste">
            {nav.gruppen.map((g) => (
              <div key={g.key} className="kf-item" data-anker="kraftstoff.navi-gruppe" data-gruppe={g.key}>
                <div className="kf-item-h">
                  <b className="kf-item-n">{g.ohneWert ? "○" : "▸"}</b>
                  <b className="kf-item-t">{clean(g.label) || tt("Ohne Zuordnung")}</b>
                  <span className="grp-badge">{g.zaehler.gesamt}</span>
                </div>
                <Zaehler z={g.zaehler} />
                <div className="kf-liste">
                  {g.zeilen.map((z) => <NavZeile key={z.id} z={z} achse={nav.achse} />)}
                </div>
              </div>
            ))}
          </div>}
    </div>
  );
}
