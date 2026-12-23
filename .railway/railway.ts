import { defineRailway, github, preserve, project, service, volume } from "railway/iac";

export default defineRailway(() => {
  const region = "asia-southeast1-eqsg3a";

  // Only the people list is persisted; it lives at DATA_DIR (/app/data).
  const data = volume("bill-splitter-data", { region, sizeMB: 5000 });

  const billSplitter = service("bill-splitter", {
    source: github("aakarshsingh/bill-splitter", { checkSuites: true }),
    healthcheck: "/api/health",
    replicas: { [region]: 1 },
    volumeMounts: { "/app/data": data },
    domains: [{ domain: "split.aakarsh.app", port: 3001 }],
    env: {
      ANTHROPIC_API_KEY: preserve(),
      APP_PASSWORD: preserve(),
      DATA_DIR: preserve(),
      NODE_ENV: preserve(),
      PORT: preserve(),
    },
  });

  return project("split", {
    resources: [billSplitter, data],
  });
});
