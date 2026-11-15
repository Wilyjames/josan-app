// ============================================================
//  KraftstoffNavigationsListe — « ça doit être bien visible avec un
//  excellent système de navigation » (Inhaber, 30.10.2026).
//
//  CET ÉCRAN NE CALCULE RIEN et NE DESSINE PAS DE TÊTE. La recherche, les
//  chips de filtre, le choix du regroupement et le sélecteur ◀ KW nn ▶
//  viennent de `ModulNavigation` (K1-NAVI) — les quatre modules de l'ordre
//  (Material, Leistungsnachweis, Unterkunft, Kraftstoff) doivent se tenir
//  d'un seul geste, et deux têtes qui se ressemblent presque sont pires
//  qu'une seule. Les données rangées viennent de `navigation.js`. Ce fichier
//  les MONTRE, rien d'autre.
//
//  CE QU'IL AJOUTE, ET QUE LA TÊTE COMMUNE NE PEUT PAS SAVOIR : les quatre
//  compteurs du carburant (offen · freigegeben · abgelehnt · ohne Beleg), en
//  tête et dans chaque groupe. « 12 Anfragen » ne dit pas combien attendent
//  une décision, ni combien d'argent est sorti sans pièce.
//
//  UNE LIGNE RESTE LISIBLE DANS N'IMPORTE QUEL REGROUPEMENT, et porte ce que
//  son groupe ne dit pas : groupée par chantier elle nomme l'homme, groupée
//  par homme ou par véhicule elle nomme le chantier. Répéter le titre du
//  groupe sur chaque ligne occuperait la place la plus lisible pour n'y rien
//  apprendre.
//
//  « OHNE BELEG » SE VOIT SUR LA LIGNE, à côté du statut et non à sa place :
//  c'est de l'argent sorti dont la pièce manque. Même marque et même mot que
//  chez le Mitarbeiter (`MeineAnfragen`) — un même fait ne se nomme pas de
//  deux façons selon l'écran.
//
//  NON LU NE S'AFFICHE PAS EN ZÉRO (clause 305) : tant que la liste n'est
//  pas revenue du dépôt, l'écran dit qu'il charge.
// ============================================================
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { statusInfo, periodenLabel } from "../logic.js";
import { NAV_LAGEN, GRUPPEN_WAHL } from "../navigation.js";
import ModulNavigation, { ModulGruppe } from "../../gemeinsam/ModulNavigation.jsx";
// ORDRE K4, point 5 : les adresses de chantier se LISENT au carnet central
// (K1-UNTERKUNFT-ADRESSEN). Aucune seconde source ici, et aucune distance
// recalculée — les km restent ceux du dossier (`kmDerAnfrage`).
import { baustellenAdresse } from "../../../lib/baustellen-adresse.js";

/** Ce que la recherche promet de trouver — les mots de l'ordre, dans l'ordre. */
export const SUCH_PLATZHALTER = "Kennzeichen, Person, Baustelle, Tankstelle, Betrag suchen";

const EINHEIT = ["Anfrage", "Anfragen"];

/** Le titre d'une ligne : ce que son GROUPE ne dit pas déjà. */
function zeilenTitel(z, achse) {
  if (z.besonderheit) return "⭐ " + tt("Besonderheit");
  if (achse === "baustelle") return "👤 " + (z.person || tt("Ohne Namen"));
  return "🛠 " + (z.baustelle || tt("Schicht"));
}

/** Ce qui descend sur la ligne du dessous : tout le reste, et jamais ce qui
 *  vient d'être mis en titre — rien n'est retiré, la PLACE change.
 *
 *  LE NOM NE DOIT TOMBER NULLE PART. Une Besonderheit porte « Besonderheit »
 *  en titre, sur les trois axes : la règle « le titre nomme l'homme quand on
 *  groupe par chantier » ne s'y applique donc pas, et l'homme disparaissait
 *  alors des deux places à la fois. Mesuré à l'écran : six remboursements de
 *  suite, dans la page où l'on décide de l'argent, sans un seul nom. La
 *  personne descend ici dès que le titre ne l'a pas prise. */
function zeilenZusatz(z, achse) {
  const titelHatPerson = achse === "baustelle" && !z.besonderheit;
  const teile = titelHatPerson ? [z.baustelle] : [z.person || tt("Ohne Namen")];
  // Groupée par chantier, une Besonderheit n'a pas de chantier à montrer —
  // mais elle a un motif, et c'est lui qui explique la course.
  if (z.besonderheit && z.besonderheitGrund) teile.push("„" + z.besonderheitGrund + "“");
  teile.push(z.kennzeichen || (z.fahrzeugTyp === "bus" ? tt("Bus") : z.fahrzeugId ? tt("Fahrzeug") : null));
  teile.push(z.tankstelle || null);
  teile.push(z.kw ? periodenLabel(z.kw, "woche") : null);
  return teile.filter(Boolean).join(" · ");
}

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

/** Les quatre compteurs du carburant, dans les mots de la maison. */
function Zaehler({ z }) {
  if (!z) return null;
  return (
    <div className="kf-zahlen">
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

export default function KraftstoffNavigationsListe({ nav, daten, buch = null }) {
  if (!daten || !daten.gelesen)
    return <div className="kf-lt"><div className="leer">⛽ {tt("Kraftstoff wird geladen …")}</div></div>;
  return (
    <div className="kf-lt">
      <ModulNavigation nav={nav}
        suche={SUCH_PLATZHALTER}
        filter={daten.filterChips}
        gruppen={GRUPPEN_WAHL}
        kw
        zaehler={{ treffer: daten.zaehler.gesamt, gesamt: daten.gesamtZaehler.gesamt, einheit: EINHEIT }}
        /* La tête commune ne montre ce mot QUE si rien ne passe, et elle
           ajoute d'elle-même « Suche oder Filter schließen alles aus » quand
           c'est le filtre. Les deux vides ne se disent donc pas pareil. */
        leer={daten.gefiltert ? "Keine Anfrage in dieser Auswahl." : "Keine Kraftstoff-Anfragen."} />
      <Zaehler z={daten.zaehler} />
      {daten.gruppen.map((g) => {
        // L'adresse n'a de sens que sur l'axe CHANTIER : un groupe « GG-JS 305 »
        // ou « Mitarbeiter 90 » n'en a pas, et en coller une serait un mensonge.
        // Groupé par chantier, elle dit d'où à où va le trajet — sans elle,
        // « 165,8 km » ne se juge pas.
        const adr = daten.achse === "baustelle" && !g.ohne && buch
          ? baustellenAdresse(buch, g.label) : "";
        return (
        <ModulGruppe key={g.schluessel} schluessel={g.schluessel}
          titel={adr ? `${g.label} — ${adr}` : g.label}
          anzahl={g.anzahl} einheit={EINHEIT}>
          <Zaehler z={g.zaehler} />
          <div className="kf-liste">
            {g.eintraege.map((z) => <NavZeile key={z.id} z={z} achse={daten.achse} />)}
          </div>
        </ModulGruppe>);
      })}
    </div>
  );
}
