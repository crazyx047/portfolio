import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-accent text-accent-ink shadow-[0_0_0_1px_rgba(255,255,255,0.08)_inset,0_10px_28px_-12px_var(--accent-glow)] hover:brightness-110 active:scale-[0.98]',
        secondary:
          'border border-line-strong bg-surface/80 text-ink hover:border-accent/50 hover:bg-elevated active:scale-[0.98]',
        ghost:
          'text-ink-muted hover:bg-subtle hover:text-ink active:scale-[0.98]',
        icon:
          'h-10 w-10 min-h-[40px] min-w-[40px] rounded-full border border-line bg-surface/60 text-ink-muted hover:border-line-strong hover:text-ink active:scale-95',
      },
      size: {
        sm: 'h-9 px-3.5 text-xs',
        md: 'h-11 px-5 text-sm min-h-[44px]',
        lg: 'h-12 px-6 text-sm min-h-[48px]',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'
