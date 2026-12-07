"use client";

interface ConfirmButtonProps {
  message: string;
  children: string;
  className?: string;
}

/**
 * A submit button that asks first. Used for destructive actions inside a form
 * that posts to a Server Action.
 */
export function ConfirmButton({ message, children, className = "" }: ConfirmButtonProps) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) {
          event.preventDefault();
        }
      }}
    >
      {children}
    </button>
  );
}
