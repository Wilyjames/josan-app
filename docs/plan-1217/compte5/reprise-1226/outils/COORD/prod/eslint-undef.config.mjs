import globals from "globals";
import react from "eslint-plugin-react";
export default [{ files:["**/*.{js,jsx,mjs}"], linterOptions:{reportUnusedDisableDirectives:"off"}, languageOptions:{ecmaVersion:"latest",sourceType:"module",parserOptions:{ecmaFeatures:{jsx:true}},globals:{...globals.browser,...globals.node,...globals.worker,__APP_VERSION__:"readonly",__BUILD__:"readonly"}}, plugins:{react}, rules:{"no-undef":"error","react/jsx-no-undef":"error","react/jsx-uses-vars":"off"} }];
