// Company-wide details. Text in [square brackets] is a placeholder to replace.
export const site = {
  name: "yourbrand",
  tagline: "Robotics problems, solved end to end",
  description:
    "We design and build robotics solutions: mechanical hardware, electronics, software and autonomy.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "hello@example.com",
  phone: "[Phone number]",
  address: "[Street, city, country]",
  nav: [
    { label: "Home", href: "/" },
    { label: "Solutions", href: "/solutions" },
    { label: "About Us", href: "/about" },
    { label: "Contact Us", href: "/contact" },
  ],
  cta: { label: "Start a Project", href: "/start-a-project" },
  // Add entries such as { label: "LinkedIn", href: "https://..." } to show them in the footer.
  social: [] as { label: string; href: string }[],
};
