import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { SITE } from "@/config";
import { getPath } from "@/utils/getPath";
import getSortedPosts from "@/utils/getSortedPosts";

const TOPIC_LABELS: Record<string, string> = {
  engineering: "Engineering & Workflows",
  graphics: "Computer Graphics & Geometry",
  algorithm: "Algorithms & Data Structures",
  cpp: "C++",
  devops: "DevOps & Infrastructure",
  "game-dev": "Game Development",
  tools: "Tools & Automation",
  python: "Python",
  scu: "SCU Campus Notes",
  life: "Life & Reflections",
};

const TOPIC_ORDER = Object.keys(TOPIC_LABELS);

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL(SITE.website)).origin;
  const posts = getSortedPosts(await getCollection("blog"));

  const grouped = new Map<string, typeof posts>();
  for (const post of posts) {
    const primaryTopic = post.data.tags[0] ?? "others";
    const list = grouped.get(primaryTopic) ?? [];
    list.push(post);
    grouped.set(primaryTopic, list);
  }

  const orderedTopics = [
    ...TOPIC_ORDER.filter(t => grouped.has(t)),
    ...[...grouped.keys()].filter(t => !TOPIC_ORDER.includes(t)).sort(),
  ];

  const lines: string[] = [
    `# ${SITE.title}`,
    "",
    `> ${SITE.desc}`,
    "",
    `Author: ${SITE.author} (${origin}/about/)`,
    `Language: ${SITE.lang}`,
    `GitHub: https://github.com/hx-w`,
    `DeepShape: https://deepshape.cn`,
    `Full corpus: ${origin}/llms-full.txt`,
    `RSS: ${origin}/rss.xml`,
    `Sitemap: ${origin}/sitemap-index.xml`,
    "",
    "Each article is available as HTML at `/posts/<slug>/` and as clean Markdown at `/posts/<slug>/index.md`.",
    "",
    "## Site Pages",
    "",
    `- [首页](${origin}/): 最新文章与站点入口`,
    `- [关于](${origin}/about/): 作者背景、研究与工程方向、联系方式`,
    `- [全部文章](${origin}/posts/): 按发布时间倒序的文章列表`,
    `- [标签](${origin}/tags/): 按主题与类型分组的文章索引`,
    `- [归档](${origin}/archives/): 按年份与月份归档`,
    `- [全文语料 (llms-full.txt)](${origin}/llms-full.txt): 全部已发布文章的纯 Markdown 合集`,
  ];

  for (const topic of orderedTopics) {
    const topicPosts = grouped.get(topic) ?? [];
    const label = TOPIC_LABELS[topic] ?? topic;
    lines.push("", `## ${label}`, "");
    for (const post of topicPosts) {
      const path = getPath(post.id, post.filePath);
      const url = `${origin}${path}/`;
      const mdUrl = `${origin}${path}/index.md`;
      const date = post.data.pubDatetime.toISOString().slice(0, 10);
      const tags = post.data.tags.join(", ");
      lines.push(
        `- [${post.data.title}](${url}) ([md](${mdUrl})) — ${date} [${tags}]: ${post.data.description}`
      );
    }
  }

  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
