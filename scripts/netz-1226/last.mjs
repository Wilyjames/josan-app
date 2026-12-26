// Eine beladene Maschine : n Rechner im Kreis. node scripts/netz-1226/last.mjs 8  (Ende : den Prozess beenden)
import { Worker } from "node:worker_threads"; for (let i = 0; i < Number(process.argv[2] || 8); i++) new Worker("let x = 1; for (;;) x = Math.sin(x) + 1;", { eval: true });
