import { registerHooks } from "node:module";
registerHooks({ resolve(s,c,n){ if(s==="@electric-sql/pglite") return {url:"file:///tmp/claude-0/s/687327223214/scratchpad/pg/shim.mjs",shortCircuit:true}; return n(s,c); } });
