export type StudyCover = "marks" | "sentence" | "posts" | "pack" | "room";

export type Service = {
  title: string;
  line: string;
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
    lines: [string, string, string];
    line: string;
    marks: [string, string][];
  };
  services: {
    heading: string;
    intro: string;
    items: Service[];
  };
  homeWork: {
    heading: string;
    intro: string;
    all: string;
  };
  steps: {
    heading: string;
    items: { title: string; line: string }[];
  };
  close: {
    heading: string;
    line: string;
  };
  work: {
    heading: string;
    intro: string;
    gallery: string;
    list: string;
    kicker: string;
    enter: string;
    hintWalk: string;
    hintClick: string;
    hintOpen: string;
    hintBack: string;
    open: string;
    back: string;
    previous: string;
    next: string;
    photos: string;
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
  studies: Study[];
};
