// Content for the adaptive homepage. Every line here comes from the
// existing case studies — the page (and the AI) only choose and order it.
const M = '../site-media/';

export const DIMS = [
  { id: 'product',  label: 'Product thinking',   short: 'Product',  line: 'Decides what to build and why, then ships it and reads the data.' },
  { id: 'ai',       label: 'AI behavior design', short: 'AI',       line: 'What the model may decide, what stays a rule, how it shows its work.' },
  { id: 'eng',      label: 'Ships in code',      short: 'Code',     line: 'React, Next.js, SwiftUI, FastAPI — the design runs in production.' },
  { id: 'systems',  label: 'Design systems',     short: 'Systems',  line: 'Tokens, governed components, Figma ↔ code.' },
  { id: 'ux',       label: 'Interaction & UX',   short: 'UX',       line: 'Flows, states and the unhappy path, designed before the happy one.' },
  { id: 'research', label: 'Research & data',    short: 'Data',     line: 'Evals, benchmarks, usage data and real-world evidence behind decisions.' },
];

export const WORKS = [
  {
    id: 'linger', title: 'Linger', kicker: 'AI companion · live', year: '2026',
    line: 'A life engine for AI characters: body clock, memory, values and attachment run under every character. Code decides how she feels and whether she speaks; the model only writes the words.',
    metric: 'Live on web, iOS & Android', role: 'Founder · design + full-stack',
    dims: { product: 3, ux: 2, ai: 3, eng: 3, research: 2 },
    tags: ['ai', 'consumer', 'voice', 'agents', 'mobile', 'founder', 'safety', 'memory'],
    media: { video: M + 'linger/linger-life-engine.mp4', poster: M + 'linger/life-engine-poster.jpg' },
    href: '../projects/linger.html', live: 'https://lingers.app',
  },
  {
    id: 'mystnight', title: 'MystNight', kicker: 'AI game host · live', year: '2026',
    line: 'An AI that hosts a murder mystery: it generates a locked case, plays every lying suspect, paces clues across 5–8 acts and judges the accusation, live. Bilingual, voiced, Stripe-monetized.',
    metric: 'Solo · design + full-stack', role: 'Solo · design + full-stack',
    dims: { product: 3, ux: 3, ai: 3, eng: 3, research: 1 },
    tags: ['ai', 'consumer', 'game', 'multiplayer', 'voice', 'monetization', 'founder', 'agents'],
    media: { img: M + 'mystnight/screens/tonight.jpg' },
    href: '../projects/mystnight.html', live: 'https://mystnight.com',
  },
  {
    id: 'bitez', title: 'Bitez', kicker: 'On-device AI · App Store', year: '2026',
    line: 'It picks one place, not fifty, and explains why in a sentence you would want to hear from a friend. Apple’s on-device model handles the language; the reasoning is on screen, every fact sourced.',
    metric: 'Live on the App Store', role: 'Founder · product AI designer',
    dims: { product: 3, ux: 3, ai: 2, eng: 3 },
    tags: ['ai', 'consumer', 'mobile', 'ios', 'founder', 'transparency', 'swiftui'],
    media: { img: M + 'home/bitez-1.jpg' },
    href: '../projects/bitez.html',
  },
  {
    id: 'director', title: 'Director', kicker: 'Multi-agent system', year: '2026',
    line: 'Turns 180,519 raw orders into a one-paragraph answer, routing through four specialised sub-agents, surfacing the rows behind every claim and benchmarking three router strategies.',
    metric: 'Router F1 0.94', role: 'Solo · design + engineering',
    dims: { ai: 3, eng: 3, research: 3, ux: 2, systems: 1 },
    tags: ['ai', 'agents', 'enterprise', 'data', 'evals', 'b2b', 'dashboard', 'transparency'],
    media: { img: M + 'director/demo-poster.jpg' },
    href: '../projects/director.html',
  },
  {
    id: 'translator', title: 'The Translator Pattern', kicker: 'AI pattern · policy', year: '2026',
    line: 'LLM translates, code decides. The model turns language into a typed plan; four deterministic gates (intent, parameters, confidence, policy) decide what happens. Tested on a refund bot against 6 attacks.',
    metric: '6/6 attacks blocked · 0 hallucinated refunds', role: 'Design + spec',
    dims: { ai: 3, product: 2, ux: 2, research: 2 },
    tags: ['ai', 'safety', 'policy', 'enterprise', 'fintech', 'agents', 'b2b', 'guardrails'],
    media: { gates: ['Intent', 'Parameters', 'Confidence', 'Policy'] },
    href: '../projects/aipattern.html',
  },
  {
    id: 'demon', title: 'Demon Rising', kicker: 'LLM in a game · Steam', year: '2026',
    line: 'A roguelike auto-battler where a local LLM runs your court. Designed fallback-first: pull the model out and the game still plays.',
    metric: '86% run completion · ≤ 8s AI turns', role: 'Design + LLM engineering',
    dims: { ai: 3, ux: 2, eng: 2, product: 2 },
    tags: ['ai', 'game', 'consumer', 'fallback', 'local-llm'],
    media: { video: M + 'demon/trailer.mp4', poster: M + 'demon/trailer-poster.jpg' },
    href: '../demon-rising/index.html',
  },
  {
    id: 'rag', title: 'Visual RAG Memory Map', kicker: 'Retrieval UX', year: '2026',
    line: 'A 2D view of an LLM’s long-term memory: 42 cards across 6 clusters. A query lights up the cluster it lands in and draws rays to the top matches with live scores. Retrieval made legible, not magic.',
    metric: '42 memories · 6 clusters', role: 'Solo · design + prototype',
    dims: { ai: 3, ux: 3, eng: 2, research: 1 },
    tags: ['ai', 'memory', 'retrieval', 'transparency', 'dataviz'],
    media: { video: M + 'rag/demo.mp4', poster: M + 'rag/demo-poster.jpg' },
    href: '../projects/rag.html',
  },
  {
    id: 'meridian', title: 'Meridian', kicker: 'Enterprise design system', year: '2026',
    line: 'A 3-tier token system, authored in Figma, published as a React library and used by a working banking dashboard. One mode switch re-themes the product.',
    metric: '288 tokens · 179 components', role: 'Design systems',
    dims: { systems: 3, eng: 3, ux: 2 },
    tags: ['systems', 'enterprise', 'fintech', 'dashboard', 'react', 'b2b', 'a11y'],
    media: { img: M + 'meridian/insights.png' },
    href: '../projects/meridian.html',
  },
  {
    id: 'mechapro', title: 'MechaPro', kicker: 'B2B e-commerce · client', year: '2025',
    line: 'Heavy-equipment e-commerce where one decision can be $20K: IA, configurator, trust modules and buyer flows.',
    metric: '$38K+ in the first 30 days', role: 'Client work',
    dims: { product: 2, ux: 3, research: 2 },
    tags: ['b2b', 'ecommerce', 'conversion', 'enterprise', 'client'],
    media: { img: '../B2B/mechapro-cover.jpg' },
    href: '../projects/mechapro.html',
  },
  {
    id: 'sage', title: 'SAGE AI receptionist', kicker: 'Client · AI · live', year: '2026',
    line: 'An assistant for a multi-program NYC learning center that classifies parent intent and holds boundaries on pricing.',
    metric: '~12% conversion', role: 'Client work',
    dims: { ai: 2, product: 2, ux: 2 },
    tags: ['ai', 'client', 'education', 'conversion', 'agents'],
    media: { text: 'Hi! I’m Shirely.\nWhich program brings\nyou here today?' },
    href: '../projects/sage.html',
  },
  {
    id: 'a11y', title: 'A11y Copilot', kicker: 'B2B · AI · accessibility', year: '2025',
    line: 'Explains WCAG violations in plain English and proposes design-level fixes, not just color-contrast tickets.',
    metric: 'WCAG 2.1 AA', role: 'Design',
    dims: { ai: 2, systems: 2, ux: 2 },
    tags: ['a11y', 'b2b', 'ai', 'systems', 'enterprise'],
    media: { img: M + 'works/01-A11y Copilot/004-image-e0f941_1d14b4b621804847979bbfefa903da1e~mv2.png' },
    href: '../projects/a11copilot.html',
  },
  {
    id: 'gather', title: 'Gather', kicker: 'Social · mobile', year: '2021',
    line: 'Designed around one question: how does a social product create trust between people who haven’t met yet?',
    metric: 'Trust between strangers', role: 'Design',
    dims: { ux: 3, product: 2, research: 2 },
    tags: ['consumer', 'social', 'mobile', 'trust'],
    media: { img: M + 'works/03-Gather/009-image-e0f941_c2ead29ccf724e4c995bf7e617fa1a1e~mv2.png' },
    href: '../projects/gather.html',
  },
];

// A lens = one "side" of Jestaz. Order + headline + which skills glow.
export const LENSES = {
  explore: {
    label: 'Just exploring', head: ['I design the decisions', 'AI products make.'],
    sub: 'Product designer who ships. Five years of product design, and AI products I took from idea to App Store myself.',
    dims: ['product', 'ai', 'eng'],
    order: ['linger', 'mystnight', 'meridian', 'bitez', 'director', 'translator', 'demon', 'rag', 'mechapro', 'sage', 'a11y', 'gather'],
  },
  ai: {
    label: 'AI product design', head: ['What the model decides,', 'and what stays a rule.'],
    sub: 'I design AI behavior: when it acts, when it asks, how it fails safely, and how it shows its work.',
    dims: ['ai', 'ux', 'product'],
    order: ['linger', 'mystnight', 'translator', 'bitez', 'director', 'rag', 'demon', 'sage', 'a11y'],
  },
  product: {
    label: 'Product / PM', head: ['From the problem', 'to the launch.'],
    sub: 'I own the product call: what to build, the business model, the launch, and what the usage data says next.',
    dims: ['product', 'research', 'ux'],
    order: ['linger', 'mystnight', 'bitez', 'mechapro', 'sage', 'translator', 'director', 'gather'],
  },
  deseng: {
    label: 'Design engineering', head: ['The design', 'is the running code.'],
    sub: 'React, Next.js, SwiftUI and FastAPI. I ship what I design, from component libraries to App Store apps.',
    dims: ['eng', 'systems', 'ux'],
    order: ['linger', 'bitez', 'meridian', 'mystnight', 'director', 'rag', 'demon'],
  },
  systems: {
    label: 'Design systems & enterprise', head: ['Systems for', 'high-stakes products.'],
    sub: 'Tokens, governed components and data-heavy dashboards for regulated, high-stakes B2B work.',
    dims: ['systems', 'ux', 'eng'],
    order: ['meridian', 'director', 'translator', 'mechapro', 'a11y', 'sage', 'linger'],
  },
  consumer: {
    label: 'Consumer & games', head: ['Products people', 'come back to.'],
    sub: 'Consumer apps and games where the AI has a personality, and the product still works without it.',
    dims: ['ux', 'product', 'ai'],
    order: ['mystnight', 'linger', 'demon', 'bitez', 'gather'],
  },
};

// Why a work is shown under a lens. Short, factual, from the case studies.
export const WHY = {
  ai: {
    linger: 'Code decides feelings and timing; the model only writes words.',
    mystnight: 'One AI plays every suspect and still has to judge fairly.',
    translator: 'Four deterministic gates stand between the model and money.',
    bitez: 'On-device model, reasoning on screen, every fact sourced.',
    director: 'Four sub-agents, every claim traced to raw rows.',
    rag: 'Makes retrieval visible so people can check it.',
    demon: 'Fallback-first: the game plays even without the model.',
  },
  product: {
    linger: 'Solo from idea to App Store, including subscriptions and launch.',
    mystnight: 'Designed the business model: subscriptions, passes, partners.',
    bitez: 'One decisive pick instead of fifty: a product bet, shipped.',
    mechapro: '$38K+ revenue in the first 30 days.',
    sage: '~12% conversion on a live client assistant.',
  },
  deseng: {
    linger: 'Next.js + Supabase, live on web, iOS and Android.',
    bitez: 'SwiftUI + Apple Foundation Models, on the App Store.',
    meridian: 'Figma variables published as a working React library.',
    director: 'FastAPI multi-agent system with benchmarks.',
  },
  systems: {
    meridian: '288 tokens, 179 governed components, one theme switch.',
    director: 'Data-heavy answers that cite their source rows.',
    translator: 'Policy gates for high-stakes actions like refunds.',
    a11y: 'WCAG fixes at the design level.',
  },
  consumer: {
    mystnight: 'Multiplayer, voiced, never plays the same way twice.',
    linger: 'Characters that text first and remember.',
    demon: '86% run completion on Steam.',
  },
};

export const PROOF = [
  { t: 'Live', s: 'on the App Store', k: ['product', 'deseng', 'consumer', 'explore', 'ai'] },
  { t: '6/6', s: 'adversarial prompts blocked', k: ['ai', 'systems'] },
  { t: 'F1 0.94', s: 'router benchmark', k: ['ai', 'systems', 'deseng'] },
  { t: '288', s: 'tokens · 179 components', k: ['systems', 'deseng'] },
  { t: '$38K', s: 'in 30 days (MechaPro)', k: ['product', 'systems'] },
  { t: '86%', s: 'run completion on Steam', k: ['consumer', 'ai'] },
  { t: 'WCAG 2.1 AA', s: 'measured', k: ['systems'] },
];

// Personal links: jestazyao.com/?for=<slug>
export const COMPANIES = {
  anthropic: ['Anthropic', 'ai'], openai: ['OpenAI', 'ai'], perplexity: ['Perplexity', 'ai'],
  decagon: ['Decagon', 'ai'], sierra: ['Sierra', 'ai'], harvey: ['Harvey', 'ai'], hex: ['Hex', 'product'],
  braintrust: ['Braintrust', 'deseng'], vercel: ['Vercel', 'deseng'], linear: ['Linear', 'deseng'],
  cursor: ['Cursor', 'deseng'], notion: ['Notion', 'deseng'], figma: ['Figma', 'systems'],
  rillet: ['Rillet', 'product'], ramp: ['Ramp', 'systems'], stripe: ['Stripe', 'systems'],
  suno: ['Suno', 'consumer'], pika: ['Pika', 'consumer'], roblox: ['Roblox', 'consumer'], discord: ['Discord', 'consumer'],
  elevenlabs: ['ElevenLabs', 'ai'], langchain: ['LangChain', 'ai'], rogo: ['Rogo', 'ai'], pylon: ['Pylon', 'deseng'],
  coderabbit: ['CodeRabbit', 'deseng'], citi: ['Citi', 'systems'], jpmorgan: ['J.P. Morgan', 'systems'],
};
