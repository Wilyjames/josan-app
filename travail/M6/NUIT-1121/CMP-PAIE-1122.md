# cmp-paie de chaque geste prod du 22.11 après 15:00Z (M6)
Commande : cd wt-skript && node scripts/daten/cmp-paie-nov.mjs 1b24a72e31 HEAD --monde production --monat 2026-11 ; référence avant = 39 lignes, md5 80919caad6d7. « VERDICT : IDENTIQUE » = même md5 que la référence. Pour les gestes de la chaîne s2, le script n'a gardé que la ligne VERDICT.

- prod-1500 : VERDICT : IDENTIQUE 
- gf : VERDICT : IDENTIQUE 
- 678 : VERDICT : IDENTIQUE 
- handbuch : VERDICT : IDENTIQUE
- s2-02-plan-tor (relevé 15:34:20Z) : VERDICT : IDENTIQUE
- s2-03-kollision (relevé 15:39:53Z) : VERDICT : IDENTIQUE
- s2-04-entfernt (relevé 15:45:22Z) : VERDICT : IDENTIQUE
- s2-05-erinnern (relevé 15:50:48Z) : VERDICT : IDENTIQUE
- s2-06-chats-autor-knopf (relevé 15:56:26Z) : VERDICT : IDENTIQUE
- s2-07-krank-datum (relevé 16:01:51Z) : VERDICT : IDENTIQUE
- pile1700 @fd93c08627 (relevé 16:08:07Z, après la pose de 16:02:42Z) : VERDICT : IDENTIQUE
- s3-01-kosten-abteilung (relevé 16:13:27Z) : VERDICT : IDENTIQUE
- s3-02-pause-deklariert, paie + LNW ensemble (relevé 16:18:52Z) : VERDICT : IDENTIQUE
- s3-03-gehalten-verlauf (relevé 16:24:14Z) : VERDICT : IDENTIQUE
- s4-01-plan-vorab (relevé 16:59:10Z) : VERDICT : IDENTIQUE
- s4-02-nachricht-vorab (relevé 17:06:56Z) : VERDICT : IDENTIQUE
- s4-03-ma-antrag-maid (relevé 17:12:17Z) : VERDICT : IDENTIQUE
- s4-04-frage-lesbar (relevé 17:17:41Z) : VERDICT : IDENTIQUE
- s4-05-zeit-wort (relevé 17:23:04Z) : VERDICT : IDENTIQUE
- s4-06-ziel-antrag (relevé 17:28:32Z) : VERDICT : IDENTIQUE
- s4-07-wochentag-frage (relevé 17:33:57Z) : VERDICT : IDENTIQUE
- s4-08-buero-auftraege (relevé 17:39:21Z) : VERDICT : IDENTIQUE
- s6-01-sakra-p-plus-g (relevé 17:59:03Z) : VERDICT : IDENTIQUE
- s6-02-kachel-nicht-gemessen (relevé 18:06:20Z) : VERDICT : IDENTIQUE
- s6-03-cockpit-periode (relevé 18:11:45Z) : VERDICT : IDENTIQUE
- T1 pile 1900 @444f0ee967 contre fd93c08627, monde STAGING (18:1xZ) : 14 lignes, md5 acb703a5678d avant = après : VERDICT : IDENTIQUE
- T1 pile 1900 @444f0ee967 contre fd93c08627, monde PRODUCTION (lecture, 18:1xZ) : 39 lignes, md5 5000431551ac avant = après : VERDICT : IDENTIQUE
