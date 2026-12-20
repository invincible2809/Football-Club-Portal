/** URL-safe id for a sponsor, used by the /go/<slug> click counter. */
export const sponsorSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
