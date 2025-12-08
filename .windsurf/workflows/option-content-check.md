---
description: Compare strategies.txt with strategies.ts to check content alignment
---

# Option Content Check Workflow

This workflow compares the strategies listed in `strategies.txt` with those implemented in `options-learner/src/lib/strategies.ts`.

## Steps

1. Read `strategies.txt` to extract all strategy names and IDs
2. Read `options-learner/src/lib/strategies.ts` to extract implemented strategies
3. Compare the two lists:
   - Check total count matches
   - Verify strategy names match (case-insensitive)
   - Identify missing strategies in either file
   - Check ID alignment
4. Report discrepancies with specific details
5. Suggest fixes if needed

## Expected Files
- `/strategies.txt` - Master list of 82 option strategies
- `/options-learner/src/lib/strategies.ts` - TypeScript implementation

## Output
A summary showing:
- Total strategies in each file
- Missing strategies
- Extra strategies
- ID mismatches
- Recommended actions
