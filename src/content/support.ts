// The support page's words. Each answer names buttons as the iPhone app spells them, so check
// them against the app when it changes.

export const SUPPORT_EMAIL = "hello@grozara.com";

export const SUPPORT_INTRO = "Stuck on something, found a bug or have an idea? Email us, or start with the questions below.";

export const SUPPORT_SECTIONS: { id: string; title: string; questions: { q: string; a: string }[] }[] = [
  {
    id: "cards",
    title: "Loyalty cards",
    questions: [
      {
        q: "How do I add a card?",
        a: "Open Cards and tap +. Find your programme, then scan the card's barcode, import a screenshot of it or type the number. If your programme isn't listed, you can still add the card.",
      },
      {
        q: "My card won't scan at the till. What can I do?",
        a: "Open the card, tap Brighten and check that the number matches your card. Some tills can't read a barcode from a phone, so ask the cashier to type in the number shown under it.",
      },
      {
        q: "Is Grozara connected to the stores?",
        a: "No. Grozara keeps your card's number and barcode so you can show them at the till. It isn't affiliated with any store, and it can't see your points or your account with them.",
      },
    ],
  },
  {
    id: "lists",
    title: "Lists and stickers",
    questions: [
      {
        q: "What is Boyfriend Mode?",
        a: "A photo list for whoever is doing the shopping. Take a photo of what you need and Grozara cuts it out as a sticker. You can add how many to buy, the size and a note.",
      },
      {
        q: "How do I send a list to someone?",
        a: "Open the list, tap the menu at the top right and send it as text. A list with stickers can also go as a picture. To use one list at the same time, share it instead: see Shared lists below.",
      },
      {
        q: "Finder can't see my item. Why?",
        a: "Finder looks for the photos on your list, so it works best when your sticker shows the front of the pack clearly. Stand a metre or two from the shelf, hold the phone still and make sure there's enough light. If Finder isn't sure, it asks you to check the pack.",
      },
    ],
  },
  {
    id: "shared-lists",
    title: "Shared lists",
    questions: [
      {
        q: "How do I share a list?",
        a: "Open the list, tap the menu at the top right and choose Shop together. Then send the link. You need an account to share a list, but whoever opens the link only needs a name. Up to six people can be on a list.",
      },
      {
        q: "Can someone join without the app, or on Android?",
        a: "Yes. The link opens the list in their browser, where they can see everything on it and tick things off. Adding things needs the app. Some photos sent from older iPhones don't show in a browser.",
      },
      {
        q: "The link doesn't work. What now?",
        a: "A link lasts seven days and lets five people in, and it can be turned off. Ask whoever sent it for a new one. If a list is full, someone has to leave before you can join.",
      },
      {
        q: "What can the others see?",
        a: "Everything on the list you share, the name you chose, what you add and tick, and when you have the list open. They can't see your other lists or your loyalty cards.",
      },
      {
        q: "What if there's no signal in the shop?",
        a: "Keep ticking. Your ticks are saved on your phone and sent when you have signal again. In a browser, keep the page open.",
      },
      {
        q: "How do I take someone off, or report them?",
        a: "Open the list, tap the menu, choose Shop together and tap their name. Anyone can report or block someone, and the list's owner can also take them off. In a browser, Report is next to each name under the list. You can also email us.",
      },
      {
        q: "How do I stop sharing?",
        a: "Choose Leave this list. You keep your own copy on your iPhone, and the others carry on without you.",
      },
    ],
  },
  {
    id: "data",
    title: "Your account and your data",
    questions: [
      { q: "Do I need an account?", a: "Only to share a list of your own. Everything else in Grozara works without one, and so does joining a list someone shares with you." },
      {
        q: "How do I delete my account?",
        a: "Open Account, then Your Account, then Delete Account. The lists and cards on your iPhone stay where they are. You come off any shared lists, and the others keep what you added.",
      },
      {
        q: "I'm getting a new iPhone. Will my lists and cards move?",
        a: "Yes, if you set up the new iPhone from a backup of the old one, or move your data from one iPhone to the other. Grozara doesn't keep a copy of your cards or of lists you don't share, so if you delete the app without a backup we can't bring them back.",
      },
    ],
  },
];
