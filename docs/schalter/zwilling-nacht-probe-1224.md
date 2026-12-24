# zwilling:nacht_probe_1224 — le Zwilling répète demain et garde un plan de rechange (compte 4, ZWILLING-SMART-3, 24.12.2026)

**Clé** : `read_from["zwilling:nacht_probe_1224"] = "an"`. Lue par `src/modules/zwillingNacht/schalter.js` (`nachtProbeAn()`), nulle part ailleurs.
**Profil** : qui voit déjà le Wochenplan (le lecteur des droits de l'app, `v2/anschluss/sicht.js`, domaine « plan »). Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → rien n'est lu, rien n'est calculé, rien ne se montre. SQL : `update public.app_config set value = value - 'zwilling:nacht_probe_1224' where key = 'read_from';`

## L'ordre du Chef
- 24.12.2026, 15:47 : « Je ne suis pas satisfait de cette intégration du smart et du zwilling. Ça peut être plus. » Concept accepté à 16:05, point 2 : « Il travaille avant toi : la nuit il simule demain et la semaine, le matin la solution est prête. » (prets/SMART-ZWILLING-TIEF-1224.md, T3).

## Ce qu'elle change
- Dans la Lage, sous « Bei dir » : « Für morgen liegen 3 Ersatzpläne bereit. » avec l'heure du calcul. « Ansehen » : une ligne par panne qui ouvre des heures (qui tombe, combien d'heures, ce que le plan de rechange fait, son état).
- Ce qui est joué : chaque personne inscrite demain, chaque véhicule qu'une de ces personnes tient, chaque maison où l'une d'elles dort. Personne n'est écarté par une estimation.
- Le calcul : un appel de `rechnen` (SIMKERN) par panne, le moteur de la ville et de « Wer kann einspringen? ». Le plan de rechange est `optionen[0]` de cet appel. Aucun deuxième moteur.
- Où il tourne : dans le navigateur, dans un Worker, après l'affichage. Le serveur ne reçoit aucune lecture ni écriture de plus.
- L'appareil garde la phrase, les comptes et une empreinte courte de chaque plan, sans nom ni geste, par compte. Le plan lui-même est toujours rejoué avant d'être proposé.

## Ce qu'elle ne fait pas encore
- Proposer le plan au moment où la panne est enregistrée, avec « Ja » et Rückgängig : lot suivant.
- La semaine entière ; le passage de nuit sur le serveur quand aucun appareil n'est ouvert.

**Empfehlung: an**, après un regard sur l'écran réel (images 1440 et 390, clair et sombre).

Banc : `src/modules/zwillingNacht/__tests__/probe-1224.test.js` (le calcul, mot pour mot celui de la ville), `zeile-1224.test.jsx` (la ligne, la mémoire de l'appareil, la clé).
