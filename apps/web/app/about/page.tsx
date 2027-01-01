import type { Metadata } from "next";
import { CallToAction } from "@/components/CallToAction";
import { ImageSlot } from "@/components/ImageSlot";
import { about } from "@/content/about";

export const metadata: Metadata = { title: "About Us", description: about.intro };

export default function AboutPage() {
  return (
    <>
      <header className="wrap section pb-16">
        <h1 className="page-title max-w-[16ch]">{about.title}</h1>
        <p className="lead mt-6">{about.intro}</p>
      </header>
      <section className="border-y border-line bg-well">
        <div className="wrap section grid gap-8 lg:grid-cols-[1fr_1.6fr]">
          <h2 className="title">Our story</h2>
          <div className="max-w-[65ch] space-y-5 text-lg">{about.story.map((text) => <p key={text}>{text}</p>)}</div>
        </div>
      </section>
      <section className="wrap section">
        <h2 className="title">How we work with you</h2>
        <dl className="mt-10 grid gap-10 md:grid-cols-3">
          {about.principles.map((item) => (
            <div key={item.name}>
              <dt className="font-display text-xl font-bold">{item.name}</dt>
              <dd className="mt-3 text-muted">{item.text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="wrap section border-t border-line">
        <h2 className="title">Team</h2>
        <ul className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {about.team.map((person, index) => (
            <li key={index}>
              <ImageSlot src={person.photo} alt={person.name} hint="Photo" ratio="4 / 5" />
              <p className="mt-4 font-display font-semibold">{person.name}</p>
              <p className="text-muted">{person.role}</p>
            </li>
          ))}
        </ul>
      </section>
      <CallToAction />
    </>
  );
}
