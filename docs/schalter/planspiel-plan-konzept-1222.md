# planspiel:plan_konzept_1222 — Planspiel : la scène du concept (Kette der Stunde, Bedingungen, Regelkreis), refonte du 22.12.2026

**Clé** : `read_from["planspiel:plan_konzept_1222"] = "an"` — **livrée AUS** (absente). Clé COMMUNE à toutes les fenêtres de la refonte
(docs/plan-1217/compte2/CONTRAT-PLAN-1222.md). Lue par le client seulement : `src/modules/planspiel1215/host/plan1222/tor.js`
(`planKonzeptAn`, `planAnlegen`), appelée par `host/spaet.js` (branchement unique).

**Retour / Rückweg** : « aus » ou absente → `planAnlegen` rend `app` tel quel, aucun module chargé, la ville d'hier à l'octet.
Retrait complet : supprimer `host/plan1222/` et rendre à `spaet.js` `datenLaden1(app, profil, …)` (commenté « PLAN 22.12 »).

**Pourquoi** : ordre du Chef (22.12) : « Le Planspiel doit être retravaillé en détail, adapté au concept. Tout le concept doit entrer
dedans. » Référence : docs/planspiel-1215/konzept/1-KONZEPT.md §2 (plan A), §4, §11.

## Ce que fait la clé AN

La ville reste telle qu'elle est (règle du Chef, 22.12) ; les morceaux s'ajoutent dans ses panneaux, fiches et pastilles (`plan1222/stadt.js`). Le plan du concept, réparti dans la ville :
- au centre la **Kette der Stunde** (7 Glieder) : la largeur suit les heures, les pertes et l'Engpass sont dessinés ;
- dessous les **8 Bedingungen** qui l'alimentent, au-dessus le **Regelkreis** (Soll, Σ, Regler, Stellglieder, Störungen, Vorausschau, Beobachter) ;
- en tête 4 tuiles ; bascule Netz / Abhängigkeiten ; zoom Unternehmen → Projekt → Profil → Schicht.
Chaque morceau s'inscrit par `plan1222/register.js`. Une lecture absente se dit « nicht gelesen », jamais 0. Rien n'est écrit.

## Morceaux
- `design/` (C2-PLAN-DESIGN) : jetons, composants communs, reprise de la feuille. FORME SEULEMENT : aucune donnée, aucune lecture,
  aucune écriture. AN : une feuille `<style id="ps1215-plan1222-design">` posée en dernier dans `<head>` ; AUS : elle n'existe pas.
- `ablaeufe/` (C2-PLAN-ABLAEUFE) : les 53 Abläufe comme trajets entre fonctions, chaque Vorgang en cours sur son étape (porteur du jour,
  Frist, motif de blocage nommé), son retard en heures à son Glied ou sa Bedingung, la comparaison au modèle, les 10 Ketten et les
  liens startet / meldet / ergänzt. Deux lectures de plus, en lecture seule : `netz_messung` (Leitung) et `state:ketten`. Rien n'est écrit.
- `profile/` (C2-PLAN-PROFILE) : DANS les panneaux de la ville d'aujourd'hui (« Mein Platz », fiches prof.*, fn.*, mod.*, kat.*), rien n'y est retiré :
  un Regelkreis dessiné pour chacun des 15 profils (Soll, Abweichung, Maßnahme, Ist, Störung ; ce qu'il attend des autres ; trois mesures au plus,
  « Übernehmen » par `hand/`), ouvert sur « Mein Platz » du profil connecté à la première ouverture ; la ville garde les mots Regelkreis, Soll et Engpass ; les 17 Funktionen du Netz, les 73 modules, les 1535 lignes
  du catalogue, la charge de chaque profil, les anciens chemins de distribution. Rien n'est écrit ici : seule `hand/` écrit, après un Ja ; une absence jouée reste une copie.
  En plus des lectures de la ville, à l'ouverture de l'onglet « Funktionen » et pour la Leitung seulement : `tagesbericht_vertretungsplan`,
  `tagesbericht_stamm_lesen`, `tagesbericht_konten_namen` (lectures existantes ; noms seulement avec le droit de la ville).
  « Im Planspiel zeigen » sous la bande Zwilling de chaque écran (`etape5/ZwillingModulBand.jsx`, `PlanspielTor.jsx`) ouvre le bâtiment de ce module ;
  une relecture ne referme plus la fiche ouverte (`neuMalen.js`). AUS : ni lien, ni changement.
- `hand/` (C2-UEBERNEHMEN) : « Übernehmen », la seule main qui écrit. Elle appelle les gestes existants de l'app (droits, règles et
  Verlauf de la personne connectée), après une liste et un Ja. AUS : `handFensterMelden` ne garde rien, aucun module n'est chargé.

## Empfehlung

**Empfehlung: an** — quand les morceaux de la refonte sont fusionnés (recette C2-PLAN-ABNAHME).
