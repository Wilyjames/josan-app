---
name: unterweisung-invisible-au-mitarbeiter
description: "Un Mitarbeiter ne voit nulle part sa propre Sicherheitsunterweisung ; la montrer exige une fonction serveur étroite, jamais le magasin state:verwaltung côté client"
metadata: 
  node_type: memory
  type: project
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-12T19:20:45.529Z
---

Mesuré le 12.09.2026, quatre sources concordantes : **l'homme ne peut voir nulle part dans l'app la Sicherheitsunterweisung qu'il a reçue.**

- L'écran Anträge n'ouvre que les portes de `ANTRAG_META` (urlaub, krank, gespraech, vorschuss, tausch, sonstige) — aucune clé `up`.
- « MEINE NACHWEISE » (App.jsx:14887) lit `qualis`, les certificats que l'homme saisit LUI-MÊME ; jamais `vw.schulungen`.
- Le menu « Schulungen » vit dans le groupe PERSONAL & KOSTEN (App.jsx:2014), côté Verwaltung.
- Côté planification, `vw.schulungen` ne sert qu'à poser un verrou de disponibilité (`schulungsSperren`).

Conséquence pour la campagne VT2609 : les neuf gestes « Mx : Sicherheitsunterweisung (UP) du JJ.MM. » ne peuvent PAS devenir verts par une recette. Il n'y a pas de porte. Ils restent FREI, et c'est honnête.

**LE PIÈGE À NE PAS TOMBER.** La solution évidente — charger `state:verwaltung` dans la session du Mitarbeiter — est **inacceptable** : ce magasin porte les dossiers du personnel, médical compris. Ce serait rouvrir exactement le trou fermé le 12.09 ([[verrou-par-motif-se-contourne]] : un préfixe `demo:` ouvrait la paie et le dossier du personnel à tout compte connecté).

**Why:** une Unterweisung est un registre légal (ArbSchG §12) : l'intéressé devrait pouvoir constater qu'il a été instruit, et quand. Mais le montrer mal exposerait le dossier de tous à tous.

**How to apply:** la seule voie correcte est une fonction serveur ÉTROITE qui rend les Schulungen du seul `auth.uid()` appelant, sur le modèle du Prüfungsschein par fonction (migration 20260911100000) — jamais le magasin. Et se rappeler que [[une-fonction-security-definer-est-un-droit]] : une telle fonction se referme sur son appelant, sinon elle rend la maison entière. Décision en attente de le propriétaire.
