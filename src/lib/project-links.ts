import { withBasePath } from "@/lib/routing";

export const githubRepositoryUrl = (
  process.env.NEXT_PUBLIC_GITHUB_REPO_URL ?? "https://github.com/danielemasone/headless-commerce"
).replace(/\/+$/, "");

export const reportLinks = {
  coverage: withBasePath("/coverage/"),
  docs: withBasePath("/docs/"),
} as const;
