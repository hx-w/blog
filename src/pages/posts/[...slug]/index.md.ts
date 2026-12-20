import type { APIRoute } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import { SITE } from "@/config";
import { getPath } from "@/utils/getPath";
import postFilter from "@/utils/postFilter";

export async function getStaticPaths() {
  const posts = await getCollection("blog").then(p => p.filter(postFilter));

  return posts.map(post => ({
    params: { slug: getPath(post.id, post.filePath, false) },
    props: post,
  }));
}

export const GET: APIRoute = async ({ props, site }) => {
  const post = props as CollectionEntry<"blog">;
  const origin = (site ?? new URL(SITE.website)).origin;
  const path = getPath(post.id, post.filePath);
  const canonicalUrl = `${origin}${path}/`;
  const published = post.data.pubDatetime.toISOString().slice(0, 10);
  const modified = post.data.modDatetime
    ? post.data.modDatetime.toISOString().slice(0, 10)
    : null;
  const body = (post.body ?? "").replace(/<!--\s*more\s*-->\s*/gi, "").trim();

  const lines = [
    `# ${post.data.title}`,
    "",
    `> ${post.data.description}`,
    "",
    `- URL: ${canonicalUrl}`,
    `- Author: ${post.data.author ?? SITE.author}`,
    `- Published: ${published}`,
    ...(modified ? [`- Updated: ${modified}`] : []),
    `- Tags: ${post.data.tags.join(", ")}`,
    "",
    body,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
