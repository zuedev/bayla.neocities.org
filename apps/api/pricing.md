# API Pricing Estimate

Two Lambda functions (`HelloFunction`, `HeartbeatFunction`) behind an API Gateway HTTP API.

## Billable services

### AWS Lambda

|          | Price                                                  |
| -------- | ------------------------------------------------------ |
| Requests | $0.20 / 1M (first 1M/month free)                       |
| Compute  | $0.0000166667 / GB-second (first 400K GB-s/month free) |

At the default 128 MB memory and ~50ms average duration, each invocation costs
0.125 GB × 0.05 s = **0.00625 GB-seconds**. The free tier covers ~64 million such
requests before compute charges apply.

### API Gateway HTTP API

|          | Price                                                          |
| -------- | -------------------------------------------------------------- |
| Requests | $1.00 / 1M (first 1M/month free for 12 months on new accounts) |

## Estimated monthly cost by traffic

| Requests/month | Lambda       | API Gateway | Total     |
| -------------- | ------------ | ----------- | --------- |
| < 1M           | $0.00        | $0.00       | **~$0**   |
| 1M             | $0.00        | $1.00       | **~$1**   |
| 10M            | $0.00        | $10.00      | **~$10**  |
| 100M           | ~$14 compute | $100.00     | **~$114** |

At current scale (near-zero traffic): effectively **$0/month**.

API Gateway dominates at any meaningful scale — Lambda stays free until well past
60M requests/month at this memory/duration. Data transfer out adds ~$0.09/GB for
response bodies, but is negligible for small JSON payloads.
