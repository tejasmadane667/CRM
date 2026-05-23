const mongoose = require('mongoose');

const PredefinedFieldSchema = new mongoose.Schema({
    type: String,
    label: String,
    id: String
});

const PredefinedFieldsTemplateSchema = new mongoose.Schema({
    fields: [PredefinedFieldSchema],
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PredefinedFieldsTemplate', PredefinedFieldsTemplateSchema);
