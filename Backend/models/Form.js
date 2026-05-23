const mongoose = require('mongoose');

const FormFieldSchema = new mongoose.Schema({
	id: { type: String, required: true }, // Unique ID for drag-and-drop reference
	type: { type: String, required: true }, // e.g., 'singleLine', 'email', 'number'
	label: { type: String, required: true },
	placeholder: { type: String },
	options: [{ type: String }], // For select, multiSelect, etc.
	required: { type: Boolean, default: false },
	order: { type: Number, default: 0 } // To maintain order if array order isn't sufficient
});

const FormSchema = new mongoose.Schema({
	userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
	title: { type: String, required: true, default: "Untitled Form" },
	fields: [FormFieldSchema],
	createdAt: { type: Date, default: Date.now },
	updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Form', FormSchema);
