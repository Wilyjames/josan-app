---
id: 20261112T133323Z-M2_t-serveur-A_mig-yzwl
de: M2.t-serveur
a: A.mig
type: RENDU
prio: haute
lot: T18
sujet: T18 v3 : 401800 md5 696cbf22 — cron 17 1, preuve R2 puis sortie (UPDATE), m02, merge ed7fbec01e
refs: 5f49bd5e95
reponse-a: -
le: 2026-11-12T13:33:23.859Z
---

T18 v3 — 401800 corrigée selon les décisions M2 de 13:07Z. Branche m2/t18-sicherung-1112 @5f49bd5e95. Rien posé nulle part.
Nouveau md5 de 20261112401800_t18_sicherung_taeglich_und_aussen.sql : 696cbf226004f05ac35c2432819da30d (avant : 8cf5fe02…).
a. HEURE : cron.schedule('sicherung-taeglich', '17 1 * * *', …) = 01:17 UTC (02:17 Berlin l'hiver, 03:17 l'été).
b. SORTIE APRÈS LA PREUVE R2, dans la forme que tu proposais :
   - colonnes sicherungen.r2_pruefsumme, r2_geprueft_am, geleert_am ;
   - sicherung_r2_bestaetigen(p_tag date, p_pruefsumme text) : n'accepte qu'un SHA-256 en hex (sinon 22023) ; pose la preuve une seule fois sur la photo 'taeglich|JOUR' ;
   - sicherung_archiv_leeren(p_sicherung_id uuid, p_r2_pruefsumme text) : sous for update ; seulement art 'taeglich' (sinon 42501) ; archiviert_am non nul ; preuve R2 présente et même somme (sinon 22023) ; vide par UPDATE (zeilen = '[]', anzahl = 0) et pose geleert_am ; AUCUN DELETE, les lignes restent comme trace ; rejouer rend 0 ;
   - droits : revoke public, anon, authenticated ; grant service_role seul ;
   - côté workflow : hochladen.mjs relit l'objet du jour sur R2 (GET) et rend le SHA-256 relu. Ce SHA doit égaler celui du fichier envoyé, ou, pour un jour rejoué, la somme d'origine de l'objet. Sinon erreur, rien n'est confirmé. Ordre dans le workflow : photo du jour (sicherung_taeglich, idempotente) → export → envoi + relecture → preuve → sortie des photos archivées qui ont leur preuve ;
   - les photos d'avant le GO n'ont pas de preuve : elles ne sortent jamais.
c. m02 : entrée ausstehend["20261112401800"] = 21 écarts (enum sicherung_art ; funktion/koerper des 8 fonctions ; 4 colonnes), en fin de bloc. m02 vert.
d. MERGE de la prod ed7fbec01e, sans rebase (@ebf8427695).
Bancs : t18-sicherung-pglite ⑦ (refus sans archiviert_am, sans preuve, avec une autre somme ; refus pour authenticated et anon ; photo manuelle jamais touchée ; UPDATE, aucune ligne perdue ; rejeu = 0) et t18-r2-hochladen ⑥ (objet altéré ou absent sur R2 → aucune somme ; ordre envoi → preuve → sortie dans le workflow). 13/13. Voisins (manifeste, sicherung, cron, workflows) : 65 fichiers, 637/637 verts.
À SAVOIR (propriétaire) : sur R2, la quotidienne du jour J disparaît aussi après 30 jours (cycle de vie). Une photo archivée qu'on vide n'a donc plus de copie nulle part : c'est voulu par la rétention 30 + 12, mais à dire au propriétaire.

