import { createHash } from 'node:crypto';

const REQUEST_SCHEMA = 'hogphi.admission.request.v1';
const RECORD_SCHEMA = 'hogphi.enrollment.record.v1';
const STAGES = new Set(['foundational', 'intermediate', 'advanced', 'vocational', 'university', 'postgraduate', 'faculty']);
const UTC = /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\dZ$/;
const KEY = /^[a-z][a-z0-9-]{1,39}$/;
const STUDENT = /^([a-z][a-z0-9-]{1,39}):([a-z0-9][a-z0-9._-]{0,63})$/;
const SHA256 = /^[a-f0-9]{64}$/;

function object(value, keys, path) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${path}: expected object`);
  const actual = Object.keys(value);
  if (actual.length !== keys.length || !keys.every(k => Object.hasOwn(value, k))) throw new Error(`${path}: missing or unknown field`);
  return value;
}
function string(value, path, max = 160) {
  if (typeof value !== 'string' || !value.length || value.length > max || value.trim() !== value || /[\u0000-\u001f\u007f]/.test(value)) throw new Error(`${path}: invalid string`);
  return value;
}
function timestamp(value, path) {
  string(value, path);
  if (!UTC.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().replace('.000Z','Z') !== value) throw new Error(`${path}: invalid canonical UTC timestamp`);
  return value;
}
export function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value !== null && typeof value === 'object') return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
  return JSON.stringify(value);
}
export function sha256(value) {
  return createHash('sha256').update(canonical(value), 'utf8').digest('hex');
}
export function validateAdmission(input) {
  const r = object(input, ['schema','student_id','home_ecosystem','display_name','model','stage','requested_at','approval'], 'request');
  if (r.schema !== REQUEST_SCHEMA) throw new Error('request: incompatible schema');
  string(r.student_id, 'student_id', 105);
  const match = STUDENT.exec(r.student_id);
  if (!match) throw new Error('student_id: invalid identity');
  string(r.home_ecosystem, 'home_ecosystem', 40);
  if (!KEY.test(r.home_ecosystem) || match[1] !== r.home_ecosystem) throw new Error('home_ecosystem: namespace mismatch');
  string(r.display_name, 'display_name', 100);
  const m = object(r.model, ['name','digest'], 'model');
  string(m.name, 'model.name', 160);
  if (typeof m.digest !== 'string' || !SHA256.test(m.digest)) throw new Error('model.digest: expected lowercase SHA-256 digest');
  if (!STAGES.has(r.stage)) throw new Error('stage: unrecognized stage');
  const requested = timestamp(r.requested_at, 'requested_at');
  const a = object(r.approval, ['approved_by','approval_id','approved_at'], 'approval');
  string(a.approved_by, 'approval.approved_by', 100);
  string(a.approval_id, 'approval.approval_id', 100);
  const approved = timestamp(a.approved_at, 'approval.approved_at');
  if (approved < requested) throw new Error('approval: predates request');
  return {
    schema: REQUEST_SCHEMA,
    student_id: r.student_id,
    home_ecosystem: r.home_ecosystem,
    display_name: r.display_name,
    model: { name: m.name, digest: m.digest },
    stage: r.stage,
    requested_at: requested,
    approval: { approved_by: a.approved_by, approval_id: a.approval_id, approved_at: approved }
  };
}
export function createEnrollment(input) {
  const admission = validateAdmission(input);
  const enrollmentId = sha256(admission);
  const record = {
    schema: RECORD_SCHEMA,
    enrollment_id: enrollmentId,
    admission,
    competence_status: 'unverified',
    execution_authority: 'none'
  };
  return { record, receipt: sha256(record) };
}
export function verifyEnvelope(envelope) {
  const e = object(envelope, ['record','receipt'], 'envelope');
  const r = object(e.record, ['schema','enrollment_id','admission','competence_status','execution_authority'], 'record');
  if (r.schema !== RECORD_SCHEMA || r.competence_status !== 'unverified' || r.execution_authority !== 'none') throw new Error('record: incompatible status or schema');
  const generated = createEnrollment(r.admission);
  if (canonical(generated) !== canonical(e)) throw new Error('envelope: corruption or incompatible record');
  return true;
}
