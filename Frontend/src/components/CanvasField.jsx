import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function CanvasField({ field, setFields, user }) {

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: field.id,
    disabled: !user
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const renderInput = () => {
    // Normalize type for robustness (handles 'single Line', 'Number', etc. from provided list)
    const type = field.type?.toLowerCase().replace(/\s+/g, '') || "";

    switch (type) {
      case "singleline":
        return <input type="text" placeholder="Enter text" className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
      case "multiline":
        return <textarea placeholder="Enter text" className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
      case "email":
        return <input type="email" placeholder="Enter email" className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
      case "phone":
      case "mobile":
        return <input type="tel" placeholder="Enter phone number" className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
      case "number":
      case "longinteger":
        return <input type="number" placeholder="Enter number" className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
      case "decimal":
      case "currency":
      case "percent":
        return <input type="number" step="0.01" className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
      case "date":
        return <input type="date" className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
      case "datetime":
        return <input type="datetime-local" className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
      case "checkbox":
        return <input type="checkbox" className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />;
      case "picklist":
      case "option":
        return (
          <select className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none">
            <option>Select option</option>
          </select>
        );
      case "multiselect":
      case "multiselectlookup":
        return (
          <select multiple className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none">
            <option>Option 1</option>
            <option>Option 2</option>
          </select>
        );
      case "url":
        return <input type="url" placeholder="https://example.com" className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
      case "fileupload":
        return <input type="file" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />;
      case "imageupload":
        return <input type="file" accept="image/*" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />;
      case "address":
        return <textarea placeholder="Enter address" className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
      case "autonumber":
        return <input value="AUTO-001" disabled className="w-full p-2 border border-gray-300 rounded bg-gray-100 text-gray-500" />;
      case "lookup":
      case "user":
        return (
          <select className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none">
            <option>Select record</option>
          </select>
        );
      case "formula":
      case "rollupsummary":
        return <input disabled className="w-full p-2 border border-gray-300 rounded bg-gray-100 text-gray-500" />;
      case "subform":
        return <div className="p-4 border border-gray-300 rounded bg-gray-50 text-sm text-gray-500 text-center">Subform placeholder</div>;
      case "section":
        return <div className="text-xl font-semibold border-b border-gray-200 pb-2 mb-4 text-gray-700">Section Header</div>;
      default:
        return null;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-4 relative bg-white border border-transparent rounded-lg transition-all group
        ${isDragging ? "opacity-50 border-dashed border-blue-400" : "hover:shadow-md hover:border-gray-200"}
      `}
    >
      <div className="flex justify-between items-center mb-1">
        <div>
          <div className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-colors">
            {field.label}
          </div>
        </div>

        {/* DRAG HANDLE (Logged-in Users) */}
        {user && (
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab text-slate-300 hover:text-slate-600 select-none p-1"
          >
            ⠿
          </div>
        )}
      </div>

      <div className="mt-1">{renderInput()}</div>

      {/* DELETE BUTTON (Logged-in Users) */}
      {user && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setFields(prev => prev.filter(f => f.id !== field.id));
          }}
          className="absolute -top-2 -right-2 bg-white rounded-full shadow border p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
