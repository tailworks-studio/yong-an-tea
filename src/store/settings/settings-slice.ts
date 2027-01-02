import { createStore, useStore } from 'zustand';

interface SiteSettings {
  // currency
  currency_symbol: string;
  decimal_places: number;
  // contact
  company_name: string;
  address: string;
  phone: string;
  email: string;
  business_hours: string;
  map_embed_url: string;
  // social
  social_facebook: string;
  social_twitter: string;
  social_instagram: string;
  social_pinterest: string;
  social_tumblr: string;
  // product display
  shop_layout: string;
  products_per_page: number;
  // variant
  homepage_variant: number;
  header_variant: number;
  footer_variant: number;
  // general
  site_name: string;
  site_description: string;
  logo_url: string;
  favicon_url: string;
  copyright_text: string;
  // content / UI text
  section_title_bestselling: string;
  section_title_latest_blog: string;
  section_title_explore_blog: string;
  section_title_popular_products: string;
  section_title_newsletter: string;
  newsletter_desc: string;
  section_title_newsletter_v3: string;
  newsletter_desc_v3: string;
  btn_shop_now: string;
  btn_view_more: string;
  btn_view_all: string;
  btn_all_products: string;
  btn_load_more: string;
  btn_all_loaded: string;
  btn_subscribe: string;
  new_arrival_title: string;
  new_arrival_desc: string;
  new_arrival_excerpt: string;
  email_placeholder: string;
  // video
  video_title: string;
  video_desc: string;
  video_image: string;
  video_image_alt: string;
  video_url: string;
  // blog
  blog_enabled: string;
  // offer
  offer_enabled: string;
  offer_title: string;
  offer_desc: string;
  offer_countdown_date: string;
  offer_link: string;
  offer_image: string;
  // brands
  brands_json: string;
  // hero
  hero_hide_header_at_top: string;
  hero_default_json: string;
  hero_boxed_json: string;
  hero_carousel_json: string;
  hero_collection_json: string;
  // featured products
  featured_products_json: string;
  // about
  about_video_banner: string;
  about_video_banner_alt: string;
  about_video_url: string;
  about_support_info_json: string;
  about_perfection_title: string;
  about_perfection_desc: string;
  about_progress_json: string;
  about_banner_alt: string;
  about_banner_one: string;
  about_banner_two: string;
  about_banner_three: string;
  about_banner_four: string;
  about_banner_five: string;
  // contact UI text
  contact_form_title: string;
  contact_form_desc: string;
  contact_info_title: string;
  contact_info_desc: string;
  contact_social_title: string;
  // faq
  faq_items_json: string;
  faq_page_title: string;
  faq_page_desc: string;
  // error page
  error404_image: string;
  error404_image_alt: string;
  error404_title: string;
  error404_desc: string;
  error404_link_path: string;
  error404_link_text: string;
  // auth page
  auth_tab_menu_json: string;
  // coming soon
  coming_soon_title: string;
  coming_soon_desc: string;
  coming_soon_count_title: string;
  coming_soon_social_title: string;
  // cart page
  cart_th_list_json: string;
  cart_coupon_title: string;
  cart_coupon_desc: string;
  cart_coupon_btn_text: string;
  cart_shop_page_btn_text: string;
  cart_clear_btn_text: string;
  cart_proceed_btn_text: string;
  // wishlist page
  wishlist_th_list_json: string;
  wishlist_clear_btn_text: string;
  // product detail
  product_tab_menu_json: string;
  product_desc_title: string;
  product_feature_title: string;
  product_review_heading: string;
  product_review_title: string;
  product_rating_count: string;
  // grid layout
  grid_tab_2col_json: string;
  grid_tab_3col_json: string;
  grid_tab_3col_alt_json: string;
  mobile_grid_cols: number;
  // header / footer
  header_menu_json: string;
  header_contact_title: string;
  header_social_title: string;
  footer_address_title: string;
  footer_info_title: string;
  footer_info_links_json: string;
  footer_about_title: string;
  footer_about_links_json: string;
  footer_newsletter_title: string;
  footer_menu_links_json: string;
  footer_social_title: string;
  footer_social_media_title: string;
  footer_logo_alt: string;
  footer_logo_path: string;
  // bestseller
  bestseller_mode: string;
  bestseller_product_ids: string;
  // LINE bot (public fields only — secrets live server-side in protected_settings)
  line_bot_liff_id: string;
  line_bot_basic_id: string;
  // state
  loaded: boolean;
}

interface SettingsActions {
  hydrate: (data: Partial<SiteSettings>) => void;
}

// 後台沒填或讀不到時才會用到,所以只放中性的文字,不要放範本的商品或促銷
const store = createStore<SiteSettings & SettingsActions>()((set) => ({
  // currency defaults
  currency_symbol: '$',
  decimal_places: 2,
  // contact defaults
  company_name: '永安茶園',
  address: '',
  phone: '',
  email: '',
  business_hours: '',
  map_embed_url: '',
  // social defaults
  social_facebook: '',
  social_twitter: '',
  social_instagram: '',
  social_pinterest: '',
  social_tumblr: '',
  // product display defaults
  shop_layout: 'left-sidebar',
  products_per_page: 9,
  // variant defaults
  homepage_variant: 1,
  header_variant: 1,
  footer_variant: 1,
  // general defaults
  site_name: '永安茶園',
  site_description: '永安茶園 — 嚴選台灣好茶，產地直送，品味自然甘醇。',
  logo_url: '',
  favicon_url: '',
  copyright_text: '© {year} 永安茶園. 版權所有。',
  // content / UI text defaults
  section_title_bestselling: '暢銷商品',
  section_title_latest_blog: '最新文章',
  section_title_explore_blog: '探索我們的部落格',
  section_title_popular_products: '熱門商品',
  section_title_newsletter: '訂閱電子報',
  newsletter_desc: '訂閱我們的電子報，取得最新消息。',
  section_title_newsletter_v3: '訂閱電子報',
  newsletter_desc_v3: '訂閱我們的電子報，取得最新消息。',
  btn_shop_now: '立即選購',
  btn_view_more: '查看更多',
  btn_view_all: '查看全部',
  btn_all_products: '所有商品',
  btn_load_more: '載入更多',
  btn_all_loaded: '所有商品已載入完畢！',
  btn_subscribe: '訂閱',
  new_arrival_title: '新品到貨',
  new_arrival_desc: '',
  new_arrival_excerpt: '',
  email_placeholder: '您的電子郵件地址',
  // video defaults
  video_title: '',
  video_desc: '',
  video_image: '',
  video_image_alt: '',
  video_url: '',
  // blog default
  blog_enabled: 'true',
  // offer defaults
  offer_enabled: 'false',
  offer_title: '',
  offer_desc: '',
  offer_countdown_date: '',
  offer_link: '',
  offer_image: '',
  // brands default
  brands_json: '[]',
  // hero defaults
  hero_hide_header_at_top: 'false',
  hero_default_json: '[]',
  hero_boxed_json: '[]',
  hero_carousel_json: '[]',
  hero_collection_json: '[]',
  // featured products default
  featured_products_json: '[]',
  // about defaults
  about_video_banner: '',
  about_video_banner_alt: '',
  about_video_url: '',
  about_support_info_json: '[]',
  about_perfection_title: '',
  about_perfection_desc: '',
  about_progress_json: '[]',
  about_banner_alt: '',
  about_banner_one: '',
  about_banner_two: '',
  about_banner_three: '',
  about_banner_four: '',
  about_banner_five: '',
  // contact UI text defaults
  contact_form_title: '與我們聯繫',
  contact_form_desc: '寫信給我們！',
  contact_info_title: '我們的地址',
  contact_info_desc: '歡迎透過以下方式與我們聯繫，我們將盡快回覆您。',
  contact_social_title: '追蹤我們的社群',
  // faq defaults
  faq_items_json: '[]',
  faq_page_title: '常見問題',
  faq_page_desc: '以下是我們最常被詢問的問題，希望能幫助您找到所需的答案。',
  // error page defaults
  error404_image: '/images/error-404/confused.png',
  error404_image_alt: '錯誤圖片',
  error404_title: '糟糕！找不到頁面',
  error404_desc: '很抱歉，我們找不到您要的頁面。請嘗試搜尋或返回',
  error404_link_path: '/',
  error404_link_text: '首頁',
  // auth page defaults
  auth_tab_menu_json: JSON.stringify([
    { id: 'auth-menu-01', authMenuName: '登入', tabStateNo: 1 },
    { id: 'auth-menu-02', authMenuName: '註冊', tabStateNo: 2 },
  ]),
  // coming soon defaults
  coming_soon_title: '即將推出...',
  coming_soon_desc: '我們正在精心準備全新內容，敬請期待。新版本將帶來更多精彩功能與體驗。',
  coming_soon_count_title: '全新更新倒數計時：',
  coming_soon_social_title: '追蹤我們：',
  // cart page defaults
  cart_th_list_json: JSON.stringify([
    { id: 'cart-th-01', thCName: 'font-medium product-name py-3', thName: '商品' },
    { id: 'cart-th-02', thCName: 'font-medium product-price py-3', thName: '價格' },
    { id: 'cart-th-03', thCName: 'font-medium py-3', thName: '數量' },
    { id: 'cart-th-04', thCName: 'font-medium py-3', thName: '合計' },
    { id: 'cart-th-05', thCName: 'font-medium py-3 sr-only-custom', thName: '移除' },
  ]),
  cart_coupon_title: '優惠券折扣',
  cart_coupon_desc: '如果您有優惠券代碼，請在此輸入。',
  cart_coupon_btn_text: '套用優惠券',
  cart_shop_page_btn_text: '繼續購物',
  cart_clear_btn_text: '清空購物車',
  cart_proceed_btn_text: '前往結帳',
  // wishlist page defaults
  wishlist_th_list_json: JSON.stringify([
    { id: 'wishlist-th-01', thCName: 'font-medium product-name py-3', thName: '商品' },
    { id: 'wishlist-th-02', thCName: 'font-medium product-price py-3', thName: '單價' },
    { id: 'wishlist-th-03', thCName: 'font-medium py-3 sr-only-custom', thName: '立即購買' },
    { id: 'wishlist-th-04', thCName: 'font-medium py-3 sr-only-custom', thName: '移除' },
  ]),
  wishlist_clear_btn_text: '清空願望清單',
  // product detail defaults
  product_tab_menu_json: JSON.stringify([
    { id: 'tab-menu-01', name: '商品描述', tabMenuItemCName: 'description', separatorCName: 'tab-menu-separator', tabStateNumber: 1 },
    { id: 'tab-menu-02', name: '其他資訊', tabMenuItemCName: 'additional-information', separatorCName: 'tab-menu-separator', tabStateNumber: 2 },
    { id: 'tab-menu-03', name: '評價', tabMenuItemCName: 'reviews', separatorCName: 'tab-menu-separator', tabStateNumber: 3 },
  ]),
  product_desc_title: '商品描述',
  product_feature_title: '產品特色',
  product_review_heading: '成為第一個評價的人',
  product_review_title: '您的評分',
  product_rating_count: '5',
  // grid layout defaults
  grid_tab_2col_json: JSON.stringify([
    { id: 'grid-tab-list-01', gridColumns: 'grid-03', gridColumnImg: '/images/grid-icon/columns-03.png', gridImgAlt: '格狀圖片', tabStateNo: 1 },
    { id: 'grid-tab-list-02', gridColumns: 'grid-04', gridColumnImg: '/images/grid-icon/columns-04.png', gridImgAlt: '格狀圖片', tabStateNo: 2 },
  ]),
  grid_tab_3col_json: JSON.stringify([
    { id: 'grid-tab-list-01', gridColumns: 'grid-03', gridColumnImg: '/images/grid-icon/columns-03.png', gridImgAlt: '格狀圖片', tabStateNo: 1 },
    { id: 'grid-tab-list-02', gridColumns: 'grid-04', gridColumnImg: '/images/grid-icon/columns-04.png', gridImgAlt: '格狀圖片', tabStateNo: 2 },
    { id: 'grid-tab-list-03', gridColumns: 'grid-05', gridColumnImg: '/images/grid-icon/columns-05.png', gridImgAlt: '格狀圖片', tabStateNo: 3 },
  ]),
  grid_tab_3col_alt_json: JSON.stringify([
    { id: 'grid-tab-list-01', gridColumns: 'grid-04', gridColumnImg: '/images/grid-icon/columns-04.png', gridImgAlt: '格狀圖片', tabStateNo: 1 },
    { id: 'grid-tab-list-02', gridColumns: 'grid-05', gridColumnImg: '/images/grid-icon/columns-05.png', gridImgAlt: '格狀圖片', tabStateNo: 2 },
    { id: 'grid-tab-list-03', gridColumns: 'grid-06', gridColumnImg: '/images/grid-icon/columns-06.png', gridImgAlt: '格狀圖片', tabStateNo: 3 },
  ]),
  mobile_grid_cols: 1,
  // header / footer defaults
  header_menu_json: JSON.stringify([
    { id: 1, title: '首頁', path: '/', holderCName: '', },
    { id: 2, title: '商品', path: '/products', holderCName: 'header-submenu-holder group', submenuCName: 'header-submenu', headerSubmenu: [
      { id: 'product-categories', submenuTitle: '商品分類', submenuPath: '/products/categories' },
      { id: 'cart', submenuTitle: '購物車', submenuPath: '/cart' },
      { id: 'wishlist', submenuTitle: '願望清單', submenuPath: '/wishlist' },
    ]},
    { id: 3, title: '部落格', path: '/blogs/sidebar', holderCName: '' },
    { id: 4, title: '頁面', path: '/', holderCName: 'header-submenu-holder group', submenuCName: 'header-submenu', headerSubmenu: [
      { id: 'about', submenuTitle: '關於我們', submenuPath: '/about' },
      { id: 'contact', submenuTitle: '聯絡我們', submenuPath: '/contact' },
      { id: 'faq', submenuTitle: '常見問題', submenuPath: '/faq' },
    ]},
  ]),
  header_contact_title: '聯繫我們',
  header_social_title: '追蹤我們的社群',
  footer_address_title: '地址',
  footer_info_title: '幫助與資訊',
  footer_info_links_json: JSON.stringify([
    { id: 1, title: '幫助與聯繫', path: '/contact' },
    { id: 2, title: '退換貨政策', path: '/contact' },
    { id: 3, title: '線上商店', path: '/' },
    { id: 4, title: '服務條款', path: '/contact' },
  ]),
  footer_about_title: '關於我們',
  footer_about_links_json: JSON.stringify([
    { id: 1, title: '關於我們', path: '/about' },
    { id: 2, title: '我們的服務', path: '/about' },
    { id: 3, title: '常見問題', path: '/faq' },
    { id: 4, title: '聯絡我們', path: '/contact' },
  ]),
  footer_newsletter_title: '電子報',
  footer_menu_links_json: JSON.stringify([
    { id: 1, title: '服務條款', path: '/about' },
    { id: 2, title: '隱私權政策', path: '/about' },
    { id: 3, title: '地圖', path: '/contact' },
  ]),
  footer_social_title: '追蹤我們的社群',
  footer_social_media_title: '社群媒體',
  footer_logo_alt: '頁尾標誌',
  footer_logo_path: '/',
  // bestseller
  bestseller_mode: 'auto',
  bestseller_product_ids: '[]',
  // LINE bot
  line_bot_liff_id: '',
  line_bot_basic_id: '',
  // state
  loaded: false,

  hydrate: (data) => set({ ...data, loaded: true }),
}));

// zustand 在伺服器和瀏覽器接手時只看初始值,會忽略 _app 先放進來的後台設定,所以改成看目前的值
store.getInitialState = store.getState;

type Store = SiteSettings & SettingsActions;
function useSettings(): Store;
function useSettings<T>(selector: (s: Store) => T): T;
function useSettings<T>(selector?: (s: Store) => T) {
  return useStore(store, selector ?? ((s: Store) => s as T));
}
export const useSettingsStore = Object.assign(useSettings, store);

export function formatPrice(price: number): string {
  const { currency_symbol, decimal_places } = useSettingsStore.getState();
  return `${currency_symbol}${price.toFixed(decimal_places)}`;
}

// Mobile grid column classes — keep all 3 literals so Tailwind can detect them
const mobileColsMap: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
};
const mobileGapMap: Record<number, string> = {
  1: '',
  2: 'gap-x-[12px]',
  3: 'gap-x-[10px]',
};

export function getMobileGridCols(): { colClass: string; gapClass: string } {
  const cols = useSettingsStore.getState().mobile_grid_cols || 1;
  return {
    colClass: mobileColsMap[cols] || 'grid-cols-1',
    gapClass: mobileGapMap[cols] || '',
  };
}
