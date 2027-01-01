import Link from "next/link";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="wrap section">
      <p className="eyebrow">Draft notice</p>
      <h1 className="page-title">Privacy<span>.</span></h1>
      <div className="mt-10 max-w-[65ch] space-y-8 [&_h2]:mb-3 [&_h2]:text-2xl [&_p]:text-muted">
        <section><h2>Information you send</h2><p>The forms collect your name, email address and message. Project requests also include the selected service, project description and any company name you provide.</p></section>
        <section><h2>How we use it</h2><p>We use these details to reply to you and discuss your project. Please leave passwords and confidential design files out of your message.</p></section>
        <section><h2>Storage and retention</h2><p>This draft is awaiting confirmation of the hosting provider, database provider and retention period.</p></section>
        <section><h2>Questions and requests</h2><p>To ask about your submission or request a correction or deletion, use the <Link className="text-brand underline underline-offset-4" href="/contact">contact form</Link>.</p></section>
      </div>
    </article>
  );
}
