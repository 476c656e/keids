import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Bell, BellRing, BookOpen,
  Check, ChevronRight, Component, Copy, CornerDownLeft, createElement as svg,
  Layers, LayoutGrid, List, Mail, Menu, Monitor, Moon, MousePointer2, Palette,
  PanelTop, Plus, Ruler, Search, SlidersHorizontal, SquareCheck, Sun, Tag, TextCursorInput,
  ToggleRight, Type, UserRound, X,
} from 'lucide';

export { makeElement as el } from '../dom/element';

const icons = {
  'arrow-down': ArrowDown, 'arrow-right': ArrowRight, 'arrow-up': ArrowUp,
  'arrow-up-right': ArrowUpRight, bell: Bell, 'bell-ring': BellRing,
  'book-open': BookOpen, check: Check, 'chevron-right': ChevronRight, component: Component,
  copy: Copy, 'corner-down-left': CornerDownLeft, layers: Layers, 'layout-grid': LayoutGrid,
  list: List, mail: Mail, menu: Menu, monitor: Monitor, moon: Moon, 'mouse-pointer': MousePointer2,
  palette: Palette, 'panel-top': PanelTop, plus: Plus, ruler: Ruler, search: Search,
  'sliders-horizontal': SlidersHorizontal,
  'square-check': SquareCheck, sun: Sun, tag: Tag, 'text-cursor-input': TextCursorInput,
  'toggle-right': ToggleRight, type: Type, 'user-round': UserRound, x: X,
};

export type IconName = keyof typeof icons;

export function icon(name: IconName, size = 16, strokeWidth = 1.8) {
  return svg(icons[name], {
    width: size, height: size, 'stroke-width': strokeWidth, 'aria-hidden': 'true', focusable: 'false',
  });
}
