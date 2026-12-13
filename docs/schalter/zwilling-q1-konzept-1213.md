# zwilling:q1_konzept_1213

**Clé** : `read_from["zwilling:q1_konzept_1213"] = "an"` (AUS par défaut). Z1, HF2, contre-audit Q1 du concept 1213
(rapport `docs/z1-rapports/q1-contre-audit-1213.md`, lignes #33, #42, #47, #57 — les quatre MANQUE).
Lue avec `schalterAn` comme les autres clés `zwilling:*` (`src/modules/zwillingRegler/q1Konzept/q1Konzept.js`).
Le Leitstand complet (`zwilling:leitstand_voll_1213`) doit être allumé pour que l'écran montre quelque chose.

**AN** :
- **#47 · Le goulot commande** (ch. 3) : chaque règle de la file porte le maillon qu'elle débloque (`REGEL_GLIED`) ; les
  « Ausnahmen » du Leitstand et les trois actions du jour de chaque profil (« Mein Regelkreis ») qui débloquent le maillon
  goulot de la semaine passent devant ; ensuite l'ordre d'hier (heures, cas, file), inchangé.
- **#42 · La condition « System »** (ch. 3) : une Schicht planifiée d'une personne qui n'a pas de compte actif dans l'app
  (lecture `push_erreichbarkeit`, Leitung seulement, déjà existante) devient le fait « konto_fehlt » sur cette Schicht
  (sid seul, aucun nom) ; la condition System est mesurée en heures bloquées (profil Administrator), l'Ausnahme propose
  « Konto anlegen » (écran des comptes) et « Ersatz einplanen ».
- **#57 · Rang 3 du Soll : les échéances** (ch. 4) : pour les maillons 3 (Bestätigt : X jours avant la Schicht, Frist
  « plan_bestaetigt »), 4 (Durchgeführt : le jour même) et 5 (Nachgewiesen : X jours ouvrés après la semaine, Frist
  « ln_3t »), le Soll = la part des heures planifiées dont l'échéance est passée aujourd'hui (source « fristen », rang 3) ;
  la Leitung (rang 1) et le contrat (rang 2) priment. Les Fristen réglées (`zwilling:fristen_wirken_1213`) agissent.
  **Reste nommé** : le maillon 6 (Freigegeben) n'a pas d'échéance lisible hors de la paie (date du Monatsabschluss) ; il
  garde sa source d'hier.
- **#33 · Le bilan referme la boucle** (ch. 3) : bloc « Bilanz schließt den Kreis » au Leitstand (vue d'hier et les deux
  vues premium) — par projet avec enveloppe (Soll du maillon 1) et Zeitraum, les heures du LV appelées projetées sur la
  part écoulée du Zeitraum : « Hält » ou « Nachtrag nötig », et le plafond d'heures par semaine jusqu'à la fin. Quantités
  seules, jamais un prix.

**Lectures** (clé AN seulement) : `push_erreichbarkeit` (déjà autorisée par `plan.select`). Aucune écriture, aucune
migration, aucune donnée de paie ni de santé.

**AUS** : rien n'est lu, rien n'est rendu ; chaque fonction rend exactement ce qu'elle rendait (paramètres neufs ignorés),
la condition System reste « nicht gemessen » (banc `q1-konzept-1213.test.jsx` ①, ⑥).

**Bancs** : `src/modules/zwillingRegler/__tests__/q1-konzept-1213.test.jsx` (UTC et Europe/Berlin) ; les bancs
`q1-kapitel-*-1213` restent les témoins de l'écart clé éteinte.

**Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes.
