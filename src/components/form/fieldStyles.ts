// Matches the text inputs on the Create Account form, plus a hover state
export const triggerClass = (open: boolean) =>
  `w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm text-start text-gray-800 bg-white outline-none transition-all duration-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 ${
    open ? 'border-teal-500 ring-2 ring-teal-100' : 'border-gray-200 hover:border-teal-300'
  }`;

export const popupClass = 'absolute start-0 top-full z-20 mt-2 rounded-xl border border-gray-200 bg-white shadow-lg';
