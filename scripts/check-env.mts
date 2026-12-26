// Checks that every variable the app needs is set, without printing any value.
// Local: npm run check:env   On a host, the host's own variables are checked.
const required = [
  "DATABASE_URL",
  "NEON_AUTH_BASE_URL",
  "NEON_DATA_API_URL",
  "NEON_AUTH_COOKIE_SECRET",
  "NEON_BRANCH_ID",
  "NEON_FUNCTION_HOST_SUFFIX",
  "NEON_REALTIME_URL",
  "NEON_REALTIME_SECRET",
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_ENDPOINT_URL_S3",
  "AWS_REGION",
  "NEON_AI_GATEWAY_BASE_URL",
  "NEON_AI_GATEWAY_TOKEN",
];
const problems = required.filter((name) => !process.env[name]).map((name) => `${name} is missing`);
const secret = process.env.NEON_AUTH_COOKIE_SECRET;
if (secret && secret.length < 32) problems.push("NEON_AUTH_COOKIE_SECRET must be at least 32 characters");
console.log(problems.length ? problems.join("\n") : `All ${required.length} variables are set.`);
process.exitCode = problems.length ? 1 : 0;
