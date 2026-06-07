# Bachelor's Project Proposal

## 1. Project Title
OpenPrint: Personal Digital Footprint and Exposure Analysis Platform

## 2. Project Description (approximately 480 words)
The modern internet economy is built on large-scale collection, reuse, and redistribution of personal data. Individuals leave digital traces across social media platforms, breached databases, public source code repositories, search indexes, and metadata archives, often without a complete understanding of what can be discovered about them through open-source intelligence methods. As a result, many users are exposed to identity theft, account takeover attempts, phishing, social engineering, and reputational damage. The core problem is not only that data exposure exists, but that it is fragmented across different systems and difficult for non-technical users to assess in a single, structured view.

OpenPrint addresses this problem by delivering a unified web-based platform that analyzes publicly accessible exposure indicators for user-provided identifiers such as email, full name, or phone number. The system combines multiple external intelligence sources and transforms heterogeneous outputs into a consistent risk-oriented dashboard. Instead of returning raw technical logs, the platform maps findings to actionable remediation guidance, enabling users to move from awareness to practical mitigation steps.

From an architecture perspective, OpenPrint is implemented as a full-stack TypeScript application. The frontend is developed with React and Vite and provides an interactive interface with categorized results, severity-based findings, and remediation workflow simulation. The backend is built with Express and acts as an orchestration layer that validates user input, communicates with external services, normalizes response formats, and provides stable API contracts to the client application. The system currently integrates breach lookup services, search engine result analysis, account enumeration checks, and repository-level intelligence signals, producing a multi-source footprint report.

The innovative value of OpenPrint lies in practical integration depth and user-centric interpretation. Many existing tools focus on one source type only, or require technical expertise to interpret command-line output. OpenPrint provides a structured methodology where disparate evidence streams are aggregated into one coherent assessment model and connected to direct remediation recommendations. This increases accessibility for non-expert users while preserving technical credibility for cybersecurity-oriented audiences.

Potential application areas include individual privacy self-assessment, cybersecurity awareness training, student demonstrations in OSINT and secure software engineering courses, and lightweight pre-audit checks for small organizations. The project can also serve as a foundation for future extensions such as historical scan comparison, automated report export, role-based team dashboards, and compliance-focused workflows.

Expected outcomes include: a stable minimum viable product with real external integrations, documented API contracts and deployment instructions, measurable scan execution behavior, and a defensible technical design suitable for Bachelor-level committee evaluation. In addition to delivering a functional system, the project demonstrates independent problem analysis, full-stack engineering skills, secure input handling, and practical alignment between technical implementation and real-world user risk reduction.

## 3. Goals and Expected Outcomes (SMART)

### Goal 1: Implement multi-source exposure scanning
- Specific: Integrate at least 6 independent scanning sources through backend API routes.
- Measurable: Each source returns normalized JSON with success, error, and data fields.
- Achievable: Existing architecture already supports source-specific route modules.
- Relevant: Core value of the product depends on aggregated data visibility.
- Time-bound: Completed by week 10.

Expected outcome:
- Minimum 6 production-ready data connectors with validated input handling and unified response schema.

### Goal 2: Deliver usable risk dashboard
- Specific: Build a frontend dashboard that groups findings by category and severity.
- Measurable: User can run search, see categorized findings, view remediation guidance, and navigate results tabs.
- Achievable: React component architecture already established.
- Relevant: Converts technical outputs into user decisions.
- Time-bound: Completed by week 12.

Expected outcome:
- End-to-end flow from identifier input to risk visualization and remediation steps in under 30 seconds for typical queries.

### Goal 3: Ensure technical reliability and safety baseline
- Specific: Add robust server-side input validation, error handling, and timeout controls.
- Measurable: 100% API routes enforce input constraints and return meaningful HTTP errors.
- Achievable: Current route structure supports centralized validation improvements.
- Relevant: Required for safe OSINT automation and stable demonstration.
- Time-bound: Completed by week 13.

Expected outcome:
- Stable execution in normal scenarios, graceful degradation on provider failures, and no unvalidated user input in subprocess calls.

### Goal 4: Produce defense-ready documentation and demo materials
- Specific: Prepare technical documentation, architecture diagrams, API guide, installation manual, and presentation deck.
- Measurable: Documentation package covers all rubric-required sections.
- Achievable: Repository-first documentation workflow.
- Relevant: Directly impacts final committee score.
- Time-bound: Completed by week 15.

Expected outcome:
- Complete defense package supporting implementation quality, design justification, and reproducible setup.

## 4. Technologies Used and Justification

### Frontend
- React 19.0.0
- Vite 6.2.0
- TypeScript 5.8.x
- Tailwind CSS 4.1.x
- Lucide React (icon system)
- Motion 12.x (UI animation)

Justification:
- React + TypeScript provide modular, maintainable UI architecture with static type safety.
- Vite enables fast development and build performance.
- Tailwind supports rapid, consistent styling and responsive design.
- Motion improves usability by communicating scan progress and state transitions.

### Backend
- Node.js runtime
- Express 4.21.x
- TypeScript
- CORS and dotenv middleware

Justification:
- Express is lightweight and reliable for API orchestration.
- TypeScript improves backend correctness and refactoring safety.
- dotenv supports environment-based secret management.

### External Services and Tools
- BreachDirectory API
- LeakCheck public API
- SerpAPI
- GitHub Search API
- Hunter.io API
- holehe (Python module)
- theHarvester (Python module)
- Sherlock (Python module)

Justification:
- Combining API-based and OSINT tool-based sources increases coverage across breach, account, and public-indexed data domains.

### Tooling
- tsx for TypeScript server runtime
- npm scripts for development workflow

### Integration Plan
1. Frontend sends identifier and search type to backend routes.
2. Backend validates input and dispatches source-specific requests.
3. Source outputs are normalized and returned as JSON.
4. Frontend maps normalized data into a common finding model.
5. Findings are grouped by category, scored, and rendered with remediation guidance.

## 5. Project Scope and Limitations

### In Scope
- Web interface for identifier-based scans.
- Aggregation of exposure data from integrated OSINT and API sources.
- Categorized findings and severity labels.
- Basic risk scoring logic and actionable remediation text.
- Installation and usage documentation.

### Out of Scope
- Full legal automation of data deletion requests to all platforms.
- Guaranteed real-time completeness of external provider results.
- Private dark-web crawling infrastructure.
- Enterprise SSO, billing, and multi-tenant SaaS capabilities.

### Limitations
- Technical limitations:
  - External provider rate limits and API quota caps.
  - Dependence on third-party uptime and response format stability.
  - Heterogeneous confidence quality across sources.
- Time limitations:
  - Single semester delivery window.
- Resource limitations:
  - Free-tier API quotas and limited infrastructure budget.

### Risks and Mitigation
- Risk: API key leakage.
  - Mitigation: strict environment variable usage, no real credentials in repository examples, key rotation policy.
- Risk: Provider downtime or schema changes.
  - Mitigation: defensive parsing, route-level timeouts, user-facing fallback errors.
- Risk: False positives in OSINT results.
  - Mitigation: confidence labeling and explicit source attribution.
- Risk: Incomplete delivery near deadline.
  - Mitigation: milestone-based scope control and feature prioritization.

## 6. Work Schedule (Individual Project)

### Semester Timeline (Weeks 1-16)

| Week | Phase | Planned Deliverable |
|---|---|---|
| 1 | Topic finalization | Final problem statement and proposal outline |
| 2 | Requirement analysis | Functional and non-functional requirements list |
| 3 | Architecture design | Component architecture and data flow draft |
| 4 | API contract planning | Endpoint list, request/response schemas |
| 5 | Backend setup | Express server scaffold and route modules |
| 6 | Source integration I | Breach + search connectors |
| 7 | Source integration II | GitHub + Hunter connectors |
| 8 | Source integration III | holehe + theHarvester + Sherlock process execution |
| 9 | Normalization layer | Unified response mapping and error format |
| 10 | Frontend core UX | Input flow, scanning state, result cards |
| 11 | Data model completion | Category grouping, severity mapping, scoring |
| 12 | UX refinement | Responsive polish and remediation flow |
| 13 | Testing cycle | Route validation tests and scenario checks |
| 14 | Documentation cycle | README, installation guide, API documentation |
| 15 | Defense preparation | Slide deck, demo script, Q&A preparation |
| 16 | Final submission | Final repository freeze and committee defense |

### Key Milestones (6)
1. Milestone M1 (Week 3): Architecture and API design approved.
2. Milestone M2 (Week 8): All planned sources integrated.
3. Milestone M3 (Week 10): End-to-end scan pipeline operational.
4. Milestone M4 (Week 12): Feature-complete user dashboard.
5. Milestone M5 (Week 14): Documentation package completed.
6. Milestone M6 (Week 15): Defense rehearsal completed.

### Gantt-Style Plan (Textual)
- Planning and design: Weeks 1-4
- Backend implementation: Weeks 5-9
- Frontend implementation: Weeks 10-12
- Testing and stabilization: Week 13
- Documentation: Week 14
- Presentation and defense prep: Weeks 15-16

## 7. Success Criteria
- At least 6 integrated data sources are functional.
- End-to-end scan flow executes reliably in demonstration conditions.
- All core endpoints return documented responses and error formats.
- Documentation package is sufficient for third-party setup and usage.
- Final presentation demonstrates technical depth, limitations, and future work.

## 8. Ethical and Legal Considerations
- The project uses only publicly accessible information and authorized APIs/tools.
- The system is intended for educational, defensive, and privacy-awareness purposes.
- No unauthorized access, credential cracking, or intrusive collection is performed.
- Users must comply with legal and platform terms in their jurisdiction.
