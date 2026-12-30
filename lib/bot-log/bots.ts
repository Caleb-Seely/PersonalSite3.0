// Which bots we recognise, from their User-Agent header.
// Kept free of Node imports so the proxy (middleware) can use it too.

export type BotKind =
  | 'ai-agent' // fetches a page because a person asked an AI about it
  | 'ai-search' // builds an AI search index
  | 'ai-crawler' // collects pages to train models
  | 'search' // classic search engine
  | 'social' // link previews in chat and social apps
  | 'seo' // SEO and marketing crawlers
  | 'archive' // archives and research crawls
  | 'monitor' // uptime checks
  | 'script' // curl, HTTP libraries, headless browsers
  | 'other'; // says it's a bot, but not one we know

export interface Bot {
  id: string;
  name: string;
  operator: string;
  kind: BotKind;
}

interface BotRule extends Bot {
  pattern: RegExp;
}

export const KIND_LABELS: Record<BotKind, string> = {
  'ai-agent': 'AI agent',
  'ai-search': 'AI search',
  'ai-crawler': 'AI training',
  search: 'Search engine',
  social: 'Link preview',
  seo: 'SEO crawler',
  archive: 'Archive',
  monitor: 'Uptime monitor',
  script: 'Script',
  other: 'Unknown bot',
};

// Order matters: more specific patterns come before the general ones they overlap with.
const RULES: BotRule[] = [
  // OpenAI
  { id: 'chatgpt-user', name: 'ChatGPT-User', operator: 'OpenAI', kind: 'ai-agent', pattern: /ChatGPT-User/i },
  { id: 'chatgpt-agent', name: 'ChatGPT Agent', operator: 'OpenAI', kind: 'ai-agent', pattern: /ChatGPT Agent|ChatGPT-Operator|Operator\/\d/i },
  { id: 'oai-searchbot', name: 'OAI-SearchBot', operator: 'OpenAI', kind: 'ai-search', pattern: /OAI-SearchBot/i },
  { id: 'gptbot', name: 'GPTBot', operator: 'OpenAI', kind: 'ai-crawler', pattern: /GPTBot/i },
  // Anthropic
  { id: 'claude-user', name: 'Claude-User', operator: 'Anthropic', kind: 'ai-agent', pattern: /Claude-User|Claude-Web/i },
  { id: 'claude-searchbot', name: 'Claude-SearchBot', operator: 'Anthropic', kind: 'ai-search', pattern: /Claude-SearchBot/i },
  { id: 'claudebot', name: 'ClaudeBot', operator: 'Anthropic', kind: 'ai-crawler', pattern: /ClaudeBot|anthropic-ai/i },
  // Perplexity
  { id: 'perplexity-user', name: 'Perplexity-User', operator: 'Perplexity', kind: 'ai-agent', pattern: /Perplexity-User/i },
  { id: 'perplexitybot', name: 'PerplexityBot', operator: 'Perplexity', kind: 'ai-search', pattern: /PerplexityBot/i },
  // Other AI
  { id: 'mistralai-user', name: 'MistralAI-User', operator: 'Mistral', kind: 'ai-agent', pattern: /MistralAI-User/i },
  { id: 'duckassistbot', name: 'DuckAssistBot', operator: 'DuckDuckGo', kind: 'ai-search', pattern: /DuckAssistBot/i },
  { id: 'youbot', name: 'YouBot', operator: 'You.com', kind: 'ai-search', pattern: /YouBot/i },
  { id: 'meta-externalfetcher', name: 'Meta-ExternalFetcher', operator: 'Meta', kind: 'ai-agent', pattern: /meta-externalfetcher/i },
  { id: 'meta-externalagent', name: 'Meta-ExternalAgent', operator: 'Meta', kind: 'ai-crawler', pattern: /meta-externalagent/i },
  { id: 'applebot-extended', name: 'Applebot-Extended', operator: 'Apple', kind: 'ai-crawler', pattern: /Applebot-Extended/i },
  { id: 'bytespider', name: 'Bytespider', operator: 'ByteDance', kind: 'ai-crawler', pattern: /Bytespider/i },
  { id: 'amazonbot', name: 'Amazonbot', operator: 'Amazon', kind: 'ai-crawler', pattern: /Amazonbot/i },
  { id: 'cohere-ai', name: 'cohere-ai', operator: 'Cohere', kind: 'ai-crawler', pattern: /cohere-ai|cohere-training/i },
  { id: 'ccbot', name: 'CCBot', operator: 'Common Crawl', kind: 'ai-crawler', pattern: /CCBot/i },
  { id: 'diffbot', name: 'Diffbot', operator: 'Diffbot', kind: 'ai-crawler', pattern: /Diffbot/i },
  { id: 'timpibot', name: 'Timpibot', operator: 'Timpi', kind: 'ai-crawler', pattern: /Timpibot/i },
  { id: 'imagesiftbot', name: 'ImagesiftBot', operator: 'Hive', kind: 'ai-crawler', pattern: /ImagesiftBot/i },
  // Search engines
  { id: 'google-inspectiontool', name: 'Google-InspectionTool', operator: 'Google', kind: 'search', pattern: /Google-InspectionTool/i },
  { id: 'googleother', name: 'GoogleOther', operator: 'Google', kind: 'search', pattern: /GoogleOther/i },
  { id: 'adsbot-google', name: 'AdsBot-Google', operator: 'Google', kind: 'search', pattern: /AdsBot-Google/i },
  { id: 'googlebot', name: 'Googlebot', operator: 'Google', kind: 'search', pattern: /Googlebot/i },
  { id: 'bingbot', name: 'Bingbot', operator: 'Microsoft', kind: 'search', pattern: /bingbot|msnbot|BingPreview/i },
  { id: 'applebot', name: 'Applebot', operator: 'Apple', kind: 'search', pattern: /Applebot/i },
  { id: 'duckduckbot', name: 'DuckDuckBot', operator: 'DuckDuckGo', kind: 'search', pattern: /DuckDuckBot|DuckDuckGo-Favicons-Bot/i },
  { id: 'yandexbot', name: 'YandexBot', operator: 'Yandex', kind: 'search', pattern: /Yandex/i },
  { id: 'baiduspider', name: 'Baiduspider', operator: 'Baidu', kind: 'search', pattern: /Baiduspider/i },
  { id: 'petalbot', name: 'PetalBot', operator: 'Huawei', kind: 'search', pattern: /PetalBot/i },
  { id: 'seznambot', name: 'SeznamBot', operator: 'Seznam', kind: 'search', pattern: /SeznamBot/i },
  { id: 'mojeekbot', name: 'MojeekBot', operator: 'Mojeek', kind: 'search', pattern: /MojeekBot/i },
  { id: 'kagibot', name: 'Kagibot', operator: 'Kagi', kind: 'search', pattern: /Kagibot/i },
  // Link previews
  { id: 'slackbot', name: 'Slackbot', operator: 'Slack', kind: 'social', pattern: /Slackbot/i },
  { id: 'discordbot', name: 'Discordbot', operator: 'Discord', kind: 'social', pattern: /Discordbot/i },
  { id: 'twitterbot', name: 'Twitterbot', operator: 'X', kind: 'social', pattern: /Twitterbot/i },
  { id: 'linkedinbot', name: 'LinkedInBot', operator: 'LinkedIn', kind: 'social', pattern: /LinkedInBot/i },
  { id: 'facebookexternalhit', name: 'facebookexternalhit', operator: 'Meta', kind: 'social', pattern: /facebookexternalhit|FacebookBot|facebookcatalog/i },
  { id: 'whatsapp', name: 'WhatsApp', operator: 'Meta', kind: 'social', pattern: /WhatsApp/i },
  { id: 'telegrambot', name: 'TelegramBot', operator: 'Telegram', kind: 'social', pattern: /TelegramBot/i },
  { id: 'redditbot', name: 'redditbot', operator: 'Reddit', kind: 'social', pattern: /redditbot/i },
  { id: 'pinterestbot', name: 'Pinterestbot', operator: 'Pinterest', kind: 'social', pattern: /Pinterest/i },
  { id: 'skypeuripreview', name: 'SkypeUriPreview', operator: 'Microsoft', kind: 'social', pattern: /SkypeUriPreview/i },
  { id: 'embedly', name: 'Embedly', operator: 'Embedly', kind: 'social', pattern: /Embedly/i },
  // SEO
  { id: 'ahrefsbot', name: 'AhrefsBot', operator: 'Ahrefs', kind: 'seo', pattern: /AhrefsBot|AhrefsSiteAudit/i },
  { id: 'semrushbot', name: 'SemrushBot', operator: 'Semrush', kind: 'seo', pattern: /SemrushBot|SiteAuditBot/i },
  { id: 'mj12bot', name: 'MJ12bot', operator: 'Majestic', kind: 'seo', pattern: /MJ12bot/i },
  { id: 'dotbot', name: 'DotBot', operator: 'Moz', kind: 'seo', pattern: /DotBot|rogerbot/i },
  { id: 'dataforseobot', name: 'DataForSeoBot', operator: 'DataForSEO', kind: 'seo', pattern: /DataForSeoBot/i },
  { id: 'screaming-frog', name: 'Screaming Frog', operator: 'Screaming Frog', kind: 'seo', pattern: /Screaming Frog/i },
  // Archives
  { id: 'ia-archiver', name: 'Internet Archive', operator: 'Internet Archive', kind: 'archive', pattern: /archive\.org_bot|ia_archiver|Wayback/i },
  // Monitors
  { id: 'uptimerobot', name: 'UptimeRobot', operator: 'UptimeRobot', kind: 'monitor', pattern: /UptimeRobot/i },
  { id: 'pingdom', name: 'Pingdom', operator: 'Pingdom', kind: 'monitor', pattern: /Pingdom/i },
  { id: 'betterstack', name: 'Better Stack', operator: 'Better Stack', kind: 'monitor', pattern: /Better Uptime|BetterStack/i },
  // Scripts and headless browsers
  { id: 'headless-chrome', name: 'Headless Chrome', operator: 'Someone’s script', kind: 'script', pattern: /HeadlessChrome/i },
  { id: 'curl', name: 'curl', operator: 'Someone’s terminal', kind: 'script', pattern: /^curl\//i },
  { id: 'wget', name: 'Wget', operator: 'Someone’s terminal', kind: 'script', pattern: /^Wget\//i },
  { id: 'python', name: 'Python', operator: 'Someone’s script', kind: 'script', pattern: /python-requests|python-httpx|python-urllib|aiohttp|Python\//i },
  { id: 'go-http-client', name: 'Go-http-client', operator: 'Someone’s script', kind: 'script', pattern: /Go-http-client/i },
  { id: 'node', name: 'Node.js', operator: 'Someone’s script', kind: 'script', pattern: /node-fetch|axios\/|undici|^node$/i },
  { id: 'okhttp', name: 'OkHttp', operator: 'Someone’s app', kind: 'script', pattern: /okhttp/i },
  { id: 'java', name: 'Java', operator: 'Someone’s script', kind: 'script', pattern: /^Java\/|Apache-HttpClient/i },
];

// Anything else that admits to being a bot gets its own entry, named after the token it used.
const GENERIC = /([a-z0-9][\w.-]*(?:bot|crawler|spider|scraper|fetcher))\b/i;

export function classifyBot(userAgent: string | null | undefined): Bot | null {
  const ua = (userAgent ?? '').trim();
  if (!ua) return null;

  for (const { pattern, ...bot } of RULES) {
    if (pattern.test(ua)) return bot;
  }

  const match = ua.match(GENERIC);
  if (match) {
    const name = match[1].slice(0, 40);
    const slug = name.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
    if (slug) return { id: `other-${slug}`, name, operator: 'Unknown', kind: 'other' };
  }
  return null;
}
