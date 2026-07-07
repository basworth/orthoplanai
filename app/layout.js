import "./globals.css";

export const metadata = {
  title: "PIVOT — Sports Medicine Decision Atlas",
  description:
    "Evidence-graded, PubMed-linked risk calculators, outcome predictors and imaging measurements for knee and shoulder sports medicine.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
