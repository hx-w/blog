import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { SITE } from "@/config";
import { getPath } from "@/utils/getPath";
import getSortedPosts from "@/utils/getSortedPosts";

function cleanMarkdownBody(body: string | undefined) {
  return (body ?? "").replace(/<!--\s*more\s*-->\s*/gi, "").trim();
}

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL(SITE.website)).origin;
  const posts = getSortedPosts(await getCollection("blog"));

  const sections: string[] = [
    `# ${SITE.title}`,
    "",
    `> ${SITE.desc}`,
    "",
    `- Author: ${SITE.author}`,
    `- Website: ${origin}/`,
    `- About: ${origin}/about/`,
    `- Index: ${origin}/llms.txt`,
    `- Published posts: ${posts.length}`,
  ];

  for (const post of posts) {
    const path = getPath(post.id, post.filePath);
    const url = `${origin}${path}/`;
    const published = post.data.pubDatetime.toISOString().slice(0, 10);
    const modified = post.data.modDatetime
      ? post.data.modDatetime.toISOString().slice(0, 10)
      : null;

    sections.push(
      "",
      "---",
      "",
      `# ${post.data.title}`,
      "",
      `- URL: ${url}`,
      `- Author: ${post.data.author ?? SITE.author}`,
      `- Published: ${published}`,
      ...(modified ? [`- Updated: ${modified}`] : []),
      `- Tags: ${post.data.tags.join(", ")}`,
      `- Summary: ${post.data.description}`,
      "",
      cleanMarkdownBody(post.body)
    );
  }

  sections.push("");

  return new Response(sections.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
