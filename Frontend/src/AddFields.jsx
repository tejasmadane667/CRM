import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { bulkUpdateFields } from "./redux/formSlice";
// Replaced nanoid with simple random ID
const nanoid = () => Math.random().toString(36).substring(2, 11);
import { FaTimes } from "react-icons/fa";
import { getFieldIcon } from "./utils/fieldIcons";

function AddFields({ onClose, fields, setFields }) {
  const [label, setLabel] = useState("");
  const [type, setType] = useState("singleLine");

  const handleAdd = () => {
    if (!label.trim()) return;

    const newField = {
      id: nanoid(),
      type,
      label,
    };

    setFields([...fields, newField]);
    setLabel("");
  };

  const handleRemove = (id) => {
    setFields(fields.filter((f) => f.id !== id));
  };

  return (
    <div className="relative z-50">
      <div className="fixed right-4 top-24 w-[min(95vw,26rem)] max-w-[26rem] bg-white rounded-xl shadow-2xl border border-slate-200 p-6 animate-fade-in-up">

        {/* Header with Close Button */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-slate-800">
            Add Custom Field
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-full hover:bg-slate-100"
          >
            <FaTimes size={16} />
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Field Label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="border border-slate-300 text-black p-2.5 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm"
          />

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="border border-slate-300 p-2.5 text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm bg-white"
          >
            <option value="singleLine">Text</option>
            <option value="number">Number</option>
            <option value="email">Email</option>
            <option value="date">Date</option>
          </select>

          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors shadow-sm"
          >
            Add
          </button>
        </div>

        {/* List of Fields */}
        <div className="space-y-3 max-h-[calc(100vh-10rem)] sm:max-h-[60vh] overflow-y-auto pr-1">
          {fields.map((f) => (
            <div
              key={f.id}
              className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <span className="text-slate-500 bg-white p-2 rounded shadow-sm">
                  {getFieldIcon(f.type)}
                </span>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-slate-700">{f.label}</span>
                  <span className="text-xs text-slate-400">{f.type}</span>
                </div>
              </div>

              <button
                onClick={() => handleRemove(f.id)}
                className="text-red-400 hover:text-red-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 rounded hover:bg-red-50"
              >
                Remove
              </button>
            </div>
          ))}
          {fields.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm">
              No fields added yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AddFields;