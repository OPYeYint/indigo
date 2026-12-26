export type StudyCover = "marks" | "sentence" | "posts" | "pack" | "room";

export type Service = {
  title: string;
  line: string;
};

export type HighlightTone = "primary" | "success" | "info" | "warning" | "danger";

export type ContactChannelId =
  | "phone"
  | "messenger"
  | "facebook"
  | "viber"
  | "telegram"
  | "tiktok";

export type Highlight = {
  slug: string;
  title: string;
  post: string;
  detail: string[];
  tone: HighlightTone;
};

export type Study = {
  slug: string;
  name: string;
  service: string;
  problem: string;
  featured: boolean;
  cover: StudyCover;
  situation: string;
  decision: string;
  change: string;
};

export type Copy = {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    work: string;
    about: string;
    contact: string;
    menu: string;
    close: string;
    skip: string;
  };
  cta: {
    start: string;
    seeWork: string;
  };
  hero: {
    kicker: [string, string, string];
    meta: [string, string];
    rail: string;
    slogan: string;
    ticker: string[];
    lines: [string, string, string];
    line: string;
    marks: string[];
    scan: string[];
    stripLead: [string, string];
    stats: { value: string; label: string }[];
  };
  services: {
    heading: string;
    intro: string;
    items: Service[];
  };
  highlights: {
    heading: string;
    intro: string;
    read: string;
    back: string;
    work: string;
    items: Highlight[];
  };
  homeWork: {
    heading: string;
    intro: string;
    all: string;
  };
  steps: {
    heading: string;
    kicker: string;
    items: { title: string; line: string; notes?: string[] }[];
  };
  faqs: {
    heading: string;
    intro: string;
    items: { question: string; answer: string }[];
  };
  close: {
    heading: string;
    line: string;
  };
  work: {
    heading: string;
    gallery: string;
    list: string;
    hintWalk: string;
    hintOpen: string;
    open: string;
    back: string;
    previous: string;
    next: string;
    photos: string;
    projects: string;
  };
  about: {
    title: string;
    lead: string;
    body: string[];
    open: string;
  };
  contact: {
    title: string;
    line: string;
    call: string;
    message: string;
    channels: { id: ContactChannelId; name: string }[];
    name: string;
    email: string;
    need: string;
    timing: string;
    nameHint: string;
    emailHint: string;
    needHint: string;
    timingHint: string;
    send: string;
    sending: string;
    successTitle: string;
    successLine: string;
    error: string;
    invalidName: string;
    invalidEmail: string;
    invalidNeed: string;
    invalidTiming: string;
    emailNote: string;
  };
  caseStudy: {
    situation: string;
    decision: string;
    change: string;
    sample: string;
    back: string;
  };
  footer: {
    sample: string;
  };
  loading: string;
  studies: Study[];
};
