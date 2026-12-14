import { forwardRef } from 'react';

const Button = forwardRef(function Button(
  { children, variant = 'primary', className = '', type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`button button--${variant} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
});

export default Button;
