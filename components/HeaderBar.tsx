"use client";

import { Btn, inputClass } from "./ui";

export function HeaderBar({
  title,
  onCreate,
  createLabel,
  query,
  setQuery,
  searchLabel,
  onExport,
  exportLabel,
}: {
  title: string;
  onCreate?: () => void;
  createLabel?: string;
  query: string;
  setQuery: (v: string) => void;
  searchLabel: string;
  onExport?: () => void;
  exportLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-display text-4xl">{title}</h1>
      <div className="flex flex-wrap items-center gap-2">
        <input
          className={`${inputClass} w-44`}
          placeholder={searchLabel}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {onExport && (
          <Btn variant="ghost" onClick={onExport}>
            {exportLabel}
          </Btn>
        )}
        {onCreate && <Btn onClick={onCreate}>{createLabel}</Btn>}
      </div>
    </div>
  );
}
