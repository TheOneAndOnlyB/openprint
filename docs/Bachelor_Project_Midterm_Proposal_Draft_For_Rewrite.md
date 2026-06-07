# Caucasus University
## Caucasus School of Technology

# Bachelor's Project Midterm Proposal (Draft for Rewrite)

## OpenPrint: Personal Digital Footprint and Exposure Analysis Platform

Student: Tornike Oragvelidze  
Program: Computer Science (Bachelor)  
Course: Bachelor's Project (BPRO 4242)  
Course Code: BPRO 4242  
Semester: VIII  
Supervisor: ____________________  
Date: April 2026

---

## 1. Project Title
OpenPrint: Personal Digital Footprint and Exposure Analysis Platform

---

## 2. Project Description (Midterm Proposal)
The modern internet ecosystem continuously generates public traces of personal information. A single identifier, especially an email address, can appear across breached databases, indexed pages, public profiles, repository metadata, and account registration traces. While this data is often technically accessible, it is fragmented across many platforms and tools. As a result, non-technical users usually cannot evaluate their exposure in a coherent way and do not know what remediation steps to prioritize. This fragmentation not only prevents timely awareness but also creates vulnerability to identity theft, account takeover, phishing, and social engineering attacks, making the need for consolidated visibility increasingly urgent in modern cybersecurity practice.

The proposed project, OpenPrint, addresses this issue by building a unified web platform that aggregates publicly discoverable exposure indicators for a user-provided identifier (email, name, or phone). Instead of displaying raw tool output, the system translates heterogeneous results into structured findings with severity labels and remediation-oriented guidance. The goal is to transform scattered technical evidence into an understandable risk view.

By centralizing this information, OpenPrint empowers individuals and organizations to take proactive steps in managing their digital privacy footprint and reducing exposure risk across multiple threat vectors.

OpenPrint is designed as a full-stack TypeScript application. The frontend is developed with React and Vite to provide an interactive interface for query input, scan progress, and categorized result visualization. The backend is implemented in Express and acts as an orchestration layer responsible for input validation, external source invocation, response normalization, and error handling. This architecture supports modular growth by isolating each connector in a separate route.

At the current stage of the project, the foundational design and implementation activities have been completed. This includes the development of the website interface design, the definition of the system concept and architecture, the identification and evaluation of relevant APIs and OSINT data sources, and the execution of initial functional tests on selected scanning routes and error-handling paths. As a result, a working prototype is available for midterm demonstration, and screenshots of the current interface and scan output will be included as supporting evidence of progress.

The project direction aligns with the Bachelor's Project requirement of creating a real technological product. The expected innovation is not a new cryptographic algorithm, but practical integration depth and user-oriented interpretation. Existing tools often focus on a single source or require technical expertise. OpenPrint aims to bridge this gap by combining multiple legal OSINT/API channels into one workflow that is easier to understand and present.

At midterm stage, core architecture and major integration paths are in development or partial implementation. Some connectors are operational in the current prototype, while advanced features such as complete report export, persistent scan history, and automated remediation workflows remain planned for later phases and are not claimed as completed in this proposal.

Potential application areas include privacy self-assessment for individuals, cybersecurity awareness demos, educational use in OSINT and secure development courses, and lightweight pre-audit visibility checks. The final expected output is a stable MVP with documented setup, demonstrated end-to-end scanning flow, and clear explanation of scope boundaries and limitations.

This proposal focuses on realistic semester delivery, measurable milestones, and transparent distinction between implemented components, in-progress components, and future extensions.

---

## 3. Goals and Expected Outcomes (SMART)

### Goal 1: Build backend scanning routes
- Specific: Create at least 6 backend routes, each connected to one data source.
- Measurable: Every route returns clear JSON with either result data or an error message.
- Achievable: The current Express route structure already supports this design.
- Relevant: This is the core of OpenPrint, because data comes from multiple sources.
- Time-bound: Finish by Week 10.

Expected outcome:
- At least 6 working connectors with input validation and consistent response format.

### Goal 2: Build an easy-to-use scan dashboard
- Specific: Add input form, scan loading state, grouped results, and result tabs.
- Measurable: A user can run a scan and view organized findings for supported input types.
- Achievable: The React/Vite frontend setup is already ready for this.
- Relevant: Users need clear output, not raw technical logs.
- Time-bound: Finish by Week 12.

Expected outcome:
- A working flow from user input to readable dashboard results.

### Goal 3: Improve stability and safe handling
- Specific: Add strong input checks, timeouts, and clear HTTP error responses.
- Measurable: All active routes reject invalid input and return understandable error messages.
- Achievable: The route-level architecture makes this practical to implement.
- Relevant: This is required for secure and reliable OSINT processing.
- Time-bound: Finish by Week 13.

Expected outcome:
- Stable behavior for invalid requests and partial third-party failures.

### Goal 4: Define a clear risk scoring and remediation model
- Specific: Create a simple, transparent rule set for severity levels and recommended actions.
- Measurable: Every displayed finding has a severity tag and one actionable remediation step.
- Achievable: Existing finding-mapping logic already supports adding these fields consistently.
- Relevant: The project value is not only data collection, but clear interpretation for users.
- Time-bound: Finish by Week 14.

Expected outcome:
- A consistent interpretation layer that turns raw scan results into understandable risk and practical next steps.

---

## 4. Technologies Used and Justification

### Frontend
- React
- Vite
- TypeScript
- Tailwind CSS
- Motion
- Lucide React

Justification:
- React + TypeScript enable modular UI development with type safety.
- Vite provides fast iteration speed.
- Tailwind supports rapid and consistent responsive styling.
- Motion improves communication of scan states.

### Backend
- Node.js
- Express
- TypeScript
- tsx runtime
- dotenv and CORS middleware

Justification:
- Express provides lightweight API orchestration.
- TypeScript improves maintainability and safer refactoring.
- dotenv supports secure environment-based key management.

### External APIs and OSINT Tools
- BreachDirectory API
- LeakCheck public API
- SerpAPI
- GitHub Search API
- Hunter.io API (planned integration in full scan path)
- Sherlock (Python module)
- holehe (Python module)
- theHarvester (Python module)

Justification:
- Combining API and tool-based sources improves coverage across breach, profile, and indexed exposure domains.

### Integration Plan
1. Frontend sends query and type to backend routes.
2. Backend validates input.
3. Backend invokes source-specific connectors.
4. Route outputs are normalized.
5. Frontend maps normalized data into common finding format.
6. Dashboard groups findings and displays severity/risk summary.

---

## 5. Project Scope and Limitations

### In-Scope (Midterm to final delivery)
- Identifier-based scan interface.
- Multi-source aggregation for selected connectors.
- Normalized route responses and category-based UI mapping.
- Basic risk indicator and remediation guidance text.
- Technical documentation and defense materials.

### Out-of-Scope
- Guaranteed complete coverage of all internet exposure sources.
- Enterprise product features (billing, multi-tenant SaaS, SSO).
- Fully automated legal deletion from all external services.
- Proprietary private dark-web crawling infrastructure.

### Current Stage Clarification (Important for Midterm)
- Core architecture is established.
- Several connectors are implemented and testable.  
- Some features are intentionally unfinished and planned for later milestones.
- This proposal does not claim full final-system completion.

### Main Limitations
- External provider rate limits and quota constraints.
- Dependence on third-party uptime and API format stability.
- Variable confidence quality across OSINT sources.
- Single-semester implementation window.

### Risks and Mitigation
- Risk: API key leakage.
  - Mitigation: environment variable usage, no key commits, key rotation.
- Risk: Third-party downtime/schema changes.
  - Mitigation: defensive parsing, route-level error handling.
- Risk: Long-running subprocess behavior.
  - Mitigation: timeout and process termination controls.
- Risk: Overpromising scope.
  - Mitigation: milestone-based prioritization and explicit out-of-scope section.

---

## 6. Work Schedule (Individual Project)

### Semester Timeline (Weeks 1-16)

| Week | Phase | Planned Deliverable |
|---|---|---|
| 1 | Topic finalization | Finalized problem statement and project concept |
| 2 | Requirement analysis | Functional and non-functional requirement list |
| 3 | Architecture design | Initial system architecture and data flow |
| 4 | API planning | Connector route list and response schema draft |
| 5 | Backend foundation | Express server scaffold and route structure |
| 6 | Source integration I | Breach + search connector progress |
| 7 | Source integration II | GitHub + Hunter route progress |
| 8 | Source integration III | Sherlock + holehe + Harvester integration progress |
| 9 | Normalization layer | Consistent response mapping and error formats |
| 10 | Frontend integration I | Input flow and scan lifecycle visualization |
| 11 | Frontend integration II | Category tabs, finding cards, risk indicator |
| 12 | Feature stabilization | End-to-end scan path for major query types |
| 13 | Reliability cycle | Validation hardening and timeout/error behavior |
| 14 | Documentation cycle | Setup guide, architecture write-up, proposal refinement |
| 15 | Defense preparation | Slide deck and live demo rehearsal |
| 16 | Submission/defense | Final deliverables and committee presentation |

### Key Milestones
1. M1 (Week 3): Architecture and requirements approved.
2. M2 (Week 8): Main connector set integrated at prototype level.
3. M3 (Week 10): End-to-end scan path demonstrated.
4. M4 (Week 12): Dashboard feature-complete for planned MVP scope.
5. M5 (Week 14): Documentation package completed.
6. M6 (Week 15): Defense rehearsal completed.

### Gantt-Style Summary (Text)
- Planning/design: Weeks 1-4
- Backend integration: Weeks 5-9
- Frontend completion: Weeks 10-12
- Stabilization/testing: Week 13
- Documentation: Week 14
- Defense prep: Weeks 15-16

---

## 7. Midterm Success Criteria
- Proposal clearly defines problem, value, and scope.
- 3-5 SMART goals with measurable outcomes are present.
- Technologies are grouped and justified.
- In-scope/out-of-scope and risk mitigation are explicit.
- Timeline includes realistic milestones and deliverables.
- Current progress is presented honestly without claiming full completion.

---

## 8. Ethical and Legal Considerations
- The system is intended for lawful, defensive, and educational use.
- Only publicly accessible sources and authorized APIs/tools are used.
- No unauthorized access or intrusive collection is included.
- Users are responsible for legal compliance in their jurisdiction.

---

## 9. Short Midterm Presentation Script (1-2 minutes)
"OpenPrint is my Bachelor's Project proposal for a platform that helps users understand public personal-data exposure in one place. The system uses a React frontend and Express backend to orchestrate multiple legal data sources. At this stage, the architecture is established and key connectors are in development/partial integration. My focus for the remaining semester is to complete reliable multi-source scanning, finalize dashboard interpretation, improve validation and timeout handling, and deliver complete documentation for final defense. I am intentionally keeping scope realistic and clearly separating implemented features from planned features."

---

## 10. Note for Rewriting in Your Own Words
When you rewrite, keep this tone:
- "proposed", "planned", "in progress", "current prototype"
- avoid "fully completed" language for midterm
- be explicit about what is working now vs what is planned
