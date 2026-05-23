import React from 'react';

export default function QuickCreateView() {
  return (
    <div className="pl-5 pr-5 flex justify-center mt-10">
      <div className="bg-[#F0EDE5] rounded-xl shadow-[0_4px_6px_-1px_rgb(0_0_0_/_0.1)] mb-8 w-full max-w-2xl border border-[#004643]/10">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#004643]/10 bg-[#004643] text-[#F0EDE5] rounded-t-xl">
          <h3 className="text-lg font-bold tracking-wide">
            Quick Create Lead
          </h3>
        </div>

        {/* Form Fields */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#003836] mb-1">First Name</label>
              <input type="text" placeholder="Enter first name" className="w-full bg-white border border-[#004643]/20 rounded-lg px-4 py-2 text-[#003836] focus:border-[#004643] outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#003836] mb-1">Last Name</label>
              <input type="text" placeholder="Enter last name" className="w-full bg-white border border-[#004643]/20 rounded-lg px-4 py-2 text-[#003836] focus:border-[#004643] outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-[#003836] mb-1">Company</label>
            <input type="text" placeholder="Enter company name" className="w-full bg-white border border-[#004643]/20 rounded-lg px-4 py-2 text-[#003836] focus:border-[#004643] outline-none" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#003836] mb-1">Email</label>
              <input type="email" placeholder="Enter email address" className="w-full bg-white border border-[#004643]/20 rounded-lg px-4 py-2 text-[#003836] focus:border-[#004643] outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#003836] mb-1">Phone</label>
              <input type="tel" placeholder="Enter phone number" className="w-full bg-white border border-[#004643]/20 rounded-lg px-4 py-2 text-[#003836] focus:border-[#004643] outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-[#003836] mb-1">Lead Source</label>
            <select className="w-full bg-white border border-[#004643]/20 rounded-lg px-4 py-2 text-[#003836] focus:border-[#004643] outline-none">
              <option>Website</option>
              <option>Referral</option>
              <option>Cold Call</option>
              <option>Conference</option>
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-6 py-4 border-t border-[#004643]/10 bg-white/50 rounded-b-xl flex justify-end gap-3">
          <button className="px-4 py-2 text-sm font-bold text-[#004643] hover:bg-[#004643]/10 border border-[#004643]/20 rounded-lg transition-colors">
            Cancel
          </button>
          <button className="px-4 py-2 text-sm font-bold text-[#F0EDE5] bg-linear-to-r from-[#005e5a] to-[#004643] hover:from-[#004d4a] hover:to-[#003836] rounded-lg shadow-md">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
