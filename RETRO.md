# Retrospective

## Question 1: The hardest bug, and how I found it
The hardest bug was this: saving a report worked on my laptop, but it failed on the live website.

First I saw a 502 error on my laptop. I thought the problem was my database setup. My error message was too general, so I changed the code to print the real answer from the database. That helped me fix my local setup. But then the live site on Vercel also gave a 502 error.

I opened the Vercel logs. The log said: "Request cannot be constructed from a URL that includes credentials." Below it was a long address that started with `postgresql://postgres:...`. This was the reason. In Vercel, I had put the Postgres connection string in `SUPABASE_URL`. But this setting must be the project URL, like `https://<project>.supabase.co`. On my laptop the value was correct, so only the live site was broken.

I fixed the value and deployed again. The log also showed my database password, so I reset the password immediately. My app does not need that password, because it uses an API key.

After that I added a check in the code. It rejects a wrong `SUPABASE_URL` and does not print any secret in the log. I also wrote tests for it. The next deploy showed "lead storage not configured". That proved my new check worked, and it showed that I had not updated the value yet.

What I learned: error messages can leak secrets. "It works on my laptop" often means the settings are different. The fastest way to fix a bug is to see the real error.

## Question 2: A decision I reversed
At the start, I gave every model a quality tier by its price class. The biggest model was tier 3, the middle model was tier 2, and the small model was tier 1. I used the same tiers for all task types. This was only a quick placeholder, so I could build and test the cost engine.

Later I ran the example from the brief: a support bot and a nightly ticket job. The tool told me to move the support bot to a small 14-billion-parameter Mistral model. I could not show any source that says this model is good enough for customer chat. The brief says "Model X is better" is not a reason. So I changed my decision.

I made new tiers for each task type, and I wrote a source for each model in `MODEL_TIERS.md`. I used the official "choosing a model" pages from the providers, and a public leaderboard to check the order. A small model gets tier 2 only for tasks that the provider names for it, like classification. If I found no evidence, the model stays at tier 1. I also wrote a test that fails if the code and the document are different.

The result was clear. The support bot now moves to a cheaper model that has public benchmark support. The yearly saving almost did not change (about $4,145 to $4,137). But now I can defend the answer. What changed my mind was testing a real example and asking: would an engineer who pays LLM bills believe this advice?

## Question 3: How my intake prompt evolved
My first prompt asked the model to return JSON in a fixed shape. It also asked the model to list every field it guessed, in a list called `inferred`. I tested it with this sentence: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

The JSON was valid, but there was a problem. For the nightly job, the model wrote 6,000,000 requests per month (200k tickets times 30 nights). It did not mark this number as a guess. So the form showed the number as if I had typed it. My rule said to multiply nightly numbers by 30, but it did not say that this is also a guess.

In version 2, I added one sentence to the prompt: when the model converts or multiplies a number, it must add the field to `inferred`. I tested the same sentence again, and the tag still did not appear. So a rule in the prompt was not reliable enough.

In version 3, I moved the check into code. The code reads the numbers that the user really wrote, including forms like "40k" and "2 million". If a request count or token count is not in the user's text, the code marks it as an "AI guess", whatever the model said. Now the 6,000,000 has the tag, and the "40k" does not. I wrote four tests for this.

I also saw that the AI estimates change between runs. One time the output tokens were 250, and another time 200. This is why the user must review every guessed value before the cost is calculated.

## Question 4: How I used AI coding tools
I used Claude in a chat window as my main coding assistant. I used it to plan the project, write code step by step (the cost engine, validation, AI intake, lead capture and the report page), write tests, and write first drafts of the documents. I did not take everything in one shot. I ran each step on my own computer, committed each step separately, deployed it to Vercel, and fixed the problems that came up. The problems were: a CI failure from mixing package managers, a broken `tsconfig.json`, a CSS file with the wrong name, and wrong settings in Vercel.

I also did parts myself. I collected all prices from the official pricing pages with screenshots, and I wrote the date for each one. I created the Supabase, Resend and Gemini accounts, put the keys in environment variables, and tested the live site. Most of the code was written by the assistant from my instructions and my test results, so I am reading it file by file to be able to explain it in the interview. The product also uses Gemini for the plain-English intake, but that is a feature, not a coding tool.

What I did not trust the AI with: prices, tiers and secrets. I checked prices on the official pages, I opened the sources for the tiers, and I never put a key in the repository.

A time it was wrong: the first CI instructions expected an npm lockfile, but my project already had `pnpm-lock.yaml` from an earlier install. The CI failed. I found the reason from the failing Actions log and from `git ls-files`, and then I switched the repository to npm. Another time a test expected the wrong model for a "good enough" requirement. When I ran the tests, the test failed, and this showed the mistake before it stayed in the repository.

## Question 5: Self-rating, 1 to 10
- **Discipline: 7/10.** I worked on it every day, I committed in small steps, and I kept a build log, but I started the customer conversations late.
- **Code quality: 7/10.** The code is typed, tested and checked by CI, but most of it was written with an assistant, so I am still learning some parts.
- **Design sense: 6/10.** The pages are clean and the accessibility score is 100, but the design is simple and I did not make custom visuals.
- **Problem-solving: 8/10.** I found the deployment and settings problems by reading real logs, and I moved a weak prompt rule into code.
- **Product thinking: 6/10.** I added an honest message for small savings and a shareable report link, but I had fewer real user conversations than I wanted, and this is the weakest part of my work.

Overall, I am most proud of the cost engine and of one habit: every number and every recommendation has a source or a test. The first thing I would improve is to talk to real users much earlier. Their answers should have shaped the product sooner than they did, and next time I will start the conversations on the first day.
