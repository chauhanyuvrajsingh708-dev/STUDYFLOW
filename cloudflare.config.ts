import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "studyflow",
    compatibilityDate: "2026-12-28",
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
