"use client";

// Catches errors in the root layout itself (for example, the footer failing to load).
// It must render its own html and body tags.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error);
  return (
    <html lang="en">
      <body style={{ background: "#050507", color: "#ffffff", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem", textAlign: "center" }}>
          <h1 style={{ fontSize: "2rem", fontWeight: 700 }}>The site could not load.</h1>
          <p style={{ marginTop: "1rem", color: "#a1a1aa" }}>Please try again in a moment.</p>
          {error.digest && <p style={{ marginTop: "0.75rem", fontFamily: "monospace", fontSize: "0.75rem", color: "#a1a1aa" }}>Reference: {error.digest}</p>}
          <button
            type="button"
            onClick={() => reset()}
            style={{ marginTop: "2rem", borderRadius: "9999px", background: "#7c3aed", color: "#ffffff", padding: "0.75rem 1.5rem", border: "none", fontWeight: 600, cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
