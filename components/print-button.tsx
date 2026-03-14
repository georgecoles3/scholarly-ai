"use client";

export function PrintButton() {
  return (
    <button className="button-secondary" onClick={() => window.print()} type="button">
      Print / save PDF
    </button>
  );
}
