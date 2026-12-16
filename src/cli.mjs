#!/usr/bin/env node
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createEnrollment, verifyEnvelope, canonical, sha256 } from './admissions.mjs';

async function main() {
  const [command, file, output = 'records'] = process.argv.slice(2);
  if (command !== 'enroll' || !file) {
    console.error('Usage: node src/cli.mjs enroll <request.json> [records-directory]');
    process.exitCode = 2;
    return;
  }
  const raw = await readFile(resolve(file), 'utf8');
  const input = JSON.parse(raw);
  const envelope = createEnrollment(input);
  verifyEnvelope(envelope);
  const directory = resolve(output);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  // Keep filenames content-derived, never based on user-supplied path fields.
  // One canonical local slot per student: different requests must not create parallel enrollments.\n  const path = join(directory, sha256(envelope.record.admission.student_id) + '.json');
  const contents = canonical(envelope) + '\n';
  try {
    await writeFile(path, contents, { flag: 'wx', mode: 0o600 });
    console.log(`Enrolled ${envelope.record.admission.student_id}\nReceipt: ${envelope.receipt}\nLocal record: ${path}`);
  } catch (err) {
    if (err.code !== 'EEXIST') throw err;
    const existing = JSON.parse(await readFile(path, 'utf8'));
    verifyEnvelope(existing);
    if (canonical(existing) !== canonical(envelope)) throw new Error('Existing enrollment conflicts with this request');
    console.log(`Idempotent enrollment: ${path}\nReceipt: ${envelope.receipt}`);
  }
}
main().catch(error => { console.error('HΦ01 rejected:', error.message); process.exitCode = 1; });
