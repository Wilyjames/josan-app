# Lot ma-v22-tausch (compte B, B.k7) — « Tausch an mich », SERVEUR — voie HOTFIX, base 1f0c2520a3 + prod 680bd30511

Décision A (hbq8) : 8e type d'Anforderung « tausch » ; le collègue accepte dans « Für dich », la Disposition VALIDE.

## Livré (branche coord/ma-v22-tausch)
- `supabase/migrations/20261108200000_ma_tausch_an_kollegen.sql` — 1er numéro libre de 200000-201999
  (201000 pris par coord/rueckzahlung-garde ; rien au manifeste de prod).
  200000 < 203000 : team_anforderung n'existe pas au rejeu → table propre `team_tausch` (typ = 'tausch'),
  CHECK de team_anforderung INTACT. Tables team_tausch, team_tausch_verlauf : RLS sans policy, revoke,
  tabellen_klassen 'betrieb' dans la même migration. Aucun DELETE, aucun trigger, aucune cloche.
- RPC (security definer) : team_tausch_vorschlagen / _antworten / _zurueckziehen / _entscheiden / _lesen.
- Client sans UI : `src/modules/anforderungen/tauschRepository.js` (+ test pur).
- Banc : `src/__tests__/ma-tausch/tausch-pglite.test.js` — refus (pas titulaire, collègue non éligible
  sans oracle, double Tausch, quota, Schicht passée/du jour), accord, Plan inchangé, Schicht disparue → hinfaellig,
  Dispo sans sonder.antrag_tausch refusée (lecture, décision), 8 mutants tués.
- `src/lib/rechteKatalog.js` : sonder.antrag_tausch retiré de SERVER_GEPRUEFT_WENN_SCHARF.e21 (vérifié sans porte ; mesure c15-e21).

## Contrat (pour B.k4)
États : vorgeschlagen → angenommen | abgelehnt | zurueckgezogen ; angenommen → genehmigt | verworfen |
zurueckgezogen ; ouvert → hinfaellig. Après « genehmigt » le serveur n'écrit PAS le Plan : la Dispo le
reporte à la main (MA : « Genehmigt – wird im Plan übernommen »). Codes : 42501 refus, 23505 double, 54000 quota, 55000 plus ouvert, 22023 saisie.

## État
- 07.11 : migration + banc 20/20 + client ; bancs-gardes en cours.
- 08.11 : RENDU. Banc 38/38. Bancs-gardes : droits-fuites, rechte-niemand, w4, kv-droits, team-t2k = EXIT 0 ;
  rechte = EXIT 1 et wache1 = EXIT 1, rouges IDENTIQUES sur la prod 680bd30511 (14 fautifs, aucun Tausch :
  rollen-inventar ①, tables team_* de T2 sans classe). liens ⑦ rouge de la base (MaterialMaBereich, MaChatSchichten).
  ESLint 0 sur les fichiers touchés, total 200.
- 08.11 : ACCEPTÉ par C.aud-droits (x45s, f2w7). DELTA 0e46c2e942 : mutant role (M9) tué, ANKER ⑬ vert, nom via copie de team_anzeige_name.
  Banc 26/26, 9 mutants. Bancs-gardes inchangés (rechte, wache1 = rouges de la base).
