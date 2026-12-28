# Development roadmap

**One feature = one acceptance criterion + one test + one demo.**

| Priority | Feature | Acceptance criteria |
|---|---|---|
| P0 | Real evaluation set | 10–30 documents with permission; independently annotate expected types/fields/conflicts; report TP/FP/FN and time. No customer files in public repository. |
| P0 | Add client/owner metadata | Parse labeled Bauherr/Auftraggeber, report distinct values with sources, no conflict when values normalize equal; document limits. |
| P1 | Ambiguous document types | Return uncertainty for ties; tests for unknown and mixed content. |
| P1 | OCR only where measured need exists | On image-only PDF produce a clearly tagged OCR result, with confidence and mandatory review. |
| P1 | Signavio and Databricks demonstrations | Run the provided artifacts in authorized learning environments and capture verifiable outputs. |
| P2 | Cloud proof of concept | Isolated synthetic AWS demo, scoped IAM, explicit budget limits, private storage, status and cleanup; do not expose this local server. |
| P2 | Paid pilot | Verify buyer, need, current workflow, written scope, agreed price and acceptance. No assumptions counted as revenue. |

Security work (authentication, tenant isolation, operational logging without contents, incident handling, data deletion) precedes any real multi-user or public service.
