import React, { useState } from "react";


export default function Skills() {
  const [isVideoPopupOpen, setIsVideoPopupOpen] = useState(false);



  return (
    <>
      <style>{`
      @media (min-width: 1000px) and (max-width: 1739px) {
        .skills-section {
          justify-content: center !important;
        }
        .skills-right-section {
          width: 100% !important;
          max-width: 800px !important;
          text-align: center !important;
        }
        .skills-logo-container {
          justify-content: center !important;
        }
        .skills-buttons-container {
          justify-content: center !important;
        }
        .skills-description {
          margin-left: auto !important;
          margin-right: auto !important;
        }
      }
    `}</style>
      <section className={`skills-section min-h-screen bg-gradient-to-br from-emerald-400 via-emerald-350 to-emerald-500 flex flex-col lg:flex-row items-center justify-between min-[1740px]:justify-between px-4 sm:px-6 md:px-8 lg:px-12 xl:px-20 py-12 sm:py-16 gap-8 lg:gap-12 ${isVideoPopupOpen ? 'hidden' : ''}`}>


        <div className="hidden min-[1740px]:block w-full lg:w-1/2 flex items-center justify-center relative">

          <div className="relative w-full max-w-md sm:max-w-lg md:max-w-xl h-auto">


            <div className="relative h-80 sm:h-96 md:h-[420px] md:w-[680px] flex items-center justify-center">
              <img
                src="/myProduct (2).gif"
                alt="Employee Tracker preview"
                className="h-full w-auto rounded-2xl sm:rounded-3xl shadow-lg sm:shadow-2xl object-cover transform hover:scale-105 transition-transform duration-500"
              />
            </div>


          </div>
        </div>


        <div className="skills-right-section w-full lg:w-1/2 min-[1740px]:lg:w-1/2 text-center min-[1740px]:lg:text-left">


          <div className="skills-logo-container flex items-center gap-2 mb-3 sm:mb-4 justify-center min-[1740px]:lg:justify-start">

            <span className="text-gray-900 font-semibold text-base sm:text-lg">Product to launch</span>
          </div>



          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 mb-4 sm:mb-6 leading-tight">
            Employee Tracker
          </h1>


          <p className="skills-description text-gray-800 text-sm sm:text-base md:text-lg leading-relaxed mb-6 sm:mb-8 max-w-xl mx-auto lg:mx-0 min-[1740px]:lg:mx-0">
            This App Includes real time tracking of employee activities, attendance monitoring, and productivity analysis to help businesses optimize their workforce management.
          </p>


          <div className="skills-buttons-container flex items-center gap-3 sm:gap-4 justify-center min-[1740px]:lg:justify-start flex-wrap">
            <button

              className="group inline-flex items-center gap-2 sm:gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-yellow-300 hover:bg-yellow-400 text-gray-900 font-bold text-sm sm:text-base rounded-full transform hover:scale-110 active:scale-95 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <span>Early Avail</span>
              <span className="transform group-hover:translate-x-1 transition-transform duration-300">→</span>
            </button>

            <button
              onClick={() => setIsVideoPopupOpen(true)}
              className="group inline-flex items-center gap-2 sm:gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-gray-900 hover:bg-gray-800 text-white font-bold text-sm sm:text-base rounded-full transform hover:scale-110 active:scale-95 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <span>Preview</span>
              <span className="transform group-hover:translate-x-1 transition-transform duration-300">▶</span>
            </button>
          </div>

        </div>
      </section>


      {isVideoPopupOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 p-4"
          onClick={() => setIsVideoPopupOpen(false)}
        >
          <div
            className="relative w-full max-w-6xl max-h-[90vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              onClick={() => setIsVideoPopupOpen(false)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 text-4xl font-bold transition-colors duration-300 z-10"
              aria-label="Close video"
            >
              ×
            </button>


            <div className="relative w-full h-auto rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="/myProduct (2).gif"
                alt="Employee Tracker preview"
                className="w-full h-auto rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
