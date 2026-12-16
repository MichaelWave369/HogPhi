# HΦ01 — The First Enrollment

## Scope

HΦ01 is a deterministic offline admissions core, not a model runner or external connection. Each candidate provides a stable student identity, a home ecosystem, an operator approval receipt, a declared cognitive configuration and a named stage. Nothing in these declarations constitutes proof of capability.

The first implementation accepts one strict JSON input format (`hogphi.admission.request.v1`) and generates one immutable record (`hogphi.enrollment.record.v1`) accompanied by a SHA-256 digest. The digest is an *integrity receipt*, not a signature, independent certification, or identity proof.

## Record contents

- `student_id`: a stable, ecosystem-qualified identifier (e.g. `phimada:desk-01`).
- `home_ecosystem`: identifier such as `phimada`; namespace must agree with student ID.
- `display_name`: display-only label, not an authenticated identity.
- `model.name`: exact declared model tag; no automatic inventory lookup.
- `model.digest`: exact declared 64-character SHA-256 hex digest; self-reported here, not independently verified.
- `stage`: one of `foundational`, `intermediate`, `advanced`, `vocational`, `university`, `postgraduate`, `faculty`; informational only.
- `approval`: explicit `approved_by`, `approval_id`, and UTC `approved_at`; only a declared approval in HΦ01. Verify authorization externally before ingesting real records.
- `requested_at`: UTC request timestamp.
- `competence_status`: generated as `unverified`.
- `execution_authority`: generated as `none`.

HΦ01 never infers operator consent from a name or a selected role.

## Compatibility and privacy

The first student can be an existing desk, while the model may later change. Preserve student identity and historical receipts, but create new assessments tied to each model fingerprint. Avoid copying historical qualifications onto a new model. Export/import, backups, revocation, private archive and independent test evidence are later gates, not features implicitly provided by HΦ01.

This repository is public. **Never commit real educational records, agent messages, Ollama local inventories, secrets, or operator identifiers that should remain private.** `records/` is ignored, but Git-ignore is not a security boundary; review staged changes.

## HΦ01 acceptance criteria

- Reject malformed records, unknown properties, incompatible schema versions, invalid identities, non-UTC timestamps, unrecognized stages, invalid SHA-256 digests, and missing approval declarations.
- Canonical JSON yields identical SHA-256 receipts across repeated runs.
- Duplicate exact enrollment is idempotent; the same student with a different candidate record fails closed.
- Local output is confined to the designated records directory with an exclusive create; no overwrites.
- No inference, training, network, automatic promotion, dispatch, or outward authorization.
- Node tests pass before review. Windows and WaveLab acceptance must be run by the user or local collaborator; CI alone does not qualify local Ollama paths.

## Next gated rungs

HΦ02: versioned curricula and prerequisites.

HΦ03: assisted instruction transcripts with explicit separation from assessment.

HΦ04: independent examination receipts with evaluator identity and anti-leakage.

HΦ05: archive, import/export, migration, rollback and recovery.

HΦ06–09: portable skill packs, verified faculty, visiting ecosystems and research laboratories.

No pathway from admission into issuance of competence or an externally trusted identity is authorized without later, independent gates.
