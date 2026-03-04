import type { Child } from 'hono/jsx'

export function Layout({ title, children }: { title?: string; children: Child }) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title ?? 'Pokemon'}</title>
        <link rel="stylesheet" href="/styles.css" />
        <script src="https://unpkg.com/htmx.org@2.0.7"></script>
      </head>
      <body class="min-h-screen bg-gray-100 text-gray-900">
        {children}
      </body>
    </html>
  )
}
