import { setTimeout as wait } from "node:timers/promises";

const pageUrl = new URL(process.env.PAGES_URL ?? "");
pageUrl.pathname = `${pageUrl.pathname.replace(/\/+$/, "")}/`;
pageUrl.search = "";
pageUrl.hash = "";

const htmlPages = [
  ["", "Headless Commerce"],
  ["product/atlas-modular-desk-kit/", "Atlas Modular Desk Kit | Headless Commerce"],
  ["checkout/", "Checkout demo | Headless Commerce"],
  ["guide/", "User Guide | Headless Commerce"],
  ["engineering/", "Engineering Quality | Headless Commerce"],
  ["docs/", "headless-commerce"],
  ["coverage/", "Code coverage report for All files"],
];
const attempts = 3;
const requestTimeoutMs = 8_000;

function readBadge(value) {
  const badge = JSON.parse(value);
  const message = badge?.message;

  if (
    badge?.schemaVersion !== 1 ||
    badge.label !== "coverage" ||
    typeof message !== "string" ||
    !/^\d+(?:\.\d+)?%$/.test(message) ||
    Number(message.slice(0, -1)) > 100 ||
    typeof badge.color !== "string" ||
    badge.color.trim() === ""
  ) {
    throw new Error("invalid coverage badge schema");
  }

  return badge;
}

let expectedBadge;
try {
  expectedBadge = readBadge(process.env.EXPECTED_COVERAGE_BADGE ?? "");
} catch (error) {
  throw new Error(`Invalid coverage badge from the build job: ${error.message}`, { cause: error });
}

async function check(path, status, contentType, matchesContent) {
  const url = new URL(path, pageUrl);

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        cache: "no-store",
        redirect: "manual",
        signal: AbortSignal.timeout(requestTimeoutMs),
      });

      if (response.status !== status) {
        await response.body?.cancel();
        throw new Error(`expected HTTP ${status}, received HTTP ${response.status}`);
      }

      if (contentType) {
        const receivedType = response.headers.get("content-type")?.split(";")[0];
        if (receivedType !== contentType) {
          await response.body?.cancel();
          throw new Error(`expected ${contentType}, received ${receivedType ?? "no content type"}`);
        }

        if (!matchesContent(await response.text())) {
          throw new Error("response content does not match the expected page or build badge");
        }
      } else {
        await response.body?.cancel();
      }

      console.info(`Verified HTTP ${status} ${url}`);
      return;
    } catch (error) {
      const message = `${url} (attempt ${attempt}/${attempts}): ${error.message}`;
      if (attempt === attempts) {
        throw new Error(message, { cause: error });
      }
      console.warn(message);
      await wait(3_000 * attempt);
    }
  }
}

const results = await Promise.allSettled([
  ...htmlPages.map(([path, title]) =>
    check(path, 200, "text/html", (html) => html.includes(`<title>${title}</title>`)),
  ),
  check("coverage-badge.json", 200, "application/json", (body) => {
    const badge = readBadge(body);
    return badge.message === expectedBadge.message && badge.color === expectedBadge.color;
  }),
  check("__pages-smoke-missing__/", 404),
]);

const failures = results.filter((result) => result.status === "rejected");
if (failures.length > 0) {
  console.error(`Published GitHub Pages verification failed for ${failures.length} URL(s).`);
  for (const { reason } of failures) {
    console.error(reason.message);
  }
  process.exitCode = 1;
}
