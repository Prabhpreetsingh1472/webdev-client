# Kambaz Quizzes

CS4550 Web Development, Section 1. Final project by Prabhpreet Singh.

- [Frontend repository](https://github.com/Prabhpreetsingh1472/webdev-client)
- [Backend repository](https://github.com/Prabhpreetsingh1472/webdev-server)

## Run locally

1. Start MongoDB. In the backend repo, run `npm install` and set `SERVER_ENV=development`, `CLIENT_URL=http://localhost:3000`, and `DATABASE_CONNECTION_STRING` in `.env`. Run `npm run dev`.
2. In this repo, set `NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000` in `.env.local`. Run `npm install` and `npm run dev`.
3. Open [http://localhost:3000](http://localhost:3000).

For deployment, set `NEXT_PUBLIC_HTTP_SERVER` to the live API URL. On the API host, set the live frontend URL as `CLIENT_URL`, the hosted MongoDB connection string, `SERVER_ENV=production`, and a private `SESSION_SECRET`.

## Goals and design

Quizzes lets faculty create course assessments and lets students submit and review them. The Next.js and Tailwind client uses the existing Kambaz account and course flows, including the Zustand dashboard store. The Express API uses the active session and course membership to authorize access. MongoDB stores quiz settings, questions, and per-student attempt records.

The API grades submissions using the questions captured when the attempt started. This keeps grading consistent if faculty edit a quiz mid-attempt. The API tracks the number of attempts and returns only the latest result to the student. Faculty preview uses the same player and grading logic without saving a student attempt. Webcam Required is a saved quiz setting.

## User guide

**Faculty** — Sign up as Faculty. From the Dashboard, add a course, open it, and choose Quizzes. Click **+ Quiz**, edit the settings, and save. Open the Questions tab to add multiple-choice, true/false, or fill-in-the-blank questions. Save the questions, then preview from Quiz Details. Publish from the list or use **Save and Publish** in the details editor.

**Students** — Sign up as Student. Use **Browse Courses** to enroll, then return to **My Courses**. In the course’s Quizzes section, open a published quiz, start it, answer the questions, and submit. The score and latest attempt appear on Quiz Details. If the faculty member allows another attempt, use **Start Quiz** again.
