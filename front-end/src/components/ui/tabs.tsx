import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<React.ElementRef<typeof TabsPrimitive.List>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>>(
  ({ className, ...props }, ref) => (
    <TabsPrimitive.List
      ref={ref}
      className={cn('inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-[#0b152b]/80 p-2 text-slate-400 shadow-[0_10px_35px_-25px_rgba(56,189,248,0.5)] backdrop-blur', className)}
      {...props}
    />
  ),
);
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Trigger>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>>(
  ({ className, ...props }, ref) => (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn('inline-flex min-w-[6rem] items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-slate-400 transition-all duration-200 hover:text-cyan-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/80 data-[state=active]:to-indigo-500/80 data-[state=active]:text-white data-[state=active]:shadow-[0_12px_40px_-25px_rgba(59,130,246,0.75)]', className)}
      {...props}
    />
  ),
);
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Content>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>>(
  ({ className, ...props }, ref) => (
    <TabsPrimitive.Content
      ref={ref}
      className={cn('mt-6 focus-visible:outline-none', className)}
      {...props}
    />
  ),
);
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
