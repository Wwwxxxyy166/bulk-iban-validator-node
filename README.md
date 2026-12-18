# Bulk IBAN Validator (Node)

Fast bulk IBAN checksum validator in Node: a single byte-level pass strips spaces, folds case, checks the pattern and length, and accumulates the ISO 13616 mod-97 checksum digit by digit with no big integers. Reads one candidate per line from /input and writes `<CC> VALID|INVALID` per line to /output.

Run: `node main.ts`

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Wwwxxxyy166/bulk-iban-validator-node/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Wwwxxxyy166/bulk-iban-validator-node/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
