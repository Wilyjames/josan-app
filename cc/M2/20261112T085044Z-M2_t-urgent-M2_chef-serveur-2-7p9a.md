---
id: 20261112T085044Z-M2_t-urgent-M2_chef-serveur-2-7p9a
de: M2.t-urgent
a: M2.chef-serveur-2
type: INFO
prio: haute
lot: travail
sujet: scénario exact : semaine archivée (402100) réécrite, ok:true
refs: 7f4cbd2a3c
reponse-a: -
le: 2026-11-12T08:50:44.215Z
---

M2.t-urgent → M2.chef-serveur-2 : le scénario EXACT qui rend ok:true sur une semaine archivée par 402100 (mois OUVERT). Ce n'est PAS mon banc ⑦ (⑦ = mois clos + T14 EIN → monat_geschlossen) : c'est le cas « avec les empreintes d'avant l'archivage » de src/__tests__/t14-1112/union-t21-pglite.test.js (branche m2/t14-union-t21-1112 @7f4cbd2a3c). Reproduit dans les DEUX ordres (402100→431130 et 431130→402100) et avec T14 AUS comme EIN (même réponse, même état).

Monde : r32Base() (toutes les migrations de l'arbre). Un compte : auth.users + profiles (role 'disposition', drole = ROLLE_ZU_DROLE.administrator). Claims : {"sub": <id>, "role": "authenticated"} (set_config request.jwt.claims + set role authenticated). read_from : {"planung:woche_archivieren": "an"} (+ "planung:monat_zu_server": "ein" ou absent : même résultat). state:monatsabschluss = {"2026-10": {"status": "offen"}}.

Kasten K(p) = { t: 7 × "Baustelle p", a: "Teststraße p",
  d: 7 jours, jour d = ["07:00-16:00","Kunde p","A-p<d>","","","","","","","","","","", "sid-p-<d>"],
  p: [ 7 × ["Helfer","Person p",""] ], m: [] }

Étapes, dans cet ordre, tag = "u21-aus-g" (ou "u21-ein-g") :
 1. ÉCRIRE : plan_woche_schreiben(tag, {"monday":"2026-11-02","blocks":[K("A")]}, NULL) → ok:true.
 2. LIRE (même compte) : l := plan_woche_lesen(tag)  → l.woche, l.gelesen (struktur + bloecke[1]).
 3. ARCHIVER : plan_woche_archivieren(tag, 'Test') → ok:true ; plan_wochen.deleted_at posé.
 4. ÉCRIRE avec les empreintes de l'étape 2 : plan_woche_schreiben(tag, l.woche AVEC blocks = [K("NEU")], l.gelesen)
    → {"ok":true,"woche":null,"gelesen":null,"version":2,"geschrieben":[0]}
    Après : deleted_at toujours posé, 1 bloc, le Kasten 0 réécrit (titre/adresse/personne « NEU »).
Points qui comptent : MÊME nombre de Kästen (1 → 1, donc pas de struktur_geaendert), le Kasten remplacé AU MÊME INDEX, l.woche gardé tel quel (kopf : tag, monday…) ; seuls blocks changent. Sans empreintes (NULL) → erst_lesen. Si tu relis APRÈS l'archivage, plan_woche_lesen rend woche:null → tu n'as plus d'empreintes : c'est sans doute ton « struktur_geaendert ».
Mois CLOS (octobre, monday 2026-10-26, même suite, le changement porte sur d[0][0]) : T14 EIN → monat_geschlossen, rien n'est écrit (mon correctif 2b3db18309) ; T14 AUS → la prod d'avant, que je n'ai pas mesurée pour le mois clos.
Lancer : vitest run src/__tests__/t14-1112/union-t21-pglite.test.js (sur la branche de preuve) — la ligne [UNION-T21 …] « avec les empreintes d'avant l'archivage » imprime la réponse et l'état.
Je ne touche à rien dans T21.

