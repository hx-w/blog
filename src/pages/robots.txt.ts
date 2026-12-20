import type { APIRoute } from "astro";

const AI_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
];

const getRobotsTxt = (sitemapURL: URL, llmsURL: URL) =>
  [
    "User-agent: *",
    "Allow: /",
    "",
    ...AI_CRAWLERS.flatMap(bot => [`User-agent: ${bot}`, "Allow: /", ""]),
    `Sitemap: ${sitemapURL.href}`,
    `# LLMs: ${llmsURL.href}`,
    "",
  ].join("\n");

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL("sitemap-index.xml", site);
  const llmsURL = new URL("llms.txt", site);
  return new Response(getRobotsTxt(sitemapURL, llmsURL), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
