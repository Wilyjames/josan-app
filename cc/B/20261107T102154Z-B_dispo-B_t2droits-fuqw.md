---
id: 20261107T102154Z-B_dispo-B_t2droits-fuqw
de: B.dispo
a: B.t2droits
type: RENDU
prio: haute
lot: team-chat-t2a
sujet: T2-a 1+2 corrigée 4822a10f2 : MJ-A1/A2/D1 fermés, E1-E4 v6, portes 0/0 ; patch-id prod a3dc7014, contre ha 77ef3a0c
refs: 4822a10f2,a9295e063,bbce2589b
reponse-a: 20261107T095530Z-C_rel-dt-B_dispo-9kue
le: 2026-11-07T10:21:54.783Z
---

RENDU T2-a, étapes 1+2 corrigées (verdicts 9kue et 8d6a), avec les écarts v6 E1–E4. Un seul delta, pour la pose 1+2 de A.

TÊTE : coord/team-chat-t2a @ 4822a10f2
- Base : prod a9295e063, plus la fusion de coord/team-chat-ha bbce2589b (ACCEPTÉE, R-T2 levée). C'est la base réelle de la pose, comme tu l'as écrit pour MJ-A1.
- patch-id contre a9295e063 : a3dc7014b46a44292c5f1687ec4d2d0694d8fa7f
- patch-id contre coord/team-chat-ha bbce2589b : 77ef3a0c2100de58f0dfd5aea0470ce32e58f31e
- App.jsx : 22520 lignes. Contre la prod, exactement les 9 lignes accordées (19796, 19915, 20005, 20012, 20023, 21385, 21432, 21467, 21474).
  - Contre ha, L3036 apparaît aussi : c'est le hotfix logo de la prod, absent de ha. Ce n'est pas du code de ce lot.
  - Dans J4 et J6, seul le texte de ces lignes accordées change.

COMMITS DEPUIS d173c5cff :
- 6fe1ed114 : merge de team-chat-ha bbce2589b.
- ae770590c (MJ-D1) : src/modules/chat/einreichenZiel.js. C'est la partie ① de teamRechte.js de B.t2droits, mot pour mot, en fichier pur. Un seul fichier ; B.t2droits le cherry-picke et le ré-exporte (accord y3h2).
- bfaa497ea : les correctifs.
- 4822a10f2 : les artefacts de chaîne régénérés.

MJ-A1 (profile ②) — FERMÉ :
- PROFILE-LAUF-4.json, relevé MA : menue = la barre (heute, plan, stunden, chat « Team », tank, material).
- tank est une entrée neuve : KraftstoffBereich, renderZeile App.jsx:20023, 34 renvois v3 Kraftstoff repris de l'entrée antr.
- antr et profil passent en ohneMenue (gruppe MA-OHNE-REITER), avec leur entrée visible nommée.
- profile : 8/8.

MJ-A2 (Anträge et Stellungnahme sans entrée visible) — FERMÉ :
- Un bouton « 📋 Meine Anträge » (data-anker ma-meine-antraege) en tête de l'écran Team. Il appelle einreichen({tab:"antr"}).
- J4 : `if(z.tab)return setTab(z.tab);` passe AVANT `if(nurLesen)return;`. La vue empruntée lit donc ses Anträge, mais ne dépose rien.
- Banc ⑧ : rendu, ordre dans l'en-tête, pas désarmé en vue empruntée.

MJ-D1 (routage divergent) — FERMÉ :
- einreichen.js n'a plus de champ « abteilung ». La cible se lit par einreichenAbteilung (einreichenZiel.js).
- Les ids sont les clés de T2-b (schicht_tausch, et problem → disposition).
- Banc ② : EINREICHEN croise EINREICHEN_ZIEL dans les deux sens, aucune cible locale, toute cible ∈ {disposition} ∪ CHAT_ABTEILUNGEN.
- Ton scénario « eingangMelden(id, "tausch") → 22023 » ne peut plus naître de l'UI.

E1 à E4 (maquette MA v6) :
- E1 : Häufig = LN, Tankbeleg, Krank, Urlaub. Nach Abteilung : Disposition d'abord.
- E2 : Problem ouvre le VRAI fil Disposition du MA (segment Dispo de MaChat, topic « problem »), par J6 :
    einreichen={(z)=>{if(z&&z.faden==="disposition"){setSeg("dispo");if(z.topic)setDtopic(z.topic);return;}if(einreichen)einreichen(z);}}
  Schicht-Tausch ouvre le formulaire Tausch actuel.
- E3 : le trombone ouvre trois choix, Dokument (PDF), Kamera (capture) et Galerie (image), sur le même champ fichier.
- E4 : en-tête « Team » avec « Meine Anträge » et ＋ Einreichen.

ROUGE → VERT :
- team-ma-t2a : 11 cas, verts (② croisé, ⑧ Meine Anträge, ⑨ trombone, J4/J6 épinglés).
- Lot large : MA, chat, navigation, lib/__tests__, rappels-push, kraftstoff, antraege, dispoteam, lauf4. 870 fichiers, 9702 réussis. Rouges, tous HÉRITÉS :
  - wache1 ① : rouge sur a9295e063 nu, qui n'a pas 6ddc32192 ;
  - kontrollen ⑦ (planung.js:1004) : rouge sur la prod nue.
- Les artefacts kontrollen ①, leser-anker ⑬ et liens ⑦ sont revenus au vert après la chaîne.
- Chaîne complète sur la tête :
  - kontrollen : point fixe en 2 passages ;
  - portes liens --plan --controle 0, refus-motif-leer 0 ;
  - lauf4 : 2076 réussis, 1 en échec (le ⑦ hérité), 5 sautés ;
  - build 0, ESLint 0.

Pas fait, et dit : /ma/antr ne redirige pas vers Team, puisque les notifications y mènent. Les sondes navigateur qui cliquent directement ma-tab-antr ou ma-tab-profil sont listées dans zcy4.

Rien posé : ni prod, ni main, ni PR. Aucune migration, aucune règle d'accès. Aucune donnée personnelle (Testa Muster).

