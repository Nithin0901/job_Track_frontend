import React from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster } from 'react-hot-toast';
import JobDashboard from './JobDashboard';

const App = () => {
  // Replace with your actual Google Client ID from the Google Cloud Console
  const GOOGLE_CLIENT_ID = "827683923808-ng6dvr73c8ubkrlppp4l1voion49vd11.apps.googleusercontent.com";
// const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      {/* Toaster provides the global container for your black-and-white notifications */}
      <Toaster 
        position="top-center"
        toastOptions={{
          // Professional B&W styling for all toasts
          duration: 3000,
          style: {
            background: '#ffffff',
            color: '#18181b',
            border: '1px solid #e4e4e7',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            padding: '12px 16px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          },
          success: {
            iconTheme: {
              primary: '#18181b',
              secondary: '#ffffff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#ffffff',
            },
          },
        }}
      />
      
      <div className="min-h-screen bg-[#FAFAFA] font-sans">
        <JobDashboard />
      </div>
    </GoogleOAuthProvider>
  );
};

export default App;