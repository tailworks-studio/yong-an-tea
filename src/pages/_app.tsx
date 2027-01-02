import { useState } from 'react';
import Head from 'next/head';
import App, { type AppContext, type AppProps } from 'next/app';
import Layout from '../components/Layout';
import '../styles/globals.css';
import { ScrollToTop } from '../components/ScrollComps';
import SettingsProvider from '../components/SettingsProvider';
import CartWishlistSyncProvider from '../components/CartWishlistSyncProvider';
import DynamicHead from '../components/DynamicHead';
import FlyToCart from '../components/FlyToCart';
import LiffSessionProvider from '../components/LiffSessionProvider';
import { loadSiteSettings, type SettingsRows } from '../lib/site-settings';
import { useSettingsStore } from '../store/settings/settings-slice';

function MyApp({
    Component,
    pageProps,
    settings,
}: AppProps & { settings?: SettingsRows }) {
    // 要比下面的元件早放進去,伺服器送出的網頁才會是後台的內容。設定每個人都一樣,共用沒關係
    useState(() => {
        if (settings) useSettingsStore.getState().hydrate(settings);
    });
    return (
        <Layout>
            <SettingsProvider />
            <CartWishlistSyncProvider />
            <LiffSessionProvider />
            <DynamicHead />
            <Head>
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1"
                />
            </Head>
            <Component {...pageProps} />
            <FlyToCart />
            <ScrollToTop />
        </Layout>
    );
}

// 只有第一次打開網站時讀,之後換頁沿用瀏覽器裡的
MyApp.getInitialProps = async (context: AppContext) => {
    const props = await App.getInitialProps(context);
    const { req } = context.ctx;
    if (!req || req.headers['x-nextjs-data']) return props;
    return { ...props, settings: await loadSiteSettings() };
};

export default MyApp;
