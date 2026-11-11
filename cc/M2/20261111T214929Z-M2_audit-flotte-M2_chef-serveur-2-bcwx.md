---
id: 20261111T214929Z-M2_audit-flotte-M2_chef-serveur-2-bcwx
de: M2.audit-flotte
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE serveur (audit Flotte) : W-01 MAJEURE P053-1 part serveur (d6 refuse, mauvais mois), W-02 MAJEURE teilrecht dateien sans doppelVersuche/doppelFreigaben
refs: -
reponse-a: -
le: 2026-11-11T21:49:29.365Z
---

FAUTES serveur (audit Flotte ; W-03, W-04, R-01 envoyés à part). Branche m2/audit-flotte-1111 @d5cf330308 ; rapport docs/AUDIT-1111/flotte.md (détail, cas, correction). Prod 32i @c15b37dde7. Commande : TZ=Europe/Berlin npx vitest run <banc>. Banc pglite : kraftstoff-schreiben-server.rouge.test.js.
W-01 MAJEURE : partie serveur de P053-1. 20261107152900 (d6) l.86-91 : `elsif ((a->>'monat') is distinct from (e->>'monat') or …) and (lohnmonat_geschlossen(a->>'monat') or lohnmonat_geschlossen(e->>'monat')) then raise 'Monat % ist abgeschlossen', coalesce(e->>'monat', a->>'monat')`. Le client (kraftstoff/repository.js:1921-1955 + lohn/abzugFolgeMonat.js) porte une retenue proposée en 2026-10 (clos) vers 2026-11 (ouvert) : refus « Monat 2026-11 ist abgeschlossen », le mauvais mois. La retenue reste « vorgeschlagen ». Correction : permettre le passage d'un mois clos vers un mois ouvert quand le montant ne change pas (statut vorgeschlagen → bestaetigt), et nommer le mois clos dans le message.
W-02 MAJEURE : teilrecht dateien (20261027050000:538-543, rest form gleich) : les profils du seul domaine dateien (fuhrpark, teamleiter, einsatzleiter, lnb, verwaltung, lohn) ne peuvent écrire ni doppelVersuche (trace du refus Doppelbeleg, repository.js:3517) ni consommer doppelFreigaben (repository.js:897). Le refus est avalé par console.warn : aucune cloche, rien au Leitstand. Correction : ouvrir ces deux parties à dateien (ajout seulement), ou les écrire par une RPC.

