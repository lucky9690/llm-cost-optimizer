# Metrics

## North Star: qualified reports per week
A **qualified report** is a saved report showing more than $1,000 a month in savings. Meterline makes money only from teams with large, inefficient workloads, so this counts the leads that matter and ignores casual visits.

Daily active users would be the wrong measure. People will use this a few times a year, when a bill jumps or a new model launches, so daily activity would only measure how often the tool is open, not whether it is working.

## Three input metrics
1. **Calculation rate:** share of visitors who press Calculate. It shows whether the page explains itself and whether the plain-English box helps.
2. **Save rate:** share of completed calculations where the visitor saves the report. It shows whether the results are trusted enough to leave an email.
3. **Share loop rate:** visits to shared report links from people who are not the author, per saved report. It shows whether the growth loop works.

## What I would instrument first
In order: page view, intake used, intake fallback to manual form (it shows AI reliability), calculate clicked, report saved, call box ticked, and shared report viewed. I would store counts only, with no email or workload text in the events.

## What would make me change direction
- Under **15% of visitors calculate** after 500 visits: change the page, not the traffic.
- Under **10% of calculations lead to a saved report** after 200 results: the results are not trusted or the email step is wrong. I would test sources shown inline and a lighter form.
- **Intake falls back to manual more than 20%** of the time: fix the prompt or provider before anything else.
- **No qualified reports** after the first 100 saved: the target user is wrong, so I would go back to the customer conversations and change who I aim at.
