/**
 * One-time data import script.
 * Reads the 4 static JSON files and loads them into Supabase.
 *
 * Usage:
 *   SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_KEY=your_service_role_key node scripts/import-data.js
 *
 * Uses the SERVICE ROLE key (bypasses RLS) — only use in scripts, never in the browser.
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, '../public/data');

const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_KEY environment variables.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function parseDate(val) {
  if (!val) return null;
  if (typeof val !== 'string') return null;
  if (val.includes('/')) {
    const [m, d, y] = val.split('/');
    if (!y) return null;
    return `${y.substring(0, 4)}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return val || null;
}

async function batchUpsert(table, rows, conflictCol) {
  let inserted = 0;
  for (const batch of chunk(rows, 500)) {
    const { error } = await supabase
      .from(table)
      .upsert(batch, { onConflict: conflictCol, ignoreDuplicates: true });
    if (error) console.error(`  [${table}] batch error:`, error.message);
    else inserted += batch.length;
  }
  return inserted;
}

async function importLicenses() {
  console.log('Importing licenses...');
  const raw = JSON.parse(readFileSync(join(dataDir, 'Licenses_Cleaned.json'), 'utf8'));
  const rows = (Array.isArray(raw) ? raw : []).map((item) => ({
    license_no: item.License_No,
    client_name: item.Client_Name,
    license_type: item.License_Type,
    application_date: parseDate(item.Application_Date),
    expiration_date: parseDate(item.Expiration_Date),
    status: item.Status,
  }));
  const n = await batchUpsert('licenses', rows, 'license_no');
  console.log(`  Done: ${n} licenses`);
}

async function importAdvisories() {
  console.log('Importing cybersecurity advisories...');
  const raw = JSON.parse(readFileSync(join(dataDir, 'advisories_data_cleaned_1.json'), 'utf8'));
  const data = Array.isArray(raw) ? raw : raw.data || [];
  const rows = data.map((item) => ({
    advisory_id: item.ADVISORY_ID,
    title: item.TITLE,
    description: item.DESCRIPTION,
    severity: item.SEVERITY,
    category: item.CATEGORY,
    affected_systems: item.AFFECTED_SYSTEMS,
    action_required: item.ACTION_REQUIRED,
    date_issued: parseDate(item.DATE_ISSUED),
    date_updated: parseDate(item.DATE_UPDATED),
    status: item.STATUS,
    source: item.SOURCE,
    reference_url: item.REFERENCE_URL,
    tags: item.TAGS,
    views_count: item.VIEWS_COUNT || 0,
    is_sensitive: item.IS_SENSITIVE || false,
    target_audience: item.TARGET_AUDIENCE,
  }));
  const n = await batchUpsert('cybersecurity_advisories', rows, 'advisory_id');
  console.log(`  Done: ${n} advisories`);
}

async function importComplaints() {
  console.log('Importing analytics complaints...');
  const raw = JSON.parse(readFileSync(join(dataDir, 'complaints_cleaned.json'), 'utf8'));
  const data = Array.isArray(raw) ? raw : raw.data || [];
  const rows = data.map((item) => ({
    complaint_id: item.complaint_id,
    date_received: item.date_received || null,
    complainant_location: item.complainant_location,
    operator_name: item.operator_name,
    complaint_category: item.complaint_category,
    complaint_description: item.complaint_description,
    status: item.status,
    resolution_date: item.resolution_date || null,
    satisfaction_rating: item.satisfaction_rating || null,
  }));
  const n = await batchUpsert('analytics_complaints', rows, 'complaint_id');
  console.log(`  Done: ${n} analytics complaints`);
}

async function importDomains() {
  console.log('Importing domains...');
  const raw = JSON.parse(readFileSync(join(dataDir, 'cleaned_domains_data.json'), 'utf8'));
  const data = Array.isArray(raw) ? raw : raw.data || [];
  const rows = data.map((item) => ({
    domain_name: item.domain_name,
    registrant: item.registrant,
    registration_date: parseDate(item.registration_date),
    expiry_date: parseDate(item.expiry_date),
    status: item.status,
  }));
  const n = await batchUpsert('domains', rows, 'domain_name');
  console.log(`  Done: ${n} domains`);
}

async function main() {
  console.log('Starting data import...\n');
  await importLicenses();
  await importAdvisories();
  await importComplaints();
  await importDomains();
  console.log('\nAll done!');
}

main().catch((err) => { console.error(err); process.exit(1); });
