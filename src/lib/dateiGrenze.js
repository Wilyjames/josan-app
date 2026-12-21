// 06.11.2026 · Module FEUILLE (aucun import) : la borne de prepFile, en caractères de
// data-URL. Importée par lib/files.js et par dispoteam/audio/vertrag.js, pour qu'un
// contrat pur (logic.js, service worker) n'ait pas à tirer storage.js.
export const DATEI_DATA_URL_MAX = 3400000; export const DATEI_DATA_URL_MAX_4MB = 5500000;   // HF20 (17.11.2026) : ~4 Mo de fichier, lue par lib/files.js sous la clé datei:groesse_4mb seulement ; la borne ci-contre reste celle des Sprachnachrichten et de la Projektierung
