import { makeElement } from '../dom/element.js';
import { createButton, setButtonState } from '../dom/index.js';

interface SegmentedControlOptions<T extends string> {
  label: string;
  items: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

let segmentGroupCount = 0;

export function createSegmentedControl<T extends string>({
  label,
  items,
  value,
  onChange,
}: SegmentedControlOptions<T>): { element: HTMLElement; setValue: (value: T) => void } {
  const element = makeElement('div', 'kl-segmented');
  element.setAttribute('role', 'radiogroup');
  element.setAttribute('aria-label', label);
  const name = `keids-lab-segment-${++segmentGroupCount}`;
  const inputs = new Map<T, HTMLInputElement>();

  for (const item of items) {
    const input = makeElement('input', 'kl-segmented__input');
    input.type = 'radio';
    input.name = name;
    input.value = item.value;
    input.addEventListener('change', () => {
      if (input.checked) onChange(item.value);
    });

    const mark = makeElement('span', 'kl-segmented__mark');
    mark.setAttribute('aria-hidden', 'true');
    const text = makeElement('span', 'kl-segmented__text', item.label);
    const face = makeElement('span', 'kl-segmented__face', mark, text);
    element.append(makeElement('label', 'kl-segmented__item', input, face));
    inputs.set(item.value, input);
  }

  const initial = inputs.get(value) ?? inputs.values().next().value;
  if (initial) initial.defaultChecked = true;

  return {
    element,
    setValue(next) {
      const input = inputs.get(next);
      if (input) input.checked = true;
    },
  };
}

interface AdaptiveSheetOptions {
  title: string;
  description?: string;
  content: HTMLElement;
  footer: HTMLElement;
  signal: AbortSignal;
}

const tabStopSelector = [
  'a[href]', 'button', 'input', 'select', 'textarea', 'summary', 'iframe', '[tabindex]', '[contenteditable]',
].join(', ');

function tabStops(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(tabStopSelector)).filter(element =>
    element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[inert]')
      && element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible',
  );
  const radios = candidates.filter((element): element is HTMLInputElement =>
    element instanceof HTMLInputElement && element.type === 'radio' && Boolean(element.name),
  );

  return candidates.filter(element => {
    if (!(element instanceof HTMLInputElement) || element.type !== 'radio' || !element.name) return true;
    const group = radios.filter(radio => radio.name === element.name && radio.form === element.form);
    return (group.find(radio => radio.checked) ?? group[0]) === element;
  }).sort((left, right) => (left.tabIndex || Infinity) - (right.tabIndex || Infinity));
}

let sheetCount = 0;

export function createAdaptiveSheet({
  title,
  description,
  content,
  footer,
  signal,
}: AdaptiveSheetOptions): { element: HTMLDialogElement; open: (trigger: HTMLElement) => void; close: () => void } {
  const element = makeElement('dialog', 'kl-sheet');
  element.setAttribute('aria-label', title);

  const heading = makeElement('h2', 'kl-sheet__title', title);
  heading.tabIndex = -1;
  heading.setAttribute('autofocus', '');
  const headerText = makeElement('div', 'kl-sheet__heading', heading);
  if (description) {
    const detail = makeElement('p', 'kl-sheet__description', description);
    detail.id = `keids-lab-sheet-${++sheetCount}-description`;
    element.setAttribute('aria-describedby', detail.id);
    headerText.append(detail);
  }

  const closeMark = makeElement('span', '', '×');
  closeMark.setAttribute('aria-hidden', 'true');
  const dismiss = makeElement('button', 'kl-sheet__dismiss', closeMark);
  dismiss.type = 'button';
  dismiss.setAttribute('aria-label', '닫기');

  const header = makeElement('header', 'kl-sheet__header', headerText, dismiss);
  const body = makeElement('div', 'kl-sheet__body', content);
  element.append(header, body, makeElement('div', 'kl-sheet__footer', footer));

  let opener: HTMLElement | undefined;
  let pressedBackdrop = false;

  function restoreFocus(): void {
    const target = opener;
    opener = undefined;
    pressedBackdrop = false;
    if (target?.isConnected && !signal.aborted) target.focus({ preventScroll: true });
  }

  function close(): void {
    if (element.open) element.close();
    restoreFocus();
  }

  function open(trigger: HTMLElement): void {
    if (signal.aborted || element.open || !element.isConnected) return;
    opener = trigger;
    element.showModal();
    body.scrollTop = 0;
    heading.focus({ preventScroll: true });
  }

  function hitsBackdrop(event: MouseEvent): boolean {
    if (event.target !== element) return false;
    const { top, right, bottom, left } = element.getBoundingClientRect();
    return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
  }

  dismiss.addEventListener('click', close, { signal });
  element.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  }, { signal });
  element.addEventListener('close', () => {
    if (!element.open) restoreFocus();
  }, { signal });
  element.addEventListener('pointerdown', event => {
    pressedBackdrop = event.isPrimary && event.button === 0 && hitsBackdrop(event);
  }, { signal });
  element.addEventListener('pointercancel', () => { pressedBackdrop = false; }, { signal });
  element.addEventListener('click', event => {
    const shouldDismiss = pressedBackdrop && hitsBackdrop(event);
    pressedBackdrop = false;
    if (shouldDismiss) close();
  }, { signal });
  element.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || event.defaultPrevented) return;
    const stops = tabStops(element);
    const first = stops[0];
    const last = stops.at(-1);
    const active = element.ownerDocument.activeElement;
    const startingPoint = active === heading || active === element;
    if (!first || !last || (event.shiftKey ? active === first || startingPoint : active === last)) {
      event.preventDefault();
      ((event.shiftKey ? last : first) ?? heading).focus();
    }
  }, { signal });
  signal.addEventListener('abort', () => {
    close();
    element.remove();
  }, { once: true });

  return { element, open, close };
}

interface ActionBarOptions {
  primaryLabel: string;
  secondaryLabel: string;
  onPrimary: () => void;
  onSecondary: () => void;
}

export function createActionBar({
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
}: ActionBarOptions): { element: HTMLElement; setPrimaryLabel: (label: string) => void } {
  const secondary = createButton({ label: secondaryLabel, variant: 'secondary', onClick: onSecondary });
  const primary = createButton({ label: primaryLabel, onClick: onPrimary });
  return {
    element: makeElement('footer', 'kl-action-bar', secondary, primary),
    setPrimaryLabel(label) { setButtonState(primary, { label }); },
  };
}
