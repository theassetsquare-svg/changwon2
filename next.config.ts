import type { NextConfig } from "next";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

/* RSS 를 지금 쪽 내용으로 새로 쓴다 — 2026-12-27
   사이트를 만드는 곳이 `npx next build` 로 돌아 package.json 의 postbuild 가 불리지 않는다.
   그래서 만들기가 끝날 때(본체 프로세스가 0 으로 끝날 때 한 번) 여기서 부른다. 고장 나도 사이트 만들기는 그대로 간다. */
if (process.argv[2] === "build" && /[\\/]next(\.js)?$/.test(process.argv[1] || "")) {
  process.once("exit", (code) => {
    if (code || !existsSync("out/index.html")) return;
    try {
      execFileSync(process.execPath, ["scripts/rss-from-out.mjs", "out"], { stdio: "inherit" });
    } catch {}
  });
}

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
