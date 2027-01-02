/** 登入後要跳去的網址只能是站內路徑,不然 next=@evil.com 會把人帶去別的網站 */
export function safeNext(next: string | null): string {
  if (!next || !/^\/(?![/\\])/.test(next)) return '/';
  const url = new URL(next, 'http://x');
  return url.host === 'x' ? url.pathname + url.search + url.hash : '/';
}
