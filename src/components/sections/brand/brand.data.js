import star from '@/assets/images/brand/brand-1.gif';
import knot from '@/assets/images/brand/brand-2.gif';
import arrow from '@/assets/images/brand/brand-3.gif';
import people from '@/assets/images/brand/brand-4.gif';
import flower from '@/assets/images/brand/brand-5.gif';
import browser from '@/assets/images/brand/brand-6.gif';
import bookmark from '@/assets/images/brand/brand-7.gif';

const SPACE_EM = 0.3125;

const icon = (src, fontSize, spaces, size, rotate = 0) => ({
  src,
  gap: spaces * SPACE_EM,
  size: size / fontSize,
  rotate,
});

const desktop = (src, spaces, size, rotate) =>
  icon(src, 66, spaces, size, rotate);

const mobile = (src, spaces, size, rotate) =>
  icon(src, 26, spaces, size, rotate);

export const BRAND_LAYOUTS = {
  desktop: [
    {
      before: 'We partner',
      icon: desktop(star, 8, 126),
      after: 'with bold teams',
    },
    {
      before: 'to shape loose ideas',
      icon: desktop(knot, 9, 145, 15),
      after: 'into',
    },
    {
      before: 'a sharp plan,',
      icon: desktop(arrow, 9, 138, 13.23),
      after: 'swap',
    },
    {
      before: 'generic',
      icon: desktop(people, 8, 161),
      after: 'visuals for a',
    },
    {
      before: '',
      icon: desktop(flower, 7, 144, 10.86),
      after: 'distinct voice, and build',
    },
    {
      before: 'digital',
      icon: desktop(browser, 9, 125, -7.36),
      after: 'products that feel',
    },
    {
      before: 'simple and',
      icon: desktop(bookmark, 7, 100, 5.68),
      after: 'unmistakable.',
    },
  ],
  mobile: [
    { before: 'We partner', icon: mobile(star, 8, 56), after: 'with' },
    { before: '', icon: null, after: 'bold teams to shape' },
    {
      before: 'loose ideas',
      icon: mobile(knot, 9, 52, 15),
      after: 'into a',
    },
    {
      before: 'sharp plan,',
      icon: mobile(arrow, 9, 59, 13.23),
      after: 'swap',
    },
    {
      before: 'generic',
      icon: mobile(people, 8, 64),
      after: 'visuals',
    },
    {
      before: 'for a',
      icon: mobile(flower, 8, 56, 10.86),
      after: 'distinct',
    },
    { before: '', icon: null, after: 'voice, and build' },
    {
      before: 'digital',
      icon: mobile(browser, 8, 60, -7.5),
      after: 'products',
    },
    { before: '', icon: null, after: 'that feel simple' },
    {
      before: 'and',
      icon: mobile(bookmark, 8, 46, 6),
      after: 'unmistakable.',
    },
  ],
};

export const BRAND_TEXT = BRAND_LAYOUTS.desktop
  .map(({ before, after }) => [before, after].filter(Boolean).join(' '))
  .join(' ');
