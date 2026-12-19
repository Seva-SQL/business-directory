export const metadata = { title: 'Local Business Directory', description: 'Structured directory of local businesses in Israel (RU / EN / HE).' };
export default function RootLayout({ children }) {
  return (<html lang="en"><body style={{ fontFamily: 'system-ui, sans-serif', margin: 0, padding: '24px', lineHeight: 1.5, color: '#111' }}><main style={{ maxWidth: '820px', margin: '0 auto' }}>{children}</main></body></html>);
}