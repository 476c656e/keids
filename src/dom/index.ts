import { makeElement } from './element.js';

export interface ButtonState {
  label?: string;
  disabled?: boolean;
  loading?: boolean;
}

export interface ButtonOptions extends ButtonState {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  type?: 'button' | 'submit' | 'reset';
  onClick?: (event: MouseEvent) => void;
}

interface ButtonParts {
  label?: Text;
  spinner?: HTMLSpanElement;
  disabled: boolean;
  loading: boolean;
}

const buttonParts = new WeakMap<HTMLButtonElement, ButtonParts>();

export function createButton({
  label,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  onClick,
}: ButtonOptions): HTMLButtonElement {
  const labelNode = document.createTextNode(label);
  const button = makeElement('button', 'k-button', labelNode);
  button.dataset.variant = variant;
  button.dataset.size = size;
  button.type = type;
  buttonParts.set(button, { label: labelNode, disabled, loading });
  setButtonState(button, { disabled, loading });

  if (onClick) {
    button.addEventListener('click', (event) => {
      if (button.disabled || buttonParts.get(button)?.loading) {
        event.preventDefault();
        return;
      }
      onClick(event);
    });
  }

  return button;
}

export function setButtonState(button: HTMLButtonElement, { label, disabled, loading }: ButtonState): void {
  const parts = buttonParts.get(button) ?? { disabled: button.disabled, loading: false };
  if (label !== undefined) {
    if (parts.label?.parentNode === button) {
      parts.label.data = label;
    } else {
      parts.label = button.ownerDocument.createTextNode(label);
      button.replaceChildren(parts.label);
    }
  }

  parts.disabled = disabled ?? (parts.loading ? parts.disabled : button.disabled);
  parts.loading = loading ?? parts.loading;
  button.disabled = parts.disabled || parts.loading;

  if (parts.loading) {
    if (!parts.spinner) {
      parts.spinner = button.ownerDocument.createElement('span');
      parts.spinner.className = 'k-button__spinner';
      parts.spinner.setAttribute('aria-hidden', 'true');
    }
    if (parts.spinner.parentNode !== button) button.prepend(parts.spinner);
    button.setAttribute('aria-busy', 'true');
  } else {
    parts.spinner?.remove();
    button.removeAttribute('aria-busy');
  }

  buttonParts.set(button, parts);
}

export interface TextFieldOptions {
  label: string;
  id?: string;
  name?: string;
  type?: string;
  value?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  hidden?: boolean;
  required?: boolean;
  autoComplete?: string;
}

export interface TextFieldHandle {
  element: HTMLDivElement;
  input: HTMLInputElement;
  setError: (message?: string) => void;
}

let nextFieldId = 0;

export function createTextField({
  label,
  id,
  name,
  type = 'text',
  value,
  placeholder,
  hint,
  error,
  disabled = false,
  hidden = false,
  required = false,
  autoComplete,
}: TextFieldOptions): TextFieldHandle {
  let fieldId: string;
  do {
    fieldId = `keids-dom-field-${++nextFieldId}`;
  } while (document.getElementById(fieldId));

  const input = makeElement('input', 'k-field__input');
  input.id = id ?? fieldId;
  input.type = type;
  input.disabled = disabled;
  input.hidden = hidden;
  input.required = required;
  if (name !== undefined) input.name = name;
  if (value !== undefined) input.defaultValue = value;
  if (placeholder !== undefined) input.placeholder = placeholder;
  if (autoComplete !== undefined) input.setAttribute('autocomplete', autoComplete);

  const fieldLabel = makeElement('label', 'k-field__label', label);
  fieldLabel.htmlFor = input.id;
  const element = makeElement('div', 'k-field', fieldLabel, input);
  element.hidden = hidden || input.type === 'hidden';

  const hintId = `${fieldId}-hint`;
  if (hint) {
    const hintText = makeElement('p', 'k-field__hint', hint);
    hintText.id = hintId;
    element.append(hintText);
  }

  const errorText = makeElement('p', 'k-field__error');
  errorText.id = `${fieldId}-error`;

  function setError(message?: string): void {
    const descriptionIds = (input.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((descriptionId) => descriptionId && descriptionId !== hintId && descriptionId !== errorText.id);
    if (hint) descriptionIds.unshift(hintId);
    if (message) {
      errorText.textContent = message;
      if (errorText.parentNode !== element) element.append(errorText);
      input.setAttribute('aria-invalid', 'true');
      descriptionIds.unshift(errorText.id);
    } else {
      errorText.remove();
      input.removeAttribute('aria-invalid');
    }

    if (descriptionIds.length) input.setAttribute('aria-describedby', descriptionIds.join(' '));
    else input.removeAttribute('aria-describedby');
  }

  setError(error);
  return { element, input, setError };
}

export interface ChoiceOptions {
  label: string;
  checked?: boolean;
  disabled?: boolean;
  hideLabel?: boolean;
  onCheckedChange?: (next: boolean) => void;
}

export interface ChoiceHandle {
  element: HTMLLabelElement;
  input: HTMLInputElement;
}

function createChoice(control: 'switch' | 'checkbox', {
  label,
  checked = false,
  disabled = false,
  hideLabel = false,
  onCheckedChange,
}: ChoiceOptions): ChoiceHandle {
  const input = makeElement('input', 'k-choice__input');
  input.type = 'checkbox';
  input.defaultChecked = checked;
  input.disabled = disabled;
  if (control === 'switch') input.setAttribute('role', 'switch');
  if (onCheckedChange) {
    input.addEventListener('change', () => {
      if (!input.disabled) onCheckedChange(input.checked);
    });
  }

  const mark = makeElement('span', 'k-choice__mark');
  mark.setAttribute('aria-hidden', 'true');
  const controlElement = makeElement('span', 'k-choice__control', input, mark);
  const labelText = makeElement('span', hideLabel ? 'k-visually-hidden' : 'k-choice__label', label);
  const element = makeElement('label', 'k-choice', controlElement, labelText);
  element.dataset.control = control;

  return { element, input };
}

export function createSwitch(options: ChoiceOptions): ChoiceHandle {
  return createChoice('switch', options);
}

export function createCheckbox(options: ChoiceOptions): ChoiceHandle {
  return createChoice('checkbox', options);
}

export interface ListRowOptions {
  title: string | Node;
  description?: string | Node;
  leading?: string | Node;
  trailing?: string | Node;
}

export function createListRow({ title, description, leading, trailing }: ListRowOptions): HTMLDivElement {
  const main = makeElement('div', 'k-list-row__main');
  if (leading !== undefined) main.append(makeElement('div', 'k-list-row__leading', leading));

  const titleElement = makeElement('div', 'k-list-row__title', title);
  const copy = makeElement('div', 'k-list-row__copy', titleElement);
  if (description !== undefined) copy.append(makeElement('div', 'k-list-row__description', description));
  main.append(copy);

  const row = makeElement('div', 'k-list-row', main);
  if (trailing !== undefined) row.append(makeElement('div', 'k-list-row__trailing', trailing));
  return row;
}

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'danger';

export function createBadge(label: string, tone: BadgeTone = 'neutral'): HTMLSpanElement {
  const badge = makeElement('span', 'k-badge', label);
  badge.dataset.tone = tone;
  return badge;
}

export function createCard(...children: (string | Node)[]): HTMLDivElement {
  return makeElement('div', 'k-card', ...children);
}

export interface ToastHandle {
  element: HTMLDivElement;
  show: (message: string) => void;
  clear: () => void;
}

export function createToast(onDismiss?: () => void): ToastHandle {
  const status = makeElement('div', 'k-toast__message');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-atomic', 'true');
  const element = makeElement('div', 'k-visually-hidden', status);

  let dismiss: HTMLButtonElement | undefined;
  if (onDismiss) {
    const icon = makeElement('span', 'k-toast__close-icon');
    icon.setAttribute('aria-hidden', 'true');
    dismiss = makeElement('button', 'k-toast__dismiss', icon);
    dismiss.type = 'button';
    dismiss.setAttribute('aria-label', '알림 닫기');
    dismiss.addEventListener('click', () => {
      clear();
      onDismiss();
    });
  }

  function show(message: string): void {
    const visible = Boolean(message);
    element.classList.toggle('k-toast', visible);
    element.classList.toggle('k-visually-hidden', !visible);
    status.textContent = message;
    if (!dismiss) return;
    if (!visible) dismiss.remove();
    else if (dismiss.parentNode !== element) element.append(dismiss);
  }

  function clear(): void {
    show('');
  }

  return { element, show, clear };
}
