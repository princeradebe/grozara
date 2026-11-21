// The privacy policy's words, kept with the rest of the site's facts. They describe what the
// iPhone app does today, checked against the app's code. Update them, and PRIVACY_UPDATED,
// before sign-in or shared lists ship: both change where information is kept.

export const PRIVACY_UPDATED = "21 November 2026";

export const PRIVACY_COMPANY = "Hot Fix Digital (Pty) Ltd";

/** Where privacy questions go. Null until the address is confirmed; the page then says so. */
export const PRIVACY_CONTACT_EMAIL: string | null = null;

export const PRIVACY_INTRO =
  "This policy explains what the Grozara iPhone app does with your information. It describes the app as it is today.";

export const PRIVACY_SUMMARY = [
  "You don't need an account to use Grozara.",
  "Your lists, loyalty cards, photos and stickers are saved on your iPhone. We can't see them.",
  "There are no ads, no tracking and no analytics software from other companies in the app.",
  "A few features send information off your iPhone, and only when you use them. Each one is explained below.",
];

export type PolicyPoint = { term?: string; text: string };

export type PolicySection = {
  id: string;
  title: string;
  intro?: string[];
  points?: PolicyPoint[];
  outro?: string[];
};

export const PRIVACY_SECTIONS: PolicySection[] = [
  {
    id: "on-your-iphone",
    title: "What Grozara keeps on your iPhone",
    intro: ["Everything you add to Grozara is saved in the app's own private storage on your iPhone:"],
    points: [
      { term: "Shopping lists", text: "the lists you make and the items on them, with their notes, how many to buy and the stores you pick." },
      { term: "Loyalty cards", text: "the programme, the card's number and barcode, and a photo of the card if you take one." },
      { term: "Boyfriend Mode stickers", text: "the photos you take or choose. The item is cut out of the photo on your iPhone." },
      { term: "Settings", text: "your layout choices and whether the app lock is on." },
    ],
    outro: [
      "iOS encrypts your lists, cards and photos whenever your iPhone is locked. We don't have a copy of them, so we can't read them, restore them or hand them to anyone.",
      "If you back up your iPhone to iCloud or to a computer, Grozara's data is included in that backup, under your own Apple Account.",
      "Deleting Grozara from your iPhone deletes this data from the phone.",
    ],
  },
  {
    id: "leaving-your-iphone",
    title: "When information leaves your iPhone",
    intro: ["Grozara sends information off your iPhone only in these cases:"],
    points: [
      {
        term: "Adding a card to Apple Wallet",
        text: "When you tap Add to Apple Wallet, Grozara builds a Wallet pass on your iPhone and sends it to our signing service, because Apple Wallet only accepts passes we have signed. The pass holds the programme's name, colours and logo, and the card's number and barcode. The service signs the pass and sends it straight back. It doesn't save the pass or your card details. It runs on Supabase, our hosting provider, and like any web service its short-term logs can include your IP address and the time of the request. To check that the request comes from a genuine copy of Grozara, the app uses Apple's App Attest, which relies on a key made on your iPhone and doesn't identify you.",
      },
      {
        term: "Sharing a link to Grozara",
        text: "When you share a web page or link from another app to Grozara, your iPhone downloads that page and its pictures directly from the website, so you can choose the picture you want. The website sees an ordinary visit from your phone, including your IP address, just as it would in a browser. Nothing is sent to us.",
      },
      {
        term: "Opening links",
        text: "Links to a store's own app, the App Store or our website open outside Grozara. Those services have their own privacy policies.",
      },
      {
        term: "Sharing from Grozara",
        text: "When you share a list or a card using the iOS share sheet, it goes to the app or person you choose.",
      },
    ],
  },
  {
    id: "permissions",
    title: "Permissions Grozara asks for",
    points: [
      { term: "Camera", text: "to scan a loyalty card's barcode and to photograph items for stickers. Pictures are handled on your iPhone." },
      { term: "Photos", text: "only the screenshots and photos you choose, to add cards and make stickers." },
      { term: "Face ID", text: "only if you turn on the app lock. iOS does the check, and Grozara never sees your face data." },
    ],
    outro: ["You can change these at any time in the Settings app on your iPhone."],
  },
  {
    id: "what-we-dont-do",
    title: "What we don't do",
    points: [
      { text: "We don't sell your information or share it with advertisers." },
      { text: "We don't track you across other companies' apps or websites." },
      { text: "We don't build a profile of what you buy or where you shop." },
    ],
  },
  {
    id: "from-apple",
    title: "What Apple tells us",
    intro: [
      "If you've chosen to share analytics with app developers in your iPhone's settings, Apple gives us combined statistics and crash reports that don't identify you.",
      "If you test a beta of Grozara through TestFlight, Apple shares crash reports with us, and any feedback you choose to send, along with the email address of your Apple Account.",
    ],
  },
  {
    id: "children",
    title: "Children",
    intro: ["Grozara isn't aimed at children, and we don't knowingly collect personal information from them."],
  },
  {
    id: "your-rights",
    title: "Your choices and your rights",
    intro: [
      "Because your information stays on your iPhone, you're in control of it. You can change or delete any list, card or sticker in the app, and deleting the app removes everything.",
      "South Africa's Protection of Personal Information Act (POPIA) gives you the right to ask what personal information an organisation holds about you, to have it corrected or deleted, and to object to how it's used. To ask us anything, use the contact details below. You can also complain to the Information Regulator at inforegulator.org.za.",
    ],
  },
  {
    id: "whats-coming",
    title: "What's coming",
    intro: [
      "We're working on sign-in and on lists you can share with other people. Those features will need an account and will keep shared lists on our servers. We'll update this policy before they're switched on.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    intro: [
      "If we change this policy, we'll update the date at the top. Changes that affect how your information is handled will be described here before they take effect.",
    ],
  },
];
