import React from 'react';

export default function DetailView() {
  return (
    <div className="pl-5 pr-5 mt-10">
      {/* Top Header Card */}
      <div className="bg-white rounded-xl shadow-[0_4px_6px_-1px_rgb(0_0_0_/_0.1)] mb-6 border border-[#004643]/10 overflow-hidden">
        <div className="h-24 bg-linear-to-r from-[#004643] to-[#005e5a]"></div>
        <div className="px-6 pb-6 relative flex flex-col sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 sm:-mt-10 relative z-10">
            <div className="w-24 h-24 bg-[#F0EDE5] border-4 border-white rounded-xl flex items-center justify-center text-4xl shadow-md">
              🏢
            </div>
            <div className="mb-2">
              <h2 className="text-2xl font-bold text-[#003836]">-</h2>
              <p className="text-sm font-medium text-[#004643]/70">-</p>
            </div>
          </div>
          <div className="mt-4 sm:mt-0 flex gap-2">
            <button className="px-4 py-2 text-sm font-bold text-[#004643] bg-white border border-[#004643]/20 hover:bg-[#004643]/5 rounded-lg shadow-sm transition-colors">
              Edit
            </button>
            <button className="px-4 py-2 text-sm font-bold text-[#F0EDE5] bg-[#004643] hover:bg-[#003836] rounded-lg shadow-sm transition-colors">
              Send Email
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Key Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#F0EDE5] rounded-xl shadow-[0_4px_6px_-1px_rgb(0_0_0_/_0.1)] border border-[#004643]/10 p-6">
            <h3 className="text-sm font-bold tracking-wide text-[#004643] uppercase mb-4 border-b border-[#004643]/10 pb-2">Contact Details</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-[#004643]/60 mb-0.5">Email</p>
                <p className="text-sm font-medium text-[#003836]">-</p>
              </div>
              <div>
                <p className="text-xs font-bold text-[#004643]/60 mb-0.5">Phone</p>
                <p className="text-sm font-medium text-[#003836]">-</p>
              </div>
              <div>
                <p className="text-xs font-bold text-[#004643]/60 mb-0.5">Website</p>
                <p className="text-sm font-medium text-blue-600 hover:underline cursor-pointer">-</p>
              </div>
              <div>
                <p className="text-xs font-bold text-[#004643]/60 mb-0.5">Location</p>
                <p className="text-sm font-medium text-[#003836]">-</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Main Data */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-[0_4px_6px_-1px_rgb(0_0_0_/_0.1)] border border-[#004643]/10 p-6">
            <h3 className="text-sm font-bold tracking-wide text-[#004643] uppercase mb-4 border-b border-[#004643]/10 pb-2">Lead Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <p className="text-xs font-bold text-[#004643]/60 mb-0.5">Lead Owner</p>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-[#004643] rounded-full flex items-center justify-center text-[10px] text-white">?</div>
                  <p className="text-sm font-medium text-[#003836]">-</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-[#004643]/60 mb-0.5">Lead Status</p>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                  -
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-[#004643]/60 mb-0.5">Annual Revenue</p>
                <p className="text-sm font-medium text-[#003836]">-</p>
              </div>
              <div>
                <p className="text-xs font-bold text-[#004643]/60 mb-0.5">Number of Employees</p>
                <p className="text-sm font-medium text-[#003836]">-</p>
              </div>
              <div>
                <p className="text-xs font-bold text-[#004643]/60 mb-0.5">Industry</p>
                <p className="text-sm font-medium text-[#003836]">-</p>
              </div>
              <div>
                <p className="text-xs font-bold text-[#004643]/60 mb-0.5">Lead Source</p>
                <p className="text-sm font-medium text-[#003836]">-</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
