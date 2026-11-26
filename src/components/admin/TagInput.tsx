"use client";

import { useState, type KeyboardEvent } from "react";
import {
  OUT_OF_SERVICE_KEYS,
  parseTag,
  tagLabel,
  tagsToStatus,
  type StatusTag,
} from "@/utils/statusTags";

export default function TagInput({
  id,
  name,
  defaultTags,
  suggestions = [],
}: {
  id: string;
  name: string;
  defaultTags: StatusTag[];
  suggestions?: string[];
}) {
  const [tags, setTags] = useState(defaultTags);
  const [draft, setDraft] = useState("");
  const listId = `${id}-suggestions`;

  const add = () => {
    const tag = parseTag(draft);
    if (!tag) return;
    setTags((current) => [...current.filter((t) => t.key !== tag.key), tag]);
    setDraft("");
  };

  const remove = (key: string) =>
    setTags((current) => current.filter((t) => t.key !== key));

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    } else if (e.key === "Backspace" && !draft && tags.length) {
      remove(tags[tags.length - 1].key);
    }
  };

  return (
    <div className="focus-within:border-brand focus-within:ring-brand/30 flex flex-wrap items-center gap-2 rounded border border-gray-300 bg-white px-2 py-2 focus-within:ring-2">
      <input
        type="hidden"
        name={name}
        value={tags.length ? JSON.stringify(tagsToStatus(tags)) : ""}
      />
      {tags.map((tag) => (
        <span
          key={tag.key}
          className={`flex items-center gap-1 rounded-full py-0.5 pr-1 pl-2.5 text-xs font-semibold ${
            OUT_OF_SERVICE_KEYS.includes(tag.key) && tag.value === true
              ? "bg-red-100 text-red-700"
              : "bg-brand/10 text-brand"
          }`}
        >
          {tagLabel(tag)}
          <button
            type="button"
            onClick={() => remove(tag.key)}
            aria-label={`Remove ${tagLabel(tag)}`}
            className="rounded-full px-1 hover:bg-black/10"
          >
            ×
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        list={suggestions.length ? listId : undefined}
        placeholder={tags.length ? "" : "e.g. broken or charge:charging"}
        className="min-w-32 flex-1 px-1 py-0.5 outline-none"
      />
      {suggestions.length > 0 && (
        <datalist id={listId}>
          {suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
    </div>
  );
}
