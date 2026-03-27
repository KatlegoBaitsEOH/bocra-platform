import { storage } from './storage';

const COMPLAINTS_KEY = 'bocra_mock_complaints';

const defaultComplaints = [
  {
    id: 'cmp-seed-1',
    reference_number: 'CMP-2026-0001',
    title: 'Unexpected mobile data charges',
    description: 'I was billed for a bundle I did not activate.',
    category: 'CONSUMER_PROTECTION',
    status: 'IN_REVIEW',
    created_at: '2026-03-14T09:00:00.000Z',
    submittedBy: 'citizen-demo',
    timeline: [
      { label: 'Complaint submitted', date: '2026-03-14T09:00:00.000Z' },
      { label: 'Assigned to BOCRA officer', date: '2026-03-15T11:00:00.000Z' },
      { label: 'Under review', date: '2026-03-16T08:30:00.000Z' },
    ],
  },
];

function getAllComplaints() {
  const existing = storage.get(COMPLAINTS_KEY, null);
  if (existing?.length) return existing;
  storage.set(COMPLAINTS_KEY, defaultComplaints);
  return defaultComplaints;
}

function saveAllComplaints(complaints) {
  storage.set(COMPLAINTS_KEY, complaints);
}

export function createMockComplaint(payload, user) {
  const complaints = getAllComplaints();
  const ref = `CMP-${new Date().getFullYear()}-${String(complaints.length + 1).padStart(4, '0')}`;
  const now = new Date().toISOString();

  const complaint = {
    id: `cmp-${Date.now()}`,
    reference_number: ref,
    title: payload.title,
    description: payload.description,
    category: payload.category,
    status: 'PENDING',
    created_at: now,
    submittedBy: user.id,
    complainantName: user.name,
    complainantEmail: user.email,
    timeline: [{ label: 'Complaint submitted', date: now }],
  };

  const next = [complaint, ...complaints];
  saveAllComplaints(next);
  return complaint;
}

export function getMockComplaintsForUser(user) {
  if (!user) return [];
  const complaints = getAllComplaints();
  if (user.role === 'ADMIN') return complaints;
  return complaints.filter((item) => item.submittedBy === user.id);
}

export function getMockComplaintByReference(reference, user) {
  const complaints = getAllComplaints();
  const complaint = complaints.find(
    (item) => item.reference_number.toLowerCase() === reference.trim().toLowerCase()
  );

  if (!complaint) {
    throw new Error('No complaint was found for that reference number.');
  }

  if (user?.role !== 'ADMIN' && complaint.submittedBy !== user?.id) {
    throw new Error('You can only track complaints submitted with your own account.');
  }

  return complaint;
}
