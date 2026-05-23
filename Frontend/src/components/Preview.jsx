import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";




import Navbar from "../Navbar";

export default function Preview() {


	const [fields, setFields] = useState([]);
	const [loading, setLoading] = useState(true);
	const navigate = useNavigate();

	// State for form data
	const [formData, setFormData] = useState({});

	// Fetch saved form from database on mount
	useEffect(() => {
		fetchSavedForm();
	}, []); // Empty dependency - fetches on mount and refresh

	const fetchSavedForm = async () => {
		try {
			setFields([]); // Reset current view while loading new data
			const token = localStorage.getItem('token');
			if (!token) return;

			console.log("📥 Fetching synchronized form data...");
			// Parallel fetch for user fields and global predefined fields
			const [userFormRes, predefinedFieldsRes] = await Promise.all([
				fetch("http://localhost:5000/api/form", { headers: { "Authorization": token } }),
				fetch("http://localhost:5000/api/predefined-fields", { headers: { "Authorization": token } })
			]);

			if (userFormRes.ok && predefinedFieldsRes.ok) {
				const userFormData = await userFormRes.json();
				const predefinedFieldsData = await predefinedFieldsRes.json();

				// Combine predefined (top) and custom (bottom) fields
				const combined = [
					...(predefinedFieldsData.fields || []),
					...(userFormData.fields || [])
				];
				console.log("✅ Synced form loaded:", combined.length, "fields total");
				setFields(combined);
			}
		} catch (error) {
			console.error("❌ Sync error in Preview:", error);
		} finally {
			setLoading(false);
		}
	};



	const handleInputChange = (fieldId, value) => {
		setFormData(prev => ({
			...prev,
			[fieldId]: value
		}));
	};

	const handleSubmit = async () => {
		try {
			const token = localStorage.getItem('token');
			if (!token) {
				alert("Please sign in to submit.");
				return;
			}

			console.log("📝 Submitting form data:", formData);
			const response = await fetch("http://localhost:5000/api/submit", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": token
				},
				body: JSON.stringify(formData),
			});

			if (response.ok) {
				alert("✅ Form submitted successfully!");
				setFormData({}); // Clear form after success
			} else {
				alert("Failed to submit form");
			}
		} catch (error) {
			console.error("Error submitting form:", error);
			alert("Error submitting form");
		}
	};

	const renderInput = (field) => {
		const value = formData[field.id] || "";

		switch (field.type) {
			case "singleLine":
			case "email":
			case "phone":
			case "url":
			case "number":
			case "longInteger":
			case "decimal":
			case "currency":
			case "percent":
				return <input
					type={field.type === "email" ? "email" : field.type === "phone" ? "tel" : field.type === "url" ? "url" : field.type === "singleLine" ? "text" : "number"}
					value={value}
					onChange={(e) => handleInputChange(field.id, e.target.value)}
					placeholder={`Enter ${field.label}`}
					className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none"
				/>;
			case "multiLine":
			case "address":
				return <textarea
					value={value}
					onChange={(e) => handleInputChange(field.id, e.target.value)}
					placeholder={`Enter ${field.label}`}
					className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none"
				/>;
			case "date":
				return <input type="date" value={value} onChange={(e) => handleInputChange(field.id, e.target.value)} className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
			case "dateTime":
				return <input type="datetime-local" value={value} onChange={(e) => handleInputChange(field.id, e.target.value)} className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none" />;
			case "checkbox":
				return <input type="checkbox" checked={!!value} onChange={(e) => handleInputChange(field.id, e.target.checked)} className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />;
			case "pickList":
			case "lookup":
			case "user":
				return (
					<select value={value} onChange={(e) => handleInputChange(field.id, e.target.value)} className="w-full p-2 border border-gray-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition outline-none">
						<option value="">Select option</option>
						<option value="Option 1">Option 1</option>
						<option value="Option 2">Option 2</option>
					</select>
				);
			case "fileUpload":
			case "imageUpload":
				return <input type="file" onChange={(e) => console.log(e.target.files[0])} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />;

			default:
				return <input disabled className="w-full p-2 border border-gray-300 rounded bg-gray-100 text-gray-500" value="Not implemented" />;
		}
	};

	if (loading) {
		return (
			<div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
				<div className="text-gray-500 text-lg">Loading form...</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-linear-to-br from-[#004643] to-[#003836] pt-24 pb-12 px-4 sm:px-6 lg:px-8">
			<Navbar fields={fields} />
			<div className="max-w-5xl mx-auto bg-[#F0EDE5] text-[#003836] rounded-xl shadow-[0_4px_6px_-1px_rgb(0_0_0_/_0.1)] p-8">

				{/* Header Section */}
				<div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
					<div>
						<h2 className="text-2xl font-bold text-gray-800 tracking-tight">Form Management</h2>
						<p className="text-sm text-gray-500 mt-1">Manage fields and submit data</p>
					</div>
					<button
						onClick={() => navigate("/")}
						className="text-blue-500 hover:text-gray-800 text-sm font-medium transition-colors"
					>
						Back
					</button>
				</div>

				{/* Form Fields Grid */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
					{fields.length === 0 ? (
						<div className="col-span-full text-center py-16">
							<div className="text-gray-300 text-6xl mb-4">📝</div>
							<p className="text-gray-500 text-lg">No fields in form yet</p>
							<p className="text-gray-400 text-sm mt-2">Create fields on the builder page and click Save</p>
						</div>
					) : (
						fields.map((field) => (
							<div key={field.id} className="flex flex-col group relative">
								{/* Delete Button */}


								<label className="text-sm font-bold text-gray-700 mb-2 group-hover:text-blue-600 transition-colors">
									{field.label === "Secondery Email" ? "Secondary Email" : field.label}
								</label>
								{renderInput(field)}
							</div>
						))
					)}
				</div>

				{/* Action Buttons */}
				{fields.length > 0 && (
					<div className="mt-10 pt-6 border-t border-gray-100 flex justify-end gap-4">

						<button
							onClick={handleSubmit}
							className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-md hover:shadow-lg transition-all focus:ring-2 focus:ring-blue-500 outline-none"
						>
							Save
						</button>
					</div>
				)}

			</div>
		</div>
	);
}
