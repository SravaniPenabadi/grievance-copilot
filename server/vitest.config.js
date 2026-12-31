import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup.js"],
    // Set before any module loads, so dotenv never pulls real Atlas credentials in tests
    env: {
      NODE_ENV: "test",
      JWT_SECRET: "test-secret-test-secret-test-secret",
      MONGODB_URI: "mongodb://127.0.0.1:27017/unused",
      CLIENT_URL: "http://localhost:5173",
    },
    testTimeout: 30000,
    hookTimeout: 180000, // first run downloads a mongod binary
  },
});