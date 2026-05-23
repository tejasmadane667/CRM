const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const Form = require('./models/Form');
const Submission = require('./models/Submission');
const Task = require('./models/Task');
const PredefinedFieldsTemplate = require('./models/PredefinedFields');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const SuperAdmin = require('./models/SuperAdmin');
const Admin = require('./models/Admin');
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key'; // Use env var in production

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/USERS_DATA_SYSTEM';

mongoose.connect(MONGODB_URI, {
	useNewUrlParser: true,
	useUnifiedTopology: true
})
	.then(async () => {
		console.log(`✅ MongoDB Connected to: ${MONGODB_URI}`);
		try {
			const existingSuper = await SuperAdmin.findOne({ email: 'superadmin@example.com' });
			if (!existingSuper) {
				const hashed = await bcrypt.hash('superadmin123', 10);
				await new SuperAdmin({ name: 'Super Admin', email: 'superadmin@example.com', password: hashed }).save();
				console.log('🌱 SuperAdmin pre-seeded: superadmin@example.com / superadmin123');
			}
		} catch (e) {
			console.error('Failed to pre-seed superadmin', e);
		}
	})
	.catch(err => console.error('❌ MongoDB Connection Error:', err));

// ==================== AUTH MIDDLEWARE ====================

const verifyToken = (req, res, next) => {
	const token = req.header('Authorization');
	if (!token) return res.status(401).json({ message: 'Access denied' });

	try {
		const verified = jwt.verify(token, JWT_SECRET);
		req.user = verified;
		next();
	} catch (err) {
		res.status(400).json({ message: 'Invalid token' });
	}
};

const verifySuperAdmin = (req, res, next) => {
	verifyToken(req, res, () => {
		if (req.user.role !== 'superadmin') {
			return res.status(403).json({ message: 'Permission denied. Super Admins only.' });
		}
		next();
	});
};

const verifyAdmin = (req, res, next) => {
	verifyToken(req, res, () => {
		if (req.user.role !== 'admin') {
			return res.status(403).json({ message: 'Permission denied. Admins only.' });
		}
		next();
	});
};

// ==================== AUTH ROUTES ====================

app.post('/api/signup', (req, res) => {
	res.status(403).json({ message: 'Public signup is disabled. Please contact an Admin to create an account.' });
});

app.post('/api/signin', async (req, res) => {
	try {
		const { email, password } = req.body;

		let user = await SuperAdmin.findOne({ email });

		if (!user) {
			user = await Admin.findOne({ email });
		}
		if (!user) {
			user = await User.findOne({ email });
		}

		if (!user) return res.status(400).json({ message: 'Invalid credentials' });

		// For admin or user, check if active
		if (user.isActive === false) return res.status(403).json({ message: 'Account deactivated' });

		const isMatch = await bcrypt.compare(password, user.password);
		if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

		const payload = {
			id: user._id,
			role: user.role,
		};
		if (user.role === 'user') payload.adminId = user.adminId;
		if (user.role === 'admin') payload.superAdminId = user.superAdminId;

		const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '12h' });

		res.json({ token, user: { id: user._id, name: user.name, username: user.username, email: user.email, role: user.role } });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// ==================== SUPER ADMIN ROUTES ====================

app.get('/api/superadmin/admins', verifySuperAdmin, async (req, res) => {
	try {
		const admins = await Admin.find({ superAdminId: req.user.id }, '-password');
		res.json(admins);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

app.post('/api/superadmin/admins', verifySuperAdmin, async (req, res) => {
	try {
		const { name, username, email, password } = req.body;
		const existing = await Admin.findOne({ email });
		if (existing) return res.status(400).json({ message: 'Admin email already in use' });

		const hashed = await bcrypt.hash(password, 10);
		const admin = new Admin({ name, username, email, password: hashed, superAdminId: req.user.id });
		await admin.save();

		res.status(201).json({ message: 'Admin created successfully', admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role, isActive: admin.isActive } });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

app.put('/api/superadmin/admins/:id/toggle', verifySuperAdmin, async (req, res) => {
	try {
		const admin = await Admin.findOne({ _id: req.params.id, superAdminId: req.user.id });
		if (!admin) return res.status(404).json({ message: 'Admin not found' });
		admin.isActive = !admin.isActive;
		await admin.save();
		res.json({ message: `Admin ${admin.isActive ? 'activated' : 'deactivated'}`, admin });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

app.put('/api/superadmin/admins/:id/reset-password', verifySuperAdmin, async (req, res) => {
	try {
		const admin = await Admin.findOne({ _id: req.params.id, superAdminId: req.user.id });
		if (!admin) return res.status(404).json({ message: 'Admin not found' });
		const { newPassword } = req.body;
		admin.password = await bcrypt.hash(newPassword, 10);
		await admin.save();
		res.json({ message: 'Password reset successful' });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// ==================== ADMIN ROUTES ====================

// Get all users under this admin
app.get('/api/admin/users', verifyAdmin, async (req, res) => {
	try {
		const users = await User.find({ adminId: req.user.id }, '-password');
		res.json(users);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

app.post('/api/admin/users', verifyAdmin, async (req, res) => {
	try {
		const { name, username, email, password } = req.body;
		const existingUser = await User.findOne({ email });
		if (existingUser) return res.status(400).json({ message: 'Email already exists' });

		const hashedPassword = await bcrypt.hash(password, 10);

		const user = new User({
			name: name || username,
			username,
			email,
			password: hashedPassword,
			role: 'user',
			adminId: req.user.id
		});
		await user.save();

		res.status(201).json({ message: 'User created successfully', user: { id: user._id, name: user.name, email: user.email, role: user.role } });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

app.delete('/api/admin/users/:userId', verifyAdmin, async (req, res) => {
	try {
		const userToDelete = await User.findOne({ _id: req.params.userId, adminId: req.user.id });
		if (!userToDelete) return res.status(404).json({ message: 'User not found or permission denied' });

		await User.findByIdAndDelete(req.params.userId);
		await Form.deleteMany({ userId: req.params.userId });
		await Submission.deleteMany({ userId: req.params.userId });
		res.json({ message: 'User and their data deleted successfully' });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// Get all submissions (all user data under this admin)
app.get('/api/admin/submissions', verifyAdmin, async (req, res) => {
	try {
		const userIds = (await User.find({ adminId: req.user.id }, '_id')).map(u => u._id);
		const submissions = await Submission.find({ userId: { $in: userIds } }).populate('userId', 'name email');
		res.json(submissions);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// Get all tasks (all user operations under this admin)
app.get('/api/admin/tasks', verifyAdmin, async (req, res) => {
	try {
		const userIds = (await User.find({ adminId: req.user.id }, '_id')).map(u => u._id);
		const tasks = await Task.find({ user: { $in: userIds } }).populate('user', 'name email');
		res.json(tasks);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// ==================== PREDEFINED FIELDS (FIELD_TYPES1) ROUTES ====================

const DEFAULT_PREDEFINED_FIELDS = [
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

// GET predefined fields - All authenticated users see the same list
app.get('/api/predefined-fields', verifyToken, async (req, res) => {
	try {
		let template = await PredefinedFieldsTemplate.findOne();
		if (!template) {
			// No admin has modified yet, return the default list
			return res.json({ fields: DEFAULT_PREDEFINED_FIELDS });
		}
		res.json({ fields: template.fields });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// POST predefined fields - Admin only, saves updated list after deletion
app.post('/api/predefined-fields', verifyAdmin, async (req, res) => {
	try {
		const { fields } = req.body;

		let template = await PredefinedFieldsTemplate.findOne();
		if (template) {
			template.fields = fields;
			template.updatedAt = Date.now();
			await template.save();
		} else {
			template = new PredefinedFieldsTemplate({ fields });
			await template.save();
		}

		console.log(`✅ Predefined fields updated by admin. ${fields.length} fields remaining.`);
		res.json({ message: 'Predefined fields updated for all users', fields: template.fields });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// ==================== FORM ROUTES ====================

// 1. GET current form configuration for the logged-in user
app.get('/api/form', verifyToken, async (req, res) => {
	try {
		let form = await Form.findOne({ userId: req.user.id });
		if (!form) {
			// Create a default empty form if none exists for this user
			form = new Form({ userId: req.user.id, title: 'Lead Information', fields: [] });
			await form.save();
		}
		res.json(form);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// 2. SAVE / UPDATE form configuration (APPEND new fields) for the logged-in user
app.post('/api/form', verifyToken, async (req, res) => {
	try {
		const { fields } = req.body;

		// We append to the existing form or create new if not exists
		let form = await Form.findOne({ userId: req.user.id });
		if (form) {
			// Overwrite existing fields with the new state (handling adds, moves, and deletes)
			form.fields = fields;
			form.updatedAt = Date.now();
			await form.save();
			console.log(`✅ Updated form for user ${req.user.id} with ${fields.length} fields`);
		} else {
			form = new Form({ userId: req.user.id, title: 'Lead Information', fields });
			await form.save();
			console.log(`✅ Created new form for user ${req.user.id} with ${fields.length} fields`);
		}

		res.json({ message: 'Form saved successfully', form });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// 3. DELETE a specific field by ID for the logged-in user
app.delete('/api/form/field/:fieldId', verifyToken, async (req, res) => {
	try {
		const { fieldId } = req.params;

		let form = await Form.findOne({ userId: req.user.id });
		if (!form) {
			return res.status(404).json({ message: 'Form not found' });
		}

		// Remove the field with matching ID
		const initialLength = form.fields.length;
		form.fields = form.fields.filter(f => f.id !== fieldId);

		if (form.fields.length === initialLength) {
			return res.status(404).json({ message: 'Field not found' });
		}

		form.updatedAt = Date.now();
		await form.save();

		console.log(`🗑️ Deleted field ${fieldId} for user ${req.user.id}. Remaining: ${form.fields.length}`);
		res.json({ message: 'Field deleted successfully', form });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// 4. SUBMIT form data (stores user submission for the logged-in user)
app.post('/api/submit', verifyToken, async (req, res) => {
	try {
		const formData = req.body;
		console.log("📝 Form Submission Received from user:", req.user.id, formData);

		const newSubmission = new Submission({
			userId: req.user.id,
			formData
		});
		await newSubmission.save();

		res.json({ message: 'Submission received successfully!', submission: newSubmission });
	} catch (err) {
		console.error("Submission Error:", err);
		res.status(500).json({ message: err.message });
	}
});

// 5. GET own submissions (User's private data)
app.get('/api/my-submissions', verifyToken, async (req, res) => {
	try {
		const submissions = await Submission.find({ userId: req.user.id });
		res.json(submissions);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});


// ==================== TASK ROUTES (DATA ISOLATION) ====================

// 1. Create a task
app.post('/api/tasks', verifyToken, async (req, res) => {
	try {
		const { title, description } = req.body;
		const task = new Task({
			title,
			description,
			user: req.user.id
		});
		await task.save();
		res.status(201).json(task);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// 2. Get all tasks for the logged-in user
app.get('/api/tasks', verifyToken, async (req, res) => {
	try {
		const tasks = await Task.find({ user: req.user.id });
		res.json(tasks);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// 3. Update a task (isolated)
app.put('/api/tasks/:id', verifyToken, async (req, res) => {
	try {
		const task = await Task.findOneAndUpdate(
			{ _id: req.params.id, user: req.user.id },
			req.body,
			{ new: true }
		);
		if (!task) return res.status(404).json({ message: 'Task not found or unauthorized' });
		res.json(task);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

// 4. Delete a task (isolated)
app.delete('/api/tasks/:id', verifyToken, async (req, res) => {
	try {
		const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
		if (!task) return res.status(404).json({ message: 'Task not found or unauthorized' });
		res.json({ message: 'Task deleted successfully' });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
});

app.listen(PORT, () => {
	console.log(`🚀 Server running on http://localhost:${PORT}`);
});
