import { forwardRef, useId } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    type = 'button',
    disabled,
    'aria-busy': ariaBusy,
    className,
    children,
    ...props
  },
  ref,
) {
  const busy = loading || ariaBusy === true || ariaBusy === 'true';

  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || ariaBusy}
      className={['k-button', className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-size={size}
    >
      {loading && <span className="k-button__spinner" aria-hidden="true" />}
      {children}
    </button>
  );
});

export interface TextFieldProps extends ComponentPropsWithoutRef<'input'> {
  label: string;
  hint?: string;
  error?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  {
    label,
    hint,
    error,
    id,
    hidden,
    type = 'text',
    className,
    'aria-describedby': describedBy,
    'aria-invalid': invalid,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${generatedId}-hint` : undefined;
  const errorId = error ? `${generatedId}-error` : undefined;
  const descriptionIds = [errorId, hintId, describedBy].filter(Boolean).join(' ');

  return (
    <div className="k-field" hidden={hidden || type === 'hidden'}>
      <label className="k-field__label" htmlFor={inputId}>{label}</label>
      <input
        {...props}
        ref={ref}
        id={inputId}
        hidden={hidden}
        type={type}
        className={['k-field__input', className].filter(Boolean).join(' ')}
        aria-invalid={error ? true : invalid}
        aria-describedby={descriptionIds || undefined}
      />
      {hintId && <p className="k-field__hint" id={hintId}>{hint}</p>}
      {errorId && <p className="k-field__error" id={errorId}>{error}</p>}
    </div>
  );
});

export interface CheckboxProps {
  label: string;
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  disabled?: boolean;
  hideLabel?: boolean;
}

export type SwitchProps = CheckboxProps;

function Choice({
  control,
  label,
  checked,
  onCheckedChange,
  disabled,
  hideLabel,
}: CheckboxProps & { control: 'checkbox' | 'switch' }) {
  return (
    <label className="k-choice" data-control={control} data-disabled={disabled || undefined}>
      <span className="k-choice__control">
        <input
          className="k-choice__input"
          type="checkbox"
          role={control === 'switch' ? 'switch' : undefined}
          checked={checked}
          disabled={disabled}
          onChange={(event) => onCheckedChange(event.currentTarget.checked)}
        />
        <span className="k-choice__mark" aria-hidden="true" />
      </span>
      <span className={hideLabel ? 'k-visually-hidden' : 'k-choice__label'}>{label}</span>
    </label>
  );
}

export function Checkbox(props: CheckboxProps) {
  return <Choice {...props} control="checkbox" />;
}

export function Switch(props: SwitchProps) {
  return <Choice {...props} control="switch" />;
}
