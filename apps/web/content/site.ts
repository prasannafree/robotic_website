// Working identity. Add verified contact details here to show them on the site.
export const site = {
  name: "Axisform",
  tagline: "Robotics for the real world",
  description: "We design, prototype and integrate robots, from custom grippers and electronics to perception and control software.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "",
  phone: "",
  address: "",
  nav: [
    { label: "Home", href: "/" },
    { label: "Solutions", href: "/solutions" },
    { label: "Projects", href: "/projects" },
    { label: "About Us", href: "/about" },
    { label: "Contact Us", href: "/contact" },
  ],
  cta: { label: "Start a Project", href: "/start-a-project" },
  social: [] as { label: string; href: string }[],
};
