'use client';

import React, { useEffect, useState } from 'react';
// Simple standalone page to avoid dependency on local UI components

export default function MenuManagementPage() {
  const [jsonText, setJsonText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/admin/menu');
        const data = await res.json();
        setJsonText(JSON.stringify(data, null, 2));
      } catch (e) {
        setError('Failed to load menu');
      }
    };
    load();
  }, []);

  const onSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const parsed = JSON.parse(jsonText);
      const res = await fetch('/api/admin/menu', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      if (!res.ok) throw new Error('Save failed');
      setSuccess('Saved successfully');
    } catch (e) {
      setError(`Invalid JSON or save failed${e}`);
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const onGenerate = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const userPrompt = prompt('Describe the site sections and categories to build the menu:')
      if (!userPrompt) { setSaving(false); return }
      const res = await fetch('/api/admin/menu/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userPrompt }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error('AI failed')
      setJsonText(JSON.stringify(data, null, 2))
      setSuccess('Generated with AI. Review and Save.')
    } catch (e) {
      setError('AI generation failed')
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Menu Configuration</h2>
        <div className="flex gap-3">
          <button onClick={onGenerate} className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-700 text-white" disabled={saving}>
            Generate with AI
          </button>
          <button onClick={onSave} className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {error && <div className="mb-4 text-red-600">{error}</div>}
      {success && <div className="mb-4 text-green-600">{success}</div>}

      <div className="space-y-2">
        <label className="font-medium text-gray-700">Menu JSON</label>
        <textarea
          className="w-full min-h-96 rounded border border-gray-300 p-3 font-mono text-sm"
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          rows={24}
        />
        <p className="text-sm text-gray-500">
          Tip: Use item type 'category' with {`{"slugs": ["category-slug"]}`} or type 'link' with {` {"title": "Text", "href": "/path"}`}.
        </p>
      </div>
    </div>
  );
}


