# lehrerE : poids du maître de Wily, fin de l'entraînement, 26.12.2026, 12:15
- `cat teil-* > lehrerE-half.pt`, contrôler avec SHA256. Contenu : { m : poids en demi-précision sans les word_embeddings (gelés, ceux du modèle de base), kl : liste des classes }.
- Modèle de base : intfloat/multilingual-e5-base (Hugging Face), à mettre dans `train/hf/e5b` (config.json, model.safetensors, tokenizer.json).
- Outils et phrases : branche reprise/plan-1217, docs/plan-1217/compte5/reprise-1226/outils/COORD/train/ (lire STAND.md).
