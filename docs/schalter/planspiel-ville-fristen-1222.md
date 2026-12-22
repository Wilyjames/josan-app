# planspiel:ville_fristen_1222 — Planspiel : ce qui expire, dans la ville (compte 4, K11, 22.12.2026)

**Clé** : `read_from["planspiel:ville_fristen_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/plan1222/ville-fristen/schalter.js` (`villeFristenAn`), appelée par `host/plan1222/compte4/lots/ville-fristen.js`
(branchement commun du compte 4) et par `host/plan1222/hand/fenster.js` (la main « Übernehmen » sert aussi avec cette clé seule).

**Standardwerte** : clé absente = AUS. Annahmen de calcul (sur l'appareil seulement) : Freigabe 0 Min., Vorbereitung 30 Min.
(l'exemple du concept 8.4), Fahrt non lue = non déduite et dit, Reserve 0 Min.

**Retour / Rückweg** : « aus » ou absente → `compte4Anlegen` rend `app` tel quel, aucun morceau n'est chargé, la ville et ses
panneaux rendent ce qu'ils rendaient hier. Rien à défaire en base : ce paquet n'a ni table ni migration.

**Migration** : aucune. Les quatre états utilisent la table existante `v2_signal_marken` (`concept:v2_signal_zustaende_1218` ; AUS : « nicht gelesen »).

**Dépend de** : `planspiel:baustellen_1218` (les maisons), `concept:v2_echte_daten_1217` (Abwesenheiten et Nachweise déposés).
Aucune des deux : ce qui n'est pas lu est écrit « nicht gelesen ».

## Ce que fait la clé AN

- **Überblick** : « Was abläuft » en tête : chaque solution encore ouverte (Ersatz, Zusage, Bett, Vertrag, Kündigungsfrist,
  Nachweis, TÜV) avec « Entscheiden bis » et, à part, « Losgehen bis » et la Abfahrt ; le temps qui reste ; ce qui arrive après.
- **Fiche d'une Baustelle** : les mêmes options, pour cette Baustelle.
- **Maisons** : l'heure limite au pied de la maison quand une option se perd dans les 24 heures (pas dans la vue entière).
- **Bescheide (12.3)** : « Neu seit deinem letzten Blick » (une limite, une personne ou un responsable changé est dit à part, le
  reste est regroupé ; mémoire sur l'appareil, empreintes sans nom) ; « Bescheid geben » pose une Aufgabe de l'app avec sa Frist ;
  gelesen, übernommen, ausgeführt et Ergebnis geprüft restent quatre états ; un Bescheid devenu inutile se retire d'un geste ; une
  réponse sur un ancien état est dite sans fermer la demande. Les alertes prioritaires gardent leur voie, elles n'entrent pas ici.
- **« Übernehmen » (14.3, 16.8, G.15)** : tout est relu juste avant, les droits au serveur aussi. Un véhicule que
  le Fuhrpark refuserait (Führerschein, TÜV, deuxième véhicule) est dit avant le Ja. Rien changé ou simple libellé : le Ja tient. Sinon
  rien ne part : la carte montre vorher → jetzt, demande un nouveau Ja pour ce pas seulement, garde les autres, fait attendre les
  pas qui en dépendent et cherche une autre solution si le véhicule, le lit, la place ou la personne est pris.
  Avant d'écrire ou de défaire un Ersatz ou une Einplanung, la semaine relue est posée dans la fenêtre : l'enregistrement de l'app ne
  défait plus ce qu'un collègue vient de changer. Une saisie pas encore partie n'est jamais recouverte : on attend, puis on refuse.
- **Droits de voir** : lits, véhicules et Nachweise ne sont montrés qu'aux profils qui ont ces écrans dans l'app (`ansicht.…`,
  role_permissions) ; sinon la liste le dit. « … öffnen » mène au premier écran que le profil a, sinon pas de bouton.
- Les gestes sont ceux de l'app (`plan1222/hand/`, « Übernehmen »). La liste elle-même n'écrit rien.

## Empfehlung

**Empfehlung: an** — lecture seule jusqu'au « Ja » ; les gestes passent par les chemins et les droits existants.
