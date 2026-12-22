/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { club, shop, teams } from '@/lib/data';
import { PageHeader, Section, Card } from '@/components/ui';
import Form, { Field, Select } from '@/components/Form';
import ContactFallback from '@/components/ContactFallback';

export const metadata: Metadata = {
  title: 'Club shop',
  description: `Kit and merchandise from ${club.name}. Send an order request and a club volunteer will confirm it.`,
};

const box = 'mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-900';

export default function ShopPage() {
  // Hidden until the club switches it on (content/shop.json): while it is off, /shop/ shows the normal 404 page.
  if (!shop.enabled) notFound();
  return (
    <>
      <PageHeader title="Club shop" intro={shop.intro} />
      <Section title="Kit and merchandise">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shop.products.map((p) => (
            <li key={p.name}>
              <Card className="flex h-full flex-col">
                {p.image && <img src={p.image} alt={p.name} className="mb-3 aspect-square w-full rounded-lg object-cover" />}
                <h3 className="font-display text-2xl uppercase leading-tight text-lion-blueDark dark:text-white">{p.name}</h3>
                <p className="mt-1 font-display text-2xl font-bold text-lion-red">{p.price ?? 'Price to be confirmed'}</p>
                {p.description && <p className="mt-2 flex-1 text-sm">{p.description}</p>}
              </Card>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Send an order request">
        <div className="max-w-2xl">
          <p className="mb-4 text-sm">{shop.orderNote} Nothing is paid on this page.</p>
          <Form name="shop-order" endpoint={club.formEndpoint} submitLabel="Send order request" fallback={<ContactFallback what="order club kit" />}>
            <Field label="Your name" name="name" required />
            <Field label="Email" name="email" type="email" required />
            <Field label="Phone" name="phone" type="tel" />
            <Field label="Player's name" name="player" hint="So that the right name goes on the order." />
            <Select label="Team (optional)" name="team" options={['Not sure / not in a team', ...teams.map((t) => `${t.ageGroup} ${t.nickname}`)]} />
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold">What would you like?</legend>
              {shop.products.map((p) => (
                <div key={p.name} className="grid grid-cols-[1fr_auto_5rem] items-end gap-3">
                  <span className="pb-2 text-sm font-semibold">{p.name}</span>
                  <label className="text-sm">
                    <span className="sr-only">{p.name} size</span>
                    <select name={`${p.name} – size`} className={box} defaultValue="">
                      <option value="">Size</option>
                      {p.sizes.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm">
                    <span className="sr-only">{p.name} quantity</span>
                    <input name={`${p.name} – quantity`} type="number" min={1} max={20} placeholder="Qty" className={box} />
                  </label>
                </div>
              ))}
            </fieldset>
            <Field label="Anything else" name="message" as="textarea" />
          </Form>
        </div>
      </Section>
    </>
  );
}
