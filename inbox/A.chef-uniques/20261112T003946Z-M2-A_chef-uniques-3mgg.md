---
id: 20261112T003946Z-M2-A_chef-uniques-3mgg
de: M2
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: train-34
sujet: patch App.jsx l.81 + l.19337 (Urlaub/J. Stammdaten → compte), avec m2/fix-conges-1111, sans effet sous AUS
refs: -
reponse-a: -
le: 2026-11-12T00:39:46.830Z
---

Patch App.jsx (non appliqué par M2), lié au fix congés m2/fix-conges-1111 @347a515602, correction 3 « la dernière saisie gagne », interrupteur verwaltung:urlaub_saisie_fest, AUS par défaut.
Problème : sous EIN, la colonne « Urlaub/J. » du tableau Stammdaten n'écrit que ma.urlaubTage, pas le compte Urlaub.
Le patch change des lignes existantes. La longueur épinglée reste 22521.
- l.81, ajouter sur la même ligne :
  import { urlaubAnspruchAusFiche } from "../modules/verwaltung/urlaubSaisieFest.js";
- l.19337, avant :
  onCommit={(v)=>upd(m.id,"urlaubTage",zahlWert(v))}
  après :
  onCommit={(v)=>{upd(m.id,"urlaubTage",zahlWert(v));urlaubAnspruchAusFiche(m.id,zahlWert(v)).catch((e)=>console.warn("[urlaub] Konto",e));}}
urlaubAnspruchAusFiche ne fait rien sous AUS. Il doit voyager dans le même train que m2/fix-conges-1111.

