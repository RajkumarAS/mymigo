import unittest
import json
import os
import re

class StoreProfileTests(unittest.TestCase):
    def setUp(self):
        self.base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    def test_store_profile_data_file_exists(self):
        file_path = os.path.join(self.base_dir, 'src', 'data', 'storeProfileData.js')
        self.assertTrue(os.path.exists(file_path), "storeProfileData.js should exist")
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Check export
        self.assertIn('export function getStoreProfileData', content)
        # Check categories
        self.assertIn("'Sarees'", content)
        self.assertIn("'Kurtis'", content)
        self.assertIn("'2 Piece'", content)
        self.assertIn("'Daily Wear'", content)
        # Check stats
        self.assertIn("posts: '1,192'", content)
        self.assertIn("followers: '204K'", content)
        # Check delivery badge
        self.assertIn('Next Day Delivery', content)

    def test_store_profile_page_components_and_features(self):
        file_path = os.path.join(self.base_dir, 'src', 'pages', 'StoreProfilePage.js')
        self.assertTrue(os.path.exists(file_path), "StoreProfilePage.js should exist")
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Check export function
        self.assertIn('export async function renderStoreProfilePage', content)

        # Check Instagram Business features
        self.assertIn('bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600', content, "Story ring gradient must be present")
        self.assertIn('Book Video Call', content, "Book Video Call button must be present")
        self.assertNotIn('>WhatsApp<', content, "WhatsApp button must be removed")
        self.assertNotIn('>Instagram<', content, "Instagram button must be removed")
        self.assertIn('store-share-btn', content, "Share button must be present")
        self.assertIn('Connections', content, "Must use Connections instead of Followers")

        # Check tabs: Products, Videos, Photos
        self.assertIn('data-profile-tab="products"', content)
        self.assertIn('data-profile-tab="videos"', content)
        self.assertIn('data-profile-tab="photos"', content)
        self.assertIn('whitespace-nowrap', content, "Must ensure Products tab label is single line")

        # Check "Shop By" toggle filter
        self.assertIn('id="shop-by-toggle-btn"', content, "Shop By toggle button must exist")
        self.assertIn('id="shop-by-categories-container"', content, "Categories container must exist")
        self.assertIn('shop-by-caret', content, "Shop By caret must exist")
        self.assertIn('data-category-pill', content, "Category pills must exist")

        # Check 2 products per grid row
        self.assertIn('grid grid-cols-2 gap-3', content, "Must use 2 products per grid row")

        # Check product cards
        self.assertIn('data-open-product-gallery', content, "Clicking product image must open gallery")
        self.assertIn('data-quick-buy-id', content, "Clicking Buy button must open QuickBuyModal")
        self.assertIn('openImageGalleryModal', content, "Must import and use openImageGalleryModal")
        self.assertIn('openQuickBuyModal', content, "Must import and use openQuickBuyModal")

        # Check Photo Lightbox with Next / Previous Arrows
        self.assertIn('openPhotoLightbox', content, "Must have photo lightbox modal")
        self.assertIn('photo-lightbox-prev-btn', content, "Must have Previous arrow button in photo popup")
        self.assertIn('photo-lightbox-next-btn', content, "Must have Next arrow button in photo popup")
        self.assertIn('photo-counter-text', content, "Must have photo counter text in photo popup")

        # Check Seller Profile Editing
        self.assertIn('openEditProfileModal', content, "Must have edit profile modal for sellers")
        self.assertIn('edit-store-name', content, "Must allow changing store name")
        self.assertIn('edit-store-desc', content, "Must allow changing store description")
        self.assertIn('edit-store-city', content, "Must allow changing store city/place")
        self.assertIn('edit-avatar-file', content, "Must allow changing profile picture")

        # Check Highlights with "+" Button (First) and Story Viewer
        self.assertIn('id="add-highlight-trigger-btn"', content, "Must have + button as first highlight item")
        self.assertIn('openStoryViewerModal', content, "Must have Story Viewer modal")
        self.assertIn('data-open-story-highlight', content, "Clicking highlight must open story")

        # Check Add Product option in products section
        self.assertIn('id="store-add-product-btn"', content, "Must have Add Product button in products tab")
        self.assertIn('openAddProductModal', content, "Must have Add Product modal")

        # Check Create Poster option in photos section
        self.assertIn('id="store-create-poster-btn"', content, "Must have Create Poster button in photos tab")
        self.assertIn('openCreatePosterModal', content, "Must have Create Poster modal")

    def test_reel_player_has_10_scrollable_products(self):
        file_path = os.path.join(self.base_dir, 'src', 'components', 'ReelPlayer.js')
        self.assertTrue(os.path.exists(file_path), "ReelPlayer.js should exist")
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Check for 10 products
        self.assertIn('-p10', content, "Reel player must have up to 10 products")
        self.assertIn('scrollToProduct', content, "Reel player must support product scrolling")
        self.assertIn('data-product-track', content, "Reel player must have product track")

    def test_image_gallery_modal_supports_6_images(self):
        file_path = os.path.join(self.base_dir, 'src', 'components', 'ImageGalleryModal.js')
        self.assertTrue(os.path.exists(file_path), "ImageGalleryModal.js should exist")
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Verify support for up to 6 images
        self.assertIn('slice(0, 6)', content, "Should slice up to 6 images")
        self.assertIn('galleryImages.length', content, "Should dynamically show total image count")

    def test_auth_modal_no_blinking_and_has_demo_otp_button(self):
        file_path = os.path.join(self.base_dir, 'src', 'components', 'AuthModal.js')
        self.assertTrue(os.path.exists(file_path), "AuthModal.js should exist")
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Check that timer does not re-render modal (fixing the screen blink bug)
        self.assertIn('updateCountdownUI', content, "Must use dedicated DOM update for timer")

        # Check clickable Demo/Sample OTP button
        self.assertIn('id="btn-demo-otp"', content, "Clickable Sample OTP button must exist")
        self.assertIn('fillDemoOtp', content, "Must have fillDemoOtp function to auto-fill OTP")

        # Check Account setup for Customer and Seller
        self.assertIn('btn-choose-customer-account', content, "Must allow creating Customer account")
        self.assertIn('btn-choose-seller-account', content, "Must allow creating Seller account")
        self.assertIn('btn-choose-both-accounts', content, "Must allow creating both accounts")

    def test_user_account_switcher_and_roles(self):
        file_path = os.path.join(self.base_dir, 'src', 'components', 'AuthModal.js')
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Check role switcher functionality
        self.assertIn('export function switchUserRole', content, "Must export switchUserRole")
        self.assertIn('export function switchActiveAccount', content, "Must export switchActiveAccount")
        self.assertIn('data-switch-to-account', content, "Must have account switcher items")
        self.assertIn('add-type-shopper-btn', content, "Must have option to add shopper account")
        self.assertIn('add-type-seller-btn', content, "Must have option to add seller account")

        # Check Navbar integration
        navbar_path = os.path.join(self.base_dir, 'src', 'components', 'Navbar.js')
        with open(navbar_path, 'r', encoding='utf-8') as f:
            nav_content = f.read()

        self.assertIn('desktop-user-pill-btn', nav_content, "Must have user pill button in desktop navbar")
        self.assertIn('openAccountSwitcherBottomSheet', nav_content, "Navbar must open bottom sheet switcher on user pill click or hold")

    def test_multi_account_limits_2_shoppers_and_3_sellers(self):
        file_path = os.path.join(self.base_dir, 'src', 'components', 'AuthModal.js')
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Check maximum limits: 2 shopper and 3 seller accounts per mobile number
        self.assertIn('MAX_SHOPPERS_PER_NUMBER = 2', content, "Must allow max 2 shopper accounts per mobile number")
        self.assertIn('MAX_SELLERS_PER_NUMBER = 3', content, "Must allow max 3 seller accounts per mobile number")

        # Check functions to add accounts and switch
        self.assertIn('export function addShopperAccount', content, "Must export addShopperAccount")
        self.assertIn('export function addSellerAccount', content, "Must export addSellerAccount")
        self.assertIn('export function switchActiveAccount', content, "Must export switchActiveAccount")

    def test_instagram_bottom_sheet_account_switcher_and_long_press(self):
        auth_path = os.path.join(self.base_dir, 'src', 'components', 'AuthModal.js')
        with open(auth_path, 'r', encoding='utf-8') as f:
            auth_content = f.read()

        # Check Instagram-style bottom sheet modal
        self.assertIn('openAccountSwitcherBottomSheet', auth_content, "Must have bottom sheet account switcher")
        self.assertIn('sheet-drag-handle', auth_content, "Must have Instagram-style drag handle")
        self.assertIn('data-switch-to-account', auth_content, "Must support switching accounts")
        self.assertIn('sheet-add-account-toggle-btn', auth_content, "Must have + Add Account button")

        # Check long-press (click and hold) support in Navbar.js
        navbar_path = os.path.join(self.base_dir, 'src', 'components', 'Navbar.js')
        with open(navbar_path, 'r', encoding='utf-8') as f:
            nav_content = f.read()

        self.assertIn('attachLongPressListener', nav_content, "Navbar must implement click and hold (long press)")
        self.assertIn('openAccountSwitcherBottomSheet', nav_content, "Navbar must trigger bottom sheet account switcher")

    def test_store_resolution_handles_kalyani_cotton_variants(self):
        file_path = os.path.join(self.base_dir, 'src', 'pages', 'StoreProfilePage.js')
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Verify it resolves both 'kalyani-cotton' and 'store-kalyani-cotton'
        self.assertIn('store-kalyani-cotton', content)
        self.assertIn('cleanId', content)

    def test_loved_stores_feature_and_integration(self):
        # 1. Verify lovedStoresService.js exists with correct API
        service_path = os.path.join(self.base_dir, 'src', 'services', 'lovedStoresService.js')
        self.assertTrue(os.path.exists(service_path), "lovedStoresService.js must exist")
        with open(service_path, 'r', encoding='utf-8') as f:
            service_content = f.read()
        self.assertIn('getLovedStores', service_content)
        self.assertIn('isStoreLoved', service_content)
        self.assertIn('toggleLovedStore', service_content)
        self.assertIn('Added to your Loves ❤️', service_content)
        self.assertIn('mymigo_loved_stores_v1', service_content)

        # 2. Verify StoreProfilePage has love buttons (header and primary action)
        store_profile_path = os.path.join(self.base_dir, 'src', 'pages', 'StoreProfilePage.js')
        with open(store_profile_path, 'r', encoding='utf-8') as f:
            store_content = f.read()
        self.assertIn('store-love-header-btn', store_content, "Store profile must have header love button")
        self.assertIn('store-love-action-btn', store_content, "Store profile must have action love button")
        self.assertIn('isStoreLoved', store_content)
        self.assertIn('toggleLovedStore', store_content)

        # 3. Verify ProfilePage dynamically displays saved stores as "My Loves"
        profile_path = os.path.join(self.base_dir, 'src', 'pages', 'ProfilePage.js')
        with open(profile_path, 'r', encoding='utf-8') as f:
            profile_content = f.read()
        self.assertIn('getLovedStores', profile_content)
        self.assertIn('data-remove-loved-store', profile_content)
        self.assertIn('My Loves by', profile_content)
        self.assertIn('>My Loves<', profile_content)

        # 4. Verify StoreCard provides love button on directory cards
        card_path = os.path.join(self.base_dir, 'src', 'components', 'StoreCard.js')
        with open(card_path, 'r', encoding='utf-8') as f:
            card_content = f.read()
        self.assertIn('data-store-love-btn', card_content)
        self.assertIn('toggleLovedStore', card_content)

    def test_simple_shopper_profile_and_removed_affiliates(self):
        # 1. Verify seller mode toggle button and affiliate buttons were removed from StoreProfilePage
        store_profile_path = os.path.join(self.base_dir, 'src', 'pages', 'StoreProfilePage.js')
        with open(store_profile_path, 'r', encoding='utf-8') as f:
            store_content = f.read()
        self.assertNotIn('toggle-seller-mode-btn', store_content, "Seller mode toggle button must be removed")
        self.assertNotIn('data-affiliate-product-btn', store_content, "Affiliate link button must be removed from product items")
        self.assertIn('store-upload-reel-btn', store_content, "Seller store Videos tab must allow uploading videos")
        self.assertIn('store-create-poster-btn', store_content, "Seller store Photos tab must allow creating posters")
        self.assertIn('isSellerMode', store_content, "Upload actions must be restricted to Seller mode")

        # 2. Verify ProfilePage keeps shopper profile simple (no affiliated items, no reels/image upload tabs)
        profile_path = os.path.join(self.base_dir, 'src', 'pages', 'ProfilePage.js')
        with open(profile_path, 'r', encoding='utf-8') as f:
            profile_content = f.read()
        self.assertNotIn('affiliated-items-card-btn', profile_content, "Affiliated Items must be removed from Shopper profile")
        self.assertNotIn('data-remove-affiliated-item', profile_content, "Affiliated Items section must be removed")
        self.assertNotIn('profile-post-reel-btn', profile_content, "Shoppers cannot post reels from profile")
        self.assertNotIn('profile-post-image-btn', profile_content, "Shoppers cannot post images from profile")
        self.assertIn('profile-name-switcher-btn', profile_content, "Must have profile name switcher in header bar")
        self.assertIn('connections-pill-btn', profile_content, "Must have connections pill button in header bar")
        self.assertIn('edit-profile-btn', profile_content, "Must have Edit Profile button in profile hero")
        self.assertIn('share-profile-btn', profile_content, "Must have simple icon share button in header")

    def test_navbar_profile_click_and_hold_and_seller_only_upload_modal(self):
        # 1. Verify UploadVideoModal only supports stores/sellers (no shopper profile upload)
        modal_path = os.path.join(self.base_dir, 'src', 'components', 'UploadVideoModal.js')
        with open(modal_path, 'r', encoding='utf-8') as f:
            modal_content = f.read()
        self.assertNotIn('My Profile', modal_content, "UploadVideoModal must not offer shopper profile upload")
        self.assertIn('uploadMediaFile(uploadedFile)', modal_content, "UploadVideoModal must pass File object to uploadMediaFile")

        # 2. Verify Navbar handles click to open active profile and hold to switch accounts
        navbar_path = os.path.join(self.base_dir, 'src', 'components', 'Navbar.js')
        with open(navbar_path, 'r', encoding='utf-8') as f:
            navbar_content = f.read()

        self.assertIn('handleOpenActiveProfile', navbar_content, "Must have direct click action to open active profile")
        self.assertIn('handleOpenAccountSwitcher', navbar_content, "Must have hold action to open account switcher")
        self.assertIn('attachLongPressListener(el, handleOpenAccountSwitcher, handleOpenActiveProfile)', navbar_content)

    def test_account_switcher_drawer_layout_and_shopper_profile_handle(self):
        # 1. Verify AuthModal bottom drawer layout and safe viewport styles
        auth_modal_path = os.path.join(self.base_dir, 'src', 'components', 'AuthModal.js')
        with open(auth_modal_path, 'r', encoding='utf-8') as f:
            auth_content = f.read()

        self.assertIn('100dvh', auth_content, "Sheet overlay must support dynamic viewport height")
        self.assertIn('z-[100]', auth_content, "Sheet overlay must use high z-index to stay above mobile dock")
        self.assertIn('closeSheet()', auth_content, "Sheet must properly restore body overflow on close")
        self.assertIn('safe-area-inset-bottom', auth_content, "Sheet drawer must support iOS safe-area-inset")
        self.assertIn('overflow-y-auto', auth_content, "Drawer container must support internal scrolling")

        # 2. Verify ProfilePage shopper resolution and handle display
        profile_path = os.path.join(self.base_dir, 'src', 'pages', 'ProfilePage.js')
        with open(profile_path, 'r', encoding='utf-8') as f:
            profile_content = f.read()

        self.assertIn('activeShopper', profile_content, "ProfilePage must resolve active shopper account")
        self.assertIn('currentUser.shopperAccounts', profile_content, "ProfilePage must check shopperAccounts")
        self.assertIn('profile.handle', profile_content, "ProfilePage must display profile handle")

    def test_shopper_edit_popup_layout_and_profile_avatar_media_popup(self):
        # 1. Verify Shopper edit modal matches Seller layout with no right-side overflow
        profile_path = os.path.join(self.base_dir, 'src', 'pages', 'ProfilePage.js')
        with open(profile_path, 'r', encoding='utf-8') as f:
            profile_content = f.read()

        self.assertIn('shopper-modal-avatar-preview', profile_content)
        self.assertIn('min-w-0', profile_content, "Shopper edit avatar field must have min-w-0 to prevent right side overlap")
        self.assertIn('profile-avatar-trigger-btn', profile_content, "Avatar must be clickable to open profile image popup")
        self.assertTrue('profile-image-square-modal' in profile_content or 'profile-media-popup-modal' in profile_content, "Must have square profile image popup modal")
        self.assertIn('aspect-square', profile_content, "Square profile image popup must have aspect-square frame")

        # 2. Verify StoreProfilePage has clickable avatar trigger and image popup modal
        store_path = os.path.join(self.base_dir, 'src', 'pages', 'StoreProfilePage.js')
        with open(store_path, 'r', encoding='utf-8') as f:
            store_content = f.read()

        self.assertIn('store-avatar-trigger-btn', store_content, "Store avatar must be clickable to open popup")
        self.assertIn('store-avatar-image-modal', store_content, "Seller profile must have profile image popup modal")
        self.assertIn('aspect-square', store_content, "Store image popup must have aspect ratio frame")

    def test_user_creation_page_and_privacy_requirements(self):
        # 1. Verify AuthModal user creation page has mobile privacy, role tabs, handle & interests
        auth_modal_path = os.path.join(self.base_dir, 'src', 'components', 'AuthModal.js')
        with open(auth_modal_path, 'r', encoding='utf-8') as f:
            auth_content = f.read()

        self.assertIn('setup-shopper-handle', auth_content, "AuthModal must provide shopper handle input")
        self.assertIn('setup-shopper-name', auth_content, "AuthModal must provide shopper name input")
        self.assertIn('setup-tab-shopper', auth_content, "AuthModal must provide role creation tabs")
        self.assertIn('setup-tab-seller', auth_content, "AuthModal must provide seller creation tabs")
        self.assertIn('interests-chips-container', auth_content, "AuthModal must provide shopping interest chips")
        self.assertIn('sheet-login-mobile-btn', auth_content, "Switcher sheet must provide direct mobile login button")
        self.assertIn('forceLogin', auth_content, "openAuthModal must support forceLogin")

        # 2. Verify ProfilePage keeps place/mobile private and displays handle & interests
        profile_path = os.path.join(self.base_dir, 'src', 'pages', 'ProfilePage.js')
        with open(profile_path, 'r', encoding='utf-8') as f:
            profile_content = f.read()

        self.assertNotIn('📍 ${escapeHtml(profile.city', profile_content, "Shopper profile header must not publicly display city")
        self.assertNotIn('📍 ${escapeHtml(prof.city', profile_content, "Shopper avatar popup must not display city")
        self.assertIn('profile.interests', profile_content, "ProfilePage must display user interests")
        self.assertIn('shopper-handle', profile_content, "Shopper edit popup must have handle input")
        self.assertNotIn('id="shopper-phone"', profile_content, "Shopper edit modal must not ask for phone publicly")
        self.assertNotIn('id="shopper-city"', profile_content, "Shopper edit modal must not ask for city publicly")

        # 3. Verify Supabase schema has users and sellers tables
        schema_path = os.path.join(self.base_dir, 'supabase', 'schema.sql')
        with open(schema_path, 'r', encoding='utf-8') as f:
            schema_content = f.read()

        self.assertIn('CREATE TABLE IF NOT EXISTS public.users', schema_content, "Schema must have users table")
        self.assertIn('CREATE TABLE IF NOT EXISTS public.sellers', schema_content, "Schema must have sellers table")
        self.assertIn('CREATE TABLE IF NOT EXISTS public.stores', schema_content, "Schema must have stores table")

    def test_empty_states_and_video_feed_filtering(self):
        profile_path = os.path.join(self.base_dir, 'src', 'pages', 'ProfilePage.js')
        with open(profile_path, 'r', encoding='utf-8') as f:
            profile_content = f.read()

        # 1. ProfilePage My Loves empty state (simple shopper profile with no reels/posts/affiliates)
        self.assertIn('profile-empty-loved-stores-btn', profile_content)
        self.assertNotIn('profile-empty-post-reel-btn', profile_content)
        self.assertNotIn('profile-empty-post-image-btn', profile_content)
        self.assertNotIn('profile-empty-affiliated-items-btn', profile_content)

        # 2. InstagramPage strictly filters only video items (excludes static photos)
        instagram_path = os.path.join(self.base_dir, 'src', 'pages', 'InstagramPage.js')
        with open(instagram_path, 'r', encoding='utf-8') as f:
            instagram_content = f.read()
        self.assertIn('isVideoItem', instagram_content, "InstagramPage must strictly filter video items")
        self.assertIn("v.type === 'photo'", instagram_content, "InstagramPage must exclude photos")

        # 3. Services default to empty arrays for new users
        loved_path = os.path.join(self.base_dir, 'src', 'services', 'lovedStoresService.js')
        with open(loved_path, 'r', encoding='utf-8') as f:
            loved_content = f.read()
        self.assertIn('DEFAULT_LOVED_STORES = []', loved_content)

    def test_splash_booking_steps_and_admin_homepage_extensions(self):
        # 1. Blurred 5-sec first-visit splash
        index_path = os.path.join(self.base_dir, 'index.html')
        with open(index_path, 'r', encoding='utf-8') as f:
            index_content = f.read()
        self.assertIn('backdrop-blur-xl', index_content)
        self.assertIn('shopmates_splash_seen_v1', index_content)
        self.assertIn('sessionStorage', index_content)

        main_path = os.path.join(self.base_dir, 'src', 'main.js')
        with open(main_path, 'r', encoding='utf-8') as f:
            main_content = f.read()
        self.assertIn('5000 - elapsed', main_content)

        # 2. 3-Step booking flow + store search in BookingModal.js and BookSessionPage.js
        modal_path = os.path.join(self.base_dir, 'src', 'components', 'BookingModal.js')
        with open(modal_path, 'r', encoding='utf-8') as f:
            modal_content = f.read()
        self.assertIn("currentStep = 'calendar'", modal_content)
        self.assertIn("currentStep = 'timing'", modal_content)
        self.assertIn("currentStep = 'details'", modal_content)
        self.assertIn('id="modal-store-search"', modal_content)

        book_page_path = os.path.join(self.base_dir, 'src', 'pages', 'BookSessionPage.js')
        with open(book_page_path, 'r', encoding='utf-8') as f:
            book_content = f.read()
        self.assertIn('id="view-calendar-step"', book_content)
        self.assertIn('id="view-timing-step"', book_content)
        self.assertIn('id="view-details-step"', book_content)
        self.assertIn('id="page-store-search"', book_content)

        # 3. 2-slide hero banner + store/video search & URL fields in HomePage, AdminPage & homepageService
        home_path = os.path.join(self.base_dir, 'src', 'pages', 'HomePage.js')
        with open(home_path, 'r', encoding='utf-8') as f:
            home_content = f.read()
        self.assertIn('id="hero-banner-track"', home_content)
        self.assertIn('data-hero-dot', home_content)
        self.assertIn('storeUrl', home_content)
        self.assertIn('customVideoUrl', home_content)

        admin_path = os.path.join(self.base_dir, 'src', 'pages', 'AdminPage.js')
        with open(admin_path, 'r', encoding='utf-8') as f:
            admin_content = f.read()
        self.assertIn('id="banner-slide2-desktop-img"', admin_content)
        self.assertIn('id="banner-slide2-mobile-img"', admin_content)
        self.assertIn('store-slot-${slotNum}-search', admin_content)
        self.assertIn('store-slot-${slotNum}-results', admin_content)
        self.assertIn('store-slot-${slotNum}-url', admin_content)
        self.assertIn('store-slot-${slotNum}-image', admin_content)
        self.assertIn('video-slot-${slotNum}-search', admin_content)
        self.assertIn('video-slot-${slotNum}-results', admin_content)
        self.assertIn('video-slot-${slotNum}-url', admin_content)
        self.assertIn('uploadMediaFile', admin_content)
        self.assertIn('id="admin-sidebar-search"', admin_content)
        self.assertNotIn('Live in-store video call', modal_content)
        self.assertIn('id="modal-store-results"', modal_content)
        self.assertIn('id="page-store-results"', book_content)

        # 4. Verify AuthModal imports saveSeller & clearStoresCache and syncs seller additions
        auth_path = os.path.join(self.base_dir, 'src', 'components', 'AuthModal.js')
        with open(auth_path, 'r', encoding='utf-8') as f:
            auth_content = f.read()
        self.assertIn('saveSeller', auth_content.split('\n')[5] + auth_content.split('\n')[6])
        self.assertIn('clearStoresCache', auth_content)
        self.assertIn('id="setup-seller-city"', auth_content)

    def test_homepage_redesign_gender_tabs_budget_and_promo_cards(self):
        home_path = os.path.join(self.base_dir, 'src', 'pages', 'HomePage.js')
        with open(home_path, 'r', encoding='utf-8') as f:
            home_content = f.read()

        # 1. Centered Men/Women toggle at top of banner, CTA buttons removed from hero banner
        self.assertIn('id="home-gender-toggle"', home_content)
        self.assertIn('data-gender-toggle="men"', home_content)
        self.assertIn('data-gender-toggle="women"', home_content)
        self.assertNotIn('id="hero-btn-1"', home_content)
        self.assertNotIn('id="hero-btn-2"', home_content)

        # 2. Interactive Category Tabs & Panels (BY PRODUCT | BY OCCASION | BY BUDGET)
        self.assertIn('id="tab-by-product"', home_content)
        self.assertIn('id="tab-by-occasion"', home_content)
        self.assertIn('id="tab-by-budget"', home_content)
        self.assertIn('id="panel-by-product"', home_content)
        self.assertIn('id="panel-by-occasion"', home_content)
        self.assertIn('id="panel-by-budget"', home_content)

        # 3. Book Live Session (#CD0000) & Explore Stores promo cards
        self.assertIn('id="promo-card-book"', home_content)
        self.assertIn('Shop Live. Shop Smarter.', home_content)
        self.assertIn('id="promo-book-session-btn"', home_content)
        self.assertIn('id="promo-card-stores"', home_content)
        self.assertIn('Discover Your Favourite Stores.', home_content)
        self.assertIn('id="promo-explore-stores-btn"', home_content)

        # 4. Config & Budget Ranges + Admin Catalog Management
        svc_path = os.path.join(self.base_dir, 'src', 'services', 'homepageService.js')
        with open(svc_path, 'r', encoding='utf-8') as f:
            svc_content = f.read()
        for label in ('₹0–1,500', '₹1,500–2,000', '₹2,000–2,500', '₹2,500+'):
            self.assertIn(label, svc_content)

        search_path = os.path.join(self.base_dir, 'src', 'pages', 'SearchPage.js')
        with open(search_path, 'r', encoding='utf-8') as f:
            search_content = f.read()
        self.assertIn('matchesStoreBudget', search_content)
        self.assertIn('matchesStoreOccasion', search_content)
        self.assertIn('matchesStoreGender', search_content)

        admin_path = os.path.join(self.base_dir, 'src', 'pages', 'AdminPage.js')
        with open(admin_path, 'r', encoding='utf-8') as f:
            admin_content = f.read()
        self.assertIn('id="admin-section-catalog"', admin_content)
        self.assertIn('id="admin-categories-list"', admin_content)
        self.assertIn('id="admin-occasions-list"', admin_content)
        self.assertIn('id="admin-budgets-list"', admin_content)

    def test_category_spacing_card_radii_and_instore_videos(self):
        # 1. Featured store cards have zero border-radius
        store_card_path = os.path.join(self.base_dir, 'src', 'components', 'StoreCard.js')
        with open(store_card_path, 'r', encoding='utf-8') as f:
            store_card_content = f.read()
        self.assertIn('rounded-none', store_card_content)

        # 2. Store Finds Instagram cards use subtle rounded-xl instead of heavy rounded-3xl
        ig_card_path = os.path.join(self.base_dir, 'src', 'components', 'InstagramCard.js')
        with open(ig_card_path, 'r', encoding='utf-8') as f:
            ig_card_content = f.read()
        self.assertIn('rounded-xl', ig_card_content)
        self.assertNotIn('rounded-3xl border border-[#DCD6C9]', ig_card_content)

        # 3. Tight category spacing & active pill ring outline on HomePage
        home_path = os.path.join(self.base_dir, 'src', 'pages', 'HomePage.js')
        with open(home_path, 'r', encoding='utf-8') as f:
            home_content = f.read()
        self.assertIn('gap-3 sm:gap-5', home_content)
        self.assertIn('w-[70px] h-[70px] sm:w-24 sm:h-24', home_content)
        self.assertIn('ring-2 ring-[#CD0000]/20 ring-offset-2 ring-offset-[#FAF9F7]', home_content)

        # 4. StoreProfilePage plays store videos in-place without redirecting to /finds?video=
        sp_path = os.path.join(self.base_dir, 'src', 'pages', 'StoreProfilePage.js')
        with open(sp_path, 'r', encoding='utf-8') as f:
            sp_content = f.read()
        self.assertIn('openStoreVideoLightbox', sp_content)
        self.assertIn("modal.id = 'store-video-player-modal'", sp_content)
        self.assertIn('v.storeId === store.id', sp_content)
        self.assertNotIn("navigate(`/finds?video=", sp_content)

        # 5. storeProfileData does not append demo fallback videos over seller-uploaded videos
        spd_path = os.path.join(self.base_dir, 'src', 'data', 'storeProfileData.js')
        with open(spd_path, 'r', encoding='utf-8') as f:
            spd_content = f.read()
        self.assertIn('? [...savedData.videos]', spd_content)

if __name__ == '__main__':
    unittest.main()
