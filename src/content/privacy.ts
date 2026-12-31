// The privacy policy's words, kept with the rest of the site's facts. They describe what the
// iPhone app and the page for shared lists (/j) do today, checked against the app's code and its
// server's migrations. Update them, and PRIVACY_UPDATED, before either changes.

export const PRIVACY_UPDATED = "31 December 2026";

export const PRIVACY_COMPANY = "Hot Fix Digital (Pty) Ltd";

/** Where privacy questions go. */
export const PRIVACY_CONTACT_EMAIL = "privacy@grozara.com";

export const PRIVACY_INTRO =
  "This policy explains what Grozara does with your information, in the iPhone app and on the web page for lists people share with you. It describes both as they are today.";

export const PRIVACY_SUMMARY = [
  "You don't need an account to use Grozara. If you make one, we keep your name, your email address and how you sign in.",
  "Your loyalty cards, and the lists you don't share, are saved only on your iPhone, with or without an account. We can't see them.",
  "A list you share is also kept on our server, so that everyone on it sees the same thing. The people on it can see everything on that list.",
  "There are no ads, no tracking and no analytics software from other companies in the app or on the page for shared lists.",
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
      "iOS encrypts all of this whenever your iPhone is locked. Unless you share a list, we don't have a copy of any of it, so we can't read it, restore it or hand it to anyone. What happens to a list you share is explained below.",
      "If you back up your iPhone to iCloud or to a computer, Grozara's data is included in that backup, under your own Apple Account.",
      "Deleting Grozara from your iPhone deletes this data from the phone.",
    ],
  },
  {
    id: "your-account",
    title: "If you make an account",
    intro: [
      "An account is optional. You only need one to share a list of your own, and joining someone else's takes just a name. If you make one, we use this information only to sign you in and look after your account:",
    ],
    points: [
      {
        term: "Your name and email address",
        text: "the ones you type, or the ones Apple or Google gives us when you sign in with them. With Apple you can hide your email address, and we then get a private one that forwards to you. Google also sends a link to your profile picture. We don't use it.",
      },
      { term: "How you sign in", text: "email, Apple or Google, and an account number that we or they create for you." },
      { term: "Your password", text: "only if you set one. It's stored scrambled, so nobody can read it, including us." },
      { term: "Sign-in records", text: "when you signed in, with your IP address and the kind of device, to keep your account safe." },
    ],
    outro: [
      "Your loyalty cards and the lists you don't share are not part of your account. They stay on your iPhone.",
      "Accounts are kept by Supabase, our hosting provider, on servers in Ireland. If you join with an email address and password, we email you a code to check that the address is yours.",
      "You can delete your account in the app at any time: open Account, then Your Account, then Delete Account. Your account and the information above are deleted straight away, and you come off every list you share. If you used Sign in with Apple, we also tell Apple to end Grozara's access. Traces can stay in our hosting provider's routine backups and short-term logs for a while, until those are replaced.",
    ],
  },
  {
    id: "shop-together",
    title: "If you share a list",
    intro: [
      "Shop together lets up to six people use one list. For that, the list has to be on our server as well as on each person's phone. This is only about lists you share or join. Your other lists, and all your loyalty cards, stay on your iPhone.",
      "This is what we keep for a shared list:",
    ],
    points: [
      { term: "Your name", text: "the one you choose for that list." },
      {
        term: "What's on the list",
        text: "its name and store, and for each item the name, size, how many, kind, price, note, stores and place on the board.",
      },
      {
        term: "Photos",
        text: "a small copy of each sticker on the list, and of any photo sent with a question about an item. It's redrawn on the iPhone first, so it carries no location or camera details.",
      },
      {
        term: "What people do",
        text: "who added, changed or ticked what, and when. While someone shops, also that they are shopping, which part of the shop or item they've taken on, and their questions and answers. We keep the latest version of each thing, not a history.",
      },
      { term: "A random number for each phone or browser", text: "so that changes made at the same moment end up the same for everyone." },
      { term: "Links, blocks and reports", text: "the links made for a list, who you've blocked, and any report you send us." },
      {
        term: "Where to send alerts",
        text: "only if you say yes to alerts during a shop: the address Apple gives your iPhone for notifications, and whether Grozara's app lock is on. We delete it when you turn the alerts off.",
      },
      { term: "Counts", text: "how much you've sent and fetched in a day and how often you've tried a link that didn't work, to stop misuse." },
    ],
    outro: [
      "Everyone on the list sees the names, the items, the photos and what people do. In the app they also see when you have the list open and which item you're looking at. That is passed on as it happens and isn't saved with the list. Anyone who has a working link can see the list's name, the owner's first name and how many people are on it before they join. A link works for seven days and lets in five people, and it can be turned off. We don't use shared lists for anything but sharing them, looking into reports and keeping the service safe.",
      "Shared lists are kept by Supabase, our hosting provider, on servers in Ireland. Its live message service can also hold recent changes for a few days, and like any web service its short-term logs can include your IP address.",
      "We keep a shared list for as long as someone with an account is on it. When the last of them leaves, it's deleted from our server, even if people without an account are still on it. When you delete an item, the others no longer see it, but its details can stay on our server until the list goes. A photo that no item uses is deleted after about 30 days, and the photos of a deleted list are cleared away soon after it.",
      "When you leave a list or are taken off it, your name comes off it. What you added and ticked stays for the others, and our server still knows it came from you. If you delete your account, that link goes too, and only the random number for your phone stays with those changes. Anyone who was on the list can still have their own copy on their phone, and we can't delete that.",
      "If you join a list in the app without an account, you're a guest: you have a name on that list and a guest number, and nothing else. If you sign in later on the same iPhone, the lists you joined move to your account.",
      "The person who owns a list can take anyone off it, which also turns off its links. Anyone on it can report someone else to us, and in the app you can block someone, so you can't join each other's lists. We keep reports after a list is gone, so that we can act on them. If you delete your account, your reports stay but no longer say who sent them.",
    ],
  },
  {
    id: "shared-list-web",
    title: "If you open a shared list in your browser",
    intro: [
      "Someone without the app can open a link to a shared list on grozara.com. Before you join, the page only asks our server for the list's name, the owner's first name and how many people are on it. If you join, you become a guest: you have a name on that list and a guest number, but no email address or password. Everything under “If you share a list” then applies to you too.",
      "Your browser keeps these things for the page, and nothing for advertising or tracking:",
    ],
    points: [
      { term: "Your guest sign-in", text: "with a random number for this browser, so that you can come back to the list without joining again." },
      { term: "Which list each link led to", text: "but not the secret part of the link." },
      { term: "Ticks that haven't been sent yet", text: "so that they aren't lost when there's no signal." },
    ],
    outro: [
      "“Leave this list” takes your name off the list and removes that list from your browser. Your guest sign-in stays, in your browser until you clear the site's data and on our server until we delete it. We don't delete these automatically yet, so email us if you want yours deleted, and tell us the names of the list and the guest.",
      "The page comes from Vercel, which hosts our website and, like any web host, sees your IP address. The secret part of a link is never sent to them.",
    ],
  },
  {
    id: "leaving-your-iphone",
    title: "When information leaves your iPhone",
    intro: ["Grozara sends information off your iPhone only in these cases:"],
    points: [
      { term: "Making or using an account", text: "as described above. Signing in with Google opens Google's own page, where Google's privacy policy applies." },
      { term: "Sharing a list to use together", text: "or joining someone else's, as described under “If you share a list”." },
      {
        term: "Alerts during a shop",
        text: "If you turn them on, our server sends them to your iPhone through Apple, like any notification. An alert names the list, the item and who added it or asked about it. With the app lock on, it only says there's news.",
      },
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
        text: "Links to a store's website or app page, the App Store or our website open in a browser window inside Grozara. Other companies' sites have their own privacy policies.",
      },
      {
        term: "Sending from Grozara",
        text: "When you send a list as text or a picture, or share a card, using the iOS share sheet, it goes to the app or person you choose. A shared card is a picture that includes its number and barcode, so only send it to people you trust with the card.",
      },
    ],
  },
  {
    id: "permissions",
    title: "Permissions Grozara asks for",
    points: [
      { term: "Camera", text: "to scan loyalty cards and leaflets, to photograph items for stickers, and to look for your items on a shelf with Finder. Pictures are handled on your iPhone, and only leave it if you put them on a list you share." },
      { term: "Photos", text: "only the screenshots and photos you choose, to add cards and make stickers. If you save a picture of a card you're sharing, Grozara asks to add it to your photos." },
      { term: "Notifications", text: "only if you set a reminder for a list, which your iPhone keeps and shows by itself, or say yes to alerts while someone shops." },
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
      { text: "We don't use your lists, shared or not, to build a profile of what you buy or where you shop." },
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
      "Your loyalty cards and the lists you don't share stay on your iPhone, so you're in control of them. You can change or delete any of them in the app, and deleting the app removes them all from the phone. Deleting the app doesn't take you off shared lists or delete your account, if you made one: do that in the app first, or email us.",
      "South Africa's Protection of Personal Information Act (POPIA) gives you the right to ask what personal information an organisation holds about you, to have it corrected or deleted, and to object to how it's used. To ask us anything, use the contact details below. You can also complain to the Information Regulator at inforegulator.org.za.",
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
