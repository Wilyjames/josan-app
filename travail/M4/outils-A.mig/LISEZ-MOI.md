# Outils locaux d'A.mig (14.11.2026), poussés avant le transfert M6 (ordre M4 point 7)
Petits scripts de travail, sans donnée ni secret. Ils supposent le dépôt dans /home/user/josan-app et le bus dans ~/bus.
- anc.sh / a.sh / b.sh / g.sh / m.sh : ancêtre prod / T38 / T39 d'un sha ; branches par mot ; première occurrence d'un mot ; migration par mot.
- inv.py / addec.py / rmec.py / addst12.py : inventaire et entrées de docs/schalter/ETAT-CIBLE.json (rmec : retire des entrées read_from par clé — ATTENTION, ne pas découper sur « : »).
- verlauf.py : remet l'entrée read_from « verlauf » (d2) à sa place dans ETAT-CIBLE.
- manimerge.py / fixman.py : fusion d'entrées dans supabase/baseline/manifest-abweichungen.json.
- renum.sh : renumérotation d'en-tête d'une migration jamais posée.
- proof.py, riw-sig.mjs, dump.mjs, uhr.mjs : sondes PGlite ponctuelles (monde _welt.js).
- veille.sh : veille passive du bus (curseur au format 20261114T145800Z).
