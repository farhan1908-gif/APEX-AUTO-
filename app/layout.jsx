import './globals.css';

export const metadata = {
  title: { default: 'APEX AUTO | Premium Car Accessories', template: '%s | APEX AUTO' },
  description: 'Shop premium car accessories from Apex Auto in Kochi, Kerala.',
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Wix+Madefor+Display:wght@500;600;700&family=Instrument+Sans:wght@400;500;600&family=Red+Hat+Mono:wght@400;500&display=swap" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" />
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased">{children}</body>
    </html>
  );
}
