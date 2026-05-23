import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { arrayMove } from "@dnd-kit/sortable";

// Replaced nanoid with simple random ID
const nanoid = () => Math.random().toString(36).substring(2, 11);

// Thunks for API interaction
export const fetchForm = createAsyncThunk("form/fetchForm", async () => {
  console.log("📥 Fetching form from database...");
  const response = await fetch("http://localhost:5000/api/form");
  if (!response.ok) throw new Error('Failed to fetch form');
  const data = await response.json();
  console.log("✅ Fetched form data:", data);
  return data;
});

export const saveForm = createAsyncThunk("form/saveForm", async (fields) => {
  console.log("💾 Saving form with fields:", fields);
  const response = await fetch("http://localhost:5000/api/form", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields }),
  });
  if (!response.ok) throw new Error('Failed to save form');
  const data = await response.json();
  console.log("✅ Form saved successfully:", data);
  return data;
});


const initialState = {
  fields: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
};

const formSlice = createSlice({
  name: "form",
  initialState,
  reducers: {
    addField: {
      reducer(state, action) {
        state.fields.push(action.payload);
      },
      prepare(field) {
        return {
          payload: {
            id: nanoid(),
            type: field.type,
            label: field.label,
          },
        };
      },
    },

    reorderFields(state, action) {
      const { activeId, overId } = action.payload;

      const oldIndex = state.fields.findIndex(
        (f) => f.id === activeId
      );
      const newIndex = state.fields.findIndex(
        (f) => f.id === overId
      );

      state.fields = arrayMove(
        state.fields,
        oldIndex,
        newIndex
      );
    },

    // 🗑️ DELETE FIELD
    deleteField(state, action) {
      state.fields = state.fields.filter(
        (field) => field.id !== action.payload
      );
    },
    bulkUpdateFields(state, action) {
      state.fields = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchForm.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchForm.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // If form exists and has fields, load them. Else default empty.
        if (action.payload && action.payload.fields) {
          state.fields = action.payload.fields;
          console.log("🔄 Loaded fields into Redux state:", action.payload.fields);
        }
      })
      .addCase(fetchForm.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(saveForm.fulfilled, (state, action) => {
        // Optional: you can update state here if the backend modifies data upon save
        console.log("Form saved successfully");
      });
  }
});

export const {
  addField,
  reorderFields,
  deleteField,
  bulkUpdateFields,
} = formSlice.actions;

export default formSlice.reducer;
