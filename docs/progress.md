# Progress

## Current operation
- Level: 1 — Backend Foundation
- Mission: **BE-L1-M001 — Product Management API** (assigned 2026-11-22)
- Open review: reviews/BE-L1-M001.md (round 2, 76 REWORK, 2026-12-13 — thiếu e2e + câu trả lời phần 7/9)

## Skill matrix (0 not assessed · 1 needs fundamentals · 2 with heavy help · 3 independent · 4 failures + trade-offs · 5 design & defend)

| Skill | Score | Evidence |
|---|---|---|
| TypeScript fundamentals | 0 | — |
| Event loop / async ordering | 1 | Baseline Q1: answered `A F C D E B` (correct `A D F C E B`) — thought async fn body is deferred |
| Promise combinators & concurrency limits | 1 | Q2: knew all vs allSettled roughly; no idea about unbounded concurrency |
| NestJS DI / modules | 1 | Q3: no answer |
| SQL / transactions / race conditions | 1 | Q4: no answer |
| Prisma / unique constraints / error codes | 1 | Q5: no answer |
| Docker | 0 | — |
| Debugging | 0 | — |

## Notes
- Trainee self-assessment (2026-11-22): "tân binh", mọi thứ còn mới. Start from real fundamentals, don't skip basics; explain *why* before *how*.

## Mission log
| Mission | Result | Score | Hints used | Date |
|---|---|---|---|---|
| BE-L1-M001 | REWORK r2 (unit test waived by trainee) | 64 → 76 | H2×1 (optional field `?` syntax); H1+H2+H3 (PrismaModule/PrismaService, after own attempt); H1+H2 (ProductsModule structure); reference example examples/categories (different resource, not the solution); H1+H2+H4(1 field example) DTO validation, after own attempt; DEBUG H1+H2 runtime env loading (SASL password undefined); H4 ConfigModule.forRoot code (infra) + H3 PrismaService getOrThrow; 2026-12-13 pre-review check (race P2002→500, name/price overflow→500, no orderBy, no product tests) → H2+H3 for P2002 mapping, DTO limits, orderBy, unit/e2e test outline; r1 rework: H2+H3 price @Max + error rethrow, then H4 (exact values) after attempt; 2026-12-16 unit tests: EXPLAIN + example on other resource, trainee wrote 5 tests alone (1st run 0/5 pass: wrong mock key, mockResolved vs mockRejected mix-up) → H3 review; trainee fixed 3/4 alone; H4 for create P2002 unit test, H3 for rethrow tests → 7/7 unit pass, 6/6 mutations caught (2026-12-16); e2e + phần 7/9 còn thiếu | — |
