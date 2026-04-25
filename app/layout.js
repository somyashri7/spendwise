import "./globals.css";

export const metadata = {
  title: "SpendWise",
  description: "A clean, fast personal expense tracker",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
