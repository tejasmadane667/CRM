import React, { useState, useEffect } from "react";
import { DndContext, closestCenter, DragOverlay } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { arrayMove } from "@dnd-kit/sortable";

// Replaced nanoid with simple random ID
const nanoid = () => Math.random().toString(36).substring(2, 11);

import PaletteItem from "./PaletteItem";
import CreateTab from "./CreateTab";

const FIELD_TYPES = [
  { type: "singleLine", label: "Single Line", id: "1" },
  { type: "multiLine", label: "Multi-Line", id: "2" },
  { type: "email", label: "Email", id: "3" },
  { type: "phone", label: "Phone", id: "4" },
  { type: "pickList", label: "Pick List", id: "5" },
  { type: "multiSelect", label: "Multi-Select", id: "6" },
  { type: "date", label: "Date", id: "7" },
  { type: "dateTime", label: "Date/Time", id: "8" },
  { type: "number", label: "Number", id: "9" },
  { type: "autoNumber", label: "Auto-Number", id: "10" },
  { type: "currency", label: "Currency", id: "11" },
  { type: "decimal", label: "Decimal", id: "12" },
  { type: "percent", label: "Percent", id: "13" },
  { type: "longInteger", label: "Long Integer", id: "14" },
  { type: "checkbox", label: "Checkbox", id: "15" },
  { type: "url", label: "URL", id: "16" },
  { type: "lookup", label: "Lookup", id: "17" },
  { type: "formula", label: "Formula", id: "18" },
  { type: "user", label: "User", id: "19" },
  { type: "fileUpload", label: "File Upload", id: "20" },
  { type: "imageUpload", label: "Image Upload", id: "21" },
  { type: "rollupSummary", label: "Rollup Summary", id: "22" },
  { type: "address", label: "Address", id: "23" },
  { type: "multiSelectLookup", label: "Multi-Select Lookup", id: "24" },
  { type: "subform", label: "Subform", id: "25" },
  { type: "section", label: "New Section", id: "26" },
];

const FIELD_TYPES1 = [
  { type: "singleLine", label: "First Name", id: "27" },
  { type: "user", label: "Lead Owner", id: "28" },
  { type: "phone", label: "Phone", id: "29" },
  { type: "singleLine", label: "Title", id: "30" },
  { type: "mobile", label: "Phone", id: "31" },
  { type: "option", label: "Lead Source", id: "32" },
  { type: "currency", label: "Annual Revenue", id: "33" },
  { type: "single Line", label: "Modified By", id: "34" },
  { type: "singleLine", label: "Company", id: "35" },
  { type: "singleLine", label: "Last Name", id: "36" },
  { type: "email", label: "Email", id: "37" },
  { type: "phone", label: "Fax", id: "38" },
  { type: "url", label: "Website", id: "39" },
  { type: "Number", label: "Number of Employees ", id: "40" },
  { type: "singleLine", label: "Created By", id: "41" },
  { type: "singleLine", label: "Skype ID", id: "42" },
  { type: "singleLine", label: "Secondery Email", id: "43" },
];

export default function FormBuilder({ fields, setFields, user }) {
  const [activeDrag, setActiveDrag] = useState(null);
  const [predefinedFields, setPredefinedFields] = useState(FIELD_TYPES1);

  // Fetch predefined fields from backend (shared across all users)
  useEffect(() => {
    const fetchPredefinedFields = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const response = await fetch("http://localhost:5000/api/predefined-fields", {
          headers: { "Authorization": token }
        });
        if (response.ok) {
          const data = await response.json();
          if (data.fields) setPredefinedFields(data.fields);
        }
      } catch (error) {
        console.error("Error fetching predefined fields:", error);
      }
    };
    fetchPredefinedFields();
  }, []);

  // When admin deletes a predefined field, auto-save to backend
  const handleDeletePredefined = async (updatedFields) => {
    setPredefinedFields(updatedFields);
    if (user?.role !== 'admin') return;
    try {
      await fetch("http://localhost:5000/api/predefined-fields", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": localStorage.getItem('token')
        },
        body: JSON.stringify({ fields: updatedFields })
      });
      console.log("✅ Predefined fields synced for all users");
    } catch (error) {
      console.error("Error saving predefined fields:", error);
    }
  };

  const handleDragStart = ({ active }) => {
    setActiveDrag(active);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveDrag(null);
    if (!over) return;

    if (active.data.current?.from === "PALETTE") {
      // Add new field with unique ID
      const newField = {
        id: nanoid(),
        type: active.data.current.field.type,
        label: active.data.current.field.label,
      };
      setFields(prev => [...prev, newField]);
      return;
    }

    if (active.id !== over.id) {
      setFields(prev => {
        const oldIndex = prev.findIndex(f => f.id === active.id);
        const newIndex = prev.findIndex(f => f.id === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  };

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex pt-14 bg-linear-to-br from-[#F0EDE5] to-[#e6e2d8] min-h-screen relative text-[#003836]">
        
        {/* Auth Protection Overlay */}
     

        {/* LEFT: Field Palette */}
        <div className={`relative sm:fixed sm:top-14 sm:left-0 w-full sm:w-72 h-auto sm:h-[calc(100vh-3.5rem)] border-b sm:border-r border-[#F0EDE5]/20 shadow-lg p-4 overflow-y-auto bg-[#004643] text-[#F0EDE5] ${!user ? 'opacity-50 pointer-events-none' : ''}`}>
          <h4 className="text-sm font-bold text-[#F0EDE5] mb-4 tracking-wide uppercase border-b border-[#F0EDE5]/20 pb-2">
            New Fields
          </h4>
          <SortableContext
            items={FIELD_TYPES.map((f) => f.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="grid grid-cols-2 gap-2">
              {FIELD_TYPES.map((f) => (
                <PaletteItem key={f.type} field={f} />
              ))}
            </div>
          </SortableContext>
        </div>

        {/* RIGHT: CREATE COMPONENT */}
        <CreateTab 
          fields={fields} 
          setFields={setFields} 
          FIELD_TYPES1={predefinedFields} 
          onDeletePredefined={handleDeletePredefined}
          user={user} 
        />

        {/* Drag Overlay */}
        <DragOverlay>
          {activeDrag?.data?.current?.field && (
            <div
              className={`rounded-lg px-3 py-2 shadow-lg transition-all duration-300
                        ${activeDrag?.data?.current?.from === "PALETTE"
                           ? "bg-blue-50 border-2  w-90 border-dashed border-blue-500"
                            : "bg-emerald-50 border-2 border-dashed border-emerald-500 hover:shadow-xl"
                         }
                      `}
            >
              <PaletteItem field={activeDrag.data.current.field} />
            </div>
          )}
        </DragOverlay>

      </div>
    </DndContext>
  );
}





// import React, { useState } from "react";
// import { DndContext, closestCenter, DragOverlay } from "@dnd-kit/core";
// import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
// import { useDispatch, useSelector } from "react-redux";

// import PaletteItem from "./PaletteItem";
// import CanvasField from "./CanvasField";
// import { addField, reorderFields } from "../FormSlice";

// const FIELD_TYPES = [
//   { type: "singleLine", label: "Single Line"  },
//   { type: "multiLine", label: "Multi-Line" },
//   { type: "email", label: "Email" },
//   { type: "phone", label: "Phone" },
//   { type: "pickList", label: "Pick List" },
//   { type: "multiSelect", label: "Multi-Select" },
//   { type: "date", label: "Date" },
//   { type: "dateTime", label: "Date/Time" },
//   { type: "number", label: "Number" },
//   { type: "autoNumber", label: "Auto-Number" },
//   { type: "currency", label: "Currency" },
//   { type: "decimal", label: "Decimal" },
//   { type: "percent", label: "Percent" },
//   { type: "longInteger", label: "Long Integer" },
//   { type: "checkbox", label: "Checkbox" },
//   { type: "url", label: "URL" },
//   { type: "lookup", label: "Lookup" },
//   { type: "formula", label: "Formula" },
//   { type: "user", label: "User" },
//   { type: "fileUpload", label: "File Upload" },
//   { type: "imageUpload", label: "Image Upload" },
//   { type: "rollupSummary", label: "Rollup Summary" },
//   { type: "address", label: "Address" },
//   { type: "multiSelectLookup", label: "Multi-Select Lookup" },
//   { type: "subform", label: "Subform" },
//   { type: "section", label: "New Section" },
// ];

// const FIELD_TYPES1=[
//   {type:"singleLine",label:"First Name",id:"2"},
//   {type:"user",label:"Lead Owner"},
//   {type:"phone",label:"Phone"},
//   {type:"singleLine",label:"Title",id:"2"},
//   {type:"mobile",label:"Phone"},
//   {type:"option",label:"Lead Source"},
//   {type:"currency",label:"Annual Revenue"},
//   {type:"single Line",label:"Modified By"},
//   {type:"singleLine",label:"Company",id:"3"},
//   {type:"singleLine",label:"Last Name",id:"4"},
//   {type:"email",label:"Email"},
//   {type:"phone",label:"Fax"},
//   {type:"url",label:"Website"},
//   {type:"Number",label:"Number of Employees "},
//   {type:"singleLine",label:"Created By",id:"5"},
//   {type:"singleLine",label:"Skype ID",id:"6"},
//   {type:"singleLine",label:"Secondery Email",id:"7"},
//   {type:"singleLine",label:"Twitter",id:"8"},];

// export default function FormBuilder() {
//   const dispatch = useDispatch();
//   const fields = useSelector((state) => state.form.fields);
//   const [activeDrag, setActiveDrag] = useState(null);

//   const handleDragStart = ({ active }) => {
//     setActiveDrag(active);
//   };

//   const handleDragEnd = ({ active, over }) => {
//     setActiveDrag(null);
//     if (!over) return;

//     // Drag from palette
//     if (active.data.current?.from === "PALETTE") {
//       dispatch(addField(active.data.current.field));
//       return;
//     }

//     // Reorder canvas fields
//     if (active.id !== over.id) {
//       dispatch(reorderFields({ activeId: active.id, overId: over.id }));
//     }
//   };

//   return (
//     <DndContext
//       collisionDetection={closestCenter}
//       onDragStart={handleDragStart}
//       onDragEnd={handleDragEnd}
//     >
//       <div className="flex pt-14 overflow-hidden">
//         {/* LEFT: Field Palette */}
//         <div className="fixed w-72 h-screen bg-[#0f172a] text-white p-3 overflow-y-auto">
//           <h4 className="mb-3 font-semibold">New Fields</h4>
//           <SortableContext
//             items={FIELD_TYPES.map((f) => f.type)}
//             strategy={verticalListSortingStrategy}
//           >
//             <div className="grid grid-cols-2 gap-2">
//               {FIELD_TYPES.map((f) => (
//                 <PaletteItem key={f.type} field={f} />
//               ))}
//             </div>
//           </SortableContext>
//         </div>

//         {/* RIGHT: Canvas */}
//         <div className="flex-1 pl-80 overflow-y-auto">
//           {/* Header */}
//           <div className="fixed w-full border-b p-2 bg-white z-10 flex gap-10">
//             <span>CREATE</span>
//             <span>QUICK CREATE</span>
//             <span>DETAIL VIEW</span>
//           </div>

//           {/* Lead Image */}
//             <div className="mb-6 pt-20 flex justify-start">
//               <div className="w-32 h-32 border rounded border-dashed flex items-center justify-center text-3xl bg-white">
//                 👤
//               </div>
//             </div>

//             {/* Lead Info */}
//             <h3 className="mb-4 font-semibold text-gray-700">Lead Information</h3>

//             {/* Canvas Fields */}
//             <SortableContext
//               items={fields.map((f) => f.id)}
//               strategy={verticalListSortingStrategy}
//             >
//               <div className="grid gap-x-6 gap-y-3 mb-6">
              
//               </div>
//             </SortableContext>

//             {/* Predefined Fields */}
//             <div className="flex overflow-x-auto p-4 border-2 border-gray-400 border-dashed">
//               <div className="grid grid-cols-2 gap-2 w-full">{FIELD_TYPES1.map((f) => (
//                     <PaletteItem key={f.type + f.label} field={f} />
//                   ))}
//                 <SortableContext
//                   items={FIELD_TYPES.map((f) => f.type + f.label)} // unique IDs
//                   strategy={verticalListSortingStrategy}
//                 >
                  
                  
//                   {fields.map((f) => (
//                   <CanvasField key={f.id} field={f} />
//                 ))}
//                 </SortableContext>
//               </div>
//             </div>
//           </div>

//         {/* Drag Overlay */}
//         <DragOverlay>
//           {activeDrag?.data?.current?.field ? (
//             <PaletteItem field={activeDrag.data.current.field} />
//           ) : null}
//         </DragOverlay>
//       </div>
//     </DndContext>
//   );
// }









// import { DndContext, closestCenter } from "@dnd-kit/core";
// import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
// import { useDispatch, useSelector } from "react-redux";

// import PaletteItem from "./PaletteItem";
// import CanvasField from "./CanvasField";
// import { addField, reorderFields } from "../FormSlice";

// const FIELD_TYPES = [
//   { type: "singleLine", label: "Single Line" },
//   { type: "multiLine", label: "Multi-Line" },
//   { type: "email", label: "Email" },
//   { type: "phone", label: "Phone" },
//   { type: "pickList", label: "Pick List" },
//   { type: "multiSelect", label: "Multi-Select" },
//   { type: "date", label: "Date" },
//   { type: "dateTime", label: "Date/Time" },
//   { type: "number", label: "Number" },
//   { type: "autoNumber", label: "Auto-Number" },
//   { type: "currency", label: "Currency" },
//   { type: "decimal", label: "Decimal" },
//   { type: "percent", label: "Percent" },
//   { type: "longInteger", label: "Long Integer" },
//   { type: "checkbox", label: "Checkbox" },
//   { type: "url", label: "URL" },
//   { type: "lookup", label: "Lookup" },
//   { type: "formula", label: "Formula" },
//   { type: "user", label: "User" },
//   { type: "fileUpload", label: "File Upload" },
//   { type: "imageUpload", label: "Image Upload" },
//   { type: "rollupSummary", label: "Rollup Summary" },
//   { type: "address", label: "Address" },
//   { type: "multiSelectLookup", label: "Multi-Select Lookup" },
//   { type: "subform", label: "Subform" },
//   { type: "section", label: "New Section" },
  
// ];
// const FIELD_TYPES1=[
//   {type:"singleLine",label:"First Name"},
//   {type:"user",label:"Lead Owner"},
//   {type:"phone",label:"Phone"},
//   {type:"singleLine",label:"Title"},
//   {type:"mobile",label:"Phone"},
//   {type:"option",label:"Lead Source"},
//   {type:"currency",label:"Annual Revenue"},
//   {type:"single Line",label:"Modified By"},
//   {type:"singleLine",label:"Company"},
//   {type:"singleLine",label:"Last Name"},
//   {type:"email",label:"Email"},
//   {type:"phone",label:"Fax"},
//   {type:"url",label:"Website"},
//   {type:"Number",label:"Number of Employees "},
//   {type:"singleLine",label:"Created By"},
//   {type:"singleLine",label:"Skype ID"},
//   {type:"singleLine",label:"Secondery Email"},
//   {type:"singleLine",label:"Twitter"},
  
// ];
// export default function FormBuilder() {
//   const dispatch = useDispatch();
//   const fields = useSelector((state) => state.form.fields);

//   const handleDragEnd = ({ active, over }) => {
//     if (!over) return;

//     if (active.data.current?.from === "PALETTE") {
//       dispatch(addField(active.data.current.field));
//       return;
//     }

//     if (active.id !== over.id) {
//       dispatch(reorderFields({ activeId: active.id, overId: over.id }));
//     }
//   };

//   return (
   
//      <div className="flex  flex-2 pt-14 overflow-hidden">
//   {/* LEFT: Field Palette */}
//   <div className="fixed w-72 bg-[#0f172a] text-white p-3 overflow-y-auto">
//     <h4 className="mb-3 font-semibold">New Fields</h4>

//     <div className="grid grid-cols-2 gap-2"> 
//       <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
//       <SortableContext
//         items={FIELD_TYPES.map((f) => f.type)}
//         strategy={verticalListSortingStrategy}
//       >
//         {FIELD_TYPES.map((f) => (
//           <PaletteItem key={f.type} field={f} />
//         ))}
//       </SortableContext>
//       </DndContext>
//     </div>
//   </div>
//       <div>
        
//     <div className="pl-90 overflow-y-auto ">
//       <div className="  fixed w-screen  border-b p-2  bg-white ">
//        <span className="pr-10" >CREATE</span>
//         <span className="pr-10">QUICK CREATE</span>
//         <span>DETAIL VIEW</span>
//         </div>
//       {/* Lead Image */}
//       <div className="mb-6 pt-20">
//         <div className="w-32 h-32 border rounded border-dashed flex items-center justify-center text-3xl bg-white">
         
//           👤
//         </div>
//       </div>

//       {/* Lead Info */}
//       <h3 className="mb-4  font-semibold text-gray-700">
//         Lead Information
//       </h3>
       
//       <SortableContext
//         items={fields.map((f) => f.id)}
//         strategy={verticalListSortingStrategy}
//       >
//         <div className="grid  gap-x-6 gap-y-3">
          
//         </div>
//       </SortableContext>
//         <div className="flex flex-2 overflow-hidden w-230 p-4 border-2 border-gray-400 border-dashed ">
      
//       <div className="grid grid-cols-2 gap-2 w-230  ">   <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
//       <SortableContext
//         items={FIELD_TYPES1.map((f) => f.type)}
//         strategy={verticalListSortingStrategy}
//       >
//         {FIELD_TYPES1.map((f) => (
//           <PaletteItem key={f.type} field={f} />
//         ))}
//         <div className=" ">
//         {fields.map((f) => (
//             <CanvasField key={f.id} field={f} />
//           ))}
//         </div>
//       </SortableContext></DndContext>   
    
//         </div>
//         </div> 
   
    
//     </div>
//   </div>

//    </div> 
//   );
// }
// {/* <div className="  ">
//       <span className="pb-2 border-b-2 border-blue-600 font-semibold">
//         CREATE
//       </span>
//       <span className="text-gray-500">QUICK CREATE</span>
//       <span className="text-gray-500">DETAIL VIEW</span>
   

//    </div> */}
  