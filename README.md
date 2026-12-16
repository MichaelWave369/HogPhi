# HogΦ — Open Academy for Computational Intelligence

**Operation Enlightenment · HΦ01: The First Enrollment**

HogΦ is an independent, open framework for educating, examining and documenting the demonstrated capabilities of computational agents. It is intended to interoperate with ΦMadaPrime, ΦPantheon, ΦAgentOS and external ecosystems without requiring participants to migrate their identities or workloads.

The campus is a metaphor and eventual interface. Educational evidence and explicit human governance are the actual foundation.

## Current status

**Experimental HΦ01 core.** Supports offline, deterministic admission validation and the creation of a local enrollment record. It does **not** run inference, train models, transmit messages, install software, issue credentials, award ANC, or grant execution authority. An enrollment is **not** a verified competency.

## Quick start

Requires Node.js 20 or newer. No package dependencies.

```sh
npm test
node src/cli.mjs enroll examples/first-student.json
```

The command writes an enrollment record to a local `records/` directory, which is Git-ignored. No candidate data needs to be committed or published.

## Architecture

- **HΦ01 Admissions:** explicit operator-approved enrollment, identity and installed-model metadata retained as *claims*, never silently treated as verified.
- **HΦ02 Curriculum:** future versioned learning pathways.
- **HΦ03 Instruction:** future guided learning with full disclosure of assistance.
- **HΦ04 Examination:** future independently administered tests.
- **HΦ05 Registrar:** future durable transcripts and recovery.
- **HΦ06 Library:** future portable ΦSkillPacks.
- **HΦ07 Faculty:** future verified instructor qualifications.
- **HΦ08 Exchange:** future cross-ecosystem enrollment.
- **HΦ09 Research:** future governed experimental development.

## Fundamental contracts

1. **Separate identity and cognition.** A continuing agent/desk identity can outlive a model replacement, but model-dependent qualifications do not follow it automatically.
2. **Evidence over assertion.** Enrollment and claimed aptitude do not establish competence. Guided tests cannot be relabeled independent examinations.
3. **Consent and least authority.** Operator approval to enroll does not grant model execution, outbound posting, dispatch, secrets, workspace access, or promotion.
4. **Preserve provenance.** Versioned canonical records and SHA-256 receipts allow offline verification. No forged provenance or retroactive mutation.
5. **Portable but private.** Records stay local by default. Public source, samples and static builds must not contain real educational records.
6. **Independent ecosystems.** External visitors require separately agreed identity, exchange, and authorization contracts. No XI Vessel Bridge boundary changes are included.

## HΦ01 record format

See `docs/HF01-ADMISSIONS.md` and `examples/first-student.json`. Inputs are validated with exact required fields, no unknown fields, and normalized UTC timestamps. A stable enrollment ID is derived from the canonical record. Repeating the exact enrollment is idempotent; an incompatible record for the same student fails closed. Local records are created atomically with exclusive create and may be verified later.

## Repository map

```text
src/admissions.mjs       Pure validation, canonicalization and receipts
src/cli.mjs              Offline local enrollment CLI
tests/admissions.test.mjs Node built-in test suite
examples/                Synthetic example only
docs/                    Architecture and subsequent rung gates
```

## License

MIT © 2026 Michael Hughes. See `LICENSE`.

**Motto:** Capability does not equal authority. Knowledge must be demonstrated.
