import sdThumb from '@/assets/images/projects/site-director/thumb.webp';
import sdProblem from '@/assets/images/projects/site-director/problem.webp';
import sdBrief from '@/assets/images/projects/site-director/brief.webp';
import sdDemos from '@/assets/images/projects/site-director/demos.webp';
import sdData from '@/assets/images/projects/site-director/data.webp';

import kalkThumb from '@/assets/images/projects/kalk-studio/thumb.webp';
import kalkWall from '@/assets/images/projects/kalk-studio/wall.webp';
import kalkIndex from '@/assets/images/projects/kalk-studio/index.webp';
import kalkServices from '@/assets/images/projects/kalk-studio/services.webp';

import tideThumb from '@/assets/images/projects/tidewright/thumb.webp';
import tideResidency from '@/assets/images/projects/tidewright/residency.webp';
import tideSeasons from '@/assets/images/projects/tidewright/seasons.webp';
import tideLog from '@/assets/images/projects/tidewright/log.webp';
import tideApply from '@/assets/images/projects/tidewright/apply.webp';

import placeholderThumb from '@/assets/images/projects/no-project/thumb.webp';
import placeholderForest from '@/assets/images/projects/no-project/forest.webp';
import placeholderLandscape from '@/assets/images/projects/no-project/landscape.webp';

export const isVideoAsset = (src) => /\.(mp4|webm)(\?|$)/i.test(src || '');

const AI_TOOLS = 'Claude Code • Site Director';
const DESIGN_TOOLS = 'GSAP • ScrollTrigger • Lenis • our brain';

const records = [
  {
    slug: 'site-director',
    heroServices: 'Product Site, Motion & 3D',
    gallery: [sdThumb, sdBrief, sdDemos],
    thumb: sdThumb,
    thumbVideo: '',
    url: 'https://mdashfaqh14.github.io/site-director/',
    page: {
      index: '01',
      screeningDate: '21 Nov 2026',
      type: 'Product Website',
      focus: 'AI Developer Tool',
      aiTools: AI_TOOLS,
      designTools: 'GSAP • Lenis • Three.js / WebGL • our brain',
      panels: [
        {
          media: sdThumb,
          text: 'Site Director is an open-source skill that gives AI coding agents an art director’s process. The launch site had to prove the idea on sight, so the hero is set in huge, tightly tracked type and runs a live brand switcher inside a browser frame.',
        },
        {
          media: sdProblem,
          text: 'The story opens with the problem everyone recognises: the same purple gradient, centred headline and three icon cards on every AI-built page. Each cliché is named, then crossed off by the skill’s quality gate as you scroll.',
        },
        {
          media: sdBrief,
          text: 'Four interview answers turn into a creative brief in real time. The chat and the brief draft side by side, showing exactly how vague input becomes a direction, a motion style and a signature moment.',
        },
        {
          media: sdDemos,
          text: 'Three demo worlds, built from the same skill, sit in a stacked gallery — luxury 3D, a dark developer brand and Swiss precision — to show range rather than one house style.',
        },
        {
          media: sdData,
          text: 'The closing section backs the method with measurements from 17 award-winning sites, plotted as dot charts on a bold orange field. Every number is interactive.',
        },
      ],
    },
  },
  {
    slug: 'kalk-studio',
    heroServices: 'Web Design, Motion & Interaction',
    gallery: [kalkThumb, kalkWall, kalkIndex],
    thumb: kalkThumb,
    thumbVideo: '',
    url: 'https://mdashfaqh14.github.io/kalk-studio/',
    page: {
      index: '02',
      screeningDate: '22 Nov 2026',
      type: 'Studio Website',
      focus: 'Identity & Type Studio',
      aiTools: AI_TOOLS,
      designTools: DESIGN_TOOLS,
      panels: [
        {
          media: kalkThumb,
          text: 'KALK is a concept site for an independent identity, type and motion studio in Rotterdam. The brief: feel like a print studio that happens to be online — loud yellow, black ink and a wordmark that fills the screen.',
        },
        {
          media: kalkWall,
          text: 'The centrepiece is the Wall: twelve posters pinned to a grid that visitors can grab, throw and stack. Each poster is a project, and clicking one opens it. Portfolio browsing becomes play.',
        },
        {
          media: kalkIndex,
          text: 'For people who prefer a list, the Index sets every project in a condensed grotesk with client, discipline and year — fast to scan and as precise as a printed colophon.',
        },
        {
          media: kalkServices,
          text: 'Services are four large statements with timelines, followed by a ticker announcing the next booking window. The contact block copies the email on click, because that is what people actually want.',
        },
      ],
    },
  },
  {
    slug: 'tidewright',
    heroServices: 'Illustrated Website & Storytelling',
    gallery: [tideThumb, tideSeasons, tideLog],
    thumb: tideThumb,
    thumbVideo: '',
    url: 'https://mdashfaqh14.github.io/tidewright/',
    page: {
      index: '03',
      screeningDate: '22 Nov 2026',
      type: 'Campaign Website',
      focus: 'Writers’ Residency',
      aiTools: AI_TOOLS,
      designTools: DESIGN_TOOLS,
      panels: [
        {
          media: tideThumb,
          text: 'Tidewright is a concept site for a lighthouse residency where six writers spend twelve weeks offline. The opening scene is an illustrated night coast, with a turning beam and a sky of drifting stars, all drawn in code.',
        },
        {
          media: tideResidency,
          text: 'A small glowing jellyfish guides visitors down the page. The residency is explained in one sentence and three short notes — the room, the lamp, the boat — so the mood never gets buried in detail.',
        },
        {
          media: tideSeasons,
          text: 'Each season gets its own illustrated lighthouse: warm spring dawn, a rain-swept storm and a moonlit winter. Every one is written for a different kind of writer.',
        },
        {
          media: tideLog,
          text: 'A single entry from the keeper’s log, set large in italic serif, does the selling. It is specific, funny and quietly makes you want to apply.',
        },
        {
          media: tideApply,
          text: 'The page ends with a plain invitation: send ten pages and a paragraph. A calm, readable form keeps the spell intact right up to the last click.',
        },
      ],
    },
  },
  {
    slug: 'no-project',
    thumb: placeholderThumb,
    thumbVideo: '',
    page: null,
  },
  {
    slug: 'no-project-2',
    thumb: placeholderForest,
    thumbVideo: '',
    page: null,
  },
  {
    slug: 'no-project-3',
    thumb: placeholderLandscape,
    thumbVideo: '',
    page: null,
  },
];

const TITLES = {
  'site-director': 'Site Director',
  'kalk-studio': 'KALK Studio',
  tidewright: 'Tidewright',
  'no-project': 'Your project name',
  'no-project-2': 'Your project name',
  'no-project-3': 'Your project name',
};

export const PROJECTS = records.map((record, index) => ({
  slug: record.slug,
  index: String(index + 1).padStart(2, '0'),
  title: TITLES[record.slug],
  genre: record.page?.type ?? 'Don’t know',
  focus: record.page?.focus ?? 'Don’t know',
  date: record.page?.screeningDate ?? '- -',
  thumb: record.thumb,
  heroThumb: record.heroThumb ?? record.thumb,
  heroServices: record.heroServices ?? record.page?.type ?? '',
  gallery: record.gallery ?? [record.thumb],
  thumbVideo: record.thumbVideo,
  url: record.url ?? '',
  panels: record.page ? record.page.panels.map((panel) => panel.media) : [],
  page: record.page,
}));

export const CASE_STUDIES = PROJECTS.filter((project) => project.page);

export const padIndex = (n) => String(n).padStart(2, '0');

export const findProject = (slug) =>
  PROJECTS.find((project) => project.slug === slug) ?? null;

const PLACEHOLDER_NOTE =
  'Here will be your project Here will be your project Here will be your project Here will be your project Here will be your project Here will be your ';

export const PLACEHOLDER_PAGE = {
  index: padIndex(PROJECTS.length),
  screeningDate: '--',
  type: '--',
  focus: 'Don’t know',
  aiTools: AI_TOOLS,
  designTools: DESIGN_TOOLS,
  panels: Array.from({ length: 4 }, () => ({
    media: '',
    text: PLACEHOLDER_NOTE,
  })),
};

export const PLACEHOLDER_PROJECT = {
  slug: 'your-project',
  title: 'Your project name',
  genre: '--',
  focus: 'Don’t know',
  date: '--',
  thumb: placeholderThumb,
  thumbVideo: '',
  panels: [],
  page: null,
};
