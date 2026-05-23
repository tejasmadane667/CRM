import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { getFieldIcon } from "../utils/fieldIcons";

export default function PaletteItem({ field, isAdmin, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
    data: { from: "PALETTE", field },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        bg-white
        text-slate-900 text-sm font-medium
        px-3 py-2
        rounded
        border border-slate-300
        hover:border-slate-500 hover:shadow-sm
        transition-all duration-200
        flex items-center justify-between gap-3
        select-none
        relative
        group
        ${isDragging ? "shadow-lg ring-2 ring-blue-400 z-50" : ""}
      `}
    >
      <div className="flex items-center gap-3 truncate">
        {/* DRAG HANDLE */}
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab text-slate-300 hover:text-slate-600"
        >
          ⠿
        </div>
        <span className="text-slate-500 text-base flex-shrink-0">
          {getFieldIcon(field.type)}
        </span>
        <span className="truncate">{field.label}</span>
      </div>

      {isAdmin && onDelete && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete();
          }}
          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
          title="Delete Field"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
    </div>
  );
}
