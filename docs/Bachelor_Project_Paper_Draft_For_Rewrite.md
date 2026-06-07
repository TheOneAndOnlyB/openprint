# Caucasus University
## Caucasus School of Technology

# Bachelor's Project Final-Style Paper (Draft for Rewrite)

## OpenPrint: Personal Digital Footprint and Exposure Analysis Platform

Student: Tornike Oragvelidze  
Program: Computer Science (Bachelor)  
Course: Bachelor's Project (BPRO 4242)  
Supervisor: ____________________  
Semester: VIII  
Submission Date: April 2026

---

## Abstract
The volume of publicly discoverable personal data on the internet has increased significantly due to breach incidents, open indexing, social media metadata, and public software repositories. While many of these data points are individually accessible, they are distributed across heterogeneous sources and are difficult for non-technical users to evaluate in a structured and actionable way. This project presents OpenPrint, a full-stack web platform designed to aggregate exposure indicators for user-provided identifiers and present them through a unified, risk-oriented dashboard.

OpenPrint follows an orchestration model. The backend validates user input, invokes source-specific connectors, handles third-party failures, and returns normalized JSON structures. The frontend maps these outputs into categorized findings, severity labels, summary indicators, and remediation guidance text. The implementation is built in TypeScript end-to-end, using React and Vite on the client side and Express on the server side.

The practical contribution of this project is a functional integration of multiple OSINT and API-based data sources in one coherent workflow for privacy awareness. The system demonstrates partial-failure tolerance, route-level input validation, and user-oriented result interpretation. Evaluation was conducted through scenario-driven functional checks, including valid requests, invalid input handling, missing credentials, timeout behavior, and partial connector failure conditions.

The project satisfies Bachelor-level requirements by delivering a working technological product, applying core software engineering principles, documenting design decisions, and presenting a realistic analysis of scope boundaries and implementation limitations.

Keywords: OSINT, digital footprint, privacy exposure, breach intelligence, full-stack development, cybersecurity awareness.

---

## 1. Introduction

### 1.1 Background
Personal data exposure is no longer limited to direct data leaks. Individuals leave traces through everyday digital activity: account registrations, profile metadata, indexed mentions, repository commits, and third-party aggregation services. As a result, a single identifier such as an email address can appear in multiple public or semi-public contexts without the individual fully understanding the extent of exposure.

### 1.2 Problem Statement
Existing checks are fragmented. Users often need to consult separate breach websites, search engines, social profile tools, and repository APIs. This fragmented process creates high complexity for non-technical users and weakens their ability to prioritize mitigation actions.

### 1.3 Aim of the Project
The aim of OpenPrint is to provide a single platform where a user can submit a personal identifier and receive an aggregated, structured view of exposure indicators with practical remediation-oriented interpretation.

### 1.4 Project Objectives
1. Build a modular full-stack system that accepts identifier-based queries and aggregates results from multiple external sources.
2. Implement input validation and error-aware orchestration logic for stable behavior under heterogeneous service conditions.
3. Provide an understandable dashboard with categorized findings and a basic risk scoring model.
4. Produce clear technical documentation and a defense-ready explanation of implementation, limitations, and future work.

### 1.5 Project Significance
OpenPrint has academic and practical value. Academically, it demonstrates independent end-to-end product development and integration of multiple technologies under realistic constraints. Practically, it increases user awareness of public exposure and supports safer digital behavior through structured findings.

---

## 2. Methodology and Requirements

### 2.1 Functional Requirements
FR-1: The system shall accept identifier input with explicit type selection (email, phone, name).  
FR-2: The backend shall validate input before connector execution.  
FR-3: The backend shall execute source-specific connectors and return structured JSON.  
FR-4: The frontend shall map source outputs into a common finding model.  
FR-5: The dashboard shall display categorized findings and summary indicators.  
FR-6: The system shall expose meaningful HTTP-level errors for invalid input and upstream failures.

### 2.2 Non-Functional Requirements
NFR-1: Maintainability through modular route architecture.  
NFR-2: Defensive processing, especially for subprocess-driven connectors.  
NFR-3: Responsive and readable user interface.  
NFR-4: Environment-based configuration for secrets and deployment flexibility.  
NFR-5: Graceful degradation when some external sources fail.

### 2.3 Development Method
The project was implemented in iterative phases:
1. Problem analysis and architecture decomposition.
2. Backend connector implementation.
3. Frontend scan orchestration and result mapping.
4. Validation and stabilization under failure scenarios.
5. Documentation and defense preparation.

---

## 3. System Architecture and Design

### 3.1 Architectural Overview
OpenPrint uses a client-server model with a connector-based backend orchestration layer:
- Presentation Layer: React application for input, progress, and results.
- Application Layer: Express server for validation, connector invocation, and response normalization.
- External Source Layer: public APIs and OSINT CLI tools.

### 3.2 Core Components
1. Input and Scan Trigger Module (Frontend)
- Captures query and type.
- Starts scanning workflow.

2. Connector Orchestration Module (Backend)
- Executes source-specific routes.
- Isolates connector failures.

3. Normalization and Mapping Layer
- Returns predictable JSON contracts from each route.
- Maps heterogeneous output into unified finding cards on frontend.

4. Dashboard and Interpretation Layer
- Groups findings by category.
- Shows severity labels and risk summary.
- Provides remediation-oriented guidance text.

### 3.3 Data Flow
1. User submits identifier in UI.
2. Frontend triggers route set based on selected type.
3. Backend validates parameters and invokes sources.
4. Responses are parsed and normalized.
5. Frontend maps results into finding objects.
6. Dashboard presents grouped outputs and score.

### 3.4 Key Design Decisions
Decision A: Route-per-source backend structure.  
Rationale: Improves maintainability, debugging clarity, and failure isolation.

Decision B: Partial-failure tolerant aggregation on frontend.  
Rationale: Prevents complete scan failure when individual sources are unavailable.

Decision C: Validation-first processing.  
Rationale: Reduces misuse and improves reliability of upstream calls.

Decision D: Timeout controls for subprocess integrations.  
Rationale: Avoids hanging requests and protects API responsiveness.

---

## 4. Implementation

### 4.1 Technology Stack
Frontend:
- React
- TypeScript
- Vite
- Tailwind CSS
- Motion
- Lucide React

Backend:
- Node.js
- Express
- TypeScript
- tsx runtime
- dotenv and cors middleware

External Integrations:
- BreachDirectory and LeakCheck
- SerpAPI
- GitHub Search API
- Sherlock (Python)
- holehe (Python)
- theHarvester (Python)
- Hunter.io route implementation

### 4.2 Backend Implementation Details
The backend is organized into source-specific routes:
- `/api/breaches` for breach indicators
- `/api/search` for indexed search findings
- `/api/sherlock` for username platform checks
- `/api/holehe` for email registration checks
- `/api/harvester` for OSINT email/host collection
- `/api/github` for repository/user search signals
- `/api/hunter` for verification/domain intelligence

Each route handles:
1. Input validation.
2. Upstream request or subprocess execution.
3. Error/status translation.
4. Structured response output.

### 4.3 Frontend Implementation Details
The frontend uses a custom scan hook to orchestrate API calls based on query type. Results are mapped into a common `Finding` model and displayed in category tabs. The UI includes:
- scan progress state,
- result counts,
- category sections,
- severity indicators,
        - The methodology section below explains how scans are executed,
            the assumptions we use, and the practical limits of the tools
            and data sources. It is intended to set expectations for what
            the platform can and cannot reliably discover.

### 4.4 Reliability and Error Handling
Implementation includes:
- 400 responses for invalid input,
- 401/429 handling for key/quota issues,
- 500-level fallback for unexpected failures,
- subprocess timeout behavior for long-running tools,
- partial-result rendering even when some connectors fail.

### 4.5 Security Considerations
- Validation constraints on user input.
- Avoidance of untrusted shell interpolation patterns.
- Environment variables for API credentials.
- Separation of frontend and backend configuration.

---

## 5. Evaluation

### 5.1 Evaluation Approach
The system was evaluated using functional scenario checks focused on correctness, resilience, and user-visible behavior under imperfect external conditions.

### 5.2 Scenario-Based Validation
1. Valid email query:
Expected: multi-source response with categorized findings.  
Observed: pass.

2. Invalid input format:
Expected: HTTP 400 and clear error message.  
Observed: pass.

3. Missing API credentials:
Expected: configuration-related error response.  
Observed: pass.

4. Quota/rate-limited source:
Expected: cleanly surfaced error without full application crash.  
Observed: pass.

5. Long-running subprocess:
Expected: timeout behavior and non-hanging API response.  
Observed: pass.

6. Partial source failure:
Expected: partial findings still shown from healthy connectors.  
Observed: pass.

### 5.3 Observed Strengths
- Modular connector organization.
- Stable response behavior under common failure modes.
- Clear user-facing grouping of heterogeneous findings.

### 5.4 Observed Constraints
    - End-to-end latency depends heavily on third-party source performance.
    - Data completeness cannot be guaranteed due to source coverage variability.

---

## 6. Scope, Limitations, and Risks

### 6.1 In-Scope
- Identifier-based scanning for email, name, and phone.
- Multi-source aggregation and normalized responses.
- Categorized result dashboard with basic risk score.
- Defensive error handling and environment-based setup.

### 6.2 Out-of-Scope
- Guaranteed complete global exposure indexing.
- Enterprise SSO, billing, and multi-tenant workflows.
- Fully automated legal deletion across all services.
- Proprietary private dark-web crawling infrastructure.

### 6.3 Current Implementation Gaps
1. Hunter route exists but is not fully integrated in the main frontend scan pipeline.
2. Dark-web tab exists in UI but lacks active backend connector.
3. Remediation action is currently simulated in UI state transitions.
4. Export and continuous monitoring appear in UX language but are not fully implemented as backend-backed features.
5. No full automated test suite is currently included.

### 6.4 Risk Analysis and Mitigation
Risk: Third-party API instability.  
Mitigation: route-level error handling and partial-failure workflow.

Risk: Rate limits and quotas.  
Mitigation: explicit status handling and graceful fallback.

Risk: False positives in OSINT context.  
Mitigation: source attribution and conservative interpretation in documentation.

Risk: Tooling variability for subprocess dependencies.  
Mitigation: timeout controls and dependency setup guidance.

---

## 7. Documentation and Reproducibility
The project includes repository-based documentation and environment templates to support reproducible local setup.

Reproducibility baseline:
1. Install dependencies.
2. Configure environment variables.
3. Start frontend and backend services.
4. Run scans through the web interface.

Recommended documentation expansion for committee scoring:
- architecture diagram set,
- endpoint-by-endpoint API examples,
- screenshot-based user flow appendix,
- troubleshooting matrix for dependency and quota issues.

---

## 8. Ethics and Legal Considerations
OpenPrint is intended for lawful, defensive, and educational use. The project uses publicly accessible channels and documented APIs. It does not implement unauthorized access mechanisms or offensive intrusion behavior. Users remain responsible for legal compliance in their jurisdiction and for respecting third-party terms of service.

---

## 9. Project Management and Independent Work
The work was organized with milestone-based planning suitable for an individual Bachelor's Project:
- architecture and requirements definition,
- backend connector implementation,
- frontend mapping and UX integration,
- evaluation and stabilization,
- documentation and defense preparation.

Independent execution required regular prioritization between feature completeness, technical risk management, and delivery deadlines.

---

## 10. Future Work
1. Integrate Hunter route into the default frontend scan workflow.
2. Implement real report export functionality (PDF/CSV).
3. Add persistence layer for scan history and trend comparison.
4. Implement scheduled re-scan and alert mechanism.
5. Introduce confidence scoring across sources.
6. Add automated unit/integration/API contract tests.
7. Improve accessibility and multilingual support.

---

## 11. Conclusion
OpenPrint addresses a practical cybersecurity and privacy challenge: fragmented visibility of publicly exposed personal data. The project demonstrates a working full-stack orchestration approach that integrates heterogeneous sources and transforms raw outputs into a user-understandable dashboard. The implementation shows meaningful technical depth in connector integration, defensive validation, and partial-failure handling.

At the same time, the project transparently acknowledges current boundaries, including incomplete automation and external dependency constraints. This balance between delivered functionality and realistic limitation analysis reflects the expected maturity level of a Bachelor-level technological product.

---

## Appendix A: Midterm and Final Rubric Alignment (Quick Reference)

### Midterm (30)
- Project description: clear title, strong motivation, 450-500 words.
- SMART goals and measurable outcomes.
- Technologies grouped and justified.
- Scope, limitations, risks, mitigations explicitly stated.
- Week-by-week timeline with milestones and deliverables.

### Final (70)
- Technical quality and architecture clarity.
- Functional stability and error handling.
- Innovation and technical depth justification.
- Problem-solution coherence.
- Complete documentation package.
- Professional presentation and Q&A readiness.
- Clear proof of independent work and project management.

---

## Appendix B: Short Defense Talk Track (2-3 Minutes)
OpenPrint is a privacy exposure analysis platform that aggregates publicly visible signals from multiple sources into one dashboard. The main problem is fragmentation: users cannot easily inspect their exposure across breaches, search indexes, and profile traces. I implemented a modular backend in Express with source-specific connectors and validation-first processing, and a React frontend that maps heterogeneous responses into categorized findings with severity and remediation guidance. The system is resilient to partial source failure and handles common error conditions such as invalid input, missing API keys, and rate limits. Current limitations include missing persistence, partially simulated remediation workflow, and incomplete implementation of some UI-advertised features. Future work focuses on export, monitoring, confidence scoring, and automated tests.
