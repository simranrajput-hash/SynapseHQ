const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function checkHealth() {
  const res = await fetch(`${API_BASE_URL}/health`);
  if (!res.ok) throw new Error('Health check failed');
  return res.json();
}

export async function processMeeting(data) {
  const res = await fetch(`${API_BASE_URL}/api/meetings/process`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ detail: 'Processing failed' }));
    throw new Error(errorData.detail || 'Meeting processing failed');
  }
  return res.json();
}

export async function searchMemory(query) {
  const res = await fetch(`${API_BASE_URL}/api/memory/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ detail: 'Search failed' }));
    throw new Error(errorData.detail || 'Memory search failed');
  }
  return res.json();
}

export async function listMeetings() {
  const res = await fetch(`${API_BASE_URL}/api/meetings`);
  if (!res.ok) throw new Error('Failed to fetch meetings list');
  return res.json();
}

export async function deleteMeeting(meetingId) {
  const res = await fetch(`${API_BASE_URL}/api/meetings/${meetingId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete meeting');
  return res.json();
}
