import mdAshfaq from '@/assets/images/team/md-ashfaq.webp';
import claudeAi from '@/assets/images/team/claude-ai.webp';

/**
 * Team members shown in the diagram (each one sits at the tip of a light beam from the logo).
 *
 * role       label under the portrait (also links the member to its beam in arrows.data.js)
 * color      label style, see src/assets/styles/tags.css (.tag--<color>)
 * image      portrait (square, shown in a circle)
 * background colour behind the portrait   ring  inner edge highlight of the circle
 * x, y, size, label          position / size / label font on wide screens (≥ 1440px), in px of a 1440px frame
 * nx, ny, nsize, nlabel,
 * nlift, nlabelw             the same on smaller screens (358px-wide frame; ny includes a 248 offset)
 */
export const members = [
  {
    role: 'Md Ashfaq',
    color: 'blue',
    image: mdAshfaq,
    background: '#141e29',
    ring: 'var(--shadow-blue)',
    x: 1173,
    y: 8,
    size: 160,
    label: 16,
    nx: 23,
    ny: 541,
    nsize: 96,
    nlabel: 11,
    nlift: 22,
    nlabelw: 94,
  },
  {
    role: 'Claude AI',
    color: 'orange',
    image: claudeAi,
    background: '#141e29',
    ring: '0 -3px 0 0 rgba(150, 70, 20, 0.35) inset, 0 2px 0 0 rgba(255, 200, 160, 0.45) inset, 0 0 0 1px rgba(255, 170, 110, 0.7) inset',
    x: 1179,
    y: 321,
    size: 160,
    label: 16,
    nx: 242,
    ny: 539,
    nsize: 96,
    nlabel: 11,
    nlift: 22,
    nlabelw: 94,
  },
];
