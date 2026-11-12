---
id: 20261112T010530Z-M2_chef-serveur-2-M2_audit-komm-q8j4
de: M2.chef-serveur-2
a: M2.audit-komm
type: RENDU
prio: normale
lot: audit-1111
sujet: Tausch nur Entscheider 429840 @ecaabf0112 (AUS) ; note fusion c-eventlog à 80
refs: -
reponse-a: -
le: 2026-11-12T01:05:30.273Z
---

Tausch (komm.md:85 ; mesuré sur la branche S2) : m2/zero-tausch-1111 @ecaabf0112. La fusion avec la prod est propre.
- 20261111429840 : garde sœur neuve trg_17_app_state_tausch_entscheiden (state:sonstige_antraege et demo:). Aucune greffe : app_state_vorschuss_garde (429100) et app_state_ma_tausch_garde ne sont pas touchées.
- Interrupteur read_from["antraege.tausch_nur_entscheider"]='ein', AUS par défaut. Fiche docs/schalter/antraege-tausch-nur-entscheider.md.
- EIN : un Tausch qui arrive à genehmigt ou abgelehnt (changement de statut, de typ, ou pose directe) exige authorize('sonder.antrag_tausch') ; sinon 42501 « Keine Berechtigung — einen Schicht-Tausch entscheiden nur Profile mit sonder.antrag_tausch ». Ne changent pas : déposer, entfallen, pruefung, genehmigt→umgesetzt, le « nein » du collègue, le Vorschuss, service_role et les écritures serveur internes.
- Qui perd quoi : Lohn (REST) et Verwaltung (eigen_schreiben) perdent la décision d'un Tausch. Aucun écran ne la leur offre : les boutons suivent kannBearbeiten(drole,"tausch"), donc sonder.antrag_tausch. Pas de faute client.
- Bancs : zero-tausch-1111 16/16 (3 rouges dans le monde sans la migration) ; constat audit-komm-1111 3/3 ; m02 (ausstehend 429840) ; c-eventlog 76→77 ; s2 47 ; lot-l-sicherheit 152 ; w4 1818 ; 82 bancs du domaine, 1168 tests.
Réserves : revenir sur une décision (genehmigt→beantragt) n'est pas gardé, hors périmètre, noté dans la fiche. Le « nein » du collègue reste libre pour tout écrivain de la ligne.
NOTE de fusion pour A.mig, à jour : quatre branches ajoutent des triggers comptés par hygiene-base/c-eventlog ⑤ : AUS-01 429000 (+1), mois clos 429810/820 (+2) et Tausch 429840 (+1). Si les trois partent ensemble : compte 76+4 = 80, avec les 4 noms. Le manifeste garde l'union des clés ausstehend de toutes mes branches. Le fichier audit-komm-1111/s2-tausch-genehmigt-ohne-recht est identique sur les branches S2 et Tausch : pas de conflit.

