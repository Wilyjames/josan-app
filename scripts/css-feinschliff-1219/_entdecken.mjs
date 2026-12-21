#!/usr/bin/env node
// ⚠ HORS SERVICE (K-GARDES-T6, C3, 19.12 ; R1 de K-REVUE-5 ; RÈGLE SERVEUR v3 = ordre n°52 de COORD2).
// Ce script pilotait l'app COMPLÈTE servie par un serveur vite de DEV (127.0.0.1:5199) avec Chromium. Ce serveur LIT et SERT les
// modules de paie que l'app importe, et son scan des dépendances (rolldown, natif) lit toute l'app hors de la wache. Règle n°52 :
// aucun serveur de l'app sans paieBouchonVite monté + wache stricte + contre-épreuve ; sur la prod, paieBouchonVite n'existe pas.
// Il REFUSE donc de démarrer : process.exit(2) est sa PREMIÈRE instruction, et il n'a AUCUN import statique (un import statique
// s'exécute AVANT le corps du module). Le banc src/__tests__/gardes-t6-1219/hors-service-1219.test.js le vérifie.
// Rendu permis à la place : harnais setContent (DOM synthétique) ou rendu statique (react-dom/server → fichier → file://), http(s) aborté.
// L'ancien corps reste lisible dans l'histoire git : git show be0b77c3a3:scripts/css-feinschliff-1219/_entdecken.mjs
// (code de sortie 2, sans message : afficher un avertissement serait déjà une instruction avant la sortie)
process.exit(2);
