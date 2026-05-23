import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthForm from "./components/AuthForm";
import AdminManagement from "./components/AdminManagement";

const Navbar = ({ onAddClick, fields, user, onLogin, onLogout }) => {
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);

  const handleAuthClick = () => {
    setShowAuth(true);
  };

  const handleSave = async () => {
    if (!user) {
      alert("Please sign in to save forms.");
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch("http://localhost:5000/api/form", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": token
        },
        body: JSON.stringify({ fields }),
      });
      
      if (response.ok) {
        alert("Form saved successfully!");
      } else {
        alert("Failed to save form");
      }
    } catch (error) {
      console.error("Save error:", error);
      alert("Error saving form");
    }
  };

  return (
    <>
      <div className="fixed top-0 left-0 w-full z-50 shadow-md">
        <div className="px-4 sm:px-6 py-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-[#F0EDE5]/20 bg-[#004643]/90 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 gap-2 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-[#F0EDE5]">Leads</h2>
              <span className="text-[#F0EDE5]/60">|</span>
              <h2 className="text-sm font-medium text-[#F0EDE5]">Standard</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => navigate("/preview")}
                className="px-4 py-1.5 text-sm rounded border text-white   hover:bg-teal-700 "
              >
               <b>Preview</b>
              </button>
              {user ? (
                <>
                  {user.role === 'admin' && (
                    <button
                      onClick={() => navigate('/admin-dashboard')}
                      className="px-4 py-1.5 text-sm font-bold rounded border border-purple-300 text-white   hover:bg-teal-700"
                    >
                      Admin Dashboard
                    </button>
                  )}
                  {user.role === 'superadmin' && (
                    <button
                      onClick={() => navigate('/superadmin-dashboard')}
                      className="px-4 py-1.5 text-sm rounded border border-rose-300 bg-rose-50 text-rose-600 hover:bg-rose-100"
                    >
                      Super Dashboard
                    </button>
                  )}
                  <button onClick={handleSave} className="px-4 font-bold py-1.5 text-sm rounded border text-white   hover:bg-teal-700">
                    Save
                  </button>
                  <button
                    onClick={onAddClick}
                    className="px-4 py-1.5 text-sm rounded font-bold text-white  border hover:bg-teal-700 shadow-sm"
                  >
                    Add
                  </button>
                </>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 justify-between md:justify-end w-full md:w-auto">
            {user ? (
              <div className="flex flex-wrap items-center gap-3 justify-end w-full md:w-auto">
                <div className="text-right">
                  <div className="text-[#F0EDE5] text-sm">Welcome, <strong>{user.username || user.name}</strong></div>
                  <div className="text-[#F0EDE5]/70 text-[10px] uppercase font-bold tracking-wider">{user.role}</div>
                </div>
                <button
                  onClick={onLogout}
                  className="px-4 py-1.5 text-sm rounded border border-red-300 bg-red-50 text-red-600 hover:bg-red-100"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex w-full justify-start md:justify-end">
                <button
                  onClick={handleAuthClick}
                  className="px-6 py-2 text-sm font-bold rounded-lg bg-linear-to-r from-[#005e5a] to-[#004643] text-[#F0EDE5] hover:from-[#004d4a] hover:to-[#003836] shadow-lg shadow-[#003836]/30 border border-[#F0EDE5]/20"
                >
                  System Login
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showAuth && (
        <AuthForm 
          onClose={() => setShowAuth(false)} 
          onLogin={onLogin}
        />
      )}
    </>
  );
};

export default Navbar;

// import React from 'react'
// import FormBuilder from './components/FormBuilder'
// import { Navigate, useNavigate } from 'react-router-dom'

// const Navbar = () => {
//     // const Navigate=useNavigate();
//   return (
//     <div>
//          <div className=" fixed p-4  bg-white w-screen ">
//        <div className="border-b-1  border-slate-200 flex items-center gap-2 pb-0.9  ">
//           <span className="font-semibold"><h2>Leads</h2></span>
//           <span className="text-gray-400">|</span>
//           <span><h2>Standard</h2></span>
//         <span className="pl-260 flex flex-2 gap-2"> 
//           <button className="active:scale-95 border-2 p-1 w-16 rounded bg-gray-200">Cancel</button>
//           <button className=" active:scale-95 border-2  pb-1.9 w-16 rounded bg-gray-200">Save</button>
//            <button className=" active:scale-95 border-2  pb-1.9 w-16 rounded bg-gray-200">Add</button>
//           {/* <button onClick={()=>Navigate("/add")

//           }
//            className=" active:scale-95 border-2  pb-1.9 w-16 rounded bg-gray-200">Add</button> */}
//         </span>
//         </div>
//     </div>
    
//     </div>
    

//   )
// }

// export default Navbar