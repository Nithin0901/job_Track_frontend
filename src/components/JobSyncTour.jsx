import React, { useEffect } from 'react';
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

const JobSyncTour = ({ shouldRun }) => {
  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenJobSyncTour');

    if (shouldRun && !hasSeenTour) {
      const driverObj = driver({
        showProgress: true,
        animate: true,
        allowClose: false,
        popoverClass: 'driverjs-theme', // Use custom class from CSS
        doneBtnText: 'Finish',
        nextBtnText: 'Next',
        prevBtnText: 'Back',
        steps: [
          { 
            element: '#add-job-btn', 
            popover: { 
              title: '1. Add New Job', 
              description: 'Start here! Click to track a new application, upload your resume, and set the initial status.', 
              side: "bottom", align: 'end'
            } 
          },
          { 
            element: '#search-bar', 
            popover: { 
              title: '2. Search & Filter', 
              description: 'Quickly find applications by company name or role.', 
              side: "bottom" 
            } 
          },
          { 
            element: '#filter-sidebar', 
            popover: { 
              title: '3. Pipeline Status', 
              description: 'Filter jobs by stage (Applied -> Offer). Click any card to view full details.', 
              side: "right" 
            } 
          },
          { 
            element: '#profile-section', 
            popover: { 
              title: '4. Your Profile', 
              description: 'Manage your account settings and sign out.', 
              side: "left" 
            } 
          },
          {
            element: '#job-detail-view', 
            popover: {
              title: '5. Workspace',
              description: 'This is where the magic happens. View descriptions, add notes, and start AI Interview Prep.',
              side: "left", align: 'start'
            }
          }
        ],
        onDestroyStarted: () => {
          if (!driverObj.hasNextStep() || confirm("Skip the tour?")) {
            driverObj.destroy();
            localStorage.setItem('hasSeenJobSyncTour', 'true');
          }
        },
      });

      const timer = setTimeout(() => driverObj.drive(), 1500);
      return () => clearTimeout(timer);
    }
  }, [shouldRun]);

  return null;
};

export default JobSyncTour;