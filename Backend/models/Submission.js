const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
	userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
	submittedAt: { type: Date, default: Date.now },
	formData: { type: Map, of: String } // Dynamic key-value pairs
});

module.exports = mongoose.model('Submission', SubmissionSchema);
