# shadcn/ui Setup Guide

## Current Status
✅ Path alias configured (`@` points to `./src`)
✅ Vite config updated
✅ TypeScript config updated
✅ Tailwind CSS installed and configured
✅ Basic App.tsx working with standard Tailwind classes

## To Install shadcn/ui Components

When you're ready to use the original shadcn/ui components, run these commands:

```bash
# Initialize shadcn/ui
npx shadcn@latest init

# Install the components you need
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add tabs
```

## Current App.tsx
The current App.tsx uses standard Tailwind CSS classes instead of shadcn/ui components. This ensures it works without any missing dependencies.

## To Switch Back to shadcn/ui Components
Once you install the components above, you can update App.tsx to use:
- `@/components/ui/button`
- `@/components/ui/card`
- `@/components/ui/tabs`
- `@/components/glucose-stats` (you'll need to create this)

## Path Alias
The `@` symbol now correctly points to `./src/` in both Vite and TypeScript configurations. 