import type { Metadata } from "next";

import { InvitePage } from "@/components/invite/InvitePage";

const TITLE = "Join a shared list on Grozara";
const DESCRIPTION = "Open the link to see the list and shop together.";
// A page with its own words for previews loses the picture from app/, so it is named again.
const IMAGE = "/opengraph-image.jpg";

// The same for every invite: a chat's preview must not give away whose list it is or what is on it.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: { type: "website", siteName: "Grozara", locale: "en_ZA", title: TITLE, description: DESCRIPTION, images: IMAGE },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: IMAGE },
};

export default async function Page({ params }: PageProps<"/j/[id]">) {
  const { id } = await params;
  return <InvitePage inviteID={id} />;
}
