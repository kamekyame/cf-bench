const baseUrl = new URL(Deno.env.get("CLOUDFRONT_URL")!);

// --------------------------------
// Cache Benchmark
// --------------------------------
Deno.bench({
  name: "Hit",
  group: "Cache",
  n: 50,
  fn: async () => {
    await fetch(new URL("/script-hit.js", baseUrl));
  },
});

Deno.bench({
  name: "Miss",
  group: "Cache",
  n: 50,
  fn: async () => {
    await fetch(new URL("/script-miss.js", baseUrl));
  },
});

Deno.bench({
  name: "RefreshHit",
  group: "Cache",
  n: 50,
  fn: async () => {
    await fetch(new URL("/script-refreshhit.js", baseUrl));
  },
});

// --------------------------------
// Lambda@Edge Benchmark
// --------------------------------
Deno.bench({
  name: "Viewer Request",
  group: "Lambda@Edge",
  n: 50,
  fn: async () => {
    await fetch(new URL("/script-le1.js", baseUrl));
  },
});

Deno.bench({
  name: "Viewer Request + Origin Request",
  group: "Lambda@Edge",
  n: 50,
  fn: async () => {
    await fetch(new URL("/script-le2.js", baseUrl));
  },
});

Deno.bench({
  name: "Viewer Request + Origin Request + Origin Response",
  group: "Lambda@Edge",
  n: 50,
  fn: async () => {
    await fetch(new URL("/script-le3.js", baseUrl));
  },
});

Deno.bench({
  name: "Viewer Request + Origin Request + Origin Response + Viewer Response",
  group: "Lambda@Edge",
  n: 50,
  fn: async () => {
    await fetch(new URL("/script-le4.js", baseUrl));
  },
});
