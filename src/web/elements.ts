import { Bell, Check, Copy, Mail, Plus, SlidersHorizontal, UserRound, createElement as svg } from 'lucide';

export { makeElement as el } from '../dom/element';

const icons = {
  bell: Bell, check: Check, copy: Copy, mail: Mail, plus: Plus,
  'sliders-horizontal': SlidersHorizontal,
  'user-round': UserRound,
};

type IconName = keyof typeof icons;

export function icon(name: IconName, size = 16, strokeWidth = 1.8) {
  return svg(icons[name], {
    width: size, height: size, 'stroke-width': strokeWidth, 'aria-hidden': 'true', focusable: 'false',
  });
}
