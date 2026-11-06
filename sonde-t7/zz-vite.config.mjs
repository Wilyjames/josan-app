import { mergeConfig } from "vite"; import basis from "./vite.config.js";
export default mergeConfig(basis, { cacheDir: "/dev/shm/rvh2b7/vitecache", server: { host: "127.0.0.1", port: 5199, strictPort: true, hmr: false } });
