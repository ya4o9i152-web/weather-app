'use client';

import { useState } from 'react';

interface Props {
  onSearch: (city: string) => void;
  onGeolocate: () => void;
  loading: boolean;
}

export default function CitySearch({ onSearch, onGeolocate, loading }: Props) {
  const [input, setInput] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (trimmed) onSearch(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full max-w-xl mx-auto">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="都市名を入力 (例: Tokyo, Osaka)"
        className="flex-1 px-4 py-2.5 rounded-xl bg-white/20 backdrop-blur border border-white/30 text-white placeholder-white/60 outline-none focus:bg-white/30 transition"
        disabled={loading}
      />
      <button
        type="submit"
        disabled={loading || !input.trim()}
        className="px-5 py-2.5 rounded-xl bg-white/30 hover:bg-white/40 disabled:opacity-50 text-white font-medium transition backdrop-blur border border-white/30"
      >
        検索
      </button>
      <button
        type="button"
        onClick={onGeolocate}
        disabled={loading}
        title="現在地を取得"
        className="px-3 py-2.5 rounded-xl bg-white/30 hover:bg-white/40 disabled:opacity-50 text-white transition backdrop-blur border border-white/30"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>
    </form>
  );
}
