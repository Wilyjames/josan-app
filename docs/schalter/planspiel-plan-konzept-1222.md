# planspiel:plan_konzept_1222 — Planspiel : la scène du concept (Kette der Stunde, Bedingungen, Regelkreis), refonte du 22.12.2026

**Clé** : `read_from["planspiel:plan_konzept_1222"] = "an"` — **livrée AUS** (absente). Clé COMMUNE à toutes les fenêtres de la refonte
(docs/plan-1217/compte2/CONTRAT-PLAN-1222.md). Lue par le client seulement : `src/modules/planspiel1215/host/plan1222/tor.js`
(`planKonzeptAn`, `planAnlegen`), appelée par `host/spaet.js` (branchement unique).

**Retour / Rückweg** : « aus » ou absente → `planAnlegen` rend `app` tel quel, aucun module chargé, la ville d'hier à l'octet.
Retrait complet : supprimer `host/plan1222/` et rendre à `spaet.js` `datenLaden1(app, profil, …)` (commenté « PLAN 22.12 »).

**Pourquoi** : ordre du Chef (22.12) : « Le Planspiel doit être retravaillé en détail, adapté au concept. Tout le concept doit entrer
dedans. » Référence : docs/planspiel-1215/konzept/1-KONZEPT.md §2 (plan A), §4, §11.

## Ce que fait la clé AN

La carte de la ville est remplacée par la scène du concept ; les fiches, les questions, la recherche et les intérieurs restent.
- au centre la **Kette der Stunde** (7 Glieder) : la largeur suit les heures, les pertes et l'Engpass sont dessinés ;
- dessous les **8 Bedingungen** qui l'alimentent, au-dessus le **Regelkreis** (Soll, Σ, Regler, Stellglieder, Störungen, Vorausschau, Beobachter) ;
- en tête 4 tuiles ; bascule Netz / Abhängigkeiten ; zoom Unternehmen → Projekt → Profil → Schicht.
Chaque morceau s'inscrit par `plan1222/register.js`. Une lecture absente se dit « nicht gelesen », jamais 0. Rien n'est écrit.

## Morceaux
- `design/` (C2-PLAN-DESIGN) : jetons, composants communs, reprise de la feuille. FORME SEULEMENT : aucune donnée, aucune lecture,
  aucune écriture. AN : une feuille `<style id="ps1215-plan1222-design">` posée en dernier dans `<head>` ; AUS : elle n'existe pas.
- `hand/` (C2-UEBERNEHMEN) : « Übernehmen », la seule main qui écrit. Elle appelle les gestes existants de l'app (droits, règles et
  Verlauf de la personne connectée), après une liste et un Ja. AUS : `handFensterMelden` ne garde rien, aucun module n'est chargé.

## Empfehlung

**Empfehlung: an** — quand les morceaux de la refonte sont fusionnés (recette C2-PLAN-ABNAHME).

## Design (c2/plan-design-1222)

**Clé** : `read_from["planspiel:plan_konzept_1222"] = "an"` — **livrée AUS** (absente). UNE clé pour tous les morceaux de
`src/modules/planspiel1215/host/plan1222/<morceau>/` (contrat : docs/plan-1217/compte2/CONTRAT-PLAN-1222.md, sur le bus).

**Retour / Rückweg** : « aus » ou absente → aucun morceau ne se pose, la ville d'avant à l'octet. Retrait complet : supprimer
`host/plan1222/` et le branchement de `host/spaet.js`.

**Empfehlung** : an, quand tous les morceaux du contrat sont posés et contrôlés.

## Morceaux
- `design/` (C2-PLAN-DESIGN) : jetons, composants communs, reprise de la feuille. FORME SEULEMENT : aucune donnée, aucune lecture,
  aucune écriture. AN : une feuille `<style id="ps1215-plan1222-design">` posée en dernier dans `<head>` ; AUS : elle n'existe pas.

## Einstellen (c2/plan-einstellen-1222)
AN : die Frage « Einstellen » zeigt zuerst « Was willst du verbessern? », « Wer vertritt wen », « Was der Zwilling darf », « Hat es gewirkt » ;
der Reiter « Einstellen » einer Fiche zeigt zuerst höchstens drei Regler dieses Ortes. Die bisherigen Einstellungen bleiben darunter, eingeklappt.
Werte, Rechte und Speichern kommen aus plan1222/regler (nur die vorhandenen Funktionen der App). Vier Lesungen mehr, erst wenn jemand Einstellen öffnet. Was noch nicht gerechnet wird, heißt « Wirkung nicht berechenbar ». AUS : nichts geladen, nichts gesetzt.
Code : `host/einstellen/einfach1222/`, Anschluss in `host/plan1222/tor.js`. Lohn ist nur sichtbar.

## « Wenn? » : Übernehmen und Regler (c2/planspiel-wenn-eins-p3-1222)
Wirkt nur, wenn auch `planspiel:wenn_eins_1222` AN ist (je Möglichkeit: dazu `planspiel:wenn_eins_optionen_1222`).
AN : unter jedem Ergebnis steht « Übernehmen ». Die Karte zeigt die Schritte, das Ja und Rückgängig (alles aus `hand/`). Direkt gehen : Ersatz bei eingetragener
Abwesenheit, Fahrzeug an eine Person mit gültigem Führerschein, freies Bett, Plan senden. Alles andere geht als Aufgabe an Einsatzleitung, Fuhrpark oder Unterkunft ;
Namen stehen nur in der Aufgabe der Einsatzleitung. Ein Tausch ohne eingetragene Abwesenheit wird direkt möglich, sobald `hand/` die Aktion `plan.besetzen` kennt.
Darunter stehen die Regler des betroffenen Ortes (höchstens zwei Orte). AUS : `WennEinsHand1222.jsx` wird nie geladen, « Wenn? » bleibt wie vorher.
Code : `host/wennEinsHand1222.js`, `host/WennEinsHand1222.jsx`, Anschluss in `host/wennSimulation1221.js`.
