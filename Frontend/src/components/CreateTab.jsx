import React, { useState } from "react";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import PaletteItem from "./PaletteItem";
import CanvasField from "./CanvasField";
import AddFields from "../AddFields";
import QuickCreateView from "./QuickCreateView";
import DetailView from "./DetailView";

export default function CreateTab({ fields, setFields, FIELD_TYPES1, onDeletePredefined, user }) {
  const [activeTab, setActiveTab] = useState("CREATE");
  const handleRemovePredefined = (id) => {
    if (user?.role === 'admin') {
      const updated = FIELD_TYPES1.filter(f => f.id !== id);
      onDeletePredefined(updated);
    }
  };

  return (
    <div className="flex-1 pl-0 sm:pl-72 overflow-y-auto bg-linear-to-br from-[#F0EDE5] to-[#e6e2d8] min-h-screen">
      
      <div className="sticky z-10 w-full text-[#F0EDE5] bg-linear-to-br from-[#005e5a] to-[#004643] border-b border-[#F0EDE5]/20 shadow-md p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-10">
        <button 
          onClick={() => setActiveTab("CREATE")}
          className={`font-semibold text-sm uppercase tracking-[.25em] transition-colors ${activeTab === 'CREATE' ? 'text-white border-b-2 border-white pb-1' : 'text-[#F0EDE5]/70 hover:text-white'}`}
        >
          CREATE
        </button>
        <button 
          onClick={() => setActiveTab("QUICK CREATE")}
          className={`font-semibold text-sm uppercase tracking-[.25em] transition-colors ${activeTab === 'QUICK CREATE' ? 'text-white border-b-2 border-white pb-1' : 'text-[#F0EDE5]/70 hover:text-white'}`}
        >
          QUICK CREATE
        </button>
        <button 
          onClick={() => setActiveTab("DETAIL VIEW")}
          className={`font-semibold text-sm uppercase tracking-[.25em] transition-colors ${activeTab === 'DETAIL VIEW' ? 'text-white border-b-2 border-white pb-1' : 'text-[#F0EDE5]/70 hover:text-white'}`}
        >
          DETAIL VIEW
        </button>
      </div>

      {activeTab === "CREATE" && (
        <div className="pl-5 pr-5">
        <div className="mb-8 pt-20 flex justify-start">
          <div className="
    w-32 h-32

    bg-white
    border border-slate-300
    rounded-xl
    flex items-center justify-center
    text-slate-600 text-4xl
    shadow-md
  ">
            👤
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-[0_4px_6px_-1px_rgb(0_0_0_/_0.1)] mb-8">

          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-800">
              Lead Information
            </h3>
          </div>

          {/* Default Fields (Top palette-like area) */}
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {FIELD_TYPES1.map((f) => (
                <PaletteItem
                  key={f.id}
                  field={f}
                  isAdmin={user?.role === 'admin'}
                  onDelete={() => handleRemovePredefined(f.id)}
                />
              ))}
            </div>
          </div>

          {/* Canvas / Dropped Fields */}
          <SortableContext
            items={fields.map((f) => f.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="px-6 pb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                {fields.map((f) => (
                  <CanvasField key={f.id} field={f} setFields={setFields} user={user} />
                ))}
              </div>
            </div>
          </SortableContext>
        </div>
        </div>
      )}

      {activeTab === "QUICK CREATE" && <QuickCreateView />}
      
      {activeTab === "DETAIL VIEW" && <DetailView />}
      
    </div>

  );
}
