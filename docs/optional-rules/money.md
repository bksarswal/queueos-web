Apply these rules only if Part B of docs/master-prompt.md lists `money` under Optional rules.

# Money

- The API sends money as integer paise. Convert to rupees only at display time with one helper in `shared/lib`. Never do money math with floats in components.

Reference implementation: `docs/optional-rules/money/`. Copy it to `src/shared/lib/` when this rule is enabled.

## Decision record

- **Decision**: The API communicates currency strictly in integer paise. Convert to rupees only at display time using [`formatPaise`](../src/shared/lib/money.ts).
- **Decimal Safety in `rupeesToPaise`**:
  - `rupeesToPaise rejects more than 2 decimals; never truncates silently.`
  - Inputs with more than two decimal places (such as `1.005` or `1.999`) throw `TypeError`.
  - Exponent notation (e.g. `1e-7`, `1e21`) is rejected with `TypeError`.
  - Values whose paise result exceeds `Number.isSafeInteger` are rejected with `TypeError`.
  - Whitespace in string rupee inputs is trimmed before parsing.
