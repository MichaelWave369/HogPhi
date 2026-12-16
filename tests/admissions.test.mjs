import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createEnrollment, validateAdmission, verifyEnvelope, canonical } from '../src/admissions.mjs';

const original = JSON.parse(await readFile(new URL('../examples/first-student.json', import.meta.url), 'utf8'));
const clone = () => structuredClone(original);

test('enrolls declared student with no competence or execution rights', () => {
  const { record, receipt } = createEnrollment(clone());
  assert.equal(record.competence_status, 'unverified');
  assert.equal(record.execution_authority, 'none');
  assert.equal(receipt.length, 64);
  assert.ok(verifyEnvelope({ record, receipt }));
});
test('canonical digest is stable despite insertion order', () => {
  const reversed = Object.fromEntries(Object.entries(clone()).reverse());
  assert.deepEqual(createEnrollment(reversed), createEnrollment(clone()));
  assert.equal(canonical({b: 1,a: 2}), '{"a":2,"b":1}');
});
test('rejects unsupported schema', () => {
  const v = clone(); v.schema = 'hogphi.admission.request.v2';
  assert.throws(() => validateAdmission(v), /schema/);
});
test('rejects missing or unknown top-level fields', () => {
  const a = clone(); delete a.approval;
  assert.throws(() => validateAdmission(a), /field/);
  const b = clone(); b.root = true;
  assert.throws(() => validateAdmission(b), /field/);
});
test('rejects namespace mismatch and unsafe identity', () => {
  const a = clone(); a.student_id = 'other:desk-01';
  assert.throws(() => validateAdmission(a), /namespace/);
  const b = clone(); b.student_id = 'phimada:../secret';
  assert.throws(() => validateAdmission(b), /identity/);
});
test('rejects unverified model digests, invalid stage, and predated approval', () => {
  const a = clone(); a.model.digest = 'unverified';
  assert.throws(() => validateAdmission(a), /digest/);
  const b = clone(); b.stage = 'wizard';
  assert.throws(() => validateAdmission(b), /stage/);
  const c = clone(); c.approval.approved_at = '2026-12-15T23:59:00Z';
  assert.throws(() => validateAdmission(c), /predates/);
});
test('rejects noncanonical timestamps and mutated receipt', () => {
  const a = clone(); a.requested_at = '2026-12-16T00:00:00+00:00';
  assert.throws(() => validateAdmission(a), /timestamp/);
  const e = createEnrollment(clone()); e.record.competence_status = 'certified';
  assert.throws(() => verifyEnvelope(e), /status/);
});
test('rejects injected nested fields and fabricated receipts', () => {
  const a = clone(); a.model.extra = 1;
  assert.throws(() => validateAdmission(a), /field/);
  const e = createEnrollment(clone()); e.receipt = 'b'.repeat(64);
  assert.throws(() => verifyEnvelope(e), /corruption/);
});
