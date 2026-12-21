# FairBite

Split restaurant bills to the exact won. Built for Cosmo Hacks 2026 (Middle/High School division).

**Live:** https://fairbite-kohl.vercel.app

## Features
- **Quick Split**: enter a total and the number of people; everyone pays an equal share in whole won.
- **Shared dishes**: in Cashier Mode, add a shared dish and tick who ate it; only those people split it, to the exact won.
- **Copy summary**: copy everyone's amounts to paste into the group chat (your budget is never included).
- **Before you order**: privately check what your share would become if someone adds another dish, before you say yes.
- **Korean / English**: switch languages with one tap; the choice is saved on your phone.
- **Share the bill**: send a link to the group chat. Friends open it, tap their name, and check their share against their own budget on their own phone. The bill is stored after the `#` in the link, which browsers never send to the server, and budgets are never put in the link.
- **Private budget**: set how much you want to spend. FairBite tells you if your share is within budget or how much over it is. The budget is saved only in your browser (localStorage); it is never uploaded or shown to the group.
- **Cashier Mode**: enter what each person ordered plus any service charge or discount; show the screen to the cashier and tap each card off as it's charged.

## How the math works
Korean won has no smaller unit, so every amount is a whole number and the split always adds back up to the exact total. Each person first gets their share rounded down; the few leftover won go one at a time to whoever lost the biggest fraction (ties go to the earlier person). See `src/lib/split.ts` and its tests.

## Run locally
```bash
npm install
npm run dev
npm test
```

## Prior work disclosure
An earlier hackathon concept of mine, GroupBite, explored group food ordering. FairBite is a new project built from scratch in this repo during the Cosmo Hacks build window, with no reused code; organizers confirmed this is fine.

## Use of AI
Built with help from Claude Code (an AI coding assistant) for scaffolding, code and tests. I reviewed and tested the code and can explain how it works.
