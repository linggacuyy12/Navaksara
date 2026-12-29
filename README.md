<h1 align="center">Navaksara</h1>


https://github.com/user-attachments/assets/a560594c-ae2d-4b0f-bc82-b8742b28ad58


<br />

`Navaksara` is an interactive Balinese script (*Aksara Bali*) learning website. It is made for one thing: **letting anyone learn and mess around with Aksara Bali without getting hit by a login screen or a wall of static text.**

Live site: [navaksara.vercel.app](https://navaksara.vercel.app)

## Features

- Play around with combining Balinese syllables right on the homepage (`LontarWorkbench`)
- 3 step-by-step chapters (Wianjana, Pengangge Suara, Pengangge Tengenan) + short quizzes
- Free-form word builder (`/lab`) to mix Wianjana, Pengangge Suara, and Pengangge Tengenan
- Floating 18-letter Wianjana cheat sheet (Kamus Mini Floating Lontar) which auto-hides during the final exam (`/ujian`) so you can't peek
- A Balinese name card generator (`NameCardStudio`) with 3 themes which is also downloadable
- Switch between Indonesian & English, plus dark & light mode
- Progress, and quiz scores all saved locally without needing to login
- Built with React 19, Vite 8, Tailwind CSS 4, GSAP 3, and Express 5.

## Why?

Most Aksara Bali websites out there are either:
- instant transliterators (you paste text, get Balinese script, and learn nothing), orrr
- long, dry wiki articles which is super boring.

We wanted something that is:
- interactive from the first click
- no login, no locked chapters
- bilingual (ID / EN) so both locals and foreigners can actually use it
- clean and fast

## Usage

Clone the repo:

```bash
git clone https://github.com/linggacuyy12/Navaksara.git
cd Navaksara
```

Install dependencies:

```bash
npm install
```

Run the dev server (Vite + Express API):

```bash
npm run dev
```

That's it.

Other scripts if you need them:

```bash
npm test      # run Vitest (11 test files, 81 tests)
npm run build # build for production
npm start     # run production server
```

## Structure

```text
├── public/          # fonts (.woff2) & images
├── server/          # Express 5 API + quiz bank (/api/quiz/*)
└── src/
    ├── components/  # UI, quiz, lontar, and layout pieces
    ├── context/     # theme, language, and learning state 
    ├── data/        # wianjana data + id/en dictionaries
    ├── lib/         # transliteration engine, PNG export, tests
    └── pages/       # home, chapters, /lab, /ujian
```

## Team

Made for **IDN International Festival 2026** by **Tim Navaksara** (SMK TI Bali Global Denpasar):
- I Kadek Surya Primanata
- Made Yodha Waradana Udita
- Putu Lingga Pratama Putra

<p align="center">
  👻 EOF
</p>
