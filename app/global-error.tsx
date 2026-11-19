"use client";

// Last-resort boundary: replaces the root layout, so it must render its
// own <html>/<body> and can't rely on app CSS or fonts.
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          textAlign: "center",
          background: "#ffffff",
          color: "#18231e",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div style={{ maxWidth: 480 }}>
          <h1 style={{ fontSize: 40, fontWeight: 400, margin: 0 }}>
            We hit a snag.
          </h1>
          <p
            style={{
              fontFamily: "system-ui, sans-serif",
              fontSize: 14,
              lineHeight: 1.7,
              color: "#657069",
              margin: "16px 0 28px",
            }}
          >
            Something unexpected happened. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              background: "#18231e",
              color: "#ffffff",
              border: 0,
              padding: "14px 32px",
              fontFamily: "system-ui, sans-serif",
              fontSize: 11,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
