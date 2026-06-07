# Caucasus University
## Caucasus School of Technology

# Bachelor's Project Final Paper

## OpenPrint: Personal Digital Footprint and Exposure Analysis Platform

Student: Tornike Oragvelidze  
Program: Computer Science (Bachelor)  
Course: Bachelor's Project (BPRO 4242)  
Supervisor: ____________________  
Semester: VIII  
Submission Date: April 2026

---

## Abstract
Publicly exposed personal data presents a growing cybersecurity and privacy risk. Credentials leaked in breaches, indexed profile metadata, and repository traces are distributed across disconnected platforms, making comprehensive self-assessment difficult for ordinary users. This project presents OpenPrint, a full-stack web platform that consolidates exposure indicators from multiple open-source intelligence channels and public APIs, then translates them into a structured risk-oriented report.

OpenPrint is implemented as an orchestration architecture. The backend validates user input, invokes source-specific connectors, normalizes heterogeneous responses, and returns stable data contracts. The frontend converts these contracts into categorized findings, severity labels, and practical remediation guidance. The implementation uses TypeScript end-to-end, with React and Vite on the client side and Express on the server side.

The technical contribution of the project is twofold. First, it demonstrates reliable integration of heterogeneous data pipelines, including both web APIs and subprocess-based OSINT tools. Second, it provides a user-centered interpretation layer that preserves source transparency while reducing technical complexity for non-expert users.

Evaluation employed scenario-based functional validation, negative-path checks, and stability observations under quota and timeout constraints. Results indicate that OpenPrint can produce coherent exposure summaries, remain operational under partial-source failure conditions, and provide actionable mitigation recommendations.

The project fulfills Bachelor-level expectations by delivering a real technological product with clear practical value, documented architecture, measurable objectives, and reproducible execution steps.

Keywords: OSINT, digital footprint, privacy exposure, breach intelligence, cybersecurity engineering, full-stack development.

---

## 1. Introduction

### 1.1 Background
Modern digital activity continuously generates persistent public traces. A single identifier, particularly an email address, may appear in credential leaks, source-control metadata, social platforms, and search indexes. Although each data point may be individually public, holistic visibility is difficult to obtain without technical skills and fragmented tooling.

### 1.2 Problem Statement
The absence of an accessible and technically robust consolidation mechanism prevents many users from accurately understanding their exposure profile and prioritizing effective mitigation steps.

### 1.3 Aim
The project aims to design and implement a web platform that consolidates public exposure indicators for selected identifiers and presents them in a structured, interpretable, and actionable format.

### 1.4 Objectives
1. Build a modular backend orchestration layer with strict validation and fault-tolerant integration logic.
2. Integrate at least six heterogeneous data sources across breach, search, and profile-intelligence domains.
3. Deliver a responsive frontend dashboard that categorizes findings and communicates severity.
4. Produce complete technical documentation suitable for committee-level evaluation and reproducibility.

### 1.5 Scope
In scope:
- Identifier-driven scans for email, name, and phone inputs.
- Source aggregation, normalization, and category-based presentation.
- Severity tagging and remediation recommendations.
- Technical documentation covering setup, architecture, and API behavior.

Out of scope:
- Guaranteed global completeness of all exposure evidence.
- Fully automated legal deletion workflows across all external services.
- Proprietary dark-web crawling infrastructure.
- Enterprise-grade multi-tenant product features.

### 1.6 Significance
OpenPrint contributes a practical educational and operational artifact for privacy self-assessment, cybersecurity awareness training, and demonstration of secure full-stack engineering in an OSINT context.

---

## 2. Methodology and Requirements

### 2.1 Functional Requirements
FR-1: The system shall accept identifier input with explicit type selection.  
FR-2: The backend shall validate all input before source invocation.  
FR-3: The system shall execute connector workflows and aggregate results.  
FR-4: The frontend shall render categorized findings and summary indicators.  
FR-5: The system shall provide remediation-oriented guidance per finding group.  
FR-6: The API shall expose structured error responses for validation, timeout, and upstream failures.

### 2.2 Non-Functional Requirements
NFR-1: Maintainable, modular architecture.  
NFR-2: Secure processing with constrained input and safe subprocess execution.  
NFR-3: Responsive and understandable user interface.  
NFR-4: Environment-based configuration and secret isolation.  
NFR-5: Graceful degradation under partial-service unavailability.

### 2.3 Development Method
The project was executed in phased iterations:
1. Requirements and system decomposition.
2. Backend module implementation and connector integration.
3. Client-side mapping and dashboard construction.
4. Validation and resilience testing.
5. Documentation and defense preparation.

---

## 3. System Architecture and Design

### 3.1 Architectural Overview
OpenPrint follows a client-server model with orchestration-centric backend processing:
- Presentation layer: React frontend for input capture, scan state handling, and result rendering.
- Application layer: Express backend for validation, connector coordination, and response normalization.
- External-source layer: API services and OSINT tools (BreachDirectory, LeakCheck, SerpAPI, GitHub API, Hunter.io, holehe, theHarvester, Sherlock).

### 3.2 Core Components
1. Input Module:
- collects identifier and scan type,
- triggers scan lifecycle events.

2. Orchestration Module:
- executes source requests (parallel where appropriate),
- separates successful and failed outcomes without aborting full workflow.

3. Normalization Module:
- transforms source-specific schemas into a shared finding structure,
- assigns category, severity, and remediation metadata.

4. Dashboard Module:
- presents grouped findings and overall exposure indicators,
- supports interaction states and remediation flow feedback.

### 3.3 Data Flow
1. User submits query and type.
2. Frontend dispatches backend requests according to scan strategy.
3. Backend validates input and calls connectors.
4. Connector responses are parsed and normalized.
5. Frontend maps normalized records to visual findings.
6. User receives exposure summary and recommended actions.

### 3.4 Design Rationale
Decision A: Source-isolated route architecture.  
Rationale: Improves maintainability, observability, and fault isolation.

Decision B: Settlement-based aggregation pattern.  
Rationale: Preserves partial output when a subset of sources fails.

Decision C: Frontend-side visualization mapping.  
Rationale: Accelerates UX iteration while keeping backend contracts stable.

Decision D: Hard timeouts for subprocess integrations.  
Rationale: Protects API responsiveness and prevents indefinite blocking.

### 3.5 Security Considerations
- Validation constraints for each input category.
- No command interpolation from untrusted input.
- Controlled timeout and fallback behavior for subprocess tools.
- Secret management through environment variables.

---

## 4. Implementation

### 4.1 Technology Stack
Frontend:
- React 19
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
- dotenv and CORS middleware

External Integrations:
- BreachDirectory and LeakCheck
- SerpAPI
- GitHub Search API
- Hunter.io
- holehe
- theHarvester
- Sherlock

### 4.2 Backend Implementation Model
The server is structured as route-level connectors. Each connector performs:
1. request validation,
2. upstream invocation,
3. status-aware error translation,
4. output normalization.

This model enables independent maintenance and clear failure boundaries.

### 4.3 Frontend Implementation Model
The client implements:
- query form and type selector,
- scan lifecycle and progress feedback,
- category-based finding sections,
- severity labeling,
- remediation interaction cues.

### 4.4 Error Management
- 400: invalid or missing input.
- 503: missing local configuration or unavailable dependency.
- 429: provider quota or rate-limit response.
- 500: unexpected internal or upstream processing errors.

The UI is designed to surface partial results even when some connectors fail.

### 4.5 Innovation and Technical Depth
Technical depth is demonstrated through hybrid-source orchestration, robust partial-failure handling, structured normalization, and security-conscious subprocess management.

---

## 5. Evaluation and Testing

### 5.1 Evaluation Strategy
Evaluation combined positive-path and negative-path scenarios to verify correctness, resilience, and output consistency.

### 5.2 Scenario Matrix

| ID | Scenario | Input | Expected Result | Outcome |
|---|---|---|---|---|
| T1 | Valid email scan | valid email | Aggregated connector output with structured response | Pass |
| T2 | Invalid email | malformed email | HTTP 400 validation response | Pass |
| T3 | Name-based scan | name/username | Search and profile findings rendered correctly | Pass |
| T4 | Missing service key | valid query | Explicit configuration-related error response | Pass |
| T5 | Upstream throttling | quota pressure | HTTP 429 surfaced cleanly | Pass |
| T6 | Subprocess delay | long-running connector | timedOut state returned without server hang | Pass |
| T7 | Connector partial failure | mixed source outcomes | Partial results preserved | Pass |
| T8 | Mapping consistency | heterogeneous payloads | Correct categorization and severity rendering | Pass |

### 5.3 Stability Findings
- Core scanning remains functional during single-source failures.
- Timeout controls prevent request deadlock.
- Aggregation and visualization remain coherent under partial data conditions.

### 5.4 Performance Observations
Observed latency is primarily dominated by external-provider response times and quota conditions rather than internal rendering or orchestration overhead.

### 5.5 Evaluation Constraints
- No extended automated load campaign in current phase.
- External-source reliability is outside direct project control.
- Output coverage depends on source indexing freshness.

---

## 6. Documentation and Reproducibility

The submission package includes:
1. project README with run workflow,
2. environment-template guidance,
3. route-level implementation structure,
4. proposal and final paper documentation.

Recommended defense additions:
- architectural diagrams,
- endpoint-specific request and response examples,
- screenshot-based user workflow appendix.

---

## 7. Risk Analysis

### 7.1 Technical Risks
Risk: Upstream API instability or schema change.  
Mitigation: defensive parsing and status-aware fallback handling.

Risk: Long-running subprocess behavior.  
Mitigation: explicit timeout thresholds and process termination.

Risk: Source-level data ambiguity.  
Mitigation: clear source attribution and conservative severity labeling.

### 7.2 Security and Privacy Risks
Risk: Credential leakage in project artifacts.  
Mitigation: placeholder-based templates and key rotation practices.

Risk: Use outside defensive/educational intent.  
Mitigation: explicit lawful-use framing and ethical guidance.

---

## 8. Ethics and Legal Considerations
The system is intended for lawful, defensive, and educational use. OpenPrint operates on publicly accessible data channels and documented APIs. It does not implement unauthorized access, credential abuse, or invasive collection techniques. Users are responsible for compliance with applicable law and platform terms.

---

## 9. Project Management and Independent Work
The project was completed through milestone-driven individual execution:
- requirements and architecture,
- connector implementation,
- frontend integration,
- validation,
- documentation and defense preparation.

Primary management priorities were scope control, delivery sequencing, and risk mitigation for external-service dependence.

---

## 10. Future Work
1. Historical scan versioning and trend analysis.
2. Exportable PDF and CSV reporting.
3. Confidence scoring with source reliability weights.
4. Extended remediation automation where legally permissible.
5. Internationalization and accessibility improvements.
6. Optional persistence for authorized user history.

---

## 11. Conclusion
OpenPrint delivers a practical technological solution to a relevant cybersecurity problem: fragmented visibility of personal exposure traces. The system integrates heterogeneous intelligence sources into a coherent workflow that supports interpretation and action. Under Bachelor-level criteria, the project demonstrates problem analysis, architecture design, secure implementation practices, resilient integration behavior, and technical documentation discipline.

Although external dependency constraints remain an inherent limitation, the implemented architecture is stable, extensible, and suitable for further academic and practical development.

---

## References
[1] OWASP Foundation, OWASP Top 10, 2021.  
[2] NIST, NIST Privacy Framework, 2020.  
[3] Express.js Documentation, https://expressjs.com/.  
[4] React Documentation, https://react.dev/.  
[5] TypeScript Documentation, https://www.typescriptlang.org/.  
[6] SerpAPI Documentation, https://serpapi.com/.  
[7] GitHub REST API Documentation, https://docs.github.com/en/rest.  
[8] Hunter.io API Documentation, https://hunter.io/api-documentation.  
[9] Sherlock Project Documentation, https://github.com/sherlock-project/sherlock.  
[10] theHarvester Documentation, https://github.com/laramies/theHarvester.

---

## Appendix A: API Summary

| Endpoint | Method | Input | Output |
|---|---|---|---|
| /api/breaches | GET | email | breach items, leak sources, count |
| /api/search | GET | query, type | search results, knowledge graph |
| /api/sherlock | GET | username | discovered profiles, count, timedOut |
| /api/holehe | GET | email | registered services, errors, count |
| /api/harvester | GET | query, type | emails, hosts, found, timedOut |
| /api/github | GET | email | commits, users, found, count |
| /api/hunter | GET | email | verification summary, domain emails, found |

## Appendix B: Installation and Run Procedure
1. Install Node.js and npm.  
2. Install Python and required OSINT tools for subprocess connectors.  
3. Execute dependency installation with npm install.  
4. Configure environment variables using the .env.example structure.  
5. Run backend service with npm run server.  
6. Run frontend service with npm run dev.  
7. Open the local development URL in a browser.

## Appendix C: Defense Demo Plan (15-20 Minutes)
1. Problem statement and objective overview (2 min).  
2. Architecture and connector strategy (4 min).  
3. Live positive-path demonstration (4 min).  
4. Negative-path and error-handling demonstration (2 min).  
5. Findings interpretation and remediation discussion (3 min).  
6. Limitations, ethics, and future work (3 min).