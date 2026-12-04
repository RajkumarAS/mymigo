// Book a Session Page — Cal.com / InBooked style interactive booking calendar
// Features: Left Session Details (no Google Meet), Monthly Calendar Grid,
// 12H time slot selection (10.30 AM - 11.30 AM up to 7.30 PM),
// and seamless Customer Details Form connecting to Google Sheets.

import { PUBLIC_CONFIG } from '../config.js';
import { fetchActiveStores } from '../services/storeService.js';
import { submitBookingRequest } from '../services/bookingService.js';
import { TIME_OPTIONS } from '../components/BookingModal.js';
import {
  escapeHtml,
  getTodayIsoDate,
  formatDateIso,
  formatDateOrdinal,
  formatDateFull,
  MONTH_NAMES,
  DAY_NAMES_SHORT,
} from '../utils/dom.js';

export async function renderBookSessionPage(container, navigate, queryParams) {
  const preselectedStoreId = queryParams.get('store') || '';
  const preselectedCity = queryParams.get('city') || '';

  let activeStores = [];
  try {
    activeStores = await fetchActiveStores();
  } catch {
    activeStores = [];
  }

  const matchedStore = activeStores.find((s) => s.id === preselectedStoreId);
  const initialCity = matchedStore ? matchedStore.city : preselectedCity;

  // Calendar State
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Initialize selected date (default to today or next 3 days, like Nov 18 in screenshot)
  let selectedDate = new Date(today);
  // If today is before the 18th of current month, let's select 18th if within same month, else today
  const candidate18 = new Date(today.getFullYear(), today.getMonth(), 18);
  if (candidate18 >= today) {
    selectedDate = candidate18;
  }

  let viewYear = selectedDate.getFullYear();
  let viewMonth = selectedDate.getMonth();

  // Default selected time slot (12H format, starting at 10.30 AM - 11.30 AM)
  let selectedTime = PUBLIC_CONFIG.timeSlots[0] || '10.30 AM - 11.30 AM';
  let timeMode = 'preset'; // 'preset' | 'custom'
  let customStart = '11:00 AM';
  let customEnd = '03:00 PM';

  // Step state: 'calendar' | 'timing' | 'details'
  let currentStep = 'calendar';
  let storeSearchQuery = '';

  const render = () => {
    const isStepCalendar = currentStep === 'calendar';
    const isStepTiming = currentStep === 'timing';
    const isStepDetails = currentStep === 'details';
    const selectedDateIso = formatDateIso(selectedDate);
    const selectedDateOrdinal = formatDateOrdinal(selectedDate);
    const selectedDateFull = formatDateFull(selectedDate);

    // Compute calendar grid
    const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    // Disable navigating to past months
    const canGoPrevMonth =
      viewYear > today.getFullYear() ||
      (viewYear === today.getFullYear() && viewMonth > today.getMonth());

    container.innerHTML = `
      <div class="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-14 animate-fade-up">
        <!-- Header -->
        <div class="max-w-2xl">
          <p class="text-xs font-semibold uppercase tracking-widest text-[#CD0000]">Shopping Assistance</p>
          <h1 class="mt-2 text-3xl sm:text-5xl font-bold tracking-tight text-[#141413]">
            Book Your Shopping Session
          </h1>
          <p class="mt-3 text-base sm:text-lg text-[#57534E] leading-relaxed">
            Want to shop from a store in another city? Choose your preferred date and time slot below, and we'll connect you with the right shopping assistance.
          </p>

          ${
            matchedStore
              ? `
            <div class="mt-4 inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-[#DCD6C9] text-xs font-semibold text-[#141413] shadow-sm">
              <span class="w-2.5 h-2.5 rounded-full bg-[#CD0000]"></span>
              <span>Virtual Shopping Session for ${escapeHtml(matchedStore.name)} (${escapeHtml(matchedStore.city)})</span>
            </div>
          `
              : ''
          }
        </div>

        <!-- Confirmation Panel (Hidden until Google Sheets confirms submission) -->
        <div
          id="booking-confirmation"
          class="hidden mt-8 bg-white rounded-3xl border border-[#DCD6C9] p-8 sm:p-12 text-center shadow-xl"
        >
          <div class="w-16 h-16 mx-auto rounded-full bg-red-50 text-[#CD0000] flex items-center justify-center mb-6">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-[#141413]">
            Booking Request Received
          </h2>
          <p class="mt-3 text-base text-[#57534E] max-w-md mx-auto leading-relaxed">
            Thank you. Your Shopmates request has been received. Our team will contact you shortly.
          </p>

          <div class="mt-6 inline-flex flex-wrap items-center justify-center gap-3 px-5 py-2.5 rounded-2xl bg-[#EFEDE6] border border-[#DCD6C9] text-xs sm:text-sm font-semibold text-[#141413]">
            <span>Reference ID: <strong id="confirmed-booking-id" class="text-[#CD0000]"></strong></span>
            <span class="text-[#A8A29E]">•</span>
            <span id="confirmed-booking-slot" class="text-[#57534E]"></span>
          </div>

          <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              id="book-another-btn"
              class="inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] transition-colors shadow-sm"
            >
              Submit Another Request
            </button>
            <a
              href="#/stores"
              data-book-nav="/stores"
              class="inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-semibold border border-[#DCD6C9] bg-white text-[#CD0000] hover:bg-[#EFEDE6] transition-colors"
            >
              Explore Stores
            </a>
          </div>
        </div>

        <!-- Main Cal.com / InBooked Style Card -->
        <div id="booking-widget-card" class="mt-8 rounded-[28px] bg-[#121214] border border-[#27272A] text-white shadow-2xl overflow-hidden transition-all">
          
          <!-- STEP 1: Calendar Only View -->
          <div id="view-calendar-step" class="${isStepCalendar ? 'block' : 'hidden'}">
            <div class="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#27272A]">
              
              <!-- Left Column: Session Details -->
              <div class="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-2xl bg-[#27272A] text-white flex items-center justify-center text-sm font-bold border border-[#3F3F46]">
                      ${matchedStore ? escapeHtml(matchedStore.name.slice(0, 1)) : 'S'}
                    </div>
                    <div>
                      <p class="text-xs uppercase tracking-wider text-[#A1A1AA] font-medium">
                        ${matchedStore ? escapeHtml(matchedStore.name) : 'Shopmates'}
                      </p>
                      <h2 class="text-lg sm:text-xl font-bold tracking-tight text-white leading-tight">
                        Self Booked Shopping Session
                      </h2>
                    </div>
                  </div>

                  <!-- Requires Confirmation Badge -->
                  <div class="mt-5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18181B] border border-[#27272A] text-xs font-medium text-[#D4D4D8]">
                    <svg class="w-3.5 h-3.5 text-red-400" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Requires confirmation</span>
                  </div>

                  <!-- Session Metadata Rows -->
                  <div class="mt-6 space-y-3.5 text-sm text-[#A1A1AA]">
                    <div class="flex items-center gap-2.5">
                      <svg class="w-4 h-4 text-[#71717A] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                      </svg>
                      <span>60m session</span>
                    </div>

                    <div class="flex items-center gap-2.5 text-[#E4E4E7]">
                      <div class="w-5 h-5 rounded-md bg-[#CD0000] flex items-center justify-center shrink-0">
                        <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                      </div>
                      <span>Shopping Assistance (Live In-Store)</span>
                    </div>

                    <div class="flex items-center gap-2.5">
                      <svg class="w-4 h-4 text-[#71717A] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="2" y1="12" x2="22" y2="12"></line>
                        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"></path>
                      </svg>
                      <span>Asia/Kolkata (IST)</span>
                    </div>
                  </div>
                </div>

                <!-- Step 1 Summary -->
                <div class="mt-8 pt-6 border-t border-[#27272A]/80">
                  <div class="grid grid-cols-3 gap-1.5 mb-3 text-[10px] font-bold uppercase tracking-wider text-center">
                    <div class="py-1.5 rounded-lg bg-[#CD0000] text-white">1. Date</div>
                    <div class="py-1.5 rounded-lg bg-[#18181B] text-[#71717A]">2. Time</div>
                    <div class="py-1.5 rounded-lg bg-[#18181B] text-[#71717A]">3. Details</div>
                  </div>
                  <p class="text-xs uppercase tracking-wider text-[#71717A] font-semibold mb-2">Selected Date</p>
                  <div class="p-3.5 rounded-2xl bg-[#18181B] border border-[#27272A]">
                    <p class="text-sm font-semibold text-white">${escapeHtml(selectedDateFull)}</p>
                  </div>

                  <button
                    type="button"
                    id="btn-goto-timing-left"
                    class="mt-4 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] transition-colors shadow-lg shadow-black/25 cursor-pointer"
                  >
                    <span>Next: Select Timing</span>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Right Main Column: Calendar Month View Only -->
              <div class="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p class="text-xs font-bold uppercase tracking-wider text-[#CD0000] mb-1">Step 1 of 3 • Pick a Date</p>
                  <!-- Month Header & Navigation -->
                  <div class="flex items-center justify-between mb-6">
                    <h3 class="text-base sm:text-lg font-bold text-white tracking-tight">
                      ${MONTH_NAMES[viewMonth]} ${viewYear}
                    </h3>
                    <div class="flex items-center gap-1">
                      <button
                        type="button"
                        id="cal-prev-month"
                        aria-label="Previous month"
                        ${!canGoPrevMonth ? 'disabled' : ''}
                        class="p-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#27272A] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        id="cal-next-month"
                        aria-label="Next month"
                        class="p-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- Weekday Headers -->
                  <div class="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold tracking-wider uppercase text-[#71717A] mb-2">
                    ${DAY_NAMES_SHORT.map((day) => `<div>${day}</div>`).join('')}
                  </div>

                  <!-- Calendar Days Grid -->
                  <div class="grid grid-cols-7 gap-1.5 text-center">
                    ${(() => {
                      let cells = '';
                      for (let i = 0; i < firstDayIndex; i++) {
                        const prevDay = daysInPrevMonth - firstDayIndex + i + 1;
                        cells += `<div class="h-11 sm:h-12 flex items-center justify-center text-xs text-[#3F3F46] select-none">${prevDay}</div>`;
                      }

                      for (let day = 1; day <= daysInMonth; day++) {
                        const cellDate = new Date(viewYear, viewMonth, day);
                        cellDate.setHours(0, 0, 0, 0);
                        const isPast = cellDate < today;
                        const isSelected = cellDate.getTime() === selectedDate.getTime();
                        const isCurrentDay = cellDate.getTime() === today.getTime();

                        if (isPast) {
                          cells += `
                            <div class="h-11 sm:h-12 flex items-center justify-center text-xs text-[#3F3F46] select-none cursor-not-allowed">
                              ${day}
                            </div>
                          `;
                        } else {
                          cells += `
                            <button
                              type="button"
                              data-cal-day="${day}"
                              class="h-11 sm:h-12 rounded-xl flex flex-col items-center justify-center text-xs sm:text-sm font-medium transition-all relative cursor-pointer ${
                                isSelected
                                  ? 'bg-[#CD0000] text-white font-bold shadow-lg shadow-black/30 ring-2 ring-[#CD0000]'
                                  : 'text-[#E4E4E7] hover:bg-[#27272A] hover:text-white'
                              }"
                            >
                              <span>${day}</span>
                              ${
                                !isSelected
                                  ? `<span class="w-1 h-1 rounded-full ${isCurrentDay ? 'bg-[#EFEDE6]' : 'bg-[#52525B]'} mt-0.5"></span>`
                                  : '<span class="w-1 h-1 rounded-full bg-white mt-0.5"></span>'
                              }
                            </button>
                          `;
                        }
                      }
                      return cells;
                    })()}
                  </div>
                </div>

                <div class="mt-6 pt-5 border-t border-[#27272A] flex items-center justify-between gap-4">
                  <div class="text-xs sm:text-sm text-[#A1A1AA]">
                    Date: <span class="font-semibold text-white">${escapeHtml(selectedDateFull)}</span>
                  </div>
                  <button
                    type="button"
                    id="btn-goto-timing-right"
                    class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] transition-colors shadow-lg cursor-pointer shrink-0"
                  >
                    <span>Next: Timing</span>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- STEP 2: Timing Selection View -->
          <div id="view-timing-step" class="${isStepTiming ? 'block' : 'hidden'} p-6 sm:p-10">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#27272A]">
              <div>
                <button
                  type="button"
                  id="btn-back-to-calendar-from-timing"
                  class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>Change Date</span>
                </button>
                <p class="mt-2 text-xs font-bold uppercase tracking-wider text-[#CD0000]">Step 2 of 3 • Pick Session Timing</p>
                <h2 class="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Choose Timing for ${escapeHtml(selectedDateOrdinal)}
                </h2>
              </div>

              <div class="flex items-center gap-2">
                <span class="px-3 py-1 rounded-lg bg-[#18181B] border border-[#27272A] text-xs font-semibold text-[#A1A1AA]">
                  12h format • IST
                </span>
              </div>
            </div>

            <div class="mt-6 max-w-2xl">
              <!-- Mode Switcher Tabs: Preset Slots vs Custom Time Range -->
              <div class="grid grid-cols-2 p-1 rounded-xl bg-[#18181B] border border-[#27272A] mb-5 text-xs sm:text-sm font-semibold">
                <button
                  type="button"
                  id="page-mode-preset"
                  class="py-2 px-3 rounded-lg text-center transition-all cursor-pointer ${
                    timeMode === 'preset'
                      ? 'bg-[#CD0000] text-white shadow-xs'
                      : 'text-[#A1A1AA] hover:text-white'
                  }"
                >
                  Preset Slots
                </button>
                <button
                  type="button"
                  id="page-mode-custom"
                  class="py-2 px-3 rounded-lg text-center transition-all cursor-pointer ${
                    timeMode === 'custom'
                      ? 'bg-[#CD0000] text-white shadow-xs'
                      : 'text-[#A1A1AA] hover:text-white'
                  }"
                >
                  Custom Time
                </button>
              </div>

              ${
                timeMode === 'preset'
                  ? `
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                  ${PUBLIC_CONFIG.timeSlots
                    .map((slot) => {
                      const isSlotSelected = selectedTime === slot;
                      return `
                      <button
                        type="button"
                        data-slot-btn="${escapeHtml(slot)}"
                        class="w-full py-3 px-4 rounded-xl border text-xs sm:text-sm text-center font-medium transition-all cursor-pointer ${
                          isSlotSelected
                            ? 'border-[#CD0000] bg-[#CD0000] text-white font-semibold ring-2 ring-[#CD0000]'
                            : 'border-[#27272A] bg-[#18181B] text-[#D4D4D8] hover:border-[#CD0000] hover:bg-[#202025] hover:text-white'
                        }"
                      >
                        ${escapeHtml(slot)}
                      </button>
                    `;
                    })
                    .join('')}
                </div>
              `
                  : `
                <div class="space-y-4 p-5 rounded-2xl bg-[#18181B] border border-[#27272A]">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label for="page-custom-start" class="block text-[11px] font-bold uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                        Start Session
                      </label>
                      <select
                        id="page-custom-start"
                        class="w-full px-3 py-2.5 rounded-xl bg-[#27272A] border border-[#3F3F46] text-xs sm:text-sm text-white focus:border-[#CD0000] outline-none cursor-pointer"
                      >
                        ${TIME_OPTIONS.map((t) => `<option value="${t}" ${customStart === t ? 'selected' : ''}>${t}</option>`).join('')}
                      </select>
                    </div>

                    <div>
                      <label for="page-custom-end" class="block text-[11px] font-bold uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                        End Session
                      </label>
                      <select
                        id="page-custom-end"
                        class="w-full px-3 py-2.5 rounded-xl bg-[#27272A] border border-[#3F3F46] text-xs sm:text-sm text-white focus:border-[#CD0000] outline-none cursor-pointer"
                      >
                        ${TIME_OPTIONS.map((t) => `<option value="${t}" ${customEnd === t ? 'selected' : ''}>${t}</option>`).join('')}
                      </select>
                    </div>
                  </div>

                  <div class="p-3.5 rounded-xl bg-[#CD0000]/20 border border-[#CD0000]/40 text-xs text-red-200">
                    <p class="font-medium">Selected Session:</p>
                    <p class="text-sm font-bold text-white mt-0.5">${escapeHtml(selectedTime)}</p>
                  </div>
                </div>
              `
              }

              <div class="mt-8 pt-6 border-t border-[#27272A] flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  id="btn-timing-back-cal"
                  class="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl text-sm font-semibold border border-[#27272A] text-[#A1A1AA] hover:text-white hover:bg-[#18181B] transition-colors cursor-pointer"
                >
                  &larr; Back to Calendar
                </button>
                <button
                  type="button"
                  id="btn-goto-details-right"
                  class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-sm font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] transition-colors shadow-lg shadow-black/25 cursor-pointer"
                >
                  <span>Next: Enter Details</span>
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- STEP 3: Customer Details Form View -->
          <div id="view-details-step" class="${isStepDetails ? 'block' : 'hidden'} p-6 sm:p-10">
            <!-- Back & Summary Header -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#27272A]">
              <div>
                <div class="flex items-center gap-4">
                  <button
                    type="button"
                    id="btn-back-to-timing"
                    class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    <span>Change Timing</span>
                  </button>
                  <button
                    type="button"
                    id="btn-back-to-calendar"
                    class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#71717A] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Change Date</span>
                  </button>
                </div>
                <p class="mt-2 text-xs font-bold uppercase tracking-wider text-[#CD0000]">Step 3 of 3</p>
                <h2 class="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Enter Your Details
                </h2>
              </div>

              <!-- Selected Slot Badge -->
              <div class="px-4 py-2.5 rounded-2xl bg-[#18181B] border border-[#27272A] flex items-center gap-2.5 text-xs sm:text-sm">
                <span class="w-2.5 h-2.5 rounded-full bg-[#CD0000] shrink-0 ring-2 ring-white/20"></span>
                <span class="font-semibold text-white">${escapeHtml(selectedDateOrdinal)}</span>
                <span class="text-[#71717A]">•</span>
                <span class="px-2 py-0.5 rounded-md bg-[#CD0000] text-white font-semibold text-xs">${escapeHtml(selectedTime)}</span>
              </div>
            </div>

            <!-- Booking Form -->
            <form id="booking-form" novalidate class="mt-6 space-y-6">
              <div id="booking-error-banner" class="hidden rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-sm text-rose-200">
                <p class="font-semibold" id="booking-error-title">Unable to submit booking</p>
                <p class="mt-1 text-xs text-rose-300" id="booking-error-message"></p>
              </div>

              <!-- Hidden Preferred Date & Time inputs bound from Step 1 -->
              <input type="hidden" name="preferredDate" value="${escapeHtml(selectedDateIso)}" />
              <input type="hidden" name="preferredTime" value="${escapeHtml(selectedTime)}" />

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <!-- Customer Name -->
                <div>
                  <label for="customerName" class="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-2">
                    Customer Name <span class="text-[#CD0000]">*</span>
                  </label>
                  <input
                    id="customerName"
                    name="customerName"
                    type="text"
                    required
                    autocomplete="name"
                    placeholder="e.g., Meera Sundaram"
                    class="w-full px-4 py-3 rounded-xl border border-[#27272A] bg-[#18181B] text-sm text-white placeholder:text-[#52525B] focus:border-[#CD0000] focus:ring-1 focus:ring-[#CD0000]"
                  />
                </div>

                <!-- WhatsApp Number (Required) -->
                <div>
                  <label for="whatsappNumber" class="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-2">
                    WhatsApp Number <span class="text-[#CD0000]">*</span>
                  </label>
                  <input
                    id="whatsappNumber"
                    name="whatsappNumber"
                    type="tel"
                    required
                    autocomplete="tel"
                    placeholder="e.g., +91 98765 43210"
                    class="w-full px-4 py-3 rounded-xl border border-[#27272A] bg-[#18181B] text-sm text-white placeholder:text-[#52525B] focus:border-[#CD0000] focus:ring-1 focus:ring-[#CD0000]"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <!-- City (Dropdown) -->
                <div>
                  <label for="city" class="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-2">
                    City <span class="text-[#CD0000]">*</span>
                  </label>
                  <select
                    id="city"
                    name="city"
                    required
                    class="w-full px-4 py-3 rounded-xl border border-[#27272A] bg-[#18181B] text-sm text-white focus:border-[#CD0000] focus:ring-1 focus:ring-[#CD0000]"
                  >
                    <option value="">Select a city</option>
                    ${PUBLIC_CONFIG.cities
                      .map(
                        (city) => `
                        <option value="${escapeHtml(city)}" ${initialCity === city ? 'selected' : ''}>
                          ${escapeHtml(city)}
                        </option>
                      `
                      )
                      .join('')}
                  </select>
                </div>

                <!-- Store (Search + Dropdown) -->
                <div>
                  <label for="store" class="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-2">
                    Store <span class="text-[#CD0000]">*</span>
                  </label>
                  <input
                    id="page-store-search"
                    type="search"
                    value="${escapeHtml(storeSearchQuery)}"
                    placeholder="Search store by name, category, or city..."
                    class="w-full mb-2 px-3.5 py-2 rounded-xl border border-[#27272A] bg-[#0F0F11] text-xs sm:text-sm text-white placeholder:text-[#52525B] focus:border-[#CD0000] focus:ring-1 focus:ring-[#CD0000] outline-none"
                  />
                  <select
                    id="store"
                    name="store"
                    required
                    class="w-full px-4 py-3 rounded-xl border border-[#27272A] bg-[#18181B] text-sm text-white focus:border-[#CD0000] focus:ring-1 focus:ring-[#CD0000]"
                  >
                    <option value="">Select a store</option>
                  </select>
                </div>
              </div>

              <!-- What are you looking for? -->
              <div>
                <label for="requirement" class="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-2">
                  What are you looking for? <span class="text-[#CD0000]">*</span>
                </label>
                <textarea
                  id="requirement"
                  name="requirement"
                  rows="3"
                  required
                  placeholder='e.g., "Saree for wedding", "Cotton sarees under ₹2,000", "Men&#39;s shirts"'
                  class="w-full px-4 py-3 rounded-xl border border-[#27272A] bg-[#18181B] text-sm text-white placeholder:text-[#52525B] focus:border-[#CD0000] focus:ring-1 focus:ring-[#CD0000]"
                ></textarea>
              </div>

              <!-- Special Request / Message (Optional) -->
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label for="additionalNotes" class="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Special Requests / Message
                  </label>
                  <span class="text-[10px] font-normal text-[#A1A1AA] bg-[#18181B] px-2.5 py-1 rounded-full border border-[#27272A]">Optional</span>
                </div>
                <textarea
                  id="additionalNotes"
                  name="additionalNotes"
                  rows="3"
                  placeholder="Type any message, specific store requests, budget, or preferred fabrics..."
                  class="w-full px-4 py-3 rounded-xl border border-[#27272A] bg-[#18181B] text-sm text-white placeholder:text-[#52525B] focus:border-[#CD0000] focus:ring-1 focus:ring-[#CD0000]"
                ></textarea>
              </div>

              <!-- Submit Buttons -->
              <div class="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="submit"
                  id="submit-booking-btn"
                  class="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-200 shadow-lg shadow-black/25"
                >
                  Submit Booking Request
                </button>
                <button
                  type="button"
                  id="btn-cancel-to-calendar"
                  class="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-semibold border border-[#27272A] text-[#A1A1AA] hover:text-white hover:bg-[#18181B] transition-colors"
                >
                  Back
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    `;

    attachEventHandlers();
  };

  const attachEventHandlers = () => {
    // Month navigation
    container.querySelector('#cal-prev-month')?.addEventListener('click', () => {
      if (viewMonth === 0) {
        viewMonth = 11;
        viewYear--;
      } else {
        viewMonth--;
      }
      render();
    });

    container.querySelector('#cal-next-month')?.addEventListener('click', () => {
      if (viewMonth === 11) {
        viewMonth = 0;
        viewYear++;
      } else {
        viewMonth++;
      }
      render();
    });

    // Day selection
    container.querySelectorAll('[data-cal-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = parseInt(btn.getAttribute('data-cal-day'), 10);
        selectedDate = new Date(viewYear, viewMonth, d);
        render();
      });
    });

    // Time Mode Switcher & Custom Range Handlers
    container.querySelector('#page-mode-preset')?.addEventListener('click', () => {
      timeMode = 'preset';
      if (!PUBLIC_CONFIG.timeSlots.includes(selectedTime)) {
        selectedTime = PUBLIC_CONFIG.timeSlots[0] || '10.30 AM - 11.30 AM';
      }
      render();
    });

    container.querySelector('#page-mode-custom')?.addEventListener('click', () => {
      timeMode = 'custom';
      selectedTime = `${customStart} - ${customEnd}`;
      render();
    });

    container.querySelector('#page-custom-start')?.addEventListener('change', (e) => {
      customStart = e.target.value;
      selectedTime = `${customStart} - ${customEnd}`;
      render();
    });

    container.querySelector('#page-custom-end')?.addEventListener('change', (e) => {
      customEnd = e.target.value;
      selectedTime = `${customStart} - ${customEnd}`;
      render();
    });

    // Slot selection
    container.querySelectorAll('[data-slot-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTime = btn.getAttribute('data-slot-btn');
        render();
      });
    });

    // Step navigation: Go to Timing
    const goToTiming = () => {
      currentStep = 'timing';
      render();
      window.scrollTo({ top: container.offsetTop - 20, behavior: 'smooth' });
    };

    container.querySelector('#btn-goto-timing-left')?.addEventListener('click', goToTiming);
    container.querySelector('#btn-goto-timing-right')?.addEventListener('click', goToTiming);

    // Step navigation: Go to Details
    const goToDetails = () => {
      currentStep = 'details';
      render();
      window.scrollTo({ top: container.offsetTop - 20, behavior: 'smooth' });
    };

    container.querySelector('#btn-goto-details-right')?.addEventListener('click', goToDetails);

    // Step navigation: Back to Timing
    container.querySelector('#btn-back-to-timing')?.addEventListener('click', goToTiming);

    // Step navigation: Back to Calendar
    const backToCalendar = () => {
      currentStep = 'calendar';
      render();
    };

    container.querySelector('#btn-back-to-calendar-from-timing')?.addEventListener('click', backToCalendar);
    container.querySelector('#btn-timing-back-cal')?.addEventListener('click', backToCalendar);
    container.querySelector('#btn-back-to-calendar')?.addEventListener('click', backToCalendar);
    container.querySelector('#btn-cancel-to-calendar')?.addEventListener('click', goToTiming);

    // Form elements & store population
    const form = container.querySelector('#booking-form');
    const citySelect = container.querySelector('#city');
    const storeSearchInput = container.querySelector('#page-store-search');
    const storeSelect = container.querySelector('#store');
    const errorBanner = container.querySelector('#booking-error-banner');
    const errorTitle = container.querySelector('#booking-error-title');
    const errorMsg = container.querySelector('#booking-error-message');
    const submitBtn = container.querySelector('#submit-booking-btn');

    const populateStoresDropdown = (cityFilter, selectedStoreNameOrId = '', searchQuery = '') => {
      if (!storeSelect) return;
      const q = String(searchQuery || '').trim().toLowerCase();
      let storesToShow = cityFilter
        ? activeStores.filter((s) => s.city === cityFilter)
        : activeStores;

      if (q) {
        const cityMatches = storesToShow.filter((s) =>
          `${s.name || ''} ${s.city || ''} ${s.category || ''} ${s.id || ''}`.toLowerCase().includes(q)
        );
        storesToShow = cityMatches.length > 0
          ? cityMatches
          : activeStores.filter((s) =>
              `${s.name || ''} ${s.city || ''} ${s.category || ''} ${s.id || ''}`.toLowerCase().includes(q)
            );
      }

      storeSelect.innerHTML = '<option value="">Select a store</option>';

      if (storesToShow.length === 0) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = q
          ? `No stores match "${searchQuery.trim()}"`
          : `No active stores listed in ${cityFilter} yet`;
        opt.disabled = true;
        storeSelect.appendChild(opt);
        return;
      }

      storesToShow.forEach((store) => {
        const opt = document.createElement('option');
        opt.value = store.name;
        opt.textContent = (cityFilter && !q) ? store.name : `${store.name} (${store.city})`;
        if (
          selectedStoreNameOrId &&
          (store.id === selectedStoreNameOrId || store.name === selectedStoreNameOrId)
        ) {
          opt.selected = true;
        }
        storeSelect.appendChild(opt);
      });
    };

    if (citySelect) {
      populateStoresDropdown(citySelect.value || initialCity, matchedStore ? matchedStore.id : '', storeSearchQuery);
      citySelect.addEventListener('change', () => {
        populateStoresDropdown(citySelect.value, '', storeSearchQuery);
      });
    }

    if (storeSearchInput) {
      storeSearchInput.addEventListener('input', (e) => {
        storeSearchQuery = e.target.value;
        populateStoresDropdown(citySelect ? citySelect.value : '', storeSelect ? storeSelect.value : '', storeSearchQuery);
      });
    }

    const showError = (title, message) => {
      if (!errorBanner) return;
      errorTitle.textContent = title;
      errorMsg.textContent = message;
      errorBanner.classList.remove('hidden');
      errorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    const hideError = () => {
      errorBanner?.classList.add('hidden');
    };

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError();

        const whatsapp = form.whatsappNumber.value.trim();
        const payload = {
          customerName: form.customerName.value.trim(),
          whatsappNumber: whatsapp,
          mobileNumber: whatsapp,
          email: '',
          city: form.city.value.trim(),
          store: form.store.value.trim(),
          requirement: form.requirement.value.trim(),
          preferredDate: form.preferredDate.value.trim(),
          preferredTime: form.preferredTime.value.trim(),
          additionalNotes: form.additionalNotes ? form.additionalNotes.value.trim() : '',
        };

        if (!payload.customerName) {
          showError('Missing required field', 'Please enter your Customer Name.');
          form.customerName.focus();
          return;
        }
        if (!whatsapp) {
          showError('Missing required field', 'Please enter your WhatsApp Number.');
          form.whatsappNumber.focus();
          return;
        }
        const digits = whatsapp.replace(/\D/g, '');
        if (digits.length < 8 || digits.length > 15) {
          showError('Invalid WhatsApp Number', 'Please enter a valid WhatsApp Number (8–15 digits).');
          form.whatsappNumber.focus();
          return;
        }
        if (!payload.city) {
          showError('Missing required field', 'Please select a City.');
          form.city.focus();
          return;
        }
        if (!payload.store) {
          showError('Missing required field', 'Please select a Store.');
          form.store.focus();
          return;
        }
        if (!payload.requirement) {
          showError('Missing required field', 'Please tell us what you are looking for.');
          form.requirement.focus();
          return;
        }
        if (!payload.preferredDate) {
          showError('Missing preferred date', 'Please pick a date from the calendar.');
          return;
        }
        if (!payload.preferredTime) {
          showError('Missing preferred time', 'Please pick a 12H time slot.');
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting Request...';

        try {
          const result = await submitBookingRequest(payload);
          form.reset();
          const widgetCard = container.querySelector('#booking-widget-card');
          const confirmationEl = container.querySelector('#booking-confirmation');
          const confirmedIdEl = container.querySelector('#confirmed-booking-id');
          const confirmedSlotEl = container.querySelector('#confirmed-booking-slot');

          if (widgetCard) widgetCard.classList.add('hidden');
          if (confirmedIdEl) confirmedIdEl.textContent = result.bookingId;
          if (confirmedSlotEl) {
            confirmedSlotEl.textContent = `${formatDateOrdinal(selectedDate)} at ${selectedTime}`;
          }
          if (confirmationEl) {
            confirmationEl.classList.remove('hidden');
            confirmationEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        } catch (err) {
          if (err.code === 'GOOGLE_SHEETS_NOT_CONFIGURED') {
            showError(
              'Google Sheets Integration Not Connected Yet',
              'Your booking was not saved because Google Sheets credentials are not configured on the server yet. Please configure GOOGLE_APPS_SCRIPT_URL or Google Service Account settings in .env to enable live booking storage.'
            );
          } else {
            showError('Booking Not Saved', err.message);
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Booking Request';
        }
      });
    }

    container.querySelector('#book-another-btn')?.addEventListener('click', () => {
      container.querySelector('#booking-confirmation')?.classList.add('hidden');
      container.querySelector('#booking-widget-card')?.classList.remove('hidden');
      currentStep = 'calendar';
      render();
    });

    container.querySelectorAll('[data-book-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(el.getAttribute('data-book-nav'));
      });
    });
  };

  render();
}
