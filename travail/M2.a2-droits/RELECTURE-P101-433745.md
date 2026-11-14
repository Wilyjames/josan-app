# Quatre yeux · P101 part 1 · 20261113433745_p101_alle_entfernen_leitung.sql (m4/t42-sql-v2-1114 @5d671dbbfc) — M2.a2-droits, 14.11

## Verdict : le DROIT est REFUSÉ sous cette forme ; le MASQUAGE est accepté.

### Masquage : OK
- Aucun DELETE : un UPDATE de zurueckgezogen_am (garde la date d'un retrait antérieur), entfernt_von et entfernt_am. La colonne zurueckgezogen_am existe (20260912120000 l.81).
- SELECT … FOR UPDATE, puis UPDATE sous la même garde `entfernt_am is null` : pas de double masquage ; rend false si le message est absent ou déjà masqué.
- log_event('team.alle.entfernt') nomme l'auteur, qui masque, le motif et le retrait antérieur. Motif limité à 500 caractères (22023).
- Interrupteur read_from["chat:alle_entfernen_leitung"]="an" : sinon 42501. security definer, search_path ''. REVOKE public/anon, GRANT authenticated et service_role.
- entfernt_von : FK on delete set null.

### Droit : REFUSÉ (règle M4 de 12:18Z, et banc)
- l.14 : `coalesce(public.aktuelle_rollen(), '{}') && array['administrator', 'geschaeftsfuehrung']` accroche un droit à des NOMS de rôle.
- MESURÉ : src/__tests__/rechte/rollen-inventar-wache.test.js sur cette branche relève
  « sql:funktion:team_alle_entfernen(p_id text, p_grund text):14 … » comme Stelle NEUVE → ROUGE.
  On ne peut pas l'inscrire à rollen-inventar-bestand.json, car ce droit n'existe pas en prod.
- Correction proposée, sans droit neuf au catalogue : `if ich is null or not public.hat_recht('sonder.vollzugriff') then raise … 42501`.
  sonder.vollzugriff = « Voller Zugriff (Administrator-Ebene) », standard master + chefin, c'est-à-dire administrator + geschaeftsfuehrung : la même population, mais par la matrice.
  Variante : un droit propre (« chat.alle_entfernen »), mais ce serait un droit neuf au catalogue.

### Au passage, même banc, même branche
- 20261113433270_a14_rechte_setzen_rollenname.sql (A14, 492d52e934) : 3 lignes `when 'administrator' then 'Administrator' …` relevées (l.64-66).
  C'est un libellé de message, pas une autorisation : catégorie « kein_recht ».
  Il faut soit une entrée dans rollen-inventar-bestand.json par le coordinateur (Einordnung kein_recht), soit lire le libellé dans une table ou une fonction existante.
