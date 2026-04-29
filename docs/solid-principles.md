# SOLID in this codebase

Practical mapping — avoid over-abstraction; use when a rule clarifies ownership or testability.

## Single Responsibility (S)

- **Rails**: Thin controllers — delegate multi-step workflows to service objects or query objects. One class, one reason to change (e.g. `EmployeeStats::ByCountry` vs `EmployeesController`).
- **React**: Presentational components vs data hooks — fetch/transform in hooks or small modules, not in every leaf component.

## Open/Closed (O)

- Extend behavior via new classes or strategies (e.g. new stat type) rather than growing a single god-method with flags — **when** multiple stat types appear.
- Prefer stable JSON contracts; add fields additively where possible.

## Liskov Substitution (L)

- If interfaces or base serializers exist, subtypes must honor the same contract (same keys, compatible types) so clients do not branch on concrete classes.

## Interface Segregation (I)

- API responses: avoid bloated “god objects” — list DTO vs detail DTO if shapes diverge meaningfully.
- React props: small prop interfaces; compose smaller components instead of one mega-props bag.

## Dependency Inversion (D)

- High-level policy (e.g. “compute stats”) depends on abstractions: inject query object or repository in tests; avoid hard-coding `Employee` calls deep inside unrelated layers when testing is painful.
- Rails: `params` and `current_user` at edges; core logic accepts plain data.

## Review checklist

- [ ] Can I test this without HTTP or DB where logic is pure?
- [ ] Does this class name match one clear job?
- [ ] Would a new requirement force editing many unrelated lines?
