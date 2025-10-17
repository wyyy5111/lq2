import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-200 transition-colors',
  {
    variants: {
      variant: {
        default: 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200',
        success: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200',
        warning: 'border-amber-400/40 bg-amber-500/10 text-amber-200',
        danger: 'border-rose-400/40 bg-rose-500/10 text-rose-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
