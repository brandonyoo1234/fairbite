# FairBite

Split restaurant bills to the exact won. Built for Cosmo Hacks 2026 (Middle/High School division).

**Live:** https://fairbite-kohl.vercel.app

## Features
- **Quick Split**: enter a total and the number of people; everyone pays an equal share in whole won.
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
