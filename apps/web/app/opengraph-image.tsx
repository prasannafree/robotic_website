import { ImageResponse } from "next/og";
import { site } from "@/content/site";

// The picture shown when someone shares a link to the site.
export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#101211", color: "#f3f6f4" }}>
        <svg width="150" height="150" viewBox="0 0 24 24">
          <path d="M4 20v-8l9-7 7 6" fill="none" stroke="#1fc767" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="4" cy="12" r="2.3" fill="#f3f6f4" />
          <circle cx="13" cy="5" r="2.3" fill="#f3f6f4" />
        </svg>
        <div style={{ fontSize: 130, fontWeight: 700, letterSpacing: -6, marginTop: 30 }}>{site.name}</div>
        <div style={{ fontSize: 42, color: "#1fc767" }}>{site.tagline}</div>
      </div>
    ),
    size,
  );
}
