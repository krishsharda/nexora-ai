import type { JobPost } from "./types";

export const SECTIONS: { key: "responsibilities" | "requirements" | "nice_to_have" | "benefits"; title: string }[] = [
  { key: "responsibilities", title: "What you'll do" },
  { key: "requirements", title: "What we're looking for" },
  { key: "nice_to_have", title: "Nice to have" },
  { key: "benefits", title: "What we offer" },
];

export function subtitle(post: JobPost) {
  return [post.location, post.employment_type].filter(Boolean).join(" · ");
}

export function advertText(post: JobPost) {
  const parts = [post.title, subtitle(post), post.intro];
  for (const { key, title } of SECTIONS) {
    if (post[key].length) parts.push(`${title}\n${post[key].map((item) => `- ${item}`).join("\n")}`);
  }
  parts.push(`How to apply\n${post.how_to_apply}`);
  return parts.filter(Boolean).join("\n\n");
}
