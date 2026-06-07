# OpenPrint Explained in Very Simple Words (Matches Your Syllabus)

This document is based on the syllabus text you pasted and your actual OpenPrint implementation.
Goal: help you rewrite everything in your own words and hit the rubric.

---

## 1) What your course expects (super simple)
Your Bachelor's Project is a mandatory 12-ECTS final project.

You must show that you can:
- solve a real technical problem
- build a real product or prototype
- work independently
- document and present professionally

Your grade split is:
- Midterm (Supervisor): 30 points
- Final Defense (Committee): 70 points

Important thresholds:
- You need at least 60% of midterm points to go to defense.
- You need at least 60% of final points for successful defense.

---

## 2) Your project in one easy sentence
OpenPrint is a web app that checks where a person's data appears publicly on the internet and shows risk plus suggested next steps.

---

## 3) What problem you are solving
People have data exposure across many places (breaches, profiles, indexed pages, repositories), but normal users cannot check all these places manually.

OpenPrint solves this by:
- collecting results from multiple sources
- showing them in one dashboard
- adding severity and simple remediation guidance

---

## 4) How OpenPrint works (like explaining to a beginner)
1. User types email, phone, or name.
2. Frontend sends API requests.
3. Backend validates input (so bad input is blocked).
4. Backend calls APIs and OSINT tools.
5. Backend sends normalized JSON back.
6. Frontend maps everything into simple cards and tabs.
7. User sees results, risk score, and suggested actions.

---

## 5) Midterm rubric mapping (30 points)
Use this section when rewriting your proposal so each rubric part is clearly covered.

### 5.1 Project Description (10 pts)
What to write:
- clear title
- around 450-500 words
- problem + motivation
- why this project is useful
- where it can be applied
- what is innovative in your approach

Simple line you can adapt:
"OpenPrint addresses fragmented personal data exposure by combining multiple public intelligence sources into one understandable dashboard for non-technical users."

### 5.2 Goals and Expected Outcomes (5 pts)
Write 3-5 SMART goals.

Example goals:
1. Integrate at least 6 data connectors by week 10.
2. Provide categorized dashboard with risk score by week 12.
3. Add robust input validation and error handling for all routes by week 13.
4. Deliver full documentation and defense package by week 15.

### 5.3 Technologies Used (5 pts)
List and justify by category.

Frontend:
- React, TypeScript, Vite, Tailwind, Motion

Backend:
- Node.js, Express, TypeScript, tsx, dotenv, cors

Sources/tools:
- BreachDirectory, LeakCheck, SerpAPI, GitHub API, Sherlock, holehe, theHarvester, Hunter route

Why these are good choices:
- fast web development
- modular API orchestration
- practical multi-source OSINT coverage

### 5.4 Scope and Limitations (5 pts)
In-scope:
- identifier-based scanning
- source aggregation and normalized results
- categorized findings and risk score

Out-of-scope:
- guaranteed complete global coverage
- enterprise SaaS features
- full legal automation for deleting data

Main limitations:
- API quotas/rate limits
- external source downtime
- one-semester time constraint
- free-tier resource constraints

### 5.5 Work Schedule (5 pts)
You need semester timeline + milestones + deliverables.

Keep it simple:
- Weeks 1-4: analysis and design
- Weeks 5-9: backend connectors and normalization
- Weeks 10-12: frontend dashboard and UX
- Week 13: testing and stabilization
- Week 14: documentation
- Weeks 15-16: defense prep and submission

---

## 6) Final rubric mapping (70 points)

### 6.1 Technical Execution (30 pts)
How to present your code quality:
- modular route-per-source backend
- input validation + status-based error responses
- timeout handling for subprocess tools
- partial-failure tolerant scan pipeline

What to admit honestly:
- not all UI claims are fully implemented end-to-end

### 6.2 Problem Solving (10 pts)
How to frame it:
- clearly define problem (fragmented exposure visibility)
- explain your chosen solution (orchestration + normalization)
- mention alternatives briefly (single-source tools are weaker)
- explain why your approach is practical for users

### 6.3 Documentation (10 pts)
You should include:
- architecture explanation
- endpoint behavior and status codes
- installation and env setup
- user flow explanation
- README quality

### 6.4 Presentation and Communication (10 pts)
For defense:
- tell a simple story: problem -> system -> demo -> limits -> future work
- do live demo with one good input and one failure/edge case
- keep to time (20-25 mins)

### 6.5 Independent Work (10 pts)
Show:
- milestone tracking
- regular supervisor communication
- consistent Git usage
- independent debugging and integration decisions

---

## 7) What is truly implemented now (important for honesty)
- Working frontend + backend scan flow
- Multiple connectors and source tabs
- Validation and error handling
- Partial results even if some connectors fail
- Risk-style dashboard with grouped findings

---

## 8) What is currently weak or missing (say this clearly)
1. Hunter backend route exists but is not connected in main frontend scan flow.
2. Dark web tab exists, but real dark-web connector is not implemented.
3. Remediation process in UI is simulated state change, not real legal automation.
4. Export button exists in UI, but full export functionality is not complete.
5. Continuous monitoring text exists, but no real persistence + alert backend is implemented.
6. No full automated test suite is present.

Saying this clearly increases committee trust.

---

## 9) Ethics and legal responsibility (simple text)
- Use only legal/publicly available sources and official APIs.
- Do not use this system for unauthorized actions.
- Keep API keys in environment variables.
- Emphasize defensive purpose: privacy awareness and risk reduction.

---

## 10) One short defense script you can speak
"My project, OpenPrint, addresses the problem that personal data exposure is fragmented across many public sources. I built a full-stack platform where a user enters an identifier, the backend orchestrates multiple sources with validation and error handling, and the frontend presents categorized findings with risk-oriented guidance. The main strengths are integration and usability. The main limitations are external API dependence, missing persistence, and some UI features that are currently simulated rather than fully automated."

---

## 11) Fast checklist before submission
- Proposal has 450-500 word project description.
- 3-5 SMART goals are measurable and time-bound.
- Technologies are grouped and justified.
- In-scope, out-of-scope, risks, and mitigations are explicit.
- Timeline has milestones and deliverables.
- Final paper clearly separates implemented features vs future work.
- Demo plan includes both success case and error/edge case.

If this checklist is clean, your work aligns well with the syllabus rubric.
