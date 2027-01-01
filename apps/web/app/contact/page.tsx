import type { Metadata } from "next";
import Link from "next/link";
import { ApiForm, type Field } from "@/components/ApiForm";
import { Icon } from "@/components/Icon";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact Us", description: `Get in touch with ${site.name}.` };

const fields: Field[] = [
  { name: "name", label: "Name", required: true, maxLength: 100, autoComplete: "name" },
  { name: "email", label: "Email", type: "email", required: true, maxLength: 254, autoComplete: "email" },
  { name: "message", label: "Message", type: "textarea", required: true, maxLength: 5000 },
];

export default function ContactPage() {
  return (
    <div className="wrap section split items-start">
      <div>
        <p className="eyebrow">Contact us</p>
        <h1 className="page-title">Let’s talk<span>.</span></h1>
        <p className="lead mt-6">Ask a question about the studio or tell us what you’re exploring. We’ll reply by email.</p>
        <Link href={site.cta.href} className="text-link mt-8">Have a project brief? <Icon name="launch" /></Link>
        <address className="mt-10 space-y-2 not-italic text-muted">
          {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
          {site.phone && <p>{site.phone}</p>}
          {site.address && <p>{site.address}</p>}
        </address>
      </div>
      <ApiForm
        endpoint="/api/v1/contact"
        fields={fields}
        submitLabel="Send message"
        success={{ title: "Message sent", text: "Thank you. We’ll reply to the email address you gave us." }}
      />
    </div>
  );
}
