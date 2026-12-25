// Admin Page — Shopify-Style Dashboard for Home Banner, Featured Stores, Store Finds (Cloudinary Upload + Live Search), Users & Sellers

import { fetchHomepageConfig, saveHomepageConfig, resetHomepageConfig, DEFAULT_HOMEPAGE_CONFIG } from '../services/homepageService.js';
import { fetchActiveStores } from '../services/storeService.js';
import { fetchVideos } from '../services/videoService.js';
import { uploadMediaFile } from '../services/profileService.js';
import { INSTAGRAM_VIDEOS } from '../data/instagramVideos.js';
import { renderStoreBadge } from '../components/StoreCard.js';
import { createAdminUsersTab } from '../components/AdminUsersTab.js';
import { createAdminSellersTab } from '../components/AdminSellersTab.js';
import { escapeHtml } from '../utils/dom.js';

export async function renderAdminPage(container, navigate) {
  container.innerHTML = `
    <div class="animate-fade-up min-h-[calc(100vh-76px)] bg-[#F1F1F1] text-[#141413] flex flex-col lg:flex-row">
      <!-- Shopify-Style Dark Left Sidebar -->
      <aside class="w-full lg:w-64 bg-[#1A1A1A] text-[#E3E3E3] border-b lg:border-b-0 lg:border-r border-[#2E2E2E] shrink-0 flex flex-col">
        <!-- Brand Header -->
        <div class="px-4 py-4 flex items-center justify-between border-b border-[#2A2A2A]">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-[#CD0000] text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
              S
            </div>
            <div class="min-w-0">
              <p class="text-sm font-bold text-white truncate leading-tight">Shopmates</p>
              <p class="text-[11px] text-[#9A9A9A] truncate">Admin Console</p>
            </div>
          </div>
          <span class="px-2 py-0.5 rounded-md bg-[#2A2A2A] text-[10px] font-semibold text-[#D4D4D4]">LIVE</span>
        </div>

        <!-- Sidebar Search -->
        <div class="p-3 border-b border-[#2A2A2A]">
          <div class="relative">
            <svg class="w-4 h-4 text-[#8A8A8A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="M21 21l-4.35-4.35"></path>
            </svg>
            <input
              type="search"
              id="admin-sidebar-search"
              placeholder="Search sections..."
              class="w-full pl-9 pr-10 py-2 rounded-xl bg-[#2A2A2A] border border-[#383838] text-xs text-white placeholder:text-[#8A8A8A] focus:outline-none focus:border-[#CD0000]"
            />
            <span class="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[#1A1A1A] text-[10px] text-[#8A8A8A] font-mono">⌘K</span>
          </div>
        </div>

        <!-- Sidebar Navigation -->
        <nav class="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1" aria-label="Admin Navigation">
          <button
            type="button"
            id="admin-tab-btn-home"
            data-home-filter="all"
            class="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#303030] text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <span class="inline-flex items-center gap-2.5">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              <span>Homepage All</span>
            </span>
          </button>

          <button
            type="button"
            data-home-filter="banner"
            class="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#B5B5B5] hover:text-white hover:bg-[#262626] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span class="inline-flex items-center gap-2.5">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              <span>Hero Banner (2 Slides)</span>
            </span>
          </button>

          <button
            type="button"
            data-home-filter="stores"
            class="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#B5B5B5] hover:text-white hover:bg-[#262626] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span class="inline-flex items-center gap-2.5">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"></path>
                <line x1="7" y1="7" x2="7.01" y2="7"></line>
              </svg>
              <span>Featured Stores</span>
            </span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2A2A2A] text-[#D4D4D4]">3</span>
          </button>

          <button
            type="button"
            data-home-filter="videos"
            class="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#B5B5B5] hover:text-white hover:bg-[#262626] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span class="inline-flex items-center gap-2.5">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <polygon points="23 7 16 12 23 17 23 7"></polygon>
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
              </svg>
              <span>Store Finds (Videos)</span>
            </span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2A2A2A] text-[#D4D4D4]">4</span>
          </button>

          <button
            type="button"
            data-home-filter="catalog"
            id="admin-nav-catalog"
            class="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#B5B5B5] hover:text-white hover:bg-[#262626] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span class="inline-flex items-center gap-2.5">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              <span>Categories &amp; Budgets</span>
            </span>
          </button>

          <div class="hidden lg:block my-2 border-t border-[#2A2A2A]"></div>
          <p class="hidden lg:block px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#7A7A7A]">Accounts &amp; Stores</p>

          <button
            type="button"
            id="admin-tab-btn-users"
            class="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#B5B5B5] hover:text-white hover:bg-[#262626] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span class="inline-flex items-center gap-2.5">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 00-3-3.87"></path>
                <path d="M16 3.13a4 4 0 010 7.75"></path>
              </svg>
              <span>Customers</span>
            </span>
            <span id="admin-users-badge-count" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2A2A2A] text-white">0</span>
          </button>

          <button
            type="button"
            id="admin-tab-btn-sellers"
            class="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#B5B5B5] hover:text-white hover:bg-[#262626] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span class="inline-flex items-center gap-2.5">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M3 3h18v4H3z"></path>
                <path d="M5 7v12a2 2 0 002 2h10a2 2 0 002-2V7"></path>
              </svg>
              <span>Sellers &amp; Media</span>
            </span>
            <span id="admin-sellers-badge-count" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2A2A2A] text-white">0</span>
          </button>

          <div class="hidden lg:block mt-auto pt-4 border-t border-[#2A2A2A]">
            <button
              type="button"
              id="admin-view-home-btn"
              class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-[#D4D4D4] hover:text-white hover:bg-[#262626] transition-colors cursor-pointer"
            >
              <span class="inline-flex items-center gap-2">
                <svg class="w-4 h-4 text-[#CD0000]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <span>Online Storefront</span>
              </span>
              <span>&rarr;</span>
            </button>
          </div>
        </nav>
      </aside>

      <!-- Main Workspace -->
      <div class="flex-1 min-w-0 flex flex-col">
        <!-- Sticky Top Action Bar -->
        <header class="sticky top-0 z-20 bg-white border-b border-[#E3E3E3] px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div>
            <p class="text-[11px] font-semibold uppercase tracking-wider text-[#CD0000]" id="admin-breadcrumb">Storefront / Homepage Customizer</p>
            <h1 class="text-lg sm:text-xl font-bold tracking-tight text-[#141413]">
              Shopmates Management Dashboard
            </h1>
          </div>

          <div class="flex items-center gap-2.5 shrink-0">
            <span class="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F4F4] border border-[#E3E3E3] text-[11px] font-semibold text-[#4A4A4A]">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
              Cloudinary Upload Ready
            </span>
            <button
              type="button"
              id="admin-top-save-btn"
              class="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] active:scale-95 transition-all shadow-xs cursor-pointer"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"></path>
                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                <polyline points="7 3 7 8 15 8"></polyline>
              </svg>
              <span>Save Changes</span>
            </button>
          </div>
        </header>

        <!-- Toast Container -->
        <div id="admin-toast-area" class="fixed top-20 right-4 z-50 pointer-events-none"></div>

        <!-- Workspace Body -->
        <div class="p-4 sm:p-8 max-w-6xl w-full mx-auto pb-28">
          <!-- Loading Placeholder -->
          <div id="admin-loading" class="py-16 text-center text-sm text-[#57534E]">
            Loading dashboard configuration...
          </div>

          <!-- Tab Content 1: Homepage Customizer -->
          <div id="admin-tab-content-home">
            <!-- Quick Summary Cards -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
              <div class="bg-white rounded-2xl border border-[#E3E3E3] p-4 shadow-2xs">
                <p class="text-[11px] font-semibold text-[#616161]">Hero Banner</p>
                <p class="mt-1 text-xl font-bold text-[#141413]">2 Slides</p>
                <p class="mt-0.5 text-[11px] text-[#CD0000]">Desktop + Mobile</p>
              </div>
              <div class="bg-white rounded-2xl border border-[#E3E3E3] p-4 shadow-2xs">
                <p class="text-[11px] font-semibold text-[#616161]">Featured Stores</p>
                <p class="mt-1 text-xl font-bold text-[#141413]" id="kpi-stores-count">3 Slots</p>
                <p class="mt-0.5 text-[11px] text-[#616161]">Live Search &amp; URL</p>
              </div>
              <div class="bg-white rounded-2xl border border-[#E3E3E3] p-4 shadow-2xs">
                <p class="text-[11px] font-semibold text-[#616161]">Store Finds</p>
                <p class="mt-1 text-xl font-bold text-[#141413]" id="kpi-videos-count">4 Reels</p>
                <p class="mt-0.5 text-[11px] text-[#616161]">Video Upload / URL</p>
              </div>
              <div class="bg-white rounded-2xl border border-[#E3E3E3] p-4 shadow-2xs">
                <p class="text-[11px] font-semibold text-[#616161]">Cloud Storage</p>
                <p class="mt-1 text-xl font-bold text-[#141413]">Cloudinary</p>
                <p class="mt-0.5 text-[11px] text-emerald-700 font-medium">Images &amp; Videos</p>
              </div>
            </div>

            <form id="admin-homepage-form" class="hidden space-y-6">
              <!-- SECTION 1: LANDING BANNER (2 SLIDES) -->
              <section id="admin-section-banner" class="bg-white rounded-2xl border border-[#E3E3E3] p-5 sm:p-7 shadow-2xs">
                <div class="flex flex-wrap items-center justify-between pb-4 border-b border-[#EFEFEF] gap-2">
                  <div>
                    <span class="text-[11px] font-bold uppercase tracking-wider text-[#CD0000]">Section 1</span>
                    <h2 class="text-lg font-bold text-[#141413]">Landing Page Banner (2 Scrollable Slides)</h2>
                  </div>
                  <span class="text-xs text-[#616161]">Paste URL or upload directly to Cloudinary</span>
                </div>

                <div class="mt-5 space-y-6">
                  <!-- Slides 1 & 2 Grid -->
                  <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <!-- Slide 1 -->
                    <div class="p-4 rounded-2xl bg-[#F8F8F8] border border-[#E6E6E6] space-y-3.5">
                      <div class="flex items-center justify-between">
                        <span class="text-xs font-bold uppercase tracking-wider text-[#CD0000]">Slide 1 Media</span>
                        <span class="text-[11px] text-[#616161]">1st Banner Slide</span>
                      </div>

                      <!-- Slide 1 Desktop -->
                      <div>
                        <label class="block text-xs font-semibold text-[#141413] mb-1" for="banner-desktop-img">
                          Desktop Banner (Landscape)
                        </label>
                        <div class="flex items-center gap-2">
                          <input
                            type="text"
                            id="banner-desktop-img"
                            class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"
                            placeholder="./assets/hero-desktop.jpg"
                          />
                          <button
                            type="button"
                            id="upload-banner-s1-desk-btn"
                            class="px-3 py-2 rounded-xl bg-[#141413] text-white text-xs font-semibold hover:bg-[#CD0000] transition-colors shrink-0 cursor-pointer"
                          >
                            Upload
                          </button>
                          <input type="file" id="file-banner-s1-desk" accept="image/*" class="hidden" />
                        </div>
                        <img id="preview-banner-s1-desk" alt="Slide 1 Desktop Preview" class="mt-2 h-20 w-full object-cover rounded-xl border border-[#E3E3E3] bg-[#EAEAEA]" />
                      </div>

                      <!-- Slide 1 Mobile -->
                      <div>
                        <label class="block text-xs font-semibold text-[#141413] mb-1" for="banner-mobile-img">
                          Mobile Banner (Portrait)
                        </label>
                        <div class="flex items-center gap-2">
                          <input
                            type="text"
                            id="banner-mobile-img"
                            class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"
                            placeholder="./assets/hero-mobile.jpg"
                          />
                          <button
                            type="button"
                            id="upload-banner-s1-mob-btn"
                            class="px-3 py-2 rounded-xl bg-[#141413] text-white text-xs font-semibold hover:bg-[#CD0000] transition-colors shrink-0 cursor-pointer"
                          >
                            Upload
                          </button>
                          <input type="file" id="file-banner-s1-mob" accept="image/*" class="hidden" />
                        </div>
                        <img id="preview-banner-s1-mob" alt="Slide 1 Mobile Preview" class="mt-2 h-20 w-24 object-cover rounded-xl border border-[#E3E3E3] bg-[#EAEAEA]" />
                      </div>
                    </div>

                    <!-- Slide 2 -->
                    <div class="p-4 rounded-2xl bg-[#F8F8F8] border border-[#E6E6E6] space-y-3.5">
                      <div class="flex items-center justify-between">
                        <span class="text-xs font-bold uppercase tracking-wider text-[#CD0000]">Slide 2 Media (Scrollable)</span>
                        <span class="text-[11px] text-[#616161]">2nd Banner Slide</span>
                      </div>

                      <!-- Slide 2 Desktop -->
                      <div>
                        <label class="block text-xs font-semibold text-[#141413] mb-1" for="banner-slide2-desktop-img">
                          Desktop Banner (Landscape)
                        </label>
                        <div class="flex items-center gap-2">
                          <input
                            type="text"
                            id="banner-slide2-desktop-img"
                            class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"
                            placeholder="./assets/hero-desktop.jpg"
                          />
                          <button
                            type="button"
                            id="upload-banner-s2-desk-btn"
                            class="px-3 py-2 rounded-xl bg-[#141413] text-white text-xs font-semibold hover:bg-[#CD0000] transition-colors shrink-0 cursor-pointer"
                          >
                            Upload
                          </button>
                          <input type="file" id="file-banner-s2-desk" accept="image/*" class="hidden" />
                        </div>
                        <img id="preview-banner-s2-desk" alt="Slide 2 Desktop Preview" class="mt-2 h-20 w-full object-cover rounded-xl border border-[#E3E3E3] bg-[#EAEAEA]" />
                      </div>

                      <!-- Slide 2 Mobile -->
                      <div>
                        <label class="block text-xs font-semibold text-[#141413] mb-1" for="banner-slide2-mobile-img">
                          Mobile Banner (Portrait)
                        </label>
                        <div class="flex items-center gap-2">
                          <input
                            type="text"
                            id="banner-slide2-mobile-img"
                            class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"
                            placeholder="./assets/hero-mobile.jpg"
                          />
                          <button
                            type="button"
                            id="upload-banner-s2-mob-btn"
                            class="px-3 py-2 rounded-xl bg-[#141413] text-white text-xs font-semibold hover:bg-[#CD0000] transition-colors shrink-0 cursor-pointer"
                          >
                            Upload
                          </button>
                          <input type="file" id="file-banner-s2-mob" accept="image/*" class="hidden" />
                        </div>
                        <img id="preview-banner-s2-mob" alt="Slide 2 Mobile Preview" class="mt-2 h-20 w-24 object-cover rounded-xl border border-[#E3E3E3] bg-[#EAEAEA]" />
                      </div>
                    </div>
                  </div>

                  <!-- Hero Copy Inputs -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#EFEFEF]">
                    <div>
                      <label class="block text-xs font-semibold text-[#141413] mb-1" for="banner-badge-title">Pill Badge Line 1</label>
                      <input type="text" id="banner-badge-title" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-[#FAFAFA] focus:outline-none focus:border-[#CD0000]" placeholder="Personal Shopping Assistance" />
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-[#141413] mb-1" for="banner-badge-sub">Pill Badge Line 2</label>
                      <input type="text" id="banner-badge-sub" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-[#FAFAFA] focus:outline-none focus:border-[#CD0000]" placeholder="Across Indian Cities" />
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-[#141413] mb-1" for="banner-heading-1">Main Heading (Line 1)</label>
                      <input type="text" id="banner-heading-1" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-[#FAFAFA] focus:outline-none focus:border-[#CD0000]" placeholder="Someone is" />
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-[#141413] mb-1" for="banner-heading-2">Main Heading (Line 2 / Italic)</label>
                      <input type="text" id="banner-heading-2" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-[#FAFAFA] focus:outline-none focus:border-[#CD0000]" placeholder="there." />
                    </div>
                    <div class="col-span-full">
                      <label class="block text-xs font-semibold text-[#141413] mb-1" for="banner-subtitle">Subtitle Text</label>
                      <input type="text" id="banner-subtitle" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-[#FAFAFA] focus:outline-none focus:border-[#CD0000]" placeholder="Shop from anywhere." />
                    </div>
                  </div>
                </div>

                <!-- Buttons 1 & 2 -->
                <div class="mt-6 pt-5 border-t border-[#EFEFEF]">
                  <h3 class="text-xs font-bold uppercase tracking-wider text-[#616161] mb-3">Hero Call-to-Action Buttons</h3>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="p-4 rounded-2xl bg-[#F8F8F8] border border-[#E6E6E6]">
                      <div class="flex items-center justify-between mb-3">
                        <span class="text-xs font-bold text-[#CD0000]">Button 1 (Primary)</span>
                        <label class="inline-flex items-center gap-1.5 text-xs text-[#141413] cursor-pointer">
                          <input type="checkbox" id="btn1-enabled" class="rounded text-[#CD0000] focus:ring-0" />
                          <span>Enabled</span>
                        </label>
                      </div>
                      <div class="space-y-2.5">
                        <input type="text" id="btn1-text" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]" placeholder="Book a Session" />
                        <select id="btn1-action" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]">
                          <option value="book_session">Open Book Session Modal (Popup)</option>
                          <option value="#/book">Navigate to Book Session Page (#/book)</option>
                          <option value="#/stores">Navigate to Explore Stores (#/stores)</option>
                        </select>
                      </div>
                    </div>

                    <div class="p-4 rounded-2xl bg-[#F8F8F8] border border-[#E6E6E6]">
                      <div class="flex items-center justify-between mb-3">
                        <span class="text-xs font-bold text-[#141413]">Button 2 (Outline Pill)</span>
                        <label class="inline-flex items-center gap-1.5 text-xs text-[#141413] cursor-pointer">
                          <input type="checkbox" id="btn2-enabled" class="rounded text-[#CD0000] focus:ring-0" />
                          <span>Enabled</span>
                        </label>
                      </div>
                      <div class="space-y-2.5">
                        <input type="text" id="btn2-text" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]" placeholder="Explore Stores" />
                        <select id="btn2-action" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]">
                          <option value="#/stores">Navigate to Explore Stores (#/stores)</option>
                          <option value="book_session">Open Book Session Modal (Popup)</option>
                          <option value="#/book">Navigate to Book Session Page (#/book)</option>
                          <option value="#/finds">Navigate to Finds (#/finds)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <!-- SECTION 2: FEATURED STORES (ORDER 1, 2, 3) -->
              <section id="admin-section-stores" class="bg-white rounded-2xl border border-[#E3E3E3] p-5 sm:p-7 shadow-2xs">
                <div class="flex flex-wrap items-center justify-between pb-4 border-b border-[#EFEFEF] gap-2">
                  <div>
                    <span class="text-[11px] font-bold uppercase tracking-wider text-[#CD0000]">Section 2</span>
                    <h2 class="text-lg font-bold text-[#141413]">Featured Stores (Order 1, 2, 3)</h2>
                  </div>
                  <span class="text-xs font-medium px-3 py-1 rounded-full bg-[#CD0000]/10 text-[#CD0000]">
                    Type ID or Name for Instant Results
                  </span>
                </div>

                <div class="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
                  ${[1, 2, 3]
                    .map(
                      (slotNum) => `
                    <div class="p-4 rounded-2xl bg-[#F8F8F8] border border-[#E6E6E6] flex flex-col space-y-3">
                      <div class="flex items-center justify-between">
                        <span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#CD0000] text-white text-xs font-bold">${slotNum}</span>
                        <span class="text-xs font-bold text-[#141413]">Slot ${slotNum}</span>
                      </div>

                      <!-- Live Store Search (shows instant matching list as you type) -->
                      <div class="relative">
                        <label class="block text-xs font-semibold text-[#141413] mb-1" for="store-slot-${slotNum}-search">Search Store (ID or Name)</label>
                        <input
                          type="search"
                          id="store-slot-${slotNum}-search"
                          autocomplete="off"
                          class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"
                          placeholder="Type store ID or name..."
                        />
                        <div
                          id="store-slot-${slotNum}-results"
                          class="hidden mt-1.5 max-h-44 overflow-y-auto rounded-xl border border-[#D4D4D4] bg-white divide-y divide-[#EFEFEF] shadow-md"
                        ></div>
                        <label class="block text-[11px] font-medium text-[#616161] mt-2 mb-1" for="store-slot-${slotNum}">Selected Store</label>
                        <select id="store-slot-${slotNum}" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white font-medium focus:outline-none focus:border-[#CD0000]"></select>
                      </div>

                      <!-- Store URL -->
                      <div class="pt-2 border-t border-[#E6E6E6]">
                        <label class="block text-xs font-semibold text-[#141413] mb-1" for="store-slot-${slotNum}-url">Store URL (Optional)</label>
                        <input
                          type="text"
                          id="store-slot-${slotNum}-url"
                          class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"
                          placeholder="#/store/... or https://..."
                        />
                      </div>

                      <!-- Custom Card Image URL + Cloudinary Upload -->
                      <div class="pt-2 border-t border-[#E6E6E6]">
                        <label class="block text-xs font-semibold text-[#141413] mb-1" for="store-slot-${slotNum}-image">
                          Card Image (URL or Cloudinary Upload)
                        </label>
                        <div class="flex items-center gap-1.5">
                          <input
                            type="text"
                            id="store-slot-${slotNum}-image"
                            class="flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"
                            placeholder="Optional custom image URL"
                          />
                          <button
                            type="button"
                            id="upload-store-slot-${slotNum}-img-btn"
                            class="px-2.5 py-2 rounded-xl bg-[#141413] text-white text-[11px] font-semibold hover:bg-[#CD0000] transition-colors shrink-0 cursor-pointer"
                          >
                            Upload
                          </button>
                          <input type="file" id="file-store-slot-${slotNum}-img" accept="image/*" class="hidden" />
                        </div>
                      </div>

                      <!-- Badge Text -->
                      <div class="pt-2 border-t border-[#E6E6E6]">
                        <label class="block text-xs font-semibold text-[#141413] mb-1" for="store-slot-${slotNum}-badge">Badge Text</label>
                        <input
                          type="text"
                          id="store-slot-${slotNum}-badge"
                          class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"
                          placeholder="e.g. Top Rated. or Trending"
                        />
                      </div>

                      <!-- Rating Stepper -->
                      <div class="pt-2 border-t border-[#E6E6E6]">
                        <div class="flex items-center justify-between mb-1">
                          <label class="block text-xs font-semibold text-[#141413]" for="store-slot-${slotNum}-rating">Rating (0.0–5.0)</label>
                          <button type="button" data-rating-clear="${slotNum}" class="text-[11px] font-semibold text-[#616161] hover:text-[#CD0000] underline cursor-pointer">Clear</button>
                        </div>
                        <div class="flex items-center gap-1.5">
                          <button type="button" data-rating-dec="${slotNum}" class="w-8 h-8 rounded-lg bg-white border border-[#D4D4D4] font-bold text-sm hover:bg-[#F1F1F1] cursor-pointer">&minus;</button>
                          <input type="number" step="0.1" min="0" max="5" id="store-slot-${slotNum}-rating" class="w-20 text-center px-2 py-1.5 rounded-lg border border-[#D4D4D4] text-xs bg-white font-bold focus:outline-none focus:border-[#CD0000]" placeholder="4.8" />
                          <button type="button" data-rating-inc="${slotNum}" class="w-8 h-8 rounded-lg bg-white border border-[#D4D4D4] font-bold text-sm hover:bg-[#F1F1F1] cursor-pointer">+</button>
                        </div>
                      </div>

                      <!-- Live Card Preview -->
                      <div id="store-slot-${slotNum}-preview" class="mt-2 pt-3 border-t border-[#E6E6E6] flex-1"></div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </section>

              <!-- SECTION 3: STORE FINDS / FEATURED VIDEOS (4 SLOTS) -->
              <section id="admin-section-videos" class="bg-white rounded-2xl border border-[#E3E3E3] p-5 sm:p-7 shadow-2xs">
                <div class="flex flex-wrap items-center justify-between pb-4 border-b border-[#EFEFEF] gap-2">
                  <div>
                    <span class="text-[11px] font-bold uppercase tracking-wider text-[#CD0000]">Section 3</span>
                    <h2 class="text-lg font-bold text-[#141413]">Store Finds / Featured Videos (4 Slots)</h2>
                  </div>
                  <span class="text-xs font-medium px-3 py-1 rounded-full bg-[#CD0000]/10 text-[#CD0000]">
                    Search by Title/ID or Upload Video to Cloudinary
                  </span>
                </div>

                <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  ${[1, 2, 3, 4]
                    .map(
                      (slotNum) => `
                    <div class="p-4 rounded-2xl bg-[#F8F8F8] border border-[#E6E6E6] flex flex-col space-y-2.5">
                      <div class="flex items-center justify-between">
                        <span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#CD0000] text-white text-xs font-bold">${slotNum}</span>
                        <span class="text-[11px] font-bold text-[#141413]">${slotNum}${slotNum === 1 ? 'st' : slotNum === 2 ? 'nd' : slotNum === 3 ? 'rd' : 'th'} Video</span>
                      </div>

                      <!-- Instant Search by Title / ID -->
                      <div class="relative">
                        <input
                          type="search"
                          id="video-slot-${slotNum}-search"
                          autocomplete="off"
                          class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"
                          placeholder="Search by title or ID..."
                        />
                        <div
                          id="video-slot-${slotNum}-results"
                          class="hidden mt-1.5 max-h-40 overflow-y-auto rounded-xl border border-[#D4D4D4] bg-white divide-y divide-[#EFEFEF] shadow-md"
                        ></div>
                      </div>

                      <select id="video-slot-${slotNum}" class="w-full px-2.5 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"></select>

                      <!-- Video URL + Cloudinary Upload -->
                      <div>
                        <label class="block text-[11px] font-semibold text-[#141413] mb-1" for="video-slot-${slotNum}-url">
                          Video URL or Upload Video
                        </label>
                        <div class="flex items-center gap-1.5">
                          <input
                            type="text"
                            id="video-slot-${slotNum}-url"
                            class="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]"
                            placeholder="https://...mp4 URL"
                          />
                          <button
                            type="button"
                            id="upload-video-slot-${slotNum}-btn"
                            class="px-2.5 py-1.5 rounded-xl bg-[#141413] text-white text-[11px] font-semibold hover:bg-[#CD0000] transition-colors shrink-0 cursor-pointer"
                          >
                            Upload
                          </button>
                          <input type="file" id="file-video-slot-${slotNum}" accept="video/mp4,video/webm,video/quicktime,video/*" class="hidden" />
                        </div>
                      </div>

                      <div id="video-slot-${slotNum}-preview" class="mt-2 pt-2 border-t border-[#E6E6E6] flex-1"></div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </section>

              <!-- SECTION 4: CATEGORIES, OCCASIONS, BUDGETS & GENDER CLASSIFICATION -->
              <section id="admin-section-catalog" class="bg-white rounded-2xl border border-[#E3E3E3] p-5 sm:p-7 shadow-2xs space-y-6">
                <div class="flex flex-wrap items-center justify-between pb-4 border-b border-[#EFEFEF] gap-2">
                  <div>
                    <span class="text-[11px] font-bold uppercase tracking-wider text-[#CD0000]">Section 4</span>
                    <h2 class="text-lg font-bold text-[#141413]">Categories, Occasions, Budget Ranges &amp; Men/Women Classification</h2>
                  </div>
                  <span class="text-xs text-[#616161]">Controls Homepage Interactive Tabs &amp; Gender Switching</span>
                </div>

                <!-- Men / Women Classification Defaults -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#F8F8F8] border border-[#E6E6E6]">
                  <div>
                    <label class="block text-xs font-semibold text-[#141413] mb-1" for="admin-default-gender">Default Active Gender</label>
                    <select id="admin-default-gender" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]">
                      <option value="women">Women (Default)</option>
                      <option value="men">Men</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-[#141413] mb-1" for="admin-men-heading">Men Banner Heading</label>
                    <input type="text" id="admin-men-heading" class="w-full px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]" placeholder="Crafted menswear," />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-[#141413] mb-1" for="admin-men-desktop-img">Men Hero Image URL (or Upload)</label>
                    <div class="flex items-center gap-1.5">
                      <input type="text" id="admin-men-desktop-img" class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#D4D4D4] text-xs bg-white focus:outline-none focus:border-[#CD0000]" />
                      <button type="button" id="upload-men-hero-btn" class="px-2.5 py-2 rounded-xl bg-[#141413] text-white text-[11px] font-semibold hover:bg-[#CD0000] shrink-0 cursor-pointer">Upload</button>
                      <input type="file" id="file-men-hero" accept="image/*" class="hidden" />
                    </div>
                  </div>
                </div>

                <!-- Product Categories (BY PRODUCT) -->
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <h3 class="text-sm font-bold text-[#141413]">By Product Categories</h3>
                    <button type="button" id="admin-add-category-btn" class="px-3 py-1.5 rounded-xl bg-[#141413] text-white text-xs font-semibold hover:bg-[#CD0000] transition-colors cursor-pointer">
                      + Add Category
                    </button>
                  </div>
                  <div id="admin-categories-list" class="grid grid-cols-1 md:grid-cols-2 gap-3"></div>
                </div>

                <!-- Occasion Categories (BY OCCASION) -->
                <div class="pt-4 border-t border-[#EFEFEF]">
                  <div class="flex items-center justify-between mb-3">
                    <h3 class="text-sm font-bold text-[#141413]">By Occasion Categories</h3>
                    <button type="button" id="admin-add-occasion-btn" class="px-3 py-1.5 rounded-xl bg-[#141413] text-white text-xs font-semibold hover:bg-[#CD0000] transition-colors cursor-pointer">
                      + Add Occasion
                    </button>
                  </div>
                  <div id="admin-occasions-list" class="grid grid-cols-1 md:grid-cols-2 gap-3"></div>
                </div>

                <!-- Budget Ranges (BY BUDGET 2x2) -->
                <div class="pt-4 border-t border-[#EFEFEF]">
                  <h3 class="text-sm font-bold text-[#141413] mb-3">By Budget Ranges (2&times;2 Cards)</h3>
                  <div id="admin-budgets-list" class="grid grid-cols-1 md:grid-cols-2 gap-3"></div>
                </div>
              </section>

              <!-- Save & Reset Action Bar -->
              <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4">
                <button
                  type="button"
                  id="admin-reset-btn"
                  class="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-[#D4D4D4] bg-white text-[#616161] hover:text-[#141413] hover:bg-[#F8F8F8] transition-colors cursor-pointer"
                >
                  Reset to Defaults
                </button>

                <button
                  type="submit"
                  id="admin-save-btn"
                  class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-sm font-bold bg-[#CD0000] text-white hover:bg-[#A30000] active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>Save &amp; Publish Changes</span>
                </button>
              </div>
            </form>
          </div>

          <!-- Tab Content 2: User Profiles -->
          <div id="admin-tab-content-users" class="hidden"></div>

          <!-- Tab Content 3: Seller Profiles & Media -->
          <div id="admin-tab-content-sellers" class="hidden"></div>
        </div>
      </div>
    </div>
  `;

  const loadingEl = container.querySelector('#admin-loading');
  const formEl = container.querySelector('#admin-homepage-form');
  const toastArea = container.querySelector('#admin-toast-area');
  const breadcrumbEl = container.querySelector('#admin-breadcrumb');

  function showToast(message, type = 'success') {
    if (!toastArea) return;
    const toast = document.createElement('div');
    toast.className = `pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-medium transition-all duration-300 transform translate-y-2 opacity-0 ${
      type === 'success' ? 'bg-[#141413] text-white' : 'bg-[#CD0000] text-white'
    }`;
    toast.innerHTML = `
      <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
        ${
          type === 'success'
            ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>'
            : '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>'
        }
      </svg>
      <span>${escapeHtml(message)}</span>
    `;
    toastArea.appendChild(toast);
    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    });
    setTimeout(() => {
      toast.classList.add('opacity-0', '-translate-y-2');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  let stores = [];
  let videosCatalog = INSTAGRAM_VIDEOS;
  let config = {};

  try {
    const [fetchedStores, fetchedVideos, fetchedConfig] = await Promise.all([
      fetchActiveStores(),
      fetchVideos(),
      fetchHomepageConfig(),
    ]);
    stores = fetchedStores || [];
    if (Array.isArray(fetchedVideos) && fetchedVideos.length > 0) {
      const metaById = new Map(INSTAGRAM_VIDEOS.map((iv) => [iv.id, iv]));
      videosCatalog = fetchedVideos.map((v) => {
        const meta = metaById.get(v.id);
        return meta
          ? {
              ...meta,
              ...v,
              title: v.title || meta.title,
              posterImage: v.posterImage || v.poster || meta.posterImage,
            }
          : v;
      });
    }
    config = fetchedConfig || DEFAULT_HOMEPAGE_CONFIG;
  } catch {
    config = DEFAULT_HOMEPAGE_CONFIG;
  }

  if (loadingEl) loadingEl.classList.add('hidden');
  if (formEl) formEl.classList.remove('hidden');

  const kpiStoresEl = container.querySelector('#kpi-stores-count');
  const kpiVideosEl = container.querySelector('#kpi-videos-count');
  if (kpiStoresEl) kpiStoresEl.textContent = `${stores.length} Active`;
  if (kpiVideosEl) kpiVideosEl.textContent = `${videosCatalog.length} Reels`;

  // Banner Inputs & Previews
  const desktopImgInput = container.querySelector('#banner-desktop-img');
  const mobileImgInput = container.querySelector('#banner-mobile-img');
  const slide2DesktopImgInput = container.querySelector('#banner-slide2-desktop-img');
  const slide2MobileImgInput = container.querySelector('#banner-slide2-mobile-img');
  const badgeTitleInput = container.querySelector('#banner-badge-title');
  const badgeSubInput = container.querySelector('#banner-badge-sub');
  const heading1Input = container.querySelector('#banner-heading-1');
  const heading2Input = container.querySelector('#banner-heading-2');
  const subtitleInput = container.querySelector('#banner-subtitle');

  const btn1EnabledInput = container.querySelector('#btn1-enabled');
  const btn1TextInput = container.querySelector('#btn1-text');
  const btn1ActionInput = container.querySelector('#btn1-action');

  const btn2EnabledInput = container.querySelector('#btn2-enabled');
  const btn2TextInput = container.querySelector('#btn2-text');
  const btn2ActionInput = container.querySelector('#btn2-action');

  function syncBannerImagePreviews() {
    const pairs = [
      ['#banner-desktop-img', '#preview-banner-s1-desk'],
      ['#banner-mobile-img', '#preview-banner-s1-mob'],
      ['#banner-slide2-desktop-img', '#preview-banner-s2-desk'],
      ['#banner-slide2-mobile-img', '#preview-banner-s2-mob'],
    ];
    pairs.forEach(([inputSel, imgSel]) => {
      const inp = container.querySelector(inputSel);
      const img = container.querySelector(imgSel);
      if (inp && img) {
        img.src = inp.value.trim() || './assets/hero-desktop.jpg';
      }
    });
  }

  // Reusable Cloudinary Upload Binder (uses /api/upload via uploadMediaFile)
  function wireCloudinaryUpload(btnSel, fileInputSel, targetInputSel, mediaLabel, onDone) {
    const btn = container.querySelector(btnSel);
    const fileInput = container.querySelector(fileInputSel);
    const targetInput = container.querySelector(targetInputSel);
    if (!btn || !fileInput || !targetInput) return;

    btn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const prevText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Uploading...';
      try {
        const res = await uploadMediaFile(file);
        if (res && res.url) {
          targetInput.value = res.url;
          if (typeof onDone === 'function') onDone(res);
          const providerLabel = res.storage === 'cloudinary' ? 'Cloudinary' : (res.storage || 'server');
          showToast(`${mediaLabel} uploaded to ${providerLabel}!`, 'success');
        } else {
          showToast(`Failed to upload ${mediaLabel}.`, 'error');
        }
      } catch (err) {
        showToast(err?.message || `Error uploading ${mediaLabel}.`, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = prevText;
        fileInput.value = '';
      }
    });
  }

  wireCloudinaryUpload('#upload-banner-s1-desk-btn', '#file-banner-s1-desk', '#banner-desktop-img', 'Slide 1 Desktop image', syncBannerImagePreviews);
  wireCloudinaryUpload('#upload-banner-s1-mob-btn', '#file-banner-s1-mob', '#banner-mobile-img', 'Slide 1 Mobile image', syncBannerImagePreviews);
  wireCloudinaryUpload('#upload-banner-s2-desk-btn', '#file-banner-s2-desk', '#banner-slide2-desktop-img', 'Slide 2 Desktop image', syncBannerImagePreviews);
  wireCloudinaryUpload('#upload-banner-s2-mob-btn', '#file-banner-s2-mob', '#banner-slide2-mobile-img', 'Slide 2 Mobile image', syncBannerImagePreviews);

  ['#banner-desktop-img', '#banner-mobile-img', '#banner-slide2-desktop-img', '#banner-slide2-mobile-img'].forEach((sel) => {
    container.querySelector(sel)?.addEventListener('input', syncBannerImagePreviews);
  });

  function getVideoDisplayTitle(vid) {
    if (!vid) return 'Untitled Video';
    const raw = vid.title || vid.storeName || vid.caption || vid.id || 'Untitled Video';
    const clean = String(raw).trim();
    return clean.length > 60 ? `${clean.slice(0, 57)}...` : clean;
  }

  function filterStoresByQuery(queryText = '') {
    const q = String(queryText || '').trim().toLowerCase();
    if (!q) return stores;
    return stores.filter((st) =>
      `${st.id || ''} ${st.name || ''} ${st.city || ''} ${st.category || ''}`.toLowerCase().includes(q)
    );
  }

  function populateStoreOptions(slotNum, selectedId, searchQuery = '') {
    const select = container.querySelector(`#store-slot-${slotNum}`);
    if (!select) return;
    const filtered = filterStoresByQuery(searchQuery);

    select.innerHTML = '';
    if (filtered.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'No matching store found';
      select.appendChild(opt);
      return;
    }

    filtered.forEach((st) => {
      const opt = document.createElement('option');
      opt.value = st.id;
      opt.textContent = `${st.name} • ${st.id} (${st.city})`;
      if (st.id === selectedId) opt.selected = true;
      select.appendChild(opt);
    });

    if (!select.value && select.options.length > 0) {
      select.selectedIndex = 0;
    }
  }

  function renderStoreSearchDropdown(slotNum, queryText) {
    const resultsBox = container.querySelector(`#store-slot-${slotNum}-results`);
    const select = container.querySelector(`#store-slot-${slotNum}`);
    const searchInput = container.querySelector(`#store-slot-${slotNum}-search`);
    if (!resultsBox || !select) return;

    const trimmed = String(queryText || '').trim();
    if (!trimmed) {
      resultsBox.classList.add('hidden');
      resultsBox.innerHTML = '';
      return;
    }

    const matches = filterStoresByQuery(trimmed);
    resultsBox.classList.remove('hidden');

    if (matches.length === 0) {
      resultsBox.innerHTML = `<div class="px-3 py-2 text-[11px] text-[#616161]">No store matches "${escapeHtml(trimmed)}"</div>`;
      return;
    }

    resultsBox.innerHTML = matches
      .slice(0, 6)
      .map(
        (st) => `
      <button
        type="button"
        data-pick-store="${escapeHtml(st.id)}"
        class="w-full px-3 py-2 text-left flex items-center gap-2.5 hover:bg-[#F4F4F4] transition-colors cursor-pointer"
      >
        <img src="${escapeHtml(st.image)}" alt="${escapeHtml(st.name)}" class="w-8 h-8 rounded-lg object-cover shrink-0 border border-[#E3E3E3]" />
        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold text-[#141413] truncate">${escapeHtml(st.name)}</p>
          <p class="text-[10px] text-[#616161] truncate">${escapeHtml(st.id)} &bull; ${escapeHtml(st.city)}</p>
        </div>
      </button>
    `
      )
      .join('');

    resultsBox.querySelectorAll('[data-pick-store]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pickedId = btn.getAttribute('data-pick-store') || '';
        populateStoreOptions(slotNum, pickedId, '');
        select.value = pickedId;
        const picked = stores.find((s) => s.id === pickedId);
        if (searchInput && picked) {
          searchInput.value = picked.name;
        }
        resultsBox.classList.add('hidden');
        updateStorePreview(slotNum);
      });
    });
  }

  function filterVideosByQuery(queryText = '') {
    const q = String(queryText || '').trim().toLowerCase();
    if (!q) return videosCatalog;
    return videosCatalog.filter((vid) =>
      `${vid.id || ''} ${vid.title || ''} ${vid.caption || ''} ${vid.storeName || ''} ${vid.city || ''}`
        .toLowerCase()
        .includes(q)
    );
  }

  function populateVideoOptions(slotNum, selectedId, searchQuery = '') {
    const select = container.querySelector(`#video-slot-${slotNum}`);
    if (!select) return;
    const filtered = filterVideosByQuery(searchQuery);

    select.innerHTML = '';
    if (filtered.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'No matching video found';
      select.appendChild(opt);
      return;
    }

    filtered.forEach((vid) => {
      const opt = document.createElement('option');
      opt.value = vid.id;
      opt.textContent = `${getVideoDisplayTitle(vid)} (${vid.city || 'India'} • ${vid.id})`;
      if (vid.id === selectedId) opt.selected = true;
      select.appendChild(opt);
    });

    if (!select.value && select.options.length > 0) {
      select.selectedIndex = 0;
    }
  }

  function renderVideoSearchDropdown(slotNum, queryText) {
    const resultsBox = container.querySelector(`#video-slot-${slotNum}-results`);
    const select = container.querySelector(`#video-slot-${slotNum}`);
    const searchInput = container.querySelector(`#video-slot-${slotNum}-search`);
    if (!resultsBox || !select) return;

    const trimmed = String(queryText || '').trim();
    if (!trimmed) {
      resultsBox.classList.add('hidden');
      resultsBox.innerHTML = '';
      return;
    }

    const matches = filterVideosByQuery(trimmed);
    resultsBox.classList.remove('hidden');

    if (matches.length === 0) {
      resultsBox.innerHTML = `<div class="px-3 py-2 text-[11px] text-[#616161]">No video matches "${escapeHtml(trimmed)}"</div>`;
      return;
    }

    resultsBox.innerHTML = matches
      .slice(0, 6)
      .map((vid) => {
        const posterSrc = vid.posterImage || vid.poster || vid.avatar || './assets/hero-mobile.jpg';
        return `
        <button
          type="button"
          data-pick-video="${escapeHtml(vid.id)}"
          class="w-full px-3 py-2 text-left flex items-center gap-2.5 hover:bg-[#F4F4F4] transition-colors cursor-pointer"
        >
          <img src="${escapeHtml(posterSrc)}" alt="${escapeHtml(getVideoDisplayTitle(vid))}" class="w-8 h-10 rounded object-cover shrink-0 border border-[#E3E3E3]" />
          <div class="min-w-0 flex-1">
            <p class="text-[11px] font-bold text-[#141413] truncate">${escapeHtml(getVideoDisplayTitle(vid))}</p>
            <p class="text-[10px] text-[#616161] truncate">${escapeHtml(vid.id)} &bull; ${escapeHtml(vid.city || 'India')}</p>
          </div>
        </button>
      `;
      })
      .join('');

    resultsBox.querySelectorAll('[data-pick-video]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pickedId = btn.getAttribute('data-pick-video') || '';
        populateVideoOptions(slotNum, pickedId, '');
        select.value = pickedId;
        const picked = videosCatalog.find((v) => v.id === pickedId);
        if (searchInput && picked) {
          searchInput.value = getVideoDisplayTitle(picked);
        }
        resultsBox.classList.add('hidden');
        updateVideoPreview(slotNum);
      });
    });
  }

  function populateForm(data) {
    const b = data.banner || {};
    const s1 = b.slides?.[0] || {};
    const s2 = b.slides?.[1] || {};
    if (desktopImgInput) desktopImgInput.value = s1.imageDesktop || b.imageDesktop || './assets/hero-desktop.jpg';
    if (mobileImgInput) mobileImgInput.value = s1.imageMobile || b.imageMobile || './assets/hero-mobile.jpg';
    if (slide2DesktopImgInput) slide2DesktopImgInput.value = s2.imageDesktop || b.imageDesktop || './assets/hero-desktop.jpg';
    if (slide2MobileImgInput) slide2MobileImgInput.value = s2.imageMobile || b.imageMobile || './assets/hero-mobile.jpg';
    syncBannerImagePreviews();

    if (badgeTitleInput) badgeTitleInput.value = b.badgeTitle || 'Personal Shopping Assistance';
    if (badgeSubInput) badgeSubInput.value = b.badgeSubtitle || 'Across Indian Cities';
    if (heading1Input) heading1Input.value = b.headingLine1 || 'Someone is';
    if (heading2Input) heading2Input.value = b.headingLine2 || 'there.';
    if (subtitleInput) subtitleInput.value = b.subtitle || 'Shop from anywhere.';

    const b1 = b.button1 || {};
    if (btn1EnabledInput) btn1EnabledInput.checked = b1.enabled !== false;
    if (btn1TextInput) btn1TextInput.value = b1.text || 'Book a Session';
    if (btn1ActionInput) btn1ActionInput.value = b1.action || 'book_session';

    const b2 = b.button2 || {};
    if (btn2EnabledInput) btn2EnabledInput.checked = b2.enabled !== false;
    if (btn2TextInput) btn2TextInput.value = b2.text || 'Explore Stores';
    if (btn2ActionInput) btn2ActionInput.value = b2.link || '#/stores';

    const chosenStores = Array.isArray(data.featuredStores) && data.featuredStores.length === 3
      ? data.featuredStores
      : DEFAULT_HOMEPAGE_CONFIG.featuredStores;

    [1, 2, 3].forEach((slotNum, idx) => {
      const slotData = chosenStores[idx] || {};
      const slotStoreId = typeof slotData === 'object' ? slotData.id : slotData;
      const slotStoreUrl = typeof slotData === 'object' && typeof slotData.storeUrl === 'string' ? slotData.storeUrl : '';
      const slotStoreImg = typeof slotData === 'object' && typeof slotData.image === 'string' ? slotData.image : '';
      const slotBadge = typeof slotData === 'object' && slotData.badge !== undefined ? slotData.badge : '';
      const slotRating = typeof slotData === 'object' && slotData.rating !== undefined && slotData.rating !== null ? slotData.rating : '';

      const searchInput = container.querySelector(`#store-slot-${slotNum}-search`);
      const urlInput = container.querySelector(`#store-slot-${slotNum}-url`);
      const imgInput = container.querySelector(`#store-slot-${slotNum}-image`);
      const badgeInput = container.querySelector(`#store-slot-${slotNum}-badge`);
      const ratingInput = container.querySelector(`#store-slot-${slotNum}-rating`);

      if (searchInput) searchInput.value = '';
      if (urlInput) urlInput.value = slotStoreUrl;
      if (imgInput) imgInput.value = slotStoreImg;
      if (badgeInput) badgeInput.value = slotBadge;
      if (ratingInput) ratingInput.value = slotRating !== '' ? Number(slotRating).toFixed(1) : '';

      populateStoreOptions(slotNum, slotStoreId || stores[idx]?.id || '', '');
      updateStorePreview(slotNum);
    });

    const chosenVideos = Array.isArray(data.featuredVideos) && data.featuredVideos.length === 4
      ? data.featuredVideos
      : DEFAULT_HOMEPAGE_CONFIG.featuredVideos;

    [1, 2, 3, 4].forEach((slotNum, idx) => {
      const rawEntry = chosenVideos[idx];
      const slotVideoId = typeof rawEntry === 'string' ? rawEntry : (rawEntry?.id || '');
      const slotVideoUrl = typeof rawEntry === 'object' && typeof rawEntry?.videoUrl === 'string' ? rawEntry.videoUrl : '';

      const searchInput = container.querySelector(`#video-slot-${slotNum}-search`);
      const urlInput = container.querySelector(`#video-slot-${slotNum}-url`);

      if (searchInput) searchInput.value = '';
      if (urlInput) urlInput.value = slotVideoUrl;

      populateVideoOptions(slotNum, slotVideoId || videosCatalog[idx]?.id || '', '');
      updateVideoPreview(slotNum);
    });
  }

  function updateStorePreview(slotNum) {
    const select = container.querySelector(`#store-slot-${slotNum}`);
    const urlInput = container.querySelector(`#store-slot-${slotNum}-url`);
    const imgInput = container.querySelector(`#store-slot-${slotNum}-image`);
    const badgeInput = container.querySelector(`#store-slot-${slotNum}-badge`);
    const ratingInput = container.querySelector(`#store-slot-${slotNum}-rating`);
    const previewEl = container.querySelector(`#store-slot-${slotNum}-preview`);
    if (!select || !previewEl) return;

    const store = stores.find((s) => s.id === select.value);
    if (!store) {
      previewEl.innerHTML = '<p class="text-[11px] text-[#616161]">No store selected</p>';
      return;
    }

    const customUrl = urlInput?.value.trim() || '';
    const customImg = imgInput?.value.trim() || '';
    const displayImg = customImg || store.image;
    const badgeVal = badgeInput?.value.trim() || '';
    const rawRating = ratingInput?.value.trim() || '';
    const ratingVal = rawRating !== '' && !isNaN(parseFloat(rawRating)) ? parseFloat(rawRating) : null;
    const badgeHtml = renderStoreBadge(badgeVal, ratingVal);

    previewEl.innerHTML = `
      <div class="flex items-center gap-3">
        <img src="${escapeHtml(displayImg)}" alt="${escapeHtml(store.name)}" class="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#D4D4D4]" />
        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold text-[#141413] truncate">${escapeHtml(store.name)}</p>
          <p class="text-[11px] text-[#616161]">${escapeHtml(store.city)} &bull; ${escapeHtml(store.category)}</p>
          ${customUrl ? `<p class="text-[10px] text-[#CD0000] truncate mt-0.5">URL: ${escapeHtml(customUrl)}</p>` : ''}
        </div>
      </div>
      <div class="mt-2.5 pt-2 border-t border-[#E6E6E6]">
        ${
          badgeHtml
            ? `<div class="p-1.5 rounded-lg bg-[#141413] inline-flex items-center">${badgeHtml}</div>`
            : '<div class="px-2 py-1 rounded-lg bg-white border border-dashed border-[#D4D4D4] text-[10px] text-[#616161] italic">Badge hidden (empty)</div>'
        }
      </div>
    `;
  }

  function updateVideoPreview(slotNum) {
    const select = container.querySelector(`#video-slot-${slotNum}`);
    const urlInput = container.querySelector(`#video-slot-${slotNum}-url`);
    const previewEl = container.querySelector(`#video-slot-${slotNum}-preview`);
    if (!select || !previewEl) return;
    const video = videosCatalog.find((v) => v.id === select.value);
    const customUrl = urlInput?.value.trim() || '';
    if (!video && !customUrl) {
      previewEl.innerHTML = '<p class="text-[11px] text-[#616161]">No video selected</p>';
      return;
    }
    const displayTitle = video ? getVideoDisplayTitle(video) : 'Custom Video';
    const displayCity = video ? (video.city || 'India') : 'Custom URL';
    const posterSrc = video?.posterImage || video?.poster || video?.avatar || './assets/hero-mobile.jpg';
    previewEl.innerHTML = `
      <div class="flex items-center gap-2.5">
        <img src="${escapeHtml(posterSrc)}" alt="${escapeHtml(displayTitle)}" class="w-10 h-14 rounded-lg object-cover shrink-0 border border-[#D4D4D4]" />
        <div class="min-w-0 flex-1">
          <p class="text-[11px] font-bold text-[#141413] line-clamp-2 leading-tight">${escapeHtml(displayTitle)}</p>
          <p class="text-[10px] text-[#CD0000] mt-0.5">${escapeHtml(displayCity)}</p>
          ${customUrl ? `<p class="text-[10px] text-[#616161] truncate mt-0.5">${escapeHtml(customUrl)}</p>` : ''}
        </div>
      </div>
    `;
  }

  // Wire Store slot search, uploads & previews
  [1, 2, 3].forEach((slotNum) => {
    const searchInput = container.querySelector(`#store-slot-${slotNum}-search`);
    const select = container.querySelector(`#store-slot-${slotNum}`);
    const urlInput = container.querySelector(`#store-slot-${slotNum}-url`);
    const imgInput = container.querySelector(`#store-slot-${slotNum}-image`);
    const badgeInput = container.querySelector(`#store-slot-${slotNum}-badge`);
    const ratingInput = container.querySelector(`#store-slot-${slotNum}-rating`);

    wireCloudinaryUpload(
      `#upload-store-slot-${slotNum}-img-btn`,
      `#file-store-slot-${slotNum}-img`,
      `#store-slot-${slotNum}-image`,
      `Store Slot ${slotNum} image`,
      () => updateStorePreview(slotNum)
    );

    searchInput?.addEventListener('input', (e) => {
      const currentVal = select?.value || '';
      populateStoreOptions(slotNum, currentVal, e.target.value);
      renderStoreSearchDropdown(slotNum, e.target.value);
      updateStorePreview(slotNum);
    });
    select?.addEventListener('change', () => updateStorePreview(slotNum));
    urlInput?.addEventListener('input', () => updateStorePreview(slotNum));
    imgInput?.addEventListener('input', () => updateStorePreview(slotNum));
    badgeInput?.addEventListener('input', () => updateStorePreview(slotNum));
    ratingInput?.addEventListener('input', () => updateStorePreview(slotNum));
  });

  // Rating Stepper handlers
  container.querySelectorAll('[data-rating-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = btn.getAttribute('data-rating-inc');
      const input = container.querySelector(`#store-slot-${slot}-rating`);
      if (!input) return;
      const current = parseFloat(input.value);
      const next = isNaN(current) ? 4.5 : Math.min(5.0, Math.round((current + 0.1) * 10) / 10);
      input.value = next.toFixed(1);
      updateStorePreview(slot);
    });
  });

  container.querySelectorAll('[data-rating-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = btn.getAttribute('data-rating-dec');
      const input = container.querySelector(`#store-slot-${slot}-rating`);
      if (!input) return;
      const current = parseFloat(input.value);
      const next = isNaN(current) ? 4.5 : Math.max(0.0, Math.round((current - 0.1) * 10) / 10);
      input.value = next.toFixed(1);
      updateStorePreview(slot);
    });
  });

  container.querySelectorAll('[data-rating-clear]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = btn.getAttribute('data-rating-clear');
      const input = container.querySelector(`#store-slot-${slot}-rating`);
      if (!input) return;
      input.value = '';
      updateStorePreview(slot);
    });
  });

  // Wire Video slot search, Cloudinary uploads & previews
  [1, 2, 3, 4].forEach((slotNum) => {
    const searchInput = container.querySelector(`#video-slot-${slotNum}-search`);
    const select = container.querySelector(`#video-slot-${slotNum}`);
    const urlInput = container.querySelector(`#video-slot-${slotNum}-url`);

    wireCloudinaryUpload(
      `#upload-video-slot-${slotNum}-btn`,
      `#file-video-slot-${slotNum}`,
      `#video-slot-${slotNum}-url`,
      `Video Slot ${slotNum}`,
      () => updateVideoPreview(slotNum)
    );

    searchInput?.addEventListener('input', (e) => {
      const currentVal = select?.value || '';
      populateVideoOptions(slotNum, currentVal, e.target.value);
      renderVideoSearchDropdown(slotNum, e.target.value);
      updateVideoPreview(slotNum);
    });
    select?.addEventListener('change', () => updateVideoPreview(slotNum));
    urlInput?.addEventListener('input', () => updateVideoPreview(slotNum));
  });

  populateForm(config);

  // Catalog Manager State & Renderers (Categories, Occasions, Budgets, Gender Config)
  let editableCategories = structuredClone(config.categories || DEFAULT_HOMEPAGE_CONFIG.categories);
  let editableOccasions = structuredClone(config.occasions || DEFAULT_HOMEPAGE_CONFIG.occasions);
  let editableBudgets = structuredClone(config.budgets || DEFAULT_HOMEPAGE_CONFIG.budgets);

  const defaultGenderSelect = container.querySelector('#admin-default-gender');
  const menHeadingInput = container.querySelector('#admin-men-heading');
  const menDesktopImgInput = container.querySelector('#admin-men-desktop-img');
  const categoriesListEl = container.querySelector('#admin-categories-list');
  const occasionsListEl = container.querySelector('#admin-occasions-list');
  const budgetsListEl = container.querySelector('#admin-budgets-list');

  if (defaultGenderSelect) defaultGenderSelect.value = config.genderConfig?.defaultGender || 'women';
  if (menHeadingInput) menHeadingInput.value = config.genderConfig?.men?.headingLine1 || 'Crafted menswear,';
  if (menDesktopImgInput) menDesktopImgInput.value = config.genderConfig?.men?.desktopImage || '';

  wireCloudinaryUpload('#upload-men-hero-btn', '#file-men-hero', '#admin-men-desktop-img', 'Men hero image');

  function renderCatalogItemsList(items, listEl, kindLabel, onRender) {
    if (!listEl) return;
    listEl.innerHTML = items
      .map(
        (item, idx) => `
      <div class="p-3 rounded-xl bg-[#F8F8F8] border border-[#E6E6E6] flex items-start gap-3">
        <img src="${escapeHtml(item.image || './assets/hero-mobile.jpg')}" alt="${escapeHtml(item.name)}" class="w-12 h-12 rounded-full object-cover border border-[#CD0000] shrink-0 bg-white" />
        <div class="flex-1 min-w-0 space-y-2">
          <div class="grid grid-cols-2 gap-2">
            <input type="text" data-${kindLabel}-name="${idx}" value="${escapeHtml(item.name)}" placeholder="Name" class="px-2.5 py-1.5 rounded-lg border border-[#D4D4D4] text-xs bg-white font-semibold" />
            <select data-${kindLabel}-gender="${idx}" class="px-2 py-1.5 rounded-lg border border-[#D4D4D4] text-xs bg-white">
              <option value="women" ${item.gender === 'women' ? 'selected' : ''}>Women</option>
              <option value="men" ${item.gender === 'men' ? 'selected' : ''}>Men</option>
              <option value="all" ${item.gender === 'all' ? 'selected' : ''}>Both (All)</option>
            </select>
          </div>
          <div class="flex items-center gap-1.5">
            <input type="text" data-${kindLabel}-query="${idx}" value="${escapeHtml(item.query || item.name)}" placeholder="Filter Keyword" class="w-28 px-2.5 py-1.5 rounded-lg border border-[#D4D4D4] text-[11px] bg-white" />
            <input type="text" id="${kindLabel}-img-${idx}" data-${kindLabel}-image="${idx}" value="${escapeHtml(item.image || '')}" placeholder="Image URL" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-[#D4D4D4] text-[11px] bg-white" />
            <button type="button" data-${kindLabel}-del="${idx}" class="px-2 py-1.5 rounded-lg text-[11px] font-semibold text-[#CD0000] hover:bg-[#CD0000]/10 cursor-pointer">Del</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    listEl.querySelectorAll(`[data-${kindLabel}-name]`).forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = parseInt(inp.getAttribute(`data-${kindLabel}-name`), 10);
        items[idx].name = e.target.value;
      });
    });
    listEl.querySelectorAll(`[data-${kindLabel}-gender]`).forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const idx = parseInt(sel.getAttribute(`data-${kindLabel}-gender`), 10);
        items[idx].gender = e.target.value;
      });
    });
    listEl.querySelectorAll(`[data-${kindLabel}-query]`).forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = parseInt(inp.getAttribute(`data-${kindLabel}-query`), 10);
        items[idx].query = e.target.value;
      });
    });
    listEl.querySelectorAll(`[data-${kindLabel}-image]`).forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = parseInt(inp.getAttribute(`data-${kindLabel}-image`), 10);
        items[idx].image = e.target.value;
      });
    });
    listEl.querySelectorAll(`[data-${kindLabel}-del]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute(`data-${kindLabel}-del`), 10);
        items.splice(idx, 1);
        onRender();
      });
    });
  }

  function renderBudgetsList() {
    if (!budgetsListEl) return;
    budgetsListEl.innerHTML = editableBudgets
      .map(
        (b, idx) => `
      <div class="p-3 rounded-xl bg-[#F8F8F8] border border-[#E6E6E6] space-y-2">
        <div class="grid grid-cols-2 gap-2">
          <input type="text" data-budget-label-idx="${idx}" value="${escapeHtml(b.label)}" placeholder="₹0–1,500" class="px-2.5 py-1.5 rounded-lg border border-[#D4D4D4] text-xs bg-white font-bold" />
          <input type="text" data-budget-tag-idx="${idx}" value="${escapeHtml(b.tag)}" placeholder="Best Value" class="px-2.5 py-1.5 rounded-lg border border-[#D4D4D4] text-xs bg-white" />
        </div>
        <div class="grid grid-cols-3 gap-2">
          <input type="number" data-budget-min-idx="${idx}" value="${b.minPrice ?? ''}" placeholder="Min ₹" class="px-2.5 py-1.5 rounded-lg border border-[#D4D4D4] text-xs bg-white" />
          <input type="number" data-budget-max-idx="${idx}" value="${b.maxPrice ?? ''}" placeholder="Max ₹ (blank=+)" class="px-2.5 py-1.5 rounded-lg border border-[#D4D4D4] text-xs bg-white" />
          <select data-budget-gender-idx="${idx}" class="px-2 py-1.5 rounded-lg border border-[#D4D4D4] text-xs bg-white">
            <option value="all" ${b.gender === 'all' ? 'selected' : ''}>Both (All)</option>
            <option value="women" ${b.gender === 'women' ? 'selected' : ''}>Women</option>
            <option value="men" ${b.gender === 'men' ? 'selected' : ''}>Men</option>
          </select>
        </div>
      </div>
    `
      )
      .join('');

    budgetsListEl.querySelectorAll('[data-budget-label-idx]').forEach((inp) => {
      inp.addEventListener('input', (e) => { editableBudgets[parseInt(inp.getAttribute('data-budget-label-idx'), 10)].label = e.target.value; });
    });
    budgetsListEl.querySelectorAll('[data-budget-tag-idx]').forEach((inp) => {
      inp.addEventListener('input', (e) => { editableBudgets[parseInt(inp.getAttribute('data-budget-tag-idx'), 10)].tag = e.target.value; });
    });
    budgetsListEl.querySelectorAll('[data-budget-min-idx]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        editableBudgets[parseInt(inp.getAttribute('data-budget-min-idx'), 10)].minPrice = val === '' ? 0 : Number(val);
      });
    });
    budgetsListEl.querySelectorAll('[data-budget-max-idx]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        editableBudgets[parseInt(inp.getAttribute('data-budget-max-idx'), 10)].maxPrice = val === '' ? null : Number(val);
      });
    });
    budgetsListEl.querySelectorAll('[data-budget-gender-idx]').forEach((sel) => {
      sel.addEventListener('change', (e) => { editableBudgets[parseInt(sel.getAttribute('data-budget-gender-idx'), 10)].gender = e.target.value; });
    });
  }

  const renderAllCatalogSections = () => {
    renderCatalogItemsList(editableCategories, categoriesListEl, 'cat', renderAllCatalogSections);
    renderCatalogItemsList(editableOccasions, occasionsListEl, 'occ', renderAllCatalogSections);
    renderBudgetsList();
  };

  renderAllCatalogSections();

  container.querySelector('#admin-add-category-btn')?.addEventListener('click', () => {
    editableCategories.push({
      id: `cat-custom-${Date.now()}`,
      name: 'New Category',
      gender: 'women',
      query: 'New',
      image: './assets/hero-mobile.jpg',
    });
    renderAllCatalogSections();
  });

  container.querySelector('#admin-add-occasion-btn')?.addEventListener('click', () => {
    editableOccasions.push({
      id: `occ-custom-${Date.now()}`,
      name: 'New Occasion',
      gender: 'women',
      query: 'Festive',
      image: './assets/hero-mobile.jpg',
    });
    renderAllCatalogSections();
  });

  function buildPayloadFromForm() {
    const s1Desktop = desktopImgInput?.value.trim() || './assets/hero-desktop.jpg';
    const s1Mobile = mobileImgInput?.value.trim() || './assets/hero-mobile.jpg';
    const s2Desktop = slide2DesktopImgInput?.value.trim() || s1Desktop;
    const s2Mobile = slide2MobileImgInput?.value.trim() || s1Mobile;

    return {
      banner: {
        imageDesktop: s1Desktop,
        imageMobile: s1Mobile,
        slides: [
          { imageDesktop: s1Desktop, imageMobile: s1Mobile },
          { imageDesktop: s2Desktop, imageMobile: s2Mobile },
        ],
        badgeTitle: badgeTitleInput?.value.trim() || 'Personal Shopping Assistance',
        badgeSubtitle: badgeSubInput?.value.trim() || 'Across Indian Cities',
        headingLine1: heading1Input?.value.trim() || 'Someone is',
        headingLine2: heading2Input?.value.trim() || 'there.',
        subtitle: subtitleInput?.value.trim() || 'Shop from anywhere.',
        button1: {
          text: btn1TextInput?.value.trim() || 'Book a Session',
          action: btn1ActionInput?.value || 'book_session',
          link: btn1ActionInput?.value === 'book_session' ? '#/book' : btn1ActionInput?.value,
          enabled: Boolean(btn1EnabledInput?.checked),
        },
        button2: {
          text: btn2TextInput?.value.trim() || 'Explore Stores',
          action: btn2ActionInput?.value === 'book_session' ? 'book_session' : 'explore_stores',
          link: btn2ActionInput?.value || '#/stores',
          enabled: Boolean(btn2EnabledInput?.checked),
        },
      },
      featuredStores: [1, 2, 3].map((slotNum) => {
        const id = container.querySelector(`#store-slot-${slotNum}`)?.value || 'store-kalyani-cotton';
        const storeUrl = container.querySelector(`#store-slot-${slotNum}-url`)?.value.trim() || '';
        const image = container.querySelector(`#store-slot-${slotNum}-image`)?.value.trim() || '';
        const badge = container.querySelector(`#store-slot-${slotNum}-badge`)?.value.trim() || '';
        const rawRating = container.querySelector(`#store-slot-${slotNum}-rating`)?.value.trim() || '';
        const rating = rawRating !== '' && !isNaN(parseFloat(rawRating))
          ? parseFloat(parseFloat(rawRating).toFixed(1))
          : null;
        return { id, badge, rating, storeUrl, image };
      }),
      featuredVideos: [1, 2, 3, 4].map((slotNum) => {
        const id = container.querySelector(`#video-slot-${slotNum}`)?.value || `video-0${slotNum}`;
        const videoUrl = container.querySelector(`#video-slot-${slotNum}-url`)?.value.trim() || '';
        return { id, videoUrl };
      }),
      genderConfig: {
        ...(config.genderConfig || DEFAULT_HOMEPAGE_CONFIG.genderConfig),
        defaultGender: defaultGenderSelect?.value === 'men' ? 'men' : 'women',
        men: {
          ...(config.genderConfig?.men || DEFAULT_HOMEPAGE_CONFIG.genderConfig.men),
          headingLine1: menHeadingInput?.value.trim() || 'Crafted menswear,',
          desktopImage: menDesktopImgInput?.value.trim() || DEFAULT_HOMEPAGE_CONFIG.genderConfig.men.desktopImage,
          mobileImage: menDesktopImgInput?.value.trim() || DEFAULT_HOMEPAGE_CONFIG.genderConfig.men.mobileImage,
        },
      },
      categories: editableCategories,
      occasions: editableOccasions,
      budgets: editableBudgets,
    };
  }

  async function handleSave() {
    const payload = buildPayloadFromForm();
    const saveBtn = container.querySelector('#admin-save-btn');
    const topSaveBtn = container.querySelector('#admin-top-save-btn');
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<span>Saving...</span>';
    }
    if (topSaveBtn) {
      topSaveBtn.disabled = true;
      topSaveBtn.innerHTML = '<span>Saving...</span>';
    }

    try {
      const saved = await saveHomepageConfig(payload);
      showToast('Homepage configuration saved successfully!', 'success');
      config = saved;
    } catch {
      showToast('Failed to save configuration. Please try again.', 'error');
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = `
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span>Save &amp; Publish Changes</span>
        `;
      }
      if (topSaveBtn) {
        topSaveBtn.disabled = false;
        topSaveBtn.innerHTML = `
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"></path>
            <polyline points="17 21 17 13 7 13 7 21"></polyline>
            <polyline points="7 3 7 8 15 8"></polyline>
          </svg>
          <span>Save Changes</span>
        `;
      }
    }
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSave();
  });

  container.querySelector('#admin-top-save-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    handleSave();
  });

  container.querySelector('#admin-reset-btn')?.addEventListener('click', async () => {
    if (window.confirm('Reset all homepage settings to original defaults?')) {
      const fresh = await resetHomepageConfig();
      populateForm(fresh || DEFAULT_HOMEPAGE_CONFIG);
      showToast('Reset to original default settings.', 'success');
    }
  });

  container.querySelector('#admin-view-home-btn')?.addEventListener('click', () => {
    navigate('/');
  });

  // Sidebar & Tab Navigation (Shopify Style)
  const homeFilterBtns = Array.from(container.querySelectorAll('[data-home-filter]'));
  const tabUsersBtn = container.querySelector('#admin-tab-btn-users');
  const tabSellersBtn = container.querySelector('#admin-tab-btn-sellers');

  const contentHome = container.querySelector('#admin-tab-content-home');
  const contentUsers = container.querySelector('#admin-tab-content-users');
  const contentSellers = container.querySelector('#admin-tab-content-sellers');

  const sectionBanner = container.querySelector('#admin-section-banner');
  const sectionStores = container.querySelector('#admin-section-stores');
  const sectionVideos = container.querySelector('#admin-section-videos');
  const sectionCatalog = container.querySelector('#admin-section-catalog');

  const usersBadge = container.querySelector('#admin-users-badge-count');
  const sellersBadge = container.querySelector('#admin-sellers-badge-count');
  const topSaveBtn = container.querySelector('#admin-top-save-btn');
  const sidebarSearchInput = container.querySelector('#admin-sidebar-search');

  const usersTabInstance = createAdminUsersTab(contentUsers, showToast, (count) => {
    if (usersBadge) usersBadge.textContent = String(count);
  });

  const sellersTabInstance = createAdminSellersTab(contentSellers, showToast, (count) => {
    if (sellersBadge) sellersBadge.textContent = String(count);
  });

  function setSidebarActive(activeEl) {
    [...homeFilterBtns, tabUsersBtn, tabSellersBtn].forEach((el) => {
      if (!el) return;
      if (el === activeEl) {
        el.classList.remove('text-[#B5B5B5]', 'hover:text-white', 'hover:bg-[#262626]');
        el.classList.add('bg-[#303030]', 'text-white', 'font-semibold');
      } else {
        el.classList.remove('bg-[#303030]', 'text-white', 'font-semibold');
        el.classList.add('text-[#B5B5B5]', 'hover:text-white', 'hover:bg-[#262626]');
      }
    });
  }

  function applyHomeSectionFilter(filterName, clickedBtn) {
    contentHome?.classList.remove('hidden');
    contentUsers?.classList.add('hidden');
    contentSellers?.classList.add('hidden');
    topSaveBtn?.classList.remove('hidden');

    if (filterName === 'banner') {
      sectionBanner?.classList.remove('hidden');
      sectionStores?.classList.add('hidden');
      sectionVideos?.classList.add('hidden');
      sectionCatalog?.classList.add('hidden');
      if (breadcrumbEl) breadcrumbEl.textContent = 'Storefront / Hero Banner (2 Slides)';
    } else if (filterName === 'stores') {
      sectionBanner?.classList.add('hidden');
      sectionStores?.classList.remove('hidden');
      sectionVideos?.classList.add('hidden');
      sectionCatalog?.classList.add('hidden');
      if (breadcrumbEl) breadcrumbEl.textContent = 'Storefront / Featured Stores';
    } else if (filterName === 'videos') {
      sectionBanner?.classList.add('hidden');
      sectionStores?.classList.add('hidden');
      sectionVideos?.classList.remove('hidden');
      sectionCatalog?.classList.add('hidden');
      if (breadcrumbEl) breadcrumbEl.textContent = 'Storefront / Store Finds Videos';
    } else if (filterName === 'catalog') {
      sectionBanner?.classList.add('hidden');
      sectionStores?.classList.add('hidden');
      sectionVideos?.classList.add('hidden');
      sectionCatalog?.classList.remove('hidden');
      if (breadcrumbEl) breadcrumbEl.textContent = 'Storefront / Categories, Occasions & Budgets';
    } else {
      sectionBanner?.classList.remove('hidden');
      sectionStores?.classList.remove('hidden');
      sectionVideos?.classList.remove('hidden');
      sectionCatalog?.classList.remove('hidden');
      if (breadcrumbEl) breadcrumbEl.textContent = 'Storefront / Homepage All';
    }

    setSidebarActive(clickedBtn || homeFilterBtns[0]);
  }

  function switchTab(targetTab) {
    if (targetTab === 'home') {
      applyHomeSectionFilter('all', homeFilterBtns[0]);
      return;
    }
    contentHome?.classList.add('hidden');
    topSaveBtn?.classList.add('hidden');
    if (targetTab === 'users') {
      contentUsers?.classList.remove('hidden');
      contentSellers?.classList.add('hidden');
      setSidebarActive(tabUsersBtn);
      if (breadcrumbEl) breadcrumbEl.textContent = 'Accounts / Registered Customers';
      usersTabInstance.reload();
    } else if (targetTab === 'sellers') {
      contentUsers?.classList.add('hidden');
      contentSellers?.classList.remove('hidden');
      setSidebarActive(tabSellersBtn);
      if (breadcrumbEl) breadcrumbEl.textContent = 'Accounts / Sellers & Media';
      sellersTabInstance.reload();
    }
  }

  homeFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyHomeSectionFilter(btn.getAttribute('data-home-filter') || 'all', btn);
    });
  });

  tabUsersBtn?.addEventListener('click', () => switchTab('users'));
  tabSellersBtn?.addEventListener('click', () => switchTab('sellers'));

  // Sidebar quick filter
  sidebarSearchInput?.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    const navItems = [...homeFilterBtns, tabUsersBtn, tabSellersBtn].filter(Boolean);
    navItems.forEach((item) => {
      const label = (item.textContent || '').toLowerCase();
      item.style.display = (!q || label.includes(q)) ? '' : 'none';
    });
  });
}
