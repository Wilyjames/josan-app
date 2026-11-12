# Josan Cockpit — Roadmap / Travail à faire

_Version du 2026-07-15 · branche `kasten-redesign` · la prod n'est pas touchée tant qu'une phase n'est pas validée en local._

## Principe directeur

**L'app devient la SOURCE UNIQUE du planning.** Excel n'est plus la source → il devient un **export propre au format Baukasten**.
Fil rouge de tout le cockpit : **la A-Nummer** relie **Plan → Lohn (coût) → Rechnung (revenu) → Marge**.
Règle d'or : l'app **propose** (Vorschlag), l'humain **coche/valide** (LN · RE · LO · attribution). Jamais l'app ne décide seule.

## Légende
🔴 **P1** — dès le début · 🟡 **P2** — juste après · ⚪ **Backlog** — plus tard · ✅ existe déjà (à améliorer, pas à recréer)

---

## Phase 1 — Wochenboard Kalender (la nouvelle vue plan)
- 🔴 Board calendrier léger (direction **D · Kalender**) : 7 jours Mo–So d'un coup, un Kasten par Schicht, week-end atténué, « heute » discret.
- 🔴 **Multi-jours** : un seul Kasten barré sur plusieurs colonnes.
- 🔴 Clic sur un Kasten → **éditeur détaillé « dessiné »** (nom, Kunde, A-Nr., Uhrzeit, équipe avec Funktion / Gemeldet als / Abgerechnet als / 🚗 Auto, Treffpunkt, Ansprechpartner, Material, statut, LN/RE/LO). ✅ logique d'édition déjà présente (`PlanEdit`).
- 🔴 **bestätigen par Kasten** (two-way : app MA + Dispo), visible en vert sur le board. ✅ base `conf` présente.
- 🔴 **Blocage Qualifikation** : cert/Prüfung expiré → le MA n'est **plus programmable** sur la Funktion concernée (blocage dur). ✅ `qualis` + alerte présents → à durcir.
- 🔴 **ArbZG-Check** à la planification : 11 h de Ruhezeit entre deux Schichten, max 10 h/jour, Pausen — avertissement/blocage (même mécanisme que le blocage cert).
- ⚪ Responsive mobile : un jour à la fois (glisser) sur téléphone.

## Phase 2 — Boucle argent (Ausgaben · factures · marge)
- 🔴 **Ausgaben par Baustelle / A-Nummer** (types déjà là : Schulung, Verpflegung, PSA, Unterkunft, Versicherung…) + **Belege** (justificatifs). ✅ `FIN_DEF.ausgaben` présent.
- 🔴 **Import Rechnungsausgang** (`…storno_Tracker.xlsx`) → **Vorschlag d'attribution facture → Baustelle** par A-Nummer/Kunde/période. ✅ moteur d'appariement par A-Nummer présent (Register).
- 🔴 Vorschlag **modifiable à la main** + **répartition d'une facture sur plusieurs Kästen** (Leistungszeitraum décalé).
- 🔴 **Détecteur « gearbeitet, aber nicht berechnet »** (Vorschlag) : chantier tourné, aucune facture → à facturer.
- 🔴 **Marge par Baustelle / Kunde / mois** = Rechnung − Lohn − Kraftstoff − Ausgaben.
- 🟡 **Leistungsnachweis signé sur place** (n°1) : le responsable DB signe à l'écran en fin de poste → PDF horodaté « prüffähig » rattaché à la Baustelle + A-Nummer → coche LN auto. Preuve incontestable pour la facturation.
- 🟡 **Cashflow / Liquiditäts-Prognose** : rentrées (Fälligkeit) vs sorties (Lohn planifié + Ausgaben) sur 4–12 semaines. Avantage unique de Josan.
- ⚪ Zahlungsabgleich bancaire (import CAMT.053 → pointe par A-Nummer) · Mahnwesen à plusieurs niveaux.

## Phase 3 — Lohn & paie
- 🔴 **Fiche de paie auto par MA** (schrittweise) : historique des Schichten avec Uhrzeit + **détail du calcul** (base + Zuschläge Nacht/So/Feiertag). ✅ moteur `lohnVoll` + `rateFor` + Zuschläge présents.
- 🟡 **Monatsabschluss** : checklist « prêt à payer ? » par MA (LN manquant, Schicht non confirmée) → verrouillage du mois.
- 🔴 **Export DATEV — Lohn (LODAS) + Buchungsstapel SKR03/04**, mapping des Lohnarten (une ligne par rubrique/MA), **fichier propre et bien formaté** livrable au Steuerberater/Lohnbüro. Fin de la double saisie.
- ⚪ Découpage SFN steuerfrei/steuerpflichtig (§3b EStG).

## Phase 4 — Documents prestige & communication
- 🔴 **Template Josan unifié** (navy + or, logo, en-tête/pied) pour **tous** les exports/Berichte.
- 🔴 PDF : **fiche de paie**, Einsatzplan, Wochen-/Monatsbericht, Offene-Posten — tous très beaux.
- 🔴 **Export Excel Baukasten via ExcelJS** (garde couleurs/bordures/mise en forme — remplace SheetJS).
- 🔴 **WhatsApp** embelli + **automatisé** (message par MA, envoi groupé, suivi statut gesendet → bestätigt). ✅ `WhatsAppExport` présent.
- 🟡 **Bericht MA mensuel PDF** (mes Schichten, heures, gains estimés, Urlaubskonto).

## Phase 5 — Urlaub · rôles · app Mitarbeiter
- 🔴 **Urlaub par MA**, **éditable par la Dispo**, le MA voit son vrai chiffre. **Resturlaub verfällt le 31.03.** de l'année suivante (Übertrag). ✅ Konto/Resturlaub présent (par année civile) → à faire évoluer.
- 🔴 **Qualifikationen** : upload par le MA **ou** dates saisies par la Dispo (le blocage dur est en Phase 1).
- 🔴 **App Mitarbeiter — piliers 1-5** (PAS d'Ist-Zeiten) :
  1. **Mein Einsatz** : prochain chantier, Navigation 1 clic, **Fahrgemeinschaft** (qui conduit qui, via 🚗 Auto), PSA, bestätigen, « ich kann nicht ».
  2. **Mein Lohn** en direct (détail Zuschläge).
  3. **Nachweise** : upload LN / Tankbeleg / AU → coche LN côté Dispo.
  4. **Konto / Urlaub**.
  5. **Meine Qualifikationen** (+ alerte d'expiration).
- 🔴 **Chaque Abteilung repensée** autour du board et poussée à fond : Administrator · Geschäftsführung · Controlling · Lohnbuchhaltung · Fuhrpark · Materialwirtschaft · LN-Management.
- 🟡 **Wochenbilanz** : parité complète avec l'Excel (à dumper) + version interactive/filtrable. ✅ `Bilanz` 9 blocs présent.
- 🟡 **Kraftstoff** amélioré : **Fahrgemeinschaft** (1 trajet/voiture pour N passagers), pas 1/personne.
- 🟡 **Push-Benachrichtigungen (PWA)** : « plan dispo », « merci de confirmer », « LN manquant », « cert expire bientôt ».

## Phase 6 — Sécurité SiPo & différenciateurs (benchmark eassy / ElBa)
- 🟡 **Checklisten + Vorfall-/Beinaheunfall-Meldung** (montage ATWS/BÜP, PSA, incident avec photo) — doc de sécurité auditable.
- 🟡 **Sicherungsanweisung/Einweisung par Kasten + acquittement horodaté** du SiPo avant le poste (preuve EBA).
- 🟡 **Alleinarbeiterschutz** : bouton **Notruf** + Lebendmeldung/Totmann + GPS (travailleurs isolés, norme DGUV).
- ⚪ **QR-Material ATWS/SAS + Prüffristen** : appareil au contrôle expiré → non déployable (même logique que les certs).
- ⚪ Sicherungstagebuch digital · Schichttausch + offene Schichten · GoBD/Audit-Trail · X-Rechnung/ZUGFeRD.

---

## ⚪ Backlog / à reconsidérer
- **Ist-Zeiten (check-in/out GPS)** — écarté à la demande de le propriétaire. ⚠️ Mais **n°1 du marché** et **obligatoire via ElBa (DB InfraGO, depuis 07/2025)** + Arbeitszeiterfassung légale → **à reconsidérer**.
- Zahlungsabgleich bancaire · SEPA-Export (pain.001) · Mahnwesen · X-Rechnung · Onboarding-Workflow · Arbeitszeitkonto (dépend des Ist-Zeiten).

## Concurrents identifiés (marché niche)
**eassy** (ERP Bahnsicherung) · **ElBa** (Befähigungsausweis DB InfraGO, obligatoire) · **disponic** · **SiPla Workflow** · apps Alleinarbeiterschutz (AidComm, Senionex…).
