import PageHeader from "@/components/page-header";
import { CONTACT_URL, GITHUB_URL, INVITE_URL } from "@/lib/site";

const link = "font-medium text-navy underline underline-offset-4 hover:text-teal";

const questions = [
  {
    question: "What is LondonTransit?",
    answer: <>LondonTransit is a Discord bot that provides live Transport for London (TfL) data, including station and bus departures, network status, and more.</>,
  },
  {
    question: "How do I add LondonTransit to my server?",
    answer: <>Use the <a href={INVITE_URL} target="_blank" rel="noopener noreferrer" className={link}>Add to Discord</a> button. You'll find it in the menu on every page.</>,
  },
  {
    question: "What commands does LondonTransit support?",
    answer: <>You can check station and bus arrivals, plan journeys, check the status of a line or the whole network, track buses and find cycle docks. The full list is in our <a href="/docs" className={link}>documentation</a>.</>,
  },
  {
    question: "Is LondonTransit free to use?",
    answer: <>Yes, LondonTransit is completely free to use. It is an open-source project developed by the community for the community.</>,
  },
  {
    question: "How can I contribute to LondonTransit?",
    answer: <>We welcome contributions from the community! You can report issues, suggest features, or submit pull requests on our <a href={GITHUB_URL} className={link}>GitHub repository</a>.</>,
  },
  {
    question: "Where can I find more information about LondonTransit?",
    answer: <>Have a look at our <a href="/docs" className={link}>documentation</a>, or <a href={CONTACT_URL} className={link}>contact the developer</a> directly. If you have any questions or need support, feel free to reach out!</>,
  },
];

export default function Page() {
  return (
    <main>
      <PageHeader title="Frequently asked questions">Answers to common questions about LondonTransit.</PageHeader>
      <div className="bg-enamel px-5 py-14 text-ink md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          {questions.map(({ question, answer }) => (
            <div key={question} className="grid gap-x-12 gap-y-2 border-t-2 border-navy/15 py-7 first:border-t-0 first:pt-0 md:grid-cols-[2fr_3fr]">
              <h2 className="text-xl font-bold text-balance text-navy md:text-2xl">{question}</h2>
              <p className="max-w-[60ch] text-lg leading-relaxed">{answer}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
