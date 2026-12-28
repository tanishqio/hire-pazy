"use client";

export function PrintButton() {
  return (
    <button type="button" className="main-button no-print" onClick={() => window.print()}>
      Save as PDF
    </button>
  );
}
