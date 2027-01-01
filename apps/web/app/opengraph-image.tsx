import { ImageResponse } from "next/og";
import { site } from "@/content/site";

// The picture shown when someone shares a link to the site.
export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#101113", color: "#f6f6f3" }}>
        <svg width="142" height="116" viewBox="0 0 44 36">
          <path d="M0 34 17 2h10L10 34zm16 0L30 8l5 9-9 17zm15 0 7-12 6 12z" fill="#36df84" />
        </svg>
        <div style={{ fontSize: 130, fontWeight: 700, letterSpacing: -6, marginTop: 30 }}>{site.name}</div>
        <div style={{ fontSize: 42, color: "#36df84" }}>{site.tagline}</div>
      </div>
    ),
    size,
  );
}
