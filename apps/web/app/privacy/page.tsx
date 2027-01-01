import type { Metadata } from "next";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Privacy" };

// Draft. Have someone qualified check this for your country before launch.
export default function PrivacyPage() {
  return (
    <article className="wrap section">
      <h1 className="page-title">Privacy</h1>
      <div className="mt-10 max-w-[65ch] space-y-8 [&_h2]:mb-2 [&_h2]:text-xl">
        <p>[Draft: confirm every section and add the date before launch.]</p>
        <section><h2>What we collect</h2><p>When you send a form, we store your name, email address, message and, if you give it, your company name.</p></section>
        <section><h2>Why we use it</h2><p>We use these details to reply to you and discuss your project.</p></section>
        <section><h2>How long we keep it</h2><p>[State how long you keep form submissions.]</p></section>
        <section><h2>Who processes it</h2><p>[List your hosting and database providers.]</p></section>
        <section><h2>Your choices</h2><p>To see, correct or delete your details, write to <a href={`mailto:${site.email}`} className="text-brand underline underline-offset-4">{site.email}</a>.</p></section>
      </div>
    </article>
  );
}
