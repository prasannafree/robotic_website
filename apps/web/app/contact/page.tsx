import type { Metadata } from "next";
import Link from "next/link";
import { ApiForm, type Field } from "@/components/ApiForm";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact Us", description: `Get in touch with ${site.name}.` };

const fields: Field[] = [
  { name: "name", label: "Name", required: true, maxLength: 100, autoComplete: "name" },
  { name: "email", label: "Email", type: "email", required: true, maxLength: 254, autoComplete: "email" },
  { name: "message", label: "Message", type: "textarea", required: true, maxLength: 5000 },
];

export default function ContactPage() {
  return (
    <div className="wrap section grid gap-12 lg:grid-cols-2 lg:gap-20">
      <div>
        <h1 className="page-title">Contact us</h1>
        <p className="lead mt-6">
          Ask a general question here. If you have a robotics problem to solve,{" "}
          <Link href={site.cta.href} className="text-brand underline underline-offset-4">start a project</Link> instead.
        </p>
        <dl className="mt-10 space-y-5">
          <div><dt className="text-sm text-muted">Email</dt><dd className="text-lg"><a href={`mailto:${site.email}`} className="hover:text-brand">{site.email}</a></dd></div>
          <div><dt className="text-sm text-muted">Phone</dt><dd className="text-lg">{site.phone}</dd></div>
          <div><dt className="text-sm text-muted">Address</dt><dd className="text-lg">{site.address}</dd></div>
        </dl>
      </div>
      <ApiForm
        endpoint="/api/v1/contact"
        fields={fields}
        submitLabel="Send message"
        success={{ title: "Message sent", text: "Thank you. We'll reply to the email address you gave us." }}
      />
    </div>
  );
}
