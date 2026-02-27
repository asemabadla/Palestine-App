import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [
      react(),
      tailwindcss()
    ],
    define: {
      "process.env.GEMINI_API_KEY": JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src") // الأفضل أن تشير إلى مجلد src
      }
    },
    server: {
      // تعطيل HMR إذا كان هناك متغير بيئة DISABLE_HMR
      hmr: process.env.DISABLE_HMR !== "true"
    }
  };
});