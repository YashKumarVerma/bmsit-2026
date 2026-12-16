# Day 1 trainer lab guide
## Session 1 — Coding agent (30 min)
5 min introduce plan/tool/observe loop; 15 min use CODING_AGENT_PROMPT.md; 10 min inspect diff and run tests. Compare starter with registration.py. Students explain why human review is needed.
## Session 2 — RAG (50 min)
10 min inspect PDF, Excel and text; 15 min explain load_documents and chunking; 15 min run retrieval in online mode, inspect sources; 10 min test. Ask attendance, AI prerequisite, library hours, paraphrased questions and a missing hostel fee. Offline mode only demonstrates keyword retrieval; inspect false matches. Online mode uses normalized embeddings and FAISS squared-L2 distance. Tune threshold with test questions; distance is not confidence.
## Session 3 — Tool agent (60 min)
15 min examine typed functions and draft structure; 20 min run online agent and inspect trace; 15 min boundary tests (60,59,120 marks); 10 min demonstrate explicit approval/rejection. The host checks the real catalogue threshold. Drafts from the model are never auto-submitted.
## Session 4 — CampusIQ (50 min)
10 min architecture; 20 min run UI; 15 min exercise academic Q&A, recommendations and support; 5 min review. UI routes by selected task, not an inferred intent. Inspect app.py and modules.
## Session 5 — Multi-agent collaboration (60 min)
10 min roles; 20 min run team; 20 min inspect specification, proposed code and tests; 10 min discuss human acceptance. In online mode the three roles are sequential LLM calls. Do not execute generated code without review. Run existing unit tests separately; generated test suggestions are not execution evidence.
## Session 6 — Mini challenge (60 min)
10 min select feature; 25 min implement; 15 min test; 10 min demonstrate. Reference scholarship extension uses minimum marks 80 and attendance 75. Alternatives: exam FAQ, course recommender, support triage. Add one feature, show source, handle unknowns and validate boundaries. Rubric: functionality 30, grounding 25, safety/tests 25, design/demo 20.
