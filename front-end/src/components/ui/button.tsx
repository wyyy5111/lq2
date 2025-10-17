import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-2xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816] disabled:pointer-events-none disabled:opacity-50 shadow-[0_18px_45px_-25px_rgba(14,165,233,0.45)]',
  {
    variants: {
      variant: {
        default: 'bg-gradient-to-r from-cyan-500/90 via-blue-500/90 to-indigo-500/90 text-white hover:from-cyan-400 hover:to-indigo-400',
        outline: 'border border-cyan-400/40 bg-transparent text-cyan-200 hover:bg-cyan-500/10',
        subtle: 'bg-slate-900/60 text-slate-100 hover:bg-slate-800/80',
        ghost: 'text-slate-300 hover:bg-slate-800/60',
        destructive: 'bg-rose-600 text-white hover:bg-rose-500',
      },
      size: {
        default: 'h-11 px-5',
        sm: 'h-9 rounded-xl px-4',
        lg: 'h-12 rounded-2xl px-6 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props} />;
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
