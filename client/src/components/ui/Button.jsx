import { cn } from '../../lib/cn.js';

export function Button({
  children,
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      className={cn('btn', `btn-${variant}`, className)}
      {...props}
    >
      {children}
    </button>
  );
}
