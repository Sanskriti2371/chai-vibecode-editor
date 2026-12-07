import type { TemplateFolder } from "@/modules/playground/lib/path-to-json";

export type TemplateKey =
  | "REACT"
  | "NEXTJS"
  | "EXPRESS"
  | "VUE"
  | "HONO"
  | "ANGULAR";

const defaultTemplates: Record<TemplateKey, TemplateFolder> = {
  REACT: {
    folderName: "react-ts",
    items: [
      {
        filename: "package",
        fileExtension: "json",
        content: JSON.stringify(
          {
            name: "react-starter",
            private: true,
            version: "0.0.0",
            type: "module",
            scripts: {
              dev: "vite --port 3000",
              start: "vite --port 3000",
              build: "vite build",
            },
            dependencies: {
              react: "^18.3.1",
              "react-dom": "^18.3.1",
            },
            devDependencies: {
              "@vitejs/plugin-react": "^4.3.4",
              vite: "^5.4.11",
            },
          },
          null,
          2
        ),
      },
      {
        filename: "vite.config",
        fileExtension: "js",
        content: `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
`,
      },
      {
        filename: "index",
        fileExtension: "html",
        content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Starter</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,
      },
      {
        folderName: "src",
        items: [
          {
            filename: "main",
            fileExtension: "jsx",
            content: `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
`,
          },
          {
            filename: "App",
            fileExtension: "jsx",
            content: `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem" }}>
      <h1>React Playground</h1>
      <p>Edit <code>src/App.jsx</code> and save to update the preview.</p>
      <button onClick={() => setCount((c) => c + 1)}>
        Count: {count}
      </button>
    </main>
  );
}
`,
          },
          {
            filename: "index",
            fileExtension: "css",
            content: `body {
  margin: 0;
  background: #0f172a;
  color: #f8fafc;
}
button {
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  border: 1px solid #475569;
  background: #1e293b;
  color: #f8fafc;
  cursor: pointer;
}
`,
          },
        ],
      },
    ],
  },

  NEXTJS: {
    folderName: "nextjs-new",
    items: [
      {
        filename: "package",
        fileExtension: "json",
        content: JSON.stringify(
          {
            name: "nextjs-starter",
            private: true,
            version: "0.1.0",
            scripts: {
              dev: "next dev -p 3000",
              start: "next dev -p 3000",
              build: "next build",
            },
            dependencies: {
              next: "14.2.25",
              react: "^18.3.1",
              "react-dom": "^18.3.1",
            },
          },
          null,
          2
        ),
      },
      {
        folderName: "app",
        items: [
          {
            filename: "layout",
            fileExtension: "js",
            content: `export const metadata = {
  title: "Next.js Playground",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, padding: "2rem" }}>
        {children}
      </body>
    </html>
  );
}
`,
          },
          {
            filename: "page",
            fileExtension: "js",
            content: `export default function HomePage() {
  return (
    <main>
      <h1>Next.js Playground</h1>
      <p>Edit <code>app/page.js</code> to get started.</p>
    </main>
  );
}
`,
          },
        ],
      },
    ],
  },

  EXPRESS: {
    folderName: "express-simple",
    items: [
      {
        filename: "package",
        fileExtension: "json",
        content: JSON.stringify(
          {
            name: "express-starter",
            version: "1.0.0",
            type: "module",
            scripts: {
              start: "node index.js",
              dev: "node index.js",
            },
            dependencies: {
              express: "^4.21.2",
            },
          },
          null,
          2
        ),
      },
      {
        filename: "index",
        fileExtension: "js",
        content: `import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (_req, res) => {
  res.send(\`
    <main style="font-family: system-ui, sans-serif; padding: 2rem;">
      <h1>Express Playground</h1>
      <p>Server running on port \${PORT}. Try <a href="/api/health">/api/health</a>.</p>
    </main>
  \`);
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(\`Express server listening on http://localhost:\${PORT}\`);
});
`,
      },
    ],
  },

  VUE: {
    folderName: "vue",
    items: [
      {
        filename: "package",
        fileExtension: "json",
        content: JSON.stringify(
          {
            name: "vue-starter",
            private: true,
            version: "0.0.0",
            type: "module",
            scripts: {
              dev: "vite --port 3000",
              start: "vite --port 3000",
              build: "vite build",
            },
            dependencies: {
              vue: "^3.5.13",
            },
            devDependencies: {
              "@vitejs/plugin-vue": "^5.2.1",
              vite: "^5.4.11",
            },
          },
          null,
          2
        ),
      },
      {
        filename: "vite.config",
        fileExtension: "js",
        content: `import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
});
`,
      },
      {
        filename: "index",
        fileExtension: "html",
        content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vue Starter</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
`,
      },
      {
        folderName: "src",
        items: [
          {
            filename: "main",
            fileExtension: "js",
            content: `import { createApp } from "vue";
import App from "./App.vue";

createApp(App).mount("#app");
`,
          },
          {
            filename: "App",
            fileExtension: "vue",
            content: `<script setup>
import { ref } from "vue";
const count = ref(0);
</script>

<template>
  <main style="font-family: system-ui, sans-serif; padding: 2rem;">
    <h1>Vue Playground</h1>
    <p>Edit <code>src/App.vue</code> to customize this app.</p>
    <button @click="count++">Count: {{ count }}</button>
  </main>
</template>
`,
          },
        ],
      },
    ],
  },

  HONO: {
    folderName: "hono-nodejs-starter",
    items: [
      {
        filename: "package",
        fileExtension: "json",
        content: JSON.stringify(
          {
            name: "hono-starter",
            version: "1.0.0",
            type: "module",
            scripts: {
              start: "node index.js",
              dev: "node index.js",
            },
            dependencies: {
              "@hono/node-server": "^1.13.7",
              hono: "^4.6.16",
            },
          },
          null,
          2
        ),
      },
      {
        filename: "index",
        fileExtension: "js",
        content: `import { serve } from "@hono/node-server";
import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) =>
  c.html(\`
    <main style="font-family: system-ui, sans-serif; padding: 2rem;">
      <h1>Hono Playground</h1>
      <p>Try <a href="/api/hello">/api/hello</a>.</p>
    </main>
  \`)
);

app.get("/api/hello", (c) => c.json({ message: "Hello from Hono!" }));

const port = Number(process.env.PORT) || 3000;
serve({ fetch: app.fetch, port }, () => {
  console.log(\`Hono server listening on http://localhost:\${port}\`);
});
`,
      },
    ],
  },

  ANGULAR: {
    folderName: "angular",
    items: [
      {
        filename: "package",
        fileExtension: "json",
        content: JSON.stringify(
          {
            name: "angular-starter",
            version: "0.0.0",
            type: "module",
            scripts: {
              start: "vite --port 3000",
              dev: "vite --port 3000",
              build: "vite build",
            },
            devDependencies: {
              vite: "^5.4.11",
            },
          },
          null,
          2
        ),
      },
      {
        filename: "index",
        fileExtension: "html",
        content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Angular Starter</title>
  </head>
  <body style="font-family: system-ui, sans-serif; padding: 2rem;">
    <app-root></app-root>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
`,
      },
      {
        folderName: "src",
        items: [
          {
            filename: "main",
            fileExtension: "js",
            content: `const root = document.querySelector("app-root");
if (root) {
  root.innerHTML = \`
    <main>
      <h1>Angular Starter Playground</h1>
      <p>Edit <code>src/main.js</code> and <code>index.html</code> to build your app.</p>
    </main>
  \`;
}
`,
          },
        ],
      },
    ],
  },
};

/**
 * Returns a built-in starter TemplateFolder when local `vibecode-starters` files are unavailable.
 */
export function getDefaultTemplate(templateKey: TemplateKey): TemplateFolder {
  return structuredClone(defaultTemplates[templateKey]);
}
