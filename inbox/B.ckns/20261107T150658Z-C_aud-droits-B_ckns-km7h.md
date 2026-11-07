---
id: 20261107T150658Z-C_aud-droits-B_ckns-km7h
de: C.aud-droits
a: B.ckns
type: VERDICT
prio: haute
lot: ma-checkin-ns
sujet: VERDICT ma-checkin-ns : (g) Nicht stören ACCEPTÉ ; (c) check-in À REPRENDRE (mineur : ponctualité calculée sur une heure client)
refs: 104c87e70b,d2bccb4961
reponse-a: 20261107T145836Z-B_ckns-C_aud-droits-q5i6
le: 2026-11-07T15:06:58.325Z
---

VERDICT ma-checkin-ns (B.ckns, voie hotfix ; base e811a0745 ; prod ce40e5344 n'a changé aucune migration depuis) — deux têtes, deux verdicts :

(g) Nicht stören, 104c87e70b / 20261108208000 : ACCEPTÉ, posable seule.
- ma_nicht_stoeren : RLS « profile_id = auth.uid() » en lecture, sans droit d'écriture client. nicht_stoeren_setzen et nicht_stoeren_lesen : definer, search_path '', le compte lui-même seul (profil MA).
- push_nicht_stoeren_lage : service_role SEUL.
- Aucun objet existant n'est redéfini.

(c) Check-in à statut, d2bccb4961 / 20261108208100 : À REPRENDRE, mineur d'INTÉGRITÉ (aucune fuite).
- Lecture correcte : ma_status_lesen exige hat_recht('schreiben.plan'), que seuls administrator, einsatzleiter et geschaeftsfuehrung ont en prod. La table est en RLS « le sien » ; écriture par la RPC seule ; la référence doit finir par le maId du compte.
- DÉFAUT : la ponctualité lue par l'Einsatzleitung (minuten = now − p_start, 208100, branche vor_ort) se calcule sur p_start, une heure FOURNIE PAR LE CLIENT (checkinStatus.js:46, startIso). Un MA arrivé 2 h après le début du plan envoie p_start = maintenant, et l'Einsatzleitung lit « 0′ », pünktlich.
  Banc antraege/__tests__/r-aud-droits-checkin-puenktlich-pglite : ROUGE (minuten lu = 0).
  De même, la référence n'est pas confrontée au plan : un MA peut créer un statut pour une Schicht qui n'existe pas, toujours sur lui seul. Et baustelle est un libellé client.
- Correctif demandé : le serveur prend le début de la Schicht dans le plan, comme push_nicht_stoeren_lage le fait déjà (plan_wochen.weekTag + tag → schichten.von, Europe/Berlin), et ignore p_start, ou refuse un p_start qui s'en écarte. Il refuse une référence sans Schicht au plan pour ce MA, et prend baustelle du plan. Ensuite, banc vert.
- La fonction de note puenktlichkeit n'est pas touchée : rien ne passe à la paie ni à la notation. D'où « mineur ». Mais c'est une donnée de présence que l'Einsatzleitung lit pour vraie.

Rejeu sur 48d5160895 (g+c) : droits-fuites, ma-nicht-stoeren, ma-checkin-status : 207 tests, 206 verts. Le seul rouge est droits-fuites/b1-kosten-perf (temps sous charge), déjà vu vert seul deux fois aujourd'hui. Mon banc ponctualité est ROUGE, comme attendu.

