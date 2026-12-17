# Go-to-market

## Exact target user
A **founding engineer or engineering lead at a seed to Series A startup (5 to 30 engineers)** whose OpenAI, Anthropic or Gemini bill has just passed about $2,000 a month. They picked one frontier model at launch and have not revisited it. Nobody owns the bill, so the person who shipped the feature ends up owning the cost.

## The moment they need this
Three triggers, in order of how often I expect them: the monthly invoice jumps and the founder or finance asks "why is this up 40%?"; an agent or batch feature is about to ship and will multiply token use; or a pricing page or tweet announces a cheaper model and they wonder whether it would work for them.

What they search for: "reduce OpenAI API cost", "cheaper alternative to GPT-4", "LLM cost calculator", "prompt caching savings", "batch API discount".

## Where they spend time
- **Hacker News** (Show HN and comment threads on model releases and pricing changes).
- **Reddit:** r/LLMDevs, r/OpenAI, r/ClaudeAI, r/SaaS.
- **Indie Hackers** and **dev.to** for founder-engineers.
- **X lists** of AI builders; **LinkedIn** posts by engineering leads.
- **AI newsletters** such as TLDR AI and Ben's Bites (submission rules need checking before I rely on them).
- Discord servers of the tools they build with (LangChain, LlamaIndex).

## First 100 users in 30 days, no paid budget
- **Week 1 (target 25):** ask 40 people I know to run it on a real workload (classmates, seniors at startups, past freelance clients). Each gets a personal reply with their result. Every conversation is also customer research.
- **Week 2 (target 30):** write one concrete post, "I priced the same workload on six providers; here is what changed" using a real workload and the tool's own report link. Post on dev.to and LinkedIn, and share the report link, which has its own preview image.
- **Week 3 (target 35):** Show HN and two Reddit posts, framed as a free tool that shows sources for every price and tier. Answer every comment with the report for their case.
- **Week 4 (target 10):** email everyone who saved a report with a one-line question ("did you change anything?"). Use replies as testimonials, with permission.

The shareable report URL is the growth loop: every shared report carries a preview image with a savings figure and a "run your own" button.

## A channel only Meterline could use
Meterline runs a routing gateway, so it can offer a **read-only usage report from real traffic**. A team points a test key at the gateway for a week. The tool then fills in the form from actual token counts and cache hit rates, and shows savings on real data instead of estimates. A competitor without a gateway cannot do this, and it makes the report more trustworthy than any form.

## Week-1 numbers that look good
- 300 visitors; 40% calculate a result (120)
- 20% of those save the report (about 25 emails)
- 3 reports with over $1,000 a month in savings
- 1 call booked
- 30 visits to shared report links from people who are not the author

If fewer than 15% of visitors calculate a result, the page is the problem, not the traffic.
