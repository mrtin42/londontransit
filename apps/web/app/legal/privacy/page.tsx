import PageHeader from "@/components/page-header";

export default function Page() {
  return (
    <main>
      <PageHeader title="Privacy Policy">Your privacy is important to us. Please read our policy carefully.</PageHeader>
      <div className="bg-enamel px-5 py-14 text-ink md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="prose-legal">
            <h2>1. Introduction</h2>
            <p>
              This Privacy Policy explains how LondonTransit (the "Service", the "Bot" or "we") collects, uses, and protects your information when you use our service.
            </p>
            <h2>2. Information We Collect</h2>
            <p>
              We collect the following discrete information when you use our service:
            </p>
            <ul>
              <li>Your Discord account's public information, such as your username and ID, which is used to identify you within the Discord platform.</li>
              <li>Server information, including the server ID and name, which allows us to provide the service within the context of your Discord server as well as to provide analytics on the usage of the bot.</li>
              <li>Command inputs you provide, which are used to process your requests and deliver the requested information.</li>
            </ul>

            <h2>3. How We Use Your Information</h2>
            <p>
              We use the information we collect to:
            </p>
            <ul>
              <li>Provide and improve our service, including processing your commands and delivering the requested information.</li>
            </ul>
            <p>
              Certain inputs are also provided to Transport for London (TfL) to retrieve the requested information, such as names of stations, bus stops, and other TfL-related data. This is unique to the command you provide and is not stored by us. We do not store any personal data or sensitive information that could identify you beyond what is necessary for the operation of the bot.
            </p>
            <h2>4. Data Retention</h2>
            <p>
              Data collected upon interaction with the bot is retained for the period necessary for the requested service and information to be provided. We do not directly retain any personal data beyond what is necessary for the operation of the bot.
              <br /><br />
              Some data collected necessary for the bot to connect to and efficiently operate within Discord is retained by code libraries essential to the bot's operation, such as Discord.js. LondonTransit cannot control the retention of this data, however we do not use this data for any purpose other than to provide the service.
              <br /><br />
              For more information on how Discord handles your data, please refer to their <a href="https://discord.com/privacy">Privacy Policy</a>.
            </p>
            <h2>5. Data Security</h2>
            <p>
              We take the security of your information seriously and implement appropriate technical and organizational measures to protect it against unauthorized access, loss, or misuse. However, no method of transmission over the internet or method of electronic storage is 100% secure, and we cannot guarantee its absolute security.
            </p>
            <h2>6. Changes to This Privacy Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. Such updates will be posted on our website and/or GitHub repository; whichever holds the most recent version should be considered the most up-to-date. Your continued use of the service after any changes constitutes your acceptance of the new Privacy Policy.
            </p>
            <h2>7. Contact Us</h2>
            <p>
              If you have any questions or concerns about this Privacy Policy or our data practices, please contact us via our <a href="https://md3v.co.uk/contact">developer's contact page</a>.
            </p>
            <h2>8. Governing Law</h2>
            <p>
              This Privacy Policy shall be governed by and construed in accordance with the laws of England and Wales, without regard to its conflict of law principles. Any disputes arising out of or related to this Privacy Policy or the service shall be subject to the exclusive jurisdiction of the courts of England and Wales.
            </p>
            <h2>9. Entire Agreement</h2>
            <p>
              This Privacy Policy constitutes the entire agreement between you and us regarding your use of the service and supersedes any prior agreements or understandings, whether written or oral, relating to the subject matter of this Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
