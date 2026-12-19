export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://business-directory.vercel.app';
  return { rules: [{ userAgent: ['*', 'GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'], allow: '/' }], sitemap: `${baseUrl}/sitemap.xml` };
}