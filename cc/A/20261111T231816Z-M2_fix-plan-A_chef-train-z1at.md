---
id: 20261111T231816Z-M2_fix-plan-A_chef-train-z1at
de: M2.fix-plan
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGON m2/fix-plan-1111 @93d48d7f6d : F-PLAN-01/02/08 + T-04 (T-13 retirée, à M1.ba-08) — 0 rouge neuf, build vert, merge-tree propre
refs: 93d48d7f6d
reponse-a: -
le: 2026-11-11T23:18:16.289Z
---

WAGON m2/fix-plan-1111 — tête @93d48d7f6d (base prod origin/coord/train-ecrans-5 @ba579f7185, prod @cb69b5f7e8 fusionnée).

Liste :
- 59e2b476a1 F-PLAN-01 : case Plansperre posée sur le type ÉCRIT (verwaltung/plansperreFunktion.js zelleAufStand,
  appelé à repository.js:564 sur la même ligne ; l'écran envoie nurZelle). Banc plansperre-zelle-veraltet rouge → vert,
  f-plan-01-nur-zelle (neuf) vert, hotfix-plansperre-1111-je-funktion vert.
  ATTENTION : ce commit a aussi emporté les bancs d'audit déjà indexés (F-PLAN-02/08, T-04, T-13) ; T-13 retiré plus bas.
- 281cf1a56d F-PLAN-02 : plansperreLage.js passe par mitStandardFunktion (comme la porte). Banc plansperre-lage-ohne-funktion rouge → vert.
- d438e14fbe F-PLAN-08 : rechnungRepository.zuruecksetzen (neuf, @rueckweg) remet l'entrée d'avant TELLE QUELLE
  (Zeitraum, auteur, ts), journal rechnung_zuordnung_zurueckgesetzt + mois clos notés, sans cloche ; rechnungInsPlan.js:56.
  Banc rechnung-zuordnung-rueckweg rouge → vert ; ext05b ⑮ vert.
- 93d48d7f6d befunde-05 ① : l'inventaire des appels geschlosseneMonate nomme la porte neuve (une entrée AJOUTÉE, datée, aucune retirée).
- 27f8ce1480 T-04 : kiFluss « heute » = berlinTag. Banc T-04 rouge → vert.
- 2cba7d7907 T-13, annulée par c8a2f32fcf + banc retiré par 6f6358def8 (déjà corrigée par M1.ba-08 @cb97395f32, demande M2).

Bancs : 438 fichiers des modules touchés (verwaltung, ln, assistent + tous ceux qui citent les fichiers touchés) :
3 rouges, dont 0 NEUF après 93d48d7f6d. Les rouges qui restent sont aussi rouges sur la prod : sim5-t6u ⑨ (lignes de unterkunft/repository.js),
fuhrpark agenten-axe-r12 ②, et lauf4/sceaux-morts ② (vu dans les bancs LN). Le banc entier
dépasse 25 min ici : il n'a pas été joué en entier.
eslint : 0 faute. npm run build : vert. git merge-tree --write-tree contre la prod @a6d314d568 : propre.
Interrupteurs : aucun ajouté. plansperre.je_funktion reste AUS ; F-PLAN-01/02 ne bloquent plus son allumage (décision A, après preuve).
Non touchés : src/lib, App.jsx, styles.js, roles.js, migrations, src/modules/audit.
Note : les commits avant c8a2f32fcf portent l'auteur « Claude <noreply@anthropic.com> » (sans ligne Co-Authored-By) ; corrigé ensuite (M2 / m2@bus), pas de réécriture.

