# Kambaz Quizzes

CS4550 Web Development, Section 1. Final project by Prabhpreet Singh.
- [Landing Page of Kambaz](https://webdev-client-git-project-prabhpreet-singh.vercel.app/)
- [Server Link](https://project-server-jd13.onrender.com/)
- [Client Github Link](https://github.com/Prabhpreetsingh1472/webdev-client/tree/project)
- [Server Github Link](https://github.com/Prabhpreetsingh1472/webdev-server/tree/project)

# Goals
The goal of this project was to add quizzes to Kambaz so teachers could create quizzes for a course and students could be evaluated and graded. My implementation offers a variety of customization for quizzes such as allowing multiple attempts so a teacher can design quizzes however they want.

# Architecture
I built the quiz functionality using the same Next.js frontend. I also reused Kambaz’s sign-in and course enrollment. The Express API checks course access and grades submissions. MongoDB stores quiz settings, questions, and student attempts, along with sign in info and other prior entries from other functionalities.

# Design decisions
I used the same quiz screen for teacher preview as when a student is taking a quiz so teachers can see what the students will see. When previewing, teachers can also submit and have their quiz graded (which isn't stored). This can allow teachers to do a run through of the quiz themselves or by a TA to get a sense of the difficulty of the quiz. Students can return to the quiz to see their score and answers.

# User guide
Visit the [Kambaz website](https://webdev-client-git-project-prabhpreet-singh.vercel.app/). 

**Faculty** — Sign up as Faculty or sign in if you have an account. From the Dashboard, make a course, open it, and go to the Quizzes section. Click +Quiz, and enter info for the quiz and save. Open the Questions tab to add whatever type of questions you would like and save them. You can then save and publish the quiz. After a quiz is published you can go back to the quiz and choose to preview it (see what the students will see) or edit any part of the quiz if you would like.

**Students** — Sign up as Student or sign in if you have an account. Use Browse Courses to enroll if not already, then return to My Courses. In the course’s Quiz section, open a quiz if available and start it. You can then answer the questions, and submit. The score and latest attempt appear on Quiz Details. If the quiz has multiple attempts allowed, you can use Start Quiz to retake it.
