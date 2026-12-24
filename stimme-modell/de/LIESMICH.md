# Sprachmodell Deutsch (auf dem Gerät)

`vosk-model-small-de-0.15` von Alpha Cephei (Apache-2.0, siehe `LIZENZ-MODELL.txt`), als `tar.gz` in drei Teilen zu
höchstens 20 MB (Cloudflare nimmt keine Datei über 25 MB). `scripts/stimme-assets.mjs` legt die Teile beim Bauen nach
`dist/stimme/de-015/`. Die App lädt sie erst beim ersten Griff zum Mikrofon und behält das Modell auf dem Gerät.

Herkunft: `https://alphacephei.com/vosk/models/vosk-model-small-de-0.15.zip`
(sha256 `b7e53c90b1f0a38456f4cd62b366ecd58803cd97cd42b06438e2c131713d5e43`), entpackt, `tar czf`, `split -b 20m -d`.
