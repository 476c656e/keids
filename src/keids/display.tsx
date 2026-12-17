import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface ListRowProps {
  title: ReactNode;
  description?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export function ListRow({ title, description, leading, trailing }: ListRowProps) {
  return (
    <div className="k-list-row">
      <div className="k-list-row__main">
        {leading != null && <div className="k-list-row__leading">{leading}</div>}
        <div className="k-list-row__copy">
          <div className="k-list-row__title">{title}</div>
          {description != null && <div className="k-list-row__description">{description}</div>}
        </div>
      </div>
      {trailing != null && <div className="k-list-row__trailing">{trailing}</div>}
    </div>
  );
}

export interface BadgeProps {
  tone?: 'neutral' | 'brand' | 'success' | 'danger';
  children: ReactNode;
}

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return <span className="k-badge" data-tone={tone}>{children}</span>;
}

export type CardProps = ComponentPropsWithoutRef<'div'>;

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ className, ...props }, ref) {
  return <div {...props} ref={ref} className={['k-card', className].filter(Boolean).join(' ')} />;
});

export interface ToastProps {
  message: string;
  onDismiss?: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  return (
    <div className={message ? 'k-toast' : 'k-visually-hidden'}>
      <div className="k-toast__message" role="status" aria-atomic="true">{message}</div>
      {message && onDismiss && (
        <button className="k-toast__dismiss" type="button" aria-label="알림 닫기" onClick={onDismiss}>
          <span className="k-toast__close-icon" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
