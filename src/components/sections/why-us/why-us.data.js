import processPoster from '@/assets/images/why-us/process-poster.webp';
import builtPoster from '@/assets/images/why-us/built-poster.webp';
import processVideo from '@/assets/images/why-us/process.mp4';
import builtVideo from '@/assets/images/why-us/built.mp4';

export const cards = [
  {
    key: 'together',
    plate: 'var(--blue-100)',
    plateSide: 'top-left',
    title: 'All together',
    copy: 'Strategy, design and build in one team.',
    buttonVariant: 'blue',
    cta: 'No hand-offs between agencies — the people who plan it are the people who build it.',
  },
  {
    key: 'process',
    plate: 'var(--pink-400)',
    plateSide: 'top-right',
    title: 'Clear process',
    copy: 'Four stages, no surprises along the way.',
    buttonVariant: 'pink',
    cta: 'You always know what stage we are in, what comes next and what it costs.',
    video: processVideo,
    poster: processPoster,
  },
  {
    key: 'skills',
    plate: 'var(--orange-300)',
    plateSide: 'top-left',
    title: '30+ skill sets',
    copy: 'Specialists for every part of a launch.',
    buttonVariant: 'orange',
    cta: 'Design, engineering, AI video and media buying — all in-house, all on one plan.',
  },
  {
    key: 'built',
    plate: 'var(--lime-300)',
    plateSide: 'top-right',
    title: 'Built for you',
    copy: 'No templates. Work shaped to your goals.',
    buttonVariant: 'lime',
    cta: 'Every project starts from your goals, not from a package or a template.',
    video: builtVideo,
    poster: builtPoster,
  },
];
