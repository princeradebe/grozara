import type { Why } from "@/lib/live/server";

export type Words = { title: string; message: string };

/** What went wrong while joining or opening a list, and what to do about it. */
export function joinWords(why: Why): Words {
  switch (why) {
    // The server doesn't say which of these it is, so that nobody can test links.
    case "linkGone":
      return {
        title: "This link doesn’t work any more",
        message: "A link lasts seven days and lets five people in, and whoever sent it can turn it off. Ask them for a new one.",
      };
    case "listFull":
      return { title: "This list is full", message: "Six people are on it already. Try again once someone has left." };
    case "tooManyTries":
      return { title: "Too many tries", message: "Wait an hour, then open the link again." };
    case "tooManyLists":
      return { title: "You’re on a lot of lists", message: "You’re on as many shared lists as one person can be. Leave one first." };
    case "enoughForToday":
      return { title: "That’s a lot for one day", message: "Try again tomorrow." };
    case "unreachable":
      return { title: "No signal", message: "Shared lists need signal. Try again when you have some." };
    default:
      return { title: "Something went wrong", message: "Try again in a moment." };
  }
}

/** The line above a list that can't be brought up to date. */
export function troubleWords(why: Why, waiting: number): string {
  const ticks = waiting === 1 ? "Your last tick is" : `${waiting} ticks are`;
  const they = waiting === 1 ? "it" : "they";
  switch (why) {
    case "unreachable":
      return waiting
        ? `No signal. ${ticks} saved here. Keep this page open and ${they}’ll be sent when you have some.`
        : "No signal. This is the list as you last saw it.";
    case "enoughForToday":
      return `That’s a lot for one day. ${waiting ? `${ticks} saved here. Open this page again tomorrow and ${they}’ll be sent.` : "New ticks show up again tomorrow."}`;
    default:
      return `Something went wrong. ${waiting ? `${ticks} saved here. ` : ""}Grozara keeps trying.`;
  }
}

export const REPORT_REASONS = ["Rude or threatening", "Pretends to be someone else", "Spam or scams", "Something else"];
